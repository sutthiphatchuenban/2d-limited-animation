"""Deterministic layered score and true separate stem exports, no external media."""
import json
import wave
from pathlib import Path
import numpy as np


def write_wav(file, a, sr=24000):
    Path(file).parent.mkdir(exist_ok=True, parents=True)
    with wave.open(str(file), 'wb') as f:
        f.setparams((a.shape[1], 2, sr, 0, 'NONE', 'NONE'))
        for start in range(0, len(a), sr * 5):
            f.writeframes((np.clip(a[start:start+sr*5], -1, 1) * 32767).astype('<i2').tobytes())


def render(cues, frames, sr=24000):
    out = np.zeros((frames * 400, 2))
    for cue in cues:
        start, end = cue['start'] * 400, cue['end'] * 400
        n = end-start
        t = np.arange(n)/sr
        duration = n/sr
        intensity = np.linspace(cue['intensity'], cue['endIntensity'], n)
        edge = np.minimum(1, np.minimum(t/.18, (duration-t)/.35)).clip(0, 1)
        beat = 60/cue['bpm']
        notes = cue['notes']
        mono = np.zeros(n)
        # Sustained harmonic bed, changing balance independently of shot cuts.
        for k, hz in enumerate(notes[:3]):
            mono += .15 * np.sin(2*np.pi*hz*(2 if cue['mood'] in ('tender','hope') else 1)*t + .06*np.sin(t*.9+k))
        step = beat/(2 if cue['mood']=='action' else 1)
        phase = np.mod(t, step)
        idx = (t/step).astype(int)
        freq = np.asarray(notes)[idx % len(notes)]
        pulse = np.sin(2*np.pi*freq*phase) + .2*np.sin(2*np.pi*2*freq*phase)
        mono += pulse * np.exp(-phase*(10 if cue['mood']=='action' else 6)) * (.2 + .45*intensity)
        if cue['mood'] in ('action','suspense'):
            q = np.mod(t, beat)
            mono += (.15+.35*intensity)*np.sin(2*np.pi*(58*q+34*(1-np.exp(-q*16))))*np.exp(-q*17)
        else:
            q = np.mod(t, beat*2)
            melody = np.asarray(notes)[((t/(beat*2)).astype(int)+2) % len(notes)]*2
            mono += .26*np.sin(2*np.pi*melody*q)*np.exp(-q*2)*(1-np.exp(-q*35))
        for frame in cue.get('hits', []):
            lo = (frame-cue['start'])*400
            count = min(sr//2,n-lo)
            q = np.arange(count)/sr
            mono[lo:lo+count] += .5*np.sin(2*np.pi*(65*q+28*q*q))*np.exp(-q*12)
        mono *= edge*(.65+.35*intensity)
        rms = np.sqrt(np.mean(mono*mono))
        if rms: mono *= 10**(cue['gainDb']/20)/rms
        out[start:end, 0] += mono*(.97+.03*np.sin(t*.8))
        out[start:end, 1] += mono*(.97-.03*np.sin(t*.8))
    return out


def metrics(a):
    rms = float(np.sqrt(np.mean(a*a)))
    peak = float(np.max(abs(a)))
    return dict(rmsDb=round(20*np.log10(max(rms,1e-9)),2),peakDb=round(20*np.log10(max(peak,1e-9)),2))


def inspect_mix(job):
    """Read pre-master stems, never infer audibility from a global LUFS figure."""
    def load(name):
        with wave.open('stems/'+name+'.wav') as f:
            if (f.getframerate(), f.getnchannels(), f.getnframes()) != (24000,2,job['frames']*400):
                raise ValueError('Wrong stem format or duration: '+name)
            return np.frombuffer(f.readframes(f.getnframes()),dtype='<i2').astype(float).reshape(-1,2)/32768
    for name in ('ambience','sfx'):
        load(name)
    voice,music=load('voice'),load('music')
    rows=[]
    for cue in job.get('score',[]):
        lo,hi=cue['start']*400,cue['end']*400
        vm,mm=metrics(voice[lo:hi]),metrics(music[lo:hi])
        gap=round(mm['rmsDb']-vm['rmsDb'],2)
        if mm['rmsDb'] < -45:
            raise ValueError(cue['id']+' music stem is silent or very quiet. Check the score and listen again.')
        if vm['rmsDb'] > -45 and gap < -24:
            raise ValueError(cue['id']+' music is over 24dB below voice on average. Check intended audibility.')
        rows.append(dict(id=cue['id'],voice=vm,music=mm,relativeDb=gap))
    return rows
