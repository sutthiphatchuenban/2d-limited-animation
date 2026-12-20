"""Rebuild ALL published V15 examples and study boards from the current studio engine (100% self-contained)."""
import argparse
import hashlib
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
REF = ROOT / 'references'
STUDIO = ROOT / 'assets' / 'studio'
GALLERY = ROOT / 'scripts' / 'gallery'
FONT = ImageFont.truetype(str(STUDIO / 'Mitr-Medium.ttf'), 17)

ENGINE_FILES = (
    'art.js', 'visual.js', 'players.js', 'motion.js', 'endcard.js', 'locations.js', 'captions.js',
    'studio.py', 'direction.py', 'camera.py', 'motion_review.py', 'production.py', 'quality.py',
)


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1048576), b''):
            h.update(chunk)
    return h.hexdigest()


def tree_hash(files) -> str:
    h = hashlib.sha256()
    for path in sorted(files):
        rel = path.relative_to(ROOT).as_posix()
        h.update(json.dumps([rel, sha256_file(path)]).encode())
    return h.hexdigest()


def current_engine_hash() -> str:
    return tree_hash(STUDIO / f for f in ENGINE_FILES)


def current_gallery_hash() -> str:
    files = [p for p in GALLERY.rglob('*') if p.is_file() and '__pycache__' not in p.parts]
    return tree_hash(files)


