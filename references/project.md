# Editable project

**V13.0 [ท่าทางและจุดสัมผัส](motion.md)** เมื่อมีการกระทำ ให้เขียน story.actions และวาดจาก state.pose ตรวจ proof/action-report.json และภาพแยกใน proof/actions คู่กับ draft ก่อนส่ง

**V12.0 [วาดใหม่ทั้งตัว](original-art.md)** งานใหม่ต้องเขียน `characters/<id>.js` รายตัว ตรวจ proof/design/renderers.json ตัวอย่างมีไว้ศึกษาวิธีลงเส้น แสงเงา และรายละเอียดเท่านั้น ห้ามยกแบบมาใช้ เปลี่ยนสี หรือใช้ --study ส่งงาน


**V11.0 [มาตรฐานสร้างและแก้ตัวละคร](character-standard.md)** ทุกครั้งที่วาดหรือแก้ รัน py studio.py design ตรวจทุกตัวหลายมุม เทียบ Vent และบอร์ดก่อนแก้ บันทึก views และ accessories ใน design-review.json ก่อนส่งงาน

**V10.0 [กำกับภาพตามบท](cinematography.md)** วางแกนกับทิศคนก่อนวาด ตรวจ proof/camera-report.json และ proof/camera-contact-sheet.jpg ทุกหน้าหลัง preview แล้วเปิด draft เทียบการกระทำกับบท ห้ามเปลี่ยนแค่ชื่อมุมหรือซูมเพื่อหลบตัวตรวจ

อ่าน [มาตรฐานตัวละคร การแสดง และดนตรี V9.0](style-performance-music.md) เพิ่ม รัน design ก่อนทำภาพครบ และตรวจ stems กับ performance-review.json ก่อนส่ง

**[จังหวะและกล้อง V9.0](pacing-camera.md)** ตรวจกรอบคนหลังกล้องเคลื่อนและจังหวะบทใน proof/direction.json ก่อนตรวจภาพจริง

**V9.0** ทำตาม [กฎป้องกันการข้ามขั้น](quality.md) รัน preview ตามด้วย draft ทุกครั้ง ตรวจผ่าน scripts/audit.py ก่อน render และหลังได้ไฟล์ส่งมอบ

**วางเสียงก่อนตัดภาพ** อ่าน [บทสนทนาและเสียงบรรยายข้ามคัต](./dialogue.md) ใช้ story.dialogue ในงานใหม่ทั้งเรื่อง บันทึกประโยคต่อเนื่องเป็นเทคเดียว กำหนดจังหวะตอบจากท้ายเสียงจริง ตัดภาพไปผู้ฟังได้ระหว่างพูด ฟังข้ามรอยตัดทั้งสองฝั่งก่อนอนุมัติ ใช้คิวเสียงใน dialogue.json ร่วมกับ Thai.srt และเก็บ captions.js ในชุดงาน


Run commands in a terminal. Replace SKILL with the absolute skill directory. On Windows use py in place of python if needed. Use Node 22+, npm, FFmpeg and ffprobe on PATH, Python 3.11+ with numpy, pillow and onnxruntime. Install packages into a project virtual environment when missing.

    python "SKILL/scripts/new.py" film "ชื่อเรื่อง" 3
    cd film
    npm ci
    python -m pip install numpy pillow onnxruntime

Use 8s for eight seconds, 1.5 for 90 seconds, or 110s for 1 minute 50 seconds. The generator refuses existing folders. Add --portrait for vertical output and --premise "..." for a synopsis. Use the generated brief.json as the requested title, frame count and aspect. Only change it with an actual revision of the user brief. Read the copied AGENTS.md before editing. New projects require hook, cause, payoff and opening in story.plan. See [opening fields](scene-design.md). story.locations maps every shot.set key to a description of its visible landmarks. Use story.assets for relative paths to extra assets or helper modules so edits invalidate reviews. The blank story file needs actual beats and dialogue before check will pass. Edit in the generated folder only. It proposes about one shot per five seconds. Change the count and lengths to match dramatic beats, keeping the sum exactly equal to story.frames. The generator rounds runtime to 1/60 s. For an isolated smoke test create a different folder named เงาน้ำ with 0.15 minutes and replace its story.json with [example.json](example.json). Never substitute that test for a user film.

