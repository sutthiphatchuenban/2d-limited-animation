# 2D Limited Animation · V16.1

**V16.1** อ่าน [หัว คอ ไหล่](guide/anatomy.md) ใช้ `kit.neck` ใน body ก่อนวาดเสื้อ ตรวจ `proof/design/joins/<id>.png` หลัง design และบันทึก `neck` รายคนใน design-review.json ก่อนส่ง


อ่าน [มาตรฐานภาพและแสง](guide/visual-bible.md) ก่อนวาด ใช้ lighting รายช็อตและ kit.material ตามแหล่งแสงในเรื่อง

**V16.1 สไตล์มาตรฐาน (`visualStyle: "storybook"` Painterly Chibi):** วาดตัวละครจิบิ/นิทานที่มี**แขนขาข้อต่อเต็มรูป** (แขนเสื้อมีปริมาตร ขอบแขนเสื้อ ข้อศอกงอตาม `state.pose` มือกลมจับพร็อพได้ และขา/รองเท้าบูตยืนมั่นคงที่พื้น `y = 0`) พร้อมงานภาพละเอียดระดับหนังสือนิทาน (ฉาก 5 ชั้น, ใบหน้า/ผม 6 ชั้น, ผิวสัมผัสผ่าน `kit.*` ตาม `guide/craft.md` และ `guide/characters.md`) และระบบโทนภาพแยกเวลา `shot.grade` (`flashback`, `dream`, `tense`, `noir`) ใช้ `rig` 3 หมวด (`human`, `animal`, `bot`)

**[ท่าทางและจุดสัมผัส](guide/motion.md):** เมื่อมีการกระทำ ให้เขียน `story.actions` และวาดข้อต่อจาก `state.pose` ตรวจ `proof/action-report.json` และภาพแยกใน `proof/actions/` คู่กับ `draft` ก่อนส่ง

**[กำกับการกระทำ](guide/action-direction.md):** แยกคำกริยาในบทเป็นท่าเตรียม ลงมือ และผล วาดข้อต่อกับจุดจับตามเวลา ตรวจ `draft` ปิดเสียงและซับ แล้วบันทึก `motion`, `contact` และ `continuity` จากภาพจริง

**[วาดใหม่ทั้งตัว](guide/original-art.md):** งานใหม่ต้องเริ่ม `cast.json` ว่าง เขียน `characters/<id>.js` รายตัวครบ 4 ชั้น (`body`, `head`, `face`, `details` + `grip`) ตรวจ `proof/design/renderers.json` ตัวอย่างใน `guide/` มีไว้ศึกษาวิธีลงเส้น แสงเงา และรายละเอียดเท่านั้น ห้ามคัดลอกหน้าตาหรือชุดไปใช้ตรงๆ

**[มาตรฐานสร้างและแก้ตัวละคร](guide/character-standard.md):** ทุกครั้งที่วาดหรือแก้ รัน `py studio.py design` ตรวจทุกตัวหลายมุมเทียบ [style.jpg](guide/style.jpg) และบอร์ดก่อนแก้ บันทึก `views` และ `accessories` ใน `design-review.json` ก่อนส่งงาน

**[กำกับภาพตามบท](guide/cinematography.md):** วางแกนกับทิศคนก่อนวาด ตรวจ `proof/camera-report.json` และ `proof/camera-contact-sheet.jpg` ทุกหน้าหลัง `preview` แล้วเปิด `draft` เทียบการกระทำกับบท ห้ามเปลี่ยนแค่ชื่อมุมหรือซูมเพื่อหลบตัวตรวจ

**ล็อกคน การแสดง และดนตรี:** อ่าน [ข้อกำหนดตัวละครและเสียง](guide/style-performance-music.md) ลงทะเบียนคนจริงใน `cast.json` ทำ `py studio.py design` และตรวจ `design-review.json` ก่อนวาดครบเรื่อง เขียน `acting` แยกรายคิวและ `score` ตามช่วงเรื่อง ตรวจแทร็กแยกและ `performance-review.json` หลัง `preview`

**ตรวจจังหวะและกล้องก่อนลงรายละเอียด:** อ่าน [การกำกับบทและกล้อง](guide/pacing-camera.md) ทุกครั้ง ห้ามยืดบทด้วยการเฉลี่ย `gap` หลัง `audio` ฟังเสียงจริงและอ่าน `proof/pacing.json` หลัง `check` เปิด `proof/direction.json` แก้ `BLOCK` ที่ต้นทาง ตรวจภาพจริงของ `REVIEW` ทุกจุดและกรอก `direction[].finding` แยกข้อ

