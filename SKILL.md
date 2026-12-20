---
name: 2d-limited-animation
description: สร้างหรือแก้การ์ตูนเล่าเรื่อง 2D Limited Animation สไตล์จิบิ/นิทานแขนขาข้อต่อเต็มรูป จากชื่อเรื่องหรือพล็อตและความยาว รวมบท พากย์ไทย ซับ 1 บรรทัด ภาพตรวจรายช็อต และไฟล์ส่งมอบจริง. Read the workflow before drawing or rendering.
---
# 2D Limited Animation

**V16.1** อ่าน [หัว คอ ไหล่](references/anatomy.md) ใช้ `kit.neck` ใน body ก่อนวาดเสื้อ ตรวจ `proof/design/joins/<id>.png` หลัง design และบันทึก `neck` รายคนใน design-review.json ก่อนส่ง


**V16.1 ภาพและแสง:** อ่าน [มาตรฐานภาพ](references/visual-bible.md) ก่อนวาด เลือก lighting ตามแหล่งแสงในเรื่อง ใช้ kit.material กับพื้นผิว และตรวจช็อตต้นแบบก่อนวาดครบเรื่อง
เมื่อเปรียบเทียบโมเดล ใช้ [เกณฑ์เทียบโมเดล](references/visual-benchmark.md) และบันทึกผลตรวจจริง

เปิด [แกลเลอรีตัวอย่าง V16.1](references/gallery.md) และ [ตัวอย่างมาตรฐานภาพ](references/style.jpg) หลังวางบท เลือกดูเฉพาะเทคนิคที่ใช้ ห้ามคัดลอกตัวละคร หากมีการจับของหรือปะทะให้เทียบ [ลำดับท่า](references/examples/motion.jpg) กับการเคลื่อนไหวจริง

**V16.1** ทำตามขั้นด้านล่างตามลำดับ หากรับช่วงงานให้อ่าน `TASK.md` ก่อน เลือกขั้นที่ค้างอยู่และตรวจหลักฐานของขั้นก่อนหน้า

## 1. ล็อกโจทย์และเริ่มงาน

**เริ่มที่นี่ทุกครั้ง** อ่านโจทย์และไฟล์ผู้ใช้ก่อน ถ้าขาดให้ถามเฉพาะชื่อเรื่องหรือพล็อต และความยาว ถ้าเป็นงานแก้ให้ใช้ค่าจากเรื่องเดิม ผู้ใช้เลือกสัดส่วน สไตล์ เสียง และเนื้อหาได้เสมอ

**ติดตามงานและส่งต่อผ่าน `TASK.md`** ทุกโปรเจกต์ต้องมี `TASK.md` (สร้างอัตโนมัติโดย `scripts/new.py`) ก่อนเริ่มหรือรับช่วงต่อให้อ่าน `TASK.md` ก่อนเสมอและทำต่อจากขั้นที่ยังไม่ติ๊ก (`[ ]`) ระหว่างทำให้อัปเดตสถานะและติ๊ก `[x]` ทุกครั้งที่เปลี่ยนขั้น และ**ทันทีที่เกิด error หรือติดบล็อก** ให้บันทึก error จริง ไฟล์ที่แก้ค้าง คำสั่งล่าสุด และก้าวถัดไปลง `TASK.md` เพื่อให้ AI ตัวอื่นต่อได้ทันทีโดยไม่เริ่มใหม่ (`TASK.md` ไม่อยู่ใน `digest` ของ `studio.py` จึงอัปเดตได้โดยไม่ทำให้ `proof` หมดอายุ)

**ลำดับใช้งาน** ใช้ `scripts/new.py` สร้างโฟลเดอร์ใหม่ เปิด `TASK.md` และ `AGENTS.md` ติดตั้งตาม [คู่มือโปรเจกต์](references/project.md) แล้วรันในโฟลเดอร์งานทีละคำสั่ง หยุดแก้ข้อผิดพลาดก่อนคำสั่งถัดไป

**ล็อกโจทย์** อ่าน [วิธีสร้างโปรเจกต์](references/project.md) และ [งานภาพ](references/direction.md) เปิดดู [ตัวอย่างมาตรฐานภาพ V14](references/style.jpg) จริง ตั้งชื่อ ความยาว สัดส่วน บทพูดบังคับ และสิ่งที่ห้ามเปลี่ยน เริ่มด้วยเหตุการณ์ชวนติดตาม วางเหตุ เบาะแส และผลลัพธ์ก่อนวาด ถ้ามีสตอรีบอร์ดให้จับคู่ทุกช่องกับช็อต