## Timeline contract

See [example.json](example.json) for complete data. UTF-8 JSON, frame indices start at zero, seconds inside fx are relative to shot start. Required shot keys:

- frames (integer >=30), beat (what viewers see and why), text (short Thai caption, empty for silent inserts), voice (male, female, none), set (a registered location), camera, actors, fx. The CLI writes start. Use title as [main,sub] for display lettering. Prefer a dedicated title frame without actors. Reserve the center for the title and keep clues and heads clear of it.
- camera [centerX,centerY,zoom] or [x,y,z,endX,endY,endZ] on 960×540 landscape or 540×960 portrait logical units drawn at 2×. Zoom 1–4. A triple adds a small push. Repeat the triple for still framing. Edges clamp. Actors render in listed order, with kind and at [x,y,scale], optional to, flip, speak, shock, walk, sleep, back. Boy origin at feet, granny and ghost at head. Example scales near 1.1. Boy has a hat by default. Use custom.js for custom actors, poses, prop interactions and new sets. A new full background should cover the base and handle front occlusion in the proper order. Adjust art.js if it must replace pond grass or room details.
- Optional `shotSize` (`EWS`, `WS`, `MS`, `CU`, `ECU`), `cut` (see [editing.md](editing.md)), transitions (`fadeIn`, `fadeOut`, `dissolve`, `flash`, `fadeColor`), `rain`, `hour`, `bed`, `light` `[x,y,r,"#RRGGBBAA"]`, `ducking` (story-level, default `true`), `ambience`, `prop`. Built-in props `reflection`, `knock` and `give`. Built-in actors (`boy`, `granny`) support `mood` (`calm`, `happy`, `curious`, `sad`, `angry`, `shock`). Custom drawing receives `local`, `t`, `u`, `frame`, `localFrame`, `cue`, `cueId`, `cueProgress`, `cues`, `markers`, `cueProgressOf`, `parallax`, `floorGlow`, `contactShadow`, `shot`, `c` and helpers (`glow` accepts both `#RRGGBBAA` and `rgba(...)`). Keep root positions and random seeds stable. Use `at` then `end` for each transform. Send logs to stderr because stdout carries raw pixels.
- `fx` entries `[kind,seconds,pan]` with `pan` `-1..1`, `kind` one of 18 built-in SFX: `knock`, `slide`, `drop`, `step`, `sting`, `bell`, `door`, `creak`, `thunder`, `whoosh`, `pop`, `clock`, `wind`, `heart`, `rustle`, `rail`, `ceramic`, `simmer`. When adding an effect, update `audio.py` and `VALID_SFX` in `studio.py` together. Use plan.musicIntent and root score for music in V9. Legacy shot music/notes do not drive the V9 score. Music auto-ducks ~4.4 dB during speech by default (`story.ducking: false` disables). Keep effects audible but below speech.

## Custom set contract

For new projects follow [scene design](scene-design.md) and set plan.opening before check. Use --opening-set ID when the brief specifies the opening. Landscape Vent backdrops require explicit plan.ventSets reasons. Otherwise room and pond are ordinary custom IDs. For both orientations use classroom and market when appropriate. Register other sets in custom.js. Keep the existing hooks. The renderer starts with a clear canvas, so fill the entire stage. For example, given locations containing office and a shot with set office:

~~~js
exports.sets.office = ({W,H,box,sky,oval}) => {
  box(0,0,W,H,sky(0,H,'#f7eacf','#e4c398'))
  box(0,H*.72,W,H*.28,'#927259')
  box(W*.1,H*.12,W*.37,H*.4,'#a6c7db')
  box(W*.28,H*.12,5,H*.4,'#fff3dc')
  oval(W*.52,H*.82,W*.32,H*.035,'#482c2633')
  // Draw wall trim, actual furnishings and location-specific landmarks here.
}
~~~

