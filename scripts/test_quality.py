"""Test rejection of bad evidence on a temporary copy of a reviewed studio project."""
from pathlib import Path
import json
import shutil
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]


def run(project, error=None, stage='preflight'):
    p = subprocess.run([sys.executable, ROOT/'scripts/audit.py',project,stage],
                       capture_output=True, encoding='utf8', errors='replace')
    if error is None:
        if p.returncode: raise RuntimeError(p.stderr)
    elif not p.returncode or error not in p.stderr:
        raise AssertionError(f'Expected {error}, got {p.returncode}: {p.stderr}')
    print('OK', error or stage)


def test(source, project):
    shutil.copytree(source, project, ignore=shutil.ignore_patterns('cache','__pycache__','node_modules','.studio.lock','.git'))
    run(project)
    run(project, stage='verify')
    def change(name, transform, expected, stage='preflight'):
        file = project/name
        original = file.read_bytes()
        try:
            changed = transform(original)
            if changed is None: file.unlink()
            else: file.write_bytes(changed)
            run(project,expected,stage)
        finally:
            file.write_bytes(original)

    for name, expected in [('studio.py','different from skill'),('direction.py','different from skill'),('quality.py','different from skill'),
                           ('proof/0-0.png','Changed proof'),('proof/sheet-0.jpg','Changed proof'),
                           ('proof/review-cut.mp4','Changed report or draft')]:
        change(name,lambda b:b+b' ',expected)
    change('brief.json',lambda b:json.dumps(dict(json.loads(b),scenePlan=False)).encode(),'Missing opening checks')
    change('proof/report.json',lambda b:json.dumps(dict(json.loads(b),direction={})).encode(),'Changed direction checks')
    change('design-review.json',lambda b:json.dumps([dict(v,checked=False) for v in json.loads(b)]).encode(),'Inspect character board')
    change('performance-review.json',lambda b:json.dumps(dict(json.loads(b),checked=False)).encode(),'Listen to stems')
    change('proof/draft.json',lambda b:None,'Run studio.py draft')
    change('delivery/final.mp4',lambda b:b+b' ', 'Final does not match', 'verify')
    change('proof/report.json',lambda b:b.replace(b'"warnings"',b'"removed"'),'Changed report or draft')
    change('proof/report.json',lambda b:json.dumps(dict(json.loads(b),images={})).encode(),'Incomplete proof')
    def edit(fn):
        def mutate(data):
            rows=json.loads(data)
            fn(rows[0])
            return json.dumps(rows,ensure_ascii=False).encode()
        return mutate
    change('review.json',edit(lambda r:r.update(checked=False)),'inspect actual images')
    change('review.json',edit(lambda r:r['samples'].pop()),'Changed review metadata')
    change('review.json',edit(lambda r:r.update(scene='ผ่านแล้ว ผ่านแล้ว ผ่านแล้ว')),'not placeholders')
    change('review.json',edit(lambda r:r.update(materials=r['scene'])),'duplicate note')
    change('review.json',edit(lambda r:r['samples'][1].update(observation=r['samples'][0]['observation']+' ๒!!')),'repeats observation')
    run(project)


if __name__=='__main__':
    with tempfile.TemporaryDirectory(dir=ROOT.parent) as d:
        src=Path(sys.argv[1]).resolve()
        if src in Path(d).resolve().parents: raise ValueError('Give a single project directory')
        test(src,Path(d)/'trial')