**ห้ามลัดขั้นตรวจคุณภาพ** อ่าน [ข้อห้ามและการตรวจหลักฐาน](references/quality.md) ก่อนเริ่มและก่อนส่งทุกครั้ง ห้ามแก้ตัวตรวจ ลบคำเตือน คัดลอกรีวิว สร้างคำตอบอัตโนมัติ หรือเปลี่ยนชื่อไฟล์ร่างเป็นงานส่ง หลัง `studio.py preview` ต้องรัน `studio.py draft` แล้วเปิดดูและฟังจริง ใช้ `py scripts/audit.py PROJECT preflight` จากโฟลเดอร์สกิลต้นฉบับก่อน render และ `py scripts/audit.py PROJECT verify` หลังได้ไฟล์ส่งมอบ `delivery/final.mp4`

## 2. วางบท สถานที่ และเสียง

**เริ่มจากเหตุการณ์ในเรื่อง** อ่าน [ออกแบบภาพตามบท](references/scene-design.md) ก่อนเลือกฉาก ตัวละคร หรือเปิดภาพอ้างอิง เขียน `plan.opening` ตามโจทย์และให้ `shots[0].set` ตรงกัน สถานที่ ตัวละคร เวลา และของประกอบต้องมาจากเรื่อง ถ้าไม่มีฉากตรงบทให้วาดใหม่ใน `custom.js` ตรวจทุกช็อตโดยปิดเสียงและซับแล้วบันทึก `scene` ใน `review.json`

**เล่าเรื่องสนุก · ห้ามติดกับดักละครเวที · 1 เสียงตัดได้หลายฉาก · วางเสียงก่อนตัดภาพ** อ่าน [การเขียนบท](references/storytelling.md), [การตัดต่อ](references/editing.md) และ [เสียงและ X-Sheet](references/dialogue.md) ก่อนเริ่มงานเสมอ — วาง **Scene & Time-Jump Map** (โควต้าสถานที่/ช่วงเวลา) ก่อนเขียนบทพูด ห้ามให้ตัวละครยืนคุยในห้องเดียวติดกันเกิน 20–25 วินาที เมื่อพูดถึงอดีต/แผนการ/เหตุการณ์อื่นให้ตัดออกไปด้วย **Flashback (`grade: "flashback"` + `dissolve`)**, **Imagination (`grade: "dream"`)**, **Cross-Cut**, **Walk-and-Talk** หรือ **Montage** — เขียนบทแบบ Story Spine หรือ Kishotenketsu (เชื่อมด้วย *"เพราะฉะนั้น"* ไม่ใช่ *"แล้วก็..."*), ใส่ `id` และ `[marker]` กลางประโยคใน `story.dialogue` แล้วรัน `python studio.py audio` เพื่อล็อกเสียงจริง (`voice.wav`, `xsheet.md`, G2P audit) **ก่อน**ตัดช็อต — ประโยคยาวควรตัด **2–4 ช็อต** (WS → Insert/Cutaway → Reaction) ด้วย `@marker` หรือ `%` anchor พร้อม `cut` / `shotSize` / `transition` แล้วเปิดดู **`animatic.mp4`** จริงก่อนวาด `custom.js`

**Story & Voice Lock:** ออกแบบบทตาม [storytelling.md](references/storytelling.md) (ผ่านเกณฑ์ **Thai Deslop 3 ชั้น** ล้างสำนวน AI ให้เป็นภาษาพูดธรรมชาติก่อนอัดเสียง) เขียน `story.plan`, `story.locations`, `story.dialogue` (ใส่ `id`, `[marker]`, `pitch`, `voicePreset`) → `python studio.py doctor` → `python studio.py audio` → ฟัง `voice.wav` และตรวจ `xsheet.md` + ตาราง G2P *(ข้ามขั้นนี้ได้ถ้าใช้ `--no-speech`)*

## 3. ออกแบบตัวละครและการกระทำก่อนตัดภาพ

