---
name: 2d-limited-animation
description: สร้างหรือแก้การ์ตูนเล่าเรื่อง 2D Limited Animation จากชื่อเรื่องหรือพล็อตและความยาว รวมบท พากย์ไทย ภาพตรวจรายช็อต และไฟล์จริง ใช้กับงานการ์ตูนแบบช่องลมของยาย งานแนวตั้ง และ animated story videos. Read the workflow before drawing or rendering.
---
# 2D Limited Animation

**วาดตัวละคร** งานใหม่เขียน cast.json และ actors ใน story.json ใช้ players.js อัตโนมัติ profile เป็นข้อมูลรูปทรง ห้ามเลือกตัววาดเอง ตรวจ proof/design/renderers.json หลัง design งานมาตรฐานต้องเป็น vent

**V11.0 [มาตรฐานสร้างและแก้ตัวละคร](references/character-standard.md)** ทุกครั้งที่วาดหรือแก้ รัน py studio.py design ตรวจทุกตัวหลายมุม เทียบ Vent และบอร์ดก่อนแก้ บันทึก views และ accessories ใน design-review.json ก่อนส่งงาน

**มุมข้างแบบ Vent** หันลำตัวตามคู่สนทนา รักษาหน้าเฉียง แก้มมนและตำแหน่งตาทั้งสองข้าง ห้ามวาดหน้าตัดตาเดียวหรือจมูกแหลมยื่น ใช้ side เมื่อต้องจัดลำตัวด้านข้างเท่านั้น ตรวจหูทั้งซ้ายและขวาในภาพใกล้ เปิดเส้นขอบหูเข้าหาแก้ม ยึดต่างหูที่ติ่งหู ตรวจผมและหูฟังไม่ซ้อนผิดชั้น

**V10.0 [กำกับภาพตามบท](references/cinematography.md)** วางแกนกับทิศคนก่อนวาด ตรวจ proof/camera-report.json และ proof/camera-contact-sheet.jpg ทุกหน้าหลัง preview แล้วเปิด draft เทียบการกระทำกับบท ห้ามเปลี่ยนแค่ชื่อมุมหรือซูมเพื่อหลบตัวตรวจ

**งานใหม่ต้องสร้างตัวละครใหม่จากบท** เปิดและดัดแปลง [โค้ดฝึกวาด](references/examples/draw_cast.py) ได้ ใช้วิธีสร้างเส้นและประกอบรูปทรงร่วมกัน แต่ห้ามคัดลอกหน้าตา ชุด หรือค่าตัวอย่างไปใช้ตรง ๆ เริ่ม cast.json ว่าง ใช้ Vent เทียบลายเส้นและสัดส่วน ห้ามยกตัวอย่างมาเปลี่ยนชื่อ สี หรือสุ่มค่ารูปทรง อ่าน [วิธีออกแบบตัวละคร](references/characters.md) ก่อนเขียน cast และตรวจบอร์ด design เทียบตัวอย่าง โหมด --study ใช้ซ้อมตัวอย่างเดิมเท่านั้น

**V9.0 ล็อกคน การแสดง และดนตรี** อ่าน [ข้อกำหนดตัวละครและเสียง](references/style-performance-music.md) ลงทะเบียนคนจริงใน cast.json ค่าเริ่มต้นใช้ตัววาด Vent โดยตรง ทำ `py studio.py design` และตรวจ design-review.json ก่อนวาดครบเรื่อง เขียน acting แยกรายคิวและ score ตามช่วงเรื่อง ตรวจแทร็กแยกและ performance-review.json หลัง preview ห้ามยืนยันอารมณ์เสียงจาก metadata หรือติ๊กผ่านจากแม่แบบ ดู [ต้นแบบคำสั่งสุดท้าย](references/performance/README.md)

**V9.0 ตรวจจังหวะและกล้องก่อนลงรายละเอียด** อ่าน [การกำกับบทและกล้อง](references/pacing-camera.md) ทุกครั้ง ห้ามยืดบทด้วยการเฉลี่ย gap หรือรอเปลี่ยนช็อตก่อนพูด หากเนื้อเรื่องสั้นให้กลับไปออกแบบเหตุการณ์ หลัง audio ฟังเสียงจริงและอ่าน proof/pacing.json หลัง check เปิด proof/direction.json แก้ BLOCK ที่ต้นทาง ตรวจภาพจริงของ REVIEW ทุกจุดและกรอก direction[].finding แยกข้อ ห้ามตั้งข้อยกเว้นเพื่อหลบการแก้ภาพหรือเวลา

