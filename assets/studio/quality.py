"""Checks for review evidence. Text checks detect shortcuts, not artistic merit."""
import json
import re
import unicodedata
from difflib import SequenceMatcher
from pathlib import Path
from hashlib import sha256


def require(ok, message):
    if not ok:
        raise ValueError(message)


def fingerprint(value):
    return sha256(json.dumps(value, ensure_ascii=False, sort_keys=True,
                             separators=(',', ':')).encode()).hexdigest()


def norm(text):
    value = unicodedata.normalize('NFKC', text).casefold()
    return ''.join(c for c in value if unicodedata.category(c)[0] in 'LM')


def observation(text, label, sources=()):
    require(isinstance(text, str), label+' needs an observation')
    key = norm(text)
    filler = ('ok', 'pass', 'passed', 'good', 'done', 'todo', 'checked', 'test',
              'looks good', 'all good', 'no issues', 'same as above', 'placeholder',
              'ผ่าน', 'เรียบร้อย', 'ปกติ', 'ตรวจแล้ว', 'เหมือนเดิม', 'ตามบท', 'ไม่มีปัญหา')
    rest = key
    for phrase in sorted(map(norm, filler), key=len, reverse=True):
        rest = rest.replace(phrase, '')
    require(len(key) >= 12 and len(set(key)) >= 5 and len(rest) >= 6
            and not re.fullmatch(r'(.{1,12})\1+', key),
            label+' describe concrete details, not placeholders')
    require(key not in {norm(v) for v in sources if isinstance(v, str)},
            label+' copied from the plan, caption or warning')
    return key


FIELDS = ('scene', 'visual', 'motion', 'comparison', 'anatomy', 'contact',
          'materials', 'continuity', 'sound', 'typography')


def validate_notes(rows, shots):
    prior = {}
    prose_history = []
    frames = {}
    for i, (row, shot) in enumerate(zip(rows, shots)):
        label = f'Shot {i}: '
        sources = [shot['beat'], row['landmarks'], shot.get('text'), *row['warnings']]
        sources.extend((v.get('cue') or {}).get('text') for v in row['samples'])
        seen = set()
        for sample in row['samples']:
            name = sample['file']
            key = observation(sample.get('observation'), name, sources)
            require(key not in frames, name+' repeats observation from '+frames.get(key, ''))
            frames[key] = name
            seen.add(key)
        keys = {}
        for field in FIELDS:
            key = observation(row.get(field), label+field, sources)
            require(key not in seen, label+'duplicate note in '+field)
            keys[field] = key
            seen.add(key)
        # A shared sound bed or a recurring set is legitimate. A copied report is not.
        matches = {}
        for field, key in keys.items():
            for previous in prior.get((field, key), []):
                matches[previous] = matches.get(previous, 0) + 1
                require(matches[previous] < 4, label+f'four or more fields copied from shot {previous}')
            prior.setdefault((field, key), []).append(i)
        # Detect the actual failure mode: template prose plus changed shot code.
        comparisons = []
        for field in FIELDS:
            value = re.sub(r'รหัส[^\s,.]*|(?:shot|frame|code)\s*[\w-]+', '', row[field], flags=re.I)
            comparisons.append(norm(value))
        for previous, old in prose_history:
            similar = sum(len(x)>=24 and SequenceMatcher(None,x,y,autojunk=False).ratio()>.84 for x,y in zip(comparisons,old))
            require(similar<4,label+f'near-duplicate report from shot {previous}; describe the actual frames')
        prose_history.append((i,comparisons))
        if row['warnings']:
            reason = observation(row.get('resolution'), label+'resolution', sources)
            require(reason not in seen, label+'explain how warnings were resolved')


def immutable(rows):
    # The reviewer owns only the decision and the prose, never asset IDs or timing.
    result = []
    for row in rows:
        fixed = {k:v for k,v in row.items() if k not in (*FIELDS, 'checked', 'resolution', 'samples')}
        fixed['direction'] = [{k:v for k,v in issue.items() if k != 'finding'} for issue in row['direction']]
        fixed['samples'] = [{k:v for k,v in s.items() if k != 'observation'} for s in row['samples']]
        result.append(fixed)
    return fingerprint(result)


def proof_files(shots, reference):
    files = set()
    for i, shot in enumerate(shots):
        files.add(f'proof/sheet-{i//4}.jpg')
        files.add(f'guide/vent/shot-{reference(shot)}.jpg')
        for b in range(len(shot['previewFrames'])):
            files.add(f'proof/{i}-{b}.png')
            if b >= 3:
                files.add(f'proof/event-{i}-{(b-3)//12}.jpg')
    return files


def verify_files(report, job, reference, filehash):
    expected = proof_files(job['shots'], reference)
    require(set(report['images']) == expected, 'Incomplete proof inventory. Rebuild preview.')
    require(set(report['sheets']) == {f for f in expected if f.startswith('proof/') and f.endswith('.jpg')},
            'Missing review sheet or event')
    for name in sorted(expected):
        require(Path(name).is_file() and filehash(name) == report['images'][name], 'Changed proof: '+name)


def validate_direction(rows, report):
    seen = set()
    for i, row in enumerate(rows):
        expected = [(v['code'],v['frame']) for v in report['issues'] if v['shot']==i]
        if not expected and not row.get('direction'):
            continue
        require([(v['code'],v['frame']) for v in row['direction']]==expected,
                f'Shot {i} missing direction issues')
        for issue in row['direction']:
            label = f"Shot {i} {issue['code']} frame {issue['frame']}"
            key = observation(issue.get('finding'),label,
                              [row['beat'],row['resolution'],*row['warnings'],*(row[f] for f in FIELDS)])
            require(key not in seen,label+' repeated direction evidence')
            seen.add(key)
