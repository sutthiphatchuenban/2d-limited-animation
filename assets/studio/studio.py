"""Run inside a generated project. All editing happens before final encoding."""
from pathlib import Path as P
from runtime import doctor,exclusive
import sys
if __name__=='__main__' and sys.argv[1:]==['doctor']:
    doctor()
    sys.exit(0)
import wave, tempfile
import sys,json,hashlib,subprocess as sp,os,shutil,math
import numpy as np
from PIL import Image,ImageDraw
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
def mark_dialogue(j,levels):
    cues=read('dialogue.json')
    subs=[]
    peaks={}
    for number,cue in enumerate(cues,1):
        left,right=cue['start'],cue['end']
        subs.append(f"{number}\n{stamp(left)} --> {stamp(right)}\n{cue['text']}\n")
        for i,s in enumerate(j['shots']):
            start=s['start']
            lo,hi=max(left,start),min(right,start+s['frames'])
            if lo>=hi:continue
            peak=lo+int(np.argmax(levels[lo:hi]))-start
            peaks.setdefault(str(i),[]).append(peak)
            times=s['previewFrames']
            marks={peak,lo-start,hi-start-1}
            s['previewFrames']=times[:3]+sorted((set(times[3:])|marks)-set(times[:3]))
    P('Thai.srt').write_text('\n'.join(subs),encoding='utf-8-sig')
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
def prepare(use_levels=True):
    j=read('story.json')
    brief=read('brief.json')
    for key in ['frames','aspect','title']:
        require(j.get(key)==brief[key],'Mismatch with brief.json: '+key)
    require(j['aspect'] in ['9:16','16:9'],'Unsupported aspect')
    for key in ('hook','cause','payoff'):
        require(meaningful(j.get('plan',{}).get(key)),'Write story.plan.'+key+' before drawing')
    require(j.get('locations'),'Name each location and visible landmarks in story.locations')
    cast=read('cast.json')
    for who,d in cast.items():
        require(d.get('rig') in ('braids','bob','curl','elder','cat','bot'),who+' unknown rig in cast.json')
        require(meaningful(d.get('goal')) and meaningful(d.get('habit')),who+' needs goal and physical habit')
    if 'bpm' in j:
        require(math.isfinite(j['bpm']) and 20<=j['bpm']<=240,'Invalid bpm')
    lines=j.get('dialogue',[])
    require(isinstance(lines,list),'dialogue must be a list')
    require(not lines or not brief.get('noSpeech'),'Brief requests silence')
    for i,line in enumerate(lines):
        label=f'Dialogue {i}: '
        require(meaningful(line.get('speaker')) and meaningful(line.get('text')),label+'speaker and text required')
        if 'wav' in line:
            require(line.get('voice')=='none' and P(line['wav']).is_file(),label+'invalid WAV')
        else:
            require(line.get('voice') in ('male','female'),label+'voice required')
        require(not ('gap' in line and 'start' in line),label+'choose start or gap')
        require(type(line.get('start',0)) is int and 0<=line.get('start',0)<j['frames'],label+'invalid start')
        require(type(line.get('gap',0)) is int and -30<=line.get('gap',0)<j['frames'],label+'invalid gap')
        require(math.isfinite(line.get('speed',.96)) and line.get('speed',.96)>0,label+'speed')
        if 'styleIndex' in line:
            require(type(line['styleIndex']) is int and 0<=line['styleIndex']<512,label+'invalid styleIndex')
        pages=line.get('pages',[line['text']])
        breaks=line.get('breaks',[])
        require(isinstance(pages,list) and all(meaningful(t) and len(t.splitlines())<=2 for t in pages),label+'use one or two rows per page')
        require(''.join(''.join(pages).split())==''.join(line['text'].split()),label+'subtitle text mismatch')
        require(len(pages)==len(breaks)+1 and all(type(n) is int and n>0 for n in breaks),label+'page timing')
    cursor=0
    subs=[]
    for i,s in enumerate(j['shots']):
        name=f'Shot {i}'
        require(s['beat'].strip() and isinstance(s['frames'],int) and s['frames']>=30,name+' needs action and >=30 frames')
        require(meaningful(s['set']) and meaningful(j['locations'].get(s['set'])),name+' missing location or landmarks')
        if 'caption' in s:
            rows=s['caption']
            require(j['aspect']=='9:16' and isinstance(rows,list) and 1<=len(rows)<=2 and all(isinstance(row,str) for row in rows) and ''.join(''.join(rows).split())==''.join(s['text'].split()),name+' caption must match speech text')
        require(s['voice'] in ('male','female','none'),name+' set/voice')
        require(isinstance(s['text'],str) and (s['text'].strip() or s['voice']=='none'),name+' text')
        if 'title' in s:require(isinstance(s['title'],list) and len(s['title'])==2 and s['title'][0],name+' title')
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
            if actor['kind'] in cast:
                role=cast[actor['kind']]
                require(actor.get('mood','calm') in ('calm','joy','shock','sad','angry'),name+' unknown mood')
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
            require(fx in ('knock','slide','drop','step','sting'),name+' unknown effect '+str(fx))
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
        s['start']=cursor
        cursor+=s['frames']
        if s['text']:subs.append(str(len(subs)+1)+'\n'+stamp(s['start'])+' --> '+stamp(cursor)+'\n'+s['text']+'\n')
    require(cursor==j['frames'] and cursor>=60,'Timeline total does not match requested duration')
    if use_levels and P('levels.json').exists():
        existing=read('levels.json')
        if len(existing)==cursor:mark_speech(j,existing,strict=False)
    save('story.json',j)
    if not lines:
        if any(s['voice']!='none' or 'wav' in s for s in j['shots']):
            print('Warning: using legacy per-shot voice. Prefer story.dialogue for continuous speech.',file=sys.stderr)
        P('Thai.srt').write_text('\n'.join(subs),encoding='utf-8-sig')
    run('node','art.js','sets')
    return j
