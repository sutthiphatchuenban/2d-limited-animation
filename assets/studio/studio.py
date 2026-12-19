"""Run inside a generated project. All editing happens before final encoding."""
from pathlib import Path as P
from runtime import doctor,exclusive
import sys
if __name__=='__main__':
    for stream in (sys.stdout,sys.stderr):
        if hasattr(stream,'reconfigure'):stream.reconfigure(encoding='utf-8')
if __name__=='__main__' and sys.argv[1:]==['doctor']:
    doctor()
    sys.exit(0)
import wave, tempfile
import quality
import direction
import motion_review
import camera as coverage
import production
import score
import sys,json,hashlib,subprocess as sp,os,shutil,math,re
import numpy as np
from PIL import Image,ImageDraw,ImageFont
VALID_CUTS=('normal','J','L','action','match','cutaway','insert','reaction','crosscut','smash','montage','jump','hold','offscreen','silent','continuous')
VALID_SHOT_SIZES=('EWS','WS','FS','MS','MCU','CU','ECU')
VALID_SFX=('knock','slide','drop','step','sting','bell','door','creak','thunder','whoosh','pop','clock','wind','heart','rustle','rail','ceramic','simmer')
VALID_PRESETS=('room','voiceover','memory','distant')
VALID_MOODS=('calm','joy','happy','curious','shock','sad','angry')
MARKER_RE=re.compile(r'\[([A-Za-z0-9_-]+)\]')
def strip_markers(text):
    return re.sub(r'\s+',' ',MARKER_RE.sub('',text)).strip()
def require(ok,reason):
    if not ok:raise ValueError(reason)
def run(*cmd):
    sp.run(cmd,check=True)
def save(file,obj):
    with tempfile.NamedTemporaryFile(mode='w',encoding='utf8',dir=P(file).parent,delete=False) as tmp:
        json.dump(obj,tmp,ensure_ascii=False,indent=2)
    os.replace(tmp.name,file)
def read(file):
    return json.loads(P(file).read_text(encoding='utf-8-sig'))
def stamp(n):
    ms=round(n*1000/60)
    return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
def dimensions(j):
    return (1080,1920) if j["aspect"]=="9:16" else (1920,1080)
def meaningful(s):
    return isinstance(s,str) and s.strip().lower() not in ("","ok","pass","fine","done","todo","test","ผ่าน","ดี","-","n/a","checked")
def dialogue_hash(lines):
    return hashlib.sha256(json.dumps(lines,ensure_ascii=False,sort_keys=True).encode('utf8')).hexdigest()
def load_font(size):
    for name in ('Mitr-Medium.ttf','Srisakdi-Bold.ttf'):
        if P(name).is_file():
            try:return ImageFont.truetype(name,size)
            except OSError:pass
    return ImageFont.load_default()
def write_srt(cues):
    subs=[f"{i}\n{stamp(c['start'])} --> {stamp(c['end'])}\n{c['text']}\n" for i,c in enumerate(cues,1)]
    P('Thai.srt').write_text('\n'.join(subs),encoding='utf-8-sig')
def summarize_lines(cues):
    grouped={}
    for c in cues:
        idx=c['line']
        lid=str(c.get('id') or f'd{idx+1:02d}')
        if idx not in grouped:
            grouped[idx]=dict(id=lid,line=idx,speaker=c['speaker'],start=c.get('lineStart',c['start']),end=c.get('lineEnd',c['end']),pages=[],markers={},phones='',g2pFixes=[])
        g=grouped[idx]
        g['start']=min(g['start'],c['start'])
        g['end']=max(g['end'],c['end'])
        g['pages'].append(dict(start=c['start'],end=c['end'],text=c['text']))
        if c.get('markers'):g['markers'].update(c['markers'])
        if c.get('phones') and not g['phones']:g['phones']=c['phones']
        if c.get('g2pFixes') and not g['g2pFixes']:g['g2pFixes']=list(c['g2pFixes'])
    out=[]
    for idx in sorted(grouped):
        g=grouped[idx]
        g['frames']=g['end']-g['start']
        g['sec']=round(g['frames']/60,2)
        g['text']=' '.join(p['text'].replace('\n',' ').strip() for p in g['pages'])
        out.append(g)
    return out
def cue_at_frame(cues,f):
    for c in cues:
        if c['start']<=f<c['end']:return c
    return None
def cut_relation(ln,s_start,s_end,speakers):
    if ln['start']>=s_start and ln['end']<=s_end:
        return 'inside'
    if ln['start']<s_start and ln['end']>s_end:
        return 'spans'
    here=ln['speaker'] in speakers
    if ln['start']<s_start:
        return 'J-cut' if here else 'L-cut'
    return 'L-cut' if here else 'J-cut'
def shot_dialogue_links(s,lines):
    s0,s1=s['start'],s['start']+s['frames']
    speakers={a.get('speaker') or a.get('kind') for a in s.get('actors',[])}
    out=[]
    for ln in lines:
        if ln['end']<=s0 or ln['start']>=s1:continue
        out.append(dict(id=ln['id'],speaker=ln['speaker'],start=ln['start'],end=ln['end'],overlapStart=max(s0,ln['start']),overlapEnd=min(s1,ln['end']),relation=cut_relation(ln,s0,s1,speakers),text=ln['text']))
    return out
def write_xsheet(j,cues,include_shots=True):
    lines=summarize_lines(cues)
    d_end=max((ln['end'] for ln in lines),default=0)
    shot_rows=[]
    if include_shots and j.get('shots') and all('start' in s and isinstance(s.get('frames'),int) for s in j['shots']):
        for i,s in enumerate(j['shots']):
            links=shot_dialogue_links(s,lines)
            shot_rows.append(dict(shot=i,start=s['start'],end=s['start']+s['frames'],frames=s['frames'],sec=round(s['frames']/60,2),cut=s.get('cut','normal'),shotSize=s.get('shotSize',''),set=s.get('set',''),beat=s.get('beat',''),dialogue=links))
    data=dict(title=j.get('title',''),frames=j.get('frames',0),dialogueEnd=d_end,dialogueHash=dialogue_hash(j.get('dialogue',[])),lines=lines,shots=shot_rows)
    save('xsheet.json',data)
    md=[f"# X-Sheet — {j.get('title','')}",'']
    md.append(f"- Target duration: `{j.get('frames',0)}` frames ({j.get('frames',0)/60:.2f}s @ 60 fps)")
    md.append(f"- Dialogue ends at: `{d_end}` frames ({d_end/60:.2f}s)")
    if d_end>j.get('frames',0):
        md.append(f"- **WARNING:** Dialogue exceeds target by `{d_end-j.get('frames',0)}` frames ({(d_end-j.get('frames',0))/60:.2f}s)")
    md+=['','## 1. Dialogue Track (Voice Lock)','| id | speaker | start | end | frames | sec | markers | text |','|---|---|---:|---:|---:|---:|---|---|']
    for ln in lines:
        txt=ln['text'].replace('|','/')
        mks=', '.join(f'`@{k}={v}`' for k,v in ln.get('markers',{}).items()) or '-'
        md.append(f"| `{ln['id']}` | {ln['speaker']} | {ln['start']} | {ln['end']} | {ln['frames']} | {ln['sec']:.2f} | {mks} | {txt} |")
    if any(ln.get('phones') for ln in lines):
        md+=['','## 1b. Thai Pronunciation Audit (G2P)','| id | auto-fix | phones |','|---|---|---|']
        for ln in lines:
            if not ln.get('phones'):continue
            fx=', '.join(ln.get('g2pFixes',[])) or '-'
            md.append(f"| `{ln['id']}` | {fx} | `{ln['phones']}` |")
    if shot_rows:
        md+=['','## 2. Shot-to-Dialogue Map (Picture Cut)','| shot | range | frames | sec | size | cut | set | beat | active dialogue |','|---:|---|---:|---:|---|---|---|---|---|']
        for r in shot_rows:
            dl='<br>'.join(f"`{d['id']}` [{d['speaker']}/{d['relation']}] {d['text'][:36]}{'…' if len(d['text'])>36 else ''}" for d in r['dialogue']) or '*(silent)*'
            bt=r['beat'].replace('|','/')[:40]
            md.append(f"| {r['shot']} | {r['start']}..{r['end']} | {r['frames']} | {r['sec']:.2f} | {r['shotSize'] or '-'} | {r['cut']} | {r['set']} | {bt} | {dl} |")
    P('xsheet.md').write_text('\n'.join(md)+'\n',encoding='utf8')
    return data
