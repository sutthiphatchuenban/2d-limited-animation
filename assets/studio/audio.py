import numpy as np,wave,pathlib,json,os,hashlib,sys,re,subprocess as sp
from runtime import model_path
import production,score
P=pathlib.Path
dialogue_only='--dialogue-only' in sys.argv[1:]
job=json.loads(P('story.json').read_text(encoding="utf-8-sig"))
production.validate_score(job)
frames=int(job.get("frames") or 0)
sr=24000
rng=np.random.default_rng(84)
mix=np.zeros((max(1,frames)*400,2))
MARKER_RE=re.compile(r'\[([A-Za-z0-9_-]+)\]')
def strip_markers(text):
    markers=[]
    clean=[]
    last=0
    for m in MARKER_RE.finditer(text):
        seg=text[last:m.start()]
        clean.append(seg)
        pos=len(re.sub(r'\s+',' ',''.join(clean)).strip())
        markers.append((m.group(1),pos))
        last=m.end()
    clean.append(text[last:])
    out=re.sub(r'\s+',' ',''.join(clean)).strip()
    total=max(1,len(out))
    return out,[(name,min(1.0,max(0.0,pos/total))) for name,pos in markers]
def fix_thai_phones(text,ph):
    notes=[]
    rules=[
        ('อยู่','อายุ',r'ʔa↓\.juː↘','juː↓'),
        ('อย่าง','อะอย่าง',r'ʔa↓\.jaːŋ↓','jaːŋ↓'),
        ('อย่า','อะอย่า',r'ʔa↓\.jaː↓','jaː↓'),
        ('อยาก','อะอยาก',r'ʔa↓\.jaːk↓','jaːk↓'),
        ('ไทย','ไทยะ',r'tʰaj→\.ja↑','tʰaj→'),
    ]
    for word,exc,pat,rep in rules:
        if word in text and exc not in text and re.search(pat,ph):
            ph=re.sub(pat,rep,ph)
            notes.append(f'{word}->{rep}')
    return ph,notes
routing_fx=False
def add(at,a,pan=0,buf=None):
    target=(fx_bus if routing_fx else mix) if buf is None else buf
    i=round(at*sr)
    if i<0:
        a=a[-i:]
        i=0
    b=target[i:i+len(a)]
    if len(b):b+=a[:len(b),None]*np.sqrt([1-pan,1+pan])