This is a minimal API example, not finished art. Use cast.json and shot actors for character acting. Reserve custom.foreground for occlusion and props. All new actors require characters/<id>.js, including custom styles. kit.level is the current speech amplitude. If no actors are declared for an insert, the set function must still draw the subject. shot.caption may split portrait text into one or two lines preserving its words. To use another ratio or a different renderer adapt both the renderer and verification dimensions before producing the proof.

## Voices

Use the fastthaig2p_model files of pythainlp/MakHamTTS on Hugging Face. The script looks in the usual home cache. MAKHAM_DIR can point directly to the directory containing kokoro_thai.onnx, config.json, newvoice_male.npy and newvoice_female.npy. For a new install, install huggingface_hub and download the public model into the local cache:

    python -c "from huggingface_hub import snapshot_download; snapshot_download('pythainlp/MakHamTTS',allow_patterns=['fastthaig2p_model/*'])"

For automatic Thai pronunciation install FastThaiG2P in the project environment if absent:

    python -m pip install https://github.com/awslabs/FastThaiG2P/archive/refs/heads/main.zip

Optional say overrides the spoken text. For offline use supply phones manually with the existing model, as in example.json. Use actual IPA with tone symbols → mid, ↓ low, ↘ falling, ↑ high, ↗ rising, ʨ and ʨʰ, ː for length. Audit names and tonal pairs. speed defaults to 0.96 and delay to 0.11 seconds. For another authorized provider supply each shot's wav as relative path to mono 24 kHz signed PCM16 with voice set to none. Never upload user audio automatically. Cache is per phrase. Invalidate cache after replacing model files at the same path.

## Commands

    python studio.py doctor
    python studio.py audio
    python studio.py check
    python studio.py animatic
    python studio.py design

Inspect design boards and write design-review.json.

    python studio.py preview
    python studio.py draft

Inspect the cut and all evidence, then fill review.json. From the project directory replace SKILL with the absolute path to the matching skill.

    python "SKILL/scripts/audit.py" . preflight
    python studio.py render

Resolve any flags before publishing. After delivery, run the independent check.

    python "SKILL/scripts/audit.py" . verify

Run node art.js still 0 15 only if the preview is unclear. The still command takes shot index and local frame, and writes detail.png. Use within a valid range. Review before render. Output delivery/final.mp4, delivery/delivery.json and, for story.dialogue, delivery/Thai.srt. Optional environment COMPAT=1 selects H.264 before encoding for older players. KBPS overrides 3300 for HEVC or 4500 for H.264. WORKERS overrides parallel CPU Node render threads (default `min(6, cpu_count - 1)`); if RAM is tight (e.g. 16 GB with other apps open), lower it such as `$env:WORKERS=3; py studio.py render` on PowerShell (or `WORKERS=3 python studio.py render` on bash). CHUNK_FRAMES overrides the worker-recycle chunk size (default `2400`). PIX_FMT defaults to `yuv420p` for faster piping (set `PIX_FMT=rgba` to force raw RGBA). Expected decimal MB ≈ seconds × (KBPS + 128) / 8000. Choose once, scaling up for fast movement and dense art. Do not perform a second compression pass. GPU accelerates the video encoder. Canvas drawing is CPU. If no tested GPU backend works, use the automatic CPU fallback and disclose it. The external audit checks core files and runs studio.py verify. Package sources, fonts with licenses, story, audio, cues, proof sheets and lockfile. Exclude node_modules, cache, intermediate files, machine paths and model weights.



## Small project example

For a standalone portrait smoke test, create a 6s project named ไฟดวงสุดท้ายที่สถานีรถไฟ with --portrait --no-speech. Copy guide/station/story.json and guide/station/station.js to the new project root and append the following to custom.js once. The hook runs before the foreground and receives W, H and local seconds.

    Object.assign(exports.sets, require('./station.js').sets)

