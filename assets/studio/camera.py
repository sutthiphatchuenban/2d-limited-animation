"""V10 screen-space coverage, independent of actor ordering and shot labels."""
from collections import Counter
from itertools import combinations
import numpy as np
from PIL import Image, ImageDraw
from quality import observation

VIEWS=('front','threeQuarter','side','rearThreeQuarter','rear')
ANGLES=('eye','ots','pov','high','low','top','insert','tracking','rear','side')

def layout(s,cast,heads,w,h,u):
    p=u*u*(3-2*u)
    t={'linear':u,'in':u*u,'out':1-(1-u)**2}.get(s.get('cameraEase'),p)
    x,y,z,*end=s['camera']
    X,Y,Z=end or (x,y,z+.06)
    zoom=z+(Z-z)*t
    left=min(max(0,(x+(X-x)*t)*zoom-w/2),w*(zoom-1))
    top=min(max(0,(y+(Y-y)*t)*zoom-h/2),h*(zoom-1))
    result={}
    for a in s['actors']:
        name=a['kind']
        dx,dy,rx,ry=heads.get(cast.get(name,{}).get('rig',name),a.get('headBounds',(0,-190,80,85)))
        ax,ay,k=[v+(b-v)*(u if a.get('walk') else p) for v,b in zip(a['at'],a.get('to',a['at']))]
        result[name]=[((ax+dx*k)*zoom-left)/w,((ay+dy*k)*zoom-top)/h,2*ry*k*zoom/h]
    return result

def similar(a,b):
    if not a or a.keys()!=b.keys():return False
    return all(abs(x-X)<.095 and abs(y-Y)<.11 and abs(r-R)<.105
               for n,(x,y,r) in a.items() for X,Y,R in [b[n]])

