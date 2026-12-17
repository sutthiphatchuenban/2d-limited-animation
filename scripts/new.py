"""Create a self-contained project. Existing folders are never overwritten."""
import argparse, json, shutil
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument('folder',type=Path)
p.add_argument('title')
p.add_argument('duration',help='minutes, e.g. 1.5, or seconds, e.g. 90s')
p.add_argument('--no-speech',action='store_true')
p.add_argument('--portrait',action='store_true')
p.add_argument('--premise',default='')
a=p.parse_args()
frames=round(float(a.duration[:-1])*60 if a.duration.endswith('s') else float(a.duration)*3600)
if frames<60 or not a.title.strip(): p.error('Provide a title and at least one second')
n=max(1,round(frames/300))
aspect='9:16' if a.portrait else '16:9'
center=[270,480,1] if a.portrait else [480,270,1]
silent=a.no_speech or any(w in a.premise.lower() for w in ("ไม่มีเสียงพูด","ไม่ต้องพากย์","no speech","no dialogue"))
shots=[dict(frames=round((i+1)*frames/n)-round(i*frames/n),beat='',text='',voice='none' if silent else 'male',set='',camera=center,actors=[],fx=[]) for i in range(n)]
root=Path(__file__).resolve().parents[1]
shutil.copytree(root/'assets'/'studio',a.folder)
shutil.copytree(root/'references',a.folder/'guide')
brief=dict(title=a.title,frames=frames,aspect=aspect,premise=a.premise,noSpeech=silent)
story=dict(title=a.title,frames=frames,aspect=aspect,plan=dict(hook='',cause='',payoff=''),locations={},shots=shots)
for name,obj in [('brief',brief),('story',story)]:
    (a.folder/(name+'.json')).write_text(json.dumps(obj,ensure_ascii=False,indent=2),encoding='utf8')
print(n,'shots',frames,'frames',aspect,'Read AGENTS.md, guide/inspection.md and guide/style.jpg. Fill plan, locations and shots. Run studio.py doctor then studio.py check.')