def validate_dialogue(j,brief,assign_ids=False,check_bounds=True):
    lines=j.get('dialogue',[])
    for line in lines:production.validate_acting(line)
    require(isinstance(lines,list),'dialogue must be a list')
    require(not lines or not brief.get('noSpeech'),'Brief requests silence')
    seen_ids=set()
    changed=False
    for i,line in enumerate(lines):
        label=f'Dialogue {i}: '
        if 'id' in line:
            lid=line['id']
            require(isinstance(lid,str) and bool(re.fullmatch(r'[A-Za-z0-9_-]+',lid)),label+'id must match [A-Za-z0-9_-]+')
        else:
            lid=f'd{i+1:02d}'
            if assign_ids:
                line['id']=lid
                changed=True
        require(lid not in seen_ids,label+f'duplicate dialogue id "{lid}"')
        seen_ids.add(lid)
        require(meaningful(line.get('speaker')) and meaningful(line.get('text')),label+'speaker and text required')
        if 'wav' in line:
            require(line.get('voice')=='none' and P(line['wav']).is_file(),label+'invalid WAV')
        else:
            require(line.get('voice') in ('male','female'),label+'voice required')
        require(not ('gap' in line and 'start' in line),label+'choose start or gap')
        require(type(line.get('start',0)) is int and line.get('start',0)>=0,label+'invalid start')
        if check_bounds:
            require(line.get('start',0)<j['frames'],label+'start past story.frames')
        require(type(line.get('gap',0)) is int and -30<=line.get('gap',0)<max(6000,j['frames']),label+'invalid gap')
        require(math.isfinite(line.get('speed',.96)) and line.get('speed',.96)>0,label+'speed')
        if 'pitch' in line:
            require(math.isfinite(line['pitch']) and -6<=line['pitch']<=6,label+'pitch must be -6..6 semitones')
        if 'voicePreset' in line:
            require(line['voicePreset'] in VALID_PRESETS,label+'invalid voicePreset; use '+','.join(VALID_PRESETS))
        if 'styleIndex' in line:
            require(type(line['styleIndex']) is int and 0<=line['styleIndex']<512,label+'invalid styleIndex')
        clean_text=strip_markers(line['text'])
        require(meaningful(clean_text),label+'text empty after stripping [markers]')
        pages=line.get('pages',[clean_text])
        breaks=line.get('breaks',[])
        require(isinstance(pages,list) and all(meaningful(t) and len(t.splitlines())<=2 for t in pages),label+'use one or two rows per page')
        require(''.join(''.join(strip_markers(t) for t in pages).split())==''.join(clean_text.split()),label+'subtitle text mismatch')
        require(len(pages)==len(breaks)+1 and all(type(n) is int and n>0 for n in breaks),label+'page timing')
    return lines,changed
ANCHOR_RE=re.compile(r'^([A-Za-z0-9_-]+)\.(start|end)([+-]\d+)?$')
PCT_ANCHOR_RE=re.compile(r'^([A-Za-z0-9_-]+)\.(\d+(?:\.\d+)?)%([+-]\d+)?$')
MARK_ANCHOR_RE=re.compile(r'^([A-Za-z0-9_-]+)@([A-Za-z0-9_-]+)([+-]\d+)?$')
def resolve_anchor(spec,default_at,by_id,prev_end,total,label):
    if spec is None:return None
    if type(spec) is int:return spec
    if isinstance(spec,str):
        s=spec.strip()
        if s=='start':return 0
        if s=='end':return total
        if s=='prev':return prev_end
        mm=MARK_ANCHOR_RE.fullmatch(s)
        if mm:
            did,mk,off=mm.group(1),mm.group(2),int(mm.group(3) or 0)
            require(did in by_id,f'{label} unknown dialogue id "{did}"')
            mks=by_id[did].get('markers',{})
            require(mk in mks,f'{label} unknown marker "@{mk}" in dialogue "{did}" (available: {list(mks)})')
            return mks[mk]+off
        mp=PCT_ANCHOR_RE.fullmatch(s)
        if mp:
            did,pct,off=mp.group(1),float(mp.group(2)),int(mp.group(3) or 0)
            require(did in by_id,f'{label} unknown dialogue id "{did}"')
            require(0<=pct<=100,f'{label} percent must be 0..100')
            ln=by_id[did]
            return ln['start']+round((ln['end']-ln['start'])*pct/100.0)+off
        m=ANCHOR_RE.fullmatch(s)
        require(bool(m),f'{label} invalid anchor "{spec}" (use start, end, prev, id.start±N, id.end±N, id.50%±N, id@marker±N, or object)')
        did,at,off=m.group(1),m.group(2),int(m.group(3) or 0)
        require(did in by_id,f'{label} unknown dialogue id "{did}"')
        return by_id[did][at]+off
    if isinstance(spec,dict):
        if 'frame' in spec:
            require(type(spec['frame']) is int,f'{label} anchor frame must be int')
            return spec['frame']
        if spec.get('shot')=='prev':
            off=spec.get('offset',0)
            require(type(off) is int,f'{label} anchor offset must be int')
            return prev_end+off
        did=spec.get('dialogue')
        require(isinstance(did,str) and did in by_id,f'{label} unknown dialogue id "{did}"')
        ln=by_id[did]
        at=spec.get('at',default_at)
        off=spec.get('offset',0)
        require(type(off) is int,f'{label} anchor offset must be int')
        if at=='marker':
            mk=spec.get('marker')
            mks=ln.get('markers',{})
            require(isinstance(mk,str) and mk in mks,f'{label} unknown marker "{mk}" for "{did}"')
            return mks[mk]+off
        if at in ('pct','percent'):
            pct=float(spec.get('pct',spec.get('percent',50)))
            require(0<=pct<=100,f'{label} percent must be 0..100')
            return ln['start']+round((ln['end']-ln['start'])*pct/100.0)+off
        if at=='page':
            pg=spec.get('page',0)
            require(type(pg) is int and 0<=pg<len(ln['pages']),f'{label} invalid page {pg} for "{did}"')
            edge=spec.get('edge',default_at)
            require(edge in ('start','end'),f'{label} invalid page edge "{edge}"')
            return ln['pages'][pg][edge]+off
        require(at in ('start','end'),f'{label} anchor at must be start, end, marker, pct, or page')
        return ln[at]+off
    require(False,f'{label} invalid anchor')
def uses_anchors(shots):
    return any(any(k in s for k in ('from','to','cue','autoFrames')) for s in shots)
def resolve_timeline(j,cues):
    shots=j['shots']
    require(len(shots)>0,'story.shots is empty. Run studio.py audio, inspect xsheet.md, then add shots.')
    if not uses_anchors(shots):
        cursor=0
        for i,s in enumerate(shots):
            require(isinstance(s.get('frames'),int) and s['frames']>=30,f'Shot {i} needs frames >=30 (or use from/to/cue anchors)')
            s['start']=cursor
            cursor+=s['frames']
        return cursor
    require(cues is not None,'Anchored shots require dialogue.json. Run studio.py audio first.')
    by_id={ln['id']:ln for ln in summarize_lines(cues)}
    total=j['frames']
    n=len(shots)
    req_start=[None]*n
    req_end=[None]*n
    prev_hint=0
    for i,s in enumerate(shots):
        lbl=f'Shot {i}'
        if 'cue' in s:
            cid=s['cue']
            require(isinstance(cid,str) and cid in by_id,f'{lbl} unknown cue id "{cid}"')
            ln=by_id[cid]
            lead=s.get('lead',0)
            tail=s.get('tail',0)
            require(type(lead) is int and type(tail) is int,f'{lbl} lead/tail must be int')
            if 'from' not in s:
                req_start[i]=0 if (i==0 and 'lead' not in s) else ln['start']-lead
            if 'to' not in s:
                req_end[i]=ln['end']+tail
        if 'from' in s:
            req_start[i]=resolve_anchor(s['from'],'start',by_id,prev_hint,total,lbl+'.from')
        if 'to' in s and s['to']!='next':
            req_end[i]=resolve_anchor(s['to'],'end',by_id,prev_hint,total,lbl+'.to')
        if req_end[i] is not None:
            prev_hint=req_end[i]
    cursor=0
    for i,s in enumerate(shots):
        lbl=f'Shot {i}'
        if req_start[i] is not None:
            if s.get('from')=='prev' or (isinstance(s.get('from'),dict) and s['from'].get('shot')=='prev'):
                rs=resolve_anchor(s['from'],'start',by_id,cursor,total,lbl+'.from')
                req_start[i]=rs
            if i==0:
                require(req_start[0]==0,f'Shot 0 starts at frame {req_start[0]}, must start at 0')
            else:
                diff=req_start[i]-cursor
                require(diff==0,f'{"Gap" if diff>0 else "Overlap"} of {abs(diff)} frames between Shot {i-1} (end {cursor}) and {lbl} (start {req_start[i]}). Adjust anchors or omit to on Shot {i-1}.')
            start_i=req_start[i]
        else:
            start_i=cursor
        auto=False
        has_manual_frames=isinstance(s.get('frames'),int) and not s.get('autoFrames') and 'to' not in s and 'cue' not in s
        if req_end[i] is not None:
            end_i=req_end[i]
            auto=True
        elif has_manual_frames:
            end_i=start_i+s['frames']
        elif i+1<n and req_start[i+1] is not None:
            end_i=req_start[i+1]
            auto=True
        elif i==n-1:
            end_i=total
            auto=True
        else:
            require(False,f'{lbl}: specify frames, to, cue, or set from on Shot {i+1}')
        dur=end_i-start_i
        require(dur>=30,f'{lbl} resolved to {dur} frames ({start_i}..{end_i}), minimum 30')
        s['start']=start_i
        s['frames']=dur
        if auto:s['autoFrames']=True
        else:s.pop('autoFrames',None)
        cursor=end_i
    return cursor
def mark_dialogue(j,levels):
    cues=read('dialogue.json')
    write_srt(cues)
    peaks={}
    for cue in cues:
        left,right=cue['start'],cue['end']
        for i,s in enumerate(j['shots']):
            start=s['start']
            lo,hi=max(left,start),min(right,start+s['frames'])
            if lo>=hi:continue
            peak=lo+int(np.argmax(levels[lo:hi]))-start
            peaks.setdefault(str(i),[]).append(peak)
            times=s['previewFrames']
            marks={peak,lo-start,hi-start-1}
            s['previewFrames']=times[:3]+sorted((set(times[3:])|marks)-set(times[:3]))
    return peaks

def mark_speech(j,levels,strict=True):
    if j.get('dialogue') and P('dialogue.json').exists():
        return mark_dialogue(j,levels)
    speech={}
    for i,s in enumerate(j['shots']):
        if any(a.get('speak') for a in s['actors']):
            start=s['start']
            values=levels[start:start+s['frames']]
            peak=int(np.argmax(values))
            if strict:require(values[peak]>.14,f'Shot {i} speech never opens mouth')
            speech[str(i)]=peak
            times=s['previewFrames']
            s['previewFrames']=times[:3]+sorted((set(times[3:])|{peak})-set(times[:3]))
    return speech