def fade_edges(a,n):
    n=min(n,len(a)//2)
    if n>0:
        r=.5-.5*np.cos(np.linspace(0,np.pi,n))
        a[:n]*=r
        a[-n:]*=r[::-1]
    return a
def smooth_lp(a,k=5):
    if k<=1 or len(a)<k:return a
    ker=np.ones(k)/k
    return np.convolve(a,ker,mode='same')
def time(d):return np.arange(round(sr*d))/sr
def noise(d,m=1):
    x=rng.normal(size=round(d*sr)+m)
    z=x.cumsum()
    return (z[m:]-z[:-m])/np.sqrt(m)
def note(at,f,vol,d=4,p=0,buf=None):
    t=time(d)
    y=sum(a*np.sin(6.283*f*r*t) for a,r in [(1,1),(.38,2.004),(.19,3.01),(.1,4.21)])
    add(at,vol*y*np.exp(-4*t/d)*(1-np.exp(-60*t)),p,buf=buf)
def thud(at,p=.45,amp=.3,base=171):
    t=time(.45)
    y=sum(a*np.sin(6.283*f*base*t)*np.exp(-t*r) for a,f,r in [(1,1,28),(.51,1.77,37),(.28,3.54,48),(.29,.56,21)])
    y+=noise(.45,3)*.6*np.exp(-t*144)
    for delay,g in [(0,1),(.041,.16),(.095,.095),(.183,.06)]:add(at+delay,y*amp*g,p)
def scrape(at,d=.6,p=0):
    t=time(d)
    add(at,(noise(d,19)*.06+.034*np.sin(1550*t+6*np.sin(t*31)))*np.sin(np.pi*t/d)**2,p)
def bell(at,p=0,amp=.032,base=698.46):
    t=time(1.05)
    y=sum(a*np.sin(6.283*base*r*t)*np.exp(-t*d) for a,r,d in [(1,1,4.8),(.22,2.01,3.4),(.28,2.76,4.8),(.14,4.07,6.5)])
    y*=(1-np.exp(-180*t))
    add(at,y*amp,p)
def door(at,p=0):
    # Latch click + woody thud
    t1=time(.09)
    click=(noise(.09,2)*.18+np.sin(6.283*1240*t1)*.08)*np.exp(-t1*65)
    add(at,click,p)
    thud(at+.07,p,.26,118)
def creak(at,d=.85,p=0):
    t=time(d)
    f=260+180*np.sin(t*5.5)+45*np.sin(t*29)
    phase=np.cumsum(6.283*f/sr)
    y=(np.sin(phase)*.045+np.sin(phase*2.02)*.025+noise(d,9)*.015)*np.sin(np.pi*t/d)**1.5
    add(at,y,p)
def thunder(at,d=2.6,p=0):
    t=time(d)
    env=(1-np.exp(-t*14))*np.exp(-t*1.35)*(0.7+0.3*np.sin(t*7.2))
    rumble=smooth_lp(noise(d,48),21)*.38
    boom=np.sin(6.283*52*t)*np.exp(-t*2.8)*.12
    add(at,fade_edges((rumble+boom)*env,600),p)
def whoosh(at,d=.38,p=0):
    t=time(d)
    env=np.sin(np.pi*t/d)**2
    y=smooth_lp(noise(d,6),7)*.22*env+np.sin(6.283*(180+420*t/d)*t)*.03*env
    add(at,y,p)
def pop_fx(at,p=0):
    t=time(.12)
    f=240+920*t/.12
    y=np.sin(np.cumsum(6.283*f/sr))*np.exp(-t*38)*.20
    add(at,y,p)
def clock_fx(at,p=0):
    t=time(.05)
    tick=(np.sin(6.283*2100*t)+.4*np.sin(6.283*3400*t)+noise(.05,2)*.25)*np.exp(-t*120)*.14
    add(at,tick,p)
def wind_fx(at,d=1.8,p=0):
    t=time(d)
    env=np.sin(np.pi*t/d)**1.6
    gust=smooth_lp(noise(d,28),15)*.11
    whistle=np.sin(6.283*(390+45*np.sin(t*2.1))*t)*.012
    add(at,(gust+whistle)*env,p)
def heart_fx(at,p=0):
    for delay,f,amp in [(0,58,.24),(.22,68,.18)]:
        t=time(.22)
        y=(np.sin(6.283*f*t)+.4*np.sin(6.283*f*1.5*t))*np.exp(-t*20)*amp
        add(at+delay,y,p)
def rustle_fx(at,d=.45,p=0):
    t=time(d)
    env=np.sin(np.pi*t/d)**1.4*(.6+.4*np.sin(t*28)**2)
    add(at,noise(d,3)*.065*env,p)
def pitch_shift(a,semitones):
    if not semitones or abs(semitones)<0.05:return a
    ratio=2.0**(semitones/12.0)
    tempo=max(0.5,min(2.0,1.0/ratio))
    raw=(np.clip(a,-1.0,1.0)*32767).astype('<i2').tobytes()
    flt=f'asetrate={sr*ratio:.3f},aresample={sr},atempo={tempo:.5f}'
    r=sp.run(['ffmpeg','-v','error','-f','s16le','-ar',str(sr),'-ac','1','-i','-','-af',flt,'-f','s16le','-ar',str(sr),'-ac','1','-'],input=raw,stdout=sp.PIPE,check=True)
    out=np.frombuffer(r.stdout,dtype='<i2').astype(float)/32768.0
    return out if len(out) else a
session=None
def voice(s):
    global session,model,vocab,g2p
    if s in job.get('dialogue',[]):production.validate_voice(s)
    pitch=float(s.get('pitch',0) or 0)
    if 'wav' in s:
        with wave.open(s['wav']) as w:
            if (w.getframerate(),w.getnchannels(),w.getsampwidth())!=(sr,1,2):raise ValueError('Need mono 24kHz PCM16')
            a=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(float)/32768
        if abs(pitch)>=0.05:a=pitch_shift(a,pitch)
        return a,'',[]
    if session is None:
        import onnxruntime as ort
        model=model_path()
        vocab=json.loads((model/'config.json').read_text(encoding='utf8'))['vocab']
        opts=ort.SessionOptions()
        opts.intra_op_num_threads=3
        session=ort.InferenceSession(str(model/'kokoro_thai.onnx'),opts,providers=['CPUExecutionProvider'])
        g2p=None
    ph=s.get('phones')
    g2p_notes=[]
    clean_text,_=strip_markers(s.get('text',''))
    spoken_text,_=strip_markers(s.get('say',clean_text))
    if not ph:
        from fastthaig2p import G2P,ipa_to_kokoro
        if g2p is None:g2p=G2P()
        ph=ipa_to_kokoro(g2p.convert(spoken_text))
        ph,g2p_notes=fix_thai_phones(spoken_text,ph)
    ids=[0]+[vocab[x] for x in ph if x in vocab]+[0]
    if not 4<=len(ids)<=510:raise ValueError('Fix phones or split caption')
    speed=s.get('speed',.96)
    style=np.load(model/('newvoice_'+s['voice']+'.npy'))
    style_idx=max(0,min(len(style)-1,s.get('styleIndex',len(ids)-2)))
    version=[(f.stat().st_size,f.stat().st_mtime_ns) for f in (model/'kokoro_thai.onnx',model/('newvoice_'+s['voice']+'.npy'))]
    key=hashlib.sha256(str(('v9_acting',production.request_hash(s),ids,s['voice'],speed,style_idx,round(pitch,2),str(model),version)).encode()).hexdigest()
    dest=P('cache')/(key+'.npy')
    if dest.exists():return np.load(dest),ph,g2p_notes
    a=session.run(None,dict(input_ids=np.array([ids],np.int64),ref_s=style[style_idx].reshape(1,256),speed=np.array([speed],np.float32)))[0].flatten()
    nz=np.flatnonzero(abs(a)>.009)
    if not nz.size:raise ValueError('TTS returned silence. Check phones and text.')
    a=fade_edges(a[max(0,nz[0]-240):nz[-1]+360].copy(),120)
    if abs(pitch)>=0.05:a=fade_edges(pitch_shift(a,pitch),120)
    np.save(dest,a)
    return a,ph,g2p_notes
P('cache').mkdir(exist_ok=True)
def synth_line(s,label):
    a,ph,g2p_notes=voice(s)
    if not len(a) or not np.all(np.isfinite(a)) or abs(a).max()<.005:
        raise ValueError(f'{label} empty, invalid or silent voice')
    max_gain=2.0 if len(a)<int(.75*sr) else 4.0
    a=a*min(.74/abs(a).max(),.149/np.sqrt(np.mean(a*a)),max_gain)
    return a,ph,g2p_notes
def apply_voice_preset(a,pos,preset):
    if preset=='voiceover':
        add(pos/60,a)
    elif preset=='memory':
        soft=smooth_lp(a,3)*.92
        for delay,gain in [(0,1.0),(.085,.13),(.185,.075),(.30,.038)]:
            add(pos/60+delay,soft*gain)
    elif preset=='distant':
        soft=smooth_lp(a,4)*.70
        for delay,gain in [(0,1.0),(.05,.15),(.11,.09),(.18,.045)]:
            add(pos/60+delay,soft*gain)
    else:
        for delay,gain in [(0,1),(.065,.062),(.114,.025)]:
            add(pos/60+delay,a*gain)
def place_line(a,pos,limit,label,preset='room'):
    end=pos+(len(a)+399)//400
    if pos<0 or end>limit:
        raise ValueError(f'{label} needs frames {pos}..{end}, limit {limit}. Retime the dialogue.')
    apply_voice_preset(a,pos,preset)
    rms=np.sqrt(np.mean(np.pad(a,(0,(-len(a))%400)).reshape(-1,400)**2,axis=1))
    levels[pos:end]=np.maximum(levels[pos:end],np.minimum(1,rms*5))
    return end
def mix_line(s,pos,limit,label):
    a,_,_=synth_line(s,label)
    preset=s.get('voicePreset','voiceover' if s.get('speaker')=='narrator' else 'room')
    return place_line(a,pos,limit,label,preset)
def snap_marker(ideal,pos,end):
    dur=max(1,end-pos)
    win=min(24,max(4,round(dur*.15)))
    lo=max(pos+1,ideal-win)
    hi=min(end-1,ideal+win)
    if hi<=lo:return max(pos,min(end,ideal))
    best,score=ideal,1e9
    for f in range(lo,hi+1):
        sc=float(levels[f])+abs(f-ideal)/(win+1)*.08
        if sc<score:score,best=sc,f
    return best

cues=[]
placed=[]
cursor=0
for i,line in enumerate(job.get('dialogue',[])):
    if 'start' in line:
        pos=line['start']
        if pos<cursor and not line.get('overlap'):
            raise ValueError(f'Dialogue {i} overlaps previous line ending at frame {cursor}')
    else:
        pos=max(0,cursor+line.get('gap',0 if i==0 else 3))
    a,ph,g2p_notes=synth_line(line,f'Dialogue {i}')
    end=pos+(len(a)+399)//400
    placed.append((i,line,pos,end,a,ph,g2p_notes))
    cursor=max(cursor,end)

if dialogue_only:
    out_frames=max(frames,cursor,1)
    if out_frames!=frames and frames>0 and cursor>frames:
        print(f'Warning: dialogue ends at frame {cursor} ({cursor/60:.2f}s) > story.frames {frames} ({frames/60:.2f}s)',file=sys.stderr)
    frames=out_frames
    mix=np.zeros((frames*400,2))
levels=np.zeros(frames)

for i,line,pos,end,a,ph,g2p_notes in placed:
    preset=line.get('voicePreset','voiceover' if line.get('speaker')=='narrator' else 'room')
    place_line(a,pos,frames,f'Dialogue {i}',preset)
    line_id=str(line.get('id') or f'd{i+1:02d}')
    clean_text,raw_markers=strip_markers(line['text'])
    marker_map={}
    for mname,ratio in raw_markers:
        ideal=pos+round((end-pos)*ratio)
        marker_map[mname]=snap_marker(ideal,pos,end)
    cuts=[0]+line.get('breaks',[])+[end-pos]
    pages=[strip_markers(p)[0] for p in line.get('pages',[clean_text])]
    if any(x>=y for x,y in zip(cuts,cuts[1:])):
        raise ValueError(f'Dialogue {i} invalid subtitle breaks for {end-pos} frames')
    for page,left,right in zip(pages,cuts,cuts[1:]):
        entry=dict(id=line_id,start=pos+left,end=pos+right,lineStart=pos,lineEnd=end,speaker=line['speaker'],text=page,line=i)
        if marker_map:entry['markers']=marker_map
        if ph:entry['phones']=ph
        if g2p_notes:entry['g2pFixes']=g2p_notes
        cues.append(entry)
P('dialogue.json').write_text(json.dumps(cues,ensure_ascii=False,indent=2),encoding='utf8')

# Preserve the isolated voice before adding score, ambience and effects.
score.write_wav('stems/voice.wav',mix)
if not dialogue_only:
    def spans(shots,key_fn):
        out=[]
        for s in shots:
            k=key_fn(s)
            if k is None:continue
            if out and out[-1][2]==k and out[-1][1]==s['start']:
                out[-1][1]=s['start']+s['frames']
            else:
                out.append([s['start'],s['start']+s['frames'],k])
        return out

    music_buf=score.render(job.get('score',[]),frames)
    ambience_buf=np.zeros_like(mix)
    for f0,f1,(_,rain) in spans(job['shots'],lambda s:(s['set'],bool(s.get('rain'))) if s.get('ambience',True) else None):
        t0,d=f0/60,(f1-f0)/60
        amp=.023 if rain else .008
        edge=round(min(.2,d/4)*sr)
        for pan in [-.64,.64]:
            add(t0,fade_edges(noise(d,34)*amp,edge),pan,buf=ambience_buf)

    score.write_wav('stems/ambience.wav',ambience_buf)
    mix+=ambience_buf
    del ambience_buf
    fx_bus=np.zeros_like(mix)
    for i,s in enumerate(job['shots']):
        start=s['start']/60
        d=s['frames']/60
        if s['voice']!='none' or 'wav' in s:
            mix_line(s,s['start']+round(s.get('delay',.11)*60),s['start']+s['frames']-3,f'Shot {i}')
        routing_fx=True
        if s.get('endStyle') and s.get('endSound',False):
            from signature import signature
            add(start,signature(s['endStyle'],d))
        for fx,at,*args in s['fx']:
            pos=start+at
            pan=args[0] if args else 0
            if fx=='knock':thud(pos,pan,.23)
            elif fx=='step':thud(pos,pan,.09,92)
            elif fx=='slide':scrape(pos,min(.6,d-at),pan)
            elif fx=='drop':
                q=time(.4)
                add(pos,.06*np.sin(6.28*(345*q+640*q*q))*np.exp(-q*23),pan)
            elif fx=='sting':note(pos,55,.116,3,pan)
            elif fx=='bell':bell(pos,pan)
            elif fx=='door':door(pos,pan)
            elif fx=='creak':creak(pos,min(.85,max(.2,d-at)),pan)
            elif fx=='thunder':thunder(pos,min(2.6,max(.5,d-at)),pan)
            elif fx=='whoosh':whoosh(pos,.38,pan)
            elif fx=='pop':pop_fx(pos,pan)
            elif fx=='clock':clock_fx(pos,pan)
            elif fx=='wind':wind_fx(pos,min(1.8,max(.4,d-at)),pan)
            elif fx=='heart':heart_fx(pos,pan)
            elif fx=='rustle':rustle_fx(pos,min(.45,max(.15,d-at)),pan)
            elif fx=='simmer':
                for k in range(7):
                    q=time(.085)
                    add(pos+k*.085,.029*np.sin(6.283*((245+53*(k%3))*q+1220*q*q))*np.sin(np.pi*q/.085)**3,pan)
            elif fx=='ceramic':
                for delay,f in [(0,481),(.085,625)]:
                    note(pos+delay,f,.043,.31,pan)
            elif fx=='rail':
                q=time(.95)
                add(pos,.022*noise(.95,42)*np.sin(np.pi*q/.95)**2,pan)
                for k in range(4):thud(pos+k*.17,pan,.042,118)
            else:raise ValueError('Unknown effect '+fx)
        routing_fx=False

    # Attenuate the effects stem independently of voice and ambience.
    env=np.convolve((levels>.08).astype(float),np.ones(13)/13,'same')[:frames]
    fx_bus*=np.repeat(.62-.31*env,400)[:,None]
    score.write_wav('stems/sfx.wav',fx_bus)
    mix+=fx_bus
    del fx_bus

    # Auto-ducking: lower music smoothly (~-4.4 dB) during speech
    if job.get('ducking',True) and np.any(levels>.08):
        speech_f=(levels>.08).astype(float)
        # Smooth ~180ms (11 frames) for natural attack/release
        ker=np.ones(11)/11
        env_f=np.convolve(speech_f,ker,mode='same')
        gain_s=np.repeat(1.0-0.40*np.clip(env_f,0,1),400)
        music_buf*=gain_s[:len(mix),None]
        mix+=music_buf
    else:
        mix+=music_buf
    score.write_wav('stems/music.wav',music_buf)
    P('stems/mix-report.json').write_text(json.dumps(dict(music=score.metrics(music_buf),cues=score.inspect_mix(job),notes='Pre-master stems. Listen to mix and encoded video before approval.'),indent=2))
fade=min(sr,max(0,(frames-cursor)*400))
if fade:
    mix[-fade:]*=np.linspace(1,0,fade)[:,None]
P('levels.json').write_text(json.dumps(levels.round(3).tolist()))
pcm=(np.tanh(mix)*32200).astype('<i2').tobytes()
with wave.open('mix.wav','wb') as w:
    w.setparams((2,2,sr,0,'NONE','NONE'))
    w.writeframes(pcm)
if dialogue_only:
    with wave.open('voice.wav','wb') as w:
        w.setparams((2,2,sr,0,'NONE','NONE'))
        w.writeframes(pcm)