**ห้ามลัดขั้นตรวจคุณภาพ** อ่าน [ข้อห้ามและการตรวจหลักฐาน](references/quality.md) ก่อนเริ่มและก่อนส่งทุกครั้ง ห้ามแก้ตัวตรวจ ลบคำเตือน คัดลอกรีวิว สร้างคำตอบอัตโนมัติ หรือเปลี่ยนชื่อไฟล์ร่างเป็นงานส่ง หลัง preview ต้องรัน draft แล้วเปิดดูและฟังจริง ใช้ `py scripts/audit.py PROJECT preflight` จากโฟลเดอร์สกิลต้นฉบับก่อน render และ `py scripts/audit.py PROJECT verify` หลังได้ไฟล์ส่งมอบ หากหลักฐานขาด ให้แก้ต้นเหตุและตรวจใหม่ รายงานตรงตามสิ่งที่ตรวจได้เท่านั้น

**เริ่มจากเหตุการณ์ในเรื่อง** อ่าน [ออกแบบภาพตามบท](references/scene-design.md) ก่อนเลือกฉาก ตัวละคร หรือเปิดภาพอ้างอิง เขียน plan.opening ตามโจทย์และให้ shots[0].set ตรงกัน สถานที่ ตัวละคร เวลา และของประกอบต้องมาจากเรื่อง ห้ามเปิดด้วยบ้านยาย บ่อ ปั้น หรือฉากจากตัวอย่างเพียงเพราะมีตัววาดพร้อม ใช้ Vent เทียบวิธีลงเส้น แสง วัสดุ และความละเอียดเท่านั้น ถ้าไม่มีฉากตรงบทให้วาดใหม่ ตรวจทุกช็อตโดยปิดเสียงและซับแล้วบันทึก scene ใน review.json

**มาตรฐานภาพและเสียง V9.0** เปิด [วิธีเทียบปั้นและบ้านยาย](references/craft.md) ก่อนวาดทุกเรื่อง ตรวจภาพคู่ ใบหน้า มือ และสถานที่ใหม่ทุกแห่งเทียบ Vent ที่ขนาดเดียวกัน บันทึก `contact` และ `materials` ทุกช็อตใน review.json หลัง `py studio.py preview` ใช้ `py studio.py draft` ตรวจการเคลื่อนไหวกับเสียงที่ `proof/review-cut.mp4` ส่งเฉพาะงานที่ผ่านตรวจใน `delivery/` ดู [ตัวอย่างและโค้ด](references/siam-magic/README.md)

**เล่าเรื่องสนุก · 1 เสียงตัดได้หลายฉาก · วางเสียงก่อนตัดภาพ (V9.0)** อ่าน [การเขียนบท](references/storytelling.md), [การตัดต่อ](references/editing.md) และ [เสียงและ X-Sheet](references/dialogue.md) ก่อนเริ่มงานเสมอ — เขียนบทแบบ Story Spine หรือ Kishotenketsu (เชื่อมด้วย *"เพราะฉะนั้น"* ไม่ใช่ *"แล้วก็..."*, อย่าบรรยายซ้ำภาพ), ใส่ `id` และ `[marker]` กลางประโยคใน `story.dialogue` แล้วรัน `python studio.py audio` เพื่อล็อกเสียงจริง (`voice.wav`, `xsheet.md`, G2P audit) **ก่อน**ตัดช็อต — ประโยคยาวควรตัด **2–4 ช็อต** (WS → Insert/Cutaway → Reaction) ด้วย `@marker` หรือ `%` anchor พร้อม `cut` / `shotSize` / `transition` แล้วเปิดดู **`animatic.mp4`** จริงก่อนวาด `custom.js`

**ติดตามงานและส่งต่อผ่าน `TASK.md`** ทุกโปรเจกต์ต้องมี `TASK.md` (สร้างอัตโนมัติโดย `scripts/new.py`) ก่อนเริ่มหรือรับช่วงต่อให้อ่าน `TASK.md` ก่อนเสมอและทำต่อจากขั้นที่ยังไม่ติ๊ก (`[ ]`) ระหว่างทำให้อัปเดตสถานะและติ๊ก `[x]` ทุกครั้งที่เปลี่ยนขั้น และ**ทันทีที่เกิด error หรือติดบล็อก** ให้บันทึก error จริง ไฟล์ที่แก้ค้าง คำสั่งล่าสุด และก้าวถัดไปลง `TASK.md` เพื่อให้ AI ตัวอื่นต่อได้ทันทีโดยไม่เริ่มใหม่ (`TASK.md` ไม่อยู่ใน `digest` ของ `studio.py` จึงอัปเดตได้โดยไม่ทำให้ `proof` หมดอายุ)