def validate_opening(j,brief):
    plan=j.get('plan',{})
    if not brief.get('scenePlan') and 'opening' not in plan:return
    opening=plan.get('opening')
    require(isinstance(opening,dict),'Write plan.opening from the first event in the brief. See guide/scene-design.md')
    location=opening.get('set')
    require(meaningful(location) and location in j['locations'],'Declare plan.opening.set in locations')
    if brief.get('openingSet'):
        require(location==brief['openingSet'],'Opening differs from brief.openingSet')
    require(j.get('shots') and j['shots'][0].get('set')==location,'Shot 0 must match plan.opening.set: '+location)
    for key in ('action','reason'):
        require(meaningful(opening.get(key)),'Describe plan.opening.'+key)
    marks=opening.get('landmarks')
    require(isinstance(marks,list) and all(meaningful(m) for m in marks)
            and len({m.strip().casefold() for m in marks})>=2,'Give two distinct visible opening clues in plan.opening.landmarks')
    reuse=plan.get('ventSets',{})
    require(isinstance(reuse,dict),'plan.ventSets must map set IDs to story reasons')
    for key,reason in reuse.items():
        require(key in ('room','pond') and key in j['locations'] and meaningful(reason)
                and j['aspect']=='16:9','Explain each reused Vent location in plan.ventSets (landscape only)')

def camera_proof(report,write=False):
    matches=coverage.proof(report['camera'],write)
    for m in matches:
        r=report['camera'][m['shot']]
        report['issues'].append(dict(level='REVIEW',shot=m['shot'],code='visual-repeat',
            frame=sum(x['frames'] for x in report['camera'][:m['shot']])+r['frames']//2,
            end=None,message='Near-identical preview to '+str(m['similar'])))
    sheets=['proof/camera-contact-sheet'+(f'-{n//60+1}' if n else '')+'.jpg' for n in range(0,len(report['camera']),60)]
    data=dict(shots=report['camera'],similar=matches,sheets={p:filehash(p) for p in sheets})
    report['cameraSheets']=data['sheets']
    if write:save('proof/camera-report.json',data)
    else:require(read('proof/camera-report.json')==data,'Changed camera proof')

def inspect_direction(j,cues=None,levels=None):
    report=direction.analyze(j,read('cast.json'),cues or [],levels)
    motion_review.attach(j,report)
    P('proof').mkdir(exist_ok=True)
    save('proof/direction.json',report)
    blocks=[v for v in report['issues'] if v['level']=='BLOCK']
    if blocks:
        detail=' | '.join(f"shot {v['shot']} f{v['frame']} {v['code']}: {v['message']}" for v in blocks[:3])
        raise ValueError(f"{len(blocks)} BLOCK in proof/direction.json: {detail}")
    for issue in report['issues']:
        shot=j['shots'][issue['shot']]
        local=issue['frame']-shot['start']
        pf=shot['previewFrames']
        if 0<=local<shot['frames'] and local not in pf:
            shot['previewFrames']=pf[:3]+sorted(pf[3:]+[local])
    return report

def prepare(use_levels=True,check_sets=True):
    j=read('story.json')
    brief=read('brief.json')
    for key in ['frames','aspect','title']:
        require(j.get(key)==brief[key],'Mismatch with brief.json: '+key)
    require(j['aspect'] in ['9:16','16:9'],'Unsupported aspect')
    for key in ('hook','cause','payoff'):
        require(meaningful(j.get('plan',{}).get(key)),'Write story.plan.'+key+' before drawing')
    require(j.get('locations'),'Name each location and visible landmarks in story.locations')
    cast=read('cast.json')
    production.validate_registry(j,brief,cast)
    production.character_files(j,brief)
    production.validate_score(j)
    for who,d in cast.items():
        require(d.get('rig') in ('braids','bob','curl','elder','cat','bot'),who+' unknown rig in cast.json')
        require(meaningful(d.get('goal')) and meaningful(d.get('habit')),who+' needs goal and physical habit')
    if 'bpm' in j:
        require(math.isfinite(j['bpm']) and 20<=j['bpm']<=240,'Invalid bpm')
    lines,_=validate_dialogue(j,brief,assign_ids=False,check_bounds=True)
    cues=None
    if lines and P('dialogue.json').exists():
        cues=read('dialogue.json')
        if P('xsheet.json').exists():
            try:
                xs=read('xsheet.json')
                if xs.get('dialogueHash') and xs['dialogueHash']!=dialogue_hash(lines):
                    raise RuntimeError('Stale dialogue. Run studio.py audio to rebuild voice and anchors.')
            except (OSError,ValueError):pass
    cursor=resolve_timeline(j,cues)
    if not lines and not brief.get('noSpeech'):
        require(any(s.get('voice','none')!='none' or s.get('wav') for s in j['shots']),
                'Missing speech. Restore the dialogue or use --no-speech for a silent brief.')
    validate_opening(j,brief)
    require(cursor==j['frames'] and cursor>=60,f'Timeline total ({cursor}) does not match requested duration ({j["frames"]})')
    subs=[]
    for i,s in enumerate(j['shots']):
        name=f'Shot {i}'
        require(s['beat'].strip() and isinstance(s['frames'],int) and s['frames']>=30,name+' needs action and >=30 frames')
        require(meaningful(s['set']) and meaningful(j['locations'].get(s['set'])),name+' missing location or landmarks')
        if 'cut' in s:
            require(s['cut'] in VALID_CUTS,name+' invalid cut tag; use one of '+','.join(VALID_CUTS))
        if 'shotSize' in s:
            require(s['shotSize'] in VALID_SHOT_SIZES,name+' invalid shotSize; use '+','.join(VALID_SHOT_SIZES))
        for tr_k in ('fadeIn','fadeOut','dissolve'):
            if tr_k in s:
                require(type(s[tr_k]) is int and 0<=s[tr_k]<=s['frames'],name+f' invalid {tr_k}')
        if 'flash' in s:
            fl=s['flash']
            if isinstance(fl,list):
                require(len(fl)>=1 and type(fl[0]) is int and 0<=fl[0]<=s['frames'],name+' invalid flash')
            else:
                require(type(fl) is int and 0<=fl<=s['frames'],name+' invalid flash')
        if 'caption' in s:
            rows=s['caption']
            require(j['aspect']=='9:16' and isinstance(rows,list) and 1<=len(rows)<=2 and all(isinstance(row,str) for row in rows) and ''.join(''.join(rows).split())==''.join(s['text'].split()),name+' caption must match speech text')
        require(s['voice'] in ('male','female','none'),name+' set/voice')
        require(isinstance(s['text'],str) and (s['text'].strip() or s['voice']=='none'),name+' text')
        if 'title' in s:require(isinstance(s['title'],list) and len(s['title'])==2 and s['title'][0],name+' title')
        if any(k in s for k in ('endStyle','titleEn','endSound','endReason')):
            require(i==len(j['shots'])-1 and 240<=s['frames']<=360,name+' end card needs final 4-6 seconds')
            require(s.get('endStyle') in ('thriller','drama','scifi','adventure','quiet') and meaningful(s.get('endReason')),name+' choose endStyle and explain endReason')
            require(type(s.get('endSound')) is bool,name+' choose endSound')
            for key,alphabet in [('title','[ก-ฮ]'),('titleEn','[A-Za-z]')]:
                rows=s.get(key)
                require(isinstance(rows,list) and len(rows)==2 and all(isinstance(r,str) and r.strip() and len(r)<=42 and r.isprintable() for r in rows) and re.search(alphabet,''.join(rows)),name+' needs two readable rows for '+key)
            require(not s['text'] and s['voice']=='none' and 'wav' not in s and not s['actors'] and all(cue['end']<=s['start'] for cue in cues or []),name+' end card must follow speech and have no actors')
        cam=s['camera']
        require(len(cam) in [3,6] and all(math.isfinite(x) for x in cam) and all(1<=z<=4 for z in cam[2::3]),name+' camera')
        if 'cameraEase' in s:
            require(s['cameraEase'] in ('ease','linear','in','out'),name+' invalid cameraEase')
        active=[a for a in s['actors'] if a.get('speak')]
        if lines:
            require(not active and s['voice']=='none' and not s.get('wav') and not s['text'],name+' use dialogue only, match actors by kind or speaker')
        if active:require(s['voice']!='none' or s.get('wav'),name+' visible speaking actor needs audio')
        if 'wav' in s:require(s['voice']=='none' and P(s['wav']).is_file(),name+' use voice none and an existing WAV file')
        require(math.isfinite(s.get('speed',.96)) and s.get('speed',.96)>0 and math.isfinite(s.get('delay',.11)) and s.get('delay',.11)>=0,name+' invalid speech speed/delay')
        if 'styleIndex' in s:
            require(type(s['styleIndex']) is int and 0<=s['styleIndex']<512,name+' invalid styleIndex')
        require(len(active)<=1,name+' one visible speaking actor per dialogue track')
        for actor in s['actors']:
            if 'mood' in actor:
                require(actor['mood'] in VALID_MOODS,name+' unknown mood')
            if actor['kind'] in cast:
                role=cast[actor['kind']]
                require(actor.get('mood','calm') in VALID_MOODS,name+' unknown mood')
                require(actor.get('gesture','rest') in ('rest','point','offer','shrug','wave','chest'),name+' unknown gesture')
                require(-1<=actor.get('lookY',0)<=1 and -1<=actor.get('look',1)<=1,name+' invalid gaze')
                if role['rig'] in ('bot','cat'):
                    require(actor.get('gesture','rest') in (('rest','wave') if role['rig']=='bot' else ('rest',)),name+' draw a custom gesture for this rig')
                if actor.get('speak') and not s.get('wav'):
                    require(s['voice']!='none' and role['voice']==s['voice'],name+' speaking role and cast voice differ')
                if actor.get('item')=='letter':require(actor.get('gesture')=='offer' and role['rig'] not in ('cat','bot'),name+' letter requires human offer gesture')
            for point in [actor['at'],actor.get('to',actor['at'])]:
                require(len(point)==3 and all(math.isfinite(x) for x in point) and point[2]>0,name+' actor placement')
        for fx,at,*pan in s['fx']:
            require(fx in VALID_SFX,name+' unknown effect '+str(fx))
            require(0<=at<s['frames']/60 and len(pan)<=1 and all(abs(p)<=1 for p in pan),name+' effect')
        if brief.get('noSpeech'):require(s['voice']=='none' and not s.get('wav'),name+' user requested no dialogue')
        base=[math.floor(q*(s['frames']-1)+.5) for q in (.09,.5,.91)]
        if s.get('prop')=='give':
            require(s.get('giver') in cast and cast[s['giver']]['rig'] not in ('bot','cat'),name+' give requires a human giver')
            require(s.get('inspect'),name+' mark the hand action in inspect')
        require(type(s.get('vent',0))==int and 0<=s.get('vent',0)<36,name+' vent shot must be 0..35')
        marks=s.get('inspect',[])+[cue[1] for cue in s['fx']]
        require(all(0<=v<s['frames']/60 for v in marks),name+' inspect seconds outside shot')
        extra={min(s['frames']-1,max(0,round(t*60)+delta)) for t in marks for delta in (-4,-1,0,1,4)}
        extra.update([0,s["frames"]-1])
        s['previewFrames']=base+sorted(extra-set(base))
        if s['text']:subs.append(str(len(subs)+1)+'\n'+stamp(s['start'])+' --> '+stamp(s['start']+s['frames'])+'\n'+s['text']+'\n')
    existing=None
    if use_levels and P('levels.json').exists():
        existing=read('levels.json')
        if len(existing)==cursor:mark_speech(j,existing,strict=False)
    if use_levels:inspect_direction(j,cues,existing)
    if not use_levels:motion_review.plan(j)
    save('story.json',j)
    if cues is not None:
        write_xsheet(j,cues,include_shots=True)
    if not lines:
        if any(s['voice']!='none' or 'wav' in s for s in j['shots']):
            print('Warning: using legacy per-shot voice. Prefer story.dialogue for continuous speech.',file=sys.stderr)
        P('Thai.srt').write_text('\n'.join(subs),encoding='utf-8-sig')
    if check_sets:
        run('node','art.js','sets')
    return j
