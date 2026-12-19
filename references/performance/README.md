# คำสั่งสุดท้าย · ต้นแบบ V9.0

ตัวอย่างประมาณ 31 วินาที ดัดแปลงเหตุการณ์ช่วงช่วยนักบินจากปราการอ่าวไทย เพื่อสาธิตตัวละครตามทรง Vent ในชุดปฏิบัติงาน การกำกับแปดคิวเสียง และเพลง suspense → hope → action ภาพตัวอย่างยังเป็นงานรอตรวจการแสดงด้วยการฟังจริง

[แปดช็อต](contact.jpg) · [เดชา](decha-design.jpg) · [ต้น](ton-design.jpg) · [ปราบ](prab-design.jpg) · [ฟ้า](fah-design.jpg)

![ฟ้าในชุดปฏิบัติงานและสี่อารมณ์ เทียบภาพอ้างอิง](fah-design.jpg)

ใช้ [story.json](story.json), [cast.json](cast.json) และ [custom.js](custom.js) ฉากวาดด้วยโค้ดในตัวอย่างโดยตรง ไม่ต้องใช้โปรเจกต์เดิม อ่าน [สัญญาข้อมูลและข้อจำกัดของเสียง](../style-performance-music.md) ก่อนทดสอบ

จากรากสกิล รันใน PowerShell ทีละคำสั่งและหยุดแก้เมื่อพบข้อผิดพลาด

```powershell
$skill = (Get-Location).Path
$project = Join-Path (Split-Path $skill -Parent) 'performance-demo'
py scripts/new.py --study $project "คำสั่งสุดท้าย" 30.916667s --opening-set command_bunker
Set-Location -LiteralPath $project
Copy-Item guide/performance/story.json story.json
Copy-Item guide/performance/cast.json cast.json
Copy-Item guide/performance/custom.js custom.js
npm.cmd ci
py studio.py doctor
py studio.py voice-requests
py studio.py audio
py studio.py check
py studio.py design
```

เปิด proof/design แล้วกรอก design-review.json ตามที่เห็น ก่อนทำภาพครบ เปิด voice.wav ฟังแปดคิว หากรุ่นของโมเดลให้ความยาวต่างจากตัวอย่าง ให้ปรับคัตตามเสียงจริงและรักษาความยาวที่กำหนด ห้ามเฉลี่ยเวลาว่างลง gap

```powershell
py studio.py preview
py studio.py draft
```

ตรวจเฟรมและเสียงจริง กรอก review.json และ performance-review.json โดยไม่ใช้โปรแกรมเติมข้อสังเกตจากบท ดู [quality.md](../quality.md) สำหรับการส่งออก ต้นแบบนี้ใช้ MakHam คำกำกับเป็นสิ่งที่ต้องตรวจจากการฟัง ความเร็วและ pitch ไม่รับรองอารมณ์แทนคนฟัง
