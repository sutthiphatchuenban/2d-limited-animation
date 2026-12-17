import numpy as np,wave, pathlib,json,os,hashlib
from runtime import model_path
P=pathlib.Path
job=json.loads(P('story.json').read_text(encoding="utf-8-sig"))
frames=job["frames"]
sr=24000
rng=np.random.default_rng(84)
mix=np.zeros((frames*400,2))
def add(at,a,pan=0):
    i=round(at*sr)
    if i<0:
        a=a[-i:]
        i=0
    b=mix[i:i+len(a)]
    if len(b):b+=a[:len(b),None]*np.sqrt([1-pan,1+pan])
def fade_edges(a,n):
    n=min(n,len(a)//2)
    if n>0:
        r=.5-.5*np.cos(np.linspace(0,np.pi,n))
        a[:n]*=r
        a[-n:]*=r[::-1]
    return a
def time(d):return np.arange(round(sr*d))/sr
def noise(d,m=1):
    x=rng.normal(size=round(d*sr)+m)
    z=x.cumsum()
    return (z[m:]-z[:-m])/np.sqrt(m)
def note(at,f,vol,d=4,p=0):
    t=time(d)
    y=sum(a*np.sin(6.283*f*r*t) for a,r in [(1,1),(.38,2.004),(.19,3.01),(.1,4.21)])
    add(at,vol*y*np.exp(-4*t/d)*(1-np.exp(-60*t)),p)
def thud(at,p=.45,amp=.3,base=171):
    t=time(.45)
    y=sum(a*np.sin(6.283*f*base*t)*np.exp(-t*r) for a,f,r in [(1,1,28),(.51,1.77,37),(.28,3.54,48),(.29,.56,21)])
    y+=noise(.45,3)*.6*np.exp(-t*144)
    for delay,g in [(0,1),(.041,.16),(.095,.095),(.183,.06)]:add(at+delay,y*amp*g,p)
def scrape(at,d=.6,p=0):
    t=time(d)
    add(at,(noise(d,19)*.06+.034*np.sin(1550*t+6*np.sin(t*31)))*np.sin(np.pi*t/d)**2,p)
session=None
def voice(s):
    global session,model,vocab,g2p
    if 'wav' in s:
        with wave.open(s['wav']) as w:
            if (w.getframerate(),w.getnchannels(),w.getsampwidth())!=(sr,1,2):raise ValueError('Need mono 24kHz PCM16')
            return np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(float)/32768
    if session is None:
        import onnxruntime as ort
        model=model_path()
        vocab=json.loads((model/'config.json').read_text(encoding='utf8'))['vocab']
        opts=ort.SessionOptions()
        opts.intra_op_num_threads=3
        session=ort.InferenceSession(str(model/'kokoro_thai.onnx'),opts,providers=['CPUExecutionProvider'])
        g2p=None
    ph=s.get('phones')
    if not ph:
        from fastthaig2p import G2P,ipa_to_kokoro
        if g2p is None:g2p=G2P()
        ph=ipa_to_kokoro(g2p.convert(s.get('say',s['text'])))
    ids=[0]+[vocab[x] for x in ph if x in vocab]+[0]
    if not 4<=len(ids)<=510:raise ValueError('Fix phones or split caption')
    speed=s.get('speed',.96)
    style=np.load(model/('newvoice_'+s['voice']+'.npy'))
    style_idx=max(0,min(len(style)-1,s.get('styleIndex',len(ids)-2)))
    version=[(f.stat().st_size,f.stat().st_mtime_ns) for f in (model/'kokoro_thai.onnx',model/('newvoice_'+s['voice']+'.npy'))]
    key=hashlib.sha256(str(('v2_trim',ids,s['voice'],speed,style_idx,str(model),version)).encode()).hexdigest()
    dest=P('cache')/(key+'.npy')
    if dest.exists():return np.load(dest)
    a=session.run(None,dict(input_ids=np.array([ids],np.int64),ref_s=style[style_idx].reshape(1,256),speed=np.array([speed],np.float32)))[0].flatten()
    nz=np.flatnonzero(abs(a)>.009)
    if not nz.size:raise ValueError('TTS returned silence. Check phones and text.')
    a=fade_edges(a[max(0,nz[0]-240):nz[-1]+360].copy(),120)
    np.save(dest,a)
    return a
P('cache').mkdir(exist_ok=True)
levels=np.zeros(frames)
def mix_line(s,pos,limit,label):
    a=voice(s)
    if not len(a) or not np.all(np.isfinite(a)) or abs(a).max()<.005:
        raise ValueError(f'{label} empty, invalid or silent voice')
    end=pos+(len(a)+399)//400
    if pos<0 or end>limit:
        raise ValueError(f'{label} needs frames {pos}..{end}, limit {limit}. Retime the dialogue.')
    max_gain=2.0 if len(a)<int(.75*sr) else 4.0
    a=a*min(.74/abs(a).max(),.149/np.sqrt(np.mean(a*a)),max_gain)
    for delay,gain in [(0,1),(.065,.062),(.114,.025)]:
        add(pos/60+delay,a*gain)
    rms=np.sqrt(np.mean(np.pad(a,(0,(-len(a))%400)).reshape(-1,400)**2,axis=1))
    levels[pos:end]=np.maximum(levels[pos:end],np.minimum(1,rms*5))
    return end

cues=[]
cursor=0
for i,line in enumerate(job.get('dialogue',[])):
    if 'start' in line:
        pos=line['start']
        if pos<cursor and not line.get('overlap'):
            raise ValueError(f'Dialogue {i} overlaps previous line ending at frame {cursor}')
    else:
        pos=max(0,cursor+line.get('gap',0 if i==0 else 3))
    end=mix_line(line,pos,frames,f'Dialogue {i}')
    cuts=[0]+line.get('breaks',[])+[end-pos]
    pages=line.get('pages',[line['text']])
    if any(a>=b for a,b in zip(cuts,cuts[1:])):
        raise ValueError(f'Dialogue {i} invalid subtitle breaks for {end-pos} frames')
    for page,left,right in zip(pages,cuts,cuts[1:]):
        cues.append(dict(start=pos+left,end=pos+right,speaker=line['speaker'],text=page,line=i))
    cursor=max(cursor,end)
P('dialogue.json').write_text(json.dumps(cues,ensure_ascii=False,indent=2),encoding='utf8')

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

beat=60.0/job.get('bpm',80)
for f0,f1,notes in spans(job['shots'],lambda s:tuple(s.get('notes',[110,164.81,220,293.66])) if s.get('music',True) else None):
    if not notes:continue
    t0,d=f0/60,(f1-f0)/60
    count=max(1,int(d/beat))
    for j in range(count):
        f=notes[j%len(notes)]
        note(t0+j*beat,f,.024 if j%len(notes)==0 else .014,min(beat*3.5,d-j*beat+.4),(-1)**j*.34)

for f0,f1,(_,rain) in spans(job['shots'],lambda s:(s['set'],bool(s.get('rain'))) if s.get('ambience',True) else None):
    t0,d=f0/60,(f1-f0)/60
    amp=.023 if rain else .008
    edge=round(min(.2,d/4)*sr)
    for pan in [-.64,.64]:
        add(t0,fade_edges(noise(d,34)*amp,edge),pan)

for i,s in enumerate(job['shots']):
    start=s['start']/60
    d=s['frames']/60
    if s['voice']!='none' or 'wav' in s:
        mix_line(s,s['start']+round(s.get('delay',.11)*60),s['start']+s['frames']-3,f'Shot {i}')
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
        else:raise ValueError('Unknown effect '+fx)
fade=min(sr,max(0,(frames-cursor)*400))
if fade:
    mix[-fade:]*=np.linspace(1,0,fade)[:,None]
P('levels.json').write_text(json.dumps(levels.round(3).tolist()))
with wave.open('mix.wav','wb') as w:
    w.setparams((2,2,sr,0,'NONE','NONE'))
    w.writeframes((np.tanh(mix)*32200).astype('<i2').tobytes())
