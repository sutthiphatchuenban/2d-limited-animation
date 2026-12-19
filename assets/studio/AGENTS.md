# 2D Limited Animation · 9.0

**V13.0 [ท่าทางและจุดสัมผัส](guide/motion.md)** เมื่อมีการกระทำ ให้เขียน story.actions และวาดจาก state.pose ตรวจ proof/action-report.json และภาพแยกใน proof/actions คู่กับ draft ก่อนส่ง

[กำกับการกระทำ](guide/action-direction.md) แยกคำกริยาในบทเป็นท่าเตรียม ลงมือ และผล วาดข้อต่อกับจุดจับตามเวลา ตรวจ draft ปิดเสียงและซับ แล้วบันทึก motion, contact และ continuity จากภาพจริง

**V12.0 [วาดใหม่ทั้งตัว](guide/original-art.md)** งานใหม่ต้องเขียน `characters/<id>.js` รายตัว ตรวจ proof/design/renderers.json ตัวอย่างมีไว้ศึกษาวิธีลงเส้น แสงเงา และรายละเอียดเท่านั้น ห้ามยกแบบมาใช้ เปลี่ยนสี หรือใช้ --study ส่งงาน


**V11.0 [มาตรฐานสร้างและแก้ตัวละคร](guide/character-standard.md)** ทุกครั้งที่วาดหรือแก้ รัน py studio.py design ตรวจทุกตัวหลายมุม เทียบ Vent และบอร์ดก่อนแก้ บันทึก views และ accessories ใน design-review.json ก่อนส่งงาน

**มุมข้างแบบ Vent** หันลำตัวตามคู่สนทนา รักษาหน้าเฉียง แก้มมนและตำแหน่งตาทั้งสองข้าง ห้ามวาดหน้าตัดตาเดียวหรือจมูกแหลมยื่น ใช้ side เมื่อต้องจัดลำตัวด้านข้างเท่านั้น ตรวจหูทั้งซ้ายและขวาในภาพใกล้ เปิดเส้นขอบหูเข้าหาแก้ม ยึดต่างหูที่ติ่งหู ตรวจผมและหูฟังไม่ซ้อนผิดชั้น

**V10.0 [กำกับภาพตามบท](guide/cinematography.md)** วางแกนกับทิศคนก่อนวาด ตรวจ proof/camera-report.json และ proof/camera-contact-sheet.jpg ทุกหน้าหลัง preview แล้วเปิด draft เทียบการกระทำกับบท ห้ามเปลี่ยนแค่ชื่อมุมหรือซูมเพื่อหลบตัวตรวจ

**งานใหม่ต้องสร้างตัวละครใหม่จากบท** ศึกษาเทคนิคจาก [โค้ดฝึกวาด](guide/examples/draw_cast.py) ได้ ใช้วิธีสร้างเส้นและประกอบรูปทรงร่วมกัน แต่ห้ามคัดลอกหน้าตา ชุด หรือค่าตัวอย่างไปใช้ตรง ๆ เริ่ม cast.json ว่าง ใช้ Vent เทียบลายเส้นและสัดส่วน ห้ามยกตัวอย่างมาเปลี่ยนชื่อ สี หรือสุ่มค่ารูปทรง อ่าน [วิธีออกแบบตัวละคร](guide/characters.md) ก่อนเขียน cast และตรวจบอร์ด design เทียบตัวอย่าง โหมด --study ใช้ซ้อมตัวอย่างเดิมเท่านั้น

**V9.0 ล็อกคน การแสดง และดนตรี** อ่าน [ข้อกำหนดตัวละครและเสียง](guide/style-performance-music.md) ลงทะเบียนคนจริงใน cast.json ค่าเริ่มต้นใช้ตัววาด Vent โดยตรง ทำ `py studio.py design` และตรวจ design-review.json ก่อนวาดครบเรื่อง เขียน acting แยกรายคิวและ score ตามช่วงเรื่อง ตรวจแทร็กแยกและ performance-review.json หลัง preview ห้ามยืนยันอารมณ์เสียงจาก metadata หรือติ๊กผ่านจากแม่แบบ ดู [ต้นแบบคำสั่งสุดท้าย](guide/performance/README.md)

**V9.0 ตรวจจังหวะและกล้องก่อนลงรายละเอียด** อ่าน [การกำกับบทและกล้อง](guide/pacing-camera.md) ทุกครั้ง ห้ามยืดบทด้วยการเฉลี่ย gap หรือรอเปลี่ยนช็อตก่อนพูด หากเนื้อเรื่องสั้นให้กลับไปออกแบบเหตุการณ์ หลัง audio ฟังเสียงจริงและอ่าน proof/pacing.json หลัง check เปิด proof/direction.json แก้ BLOCK ที่ต้นทาง ตรวจภาพจริงของ REVIEW ทุกจุดและกรอก direction[].finding แยกข้อ ห้ามตั้งข้อยกเว้นเพื่อหลบการแก้ภาพหรือเวลา

