"""Render the shipped casts in isolation and check model-board coverage, never approve reviews."""
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import shutil
import subprocess
import sys
from PIL import Image
import runpy

root=Path(__file__).resolve().parents[1]
def read(p):
    return json.loads(p.read_text(encoding='utf-8-sig'))

def test(folder):
    subprocess.run([sys.executable,root/'scripts/new.py','--study',folder,'Cast QA','3s','--no-speech'],check=True)
    def save(name,value):
        (folder/name).write_text(json.dumps(value),encoding='utf8')
    cast={}
    for path,prefix in [('assets/studio',''),('references/siam-magic','magic-'),('references/performance','')]:
        for name,d in read(root/path/'cast.json').items():
            cast[prefix+name]=d
    study=runpy.run_path(str(root/'references/examples/draw_cast.py'))
    cast.update(student=study['student'],teacher=study['teacher'])
    for i,rig in enumerate(('braids','bob','curl','elder','cat','bot')):
        cast['new-'+rig]=dict(study['student'],rig=rig,profile=[4,14,20,10,2],panel=[18,7,3,8,19],
            back=('plaits','flow','short','bun','short','short')[i],headset=i==2)
    names=list(cast)+['boy','granny','ghost']
    job=read(folder/'story.json')
    job['shots'][0]['actors']=[dict(kind=k) for k in names]
    # Explicit isolated regression fixture, never set this flag on a film.
    save('brief.json',dict(read(folder/'brief.json'),study=True))
    save('cast.json',cast)
    save('story.json',job)
    subprocess.run(['node','art.js','design'],cwd=folder,check=True)
    routes=read(folder/'proof/design/renderers.json')
    assert routes=={name:('study' if name in cast else 'original') for name in names}
    count=0
    for name in names:
        human=cast.get(name,{}).get('rig') in ('braids','bob','curl','elder')
        with Image.open(folder/'proof/design'/(name+'.png')) as im:
            assert im.size==(960,1560 if human else 1130),name
            views=[]
            for i in range(12 if human else 8):
                x,y=i%4*240,i//4*430
                tile=im.crop((x,y,x+240,y+390))
                assert max(hi-lo for lo,hi in tile.convert('RGB').getextrema())>50,name
                views.append(tile.tobytes())
                count+=1
            if human:assert len({views[i] for i in (0,4,5,10)})==4,name
    print(len(names),'cast configurations,',count,'samples. Inspect art separately.')

if __name__=='__main__':
    if len(sys.argv)>1:
        path=Path(sys.argv[1]).resolve()
        if path.exists():raise SystemExit('Choose a new output folder')
        test(path)
    else:
        with TemporaryDirectory(dir=root.parent) as d:test(Path(d)/'film')
