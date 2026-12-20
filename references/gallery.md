# แกลเลอรีตัวอย่าง V15.0 (สร้างใหม่ทั้งหมดจากสกิลล่าสุด)

ทุกภาพและไฟล์ JSON ด้านล่างถูกสร้างขึ้นใหม่แบบอัตโนมัติ 100% จากโค้ดสกิล V15.0 ด้วยคำสั่ง `py -X utf8 scripts/render_examples.py` (ตรวจความสดใหม่ผ่าน `references/examples/manifest.json` ใน `scripts/check_docs.py` ทุกครั้งที่อัปเดตสกิล)

| หมวด | ภาพตัวอย่าง | โค้ด/บทอ้างอิง | ใช้ศึกษาอะไร |
|---|---|---|---|
| **มาตรฐานภาพ V15.0** | [style.jpg](style.jpg) | [example.json](example.json) | งานภาพ Painterly Storybook 5 ชั้น, ลายเส้นจิบิ/นิทาน แขนขาข้อต่อเต็มรูป แสงเงา ซับไทย 1 บรรทัด และไตเติลจบสองภาษา |
| **เรื่องสั้นตัวอย่าง 16:9** | [examples/showcase.jpg](examples/showcase.jpg) | [example.json](example.json) | 9 ช็อตครบทั้งซีนกลางคืน โรงงานฟันเฟือง เตาผิง พร็อพ นกฮูก และ OTS |
| **บอร์ดตัวละคร V15.0** | [examples/cast.jpg](examples/cast.jpg) | `scripts/gallery/*/characters/*.js` | ตัวละครต้นฉบับ 9 ตัวครบ 3 หมวด (`human`, `animal`, `bot`) แขนเสื้อ-ข้อมือ-มือกลม-รองเท้าบูต พร้อมหน้า/ผม 6 ชั้น |
| **การแสดงด้วยร่างกาย (Motion)** | [examples/motion.jpg](examples/motion.jpg) · [motion.webp](examples/motion.webp) | [examples/motion-plan.json](examples/motion-plan.json) | เดิน ยก ถือ ส่งของ วาง หลบ และปะทะด้วย `story.actions` + `state.pose` |
| **มุมกล้องและองค์ประกอบ** | [examples/coverage.jpg](examples/coverage.jpg) | [examples/coverage.json](examples/coverage.json) | การสลับมุม `eye`, `ots`, `side`, `high`, `rear` โดยไม่ข้ามแกนและไม่ซ้ำเฟรม |
| **งานแนวตั้ง 9:16** | [examples/portrait.jpg](examples/portrait.jpg) | [examples/portrait.json](examples/portrait.json) | การจัดเฟรมแนวตั้ง 540×960 ตัวละคร `human` + `bot` และซับแนวตั้ง |
| **ไตเติลจบสองภาษา** | [examples/titles.jpg](examples/titles.jpg) | [endcard.md](endcard.md) | แสงและอารมณ์ครบทั้ง 5 `endStyle` (`thriller`, `drama`, `scifi`, `adventure`, `quiet`) |

> **ข้อห้าม:** ภาพและตัวอย่างทั้งหมดมีไว้ศึกษาวิธีลงเส้น สัดส่วน แขนขา แสงเงา และโครงสร้างเท่านั้น ห้ามคัดลอกตัวละครหรือฉากตัวอย่างไปใส่ในงานใหม่