**ห้ามลัดขั้นตรวจคุณภาพ** อ่าน [ข้อห้ามและการตรวจหลักฐาน](guide/quality.md) ก่อนเริ่มและก่อนส่งทุกครั้ง ห้ามแก้ตัวตรวจ ลบคำเตือน คัดลอกรีวิว สร้างคำตอบอัตโนมัติ หรือเปลี่ยนชื่อไฟล์ร่างเป็นงานส่ง หลัง preview ต้องรัน draft แล้วเปิดดูและฟังจริง ใช้ `py scripts/audit.py PROJECT preflight` จากโฟลเดอร์สกิลต้นฉบับก่อน render และ `py scripts/audit.py PROJECT verify` หลังได้ไฟล์ส่งมอบ หากหลักฐานขาด ให้แก้ต้นเหตุและตรวจใหม่ รายงานตรงตามสิ่งที่ตรวจได้เท่านั้น

**เริ่มจากเหตุการณ์ในเรื่อง** อ่าน [ออกแบบภาพตามบท](guide/scene-design.md) ก่อนเลือกฉาก ตัวละคร หรือเปิดภาพอ้างอิง เขียน plan.opening ตามโจทย์และให้ shots[0].set ตรงกัน สถานที่ ตัวละคร เวลา และของประกอบต้องมาจากเรื่อง ห้ามเปิดด้วยบ้านยาย บ่อ ปั้น หรือฉากจากตัวอย่างเพียงเพราะมีตัววาดพร้อม ใช้ Vent เทียบวิธีลงเส้น แสง วัสดุ และความละเอียดเท่านั้น ถ้าไม่มีฉากตรงบทให้วาดใหม่ ตรวจทุกช็อตโดยปิดเสียงและซับแล้วบันทึก scene ใน review.json

**มาตรฐานภาพและเสียง V9.0** เปิด [วิธีเทียบปั้นและบ้านยาย](guide/craft.md) ก่อนวาดทุกเรื่อง ตรวจภาพคู่ ใบหน้า มือ และสถานที่ใหม่ทุกแห่งเทียบ Vent ที่ขนาดเดียวกัน บันทึก `contact` และ `materials` ทุกช็อตใน review.json หลัง `py studio.py preview` ใช้ `py studio.py draft` ตรวจการเคลื่อนไหวกับเสียงที่ `proof/review-cut.mp4` ส่งเฉพาะงานที่ผ่านตรวจใน `delivery/` ดู [ตัวอย่างและโค้ด](guide/siam-magic/README.md)

**เล่าเรื่องสนุก · 1 เสียงตัดได้หลายฉาก · วางเสียงก่อนตัดภาพ** อ่าน [การเขียนบท](guide/storytelling.md), [การตัดต่อ](guide/editing.md) และ [บทสนทนาและ X-Sheet](guide/dialogue.md) ใช้ `story.dialogue` + `[marker]` + `pitch`/`voicePreset` ล็อกเสียงและตรวจ G2P ก่อนตัดภาพ จากนั้นแตกประโยคยาวเป็นหลายช็อต (WS → Insert/Cutaway → Reaction) ด้วย `@marker`/`%` anchor และเปิดดู `animatic.mp4` จริงก่อนวาด

**รับช่วงต่อและอัปเดต `TASK.md` เสมอ** เปิด `TASK.md` เป็นอันดับแรกเมื่อเริ่มหรือกลับมาทำต่อหลัง AI เดิม error/หยุดทำงาน ทำต่อจากช่อง `[ ]` ถัดไปโดยไม่เขียนทับงานที่ผ่านแล้ว อัปเดต `สถานะล่าสุด`, ติ๊ก `[x]` เมื่อผ่านแต่ละขั้น และจด error จริง + ไฟล์ที่แก้ค้าง + `ก้าวถัดไปทันที` ทุกครั้งที่ติดปัญหา (ไม่อยู่ใน `digest` ของ `studio.py` จึงอัปเดตได้โดยไม่ทำให้ `proof` หมดอายุ)

เรียงงานทีละขั้นในโฟลเดอร์นี้ ถ้าขั้นไหนไม่ผ่านให้แก้สาเหตุและตรวจซ้ำ ห้ามแก้ brief หรือเครื่องมือตรวจเพื่อให้ผ่าน ห้ามรันงานเขียนไฟล์พร้อมกัน

