# AGENTS.md — ดูแล Repo 2D Limited Animation (V16.1)

> **กฎเหล็กทุกครั้งที่อัปเดตสกิล:** เมื่อแก้ตัววาด เอนจิน กฎ หรือชุดฝึก **ต้องสร้างไฟล์ตัวอย่างและแกลเลอรีใหม่ทั้งหมดเสมอ** ด้วย `py -X utf8 scripts/render_examples.py` จากราก Repo (self-contained 100% ไม่ต้องพึ่งโฟลเดอร์ภายนอก) เพื่ออัปเดต `references/style.jpg`, `references/example.json`, `references/examples/*` และ `references/examples/manifest.json` จากนั้นรัน `py scripts/check_docs.py` (ซึ่งจะบล็อกทันทีหากตัวอย่างเก่ากว่าโค้ดปัจจุบัน)

## มาตรฐาน V16.1 (Painterly Storybook Chibi + Articulated Limbs)
- **สไตล์มาตรฐาน (`visualStyle: "storybook"`):** ตัวละครจิบิ/นิทานที่มี**แขนขาข้อต่อเต็มรูป** (แขนเสื้อมีปริมาตร ขอบแขนเสื้อ ข้อศอกงอตาม `state.pose` มือกลมจับพร็อพได้ และขา/รองเท้าบูตยืนมั่นคงบนพื้น `y = 0`) เส้นขอบเข้มสม่ำเสมอ แสงเงาเป็นชั้น แสดงอารมณ์ชัด ใช้หมวด `rig` สะอาด 3 แบบ: `human`, `animal`, `bot`
- **วาดใหม่ทั้งตัว (`characters/<id>.js`):** งานใหม่ทุกเรื่องเริ่ม `cast.json` ว่าง เขียน `characters/<id>.js` แยก 4 ชั้น (`body`, `head`, `face`, `details` + `grip`) ตรวจ `proof/design/renderers.json` เก็บ `scripts/gallery/` ไว้เฉพาะสร้างตัวอย่าง ห้ามคัดลอกไปใส่โปรเจกต์ใหม่
- **ท่าทางและจุดสัมผัส (`references/motion.md` + `references/action-direction.md`):** เมื่อมีการกระทำ ให้เขียน `story.actions` และวาดข้อต่อจาก `state.pose` ตรวจ `proof/action-report.json` และภาพแยกใน `proof/actions/` คู่กับ `draft`
- **มาตรฐานสร้างและแก้ตัวละคร (`references/character-standard.md`):** ทุกครั้งที่วาดหรือแก้ รัน `py studio.py design` ตรวจทุกตัวหลายมุมเทียบ [มาตรฐานภาพ V14](references/style.jpg) และบอร์ดก่อนแก้ บันทึก `views` และ `accessories` ใน `design-review.json`
- **กำกับภาพตามบท (`references/cinematography.md`):** วางแกนกับทิศคนก่อนวาด ตรวจ `proof/camera-report.json` และ `proof/camera-contact-sheet.jpg` ทุกหน้าหลัง `preview` แล้วเปิด `draft` เทียบการกระทำกับบท

ไฟล์นี้ใช้กับการพัฒนาสกิลทั้ง Repo ส่วน [assets/studio/AGENTS.md](assets/studio/AGENTS.md) จะถูกคัดลอกไปควบคุมงานผลิตหนังในแต่ละโปรเจกต์ รักษาหน้าที่สองไฟล์นี้ให้ชัดเจน

## ข้อกำหนดทุกครั้งที่แก้งาน

1. อ่านคำขอผู้ใช้ ตรวจ `git status -sb` และอ่าน [README](README.md) กับ [SKILL.md](SKILL.md) ก่อนเปลี่ยนพฤติกรรม
2. **อัปเดตเอกสารและสร้างไฟล์ตัวอย่างใหม่ทั้งหมดในชุดการเปลี่ยนแปลงเดียวกับโค้ดทุกครั้ง** ห้ามปล่อยคำสั่งเก่า ป้ายรุ่นเก่า หรือตัวอย่างที่ค้างจากรุ่นก่อน
3. แก้ที่ต้นฉบับใน Repo ก่อนซิงก์ไปยังสำเนาที่ติดตั้ง (Codex & Global) ห้ามแก้ไฟล์ผลลัพธ์แทนตัวสร้าง ห้ามลดเกณฑ์หรือกรอกผลตรวจแทนการเปิดภาพและฟังเสียง
4. ตรวจคำสั่งตามที่พิมพ์ในคู่มือจากโฟลเดอร์ที่ระบุ เปิดดูภาพตัวอย่างที่สร้างใหม่ด้วยตาจริงเสมอ

## เอกสารที่ต้องตรวจตามขอบเขตการแก้

| เมื่อเปลี่ยน | ตรวจและแก้ให้ตรงกัน |
|---|---|
| ความสามารถ รุ่น การติดตั้ง หรือขั้นตอนที่ผู้ใช้เห็น | README.md, SKILL.md, agents/openai.yaml และคู่มือที่อ้างถึง รวมป้ายรุ่น ลิงก์ และคำสั่งเริ่มต้น |
| การสร้างงาน คำสั่ง โครงสร้างไฟล์ และข้อมูลใน story | scripts/new.py, assets/studio/AGENTS.md, assets/studio/TASK.md, references/project.md และ JSON ตัวอย่างที่เกี่ยวข้อง |
| การวาด ฉาก คน พร็อพ หรือกล้อง | references/scene-design.md, craft.md, direction.md, characters.md และรัน `scripts/render_examples.py` สร้างภาพตัวอย่างใหม่ทั้งหมด |
| บท คิว เวลา เสียง ซับ หรือการตัด | references/storytelling.md, dialogue.md, editing.md และสร้างตัวอย่างใหม่ |
| การตรวจงาน การส่งออก หรือเกณฑ์รับงาน | references/quality.md, inspection.md, qa.md, project.md และชุดทดสอบทั้งหมด |

## ก่อนส่งงานทุกครั้ง

1. รัน `py -X utf8 scripts/render_examples.py` จากราก Repo เพื่อสร้างไฟล์ตัวอย่างใหม่ทั้งหมดและอัปเดต `references/examples/manifest.json` แล้วเปิดดูภาพที่สร้างใหม่ด้วยตาจริง
2. รัน `py scripts/check_docs.py` (ตรวจลิงก์ ป้ายรุ่น `V16.1` กฎห้ามของเก่า และความสดใหม่ของ `manifest.json`)
3. รันชุดทดสอบทั้งหมด: `node scripts/test_motion.js`, `py scripts/test_motion_render.py`, `py scripts/test_camera.py`, `py scripts/test_direction.py`, `py scripts/test_production.py`, `py scripts/test_cast.py`, `py scripts/test_openings.py`, `py scripts/test_original_art.py`
4. เปรียบเทียบ diff ก่อน commit ห้ามรวม cache, โมเดล, คีย์, ไฟล์ส่วนตัว หรือไฟล์วิดีโอระหว่างทำงานเข้า Repo
5. เมื่อเผยแพร่ ให้ตรวจ commit บน remote หลัง push และซิงก์ **Repo / Codex / Global** ให้ตรงกัน 100% (ตรวจ SHA-256 ครบทุกไฟล์)
