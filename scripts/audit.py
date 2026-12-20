"""Run from the installed skill against a generated project, before render and after delivery."""
import argparse
import json
from pathlib import Path
import subprocess
import sys


def check_core(project, source):
    for name in ('studio.py','quality.py','direction.py','camera.py','motion.js','motion_review.py','production.py','score.py','endcard.js','signature.py','art.js','visual.js','players.js','captions.js','audio.py','runtime.py','chunks.py'):
        path = project/name
        if not path.is_file() or path.read_bytes() != (source/name).read_bytes():
            raise ValueError(f'{name} missing or different from skill. Inspect the diff and version before proceeding.')
    brief = json.loads((project/'brief.json').read_text(encoding='utf-8-sig'))
    if brief.get('scenePlan') is not True:
        raise ValueError('Missing opening checks. Verify project version and original brief.')
    story = json.loads((project/'story.json').read_text(encoding='utf-8-sig'))
    if not brief.get('noSpeech') and not story.get('dialogue') and not any(
            s.get('voice','none')!='none' or s.get('wav') for s in story['shots']):
        raise ValueError('Missing speech for voiced brief')
    if not (project/'guide/quality.md').is_file():
        raise ValueError('Missing quality guide')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('project', type=Path)
    parser.add_argument('stage', choices=('preflight','verify'))
    args = parser.parse_args()
    source = Path(__file__).resolve().parents[1]/'assets'/'studio'
    check_core(args.project, source)
    subprocess.run([sys.executable,'-B','studio.py',args.stage],cwd=args.project,check=True)
    check_core(args.project, source)
    print('Core and',args.stage,'OK')