**รุ่น 9.0 · ลำดับใช้งาน** ใช้ `scripts/new.py` สร้างโฟลเดอร์ใหม่ เปิด `TASK.md` และ `AGENTS.md` ติดตั้งตาม [คู่มือโปรเจกต์](references/project.md) แล้วรันในโฟลเดอร์งานทีละคำสั่ง หยุดแก้ข้อผิดพลาดก่อนคำสั่งถัดไป

1. **Story & Voice Lock:** ออกแบบบทตาม [storytelling.md](references/storytelling.md) เขียน `story.plan`, `story.locations`, `story.dialogue` (ใส่ `id`, `[marker]`, `pitch`, `voicePreset`) → `python studio.py doctor` → `python studio.py audio` → ฟัง `voice.wav` และตรวจ `xsheet.md` + ตาราง G2P *(ข้ามขั้นนี้ได้ถ้าใช้ `--no-speech`)*
2. **Multi-Shot Cut & Picture Lock (Animatic):** วาง `story.shots` ตาม [editing.md](references/editing.md) (ใช้ `@marker`, `%`, `start`/`end`, `shotSize`, `cut`, `fadeIn`/`fadeOut`/`dissolve`/`flash`; วาง [ไตเติลจบไทยและอังกฤษ](references/endcard.md) หลังบทสุดท้าย เลือก endStyle จากอารมณ์บทสรุป) → `python studio.py check` → `python studio.py animatic` → แก้ตาม `Edit tips` จาก Editing Linter และ**เปิดดู/ฟัง `animatic.mp4` จริง** (ใช้เครื่องมืออ่านวิดีโอถ้ามี) ก่อนวาด `custom.js`
3. **วาด & พรีวิว:** วาดฉาก/ตัวละครใน `custom.js` (ใช้ `kit.cues`, `kit.markers`, `kit.cueProgressOf`, `kit.floorGlow`, `kit.contactShadow`, `kit.parallax` และ `actor.mood`) → `python studio.py preview` → `python studio.py draft` → เปิด `proof/review-cut.mp4`, `proof/report.json`, `sheet-*.jpg`, `event-*.jpg` และ `mix.wav` → บันทึกผลใน `review.json` (โฟกัสเฉพาะคีย์เฟรมสำคัญ)
4. **เรนเดอร์ & ดูจริง:** `py scripts/audit.py PROJECT preflight` จากรากสกิล → `py studio.py render` ในงาน → ตรวจ `delivery/delivery.json` และ**เปิดดู/ฟัง `delivery/final.mp4` จริง** *(เรนเดอร์ขนานอัตโนมัติ `WORKERS=min(6, cpu-1)` หาก RAM แน่นเช่น 16 GB ให้ลดด้วย `$env:WORKERS=3; py studio.py render`, ปรับ `CHUNK_FRAMES` / `PIX_FMT` ได้ตาม [คู่มือโปรเจกต์](references/project.md))*
5. **ยืนยัน:** ใช้ `python studio.py publish` เฉพาะเมื่อผลเรนเดอร์รอตรวจ `flags.json` ตรวจภาพจริงก่อนยืนยัน ห้ามรัน `render` ซ้ำเพื่อปลดสถานะ หลังส่งออกตรวจด้วย `py scripts/audit.py PROJECT verify` จากรากสกิล

**อ่าน [กฎตรวจภาพและเรนเดอร์](references/inspection.md) ก่อนวาด และเปิดคู่มือซ้ำก่อนส่งออก** ดูภาพจริงทุกช็อต เปิดทุก sheet และ event ใน proof/report.json กับ PNG ทุกไฟล์ใน review.json ทีละชุดที่ขนาดจริง กรอก samples[].observation ตามสิ่งที่เห็นทุกเฟรมตัวอย่าง รวม anatomy, continuity, sound และ typography นอกเหนือจาก visual, motion, comparison ตรวจเสียงจากไฟล์จริง ห้ามกรอกผ่านจากบทหรือชื่อไฟล์

**พรีวิวเล็กเท่านั้น** ใช้ studio.py preview 480×270 หรือ 270×480 เปิด still ขนาดเต็มเฉพาะจุดที่ตัดสินไม่ได้ เมื่อตรวจครบจึงใช้ preflight และ render หากพบเฟรมต้องสงสัยให้ตรวจ pending.mp4 และ flags.json ก่อนใช้ studio.py publish ห้ามเข้ารหัสซ้ำเพื่อแก้ขนาดไฟล์


**เริ่มที่นี่ทุกครั้ง** อ่านโจทย์และไฟล์ผู้ใช้ก่อน ถ้าขาดให้ถามเฉพาะชื่อเรื่องหรือพล็อต และความยาว ถ้าเป็นงานแก้ให้ใช้ค่าจากเรื่องเดิม ผู้ใช้เลือกสัดส่วน สไตล์ เสียง และเนื้อหาได้เสมอ

