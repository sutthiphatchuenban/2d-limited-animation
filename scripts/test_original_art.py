from pathlib import Path
import subprocess,sys,tempfile,json
root=Path(__file__).resolve().parents[1]
def run(folder,*args,fail=None):
    r=subprocess.run([sys.executable,'-X','utf8',*args],cwd=folder,capture_output=True,encoding='utf8',errors='replace')
    assert (r.returncode and fail in r.stderr) if fail else not r.returncode,r.stderr[-500:]
with tempfile.TemporaryDirectory(dir=root.parent) as tmp:
    for study in [False,True]:
        dst=Path(tmp)/str(study)
        run(root,'scripts/new.py',dst,'จดหมายถึงครู','7.5s','--no-speech',*(['--study'] if study else []))
        job=json.loads((dst/'guide/examples/classroom.json').read_text('utf8'))
        def save(name,data):
            (dst/name).write_text(json.dumps(data),encoding='utf8')
        if study:
            save('story.json',job)
            run(dst,'-c',"import studio;studio.preflight({})",fail='Study projects')
            continue
        assert not (dst/'guide/study-rigs.js').exists() and not list((dst/'guide').rglob('cast.json'))
        job['shots']=[dict(job['shots'][0],frames=450,actors=[dict(kind='nara',at=[480,440,1])])]
        save('story.json',job)
        actor=dict(rig='elder',coat='#674559',trim='#ffd692',skin='#e6a869',hair='#281922',roleDesign='Side swept hair and tailored work clothes',habit='Touches the collar while thinking',goal='Finish the costume before class',voice='female')
        save('cast.json',dict(nara=actor))
        run(dst,'studio.py','check',fail='from scratch')
        path=dst/'characters/nara.js'
        source='\n'.join('exports.'+layer+"=({box})=>box(0,"+str(-i*40-30)+",30,20,'#abcdef')" for i,layer in enumerate(('body','head','face','details')))
        path.write_text(source+"\nrequire('../guide/study-rigs')",encoding='utf8')
        run(dst,'studio.py','check',fail='self-contained')
        path.write_text(source.split('exports.face')[0]+'exports.face=()=>{}\nexports.details=()=>{}',encoding='utf8')
        run(dst,'studio.py','design',fail='empty drawing layer')
        path.write_text(source,encoding='utf8')
        run(dst,'studio.py','check')
        (dst/'characters/nok.js').write_text(source.replace('#abcdef','#114433'),encoding='utf8')
        job['shots'][0]['actors'].append(dict(kind='nok',at=[230,440,1]))
        save('story.json',job)
        save('cast.json',dict(nara=actor,nok=actor))
        run(dst,'studio.py','check',fail='copies drawing code')
print('Original art isolation and negative cases OK')
