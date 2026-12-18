import os,sys,shutil,subprocess as sp,json
from pathlib import Path as P
from contextlib import contextmanager

def model_path():
    override=os.environ.get('MAKHAM_DIR')
    hub=P(os.environ.get('HF_HUB_CACHE',P(os.environ.get('HF_HOME',P.home()/'.cache/huggingface'))/'hub'))
    choices=[P(override)] if override else sorted(hub.glob('models--pythainlp--MakHamTTS/snapshots/*/fastthaig2p_model'))
    for path in choices:
        if all((path/f).is_file() and (path/f).stat().st_size>0 for f in ('config.json','kokoro_thai.onnx','newvoice_male.npy','newvoice_female.npy')):
            return path
    raise ValueError('Missing MakHamTTS files. Set MAKHAM_DIR to fastthaig2p_model. See guide/project.md')

def doctor():
    issues=[]
    for name in ('node','ffmpeg','ffprobe'):
        if not shutil.which(name):issues.append('Missing '+name)
    if shutil.which('node'):
        r=sp.run(['node','-e',"if (+process.versions.node.split('.')[0]<22) process.exit(2);require('@napi-rs/canvas').createCanvas(2,2)"])
        if r.returncode:issues.append('Use Node 22+ and npm ci in this project')
    for name in ('numpy','PIL.Image'):
        try:__import__(name)
        except ImportError:issues.append('Install numpy pillow in '+sys.executable)
    for f in ('Srisakdi-Bold.ttf','Mitr-Medium.ttf','guide/inspection.md','guide/vent/shot-6.jpg','guide/vent/move-7.jpg'):
        if not P(f).is_file():issues.append('Missing '+f)
    j=json.loads(P('story.json').read_text('utf-8-sig'))
    voice=[s for s in j.get('shots',[])+j.get('dialogue',[]) if s.get('voice') in ('male','female') and not s.get('wav')]
    if voice:
        try:model_path()
        except ValueError as e:issues.append(str(e))
        try:import onnxruntime
        except ImportError:issues.append('Install onnxruntime')
        if any(not s.get('phones') for s in voice):
            try:from fastthaig2p import G2P,ipa_to_kokoro
            except ImportError:issues.append('Install FastThaiG2P in this Python or supply reviewed phones. See guide/project.md')
    if issues:raise SystemExit('\n'.join(issues))
    print('Tools ready. TTS shots:',len(voice),'Python:',sys.executable)

@contextmanager
def exclusive():
    # Advisory OS lock releases on crash. Never unlink an active lock file.
    with open('.studio.lock','a+b') as f:
        if not f.tell():f.write(b'0');f.flush()
        f.seek(0)
        try:
            if os.name=='nt':
                import msvcrt
                msvcrt.locking(f.fileno(),msvcrt.LK_NBLCK,1)
            else:
                import fcntl
                fcntl.flock(f,fcntl.LOCK_EX|fcntl.LOCK_NB)
        except OSError as e:raise RuntimeError('Another studio command is active in this project') from e
        yield