def digest(j):
    h=hashlib.sha256()
    for f in production.character_files(j,read('brief.json'))+['production.py','score.py','endcard.js','signature.py','direction.py','camera.py','motion.js','motion_review.py','quality.py','runtime.py','cast.json','players.js','locations.js','brief.json','chunks.py','story.json','art.js','custom.js','audio.py','levels.json','mix.wav','Mitr-Medium.ttf','Srisakdi-Bold.ttf','studio.py']+(['captions.js','dialogue.json','Thai.srt'] if j.get('dialogue') else [])+[s['wav'] for s in j['shots']+j.get('dialogue',[]) if 'wav' in s]+j.get('assets',[]):
        h.update(json.dumps([f,filehash(f)],ensure_ascii=False).encode())
    for line in j.get('dialogue',[]):
        if 'wav' in line:
            f=line['wav']+'.json'
            h.update(json.dumps([f,filehash(f)]).encode())
    return h.hexdigest()
def ticks(s):
    return [s['start']+n for n in s['previewFrames']]
def proof_id(i,s):
    h=hashlib.sha256()
    for b in range(len(ticks(s))):
        h.update(P(f'proof/{i}-{b}.png').read_bytes())
    return h.hexdigest()
def reference(s):
    if 'vent' in s:return s['vent']
    if s.get('title'):return 3
    if s.get('prop') in ('give','knock'):return 7
    if len(s['actors'])>1:return 6
    if s['actors']:
        a=s['actors'][0]
        if a.get('kind')=='granny':return 12 if a.get('sleep') else 8
        if a.get('kind')=='ghost':return 31
        if a.get('back'):return 16
        if a.get('shock') or a.get('mood')=='shock':return 21
        if a.get('sleep'):return 12
        return 4
    return 5
def check_audio(j):
    with wave.open('mix.wav','rb') as f:
        require((f.getframerate(),f.getnchannels(),f.getsampwidth(),f.getnframes())==(24000,2,2,j['frames']*400),'Invalid mix format or timing')
        require(len(f.readframes(f.getnframes()))==j['frames']*1600,'Truncated mix')
    levels=read('levels.json')
    require(len(levels)==j['frames'] and all(0<=v<=1 for v in levels),'Invalid voice levels')
def filehash(path):
    h=hashlib.sha256()
    with open(path,'rb') as f:
        for chunk in iter(lambda:f.read(1048576),b''):h.update(chunk)
    return h.hexdigest()
def lint_editing(j,cues=None):
    tips=[]
    shots=j.get('shots',[])
    lines=summarize_lines(cues) if cues else []
    from collections import Counter
    effects=Counter(f[0] for shot in shots for f in shot.get("fx",[]))
    for name,count in effects.items():
        if count>=3 and (name=="bell" or count>sum(effects.values())*.4):
            tips.append(f"{name} repeated {count} times. Check each source, vary materials or leave silence.")
    # 1. Long single-shot coverage for a long dialogue/narration line (>4s covered by only 1 shot)
    for ln in lines:
        if ln['frames']<=240:continue
        covering=[i for i,s in enumerate(shots) if not (ln['end']<=s['start'] or ln['start']>=s['start']+s['frames'])]
        if len(covering)==1 and shots[covering[0]].get('cut')!='hold':
            tips.append(f"{covering[0]} long dialogue {ln['id']} ({ln['sec']:.1f}s) stays on 1 shot; consider cutting to insert/cutaway/reaction using [marker] or % anchor (or set cut='hold')")
    for i,s in enumerate(shots):
        cut_tag=s.get('cut','normal')
        # 2. Long hold > 6s without explicit cut='hold' or title
        if s['frames']>360 and cut_tag!='hold' and not s.get('title'):
            tips.append(f"{i} long shot ({s['frames']/60:.1f}s > 6s); split into multiple shots for stronger rhythm or set cut='hold'")
        # 3. Title length check (long single-line title loses golden flourishes & risks crossing landmarks)
        if s.get('title'):
            t0,t1=s['title'][0],s['title'][1]
            vis=len(re.sub(r'[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e\s]','',t0))
            if not t1 and vis>9:
                tips.append(f"{i} single-line title '{t0}' is wide; split into 2 lines ['top','sub'] to match VENT 03 with golden flourishes")
        # 4. Built-in room wall-clock clearance (clock sits at x=516, y=148)
        if j.get('aspect')=='16:9' and s.get('set')=='room' and ('opening' not in j.get('plan',{}) or 'room' in j['plan'].get('ventSets',{})):
            for a in s.get('actors',[]):
                if a.get('kind')=='boy':
                    for pt in (a['at'],a.get('to',a['at'])):
                        head_y=pt[1]-174*pt[2]
                        if abs(pt[0]-516)<105*pt[2] and abs(head_y-148)<95*pt[2]:
                            tips.append(f"{i} boy head/hat near room wall clock (516,148); shift x clear of clock")
                            break
        # 4b. Built-in granny/ghost origin is at HEAD (~255), not feet (~450)
        for a in s.get('actors',[]):
            if a.get('kind') in ('granny','ghost'):
                for pt in (a['at'],a.get('to',a['at'])):
                    if pt[1]>320:
                        tips.append(f"{i} {a['kind']} y={pt[1]} looks too low (origin is at HEAD ~220..270, not feet)")
                        break
        # 5. Consecutive shot zoom repeat in same set (risk of unintentional jump cut)
        if i>0:
            prev=shots[i-1]
            if prev['set']==s['set'] and cut_tag not in ('jump','match','montage','hold') and not s.get('title') and not prev.get('title'):
                cx0,cy0,z0=prev['camera'][:3]
                cx1,cy1,z1=s['camera'][:3]
                same_views=lambda shot:sorted((a['kind'],a.get('view','front'),a.get('flip',False)) for a in shot['actors'])
                if same_views(prev)==same_views(s) and abs(z1-z0)<0.12 and math.hypot(cx1-cx0,cy1-cy0)<45:
                    tips.append(f"{i} similar camera framing to Shot {i-1} in same set '{s['set']}'; re-stage the subject or explain the repeated framing")
            # 6. Basic 180-degree / eyeline check for alternating single-actor dialogue
            if len(prev.get('actors',[]))==1 and len(s.get('actors',[]))==1 and prev['set']==s['set'] and cut_tag not in ('jump','match','montage'):
                a0,a1=prev['actors'][0],s['actors'][0]
                k0=a0.get('speaker') or a0.get('kind')
                k1=a1.get('speaker') or a1.get('kind')
                if k0!=k1 and bool(a0.get('flip'))==bool(a1.get('flip')) and (a0['at'][0]<480)==(a1['at'][0]<480):
                    tips.append(f"{i} eyeline/180-deg check: {k0} (Shot {i-1}) and {k1} (Shot {i}) face same way on same side; flip or mirror side")
    return tips
