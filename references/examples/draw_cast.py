"""Run from a film folder with py guide/examples/draw_cast.py. Never edits film inputs."""
import json
from pathlib import Path
import shutil
import subprocess
import tempfile

# Study how left-to-right control points change hair height and clothing seams.
# Reuse the construction logic. Design new contours, proportions and acting for your story.
student = dict(rig='braids', back='short', jaw='round', part='left',
               profile=[0,8,19,16,2], panel=[2,8,21,8,2],
               hair='#382637', coat='#225686', skin='#eab183', trim='#ffe6bc',
               voice='female', goal='Deliver the letter despite her fear',
               habit='Lifts a hand before speaking',
               roleDesign='Short swept fringe and folded school collar echo the envelope')
teacher = dict(rig='bob', back='bun', jaw='taper', part='right',
               profile=[5,22,11,5,1], panel=[18,15,8,2,1],
               hair='#372635', coat='#914549', skin='#eab183', trim='#ffe6bc',
               voice='female', goal='Let the student speak without interruption',
               habit='Leans down to listen before answering',
               roleDesign='Tied bun keeps hair clear while leaning over the desk')

def preview():
    root = Path.cwd()
    if not (Path(__file__).resolve().parents[1]/'study-rigs.js').is_file():
        raise SystemExit('Use the skill repository or a separate --study project for the demonstration')
    example = Path(__file__).with_name('classroom.json')
    # Isolate all inputs. The renderer reads cast.json from its working directory.
    with tempfile.TemporaryDirectory(dir=root) as folder:
        work = Path(folder)
        for name in ('art.js','motion.js','players.js','custom.js','locations.js','Mitr-Medium.ttf','Srisakdi-Bold.ttf'):
            shutil.copy(root/name, work/name)
        (work/'guide').mkdir()
        shutil.copy(Path(__file__).resolve().parents[1]/'study-rigs.js',work/'guide')
        story = json.loads(example.read_text(encoding='utf8'))
        for shot in story['shots']:
            shot.setdefault('start',0)
        for name, data in [('story',story),('brief',dict(visualStyle='vent',study=True)),('cast',dict(mai=student,rin=teacher))]:
            (work/(name+'.json')).write_text(json.dumps(data),encoding='utf8')
        subprocess.run(['node','art.js','still','0','32'],cwd=work,check=True)
        (root/'proof').mkdir(exist_ok=True)
        shutil.copy(work/'detail.png',root/'proof'/'cast-study.png')

if __name__ == '__main__':
    preview()
