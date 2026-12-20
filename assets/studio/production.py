"""V9 production contracts. These validate provenance and completeness, not taste."""
import hashlib
import json
import re
import wave
from pathlib import Path
from quality import observation, require


def hashfile(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for block in iter(lambda: f.read(1048576), b''): h.update(block)
    return h.hexdigest()


def clean(text):
    return re.sub(r'\s+', ' ', re.sub(r'\[[A-Za-z0-9_-]+\]', '', text)).strip()


def request(line):
    # Cut markers never enter the acting channel. Acting remains separate from subtitles.
    data = {k: line.get(k) for k in ('id', 'speaker', 'voice', 'speed', 'pitch', 'styleIndex', 'phones')}
    data.update(text=clean(line.get('say', line['text'])), acting=line.get('acting'),context=line.get('context'))
    return data


def request_hash(line):
    return hashlib.sha256(json.dumps(request(line), ensure_ascii=False, sort_keys=True).encode()).hexdigest()


def validate_acting(line):
    a = line.get('acting')
    require(isinstance(a, dict), f"{line.get('id')} missing acting direction")
    for field in ('intention', 'emotion', 'delivery'):
        observation(a.get(field), f"{line.get('id')} acting.{field}")
    require(type(a.get('intensity')) in (float, int) and 0 <= a['intensity'] <= 1, 'acting.intensity must be 0..1')
    require(isinstance(a.get('emphasis'), list) and all(isinstance(x, str) and x and x in clean(line['text']) for x in a['emphasis']), 'acting.emphasis must quote words actually spoken')
    require(a.get('adapter') in ('makham', 'external'), 'acting.adapter must be makham or external')
    require((a['adapter'] == 'external') == ('wav' in line), 'External acting requires WAV. MakHam uses built-in voice.')
    if a['adapter']=='external':
        for field in ('provider','model','voiceId'):
            require(isinstance(a.get(field),str) and bool(a[field].strip()),'External acting requires '+field)
        require(isinstance(a.get('settings'),dict),'External acting settings must be recorded')
    if a['adapter'] == 'makham':
        require('speed' in line and .6 <= line['speed'] <= 1.4, 'Specify MakHam speed explicitly')
    return a


def validate_voice(line):
    validate_acting(line)
    if 'wav' not in line: return
    sidecar = Path(line['wav'] + '.json')
    require(sidecar.is_file(), f"Import {line['id']} with studio.py import-voice ID FILE; missing voice receipt")
    meta = json.loads(sidecar.read_text(encoding='utf-8-sig'))
    require(meta.get('request') == request_hash(line), f"{line['id']} acting changed. Regenerate and import the take.")
    require(meta.get('audio') == hashfile(line['wav']), f"{line['id']} WAV differs from imported take")
    with wave.open(line['wav']) as f:
        require((f.getframerate(), f.getnchannels(), f.getsampwidth()) == (24000, 1, 2), 'Need mono PCM16 24kHz voice')


VALID_RIGS = ('human', 'animal', 'bot')


def validate_identities(job, brief, cast):
    visible = {a['kind'] for s in job.get('shots', []) for a in s.get('actors', [])}
    for name in visible:
        d = cast.get(name, {})
        for key in ('glasses', 'moustache', 'headset'):
            require(key not in d or type(d[key]) is bool, name + ' ' + key + ' must be true or false')
            if d.get(key) and brief.get('visualStyle', 'storybook') == 'storybook':
                require(d.get('rig') == 'human', name + ' unsupported accessory ' + key)
    seen = {}
    for name in sorted(visible):
        d = cast[name]
        require(len(name) >= 2, name + ' needs a stable ID of at least two characters')
        observation(d.get('roleDesign'), name + ' roleDesign explain the visible design choices from the story')
        if brief.get('visualStyle') == 'custom':
            continue
        require(d.get('rig') in VALID_RIGS, name + ' unknown rig in cast.json (use human, animal, or bot)')
        human = d['rig'] == 'human'
        for k in (['skin', 'hair', 'coat', 'trim'] if human else ['coat', 'trim']):
            require(re.fullmatch('#[0-9a-fA-F]{6}', str(d.get(k))), name + ' missing color ' + k)
        if 'profile' not in d and 'panel' not in d:
            continue
        for field, low, high in [('profile', 0, 24), ('panel', 0, 22)]:
            v = d.get(field)
            require(isinstance(v, list) and len(v) == 5 and all(type(x) is int and low <= x <= high for x in v)
                    and max(v) - min(v) >= 10, name + ' draw five distinct contour heights for ' + field)
            for other, w in seen.get(field, []):
                require(sum(abs(x - y) for x, y in zip(v, w)) >= 22, f'{name} repeats {other} {field}. Redraw the contour')
            seen.setdefault(field, []).append((name, v))
        if human:
            require(d.get('back') in ('bun', 'flow', 'plaits', 'short'), name + ' choose back hair silhouette')
            require(d.get('jaw') in ('round', 'taper', 'broad'), name + ' choose jaw')
            require(d.get('part') in ('left', 'center', 'right'), name + ' choose hair part')


def character_files(job, brief):
    from difflib import SequenceMatcher
    names = sorted({a['kind'] for s in job['shots'] for a in s['actors']})
    paths = []
    signatures = {}
    for name in names:
        require(re.fullmatch(r'[\w\u0e00-\u0e7f-]+', name) is not None, 'Invalid character ID')
        p = Path('characters') / (name + '.js')
        require(p.is_file() and not p.is_symlink(), f'Draw {name} from scratch in {p.as_posix()}')
        src = p.read_text(encoding='utf-8-sig')
        code = re.sub(r'/\*.*?\*/|//[^\n]*', '', src, flags=re.S)
        require(not re.search(r'players\.draw|\brequire\s*\(|\bimport\b', code), name + ' must use original self-contained drawing code')
        require('exports.createRenderer' not in code, name + ' cannot embed an example renderer')
        for layer in ('body', 'head', 'face', 'details'):
            require(re.search(r'exports\.' + layer + r'\s*=', code), name + ' missing drawing layer ' + layer)
        signature = re.sub(r'\s+|#[0-9a-fA-F]{3,8}', '', code)
        for other, old in signatures.items():
            require(SequenceMatcher(None, signature, old, autojunk=False).ratio() < .90, name + ' copies drawing code from ' + other)
        signatures[name] = signature
        paths.append(p.as_posix())
    return paths


def validate_registry(job, brief, cast):
    style = brief.get('visualStyle', 'storybook')
    require(style in ('storybook', 'custom'), 'Unknown visualStyle')
    if style == 'custom':
        require(isinstance(brief.get('styleRequest'), str) and bool(brief['styleRequest'].strip()), 'Record the user request authorizing custom style')
    for s in job.get('shots', []):
        for a in s.get('actors', []):
            name = a['kind']
            require(name in cast, f'Unregistered actor {name}. Register the actual character before drawing.')
    validate_identities(job, brief, cast)
    for line in job.get('dialogue', []):
        require(line['speaker'] in cast or line['speaker'] == 'narrator' or line.get('offscreen') is True,
                f"Unregistered speaker {line['speaker']}; register or explicitly mark offscreen")


def validate_score(job):
    intent = job.get('plan', {}).get('musicIntent')
    require(intent in ('score', 'none'), 'Choose plan.musicIntent score or none explicitly')
    cues = job.get('score', [])
    require(isinstance(cues, list), 'score must be a list')
    if intent == 'none':
        require(not cues, 'musicIntent none conflicts with score')
        return
    require(bool(cues), 'Write score cues before mixing')
    previous = 0
    ids = set()
    for cue in cues:
        require(isinstance(cue.get('id'), str) and cue['id'] and cue['id'] not in ids, 'Unique score id required')
        ids.add(cue['id'])
        lo, hi = cue.get('start'), cue.get('end')
        require(type(lo) is int and type(hi) is int and previous <= lo < hi <= job['frames'], 'Score uses non-overlapping global frame intervals')
        previous = hi
        observation(cue.get('purpose'), 'Describe what the score supports')
        require(cue.get('mood') in ('suspense', 'action', 'tender', 'hope'), 'Unknown score mood')
        require(40 <= cue.get('bpm', 0) <= 180 and -30 <= cue.get('gainDb', -99) <= -12, 'Score bpm 40..180, gainDb -30..-12')
        require(all(type(cue.get(k)) in (int, float) and 0 <= cue[k] <= 1 for k in ('intensity', 'endIntensity')), 'Score intensity values must be 0..1')
        require(isinstance(cue.get('notes'), list) and 3 <= len(cue['notes']) <= 8 and all(40 <= x <= 1000 for x in cue['notes']), 'Score needs 3..8 notes in Hz')
        require(all(type(x) is int and lo <= x < hi for x in cue.get('hits', [])), 'Score hits are global frames within cue')
