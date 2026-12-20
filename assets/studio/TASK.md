# TASK — {{TITLE}}

**V16.1** อ่าน [หัว คอ ไหล่](guide/anatomy.md) ใช้ `kit.neck` ใน body ก่อนวาดเสื้อ ตรวจ `proof/design/joins/<id>.png` หลัง design และบันทึก `neck` รายคนใน design-review.json ก่อนส่ง


> **สำหรับ AI ที่มารับช่วงต่อ (V16.1):** อ่านไฟล์นี้เป็นอันดับแรก ดู `ขั้นปัจจุบัน` และ `ข้อผิดพลาดล่าสุด` แล้วทำต่อจากช่อง `[ ]` ถัดไปทันที ห้ามเริ่มใหม่หรือเขียนทับงานที่ผ่านแล้ว (`TASK.md` ไม่อยู่ใน `digest` ของ `studio.py`)

## สถานะล่าสุด
- **สถานะ:** `in_progress` <!-- in_progress | blocked | done -->
- **ขั้นปัจจุบัน:** `1. ล็อกโจทย์และอ่านคู่มือ`
- **อัปเดตล่าสุด:** `{{UPDATED_AT}}`
- **คำสั่งล่าสุดที่รัน:** `ยังไม่ได้รัน`

## ข้อมูลงาน (Brief Snapshot)
- **ชื่อเรื่อง:** {{TITLE}}
- **ความยาว:** {{FRAMES}} เฟรม ({{SECONDS}} วินาที @ 60 fps)
- **สัดส่วน:** {{ASPECT}}
- **โจทย์ / เรื่องย่อ:** {{PREMISE}}
- **ข้อห้ามเปลี่ยน / บทบังคับ:** -

## เช็กลิสต์งานหลัก (V16.1)
- [ ] 1. อ่าน `guide/quality.md`, `guide/scene-design.md`, `guide/storytelling.md`, `guide/editing.md`, `guide/dialogue.md` และดู `guide/style.jpg` ล็อก `plan.opening` และสถานที่ตามบท
- [ ] 2. **Story, Scene Map & Voice Lock:** วาง **Scene & Time-Jump Map** (โควต้าสถานที่ + Flashback/Cross-Cut/Montage ห้ามแช่คุยในห้องเดียวเกิน 25 วิ) → เขียน `plan`, `locations`, `dialogue` (ใส่ `id`, `[marker]`, `acting`, `pitch`, `voicePreset`) → `py studio.py doctor` → `py studio.py audio` → ฟัง `voice.wav` และตรวจ `proof/pacing.json` + `xsheet.md`
- [ ] 3. **[วาดใหม่ทั้งตัว](guide/original-art.md) & [มาตรฐานสร้างและแก้ตัวละคร](guide/character-standard.md):** เริ่ม `cast.json` ว่าง (`rig`: `human`/`animal`/`bot`) วาดตัวละครจิบิแขนขาข้อต่อเต็มรูปใน `characters/<id>.js` → `py studio.py design` → ตรวจ `proof/design/renderers.json` และกรอก `design-review.json`
- [ ] 4. **[กำกับการกระทำ](guide/action-direction.md) & [ท่าทางและจุดสัมผัส](guide/motion.md):** เมื่อมีการกระทำ เขียน `story.actions` วาดข้อต่อจาก `state.pose` และ `exports.grip` ตรวจ `proof/action-report.json` และ `proof/actions/`
- [ ] 5. **Multi-Shot Cut & [กำกับภาพตามบท](guide/cinematography.md):** เขียน `story.shots` (และ [ไตเติลจบสองภาษา](guide/endcard.md)) → `py studio.py check` → ตรวจ `proof/direction.json` ([pacing-camera.md](guide/pacing-camera.md)) → `py studio.py animatic` → ดู/ฟัง `animatic.mp4` จริง
- [ ] 6. **พรีวิว & ร่างเคลื่อนไหว:** วาดฉากใน `custom.js` → `py studio.py preview` + `py studio.py draft` → ตรวจ `proof/camera-report.json`, `proof/camera-contact-sheet.jpg`, `proof/review-cut.mp4`, `sheet-*.jpg`, `event-*.jpg` และ `performance-review.json` ([style-performance-music.md](guide/style-performance-music.md))
- [ ] 7. กรอก `review.json` ครบทุกช่อง (`scene`, `anatomy`, `contact`, `materials`, `continuity`, `sound`, `typography`, `visual`, `motion`, `comparison`) และ `direction[].finding` ตั้ง `checked: true`
- [ ] 8. จากรากสกิลรัน `py scripts/audit.py PROJECT preflight` → กลับมารัน `py studio.py render` → ตรวจ `flags.json` (ถ้ามี) แล้ว `py studio.py publish`
- [ ] 9. จากรากสกิลรัน `py scripts/audit.py PROJECT verify` ตรวจ `delivery/delivery.json` และเปิดดู/ฟัง `delivery/final.mp4` จริงก่อนส่งมอบ

## งานย่อย / สถานะรายช็อต
| รายการ / ช็อต | สถานะ | หมายเหตุ |
|---|---|---|
| ช็อต 0..{{LAST_SHOT}} | `pending` | ปรับจำนวนช็อตให้ตรงบทจริง |

## ข้อผิดพลาด / บล็อกเกอร์ล่าสุด
- **Error:** -
- **ไฟล์/ตำแหน่งที่เกิดปัญหา:** -
- **สิ่งที่ลองแก้แล้ว:** -

## ก้าวถัดไปทันที (Next Action)
1. เปิด `brief.json` และเติม `plan`, `locations`, `dialogue`, `shots` ใน `story.json`
2. เมื่อจบรอบหรือเกิด error ให้อัปเดตส่วน **สถานะล่าสุด** และ **ข้อผิดพลาดล่าสุด** ก่อนหยุดทำงาน
