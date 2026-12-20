"""Check local documentation links, workflow commands, zero legacy Vent leaks, and example freshness."""
import ast
import json
import re
import sys
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
STUDIO = ROOT / "assets/studio"
REF = ROOT / "references"
DOCS = [ROOT / n for n in ("README.md", "AGENTS.md", "SKILL.md")]
DOCS += [STUDIO / n for n in ("AGENTS.md", "TASK.md")]
DOCS += sorted(REF.rglob("*.md"))
errors = []


def check_links(doc, body):
    # The generated project's guide/ is a copy of references/.
    anchors = set(re.findall(r'<a id="([^"]+)"', body))
    for target in re.findall(r'\]\(([^)\s]+)\)|<img[^>]+src="([^"]+)"', body):
        url = urlsplit(target[0] or target[1])
        if url.scheme or url.netloc:
            continue
        if not url.path:
            if doc == ROOT / "README.md" and url.fragment not in anchors:
                errors.append(f"README.md missing anchor #{url.fragment}")
            continue
        path = Path(unquote(url.path))
        if doc.parent == STUDIO and path.parts[:1] == ("guide",):
            dest = REF.joinpath(*path.parts[1:])
        else:
            dest = doc.parent / path
        if not dest.exists():
            errors.append(f"{doc.relative_to(ROOT)} missing link {url.path}")


BANNED_LEGACY = ("Grandmas-Vent", "vent/shot-", "vent/move-", "study-rigs", "ventSets", "siam-magic", "references/vent")

for doc in DOCS:
    if not doc.is_file():
        errors.append(f"Missing {doc.relative_to(ROOT)}")
        continue
    body = doc.read_text(encoding="utf-8-sig")
    check_links(doc, body)
    for bad in BANNED_LEGACY:
        if bad in body:
            errors.append(f"{doc.relative_to(ROOT)} contains banned legacy reference: {bad}")
    if doc in (ROOT / "README.md", ROOT / "SKILL.md", STUDIO / "AGENTS.md", STUDIO / "TASK.md"):
        for term in (
            "motion.md", "proof/action-report.json", "action-direction.md",
            "characters/<id>.js", "proof/design/renderers.json", "character-standard.md",
            "cinematography.md", "proof/camera-report.json", "proof/camera-contact-sheet.jpg",
            "style-performance-music.md", "design-review.json", "performance-review.json",
            "pacing-camera.md", "proof/direction.json", "studio.py preview", "studio.py draft",
            "audit.py", "preflight", "verify", "delivery/final.mp4",
        ):
            if term not in body:
                errors.append(f"{doc.relative_to(ROOT)} missing {term}")

readme = (ROOT / "README.md").read_text(encoding="utf-8-sig")
version = re.search(r"badge/Version-([0-9.]+)-", readme)
if not version:
    errors.append("Missing README version badge")
else:
    for doc in [ROOT / "README.md", ROOT / "SKILL.md", STUDIO / "AGENTS.md", REF / "project.md", REF / "inspection.md", REF / "qa.md"]:
        if not re.search(r"V" + re.escape(version[1]) + r"(?![.\d])", doc.read_text(encoding="utf-8-sig")):
            errors.append(f"{doc.relative_to(ROOT)} differs from README badge V{version[1]}")

for script in set(re.findall(r"scripts/([\w-]+\.py)", readme)):
    if not (ROOT / "scripts" / script).is_file():
        errors.append(f"Missing scripts/{script}")

studio = ast.parse((STUDIO / "studio.py").read_text(encoding="utf-8-sig"))
effects = next(
    ast.literal_eval(node.value)
    for node in studio.body
    if isinstance(node, ast.Assign) and getattr(node.targets[0], "id", "") == "VALID_SFX"
)
for doc, marker in [(REF / "project.md", "built-in SFX"), (REF / "dialogue.md", "SFX ที่รองรับ")]:
    line = next((v for v in doc.read_text(encoding="utf-8-sig").splitlines() if marker in v), "")
    if not re.search(r"\b" + str(len(effects)) + r"\b", line) or any(f"`{fx}`" not in line for fx in effects):
        errors.append(f"{doc.name} needs all {len(effects)} VALID_SFX entries")

# Freshness gate: every skill update MUST regenerate all examples via scripts/render_examples.py
manifest_path = REF / "examples" / "manifest.json"
if not manifest_path.is_file():
    errors.append("Missing references/examples/manifest.json. Run: py -X utf8 scripts/render_examples.py")
else:
    sys.path.insert(0, str(ROOT / "scripts"))
    import render_examples
    manifest = json.loads(manifest_path.read_text("utf-8-sig"))
    if version and manifest.get("version") != version[1]:
        errors.append(f"Examples manifest version {manifest.get('version')} != V{version[1]}. Run: py -X utf8 scripts/render_examples.py")
    if manifest.get("engineHash") != render_examples.current_engine_hash():
        errors.append("Examples are stale (studio engine changed). Run: py -X utf8 scripts/render_examples.py")
    if manifest.get("galleryHash") != render_examples.current_gallery_hash():
        errors.append("Examples are stale (scripts/gallery changed). Run: py -X utf8 scripts/render_examples.py")
    for rel, expected_hash in manifest.get("outputs", {}).items():
        target = ROOT / rel
        if not target.is_file() or render_examples.sha256_file(target) != expected_hash:
            errors.append(f"Modified or missing generated example: {rel}. Run: py -X utf8 scripts/render_examples.py")

if errors:
    sys.exit("\n".join(errors))
print(f"Docs & Examples OK: {len(DOCS)} documents, zero legacy leaks, fresh V{version[1]} examples verified")
