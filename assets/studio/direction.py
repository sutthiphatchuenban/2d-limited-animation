"""V8 editorial checks. Frame numbers are zero based, interval ends exclusive."""
from collections import Counter
from bisect import bisect_right
import numpy as np
import camera as coverage
from quality import observation

# Local head center and half extents in stage units (feet at y=0). Includes hair/hat.
HEADS = {
    'human': (0,-196,84,88),
    'animal': (4,-94,54,62),
    'bot': (0,-96,70,90),
}


def pacing(job, cues, levels, add):
    shots = job.get('shots', [])
    total = job['frames']
    lines = sorted(set((c.get('lineStart',c['start']), c.get('lineEnd',c['end'])) for c in cues))
    voiced = bool(job.get('dialogue') or any(s.get('voice','none')!='none' or s.get('wav') for s in shots))
    if not voiced:
        return {'mode':'no-speech'}
    cuts = [s['start'] for s in shots]
    def shot_at(f):
        return max(0, bisect_right(cuts, f)-1)
    stop = total
    if len(shots)>1 and shots[-1].get('title'):
        stop = cuts[-1]
        if total-stop>480:
            add('REVIEW',len(shots)-1,'title-duration',stop,'Check extended end title')
    # Merge overlapping speakers and subtitle pages before measuring gaps.
    spans = []
    for lo,hi in lines:
        if spans and lo<=spans[-1][1]:
            spans[-1][1]=max(hi,spans[-1][1])
        else:
            spans.append([lo,hi])
    gaps=[(l[1],r[0]) for l,r in zip(spans,spans[1:])]
    links=[sum(lo<=f<=hi for f in cuts[1:]) for lo,hi in gaps]
    stats=dict(lines=len(lines),cueGapFrames=sum(b-a for a,b in gaps),
               gapsWithCut=sum(n>0 for n in links),gaps=len(gaps),
               cutsDuringSpeech=sum(any(lo<f<hi for lo,hi in spans) for f in cuts[1:]))
    if job.get('dialogue') and not lines:
        add('BLOCK',0,'voice-lock',0,'Run studio.py audio before check')
    if levels is None or len(levels)!=total:
        if lines:
            add('BLOCK',0,'voice-levels',0,'Missing voice levels. Rebuild audio')
        return stats
    # This is the isolated voice envelope, never the music/ambience bus.
    mask=np.asarray(levels)[:stop]>.035
    active=np.flatnonzero(mask)
    if not active.size:
        add('BLOCK',0,'no-voice',0,'No speech detected in a voiced project')
        return stats
    for lo,hi in lines:
        if hi<=stop and not mask[lo:hi].any():
            add('BLOCK',shot_at(lo),'empty-cue',lo,'No speech in dialogue cue')
    edges=np.r_[-1,active,stop]
    quiet=[[int(edges[i]+1),int(edges[i+1])] for i in np.flatnonzero(np.diff(edges)>61)]
    stats['quietFramesOver1s']=sum(hi-lo for lo,hi in quiet)
    stats['quietRanges']=quiet
    stats['cueGaps']=[[lo,hi,n] for (lo,hi),n in zip(gaps,links)]
    used=set()
    for lo,hi in quiet:
        duration=hi-lo
        i=shot_at((lo+hi)//2)
        approved=False
        for k in (range(shot_at(lo),shot_at(hi-1)+1) if shots else []):
            s=shots[k]
            reason=s.get('pauseReason')
            if not reason or not any(lo<=s['start']+round(v*60)<hi for v in s.get('inspect',[])):
                continue
            key=observation(reason,f'Shot {k} pauseReason',[s['beat']])
            if key not in used:
                used.add(key)
                approved=True
                i=k
                break
        # Sample the pause inside the shot receiving the review, even when it spans a cut.
        sample=max(lo,cuts[i]) if cuts else lo
        if duration>120 or approved:
            add('REVIEW' if approved or duration<=240 else 'BLOCK',i,'speech-gap',sample,
                f'{duration/60:.2f}s without speech until frame {hi}. Check action and sound',hi)
        elif duration>72:
            add('REVIEW',i,'slow-response',sample,f'Check {duration/60:.2f}s pause',hi)
    if len(gaps)>=4:
        slow=sum(hi-lo>72 for lo,hi in gaps)
        pattern=Counter(hi-lo for lo,hi in gaps if hi-lo>72)
        if slow>=.65*len(gaps) and (sum(n>0 for n in links)>=.8*len(gaps) or
                                   sum(n for _,n in pattern.most_common(3))>=.75*len(gaps)):
            add('BLOCK' if len(used)<slow else 'REVIEW',0,'padded-dialogue',0,
                f'{slow}/{len(gaps)} slow replies, {stats["gapsWithCut"]} gaps contain cuts. Rewrite or retime before picture lock')
    return stats


def framing(job, cast, add):
    w,h=(540,960) if job['aspect']=='9:16' else (960,540)
    used=set()
    for i,s in enumerate(job['shots']):
        if not s['actors']:continue
        u=np.linspace(0,1,s['frames'])
        eased=u*u*(3-2*u)
        t=s.get('cameraEase','ease')
        cp={'linear':u,'in':u*u,'out':1-(1-u)**2}.get(t,eased)
        x,y,z,*dest=s['camera']
        X,Y,Z=dest or (x,y,z+.06)
        zoom=z+(Z-z)*cp
        left=np.clip((x+(X-x)*cp)*zoom-w/2,0,w*(zoom-1))
        top=np.clip((y+(Y-y)*cp)*zoom-h/2,0,h*(zoom-1))
        faces=[]
        for a in s['actors']:
            name=a['kind']
            rig=cast.get(name,{}).get('rig',name)
            bounds=a.get('headBounds') or HEADS.get(rig)
            if bounds is None:
                bounds=a.get('headBounds')
                if not bounds:
                    add('REVIEW',i,'custom-bounds',s['start'],name+' has no headBounds; inspect full shot')
                    continue
            dx,dy,rx,ry=bounds
            if not np.isfinite(bounds).all() or min(rx,ry)<=0:raise ValueError('Invalid headBounds')
            p=u if a.get('walk') else eased
            ax,ay,az=(v+(v2-v)*p for v,v2 in zip(a['at'],a.get('to',a['at'])))
            scale=az*zoom
            cx=(ax+(-dx if a.get('flip') else dx)*az)*zoom-left
            local=np.arange(s['frames'])/60
            clock=local+s['start']/60
            if rig in ('human','animal','bot'):
                breath=np.sin(clock*2.8+(ord(name[1]) if len(name)>1 else 0)*.49)
                bob=breath*1.4-(4*abs(np.sin(local*9)) if a.get('walk') else 0)
                dy=dy+(8*breath if rig=='bot' else bob*.45 if rig=='animal' else bob)
            cy=(ay+dy*az)*zoom-top
            half=rx*scale
            height=ry*scale
            margins=np.array([cy-height,cx-half,w-cx-half,h-cy-height])
            side,n=np.unravel_index(margins.argmin(),margins.shape)
            margin=float(margins[side,n])
            where=['top','left','right','bottom'][side]
            frame=int(s['start']+n)
            detail=f'{name} {where} clearance {margin:.1f} stage units'
            if margin < -max(3,.012*h):
                reason=a.get('cropReason')
                approved=False
                visible=(cx+half>0)&(cx-half<w)&(cy+height>0)&(cy-height<h)
                enters=a.get('to') and (margins.min(axis=0)>=0).any()
                if reason and visible.any() and (s.get('shotSize') in ('CU','ECU') or enters):
                    key=observation(reason,f'Shot {i} cropReason',[s['beat']])
                    if key not in used and any(abs(round(sec*60)-n)<=4 for sec in s.get('inspect',[])):
                        approved=True
                        used.add(key)
                add('REVIEW' if approved else 'BLOCK',i,'head-crop',frame,detail)
            elif margin<h*.045:
                add('REVIEW',i,'edge-margin',frame,detail)
            for other,ox,oy,ow,oh in faces:
                overlap=np.minimum((half+ow-abs(cx-ox))/(2*np.minimum(half,ow)),
                                   (height+oh-abs(cy-oy))/(2*np.minimum(height,oh)))
                if overlap.max()>.25:
                    add('REVIEW',i,'face-overlap',int(s['start']+overlap.argmax()),f'{other} and {name} share face area')
            faces.append((name,cx,cy,half,height))
            if np.max(cy+height)>.8*h and (job.get('dialogue') or s.get('text')):
                add('REVIEW',i,'caption-risk',int(s['start']+(cy+height).argmax()),name+' enters lower caption area')


def scene_variety(job, add):
    story_shots = [(i, s) for i, s in enumerate(job.get('shots', [])) if not s.get('title')]
    story_frames = sum(s['frames'] for _, s in story_shots)
    if not story_shots or story_frames <= 0:
        return dict(uniqueSets=0, uniqueSpaces=0, maxSetRunSec=0.0, maxSetRunShots=0, dominantSetPct=0.0, gradedShots=0)
    set_totals = Counter()
    spaces = set()
    graded = 0
    runs = []
    for i, s in story_shots:
        key = (s['set'], s.get('grade') or 'present')
        set_totals[s['set']] += s['frames']
        spaces.add(key)
        if s.get('grade'):
            graded += 1
        if runs and runs[-1]['key'] == key:
            runs[-1]['frames'] += s['frames']
            runs[-1]['count'] += 1
        else:
            runs.append(dict(key=key, shot=i, start=s['start'], frames=s['frames'], count=1))
    dom_set, dom_frames = set_totals.most_common(1)[0]
    dom_pct = dom_frames / story_frames
    max_run = max(runs, key=lambda r: r['frames'])
    max_shots = max(r['count'] for r in runs)
    if story_frames >= 2400:
        for r in runs:
            if r['frames'] > 1680 or (r['count'] >= 6 and r['frames'] >= 1200):
                loc, mode = r['key']
                add('REVIEW', r['shot'], 'single-set-stretch', r['start'],
                    f"{r['frames']/60:.1f}s ({r['count']} shots) continuously in '{loc}' ({mode}). "
                    f"Consider a flashback (grade:'flashback'), imagination cut (grade:'dream'), cross-cut, or location change")
    if story_frames >= 9000 and len(spaces) < 4:
        add('REVIEW', 0, 'low-scene-variety', 0,
            f"Only {len(spaces)} distinct scene/time spaces across {story_frames/60:.0f}s. Aim for 4+ sets/flashbacks")
    elif story_frames >= 5400 and len(spaces) < 3:
        add('REVIEW', 0, 'low-scene-variety', 0,
            f"Only {len(spaces)} distinct scene/time spaces across {story_frames/60:.0f}s. Aim for 3+ sets/flashbacks")
    elif story_frames >= 3600 and dom_pct > 0.65:
        add('REVIEW', 0, 'low-scene-variety', 0,
            f"Set '{dom_set}' occupies {dom_pct*100:.0f}% of the film. Balance with flashbacks, parallel scenes, or new locations")
    return dict(
        uniqueSets=len(set_totals),
        uniqueSpaces=len(spaces),
        maxSetRunSec=round(max_run['frames'] / 60, 2),
        maxSetRunShots=max_shots,
        dominantSetPct=round(dom_pct * 100, 1),
        gradedShots=graded,
    )


def analyze(job,cast,cues,levels):
    issues=[]
    def add(level,shot,code,frame,message,end=None):
        issues.append(dict(level=level,shot=shot,code=code,frame=frame,end=end,message=message))
    stats=pacing(job,cues,levels,add)
    stats['sceneVariety']=scene_variety(job,add)
    framing(job,cast,add)
    shots=coverage.analyze(job,cast,HEADS,add)
    seen={}
    previous={}
    for i,s in enumerate(job['shots']):
        camera=s['camera']
        key=(s['set'],tuple(a['kind'] for a in s['actors']),tuple(round(v,2) for v in camera[:3]))
        hits=seen.setdefault(key,[])
        if len(hits)>=2 and i-hits[-2]<=10 and not s.get('title'):
            add('REVIEW',i,'repeated-angle',s['start'],f'Same framing as shots {hits[-2:]}')
        hits.append(i)
        current={a['kind']:a for a in s['actors']}
        if i and s['set']==job['shots'][i-1]['set'] and s.get('cut') not in ('jump','montage'):
            for name in sorted(current.keys() & previous.keys()):
                old,new=previous[name],current[name]
                if (old.get('item')!=new.get('item') or bool(old.get('flip'))!=bool(new.get('flip'))):
                    add('REVIEW',i,'continuity',s['start'],name+' changes facing or held object across cut')
        previous=current
    return dict(camera=shots,stats=stats,issues=issues,blocks=sum(x['level']=='BLOCK' for x in issues))