**ห้ามลัดขั้นตรวจคุณภาพ:** อ่าน [ข้อห้ามและการตรวจหลักฐาน](guide/quality.md) ก่อนเริ่มและก่อนส่งทุกครั้ง ห้ามแก้ตัวตรวจ ลบคำเตือน คัดลอกรีวิว หรือเปลี่ยนชื่อไฟล์ร่างเป็นงานส่ง หลัง `studio.py preview` ต้องรัน `studio.py draft` แล้วเปิดดูและฟังจริง ใช้ `py scripts/audit.py PROJECT preflight` จากรากสกิลก่อน `render` และ `py scripts/audit.py PROJECT verify` หลังได้ `delivery/final.mp4`

**เริ่มจากเหตุการณ์ในเรื่อง:** อ่าน [ออกแบบภาพตามบท](guide/scene-design.md) และ [มาตรฐานงานภาพและวัสดุ](guide/craft.md) เขียน `plan.opening` ตามโจทย์และให้ `shots[0].set` ตรงกัน วาดฉากใหม่ใน `custom.js` ตรวจทุกช็อตโดยปิดเสียงและซับแล้วบันทึก `scene`, `contact`, `materials` ใน `review.json`

**เล่าเรื่องสนุก · ห้ามแช่ฉากเดียว · วางเสียงก่อนตัดภาพ:** อ่าน [การเขียนบท](guide/storytelling.md), [การตัดต่อ](guide/editing.md) และ [บทสนทนาและ X-Sheet](guide/dialogue.md) วาง **Scene & Time-Jump Map** ก่อนเขียนบทพูด ห้ามให้ตัวละครยืนคุยในห้องเดียวติดกันเกิน 20–25 วิ (ใช้ `grade: "flashback"`/`"dream"`, `crosscut`, `montage` หรือย้ายสถานที่) ใช้ `story.dialogue` + `[marker]` + `pitch`/`voicePreset` ล็อกเสียงและตรวจ G2P ก่อนตัดภาพ จากนั้นแตกประโยคยาวเป็นหลายช็อตด้วย `@marker`/`%` anchor และเปิดดู `animatic.mp4` จริงก่อนวาด

**รับช่วงต่อและอัปเดต `TASK.md` เสมอ:** เปิด `TASK.md` เป็นอันดับแรกเมื่อเริ่มหรือกลับมาทำต่อ ทำต่อจากช่อง `[ ]` ถัดไปโดยไม่เขียนทับงานที่ผ่านแล้ว (`TASK.md` ไม่อยู่ใน `digest` ของ `studio.py`)

## ลำดับการทำงานทีละขั้น
1. เปิด `brief.json` และ [การเขียนบท](guide/storytelling.md) [การตัดต่อ](guide/editing.md) [เสียง](guide/dialogue.md) [สเปก](guide/project.md) [แนวเรื่อง](guide/genres.md) [ภาพ](guide/direction.md) [ตัวละคร](guide/characters.md) [ตรวจภาพ](guide/inspection.md) [QA](guide/qa.md) ดู `guide/style.jpg` และ `guide/gallery.md`
2. **เฟส 1 (Story & Voice Lock):** เขียน `plan`, `locations`, `dialogue` ลง `story.json` → `py studio.py doctor` → `py studio.py audio` → ฟัง `voice.wav` และตรวจ `xsheet.md` + ตาราง G2P *(ข้ามได้ถ้าเป็น `--no-speech`)*
3. **เฟส 2 (ตัวละคร & Picture Lock):** ลงทะเบียน `cast.json` วาดตัวละครใน `characters/<id>.js` → `py studio.py design` (ตรวจ `proof/design/*.png` + `design-review.json`) → เขียน `story.shots`, `story.actions` → `py studio.py check` → `py studio.py animatic` → แก้ตาม `Edit tips` และเปิดดู/ฟัง `animatic.mp4` จริง
4. **เฟส 3 (วาดฉาก & พรีวิว):** วาดฉากใน `custom.js` → `py studio.py preview` → `py studio.py draft` เปิดดูและฟัง `proof/review-cut.mp4` ทั้งเรื่อง
5. อ่าน `proof/report.json` เปิดทุก sheet และ event กรอก `samples[].observation` และทุกช่องใน `review.json` ตามภาพจริง ตั้ง `checked: true` เมื่อผ่านจริงเท่านั้น
6. จากรากสกิลรัน `py scripts/audit.py PROJECT preflight` → กลับมารัน `py studio.py render` ในโปรเจกต์ → หากมี `flags.json` ตรวจ `pending.mp4` ก่อน `py studio.py publish`
7. จากรากสกิลรัน `py scripts/audit.py PROJECT verify` ตรวจ `delivery/delivery.json` และเปิดดู/ฟัง `delivery/final.mp4` จริงก่อนส่ง

- [ไตเติลท้ายเรื่องสองภาษา](guide/endcard.md) เลือก `endStyle` ตามบทสรุป ตรวจชื่อไทยและอังกฤษ จังหวะแสงและเสียงหลังบทสุดท้ายใน `draft` จริง
