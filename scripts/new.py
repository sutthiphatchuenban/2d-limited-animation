"""Create a self-contained project. Existing folders are never overwritten."""
import argparse, json, shutil
from datetime import datetime
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument('folder',type=Path)
p.add_argument('title')
p.add_argument('duration',help='minutes, e.g. 1.5, or seconds, e.g. 90s')
p.add_argument('--no-speech',action='store_true')
p.add_argument('--portrait',action='store_true')
p.add_argument('--premise',default='')
p.add_argument('--visual-style',choices=('vent','custom'),default='vent')
p.add_argument('--style-request',default='',help='Record the user request authorizing a custom visual style')
p.add_argument('--opening-set',default='',help='First location ID if specified by the brief')
p.add_argument('--study',action='store_true',help='Reproduce a bundled example only')
a=p.parse_args()
if a.visual_style=='custom' and not a.style_request.strip():p.error('Custom visual style requires --style-request')
frames=round(float(a.duration[:-1])*60 if a.duration.endswith('s') else float(a.duration)*3600)
if frames<60 or not a.title.strip(): p.error('Provide a title and at least one second')
n=max(1,round(frames/300))
aspect='9:16' if a.portrait else '16:9'
center=[270,480,1] if a.portrait else [480,270,1]
silent=a.no_speech or any(w in a.premise.lower() for w in ("ไม่มีเสียงพูด","ไม่ต้องพากย์","no speech","no dialogue"))
shots=[dict(frames=round((i+1)*frames/n)-round(i*frames/n),beat='',text='',voice='none',set='',camera=center,actors=[],fx=[]) for i in range(n)] if silent else []
root=Path(__file__).resolve().parents[1]
shutil.copytree(root/'assets'/'studio',a.folder)
shutil.copytree(root/'references',a.folder/'guide',
                ignore=None if a.study else shutil.ignore_patterns('study-rigs.js','cast.json'))
(a.folder/'characters').mkdir(exist_ok=True)
if not a.study:
    (a.folder/'cast.json').write_text('{}\n',encoding='utf8')
brief=dict(study=a.study,title=a.title,frames=frames,aspect=aspect,premise=a.premise,noSpeech=silent,scenePlan=True,visualStyle=a.visual_style,styleRequest=a.style_request,openingSet=a.opening_set.strip())
story=dict(title=a.title,frames=frames,aspect=aspect,plan=dict(hook='',cause='',payoff='',opening=dict(set=brief['openingSet'],action='',reason='',landmarks=[]),ventSets={},musicIntent='none' if silent else 'score'),score=[],locations={},dialogue=[],actions=[],shots=shots)
for name,obj in [('brief',brief),('story',story)]:
    (a.folder/(name+'.json')).write_text(json.dumps(obj,ensure_ascii=False,indent=2),encoding='utf8')
task_file=a.folder/'TASK.md'
if task_file.exists():
    sec=f'{frames/60:g}'
    now=datetime.now().astimezone().strftime('%Y-%m-%d %H:%M %z')
    text=task_file.read_text(encoding='utf8')
    for k,v in [('{{TITLE}}',a.title),('{{FRAMES}}',str(frames)),('{{SECONDS}}',sec),('{{ASPECT}}',aspect),('{{PREMISE}}',a.premise or '-'),('{{LAST_SHOT}}',str(n-1)),('{{UPDATED_AT}}',now)]:
        text=text.replace(k,v)
    task_file.write_text(text,encoding='utf8')
if silent:
    print(n,'shots',frames,'frames',aspect,'Read TASK.md, AGENTS.md, guide/inspection.md and guide/scene-design.md and guide/pacing-camera.md. Plan the opening from the premise before choosing visual references. Fill plan, locations and shots. Run studio.py doctor then studio.py check.')
else:
    print(frames,'frames',aspect,'Read TASK.md, AGENTS.md, guide/dialogue.md and guide/scene-design.md and guide/pacing-camera.md. Plan the opening from the premise before choosing visual references. Phase 1: write story.dialogue -> run studio.py audio -> inspect proof/pacing.json and xsheet.md -> Phase 2: write anchored shots -> studio.py animatic.')