def board(file, images, cols, width=480, labels=None):
    height = round(width * images[0].height / images[0].width)
    step = height + (34 if labels else 0)
    out = Image.new('RGB', (width * cols, step * ((len(images) + cols - 1) // cols)), '#111627')
    draw = ImageDraw.Draw(out)
    for i, im in enumerate(images):
        x, y = i % cols * width, i // cols * step
        assert abs(im.width / im.height - width / height) < 0.01
        out.paste(im.resize((width, height), Image.Resampling.LANCZOS), (x, y))
        if labels:
            draw.text((x + 12, y + height + 4), labels[i], font=FONT, fill='#ffe1af')
    dest = REF / file
    dest.parent.mkdir(parents=True, exist_ok=True)
    out.save(dest, quality=94, subsampling=0)
    return dest


def scaffold_gallery(base: Path, name: str):
    source = GALLERY / name
    job = json.loads((source / 'story.json').read_text('utf-8-sig'))
    folder = base / name
    opts = ['--no-speech']
    if job.get('aspect') == '9:16':
        opts.append('--portrait')
    subprocess.run(
        [sys.executable, ROOT / 'scripts' / 'new.py', folder, job['title'], f"{job['frames'] / 60}s", *opts],
        check=True, stdout=subprocess.DEVNULL,
    )
    for item in source.iterdir():
        if item.is_file() and item.name in ('cast.json', 'custom.js', 'story.json'):
            shutil.copy(item, folder / item.name)
    if (source / 'characters').is_dir():
        shutil.copytree(source / 'characters', folder / 'characters', dirs_exist_ok=True)
    pos = 0
    for s in job['shots']:
        s['start'] = pos
        pos += s['frames']
    assert pos == job['frames'], f'{name}: shot frames sum {pos} != {job["frames"]}'
    (folder / 'story.json').write_text(json.dumps(job, ensure_ascii=False, indent=2), 'utf8')
    return folder, job


def run_in(folder: Path, *cmd):
    subprocess.run(cmd, cwd=folder, check=True, stdout=subprocess.DEVNULL)


def still_of(folder: Path, shots, i, n=None):
    n = shots[i]['frames'] // 2 if n is None else n
    run_in(folder, 'node', 'art.js', 'still', str(i), str(n))
    return Image.open(folder / 'detail.png').convert('RGB')


def build_showcase(base: Path, cast_tiles: list):
    folder, job = scaffold_gallery(base, 'showcase')
    shots = job['shots']
    run_in(folder, sys.executable, 'studio.py', 'design')
    run_in(folder, sys.executable, 'studio.py', 'check')
    for p in sorted((folder / 'proof' / 'design').glob('*.png')):
        with Image.open(p) as im:
            cast_tiles.append((p.stem, im.crop((0, 0, 240, 390)).convert('RGB')))
    frames = [still_of(folder, shots, i) for i in range(9)]
    board('style.jpg', frames, 3, 560)
    board(
        'examples/showcase.jpg', frames, 3, 560,
        [f"Shot {i}  /  {shots[i]['set']} ({shots[i]['shotSize']})" for i in range(9)],
    )
    (REF / 'example.json').write_text(json.dumps(job, ensure_ascii=False, indent=2), 'utf8')
    print('showcase OK', flush=True)


def build_motion(base: Path, cast_tiles: list):
    folder, job = scaffold_gallery(base, 'motion')
    shots = job['shots']
    run_in(folder, sys.executable, 'studio.py', 'design')
    run_in(folder, sys.executable, 'studio.py', 'check')
    run_in(folder, sys.executable, 'studio.py', 'preview')
    run_in(folder, sys.executable, 'studio.py', 'draft')
    for p in sorted((folder / 'proof' / 'design').glob('*.png')):
        with Image.open(p) as im:
            cast_tiles.append((p.stem, im.crop((0, 0, 240, 390)).convert('RGB')))
    run_in(
        folder, 'ffmpeg', '-v', 'error', '-y', '-i', 'proof/review-cut.mp4',
        '-an', '-c:v', 'libwebp_anim', '-quality', '78', '-loop', '0',
        str(REF / 'examples' / 'motion.webp'),
    )
    ids = [(0, 55), (1, 12), (1, 92), (1, 170), (2, 88), (3, 31), (3, 62), (3, 105), (4, 95), (5, 90), (6, 90), (6, 162)]
    board(
        'examples/motion.jpg',
        [still_of(folder, shots, i, n) for i, n in ids],
        3, 560,
        [f"{job['actions'][i]['type']}   /   F{shots[i]['start'] + n:04}" for i, n in ids],
    )
    (REF / 'examples' / 'motion-plan.json').write_text(json.dumps(job, ensure_ascii=False, indent=2), 'utf8')
    print('motion OK', flush=True)


def build_coverage(base: Path, cast_tiles: list):
    folder, job = scaffold_gallery(base, 'coverage')
    shots = job['shots']
    run_in(folder, sys.executable, 'studio.py', 'design')
    run_in(folder, sys.executable, 'studio.py', 'check')
    for p in sorted((folder / 'proof' / 'design').glob('*.png')):
        with Image.open(p) as im:
            cast_tiles.append((p.stem, im.crop((0, 0, 240, 390)).convert('RGB')))
    imgs = [still_of(folder, shots, i) for i in range(len(shots))] + [still_of(folder, shots, 0, shots[0]['frames'] - 2)]
    labels = [f"Shot {i}  /  {s['angle']} ({s['shotSize']})" for i, s in enumerate(shots)] + ['Establishing End']
    board('examples/coverage.jpg', imgs, 3, 560, labels)
    (REF / 'examples' / 'coverage.json').write_text(json.dumps(job, ensure_ascii=False, indent=2), 'utf8')
    print('coverage OK', flush=True)


def build_portrait(base: Path, cast_tiles: list):
    folder, job = scaffold_gallery(base, 'portrait')
    shots = job['shots']
    run_in(folder, sys.executable, 'studio.py', 'design')
    run_in(folder, sys.executable, 'studio.py', 'check')
    for p in sorted((folder / 'proof' / 'design').glob('*.png')):
        with Image.open(p) as im:
            cast_tiles.append((p.stem, im.crop((0, 0, 240, 390)).convert('RGB')))
    imgs = [still_of(folder, shots, i) for i in range(len(shots))]
    labels = [f"Shot {i}  /  9:16 {shots[i]['shotSize']}" for i in range(len(shots))]
    board('examples/portrait.jpg', imgs, 3, 360, labels)
    (REF / 'examples' / 'portrait.json').write_text(json.dumps(job, ensure_ascii=False, indent=2), 'utf8')
    print('portrait OK', flush=True)


def build_titles(base: Path):
    folder = base / 'titles'
    folder.mkdir(parents=True, exist_ok=True)
    subprocess.run(['node', GALLERY / 'titles.js', folder], cwd=STUDIO, check=True)
    styles = ['thriller0.24', 'thriller0.6', 'drama0.6', 'scifi0.6', 'adventure0.6', 'quiet0.6']
    board(
        'examples/titles.jpg',
        [Image.open(folder / (n + '.png')).convert('RGB') for n in styles],
        2, 640, ['Reveal', 'Thriller', 'Drama', 'Sci-fi', 'Adventure', 'Quiet'],
    )
    print('titles OK', flush=True)


def write_manifest():
    readme = (ROOT / 'README.md').read_text('utf-8-sig')
    m = re.search(r'badge/Version-([0-9.]+)-', readme)
    ver = m[1] if m else '14.0'
    outputs = {}
    targets = [
        REF / 'style.jpg',
        REF / 'example.json',
        *sorted((REF / 'examples').glob('*.jpg')),
        *sorted((REF / 'examples').glob('*.webp')),
        *sorted((REF / 'examples').glob('*.json')),
    ]
    for p in targets:
        if p.name == 'manifest.json' or not p.is_file():
            continue
        outputs[p.relative_to(ROOT).as_posix()] = sha256_file(p)
    manifest = dict(
        version=ver,
        engineHash=current_engine_hash(),
        galleryHash=current_gallery_hash(),
        outputs=outputs,
    )
    (REF / 'examples' / 'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', 'utf8')
    print(f'manifest.json written: V{ver}, {len(outputs)} outputs', flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('only', nargs='*', help='Optional subset: showcase motion coverage portrait titles')
    args = parser.parse_args()
    all_sets = ['showcase', 'motion', 'coverage', 'portrait', 'titles']
    selected = args.only or all_sets
    cast_tiles = []
    with tempfile.TemporaryDirectory(dir=ROOT.parent) as temp:
        base = Path(temp)
        if 'showcase' in selected:
            build_showcase(base, cast_tiles)
        if 'motion' in selected:
            build_motion(base, cast_tiles)
        if 'coverage' in selected:
            build_coverage(base, cast_tiles)
        if 'portrait' in selected:
            build_portrait(base, cast_tiles)
        if 'titles' in selected:
            build_titles(base)
        if not args.only and cast_tiles:
            cast_tiles.sort(key=lambda pair: pair[0])
            board('examples/cast.jpg', [im for _, im in cast_tiles], 3, 300, [name for name, _ in cast_tiles])
            print(f'cast.jpg OK ({len(cast_tiles)} original V14 characters)', flush=True)
    if not args.only:
        write_manifest()


if __name__ == '__main__':
    main()