**มาตรฐานตัวละคร V15.0 (`visualStyle: "storybook"` Painterly Chibi):**
- **แขนขาข้อต่อเต็มรูป + ใบหน้า/ผม 6 ชั้น:** วาดแขนเสื้อมีปริมาตร ขอบแขนเสื้อ ข้อศอกงอตาม `state.pose` และมือกลม/ถุงมือที่จับพร็อพได้จริง (`exports.grip`) พร้อมขาและรองเท้า/บูตยืนมั่นคงที่พื้น (`y = 0`) ใช้ `kit.ear`, `kit.blush`, `kit.eye`, `kit.mouth`, `kit.hairSheen`, เงาใต้หน้าม้า/ปีกหมวก และ `kit.rim` ตาม [characters.md](references/characters.md) ห้ามวาดพื้นสีเรียบแบน แขนเส้นลวด หรือหัวลอย
- **วาดใหม่ทั้งตัว ([original-art.md](references/original-art.md)):** งานใหม่เริ่ม `cast.json` ว่าง ใช้ `rig` เป็น `human`, `animal` หรือ `bot` เขียน `characters/<id>.js` รายตัวครบ 4 ชั้น (`body`, `head`, `face`, `details` + `grip`) ตรวจ `proof/design/renderers.json` ตัวอย่างมีไว้ศึกษาวิธีลงเส้น แสงเงา และรายละเอียดเท่านั้น ห้ามคัดลอกหน้าตาหรือชุดไปใช้ตรงๆ
- **ก่อนเขียนตัววาด:** เปิดดู [ตัวอย่างมาตรฐานภาพ V14](references/style.jpg), [บอร์ดตัวละคร](references/examples/cast.jpg), [ลำดับท่า](references/examples/motion.jpg) และอ่าน [ออกแบบตัวละครและแขนขา](references/characters.md) กับ [วิธีปรับตามเรื่อง](references/genres.md)
- **[มาตรฐานสร้างและแก้ตัวละคร](references/character-standard.md):** ทุกครั้งที่วาดหรือแก้ รัน `py studio.py design` ตรวจทุกตัวหลายมุม (`front`, `threeQuarter`, `side`, `rearThreeQuarter`, `rear`) เทียบ [style.jpg](references/style.jpg) และบอร์ดก่อนแก้ บันทึก `views` และ `accessories` ใน `design-review.json` ก่อนส่งงาน
- **มุมข้างและรายละเอียดใบหน้า:** หันลำตัวตามคู่สนทนา รักษาหน้าเฉียง แก้มมนและตำแหน่งตาทั้งสองข้าง ห้ามวาดหน้าตัดตาเดียวหรือจมูกแหลมยื่น ตรวจหูทั้งซ้ายและขวา เปิดเส้นขอบหูเข้าหาแก้ม ยึดเครื่องประดับ/หมวก/เครา/แว่นให้ตรงชั้น
- **ล็อกคน การแสดง และดนตรี:** อ่าน [ข้อกำหนดตัวละครและเสียง](references/style-performance-music.md) ลงทะเบียนคนจริงใน `cast.json` ทำ `py studio.py design` และตรวจ `design-review.json` ก่อนวาดครบเรื่อง เขียน `acting` แยกรายคิวและ `score` ตามช่วงเรื่อง ตรวจแทร็กแยกและ `performance-review.json` หลัง `preview`

**[ท่าทางและจุดสัมผัส](references/motion.md):** เมื่อมีการกระทำ ให้เขียน `story.actions` และวาดแขนขาจาก `state.pose` ตรวจ `proof/action-report.json` และภาพแยกใน `proof/actions/` คู่กับ `draft` ก่อนส่ง

**อ่าน [กำกับการกระทำ](references/action-direction.md):** เขียนท่าเตรียม ลงมือ ผล และการตอบสนองใน `TASK.md` วาง `inspect` เป็นวินาทีในช็อต วาดท่าจริงใน `characters/<id>.js` ก่อน `check` และ `design` เสมอ ปฏิเสธภาพที่เพียงเลื่อนคนหรือกล้องแทนการกระทำ

## 4. วางกล้อง ล็อกช็อต และดู animatic

