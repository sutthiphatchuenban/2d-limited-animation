"""V13 action evidence. Pose data alone never proves visible performance."""
import hashlib
import json
import subprocess
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
from quality import require

def plan(job):
    process=subprocess.run(['node','motion.js'],input=json.dumps(job),encoding='utf8',capture_output=True)
    require(process.returncode==0,process.stderr.strip())
    return json.loads(process.stdout)

def attach(job,report):
    data=plan(job)
    brief=json.loads(Path('brief.json').read_text(encoding='utf-8-sig'))
    if not brief.get('study'):
        for issue in data['issues']:
            if issue['code']=='legacy-walk':
                shot=job['shots'][issue['shot']]
                if not shot.get('motionReason'):
                    issue['level']='BLOCK'
                    issue['message']+=': declare locomotion in story.actions'
                    report['blocks']+=1
                else:
                    from quality import observation
                    observation(shot['motionReason'],'Explain alternate motion',[shot['beat']])
    if data['events']:
        require(not brief.get('study'),'Actions need original pose-aware drawings')
        for sample in data['samples']:
            require(not set(sample['names']) & {'boy','granny','ghost'},'Use pose-aware modules for action actors')
    report['actions']=data
    report['issues'].extend(data['issues'])
    for mark in data['samples']:
        s=job['shots'][mark['shot']]
        n=mark['frame']-s['start']
        pf=s['previewFrames']
        if n not in pf:s['previewFrames']=pf[:3]+sorted(pf[3:]+[n])

def digest(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()

def verify(report,write):
    plan_data=report['actions']
    if not plan_data['events']:return
    path=Path('proof/actions/poses.json')
    if write:subprocess.run(['node','art.js','motion'],check=True)
    require(path.is_file(),'Missing isolated action proof. Run preview')
    rows=json.loads(path.read_text(encoding='utf8'))
    expected={(s['id'],s['frame'],n) for s in plan_data['samples'] for n in s['names']}
    require(len(rows)==len(expected) and {(r['id'],r['frame'],r['name']) for r in rows}==expected,'Incomplete action samples')
    evidence={str(path.as_posix()):digest(path)}
    groups={}
    for r in rows:
        name=f"proof/actions/{r['id']}-{r['frame']}-{r['name']}.png"
        require(name==r['file'] and Path(name).is_file(),'Missing action proof '+name)
        evidence[name]=digest(name)
        groups.setdefault((r['id'],r['name']),[]).append(r)
    summary=[]
    for (event,name),samples in groups.items():
        samples.sort(key=lambda r:r['frame'])
        typ=samples[0]['pose']['type']
        label=event+' / '+name
        limbs=['feet'] if typ in ('walk','run','stop') else ['hands']
        if typ in ('carry','push','pull','jump','fall','recover'):limbs=['hands','feet']
        if typ in ('crouch','rise'):limbs=[]
        tiles=[]
        for s in samples:
            with Image.open(s['file']) as im:
                require(im.size==(240,240),label+' unexpected tile dimensions')
                tiles.append(im.convert('RGBA'))
        masks=np.array([np.array(im)[:,:,3]>64 for im in tiles])
        change=int((masks.any(axis=0)^masks.all(axis=0)).sum())
        if typ in ('walk','run','stop','carry','push','pull'):
            legs=masks[:,175:210,:]
            require(int((legs.any(axis=0)^legs.all(axis=0)).sum())>=10,label+' BLOCK: no visible step at foot level')
        require(change>=18,label+' BLOCK: isolated silhouette is static')
        for limb in limbs:
            require(max(s['delta'][limb] for s in samples)>=8,label+' BLOCK: drawing ignores pose.'+limb)
        sheet_file=f'proof/actions/{event}-{name}.jpg'
        if write:
            board=Image.new('RGB',(960,260*((len(samples)+3)//4)),'#162338')
            draw=ImageDraw.Draw(board)
            for i,(s,tile) in enumerate(zip(samples,tiles)):
                x,y=(i%4)*240,(i//4)*260
                board.paste(tile,(x,y),tile)
                draw.text((x+8,y+232),f"{event}  f{s['frame']}",fill='white')
            board.save(sheet_file,quality=92)
        evidence[sheet_file]=digest(sheet_file)
        summary.append(dict(id=event,actor=name,sheet=sheet_file,changedPixels=change,checks=limbs))
    data=dict(summary=summary,files=evidence)
    dest=Path('proof/action-report.json')
    if write:dest.write_text(json.dumps(data,indent=2),encoding='utf8')
    else:require(dest.is_file() and json.loads(dest.read_text(encoding='utf8'))==data,'Changed action evidence')
    report['actionProof']=digest(dest)
