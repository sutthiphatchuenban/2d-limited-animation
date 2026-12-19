# TASK — {{TITLE}}

- [ ] **V12.0 [วาดใหม่ทั้งตัว](guide/original-art.md)** งานใหม่ต้องเขียน `characters/<id>.js` รายตัว ตรวจ proof/design/renderers.json ตัวอย่างมีไว้ศึกษาวิธีลงเส้น แสงเงา และรายละเอียดเท่านั้น ห้ามยกแบบมาใช้ เปลี่ยนสี หรือใช้ --study ส่งงาน


- [ ] **V11.0 [มาตรฐานสร้างและแก้ตัวละคร](guide/character-standard.md)** ทุกครั้งที่วาดหรือแก้ รัน py studio.py design ตรวจทุกตัวหลายมุม เทียบ Vent และบอร์ดก่อนแก้ บันทึก views และ accessories ใน design-review.json ก่อนส่งงาน

**มุมข้างแบบ Vent** หันลำตัวตามคู่สนทนา รักษาหน้าเฉียง แก้มมนและตำแหน่งตาทั้งสองข้าง ห้ามวาดหน้าตัดตาเดียวหรือจมูกแหลมยื่น ใช้ side เมื่อต้องจัดลำตัวด้านข้างเท่านั้น ตรวจหูทั้งซ้ายและขวาในภาพใกล้ เปิดเส้นขอบหูเข้าหาแก้ม ยึดต่างหูที่ติ่งหู ตรวจผมและหูฟังไม่ซ้อนผิดชั้น

- [ ] **V10.0 [กำกับภาพตามบท](guide/cinematography.md)** วางแกนกับทิศคนก่อนวาด ตรวจ proof/camera-report.json และ proof/camera-contact-sheet.jpg ทุกหน้าหลัง preview แล้วเปิด draft เทียบการกระทำกับบท ห้ามเปลี่ยนแค่ชื่อมุมหรือซูมเพื่อหลบตัวตรวจ

- [ ] **งานใหม่ต้องสร้างตัวละครใหม่จากบท** ศึกษาเทคนิคจาก [โค้ดฝึกวาด](guide/examples/draw_cast.py) ได้ ใช้วิธีสร้างเส้นและประกอบรูปทรงร่วมกัน แต่ห้ามคัดลอกหน้าตา ชุด หรือค่าตัวอย่างไปใช้ตรง ๆ เริ่ม cast.json ว่าง ใช้ Vent เทียบลายเส้นและสัดส่วน ห้ามยกตัวอย่างมาเปลี่ยนชื่อ สี หรือสุ่มค่ารูปทรง อ่าน [วิธีออกแบบตัวละคร](guide/characters.md) ก่อนเขียน cast และตรวจบอร์ด design เทียบตัวอย่าง โหมด --study ใช้ซ้อมตัวอย่างเดิมเท่านั้น

> **สำหรับ AI ที่มารับช่วงต่อ:** อ่านไฟล์นี้เป็นอันดับแรก ดู `ขั้นปัจจุบัน` และ `ข้อผิดพลาดล่าสุด` แล้วทำต่อจากช่อง `[ ]` ถัดไปทันที ห้ามเริ่มใหม่หรือเขียนทับงานที่ผ่านแล้ว (ไฟล์นี้ไม่อยู่ใน `digest` ของ `studio.py` จึงอัปเดตได้โดยไม่ทำให้ `proof` หมดอายุ)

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

## เช็กลิสต์งานหลัก
- [ ] 1. อ่าน guide/quality.md และ guide/scene-design.md ล็อกเหตุเปิดเรื่อง plan.opening และแผนสถานที่ตามบทก่อนเลือกภาพอ้างอิง (`brief.json`, `AGENTS.md`, `guide/storytelling.md`, `guide/editing.md`, `guide/dialogue.md`, `guide/style.jpg`, ภาพ Vent)
- [ ] 2. **Story & Voice Lock:** เขียนบท (`plan`, `locations`, `bpm`, `dialogue` พร้อม `id`, `[marker]`, `pitch`, `voicePreset`) → `py studio.py doctor` → `py studio.py audio` → ฟัง `voice.wav` และตรวจ `xsheet.md` + G2P
- [ ] [กำกับการกระทำ](guide/action-direction.md) แยกคำกริยาในบทเป็นท่าเตรียม ลงมือ และผล วาดข้อต่อกับจุดจับตามเวลา ตรวจ draft ปิดเสียงและซับ แล้วบันทึก motion, contact และ continuity จากภาพจริง

