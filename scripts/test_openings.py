"""Exercise V14 gallery stories offline with real original character modules and sets."""
import json, os, shutil, subprocess as sp, sys, tempfile
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1]


def run(path, *cmd, error=None):
    proc = sp.run(cmd, cwd=path, capture_output=True, encoding="utf8", errors="replace",
                  env=dict(os.environ, PYTHONUTF8="1"))
    if error:
        assert proc.returncode and error in proc.stderr, proc.stderr
    else:
        assert proc.returncode == 0, proc.stdout + proc.stderr


def exercise(base, name):
    src = root / "scripts/gallery" / name
    story = (src / "story.json").read_text(encoding="utf8")
    j = json.loads(story)
    target = base / name
    key = j["plan"]["opening"]["set"]
    options = ["--portrait"] if j["aspect"] == "9:16" else []
    run(root, sys.executable, "scripts/new.py", target, j["title"], f"{j['frames'] / 60}s",
        "--no-speech", "--opening-set", key, *options)
    f = target / "story.json"
    assert not json.loads(f.read_text(encoding="utf8"))["shots"][0]["set"]
    for item in ("story.json", "cast.json", "custom.js"):
        shutil.copy(src / item, target / item)
    shutil.copytree(src / "characters", target / "characters", dirs_exist_ok=True)
    cmd = [sys.executable, "studio.py"]
    run(target, *cmd, "check")
    run(target, *cmd, "design")
    run(target, *cmd, "preview")
    reviews = json.loads((target / "review.json").read_text(encoding="utf8"))
    assert "scene" in reviews[0]
    with Image.open(target / "proof/0-1.png") as im:
        assert im.size == ((270, 480) if options else (480, 270))
    bad = json.loads(story)
    bad["plan"]["opening"]["landmarks"] = ["same", "same"]
    f.write_text(json.dumps(bad), encoding="utf8")
    run(target, *cmd, "check", error="two distinct")
    j["locations"]["unknown_room"] = "An unrelated room"
    j["shots"][0]["set"] = "unknown_room"
    f.write_text(json.dumps(j), encoding="utf8")
    run(target, *cmd, "check", error="Shot 0 must match")
    j["plan"]["opening"]["set"] = "unknown_room"
    f.write_text(json.dumps(j), encoding="utf8")
    run(target, *cmd, "check", error="Opening differs from brief")
    run(target, "node", "art.js", "sets", error="Draw exports.sets.unknown_room")
    with (target / "custom.js").open("a", encoding="utf8") as js:
        js.write("\nexports.sets.unknown_room=({box,W,H})=>box(0,0,W,H,'#168962');\n")
    run(target, "node", "art.js", "sets")
    print(name, "OK")


if __name__ == "__main__":
    with tempfile.TemporaryDirectory(dir=root.parent) as folder:
        for example in ("showcase", "coverage", "portrait"):
            exercise(Path(folder), example)
