import numpy as np,wave, pathlib,json,os,hashlib
from runtime import model_path
P=pathlib.Path
job=json.loads(P('story.json').read_text(encoding="utf-8-sig"))
frames=job["frames"]
sr=24000
rng=np.random.default_rng(84)
mix=np.zeros((frames*400,2))
def add(at,a,pan=0):
    b=mix[round(at*sr):round(at*sr)+len(a)]
    b+=a[:len(b),None]*np.sqrt([1-pan,1+pan])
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
    speed=s.get('speed',.88)
    version=[(f.stat().st_size,f.stat().st_mtime_ns) for f in (model/'kokoro_thai.onnx',model/('newvoice_'+s['voice']+'.npy'))]
    key=hashlib.sha256(str((ids,s['voice'],speed,str(model),version)).encode()).hexdigest()
    dest=P('cache')/(key+'.npy')
    if dest.exists():return np.load(dest)
    style=np.load(model/('newvoice_'+s['voice']+'.npy'))
    a=session.run(None,dict(input_ids=np.array([ids],np.int64),ref_s=style[len(ids)-2].reshape(1,256),speed=np.array([speed],np.float32)))[0].flatten()
    nz=np.flatnonzero(abs(a)>.009)
    if not nz.size:raise ValueError('TTS returned silence. Check phones and text.')
    a=a[max(0,nz[0]-900):nz[-1]+1700]
    np.save(dest,a)
    return a
P('cache').mkdir(exist_ok=True)
levels=np.zeros(frames)
for i,s in enumerate(job['shots']):
    start=s['start']/60
    d=s['frames']/60
    if s['voice']!='none' or 'wav' in s:
        a=voice(s)
        if not len(a) or not np.all(np.isfinite(a)):raise ValueError(f'Shot {i} empty or invalid voice samples')
        offset=round(s.get('delay',.32)*60)
        if offset<0 or len(a)>(s['frames']-offset-9)*400 or abs(a).max()<.005:raise ValueError(f'Shot {i} voice {len(a)/sr:.2f}s too long or silent. Shorten or retime.')
        a=a*min(.74/abs(a).max(),.149/np.sqrt(np.mean(a*a)))
        for delay,g in [(0,1),(.065,.062),(.114,.025)]:add(start+offset/60+delay,a*g)
        rms=np.sqrt(np.mean(np.pad(a,(0,(-len(a))%400)).reshape(-1,400)**2,axis=1))
        pos=s['start']+offset
        levels[pos:pos+len(rms)]=np.minimum(1,rms*5)
    if s.get('music',True):
        for j,f in enumerate(s.get('notes',[110,164.81,220,293.66])):
            note(start+j*d/4,f,.027 if j==0 else .015,d*1.1,(-1)**j*.34)
    if s.get('ambience',True):
        for pan in [-.64,.64]:
            add(start,noise(d,34)*(.023 if s.get('rain') else .008)*np.maximum(0,np.sin(np.pi*time(d)/d))**.3,pan)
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
mix[-sr:]*=np.linspace(1,0,sr)[:,None]
P('levels.json').write_text(json.dumps(levels.round(3).tolist()))
with wave.open('mix.wav','wb') as w:
    w.setparams((2,2,sr,0,'NONE','NONE'))
    w.writeframes((np.tanh(mix)*32200).astype('<i2').tobytes())