def digest(j):
    h=hashlib.sha256()
    for f in ['runtime.py','cast.json','players.js','locations.js','brief.json','chunks.py','story.json','art.js','custom.js','audio.py','levels.json','mix.wav','Mitr-Medium.ttf','Srisakdi-Bold.ttf','studio.py']+(['captions.js','dialogue.json','Thai.srt'] if j.get('dialogue') else [])+[s['wav'] for s in j['shots']+j.get('dialogue',[]) if 'wav' in s]+j.get('assets',[]):
        h.update(P(f).read_bytes())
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
def evidence(i,s):
    return [dict(file=f'proof/{i}-{b}.png',frame=n,observation='') for b,n in enumerate(s['previewFrames'])]
def proof(j):
    w,h=dimensions(j)
    pw,ph=w//4,h//4
    tw,th=w//4,h//4
    previous=None
    P('proof').mkdir(exist_ok=True)
    if P('review.json').exists() and P('proof/report.json').exists():
        shutil.copyfile('review.json','review.previous.json')
    P('proof/report.json').unlink(missing_ok=True)
    run(sys.executable,'audio.py')
    if j.get('dialogue'):run('node','captions.js')
    check_audio(j)
    speech=mark_speech(j,read('levels.json'))
    save('story.json',j)
    run('node','art.js','preview')
    notes=[]
    files=[]
    for i,s in enumerate(j['shots']):
        if i%4==0:
            page=Image.new('RGB',(tw*4,(th+30)*min(4,len(j['shots'])-i)),(23,23,36))
            pen=ImageDraw.Draw(page)
        ref=reference(s)
        x,y=tw*3,i%4*(th+30)
        with Image.open(f'guide/vent/shot-{ref}.jpg') as refimg:
            refimg.thumbnail((tw,th))
            page.paste(refimg,(x,y+(th-refimg.height)//2))
        pen.text((x+12,y+th+6),f'VENT {ref:02d}   /   reference only',fill='#99e5df')
        if s.get('title') and s['actors']:notes.append(f'{i} title and actor share the frame. Check face clearance.')
        for actor in s['actors']:
            for point in [actor['at'],actor.get('to',actor['at'])]:
                x,y,z=point
                if actor['kind']=='boy':y-=174*z
                if not (0<=x<=w/2 and 0<=y<=h/2):notes.append(f'{i} actor outside stage at endpoint. Confirm intentional entrance/exit.')
        prev=None
        if s['set'] not in ('pond','room') and not s.get('title'):
            notes.append(f'{i} custom scene: compare silhouette, light and depth with guide/style.jpg')
        for b,n in enumerate(ticks(s)):
            with Image.open(f'proof/{i}-{b}.png') as im:
                require(im.size==(pw,ph) and im.getchannel('A').getextrema()==(255,255),f'Shot {i} empty edges')
                gray=np.asarray(im.convert('L'),dtype=float)
                require(gray.std()>4 and 6<gray.mean()<249,f'Shot {i} flat/black/white')
                if gray.mean()<28:notes.append(f'{i}/{b} check shadow detail')
                if b<3 and prev is not None and np.mean(abs(gray-prev))<.15:notes.append(f'{i}/{b} held frame?')
                if b==1:
                    view=gray[:int(ph*.69)]
                    if previous is not None and np.mean(abs(view-previous))<.55:
                        notes.append(f'{i} nearly identical to preceding composition above captions')
                    previous=view
                prev=gray
                if b>=3:
                    x,y=(b-3)%3*tw,((b-3)//3%4)*(th+30)
                    if (b-3)%12==0:
                        strip=Image.new('RGB',(tw*3,(th+30)*min(4,math.ceil((len(ticks(s))-b)/3))),(23,23,36))
                    strip.paste(im.resize((tw,th),Image.Resampling.LANCZOS),(x,y))
                    ImageDraw.Draw(strip).text((x+10,y+th+5),f'Shot {i}    +{n-s["start"]}f    {stamp(n)}',fill='#ffe4ae')
                    if (b-3)%12==11 or b==len(ticks(s))-1:
                        file=f'proof/event-{i}-{(b-3)//12}.jpg'
                        strip.save(file,quality=94)
                        files.append(file)
                    continue
                x,y=b*tw,i%4*(th+30)
                page.paste(im.resize((tw,th),Image.Resampling.LANCZOS),(x,y))
                pen.text((x+12,y+th+6),f'Shot {i}     {stamp(n)}',fill='#ffe4ae')
        if i%4==3 or i==len(j['shots'])-1:
            file=f'proof/sheet-{i//4}.jpg'
            page.save(file,quality=94)
            files.append(file)
    save('proof/report.json',dict(hash=digest(j),speechPeakFrames=speech,preview=[pw,ph],sheets=files,images={f:filehash(f) for f in files+sorted({f"guide/vent/shot-{reference(s)}.jpg" for s in j["shots"]})},warnings=notes,shots=len(j['shots'])))
    save('review.json',[dict(shot=i,beat=s['beat'],proof=proof_id(i,s),warnings=[n for n in notes if n.startswith(str(i)+' ') or n.startswith(str(i)+'/')],vent=reference(s),samples=evidence(i,s),anatomy='',continuity='',sound='',typography='',comparison='',visual='',motion='',resolution='',checked=False) for i,s in enumerate(j['shots'])])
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
    report=read('proof/report.json')
    require(report['hash']==digest(j),'Stale proof. Rebuild preview and inspect.')
    check_audio(j)
    for f,h in report['images'].items():
        require(filehash(f)==h,'Changed reference or sheet '+f)
    r=read('review.json')
    require(len(r)==len(j['shots']),'Missing reviews')
    seen=set()
    for i,(row,shot) in enumerate(zip(r,j['shots'])):
        label=f'Shot {i}: '
        require(row.get('shot')==i and row.get('beat')==shot['beat'] and row.get('proof')==proof_id(i,shot),label+'wrong shot or changed proof')
        require(row.get('checked') is True,label+'inspect actual images')
        require(row.get('vent')==reference(shot),label+'wrong Vent reference')
        samples=row.get('samples',[])
        expected=evidence(i,shot)
        require(len(samples)==len(expected),label+'missing frame reviews')
        for sample,e in zip(samples,expected):
            require(all(sample.get(k)==e[k] for k in ('file','frame')),label+'wrong frame or file')
            note=sample.get('observation')
            require(meaningful(note) and len(note.strip())>=8,label+'inspect '+e['file'])
        require(len({x['observation'].strip() for x in samples})>=3,label+'describe separate moments')
        for field in ('visual','motion','comparison','anatomy','continuity','sound','typography'):
            value=row.get(field)
            require(meaningful(value) and len(value.strip())>=8,label+'describe '+field+' from actual proof')
        entry=''.join((row['visual']+row['motion']).casefold().split())
        require(entry not in seen,label+'duplicate review; describe this shot')
        seen.add(entry)
        warnings=[n for n in report['warnings'] if n.startswith(str(i)+' ') or n.startswith(str(i)+'/')]
        if warnings:require(meaningful(row.get('resolution')) and len(row['resolution'].strip())>=8,label+'resolve '+str(warnings))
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
    return 'loudnorm=I=-16:TP=-1.5:LRA=10'
def render(j):
    preflight(j)
    initial=digest(j)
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
    save('pending.json',dict(result=result,hash=initial,video=filehash('pending.mp4')))
    save('flags.json',[dict(frame=n,observation='',accepted=False) for n in flags])
    if flags:
        raise ValueError('Inspect pending.mp4 frames in flags.json before studio.py publish')
    publish(j)
def publish(j):
    preflight(j)
    data=read('pending.json')
    require(data['hash']==digest(j) and data['video']==filehash('pending.mp4'),'Stale pending video')
    flags=read('flags.json')
    require([r['frame'] for r in flags]==data['result']['inspectFrames'],'Changed flags')
    for r in flags:
        require(r.get('accepted') is True and meaningful(r.get('observation')) and len(r['observation'].strip())>=8,'Review flagged frame '+str(r['frame']))
    os.replace('pending.mp4','final.mp4')
    save('delivery.json',dict(data['result'],sha256=data['video']))
    print(read('delivery.json'))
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
            if delta>18 or held==90:flags.append(n)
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
def main():
    if len(sys.argv)!=2 or sys.argv[1] not in ('check','preview','preflight','render','publish','verify'):
        raise SystemExit('Use doctor, check, preview, preflight, render, publish or verify')
    mode=sys.argv[1]
    job=prepare(use_levels=mode!="preview")
    if mode=='preview':proof(job)
    elif mode=='preflight':preflight(job)
    elif mode=='render':render(job)
    elif mode=='publish':publish(job)
    elif mode=='verify':
        preflight(job)
        require(read('delivery.json')['sha256']==filehash('final.mp4'),'Final file changed after publish')
        print(verify(job,'final.mp4'))
    elif mode=='check':print('Timeline OK',job['frames'])
    else:raise ValueError('Use check, preview, preflight, render, publish or verify')


if __name__=='__main__':
    with exclusive():main()
