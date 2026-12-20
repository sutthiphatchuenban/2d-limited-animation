"""Render all V14 gallery characters in isolation and verify model-board coverage."""
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import shutil
import subprocess
import sys
from PIL import Image

root = Path(__file__).resolve().parents[1]


def read(p):
    return json.loads(p.read_text(encoding='utf-8-sig'))


def test(folder):
    subprocess.run([sys.executable, root / 'scripts/new.py', folder, 'Cast QA', '3s', '--no-speech'], check=True)
    cast = {}
    for gname in ('showcase', 'motion', 'coverage', 'portrait'):
        gdir = root / 'scripts/gallery' / gname
        for name, d in read(gdir / 'cast.json').items():
            cast[name] = d
            shutil.copy(gdir / 'characters' / (name + '.js'), folder / 'characters' / (name + '.js'))
    names = sorted(cast)
    job = read(folder / 'story.json')
    job['shots'][0]['actors'] = [dict(kind=k) for k in names]
    (folder / 'cast.json').write_text(json.dumps(cast, ensure_ascii=False, indent=2), encoding='utf8')
    (folder / 'story.json').write_text(json.dumps(job, ensure_ascii=False, indent=2), encoding='utf8')
    subprocess.run(['node', 'art.js', 'design'], cwd=folder, check=True)
    routes = read(folder / 'proof/design/renderers.json')
    assert routes == {name: 'storybook' for name in names}
    count = 0
    for name in names:
        human = cast[name]['rig'] == 'human'
        with Image.open(folder / 'proof/design' / (name + '.png')) as im:
            assert im.size == (960, 1290 if human else 860), f'{name}: {im.size}'
            views = []
            for i in range(12 if human else 8):
                x, y = i % 4 * 240, i // 4 * 430
                tile = im.crop((x, y, x + 240, y + 390))
                assert max(hi - lo for lo, hi in tile.convert('RGB').getextrema()) > 50, name
                views.append(tile.tobytes())
                count += 1
            if human:
                assert len({views[i] for i in (0, 4, 5, 10)}) == 4, name
    print(len(names), 'V14 cast configurations,', count, 'samples OK.')


if __name__ == '__main__':
    if len(sys.argv) > 1:
        path = Path(sys.argv[1]).resolve()
        if path.exists():
            raise SystemExit('Choose a new output folder')
        test(path)
    else:
        with TemporaryDirectory(dir=root.parent) as d:
            test(Path(d) / 'film')
