"""Exercise the renderer on isolated, intentionally minimal test shapes."""
import json
import os
from pathlib import Path
import subprocess as sp
import sys
import tempfile

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'assets/studio'))
import motion_review

def run(*args,fail=None):
    r=sp.run(args,encoding='utf8',errors='replace',capture_output=True)
    if fail:assert r.returncode and fail in r.stderr,r.stderr[-600:]
    else:assert not r.returncode,r.stderr[-600:]

def test(folder):
    run(sys.executable,'-X','utf8',str(ROOT/'scripts/new.py'),str(folder),'motion test','2s','--portrait','--no-speech')
    os.chdir(folder)
    def save(file,data):Path(file).write_text(json.dumps(data),encoding='utf8')
    save('cast.json',{'unit':dict(rig='human')})
    def shot(frame,x,y):
        return dict(start=frame,frames=60,actors=[dict(kind='unit',at=[x,690,1],to=[y,690,1],flip=True,walk=True)],
            camera=[270,480,1,275,520,1.16],set='lab',beat='Travel across the cut',text='',fx=[])
    job=json.loads(Path('story.json').read_text(encoding='utf8'))
    job.update(shots=[shot(0,345,285),shot(60,285,225)],actions=[dict(id='walk',type='walk',start=0,end=120,by='unit')])
    save('story.json',job)
    Path('custom.js').write_text("exports.sets={lab:()=>{}};exports.background=exports.foreground=()=>{}",encoding='utf8')
    module=Path('characters/unit.js')
    fixed="exports.body=({box})=>box(-22,-142,44,120,'red');exports.head=exports.face=exports.details=()=>{}"
    module.write_text(fixed,encoding='utf8')
    data=dict(actions=motion_review.plan(job))
    try:motion_review.verify(data,True)
    except ValueError as err:assert 'BLOCK' in str(err)
    else:raise AssertionError('camera and root motion masked a frozen pose')
    module.write_text(fixed+""";exports.body=({oval},s)=>{
        for(const [x,y] of s.pose.feet)oval(x,y-5,8,6,'blue')
        for(const [x,y] of s.pose.hands)oval(x,y,8,8,'red')
    }""",encoding='utf8')
    motion_review.verify(data,True)
    motion_review.verify(data,False)
    sheet=Path('proof/actions/walk-unit.jpg')
    sheet.write_bytes(b'changed')
    try:motion_review.verify(data,False)
    except ValueError as err:assert 'Changed action evidence' in str(err)
    else:raise AssertionError('tampered sheet accepted')
    job['actions'][0].update(type='lift',prop='crate',size=[68,60])
    for s in job['shots']:
        s['actors'][0].update(at=[310,690,1],to=[310,690,1],walk=False)
    save('story.json',job)
    run('node','art.js','motion',fail='Draw exports.props')
    with open('custom.js','a') as fp:fp.write(';exports.props={crate:()=>{}}')
    run('node','art.js','motion',fail='missing visible prop')
    with open('custom.js','a') as fp:fp.write(";exports.props.crate=({box})=>box(-34,-30,68,60,'orange')")
    run('node','art.js','motion',fail='exports.grip')
    with module.open('a') as fp:fp.write(';exports.grip=()=>{}')
    run('node','art.js','motion',fail='missing visible grip')
    print('Portrait, mirrored two-shot travel, frozen actor, proof tampering, missing prop and grip OK')

if __name__=='__main__':
    with tempfile.TemporaryDirectory(dir=ROOT.parent) as d:
        before=Path.cwd()
        try:test(Path(d)/'film')
        finally:os.chdir(before)
