# 2D Limited Animation

**V16.1** อ่าน [หัว คอ ไหล่](references/anatomy.md) ใช้ `kit.neck` ใน body ก่อนวาดเสื้อ ตรวจ `proof/design/joins/<id>.png` หลัง design และบันทึก `neck` รายคนใน design-review.json ก่อนส่ง


![Version](https://img.shields.io/badge/Version-16.1-2d6a8e?style=flat-square)
![Canvas](https://img.shields.io/badge/Renderer-%40napi--rs%2Fcanvas-1b263b?style=flat-square)
![TTS](https://img.shields.io/badge/Voice-MakHamTTS%20%2B%20External-b55d3c?style=flat-square)

สกิลสร้างและแก้การ์ตูนเล่าเรื่อง **2D Limited Animation** ด้วยโค้ดทั้งเรื่อง — ตั้งแต่เขียนบท ล็อกเสียงพากย์ไทย (`Voice-First`) ซับ 1 บรรทัดกระชับ วาดตัวละครจิบิ/นิทานที่มี**แขนขาข้อต่อเต็มรูป (`visualStyle: "storybook"`)** กำกับท่าทางและกล้อง ไปจนถึงตรวจหลักฐานจริงและเรนเดอร์ `delivery/final.mp4` (1080p60 / 9:16)

![มาตรฐานภาพ V16.1](references/style.jpg)

ดูตัวอย่างทั้งหมดที่สร้างใหม่จากโค้ดล่าสุดได้ที่ [แกลเลอรีตัวอย่าง V16.1](references/gallery.md)

## เพิ่มใน V16.1

ใช้ [มาตรฐานภาพและแสง](references/visual-bible.md) เลือก lighting รายช็อตและใช้ kit.material สำหรับพื้นผิว ตรวจต้นแบบก่อนขยายงาน
ใช้ [เกณฑ์เทียบโมเดล](references/visual-benchmark.md) เพื่อบันทึกผลจากงานจริง

## ไฮไลต์ V16.1 (Cinematic Scene Variety, Flashback & Painterly Craft)
- **เล่าเรื่องแบบภาพยนตร์จริง (Anti-Stage-Play & Flashback Engine — V16.1):** เพิ่มโควต้าสถานที่/ช่วงเวลาและ 5 เครื่องมือข้ามพื้นที่–เวลาใน [storytelling.md](references/storytelling.md) & [editing.md](references/editing.md) (Flashback, Imagination Cut, Cross-Cut, Walk-and-Talk, Montage), เพิ่มโหมดโทนภาพ `shot.grade` (`flashback`, `dream`, `tense`, `noir`) ใน `art.js` และตัวตรวจ `scene_variety` (`single-set-stretch` / `low-scene-variety`) ใน `direction.py` ป้องกันอาการแช่คุยในห้องเดียวยาวเกินไป
- **มาตรฐานงานภาพ Painterly Storybook (`craft.md` + `characters.md` + `art.js`):** ชุดเครื่องมือวาดผิวสัมผัสและแสงเงาแบบ Deterministic 100% บน `kit` (`wood`, `bevel`, `brickWall`, `mist`, `sunbeam`, `rim`, `blush`, `ear`, `hairSheen`, `eye`, `mouth`) พร้อมกฎฉาก 5 ชั้น และลำดับวาดใบหน้า/ผม 6 ชั้น
- **สไตล์มาตรฐาน (`visualStyle: "storybook"`):** ตัวละครจิบิ/นิทานที่มี**แขนเสื้อมีปริมาตร ขอบแขนเสื้อ ข้อศอกงอตาม `state.pose` มือกลมจับพร็อพได้ และขา/รองเท้าบูตยืนมั่นคงที่พื้น (`y = 0`)** ใช้หมวด `rig` สะอาด 3 แบบ (`human`, `animal`, `bot`)
- **วาดใหม่ทั้งตัว ([original-art.md](references/original-art.md)):** งานใหม่เริ่ม `cast.json` ว่าง เขียน `characters/<id>.js` แยก 4 ชั้น (`body`, `head`, `face`, `details` + `grip`) ตรวจ `proof/design/renderers.json`
- **การแสดงด้วยร่างกาย ([motion.md](references/motion.md) + [action-direction.md](references/action-direction.md)):** แยกคำกริยาในบทเป็น `story.actions` วาดแขนขาและจุดจับจาก `state.pose` ตรวจ `proof/action-report.json` และภาพแยกใน `proof/actions/` รองรับการถือพร็อพต่อเนื่องข้ามฉาก
- **มาตรฐานสร้างและแก้ตัวละคร ([character-standard.md](references/character-standard.md)):** รัน `py studio.py design` ตรวจหลายมุมทุกตัวละคร บันทึก `design-review.json`
- **กำกับภาพและจังหวะ ([cinematography.md](references/cinematography.md) + [pacing-camera.md](references/pacing-camera.md)):** ตรวจ `proof/direction.json`, `proof/camera-report.json`, `proof/camera-contact-sheet.jpg` และเสียง/ดนตรี ([style-performance-music.md](references/style-performance-music.md), `performance-review.json`)
- **ไตเติลจบสองภาษา ([endcard.md](references/endcard.md)):** 5 โทนอารมณ์ (`thriller`, `drama`, `scifi`, `adventure`, `quiet`) พร้อมแสงและเสียง
- **กฎสร้างตัวอย่างใหม่ทุกครั้งที่อัปเดตสกิล:** `scripts/render_examples.py` เป็นแบบ self-contained 100% และ `scripts/check_docs.py` บังคับตรวจลายนิ้วมือ `references/examples/manifest.json` เพื่อกันตัวอย่างค้างจากรุ่นเก่า

## ตัวอย่างที่สร้างจาก V16.1 ล่าสุด

| ตัวอย่าง | ภาพ | รายละเอียด |
|---|---|---|
| **เรื่องสั้น 16:9** | [showcase.jpg](references/examples/showcase.jpg) | 9 ช็อตครบทั้งซีนกลางคืน โรงงานฟันเฟือง เตาผิง นกฮูก OTS และไตเติลจบ ([example.json](references/example.json)) |
| **ตัวละคร 9 แบบ** | [cast.jpg](references/examples/cast.jpg) | ตัวละครต้นฉบับครบทั้ง `human`, `animal`, `bot` แขนขาข้อต่อเต็มรูป |
| **การเคลื่อนไหว** | [motion.webp](references/examples/motion.webp) · [motion.jpg](references/examples/motion.jpg) | เดิน ยก ถือ ส่งของ วาง หลบ ปะทะ ผ่าน `motion.js` ([motion-plan.json](references/examples/motion-plan.json)) |
| **มุมกล้อง 5 แบบ** | [coverage.jpg](references/examples/coverage.jpg) | `eye`, `ots`, `side`, `high`, `rear` ([coverage.json](references/examples/coverage.json)) |
| **แนวตั้ง 9:16** | [portrait.jpg](references/examples/portrait.jpg) | เฟรมแนวตั้ง 540×960 ตัวละคร `human` + `bot` ([portrait.json](references/examples/portrait.json)) |
| **ไตเติลจบสองภาษา** | [titles.jpg](references/examples/titles.jpg) | แสงและอารมณ์ครบทั้ง 5 `endStyle` |

## เวิร์กโฟลว์การผลิต (6 ขั้น)

1. **สร้างงาน:** `py scripts/new.py <folder> "<ชื่อเรื่อง>" <ความยาว>` (รองรับ `--portrait`, `--no-speech`, `--premise`, `--visual-style storybook|custom`)
2. **Story & Voice Lock:** เขียน `plan`, `locations`, `dialogue` (ใส่ `id`, `[marker]`, `acting`, `pitch`, `voicePreset`) → `py studio.py doctor` → `py studio.py audio`
3. **Character & Action Design:** วาดตัวละครใน `characters/<id>.js` → `py studio.py design` → ตรวจ `proof/design/*.png` และกรอก `design-review.json`
4. **Shots & Animatic:** วาง `shots` + `actions` + `score` → `py studio.py check` → `py studio.py animatic` → ดู/ฟัง `animatic.mp4`
5. **Preview & Draft Review:** วาดฉากใน `custom.js` → `py studio.py preview` → `py studio.py draft` → ตรวจ `proof/review-cut.mp4`, `sheet-*.jpg`, `proof/camera-contact-sheet.jpg` และกรอก `review.json` + `performance-review.json`
6. **Audit & Delivery:** จากรากสกิลรัน `py scripts/audit.py PROJECT preflight` → `py studio.py render` → `py scripts/audit.py PROJECT verify` → ส่งมอบ `delivery/final.mp4`

## การดูแลและอัปเดตสกิล (Mandatory Maintenance Gate)

ทุกครั้งที่มีการแก้โค้ดสกิล ตัววาด หรือคู่มือ **ต้องสร้างไฟล์ตัวอย่างทั้งหมดใหม่เสมอ** แล้วตรวจให้ผ่านครบทุกด่านก่อน commit/push:

```powershell
py -X utf8 scripts/render_examples.py
py scripts/check_docs.py
node scripts/test_motion.js
py scripts/test_motion_render.py
py scripts/test_camera.py
py scripts/test_direction.py
py scripts/test_production.py
py scripts/test_cast.py
py scripts/test_openings.py
py scripts/test_original_art.py
```

ดูรายละเอียดทั้งหมดใน [SKILL.md](SKILL.md), [AGENTS.md](AGENTS.md) และคู่มือใน `references/` (`project.md`, `storytelling.md`, `editing.md`, `dialogue.md`, `characters.md`, `craft.md`, `motion.md`, `cinematography.md`, `inspection.md`, `qa.md`, `quality.md`)
