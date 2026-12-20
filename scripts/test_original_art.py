"""Verify V14 original character isolation, empty-layer blocking, and anti-copy checks."""
from pathlib import Path
import subprocess, sys, tempfile, json

root = Path(__file__).resolve().parents[1]


def run(folder, *args, fail=None):
    r = subprocess.run([sys.executable, '-X', 'utf8', *args], cwd=folder, capture_output=True, encoding='utf8', errors='replace')
    assert (r.returncode and fail in r.stderr) if fail else not r.returncode, r.stderr[-500:]


with tempfile.TemporaryDirectory(dir=root.parent) as tmp:
    dst = Path(tmp) / 'film'
    run(root, 'scripts/new.py', dst, 'Original Art QA', '7.5s', '--no-speech')
    job = json.loads((dst / 'story.json').read_text('utf8'))
    job['plan'].update(hook='Test hook', cause='Test cause', payoff='Test payoff',
                       opening=dict(set='classroom', action='Two characters meet', reason='Opening test', landmarks=['chalkboard', 'window']))
    job['locations'] = dict(classroom='Warm wooden classroom')
    job['shots'] = [dict(frames=450, beat='Opening beat', text='', voice='none', set='classroom', camera=[480, 270, 1],
                         actors=[dict(kind='nara', at=[480, 440, 1])], fx=[])]

    def save(name, data):
        (dst / name).write_text(json.dumps(data), encoding='utf8')

    save('story.json', job)
    actor = dict(rig='human', coat='#674559', trim='#ffd692', skin='#e6a869', hair='#281922',
                 roleDesign='Articulated storybook coat with cuffed sleeves and sturdy boots',
                 habit='Touches the collar while thinking', goal='Finish the costume before class', voice='female')
    save('cast.json', dict(nara=actor))
    run(dst, 'studio.py', 'check', fail='from scratch')
    path = dst / 'characters/nara.js'
    source = '\n'.join('exports.' + layer + "=({box})=>box(0," + str(-i * 40 - 30) + ",30,20,'#abcdef')" for i, layer in enumerate(('body', 'head', 'face', 'details')))
    path.write_text(source + "\nrequire('../players')", encoding='utf8')
    run(dst, 'studio.py', 'check', fail='self-contained')
    path.write_text(source.split('exports.face')[0] + 'exports.face=()=>{}\nexports.details=()=>{}', encoding='utf8')
    run(dst, 'studio.py', 'design', fail='empty drawing layer')
    path.write_text(source, encoding='utf8')
    run(dst, 'studio.py', 'check')
    (dst / 'characters/nok.js').write_text(source.replace('#abcdef', '#114433'), encoding='utf8')
    job['shots'][0]['actors'].append(dict(kind='nok', at=[230, 440, 1]))
    save('story.json', job)
    save('cast.json', dict(nara=actor, nok=actor))
    run(dst, 'studio.py', 'check', fail='copies drawing code')
print('Original art isolation and negative cases OK')