def key_sample_indices(s):
    pf=s['previewFrames']
    if len(pf)<=6:return list(range(len(pf)))
    keep={0,1,2}
    marks=s.get('inspect',[])+[cue[1] for cue in s.get('fx',[])]
    center_frames={min(s['frames']-1,max(0,round(t*60))) for t in marks}
    center_frames.update([0,s['frames']-1])
    for b,n in enumerate(pf):
        if n in center_frames:keep.add(b)
    # Also include any peak frame not adjacent (±1..4) to an fx/inspect mark
    neighbor_frames={min(s['frames']-1,max(0,round(t*60)+d)) for t in marks for d in (-4,-1,1,4)}
    for b,n in enumerate(pf):
        if b>=3 and n not in neighbor_frames:keep.add(b)
    return sorted(keep)
def evidence(i,s,cues=None):
    pf=s['previewFrames']
    out=[]
    for b in key_sample_indices(s):
        n=pf[b]
        gf=s['start']+n
        row=dict(file=f'proof/{i}-{b}.png',frame=n,globalFrame=gf,observation='')
        if cues is not None:
            c=cue_at_frame(cues,gf)
            row['cue']=dict(id=c.get('id'),speaker=c['speaker'],text=c['text'].replace('\n',' ')) if c else None
        out.append(row)
    return out