- [ ] **V13.0 [ท่าทางและจุดสัมผัส](guide/motion.md)** เมื่อมีการกระทำ ให้เขียน story.actions และวาดจาก state.pose ตรวจ proof/action-report.json และภาพแยกใน proof/actions คู่กับ draft ก่อนส่ง
- [ ] 3. **Multi-Shot Cut & Picture Lock:** เขียน `story.shots` (1 เสียงยาวตัดหลายช็อตด้วย `@marker`/`%`, ใส่ `shotSize`, `cut`, `transition`, แยก `title` 2 บรรทัด) → `py studio.py check` → `py studio.py animatic` → แก้ตาม `Edit tips` และดู/ฟัง `animatic.mp4` จริง
- [ ] 4. วาดฉากและตัวละคร (`cast.json`, `characters/<id>.js`, `custom.js` — ใช้ `kit.cues`, `kit.markers`, `kit.floorGlow`, `kit.contactShadow`, `kit.parallax`, `actor.mood`)
- [ ] 5. สร้างพรีวิวและตรวจเสียง (`py studio.py preview` + `py studio.py draft` → ตรวจ `xsheet.md`, `proof/report.json`, `sheet-*.jpg`, `event-*.jpg`, `mix.wav`)
- [ ] 6. ตรวจ scene, contact, materials และกรอก `review.json` เฉพาะคีย์เฟรมสำคัญและตั้ง `checked: true`
- [ ] 7. ตรวจความพร้อมก่อนเรนเดอร์ จากสกิลต้นฉบับ (`py scripts/audit.py PROJECT preflight`)
- [ ] 8. เรนเดอร์ไฟล์จริง (`py studio.py render`)
- [ ] 9. ตรวจ `flags.json` / `pending.mp4` (ถ้ามี) แล้วรัน `py studio.py publish`
- [ ] 10. รัน `py scripts/audit.py PROJECT verify` จากสกิลต้นฉบับ ตรวจ `delivery/delivery.json` และเปิดดู/ฟัง `delivery/final.mp4` จริงก่อนส่งงาน

## เอกสารและการส่งต่อ
- [ ] อัปเดตจำนวนช็อต ขั้นตอนที่ทำจริง และพาธไฟล์ให้ตรงกับงานล่าสุด
- [ ] บันทึกทุกครั้งที่เปลี่ยนบท ฉาก เสียง หรือโค้ด ระบุหลักฐานที่ต้องสร้างใหม่และผลตรวจล่าสุด
- [ ] ก่อนส่ง ตรวจคำสั่งสร้างซ้ำ รายการไฟล์ส่งมอบ และสิ่งที่ยังตรวจไม่ได้

## ตรวจจังหวะและกล้องตาม [คู่มือ](guide/pacing-camera.md)
- [ ] ฟังคิวสนทนาและตรวจ proof/pacing.json เมื่อมีบทพูด ห้ามถ่วงเวลาด้วย gap
- [ ] เปิด proof/direction.json หลัง check บันทึกจุดแก้พร้อมเลขช็อตและเฟรม ตรวจซ้ำจนไม่มี BLOCK
- [ ] ตรวจทุก REVIEW จากภาพและเสียงจริง กรอก direction[].finding แยกแต่ละข้อ

## V9.0 ตรวจคนและการแสดงตาม [คู่มือ](guide/style-performance-music.md)
- [ ] ตรวจ cast.json ตรงกับคนจริง และ visualStyle ตรงโจทย์
- [ ] รัน design เปิดทุกภาพใน proof/design แล้วกรอก design-review.json
- [ ] เขียน acting รายประโยค รัน voice-requests แล้วตรวจเทคเสียงจริง
- [ ] วาง score ตามเหตุการณ์ เปิด stems ทั้งสี่แทร็กเทียบกับ mix
- [ ] กรอก performance-review.json รายคิวเสียงและเพลงก่อนตรวจ preflight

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

## บันทึกการตัดสินใจ (Decisions)
- ค่าเริ่มต้นที่เลือก (สไตล์, เสียง, `bpm`, สิ่งที่ผู้ใช้ขอปรับเพิ่ม): -


- [ ] [ไตเติลท้ายเรื่องสองภาษา](guide/endcard.md) เลือก endStyle ตามบทสรุป ตรวจชื่อไทยและอังกฤษ จังหวะแสงและเสียงหลังบทสุดท้ายใน draft จริง