Use --no-speech when no one speaks. Set voice to none on every shot. This still allows effects and music. For silence also set music and ambience false and fx to []. To request event previews, set inspect to local times in seconds, for example [1.18, 1.39]. The generated previewFrames list includes fx times and adjacent frames. Open all files listed in proof/report.json, including event strips. Compare every location with the reference art. Address any warnings in resolution, including opening landmarks for shot 0. Include guide, brief.json, assets listed in story.assets and chunks.py when packaging editable work.

In PowerShell run one setup command at a time. Verify that the new folder exists and that Get-Location points to the new project before npm ci. If project creation or a directory change fails, stop that command sequence and correct the error. Do not run dependency setup in the parent folder.


## ส่วนเพิ่มสำหรับการวาด

อ่าน [ตัวละคร](characters.md) และ [เรื่องอื่น](genres.md) ก่อนแก้ตัววาด มี classroom และ market ใน locations.js รองรับสองสัดส่วน ใช้ cast.json, players.js, locations.js ร่วมกับ custom.js เก็บทั้งสามไฟล์ในชุดส่งมอบ พร้อม guide/vent ทั้งโฟลเดอร์สำหรับภาพเทียบ บันทึก comparison ใน review.json ทุกช็อตตาม [QA](qa.md)

## จุดที่ต้องตรงกันใน V9.0

- วิธีทดลองเร็วหลังติดตั้ง เลือก [ตัวอย่างไม่มีบทพูด](genres.md) หรือสร้างโปรเจกต์ เงาน้ำ 9s แล้วคัดลอก guide/example.json เป็น story.json ในโปรเจกต์ทดลองเท่านั้น รัน doctor หลังตั้งค่าบทจริง แบบหลังใช้ MakHamTTS และ phones ที่ให้ไว้ จึงไม่ต้องติดตั้งตัวแปลงข้อความสำหรับสองประโยคตัวอย่าง
- ถ้าใช้ข้อความเองและไม่มี phones ให้ติดตั้ง FastThaiG2P ตามหัวข้อ Voices ด้วย Python ตัวเดียวกับที่รัน studio.py ตรวจ import ด้วย doctor อีกครั้ง MAKHAM_DIR กำหนดเองได้ รองรับ HF_HUB_CACHE และ HF_HOME เมื่อไม่มี MAKHAM_DIR หากใช้ wav ให้กำหนด voice เป็น none และอ้างไฟล์ในโปรเจกต์
- เฉพาะโหมดรายช็อตเดิม voice ระบุแทร็กเสียง ส่วน speak คือคนที่เห็นปากขยับในช็อต ใช้ speak เป็น true กับคนเดียวที่พูดในภาพ ปล่อยว่างสำหรับผู้บรรยายหรือเสียงนอกจอ ห้ามตั้ง speak เมื่อไม่มีเสียง ความดังควบคุมการเปิดปากโดยประมาณ ไม่แยกรูปปากตามหน่วยเสียง
- preview เขียน proof/report.json พร้อม speechPeakFrames ตามเลขช็อตและเฟรมภายในช็อต โปรเจกต์ที่เคย preview สำเร็จเก็บบันทึกครั้งก่อนใน review.previous.json ใช้ดูประวัติเท่านั้น
- อ่าน [วิธีตรวจ](inspection.md) ก่อนกรอกผลและก่อน render งานที่รอตรวจ flags.json ต้องผ่าน publish จึงมี delivery/delivery.json ของรอบนี้ สำหรับรอบสำเร็จปกติ render ทำขั้นตอนนั้นให้เอง
- ใช้คำสั่งในโฟลเดอร์โปรเจกต์เดียวกัน มีล็อกระดับระบบปฏิบัติการสำหรับคำสั่งที่เขียนงาน ไม่ต้องลบ .studio.lock หลังโปรแกรมปิด ห้ามนำไฟล์แม่แบบไปทับ custom.js ของงานเก่า หากย้ายรุ่นให้คัดลอกงานแยกแล้วรวมการแก้ไขโดยตรวจความต่าง เก็บฟอนต์ ใบอนุญาต runtime.py สคริปต์และไฟล์ภาพอ้างอิงใน guide ไว้ครบ
