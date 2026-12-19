# ตัวอย่างงานเต็ม 5 นาที (V9.0): โรงเรียนเวทสยาม

![12 ซีนไฮไลต์ โรงเรียนเวทสยาม](contact.jpg)

ตัวอย่างต้นฉบับเต็ม **5 นาที (`18,000` เฟรม @ 60 fps, 16:9)** แนวแฟนตาซี-คอมเมดี้-อบอุ่น *"ถ้าประเทศไทยกลายเป็นโลกเวทมนตร์แบบ Harry Potter"* — **เก็บเฉพาะไฟล์โค้ดและข้อมูลขนาดเล็ก (ไม่มี MP4/WAV/cache)** สามารถสั่งสร้างและเรนเดอร์เป็น 1080p60 เต็มเรื่องได้ทันที

## สิ่งที่ตัวอย่างนี้สาธิต (ตัวอย่างสำหรับ V9.0)
- **โครงเรื่อง 5 องก์ (Pixar Story Spine + Kishotenketsu):**
  1. *กรุงเทพฯ เวทมนตร์ & ซองใบตองทอง* (รถไฟฟ้า BTS ลอยเหนือรางแสงดาว, วัดอรุณ, เจ้าส้มคาบซองใบตองผนึกครั่งทอง)
  2. *ชานชาลา ๙ ๓/๔ & เรือหางยาวเหาะ* (พุ่งผ่านเสาปูนโบราณสู่หมู่เรือนไทยลอยฟ้ากลางหมอก)
  3. *พิธีมาลัยคัดสรร & ชีวิตนักเรียนเวทไทย* (เรือนพญานาค, ก๋วยเตี๋ยวเรือลอยจาน + ชาเย็นเรืองแสง, หม้อดินเผาต้มยำระเบิดควันม่วง, ขี่ไม้กวาดทางมะพร้าว)
  4. *พายุฝนมนตรา & บททดสอบโคมคุ้มกัน* (Cross-cutting โถงใหญ่ ↔ หอคอย, Flashback `voicePreset: "memory"`, The Breath, คาถา *"อัคคีประทีป!"*)
  5. *รุ่งเช้าแห่งโลกเวทมนตร์ & ต้มยำเรือเหาะของยาย* + หน้า Title 2 บรรทัด (`โรงเรียนเวท` / `สยาม`)
- **Multi-Shot Coverage ("1 เสียง ≠ 1 ฉาก"):** บทพากย์ **51 บรรทัด** ถูกตัดเป็น **93 ช็อต** (เฉลี่ย `3.2 วิ/ช็อต`) โดยใช้ inline `[marker]` (`@skytrain`, `@boat`, `@seal`, `@pillar`, `@reveal`, `@feast`, `@boom`, `@fly`, `@thunder`, `@clear` ฯลฯ) และ `%` anchor ครบทั้ง J-cut, L-cut, Insert, Cutaway, Reaction, Action, Match, Cross-cut, Smash, Montage, Hold และ Silent
- **7 ฉากเวทมนตร์ไทยต้นฉบับใน [magic.js](magic.js):** `bangkok_magic`, `platform93`, `sky_boat`, `siam_academy`, `great_hall`, `potion_lab`, `storm_tower` + props เฉพาะเรื่อง (`floorGlow`, `contactShadow`, `parallax`, `rgba` glow, `cueProgressOf`)
- **ระบบเสียง V9.0:** แยกเสียง 6 ตัวละครด้วย `pitch` + `voicePreset` (`voiceover`, `room`, `memory`, `distant`), Auto-Ducking ดนตรี, SFX ครบชุด (`bell`, `thunder`, `wind`, `whoosh`, `pop`, `clock`, `door`, `creak`, `heart`, `rustle` ฯลฯ) และ Thai G2P Auto-Guard
- **Transitions & Moods:** `fadeIn`, `fadeOut`, `dissolve`, `flash` และ `actor.mood` (`calm`, `happy`, `curious`, `sad`, `angry`, `shock`) — ตรวจคำเตือนจาก Editing Linter เมื่อแก้บท

## ไฟล์ในโฟลเดอร์นี้
- [story.json](story.json) — บทและไทม์ไลน์ 93 ช็อต (5 นาทีเต็ม)
- [magic.js](magic.js) — โค้ดวาดฉากเวทมนตร์ทั้ง 7 ฉากและ props
- [cast.json](cast.json) — นักแสดง (`mai`, `krit`, `chai`, `som`, `rin`, `pip`)
- [xsheet.md](xsheet.md) — ตาราง X-Sheet จริง + markers + G2P Audit + Shot-to-Dialogue Map
- [Thai.srt](Thai.srt) — ซับไตเติลไทยครบ 5 นาที
- [contact.jpg](contact.jpg) — ภาพรวม 12 ซีนไฮไลต์ทั้ง 5 องก์

## วิธีรันสร้างวิดีโอเต็มจากตัวอย่างนี้ (PowerShell)

```powershell
py scripts/new.py --study siam-magic "โรงเรียนเวทสยาม" 5
Set-Location siam-magic
Copy-Item guide/siam-magic/story.json story.json
Copy-Item guide/siam-magic/cast.json cast.json
Copy-Item guide/siam-magic/magic.js magic.js
Copy-Item guide/siam-magic/custom.js custom.js
npm.cmd ci
py studio.py doctor
py studio.py audio
py studio.py check
py studio.py animatic
py studio.py design
py studio.py preview
py studio.py draft
```

เปิด `proof/review-cut.mp4` ตรวจการเคลื่อนไหวและเสียงตาม [คู่มือ](../craft.md) กรอก review.json จากภาพจริงก่อนตรวจจากรากสกิลด้วย `py scripts/audit.py siam-magic preflight` กลับไปที่โปรเจกต์เพื่อรัน `py studio.py render` และตรวจเฟรมที่ถูกเตือนตาม [ขั้นตอนส่งงาน](../quality.md) เมื่อได้ไฟล์ส่งมอบให้รัน `py scripts/audit.py siam-magic verify` จากรากสกิล

## จุดตรวจในตัวอย่าง

ตรวจ [จังหวะและกรอบภาพ](../pacing-camera.md) ใน proof/direction.json โดยเฉพาะช็อต 35 และ 68 ที่ปรับกล้องให้เห็นตัวละครครบ ช็อต 59 ตรวจปีกหมวกขณะซูม และช็อต 15 ให้หีบเป็นจุดสนใจ

- 9 → 10 → 11 → 12 ซองจากปากแมวไปอยู่ที่มือปั้นในช็อตถัดไป เทียบสัดส่วนตราและมุมพับกับภาพขยาย
- 24 ฝั่งยายอิงศูนย์กลางหัว ฝั่งปั้นอิงเท้า ตรวจข้อมือร่วมตลอดการวิ่ง
- 26 ตัวละครอยู่หลังกราบเรือ 30 ตรวจหน้าจั่ว บันไดและแสงหน้าต่าง 45 ตรวจฐานแก้ว 50 ตรวจขอบหม้อกับมือ
- 59 และ 80 เทียบแกนไม้ที่กำกับปลายแสง 76 เทียบแว่นและแสงบนผมยายกับภาพคู่
- กระดิ่งสองครั้งใช้กับพิธีและโคมสว่าง เสียง rail, ceramic, simmer แยกแหล่งเสียงรถไฟ ถ้วย และหม้อ
