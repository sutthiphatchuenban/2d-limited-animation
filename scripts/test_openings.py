"""Exercise generated stories offline. Run with Node canvas and the studio Python dependencies available."""
import json, os, subprocess as sp, sys, tempfile
from pathlib import Path
from PIL import Image

root=Path(__file__).resolve().parents[1]
def run(path,*cmd,error=None):
    proc=sp.run(cmd,cwd=path,capture_output=True,encoding="utf8",errors="replace",
                env=dict(os.environ,PYTHONUTF8="1"))
    if error:
        assert proc.returncode and error in proc.stderr,proc.stderr
    else:
        assert proc.returncode==0,proc.stdout+proc.stderr

def exercise(base,name):
    story=(root/"references/examples"/(name+".json")).read_text(encoding="utf8")
    j=json.loads(story)
    target=base/name
    key=j["plan"]["opening"]["set"]
    options=["--portrait"] if j["aspect"]=="9:16" else []
    run(root,sys.executable,"scripts/new.py",target,j["title"],"7.5s","--no-speech","--study","--opening-set",key,*options)
    f=target/"story.json"
    assert not json.loads(f.read_text(encoding="utf8"))["shots"][0]["set"]
    f.write_text(story,encoding="utf8")
    cmd=[sys.executable,"studio.py"]
    run(target,*cmd,"check")
    with (target/"custom.js").open("a",encoding="utf8") as js:
        js.write("\nexports.character=()=>{throw Error('Default style must use the registered native renderer');};\n")
    run(target,*cmd,"design")
    run(target,*cmd,"preview")
    reviews=json.loads((target/"review.json").read_text(encoding="utf8"))
    assert "scene" in reviews[0]
    if name in ("market","bot"):
        assert any(issue["code"]=="head-crop" for row in reviews for issue in row["direction"])
        bad=json.loads(story)
        for shot in bad["shots"]:
            for actor in shot["actors"]:
                actor.pop("cropReason",None)
        f.write_text(json.dumps(bad),encoding="utf8")
        run(target,*cmd,"check",error="head-crop")
        f.write_text(story,encoding="utf8")
    with Image.open(target/"proof/0-1.png") as im:
        assert im.size==((270,480) if options else (480,270))
        if len(sys.argv)>1:
            im.convert("RGB").save(Path(sys.argv[1])/(name+".jpg"),quality=95)
    if len(sys.argv)>1:
        sheet=next((target/"proof").glob("sheet-*.jpg"))
        (Path(sys.argv[1])/(name+"-sheet.jpg")).write_bytes(sheet.read_bytes())
    bad=json.loads(story)
    bad["plan"]["opening"]["landmarks"]=["same","same"]
    f.write_text(json.dumps(bad),encoding="utf8")
    run(target,*cmd,"check",error="two distinct")
    j["locations"]["room"]="An unrelated room"
    j["shots"][0]["set"]="room"
    f.write_text(json.dumps(j),encoding="utf8")
    run(target,*cmd,"check",error="Shot 0 must match")
    j["plan"]["opening"]["set"]="room"
    f.write_text(json.dumps(j),encoding="utf8")
    run(target,*cmd,"check",error="Opening differs from brief")
    run(target,"node","art.js","sets",error="Draw exports.sets.room")
    if not options:
        j["plan"]["ventSets"]={"room":"Story calls for the original wooden bedroom"}
        f.write_text(json.dumps(j),encoding="utf8")
        run(target,"node","art.js","sets")
        j["plan"]["ventSets"]={}
        f.write_text(json.dumps(j),encoding="utf8")
    with (target/"custom.js").open("a",encoding="utf8") as js:
        js.write("\nexports.sets.room=({box,W,H})=>box(0,0,W,H,'#168962');\n")
    run(target,"node","art.js","sets")
    print(name,"OK")

if __name__=="__main__":
    with tempfile.TemporaryDirectory(dir=root.parent) as folder:
        for example in ("classroom","market","bot"):
            exercise(Path(folder),example)