1. เปิด `brief.json` และ [การเขียนบท](guide/storytelling.md) [การตัดต่อ](guide/editing.md) [เสียง](guide/dialogue.md) [สเปก](guide/project.md) [แนวเรื่อง](guide/genres.md) [ภาพ](guide/direction.md) [ตัวละคร](guide/characters.md) [ยาย](guide/vent.md) [ตรวจภาพ](guide/inspection.md) [QA](guide/qa.md) ดู `guide/style.jpg`, `guide/vent/shot-6.jpg`, `guide/vent/move-7.jpg`, `guide/vent/shot-21.jpg` และภาพผู้ใช้จริง
2. **เฟส 1 (Story & Voice Lock):** เขียน `plan`, `locations`, และ `dialogue` (ใส่ `id`, `[marker]`, `pitch`, `voicePreset`) ลง `story.json` → รัน `python studio.py doctor` → `python studio.py audio` (ใช้ `py` บน Windows) → ฟัง `voice.wav` และตรวจ `xsheet.md` + ตาราง G2P *(ถ้าเป็น `--no-speech` ข้ามไปเขียน `shots` ได้เลย)*
3. **เฟส 2 (Multi-Shot Cut & Picture Lock):** เขียน `story.shots` โดยผูก `@marker` / `%` / `start` / `end` (ประโยคยาว > 4 วิควรตัดอย่างน้อย 2–3 ช็อต) ระบุ `shotSize`, `cut`, `fadeIn`/`fadeOut`/`dissolve`/`flash` และแยกช็อต `title` 2 บรรทัดไว้หลังเสียงจบ → รัน `python studio.py check` → `python studio.py animatic` → แก้ตาม `Edit tips` และ**เปิดดู/ฟัง `animatic.mp4` จริง**ก่อนวาด
4. **เฟส 3 (วาด & พรีวิว):** สร้างฉากและตัวแสดงใน `custom.js` (ใช้ `kit.cues`, `kit.markers`, `kit.cueProgressOf`, `kit.floorGlow`, `kit.contactShadow`, `kit.parallax`, `actor.mood`) ใส่โมดูลและสื่อเพิ่มเติมใน `story.assets` แล้วรัน `py studio.py preview` และ `py studio.py draft` เปิดดูและฟัง `proof/review-cut.mp4` ทั้งเรื่อง ใช้ `node art.js still SHOT FRAME` เฉพาะจุดที่ภาพเล็กยังตัดสินไม่ได้
5. อ่าน `proof/report.json` เปิดทุก sheet และ event, ดู `dialogue` ที่แสดงใต้ภาพและใน `review.json`, ตรวจ `speechPeakFrames` ของคนพูด จุดสัมผัส รอยตัด เงา การถือของ และซับตาม `guide/inspection.md`
6. กรอก `samples[].observation` เฉพาะคีย์เฟรมสำคัญตามภาพจริง แล้วกรอก `scene`, `contact`, `materials`, `visual`, `anatomy`, `motion`, `continuity`, `typography`, `sound`, `comparison` และ `resolution` เมื่อมีคำเตือน ตั้ง `checked` เมื่อผ่านจริงเท่านั้น หากแก้ต้นฉบับให้ทำพรีวิวซ้ำและตรวจใหม่
7. จากรากสกิลรัน `py scripts/audit.py PROJECT preflight` แล้วกลับมารัน `py studio.py render` ในโปรเจกต์ ครั้งเดียว กรณีมีเฟรมถูกเตือนให้ตรวจ `pending.mp4` กรอก `flags.json` หากตั้งใจและยืนยันแล้วจึงรัน `python studio.py publish` หากเป็นบั๊กให้เก็บร่างแยกชื่อและแก้ต้นทาง ห้ามบีบอัดจากไฟล์สำเร็จซ้ำ
8. จากรากสกิลรัน `py scripts/audit.py PROJECT verify` โดยแทน PROJECT ด้วยพาธโฟลเดอร์หนัง ตรวจ `delivery/delivery.json` และ**เปิดดู/ฟัง `delivery/final.mp4` จริง**ก่อนส่ง รายงานขนาดจริง ความยาว ความละเอียด การใช้ GPU และสิ่งที่ตรวจไม่ได้ แนบไฟล์แก้ไขได้รวม `runtime.py`, `guide` และ `proof` ห้ามรวมโมเดล `cache` ข้อมูลส่วนตัว และ `node_modules`

## เอกสารประจำโปรเจกต์

ทุกครั้งที่แก้บท ฉาก คิวเสียง ตัววาด หรือการส่งออก ให้อัปเดต TASK.md ระบุสิ่งที่เปลี่ยน ผลตรวจล่าสุด ไฟล์ที่ต้องสร้างใหม่ และขั้นถัดไป แก้คู่มือส่งต่องานและคำสั่งรันในโปรเจกต์ให้ตรงกับไฟล์จริง รักษา brief ตามโจทย์เดิม หากพัฒนาตัวสกิล ให้ทำตาม AGENTS.md ที่ราก Repo และอัปเดตต้นฉบับเอกสารด้วย การแก้เฉพาะสำเนาใน guide/ จะไม่เปลี่ยนโปรเจกต์ที่สร้างครั้งถัดไป


- [ไตเติลท้ายเรื่องสองภาษา](guide/endcard.md) เลือก endStyle ตามบทสรุป ตรวจชื่อไทยและอังกฤษ จังหวะแสงและเสียงหลังบทสุดท้ายใน draft จริง
