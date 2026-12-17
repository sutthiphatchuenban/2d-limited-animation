# 2D Limited Animation · 5

**วางเสียงก่อนตัดภาพ** อ่าน [บทสนทนาและเสียงบรรยายข้ามคัต](guide/dialogue.md) ใช้ story.dialogue ในงานใหม่ทั้งเรื่อง บันทึกประโยคต่อเนื่องเป็นเทคเดียว กำหนดจังหวะตอบจากท้ายเสียงจริง ตัดภาพไปผู้ฟังได้ระหว่างพูด ฟังข้ามรอยตัดทั้งสองฝั่งก่อนอนุมัติ ใช้คิวเสียงใน dialogue.json ร่วมกับ Thai.srt และเก็บ captions.js ในชุดงาน


**รับช่วงต่อและอัปเดต `TASK.md` เสมอ** เปิด `TASK.md` เป็นอันดับแรกเมื่อเริ่มหรือกลับมาทำต่อหลัง AI เดิม error/หยุดทำงาน ทำต่อจากช่อง `[ ]` ถัดไปโดยไม่เขียนทับงานที่ผ่านแล้ว อัปเดต `สถานะล่าสุด`, ติ๊ก `[x]` เมื่อผ่านแต่ละขั้น และจด error จริง + ไฟล์ที่แก้ค้าง + `ก้าวถัดไปทันที` ทุกครั้งที่ติดปัญหา (ไม่อยู่ใน `digest` ของ `studio.py` จึงไม่ทำให้ `proof` หมดอายุ)

เรียงงานทีละขั้นในโฟลเดอร์นี้ ถ้าขั้นไหนไม่ผ่านให้แก้สาเหตุและตรวจซ้ำ ห้ามแก้ brief หรือเครื่องมือตรวจเพื่อให้ผ่าน ห้ามรันงานเขียนไฟล์พร้อมกัน

1. เปิด brief.json และ [สเปก](guide/project.md) [แนวเรื่อง](guide/genres.md) [ภาพ](guide/direction.md) [ตัวละคร](guide/characters.md) [ยาย](guide/vent.md) [ตรวจภาพ](guide/inspection.md) [QA](guide/qa.md) ดู guide/style.jpg, guide/vent/shot-6.jpg, guide/vent/move-7.jpg, guide/vent/shot-21.jpg และภาพผู้ใช้จริง เทียบ guide/station/draft.jpg กับ revised.jpg เพื่อเข้าใจการแก้ภาพ
2. เขียนเหตุและผล ชื่อสถานที่ เวลา บท เสียง ผู้พูด และ inspect ลง story.json สร้างฉากและตัวแสดงใน custom.js หรือไฟล์ของงาน ใช้ภาพตัวอย่างเพื่อเทียบเท่านั้น ใส่โมดูลและสื่อเพิ่มเติมใน story.assets
3. หลังติดตั้งตามคู่มือ รัน python studio.py doctor แล้ว python studio.py check จากนั้น python studio.py preview บน Windows ใช้ py ได้ ห้ามทำวิดีโอเต็มเพื่อตรวจร่าง พรีวิว 480×270 หรือ 270×480 ใช้ node art.js still SHOT FRAME เฉพาะภาพเล็กที่ยังตัดสินไม่ได้
4. อ่าน proof/report.json เปิดทุก sheet และ event ทุก PNG ที่ระบุใน review.json และฟัง mix.wav ช่องขวาของ sheet เป็นภาพเทียบ Vent ตรวจ speechPeakFrames ของคนพูด จุดสัมผัส รอยตัด เงา การถือของ และซับตาม guide/inspection.md
5. กรอก samples[].observation ตามภาพจริงทีละเฟรม แล้วกรอก visual, anatomy, motion, continuity, typography, sound, comparison และ resolution เมื่อมีคำเตือน ตั้ง checked เมื่อผ่านจริงเท่านั้น หากแก้ต้นฉบับให้ทำพรีวิวซ้ำและตรวจใหม่ ถ้าเครื่องมือเปิดดูหรือฟังไม่ได้ให้แจ้งข้อจำกัด
6. รัน python studio.py preflight แล้ว python studio.py render ครั้งเดียว กรณีมีเฟรมถูกเตือนให้ตรวจ pending.mp4 กรอก flags.json หากตั้งใจและยืนยันแล้วจึงรัน python studio.py publish หากเป็นบั๊กให้เก็บร่างแยกชื่อและแก้ต้นทาง ห้ามบีบอัดจากไฟล์สำเร็จซ้ำ
7. ตรวจ delivery.json และเปิด final.mp4 ก่อนส่ง รายงานขนาดจริง ความยาว ความละเอียด การใช้ GPU และสิ่งที่ตรวจไม่ได้ แนบไฟล์แก้ไขได้รวม runtime.py, guide และ proof ห้ามรวมโมเดล cache ข้อมูลส่วนตัว และ node_modules