def analyze(job,cast,heads,add):
    w,h=(540,960) if job.get('aspect')=='9:16' else (960,540)
    rows=[]
    for i,s in enumerate(job['shots']):
        def issue(code,msg,block=False):
            add('BLOCK' if block else 'REVIEW',i,code,s['start']+s['frames']//2,msg)
        actors=s['actors']
        points=[layout(s,cast,heads,w,h,u) for u in (.12,.5,.88)]
        mid=points[1]
        views={a['kind']:a.get('view','front') for a in actors}
        lateral='side' in views.values()
        views={k:('threeQuarter' if v=='side' else v) for k,v in views.items()}
        angle=s.get('angle','eye')
        if angle not in ANGLES:issue('camera-angle','Unknown angle',True)
        if len(actors)>=2 and any(a.get('lookAt') for a in actors) and angle=='eye':
            for old in reversed(rows[-3:]):
                if old['location']!=s['set']:break
                pair=sorted(set(old['points'][1])&set(mid))
                if len(pair)!=2:continue
                a,b=pair
                if (mid[a][0]-mid[b][0])*(old['points'][1][a][0]-old['points'][1][b][0])<-.015:
                    issue('axis-crossing','Verify axis change with establishing shot or visible crossing')
                break
        if angle=='ots' and not (len(actors)>=2 and actors[-1].get('view') in ('rear','rearThreeQuarter') and
                mid[actors[-1]['kind']][2]>1.12*min(p[2] for p in mid.values())):
            issue('false-ots','Draw the larger foreground shoulder last, facing away',True)
        if (angle=='side' and not lateral) or (angle=='rear' and not any(v.startswith('rear') for v in views.values())):
            issue('false-view','Declared angle missing corresponding actor view',True)
        if angle=='tracking' and not (len(s['camera'])==6 and s['camera'][:2]!=s['camera'][3:5] and any(a.get('to') for a in actors)):
            issue('false-track','Tracking needs camera travel and a moving subject',True)
        if angle in ('high','low','top','pov','insert'):
            issue('perspective','Inspect actual set perspective, occlusion and subject in rendered frame')
        for a in actors:
            n=a['kind']
            v=views[n]
            rig=cast.get(n,{}).get('rig')
            if v not in VIEWS or (v!='front' and rig not in ('bob','braids','elder','curl')):
                issue('unsupported-view',n+' needs a supported human view',True)
            if 'pitch' in a and (type(a['pitch']) not in (float,int) or not -1<=a['pitch']<=1):
                issue('head-pitch',n+' pitch must be -1..1',True)
            target=a.get('lookAt')
            if target:
                if target not in mid or target==n:issue('gaze-target','Missing or self gaze target',True)
                elif v not in ('rear','rearThreeQuarter'):
                    dx=mid[target][0]-mid[n][0]
                    if abs(dx)>.08 and dx*(-1 if a.get('flip') else 1)*(a.get('look',1) if v=='front' else 1)<=0:
                        issue('eyeline',n+' faces away from '+target,True)
        if len(actors)>=2 and all(v=='front' for v in views.values()) and not any(a.get('flip') or a.get('lookAt') for a in actors):
            issue('front-lineup','Check who is looking at whom and why everyone faces camera')
        for n,m in combinations(mid,2):
            if views[n].startswith('rear') or views[m].startswith('rear'):continue
            def obscured(frame):
                x,y,d=frame[n]
                X,Y,D=frame[m]
                return abs(x-X)*w<.29*min(d,D)*h and abs(y-Y)<.27*min(d,D)
            if all(obscured(frame) for frame in points):
                issue('hidden-face',n+' and '+m+' overlap throughout the shot',True)
        if mid:
            size=max(p[2] for p in mid.values())
            if (s.get('shotSize') in ('ECU','CU') and size<.28 or s.get('shotSize') in ('EWS','WS') and size>.54) and angle not in ('ots','insert'):
                issue('size-mismatch','Check declared size against screen head height '+str(round(size,2)))
        if len(actors)>1 and s.get('beat') and any(x in s['beat'] for x in ('เกาะไหล่','จับมือ','กำกุญแจ','ยื่นให้','ส่งให้')) and not s.get('contacts') and not s.get('prop'):
            issue('action-evidence','Beat suggests physical contact. Verify hands and prop in the shot')
        for event in s.get('contacts',[]):
            a=next((a for a in actors if a['kind']==event.get('by')),None)
            if not a or not event.get('target') or not (a.get('item')==event['target'] or
                    (event['target'] in mid and event['target']!=a['kind'] and a.get('gesture')=='offer' and abs(mid[a['kind']][0]-mid[event['target']][0])*w < mid[a['kind']][2]*h)):
                issue('missing-contact','Declared contact lacks corresponding actor, item or gesture',True)
            else:issue('contact-proof','Check fingers and occlusion on '+event['target']+' in real frames')
        row=dict(shot=i,frames=s['frames'],angle=angle,views=views,points=points,location=s['set'])
        def matches(b):
            return b['location']==s['set'] and b['views']==views and all(similar(x,y) for x,y in zip(points,b['points']))
        hits=[b['shot'] for b in rows[-10:] if matches(b)]
        if len(mid)>=2 and len(hits)<2:
            def arrangement(frame):
                return dict(enumerate(sorted(frame.values())))
            echoes=[b['shot'] for b in rows[-10:] if similar(arrangement(mid),arrangement(b['points'][1]))]
            if len(echoes)>=2:issue('layout-repeat','Similar screen layout across cuts '+str(echoes))
        if not s.get('title') and len(hits)>=2:
            consecutive=hits[-2:]==[i-2,i-1]
            reason=s.get('framingReason')
            if reason:observation(reason,'framingReason',[s.get('beat','')])
            issue('same-composition','Similar projected faces and views to '+str(hits)+'. Review motivation and visual change',consecutive and not reason)
        rows.append(row)
    groups=Counter()
    for r in rows:
        if r['views']:groups[tuple(sorted(r['views']))]+=r['frames']
    if len(rows)>=6 and groups:
        names,duration=groups.most_common(1)[0]
        if len(names)>1 and duration>=.25*sum(r['frames'] for r in rows):
            idx=next(r['shot'] for r in rows if tuple(sorted(r['views']))==names)
            add('REVIEW',idx,'dominant-group',job['shots'][idx]['start'],f'{names} share {duration/60:.1f}s. Check coverage across scenes')
    return rows

def proof(rows,write=False):
    tiles=[]
    previous=[]
    duplicates=[]
    for row in rows:
        i=row['shot']
        with Image.open(f'proof/{i}-1.png') as im:
            tile=im.convert('RGB')
        tile.thumbnail((192,108))
        tiles.append(tile)
        pixels=np.array(tile.resize((48,27)),dtype=float)
        hits=[k for k,old in previous[-10:] if np.abs(pixels-old).mean()<4]
        if len(hits)>=2:duplicates.append(dict(shot=i,similar=hits))
        previous.append((i,pixels))
    if write:
        for start in range(0,len(rows),60):
            batch=tiles[start:start+60]
            sheet=Image.new('RGB',(1000,132*((len(batch)+4)//5)),'#101420')
            draw=ImageDraw.Draw(sheet)
            for j,tile in enumerate(batch):
                x,y=j%5*200,j//5*132
                sheet.paste(tile,(x+(200-tile.width)//2,y))
                draw.text((x+5,y+109),str(start+j)+' '+rows[start+j]['angle'],fill='white')
            sheet.save('proof/camera-contact-sheet'+(f'-{start//60+1}' if start else '')+'.jpg',quality=92)
    return duplicates