**Multi-Shot Cut & Picture Lock (Animatic):** วาง `story.shots` ตาม [editing.md](references/editing.md) (ใช้ `@marker`, `%`, `start`/`end`, `shotSize`, `cut`, `fadeIn`/`fadeOut`/`dissolve`/`flash`; วาง [ไตเติลจบไทยและอังกฤษ](references/endcard.md) หลังบทสุดท้าย เลือก `endStyle` จากอารมณ์บทสรุป) → `python studio.py check` → `python studio.py animatic` → แก้ตาม `Edit tips` และ**เปิดดู/ฟัง `animatic.mp4` จริง**ก่อนวาด `custom.js`

**ตรวจจังหวะและกล้องก่อนลงรายละเอียด:** อ่าน [การกำกับบทและกล้อง](references/pacing-camera.md) ทุกครั้ง ห้ามยืดบทด้วยการเฉลี่ย `gap` หลัง `audio` ฟังเสียงจริงและอ่าน `proof/pacing.json` หลัง `check` เปิด `proof/direction.json` แก้ `BLOCK` ที่ต้นทาง ตรวจภาพจริงของ `REVIEW` ทุกจุดและกรอก `direction[].finding` แยกข้อ

**[กำกับภาพตามบท](references/cinematography.md):** วางแกนกับทิศคนก่อนวาด ตรวจ `proof/camera-report.json` และ `proof/camera-contact-sheet.jpg` ทุกหน้าหลัง `preview` แล้วเปิด `draft` เทียบการกระทำกับบท ห้ามเปลี่ยนแค่ชื่อมุมหรือซูมเพื่อหลบตัวตรวจ

## 5. ลงรายละเอียดและตรวจภาพเคลื่อนไหว

**วาด & พรีวิว:** อ่าน [มาตรฐานงานภาพและวัสดุ V15.0](references/craft.md) วาดฉาก 5 ชั้นใน `custom.js` และตัวละครใน `characters/<id>.js` (ใช้ `kit.wood`, `kit.bevel`, `kit.brickWall`, `kit.mist`, `kit.sunbeam`, `kit.rim`, `kit.blush`, `kit.ear`, `kit.hairSheen`, `kit.eye`, `kit.mouth`, `kit.floorGlow`, `kit.contactShadow`, `kit.parallax`, `kit.cues`, `kit.markers`, `kit.cueProgressOf` และ `actor.mood`) → `py studio.py preview` → `py studio.py draft` → เปิด `proof/review-cut.mp4`, `proof/report.json`, `sheet-*.jpg`, `event-*.jpg` และ `mix.wav` → บันทึกผลใน `review.json`

**อ่าน [กฎตรวจภาพและเรนเดอร์](references/inspection.md) และ [เกณฑ์ตรวจ](references/qa.md):** ดูภาพจริงทุกช็อต เปิดทุก sheet และ event ใน `proof/report.json` กับ PNG ใน `review.json` ทีละชุด กรอก `samples[].observation` ตามสิ่งที่เห็นทุกเฟรมตัวอย่าง รวม `scene`, `anatomy`, `contact`, `materials`, `continuity`, `sound`, `typography`, `visual`, `motion`, `comparison` ตรวจเสียงจากไฟล์จริง ห้ามกรอกผ่านอัตโนมัติ

**พรีวิวเล็กเท่านั้น:** ใช้ `studio.py preview` 480×270 หรือ 270×480 เปิด `node art.js still SHOT FRAME` เฉพาะจุดที่ตัดสินไม่ได้

## 6. ตรวจหลักฐาน เรนเดอร์ และส่งงาน

**เรนเดอร์ & ดูจริง:** `py scripts/audit.py PROJECT preflight` จากรากสกิล → `py studio.py render` ในงาน (ครั้งเดียว) → ตรวจ `delivery/delivery.json` และ**เปิดดู/ฟัง `delivery/final.mp4` จริง** *(เรนเดอร์ขนานอัตโนมัติ `WORKERS=min(6, cpu-1)` ปรับ `WORKERS`/`CHUNK_FRAMES`/`PIX_FMT` ได้ตาม [คู่มือโปรเจกต์](references/project.md))*

**ยืนยัน:** ใช้ `python studio.py publish` เฉพาะเมื่อผลเรนเดอร์รอตรวจ `flags.json` หลังส่งออกตรวจด้วย `py scripts/audit.py PROJECT verify` จากรากสกิล
