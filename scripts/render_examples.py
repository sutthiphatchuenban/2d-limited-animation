"""Rebuild published study boards from the studio, never from an old thumbnail."""
import argparse, io, json, re, shutil, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[1]
ref = root/'references'
font = ImageFont.truetype(str(root/'assets/studio/Mitr-Medium.ttf'), 17)

def board(file, images, cols, width=480, labels=None):
    height = round(width * images[0].height / images[0].width)
    step = height + (34 if labels else 0)
    out = Image.new('RGB',(width*cols,step*((len(images)+cols-1)//cols)),'#111627')
    draw = ImageDraw.Draw(out)
    for i, im in enumerate(images):
        x,y = i%cols*width,i//cols*step
        assert abs(im.width/im.height-width/height)<.01
        out.paste(im.resize((width,height),Image.Resampling.LANCZOS),(x,y))
        if labels:
            draw.text((x+12,y+height+4),labels[i],font=font,fill='#ffe1af')
    out.save(ref/file,quality=94,subsampling=0)

def vent(movie):
    def frame(t):
        data = subprocess.check_output(['ffmpeg','-v','error','-ss',str(t),'-i',movie,
                                        '-frames:v','1','-f','image2pipe','-vcodec','png','-'])
        return Image.open(io.BytesIO(data)).convert('RGB')
    for act in range(3):
        row=[]
        for i in range(act*12,act*12+12):
            im=frame(i*5+2.5)
            board(f'vent/shot-{i}.jpg',[im],1,960)
            row.append(im)
        board(f'vent/act-{act}.jpg',row,3)
    board('style.jpg',[frame(i*5+2.5) for i in (4,6,8,16,20,21,27,29,33)],3,560)
    for t in (145.9,171.4,176):
        board(f'vent/{t}.jpg',[frame(t)],1,1152)
    rows=re.findall(r'vent/move-(\d+)\.jpg\) \| ([.\d ]+)\|',(ref/'characters.md').read_text('utf8'))
    assert len(rows)==7
    for i, times in rows:
        board(f'vent/move-{i}.jpg',[frame(int(i)*5+float(t)) for t in times.split()],3,560)



def render(base,name,voice=None):
    folder=base/name
    source=root/'scripts/gallery/motion' if name=='motion' else ref/name
    f=source/'story.json' if source.is_dir() else ref/'examples'/f'{name}.json'
    if name=='water':
        f=ref/'example.json'
    job=json.loads(f.read_text('utf8'))
    shots=job['shots']
    options=[] if name=='motion' else ['--study']
    if not job.get('dialogue'):
        options.append('--no-speech')
    if job.get('aspect')=='9:16':
        options.append('--portrait')
    subprocess.run([sys.executable,root/'scripts/new.py',folder,job['title'],str(job['frames']/60)+'s',*options],
                   check=True,stdout=subprocess.DEVNULL)
    def run(*cmd):
        subprocess.run(cmd,cwd=folder,check=True,stdout=subprocess.DEVNULL)
    if source.is_dir():
        for path in source.iterdir():
            if path.suffix=='.js' or path.name=='cast.json':
                shutil.copy(path,folder)
        if name=='motion':
            shutil.copytree(source/'characters',folder/'characters',dirs_exist_ok=True)
        if name=='station':
            with (folder/'custom.js').open('a',encoding='utf8') as js:
                js.write("\nObject.assign(exports.sets,require('./station.js').sets)\n")
    if voice:
        timed=json.loads((voice/'story.json').read_text('utf-8-sig'))
        assert [s['text'] for s in job['dialogue']]==[s['text'] for s in timed['dialogue']]
        assert len(shots)==len(timed['shots'])
        for s,t in zip(shots,timed['shots']):
            assert s.get('to')==t.get('to') and s['set']==t['set']
            s.setdefault('frames',t['frames'])
            assert s['frames']==t['frames']
        for key in ['levels.json','dialogue.json']:
            shutil.copy(voice/key,folder)
    pos=0
    for s in shots:
        s['start']=pos
        pos+=s['frames']
    assert pos==job['frames']
    (folder/'story.json').write_text(json.dumps(job,ensure_ascii=False),'utf8')
    def still(i,n=None):
        n=shots[i]['frames']//2 if n is None else n
        run('node','art.js','still',str(i),str(n))
        return Image.open(folder/'detail.png').convert('RGB')
    print(name,flush=True)
    if name=='motion':
        run(sys.executable,'studio.py','check')
        run(sys.executable,'studio.py','preview')
        run(sys.executable,'studio.py','draft')
        run('ffmpeg','-v','error','-y','-i','proof/review-cut.mp4','-an','-c:v','libwebp_anim',
            '-quality','78','-loop','0',ref/'examples/motion.webp')
        ids=[(0,55),(1,12),(1,92),(1,170),(2,88),(3,31),(3,62),(3,105),(4,95),(5,90),(6,90),(6,162)]
        board('examples/motion.jpg',[still(i,n) for i,n in ids],3,560,
              [f"{job['actions'][i]['type']}   /   F{shots[i]['start']+n:04}" for i,n in ids])
    elif name=='station':
        imgs=[still(0,i) for i in (0,70,84,120,160,200,240,300,350)]
        board('station/contact.jpg',imgs,3,360)
        board('station/revised.jpg',imgs[::4],3,360)
    elif name=='siam-magic':
        board('siam-magic/contact.jpg',[still(i) for i in (1,8,20,26,30,33,49,56,72,80,89,92)],3,576)
    elif name=='performance':
        run('node','art.js','design')
        for p in (folder/'proof/design').glob('*.png'):
            board('performance/'+p.stem+'-design.jpg',[Image.open(p).convert('RGB')],1,960)
        board('performance/contact.jpg',[still(i) for i in range(8)],2,640)
    elif name=='water':
        board('examples/water.jpg',[still(i) for i in range(4)],2,640)
    elif name=='coverage':
        board('examples/coverage.jpg',[still(i) for i in range(5)]+[still(4,shots[4]['frames']-2)],2,640,
              [s['angle'] for s in shots]+['End'])
    else:
        ids=[(i,int(s['frames']*u)) for i,s in enumerate(shots) for u in (.08,.5,.92)]
        board(f'examples/{name}.jpg',[still(i,n) for i,n in ids],3,360 if name=='bot' else 560,
              [f"Shot {i}   /   F{shots[i]['start']+n:04}" for i,n in ids])

def cast(folder):
    import test_cast
    test_cast.test(folder)
    tiles=[]
    names=[]
    for p in sorted((folder/'proof/design').glob('*.png')):
        with Image.open(p) as im:
            tiles.append(im.crop((0,0,240,390)).convert('RGB'))
            names.append(p.stem)
    board('examples/cast.jpg',tiles,9,216,names)

def titles(folder):
    subprocess.run(['node',root/'scripts/gallery/titles.js',folder],cwd=root/'assets/studio',check=True)
    styles=['thriller0.24','thriller0.6','drama0.6','scifi0.6','adventure0.6','quiet0.6']
    board('examples/titles.jpg',[Image.open(folder/(n+'.png')).convert('RGB') for n in styles],
          2,640,['Reveal','Thriller','Drama','Sci-fi','Adventure','Quiet'])

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('sources',type=Path)
    parser.add_argument('only',nargs='*')
    args=parser.parse_args()
    inputs={'water':'v8-check/voice','performance':'v9-check/repro','siam-magic':'siam-magic-5m'}
    with tempfile.TemporaryDirectory(dir=root.parent) as temp:
        for name in args.only or ['vent','cast','titles','motion','station','coverage','bot','classroom','market',*inputs]:
            if name=='vent':
                vent(args.sources/'Vent/Grandmas-Vent.mp4')
            elif name=='cast':
                cast(Path(temp)/'cast')
            elif name=='titles':
                titles(Path(temp))
            else:
                render(Path(temp),name,args.sources/inputs[name] if name in inputs else None)

if __name__=='__main__':
    main()