def proof(j,audio_ready=False):
    w,h=dimensions(j)
    pw,ph=w//4,h//4
    tw,th=w//4,h//4
    previous=None
    P('proof').mkdir(exist_ok=True)
    if P('review.json').exists() and P('proof/report.json').exists():
        shutil.copyfile('review.json','review.previous.json')
    P('proof/report.json').unlink(missing_ok=True)
    if not audio_ready:
        run(sys.executable,'audio.py')
        if j.get('dialogue'):run('node','captions.js')
    check_audio(j)
    cues=read('dialogue.json') if (j.get('dialogue') and P('dialogue.json').exists()) else None
    lines=summarize_lines(cues) if cues else []
    speech=mark_speech(j,read('levels.json'))
    editorial=inspect_direction(j,cues,read('levels.json'))
    save('story.json',j)
    if cues is not None:
        write_xsheet(j,cues,include_shots=True)
    run('node','art.js','preview')
    motion_review.verify(editorial,True)
    camera_proof(editorial,True)
    save('proof/direction.json',editorial)
    font=load_font(max(11,round(th*0.044)))
    cast=read('cast.json')
    known_speakers={'narrator','boy','granny','ghost'}|set(cast.keys())|{a.get('speaker') or a.get('kind') for s in j['shots'] for a in s.get('actors',[])}
    notes=lint_editing(j,cues)
    for v in editorial['issues']:
        notes.append(f"{v['shot']} {v['code']} at global frame {v['frame']}: {v['message']}")
    visual_history=[]
    for ln in lines:
        if ln['speaker'] not in known_speakers:
            notes.append(f'dialogue {ln["id"]}: speaker "{ln["speaker"]}" not in cast.json or any shot actor')
    files=[]
    bar=38
    shot_links={}
    for i,s in enumerate(j['shots']):
        links=shot_dialogue_links(s,lines) if lines else []
        shot_links[i]=links
        if i%4==0:
            page=Image.new('RGB',(tw*4,(th+bar)*min(4,len(j['shots'])-i)),(23,23,36))
            pen=ImageDraw.Draw(page)
        ref=reference(s)
        x,y=tw*3,i%4*(th+bar)
        with Image.open(f'guide/vent/shot-{ref}.jpg') as refimg:
            refimg.thumbnail((tw,th))
            page.paste(refimg,(x,y+(th-refimg.height)//2))
        pen.text((x+12,y+th+6),f'VENT {ref:02d}   /   reference only',fill='#99e5df',font=font)
        if s.get('title') and s['actors']:notes.append(f'{i} title and actor share the frame. Check face clearance.')
        if s.get('title') and links:notes.append(f'{i} title card overlaps dialogue {[d["id"] for d in links]}; prefer starting title shot after dialogue ends')
        speakers={a.get('speaker') or a.get('kind') for a in s.get('actors',[])}
        cut_tag=s.get('cut','normal')
        for d in links:
            if d['speaker']=='narrator':continue
            next_j=d['relation']=='J-cut' and d['start']>=s['start'] and i+1<len(j['shots']) and j['shots'][i+1].get('cut')=='J'
            prev_l=d['relation']=='L-cut' and d['start']<s['start'] and i>0 and j['shots'][i-1].get('cut')=='L'
            if d['speaker'] not in speakers and cut_tag not in ('reaction','offscreen','J','L','insert','cutaway','montage','crosscut','match','action') and not next_j and not prev_l and not s.get('title'):
                notes.append(f'{i} dialogue {d["id"]} ({d["speaker"]}, {d["relation"]}) plays without speaker in frame; confirm or set cut')
        if cut_tag=='silent' and links:
            notes.append(f'{i} marked cut=silent but overlaps dialogue {[d["id"] for d in links]}')
        for actor in s['actors']:
            for point in [actor['at'],actor.get('to',actor['at'])]:
                x,y,z=point
                if actor['kind']=='boy':y-=174*z
                if not (0<=x<=w/2 and 0<=y<=h/2):notes.append(f'{i} actor outside stage at endpoint. Confirm intentional entrance/exit.')
        prev=None
        if i==0 and 'opening' in j['plan']:
            notes.append('0 verify opening action and landmarks without captions: '+', '.join(j['plan']['opening']['landmarks']))
        fl=s.get('flash')
        flen=fl[0] if isinstance(fl,list) else (fl or 0)
        for b,n in enumerate(ticks(s)):
            local_n=n-s['start']
            is_fade_edge=(local_n<s.get('fadeIn',0)) or (local_n>=s['frames']-s.get('fadeOut',0)) or (local_n<flen)
            with Image.open(f'proof/{i}-{b}.png') as im:
                require(im.size==(pw,ph) and im.getchannel('A').getextrema()==(255,255),f'Shot {i} empty edges')
                gray=np.asarray(im.convert('L'),dtype=float)
                if not is_fade_edge:
                    require(gray.std()>4 and 6<gray.mean()<249,f'Shot {i} flat/black/white')
                    if gray.mean()<28:notes.append(f'{i}/{b} check shadow detail')
                if b<3 and prev is not None and np.mean(abs(gray-prev))<.15:notes.append(f'{i}/{b} held frame?')
                if b==1:
                    view=gray[:int(ph*.69)]
                    if previous is not None and np.mean(abs(view-previous))<.55:
                        notes.append(f'{i} nearly identical to preceding composition above captions')
                    # Compare low-resolution structure, excluding subtitles, across intervening cuts.
                    thumb=np.asarray(Image.fromarray(view.astype('uint8')).resize((32,18)),dtype=float)
                    matches=[n for n,old in visual_history[-12:] if np.mean(abs(thumb-old))<3.0]
                    if len(matches)>=2:
                        notes.append(f'{i} repeated image above captions, compare shots {matches}')
                    visual_history.append((i,thumb))
                    previous=view
                prev=gray
                cue_lbl=''
                if cues is not None:
                    ac=cue_at_frame(cues,n)
                    if ac:
                        snippet=ac['text'].replace('\n',' ').strip()
                        if len(snippet)>22:snippet=snippet[:21]+'…'
                        cue_lbl=f"  {ac.get('id','')} [{ac['speaker']}]: {snippet}"
                if b>=3:
                    x,y=(b-3)%3*tw,((b-3)//3%4)*(th+bar)
                    if (b-3)%12==0:
                        strip=Image.new('RGB',(tw*3,(th+bar)*min(4,math.ceil((len(ticks(s))-b)/3))),(23,23,36))
                    strip.paste(im.resize((tw,th),Image.Resampling.LANCZOS),(x,y))
                    ImageDraw.Draw(strip).text((x+10,y+th+4),f'Shot {i} +{n-s["start"]}f {stamp(n)}{cue_lbl}',fill='#ffe4ae',font=font)
                    if (b-3)%12==11 or b==len(ticks(s))-1:
                        file=f'proof/event-{i}-{(b-3)//12}.jpg'
                        strip.save(file,quality=94)
                        files.append(file)
                    continue
                x,y=b*tw,i%4*(th+bar)
                page.paste(im.resize((tw,th),Image.Resampling.LANCZOS),(x,y))
                pen.text((x+10,y+th+4),f'Shot {i} {stamp(n)}{cue_lbl}',fill='#ffe4ae',font=font)
        if i%4==3 or i==len(j['shots'])-1:
            file=f'proof/sheet-{i//4}.jpg'
            page.save(file,quality=94)
            files.append(file)
    notes=[n if re.match(r'^\d+[ /]',n) else '0 global: '+n for n in notes]
    images={f:filehash(f) for f in sorted(quality.proof_files(j['shots'],reference))}
    rows=[dict(shot=i,location=s['set'],landmarks=j['locations'][s['set']],start=s['start'],frames=s['frames'],cut=s.get('cut','normal'),beat=s['beat'],dialogue=shot_links[i],proof=proof_id(i,s),warnings=[n for n in notes if n.startswith(str(i)+' ') or n.startswith(str(i)+'/')],vent=reference(s),samples=evidence(i,s,cues),scene='',anatomy='',contact='',materials='',continuity='',sound='',typography='',comparison='',visual='',motion='',resolution='',checked=False) for i,s in enumerate(j['shots'])]
    for row in rows:
        row['direction']=[dict(code=v['code'],frame=v['frame'],finding='')
                          for v in editorial['issues'] if v['shot']==row['shot']]
    save('review.json',rows)
    save('performance-review.json',dict(evidence=dict(source=digest(j),stems={str(p).replace('\\','/'):filehash(p) for p in sorted(P('stems').glob('*.wav'))}),
        checked=False,acting='',music='',balance='',lines=[dict(id=d['id'],finding='') for d in j.get('dialogue',[])],
        score=[dict(id=c['id'],finding='') for c in j.get('score',[])]))
    save('proof/report.json',dict(hash=digest(j),speechPeakFrames=speech,preview=[pw,ph],
        sheets=files,images=images,warnings=notes,direction=editorial,shots=len(rows),review=quality.immutable(rows),
        dialogueMap={str(i):shot_links[i] for i in range(len(rows))}))
    P('proof/draft.json').unlink(missing_ok=True)
    print('Open every sheet and event strip listed in proof/report.json, then record observations in review.json',notes)
def encoder(size):
    codecs=['hevc_nvenc','hevc_amf','hevc_qsv','hevc_videotoolbox','libx265']
    if os.getenv('COMPAT')=='1':codecs=[s.replace('hevc','h264').replace('265','264') for s in codecs]
    rate=int(os.getenv('KBPS','4500' if os.getenv('COMPAT')=='1' else '3300'))
    require(500<=rate<=50000,'KBPS out of range')
    for name in codecs:
        args=['-pix_fmt','yuv420p','-c:v',name,'-b:v',str(rate)+'k','-maxrate',str(round(1.5*rate))+'k','-bufsize',str(2*rate)+'k','-g','120']
        if name.endswith('_amf'):args+=['-quality','quality']
        if name.startswith('lib'):args+=['-preset','fast']
        if name.startswith('hevc') or name=='libx265':args+=['-tag:v','hvc1']
        if sp.run(['ffmpeg','-v','error','-f','lavfi','-i','color=s='+size+':r=60','-frames:v','4',*args,'-f','null','-'],stderr=sp.DEVNULL).returncode==0:return args
    raise RuntimeError('No working encoder')
def preflight(j):
    require(not read('brief.json').get('study'),'Study projects are for preview only. Draw original characters for delivery.')
    report=read('proof/report.json')
    cues=read('dialogue.json') if j.get('dialogue') else []
    editorial=inspect_direction(j,cues,read('levels.json'))
    motion_review.verify(editorial,False)
    camera_proof(editorial)
    require(report.get('direction')==editorial,'Changed direction checks. Rebuild preview and draft.')
    require(report['hash']==digest(j),'Stale proof. Rebuild preview and inspect.')
    check_audio(j)
    quality.verify_files(report,j,reference,filehash)
    require(P('proof/draft.json').is_file() and P('proof/review-cut.mp4').is_file(),'Run studio.py draft and inspect the cut')
    receipt=read('proof/draft.json')
    require(receipt==dict(report=filehash('proof/report.json'),video=filehash('proof/review-cut.mp4')),
            'Changed report or draft. Rebuild and inspect.')
    r=read('review.json')
    require(len(r)==len(j['shots']),'Missing reviews')
    require(quality.immutable(r)==report['review'],'Changed review metadata or missing samples')
    for i,(row,shot) in enumerate(zip(r,j['shots'])):
        label=f'Shot {i}: '
        require(row.get('shot')==i and row.get('beat')==shot['beat'] and row.get('proof')==proof_id(i,shot),label+'wrong shot or changed proof')
        require(row.get('checked') is True,label+'inspect actual images')
        require(row.get('location')==shot['set'] and row.get('landmarks')==j['locations'][shot['set']],label+'location changed, rebuild preview')
        require(row.get('vent')==reference(shot),label+'wrong Vent reference')
        samples=row.get('samples',[])
        expected=evidence(i,shot)
        require(len(samples)==len(expected),label+'missing frame reviews')
        for sample,e in zip(samples,expected):
            require(all(sample.get(k)==e[k] for k in ('file','frame')),label+'wrong frame or file')
        warnings=[n for n in report['warnings'] if n.startswith((str(i)+' ',str(i)+'/'))]
        require(row['warnings']==warnings,label+'warning list differs from report')
    quality.validate_notes(r,j['shots'])
    quality.validate_direction(r,editorial)
    validate_design(j)
    validate_performances(j)
    print('Preflight OK:',len(r),'shots')
def probe(j):
    for exe in ['ffmpeg','ffprobe','node']:
        require(shutil.which(exe),'Missing '+exe)
    run('node','art.js','probe')
    for i,s in enumerate(j['shots']):
        path=P(f'proof/probe-{i}.png')
        with Image.open(path) as full, Image.open(f'proof/{i}-1.png') as ref:
            require(full.size==dimensions(j) and full.getchannel('A').getextrema()==(255,255),f'Shot {i} final edges')
            a=np.asarray(full.convert('RGB').resize(ref.size,Image.Resampling.BOX),dtype='int16')
            b=np.asarray(ref.convert('RGB'),dtype='int16')
            require(abs(a-b).mean()<9,f'Shot {i} full-size differs from preview. Inspect {path}')
        path.unlink()
def audio_filter(j):
    # Short or silent mixes can give loudnorm an undefined integrated loudness.
    with wave.open('mix.wav','rb') as f:
        pcm=np.frombuffer(f.readframes(f.getnframes()),dtype='<i2')
        peak=max(abs(int(pcm.min())),abs(int(pcm.max())))
    if peak==0:return 'anull'
    if j['frames']<180 or peak<128:return 'volume='+str(min(1.,27000/peak))
    return 'loudnorm=I=-18:TP=-2:LRA=10'
def render(j):
    preflight(j)
    initial=digest(j)
    review_hash=review_stamp()
    require(not P('pending.mp4').exists(),'Inspect existing pending.mp4. Use publish for reviewed flags or archive failed attempt first.')
    probe(j)
    size='%dx%d'%dimensions(j)
    enc=encoder(size)
    estimate=j['frames']/60*(int(enc[enc.index('-b:v')+1][:-1])*1.5+128)*125
    require(shutil.disk_usage('.').free>estimate+32*1024*1024,'Low disk space for MP4')
    print('Single pass',enc,flush=True)
    env=os.environ.copy()
    in_fmt=env.setdefault('PIX_FMT','yuv420p')
    with sp.Popen([sys.executable,'chunks.py'],stdout=sp.PIPE,bufsize=32*1024*1024,env=env) as src:
        try:
            sp.run(['ffmpeg','-v','error','-stats','-n','-thread_queue_size','64','-f','rawvideo','-pix_fmt',in_fmt,'-s',size,'-r','60','-i','-','-i','mix.wav',*enc,'-af',audio_filter(j),'-ar','48000','-c:a','aac','-b:a','128k','-movflags','+faststart','pending.mp4'],stdin=src.stdout,check=True)
        finally:src.stdout.close()
        require(src.wait()==0,'Renderer failed')
    result=verify(j,'pending.mp4')
    require(initial==read('proof/report.json')['hash']==digest(j),'Sources changed during encode')
    flags=result['inspectFrames']
    save('pending.json',dict(result=result,hash=initial,review=review_hash,video=filehash('pending.mp4')))
    save('flags.json',[dict(frame=n,observation='',accepted=False) for n in flags])
    if flags:
        raise ValueError('Inspect pending.mp4 frames in flags.json before studio.py publish')
    publish(j,result)
def publish(j,verified=None):
    preflight(j)
    data=read('pending.json')
    require(data['hash']==digest(j) and data['video']==filehash('pending.mp4'),'Stale pending video')
    require(data['review']==review_stamp(),'Review changed during or after encode')
    result=verified if verified is not None else verify(j,'pending.mp4')
    require(result==data['result'],'Pending verification differs from decoded video')
    flags=read('flags.json')
    require([r['frame'] for r in flags]==data['result']['inspectFrames'],'Changed flags')
    seen=set()
    for r in flags:
        key=quality.observation(r.get('observation'),'Flag '+str(r['frame']))
        require(r.get('accepted') is True and key not in seen,'Inspect each flagged frame separately')
        seen.add(key)
    P('delivery').mkdir(exist_ok=True)
    os.replace('pending.mp4','delivery/final.mp4')
    subtitle=P('delivery/Thai.srt')
    if j.get('dialogue'):shutil.copyfile('Thai.srt',subtitle)
    elif subtitle.exists():subtitle.unlink()
    save('delivery/delivery.json',dict(result,sha256=data['video'],sources=data['hash'],review=data['review'],subtitle=filehash(subtitle) if subtitle.exists() else None))
    print(read('delivery/delivery.json'))
def verify(j,file):
    meta=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',file]))
    v,a=meta['streams']
    require(v['codec_type']=='video' and v['pix_fmt']=='yuv420p' and a['codec_name']=='aac' and a['sample_rate']=='48000','Stream format')
    w,h=dimensions(j)
    rw,rh=w//6,h//6
    require((v['width'],v['height'],v['avg_frame_rate'],int(v['nb_frames']))==(w,h,'60/1',j['frames']),'Video format')
    require(a['channels']==2 and all(abs(float(x['duration'])-j['frames']/60)<.05 for x in [v,a]),'A/V drift')
    targets={n:(i,b) for i,s in enumerate(j['shots']) for b,n in enumerate(ticks(s))}
    diffs=[]
    # Decode once, keep a small frame for temporal checks and compare all sampled views.
    cmd=['ffmpeg','-v','error','-xerror','-i',file,'-map','0:v','-vf',f'scale={rw}:{rh}:flags=area','-pix_fmt','rgb24','-f','rawvideo','-','-map','0:a','-f','null','-']
    cuts={s['start'] for s in j['shots']}
    flash_frames=set()
    for s in j['shots']:
        fl=s.get('flash')
        flen=fl[0] if isinstance(fl,list) else (fl or 0)
        if flen>0:
            flash_frames.update(range(s['start'],min(s['start']+s['frames'],s['start']+flen+2)))
    flags=[]
    held=0
    with sp.Popen(cmd,stdout=sp.PIPE,bufsize=16*1024*1024) as dec:
        prev=None
        for n in range(j['frames']):
            data=dec.stdout.read(rw*rh*3)
            require(len(data)==rw*rh*3,'Short decode')
            frame=np.frombuffer(data,np.uint8).reshape(rh,rw,3).astype('int16')
            delta=0 if n in cuts else np.mean(abs(frame-prev))
            held=held+1 if n not in cuts and delta<.025 else 0
            if (delta>18 and n not in flash_frames) or held==90:flags.append(n)
            prev=frame
            if n in targets:
                i,b=targets[n]
                with Image.open(f'proof/{i}-{b}.png') as ref:
                    ref=np.asarray(ref.convert('RGB').resize((rw,rh),Image.Resampling.BOX))
                    diffs.append(float(abs(frame-ref).mean()))
        require(not dec.stdout.read(1),'Unexpected extra video frames')
        require(dec.wait()==0,'Decode failure')
    result=dict(width=w,height=h,seconds=j['frames']/60,sizeMB=P(file).stat().st_size/1e6,codec=v['codec_name'],frames=j['frames'],worstRGB=max(diffs),inspectFrames=flags)
    require(max(diffs)<9,'Image differs from reviewed proof')
    return result
def wrap_card_text(draw,text,font,max_w):
    if not text:return []
    out=[]
    for para in text.splitlines():
        cur=''
        for ch in para:
            test=cur+ch
            if cur and draw.textlength(test,font=font)>max_w:
                out.append(cur.strip())
                cur=ch.lstrip()
            else:
                cur=test
        if cur.strip():out.append(cur.strip())
    return out
def review_stamp():
    return quality.fingerprint({p:filehash(p) for p in ['review.json','design-review.json','performance-review.json']})

def design_hash(j):
    paths=production.character_files(j,read('brief.json'))+['cast.json','players.js','custom.js','art.js','brief.json']+j.get('assets',[])
    return quality.fingerprint({p:filehash(p) for p in paths})

def check_renderers(j):
    brief=read('brief.json')
    def route(name):
        if name in ('boy','granny','ghost'):return 'original'
        if brief.get('study') is True:return 'study'
        return brief.get('visualStyle','vent')
    expected={a['kind']:route(a['kind'])
              for shot in j['shots'] for a in shot['actors']}
    require(read('proof/design/renderers.json')==expected,'Character renderer mismatch. Rebuild design proof')
    return expected

def cmd_design():
    j=prepare(use_levels=False)
    run('node','art.js','design')
    files=sorted({f"proof/design/{a['kind']}.png" for s in j['shots'] for a in s['actors']})
    save('proof/design/report.json',dict(hash=design_hash(j),renderers=check_renderers(j),files={f:filehash(f) for f in files}))
    save('design-review.json',[dict(file=f,checked=False,shape='',face='',materials='',comparison='',views='',accessories='') for f in files])
    print('Inspect model boards and references, then fill design-review.json')

def validate_design(j):
    require(P('proof/design/report.json').is_file() and P('design-review.json').is_file(),'Run studio.py design and inspect the model boards')
    report=read('proof/design/report.json')
    require(report.get('renderers')==check_renderers(j),'Renderer inventory changed. Rebuild design proof')
    require(report['hash']==design_hash(j),'Character artwork changed. Rebuild design proof')
    ids=sorted({a['kind'] for s in j['shots'] for a in s['actors']})
    expected={f'proof/design/{name}.png' for name in ids}
    require(set(report['files'])==expected,'Design inventory differs from cast')
    rows=read('design-review.json')
    require([r['file'] for r in rows]==sorted(expected),'Missing design reviews')
    cast=read('cast.json')
    seen=set()
    for r in rows:
        rig=cast.get(P(r['file']).stem,{}).get('rig')
        human=rig in ('elder','braids','bob','curl')
        with Image.open(r['file']) as board:
            require(board.size==(960,1560 if human else 1130),'Incomplete character views '+r['file'])
            if human:
                poses=[board.crop((x,y,x+240,y+390)).tobytes() for x,y in ((0,0),(0,430),(240,430),(480,860))]
                require(len(set(poses))==4,'Duplicate front, left, right or rear drawing '+r['file'])
        require(r.get('checked') is True and filehash(r['file'])==report['files'][r['file']],'Inspect character board '+r['file'])
        for field in ('shape','face','materials','comparison','views','accessories'):
            key=quality.observation(r.get(field),r['file']+' '+field)
            require(key not in seen,'Repeated character observation '+r['file']+' '+field)
            seen.add(key)

def cmd_voice_requests():
    j=read('story.json')
    for line in j.get('dialogue',[]):production.validate_acting(line)
    P('proof').mkdir(exist_ok=True)
    save('proof/voice-requests.json',[dict(production.request(d),requestHash=production.request_hash(d),
        limitation='MakHam has speed/pitch controls only. Emotion must be assessed by listening.' if d['acting']['adapter']=='makham'
        else 'Generate a directed take externally, then import it. No provider request is made here.')
        for d in j.get('dialogue',[])])
    print('Acting requests written. Cut markers are excluded, acting is preserved.')

def import_voice(lid,source):
    import shutil
    j=read('story.json')
    line=next((d for d in j.get('dialogue',[]) if d['id']==lid),None)
    require(line is not None and 'wav' in line,'Declare the external WAV path in the dialogue first')
    production.validate_acting(line)
    source=P(source)
    with wave.open(str(source)) as f:
        require((f.getframerate(),f.getnchannels(),f.getsampwidth())==(24000,1,2),'Import mono PCM16 24kHz WAV')
    target=P(line['wav'])
    target.parent.mkdir(exist_ok=True,parents=True)
    if source.resolve()!=target.resolve():shutil.copy2(source,target)
    save(str(target)+'.json',dict(request=production.request_hash(line),audio=filehash(target)))
    print('Imported take bound to text and acting. Listen before approving.')

def validate_performances(j):
    require(P('performance-review.json').is_file(),'Review voice delivery and music in performance-review.json')
    data=read('performance-review.json')
    score.inspect_mix(j)
    expected=dict(source=digest(j),stems={str(p).replace('\\','/'):filehash(p) for p in sorted(P('stems').glob('*.wav'))})
    require(data.get('evidence')==expected,'Changed soundtrack. Review the new mix.')
    require(data.get('checked') is True,'Listen to stems and mix before approving')
    for field in ('acting','music','balance'):
        quality.observation(data.get(field),'Sound '+field)
    require([r['id'] for r in data.get('lines',[])]==[d['id'] for d in j.get('dialogue',[])],'Missing acting reviews')
    seen=set()
    for r in data['lines']:
        key=quality.observation(r.get('finding'),r['id']+' delivery')
        require(key not in seen,'Repeated acting review '+r['id'])
        seen.add(key)
    require([r['id'] for r in data.get('score',[])]==[s['id'] for s in j.get('score',[])],'Missing score reviews')
    for r in data['score']:quality.observation(r.get('finding'),r['id']+' score')

def cmd_audio():
    j=read('story.json')
    brief=read('brief.json')
    production.validate_registry(j,brief,read('cast.json'))
    production.validate_score(j)
    for key in ['frames','aspect','title']:
        require(j.get(key)==brief[key],'Mismatch with brief.json: '+key)
    require(j['aspect'] in ['9:16','16:9'],'Unsupported aspect')
    lines,changed=validate_dialogue(j,brief,assign_ids=True,check_bounds=False)
    if changed:save('story.json',j)
    run(sys.executable,'audio.py','--dialogue-only')
    if lines:run('node','captions.js')
    cues=read('dialogue.json') if P('dialogue.json').exists() else []
    write_srt(cues)
    include_shots=False
    if j.get('shots') and all(s.get('beat','').strip() for s in j['shots']):
        try:
            resolve_timeline(j,cues)
            include_shots=True
        except ValueError:
            include_shots=False
    xs=write_xsheet(j,cues,include_shots=include_shots)
    if lines:
        pacing=[]
        stats=direction.pacing(dict(j,shots=j['shots'] if include_shots else []),cues,
                               read('levels.json'),lambda *entry:pacing.append(entry))
        P('proof').mkdir(exist_ok=True)
        save('proof/pacing.json',dict(stats=stats,issues=pacing))
        print('Voice timing: see proof/pacing.json before cutting.',len(pacing),'items')
    print(f"Audio OK: {len(xs['lines'])} lines, ends at frame {xs['dialogueEnd']} ({xs['dialogueEnd']/60:.2f}s / target {j['frames']/60:.2f}s)")
    print('Wrote voice.wav, mix.wav, dialogue.json, Thai.srt, xsheet.json, xsheet.md')
    if xs['dialogueEnd']>j['frames']:
        print(f"WARNING: dialogue exceeds brief by {xs['dialogueEnd']-j['frames']} frames ({(xs['dialogueEnd']-j['frames'])/60:.2f}s). Trim lines, increase speed, or revise brief.json.",file=sys.stderr)
    for ln in xs['lines']:
        mk=' '.join(f'@{k}={v}' for k,v in ln.get('markers',{}).items())
        fx=' [g2p-fix: '+','.join(ln['g2pFixes'])+']' if ln.get('g2pFixes') else ''
        print(f"  {ln['id']} [{ln['speaker']}] {ln['start']}..{ln['end']} ({ln['frames']}f, {ln['sec']:.2f}s){' '+mk if mk else ''}{fx}: {ln['text']}")
def cmd_animatic(cards_only=False):
    j0=read('story.json')
    brief=read('brief.json')
    lines,_=validate_dialogue(j0,brief,assign_ids=False,check_bounds=False)
    need_audio=not P('mix.wav').is_file() or (lines and not P('dialogue.json').is_file())
    if lines and P('xsheet.json').is_file():
        try:
            if read('xsheet.json').get('dialogueHash')!=dialogue_hash(lines):need_audio=True
        except (OSError,ValueError):need_audio=True
    if need_audio and lines:
        run(sys.executable,'audio.py','--dialogue-only')
        run('node','captions.js')
    j=prepare(use_levels=True,check_sets=False)
    if not P('mix.wav').is_file():
        run(sys.executable,'audio.py')
        if j.get('dialogue'):run('node','captions.js')
    else:
        try:check_audio(j)
        except ValueError:
            run(sys.executable,'audio.py')
            if j.get('dialogue'):run('node','captions.js')
    cues=read('dialogue.json') if (j.get('dialogue') and P('dialogue.json').exists()) else []
    write_xsheet(j,cues,include_shots=True)
    w,h=dimensions(j)
    aw,ah=w//4,h//4
    if aw%2:aw+=1
    if ah%2:ah+=1
    adir=P('proof/animatic')
    if adir.exists():shutil.rmtree(adir)
    adir.mkdir(parents=True,exist_ok=True)
    f_hdr=load_font(max(13,round(ah*0.048)))
    f_body=load_font(max(14,round(ah*0.052)))
    f_sub=load_font(max(13,round(ah*0.048)))
    bounds={0,j['frames']}
    for s in j['shots']:
        bounds.add(s['start'])
        bounds.add(s['start']+s['frames'])
    for c in cues:
        if 0<=c['start']<=j['frames']:bounds.add(c['start'])
        if 0<=c['end']<=j['frames']:bounds.add(c['end'])
    pts=sorted(p for p in bounds if 0<=p<=j['frames'])
    def shot_of(f):
        for i,s in enumerate(j['shots']):
            if s['start']<=f<s['start']+s['frames']:return i,s
        return len(j['shots'])-1,j['shots'][-1]
    fresh=False
    if not cards_only and P('proof/report.json').is_file():
        try:fresh=read('proof/report.json').get('hash')==digest(j)
        except (OSError,ValueError):pass
    list_lines=[]
    for idx,(a,b) in enumerate(zip(pts,pts[1:])):
        if b<=a:continue
        si,s=shot_of(a)
        ac=cue_at_frame(cues,a)
        thumb=P(f'proof/{si}-1.png')
        has_thumb=fresh and thumb.is_file()
        if has_thumb:
            img=Image.open(thumb).convert('RGBA').resize((aw,ah),Image.Resampling.LANCZOS)
            ov=Image.new('RGBA',(aw,ah),(0,0,0,0))
            od=ImageDraw.Draw(ov)
            od.rectangle([0,0,aw,round(ah*0.18)],fill=(14,16,28,195))
            if ac:od.rectangle([0,round(ah*0.76),aw,ah],fill=(14,16,28,210))
            img=Image.alpha_composite(img,ov).convert('RGB')
        else:
            img=Image.new('RGB',(aw,ah),(28,32,48))
            dr=ImageDraw.Draw(img)
            dr.rectangle([0,0,aw,round(ah*0.16)],fill=(18,21,34))
            dr.rectangle([0,round(ah*0.74),aw,ah],fill=(18,21,34))
        dr=ImageDraw.Draw(img)
        cut_tag=s.get('cut','normal')
        hdr=f"SHOT {si} [{cut_tag}] · {s['set']} · {a}..{b} ({(s['frames']/60):.2f}s)"
        dr.text((12,8),hdr,fill='#99e5df',font=f_hdr)
        if not has_thumb:
            by=round(ah*0.24)
            for ln in wrap_card_text(dr,f"BEAT: {s['beat']}",f_body,aw-24)[:6]:
                dr.text((12,by),ln,fill='#f4f1ea',font=f_body)
                by+=round(ah*0.072)
            actors=', '.join(a_.get('speaker') or a_.get('kind') for a_ in s.get('actors',[])) or 'none'
            dr.text((12,min(round(ah*0.66),by+8)),f"actors: {actors}",fill='#b8c0d9',font=f_hdr)
        else:
            dr.text((12,round(ah*0.085)),s['beat'][:48],fill='#f4f1ea',font=f_hdr)
        if ac:
            sy=round(ah*0.78)
            sub_txt=f"{ac.get('id','')} [{ac['speaker']}]: {ac['text'].replace(chr(10),' ')}"
            for ln in wrap_card_text(dr,sub_txt,f_sub,aw-24)[:2]:
                dr.text((12,sy),ln,fill='#ffe4ae',font=f_sub)
                sy+=round(ah*0.072)
        seg=adir/f'seg-{idx:04d}.png'
        img.save(seg)
        rel=seg.resolve().as_posix().replace("'","'\\''")
        list_lines.append(f"file '{rel}'")
        list_lines.append(f"duration {(b-a)/60:.6f}")
    if list_lines:
        list_lines.append(list_lines[-2])
    lst=adir/'list.txt'
    lst.write_text('\n'.join(list_lines)+'\n',encoding='utf8')
    sp.run(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',str(lst),'-i','mix.wav','-fps_mode','cfr','-r','60','-c:v','libx264','-preset','ultrafast','-crf','28','-pix_fmt','yuv420p','-c:a','aac','-ar','48000','-b:a','128k','-t',f"{j['frames']/60:.6f}",'-movflags','+faststart','animatic.mp4'],check=True)
    print(f"Animatic OK: animatic.mp4 ({len(pts)-1} segments, {j['frames']/60:.2f}s, {aw}x{ah})")
    tips=lint_editing(j,cues)
    if tips:print('Edit tips:',tips)
def draft(j):
    report=read('proof/report.json')
    require(report['hash']==digest(j),'Run preview before draft')
    quality.verify_files(report,j,reference,filehash)
    require(quality.immutable(read('review.json'))==report['review'],'Changed review metadata')
    P('proof/draft.json').unlink(missing_ok=True)
    report_hash=filehash('proof/report.json')
    w,h=dimensions(j)
    with sp.Popen(['node','art.js','draft'],stdout=sp.PIPE) as src:
        try:
            sp.run(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',f'{w//4}x{h//4}','-r','12','-i','-','-i','mix.wav','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-af',audio_filter(j),'-ar','48000','-c:a','aac','-t',str(j['frames']/60),'-movflags','+faststart','proof/review-cut.mp4'],stdin=src.stdout,check=True)
        finally:src.stdout.close()
        require(src.wait()==0,'Draft renderer failed')
    file='proof/review-cut.mp4'
    v,a=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',file]))['streams']
    require((v['width'],v['height'],int(v['nb_frames']))==(w//4,h//4,(j['frames']+4)//5)
            and a['codec_type']=='audio' and abs(float(a['duration'])-j['frames']/60)<.05,'Incomplete draft')
    require(report_hash==filehash('proof/report.json') and report['hash']==digest(j),'Changed sources during draft')
    save('proof/draft.json',dict(report=report_hash,video=filehash(file)))
    print('Review only: proof/review-cut.mp4')

def main():
    args=sys.argv[1:]
    if not args or args[0] not in ('audio','check','animatic','preview','draft','design','voice-requests','import-voice','preflight','render','publish','verify'):
        raise SystemExit('Use doctor, audio, check, animatic, preview, draft, preflight, render, publish or verify')
    mode=args[0]
    if mode=='design':
        cmd_design()
        return
    if mode=='voice-requests':
        cmd_voice_requests()
        return
    if mode=='import-voice':
        require(len(args)==3,'Use import-voice ID FILE')
        import_voice(args[1],args[2])
        return
    if mode=='audio':
        cmd_audio()
        return
    if mode=='animatic':
        cmd_animatic(cards_only='--cards' in args[1:])
        return
    if mode=='preview':
        j0=read('story.json')
        brief=read('brief.json')
        has_dialogue=bool(j0.get('dialogue'))
        if has_dialogue:
            validate_dialogue(j0,brief,assign_ids=False,check_bounds=False)
            if uses_anchors(j0.get('shots',[])):
                run(sys.executable,'audio.py','--dialogue-only')
                run('node','captions.js')
            job=prepare(use_levels=False)
            run(sys.executable,'audio.py')
            run('node','captions.js')
            if uses_anchors(job.get('shots',[])):
                job=prepare(use_levels=True)
            proof(job,audio_ready=True)
        else:
            job=prepare(use_levels=False)
            proof(job,audio_ready=False)
        return
    job=prepare(use_levels=True)
    if mode=='draft':draft(job)
    elif mode=='preflight':preflight(job)
    elif mode=='render':render(job)
    elif mode=='publish':publish(job)
    elif mode=='verify':
        preflight(job)
        result=verify(job,'delivery/final.mp4')
        subtitle=P('delivery/Thai.srt')
        if job.get('dialogue'):require(subtitle.is_file() and filehash(subtitle)==filehash('Thai.srt'),'Changed delivery subtitles')
        expected=dict(result,sha256=filehash('delivery/final.mp4'),sources=digest(job),review=review_stamp(),
                      subtitle=filehash(subtitle) if subtitle.exists() else None)
        require(read('delivery/delivery.json')==expected,'Final does not match reviewed project or delivery metadata')
        print(result)
    elif mode=='check':
        cues=read('dialogue.json') if (job.get('dialogue') and P('dialogue.json').exists()) else None
        print('Timeline OK',job['frames'],'frames,',len(job['shots']),'shots')
        tips=lint_editing(job,cues)
        if tips:print('Edit tips:',tips)
    else:raise ValueError('Use audio, check, animatic, preview, draft, preflight, render, publish or verify')


if __name__=='__main__':
    with exclusive():main()