**ก่อนเขียนตัววาด** เปิดภาพจริง [คู่](references/vent/shot-6.jpg) [มือ](references/vent/move-7.jpg) [หน้า](references/vent/shot-21.jpg) และอ่าน [คนและมือ](references/characters.md) กับ [วิธีปรับตามเรื่อง](references/genres.md) เทียบภาพที่มีระยะกล้องใกล้กัน ใช้เป็นเกณฑ์เมื่อผู้ใช้ต้องการสไตล์ยาย รักษาสไตล์ที่ผู้ใช้กำหนดหากต่างออกไป

- ภาพกว้างใช้ตัวสั้น แขนเส้นโค้ง มือเล็ก ถ้ามือเล่าเหตุการณ์ให้ตัดเข้าไปวาดฝ่ามือ นิ้วโป้ง ปลายแขน และวัตถุแยกชั้น ห้ามซูมมือกลมขึ้นมาแทน
- ทดสอบภาพคู่ ภาพอารมณ์ และจุดสัมผัสที่ยากที่สุดของเรื่องก่อนทำทุกช็อต หากไม่มีคนให้เลือกภาพหลักที่เทียบเท่า แก้ทรงและระยะที่ผิดตั้งแต่รอบนี้
- ในพรีวิว สามช่องแรกเป็นงานใหม่ ช่องขวาสุดคือ Vent บันทึก comparison รายช็อตก่อน preflight ภาพอ้างอิงใช้ตรวจเท่านั้น ห้ามวางลงในหนัง

1. **ล็อกโจทย์** อ่าน [วิธีสร้างโปรเจกต์](references/project.md) และ [งานภาพ](references/direction.md) อ่าน [กรณีศึกษาช่องลมของยาย 36 ช็อต](references/vent.md) เปิดดู [ตัวอย่างมาตรฐานภาพ](references/style.jpg) จริง ตั้งชื่อ ความยาว สัดส่วน บทพูดบังคับ และสิ่งที่ห้ามเปลี่ยน เริ่มด้วยเหตุการณ์ชวนติดตาม วางเหตุ เบาะแส และผลลัพธ์ก่อนวาด ถ้ามีสตอรีบอร์ดให้จับคู่ทุกช่องกับช็อต
2. **สร้างงาน** ใช้ scripts/new.py แล้วทำตาม AGENTS.md ที่สร้างในงาน เขียนเรื่องใน story.json วาดฉากและตัวละครให้ตรงเรื่องใน custom.js ห้ามเปลี่ยนแค่ชื่อกับซับบนภาพเดโม ใช้เฉพาะภาพต้นฉบับที่สร้างเองหรือมีสิทธิ์ใช้ ใช้เสียงไทย PyThaiNLP MakHamTTS เป็นค่าเริ่มต้น
3. **ตรวจงาน** อ่าน [เกณฑ์ตรวจ](references/qa.md) รัน doctor, check และ preview เทียบ [ร่าง](references/station/draft.jpg) กับ [ภาพหลังแก้](references/station/revised.jpg) เปิดภาพทุกแผ่นใน proof/report.json รวมจังหวะจาก inspect และ fx ตรวจท่าทาง จุดสัมผัส ทรงผม ซับ ฉาก และเสียง แก้แล้วตรวจซ้ำ บันทึกผลตามที่เห็นจริงใน review.json ห้ามใส่ผ่านอัตโนมัติ หากดูภาพไม่ได้ให้แจ้งข้อจำกัดและส่งภาพตรวจที่รอตรวจ
4. **ส่งงาน** รัน preflight ผ่าน scripts/audit.py แล้ว render ผ่าน studio.py เท่านั้นสำหรับแม่แบบนี้ ห้ามตัดตัวตรวจทิ้งเพื่อให้ผ่าน ใช้ GPU ถ้ามี เข้ารหัสไฟล์ขนาดเล็กรอบเดียว ตรวจไฟล์ที่ถอดรหัสและ delivery/delivery.json ก่อนส่ง MP4 ภาพตรวจ และต้นฉบับแก้ไขได้ แจ้งสิ่งที่ตรวจไม่ได้

งานที่สร้างด้วยรุ่นเก่าให้รักษาไฟล์ต้นฉบับไว้ ใช้ขั้นตอนตรวจเดียวกันตามความสามารถของโปรเจกต์เดิม ห้ามอ้างว่ารันตัวตรวจรุ่นใหม่เมื่อไม่ได้รัน
