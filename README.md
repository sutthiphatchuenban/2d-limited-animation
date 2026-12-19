<div align="center">

# 2D Limited Animation

[แกลเลอรีตัวอย่าง V13](references/gallery.md) · [ดูการยก ส่ง วาง และซ้อมมวย 18 วินาที](references/examples/motion.webp)

![ท่าทางและจุดสัมผัส](references/examples/motion.jpg)

**V13.0 [ท่าทางและจุดสัมผัส](references/motion.md)** เมื่อมีการกระทำ ให้เขียน story.actions และวาดจาก state.pose ตรวจ proof/action-report.json และภาพแยกใน proof/actions คู่กับ draft ก่อนส่ง

[กำกับการกระทำ](references/action-direction.md) แยกคำกริยาในบทเป็นท่าเตรียม ลงมือ และผล วาดข้อต่อกับจุดจับตามเวลา ตรวจ draft ปิดเสียงและซับ แล้วบันทึก motion, contact และ continuity จากภาพจริง

**V12.0 [วาดใหม่ทั้งตัว](references/original-art.md)** งานใหม่ต้องเขียน `characters/<id>.js` รายตัว ตรวจ proof/design/renderers.json ตัวอย่างมีไว้ศึกษาวิธีลงเส้น แสงเงา และรายละเอียดเท่านั้น ห้ามยกแบบมาใช้ เปลี่ยนสี หรือใช้ --study ส่งงาน


**V11.0 [มาตรฐานสร้างและแก้ตัวละคร](references/character-standard.md)** ทุกครั้งที่วาดหรือแก้ รัน py studio.py design ตรวจทุกตัวหลายมุม เทียบ Vent และบอร์ดก่อนแก้ บันทึก views และ accessories ใน design-review.json ก่อนส่งงาน

**มุมข้างแบบ Vent** หันลำตัวตามคู่สนทนา รักษาหน้าเฉียง แก้มมนและตำแหน่งตาทั้งสองข้าง ห้ามวาดหน้าตัดตาเดียวหรือจมูกแหลมยื่น ใช้ side เมื่อต้องจัดลำตัวด้านข้างเท่านั้น ตรวจหูทั้งซ้ายและขวาในภาพใกล้ เปิดเส้นขอบหูเข้าหาแก้ม ยึดต่างหูที่ติ่งหู ตรวจผมและหูฟังไม่ซ้อนผิดชั้น

**V10.0 [กำกับภาพตามบท](references/cinematography.md)** วางแกนกับทิศคนก่อนวาด ตรวจ proof/camera-report.json และ proof/camera-contact-sheet.jpg ทุกหน้าหลัง preview แล้วเปิด draft เทียบการกระทำกับบท ห้ามเปลี่ยนแค่ชื่อมุมหรือซูมเพื่อหลบตัวตรวจ

**จากพล็อตสั้น ๆ สู่การ์ตูนเล่าเรื่องด้วยโค้ด พร้อมเสียงไทยและภาพตรวจรายช็อต**

![Version](https://img.shields.io/badge/Version-13.0-805b9e?style=flat-square)
![Video](https://img.shields.io/badge/1080p-60_fps-235d65?style=flat-square)
![Format](https://img.shields.io/badge/16%3A9-9%3A16-b87443?style=flat-square)
![Voice](https://img.shields.io/badge/Thai_voice-MakHamTTS-423959?style=flat-square)

สร้างโดย **ช่อง Title Sutthiphat** และ **Page NISIO**

[เริ่มใช้งาน](#quickstart) · [ตัวอย่าง](#gallery) · [ทดลองผ่าน CLI](#cli) · [ตรวจและส่งงาน](#delivery) · [พัฒนาสกิล](#maintain)

</div>

**งานใหม่ต้องสร้างตัวละครใหม่จากบท** ศึกษาเทคนิคจาก [โค้ดฝึกวาด](references/examples/draw_cast.py) ได้ ใช้วิธีสร้างเส้นและประกอบรูปทรงร่วมกัน แต่ห้ามคัดลอกหน้าตา ชุด หรือค่าตัวอย่างไปใช้ตรง ๆ เริ่ม cast.json ว่าง ใช้ Vent เทียบลายเส้นและสัดส่วน ห้ามยกตัวอย่างมาเปลี่ยนชื่อ สี หรือสุ่มค่ารูปทรง อ่าน [วิธีออกแบบตัวละคร](references/characters.md) ก่อนเขียน cast และตรวจบอร์ด design เทียบตัวอย่าง โหมด --study ใช้ซ้อมตัวอย่างเดิมเท่านั้น

[![สิบสองภาพจากโรงเรียนเวทสยาม ตั้งแต่ซองใบตองถึงหอคอย](references/siam-magic/contact.jpg)](references/siam-magic/README.md)

[โรงเรียนเวทสยาม](references/siam-magic/README.md) · ตัวอย่าง 5 นาที 93 ช็อต มีบท ลำดับภาพ ตัววาด และวิธีสร้างหนังใหม่จากต้นฉบับขนาดเล็ก

สกิลนี้ใช้กับ Codex หรือเอเจนต์ที่อ่าน Markdown และรัน Python กับ Node.js ได้ ระบุเรื่อง ความยาว และข้อกำหนดที่ต้องรักษา เอเจนต์จะวางบท จัดเสียง ตัดภาพ วาดด้วย Canvas และตรวจงานก่อนส่ง MP4

**V9.0 ล็อกคน การแสดง และดนตรี** อ่าน [ข้อกำหนดตัวละครและเสียง](references/style-performance-music.md) ลงทะเบียนคนจริงใน cast.json ค่าเริ่มต้นใช้ตัววาด Vent โดยตรง ทำ `py studio.py design` และตรวจ design-review.json ก่อนวาดครบเรื่อง เขียน acting แยกรายคิวและ score ตามช่วงเรื่อง ตรวจแทร็กแยกและ performance-review.json หลัง preview ห้ามยืนยันอารมณ์เสียงจาก metadata หรือติ๊กผ่านจากแม่แบบ ดู [ต้นแบบคำสั่งสุดท้าย](references/performance/README.md)

## สิ่งที่เปลี่ยนใน V9.0

**ตรวจจังหวะก่อนวาดครบเรื่อง** อ่าน [จังหวะบทและกล้อง](references/pacing-camera.md) แล้วเปิด `proof/direction.json` หลัง check รุ่นนี้ตรวจเสียงพูดแยกจากดนตรี ความสัมพันธ์ระหว่างช่วงรอกับคัต กรอบศีรษะหลังซูมทุกเฟรม ภาพซ้ำและความต่อเนื่อง หากพบ BLOCK ให้แก้ที่ต้นทาง ส่วน REVIEW ต้องบันทึกผลรายข้อใน `direction[].finding`

ตรวจงานเก่าแบบอ่านอย่างเดียวด้วย `py scripts/diagnose.py PROJECT` จากรากสกิล ใช้ข้อมูลเวลาที่บันทึกไว้ในโปรเจกต์ รหัสออก 1 หมายถึงพบข้อบล็อก ดูวิธีแปลผลในคู่มือก่อนย้ายรุ่น

| ด้าน | สิ่งที่ผู้ใช้จะเห็น |
|---|---|
| เปิดเรื่องตามบท | กำหนดเหตุการณ์ สถานที่ และจุดสังเกตใน `plan.opening` หากเลือกใช้บ้านหรือบ่อจาก Vent ต้องอธิบายใน `plan.ventSets` |
| นักแสดงและการอนุมัติ | ใช้ทะเบียนคนจริงและภาพ design สี่อารมณ์ เทียบ Vent ก่อนผลิต ห้ามเปลี่ยนสไตล์เอง |
| เสียงและเพลง V9 | คำกำกับแยกรายคิว นำเข้าเทคเสียงพร้อมใบรับ แยก voice/music/ambience/SFX และตรวจเพลงตามช่วงเรื่อง |
| งานวาด | เทียบสัดส่วนคน แสงบนใบหน้า ผิววัสดุ ระยะกล้อง และจุดสัมผัสของมือกับวัตถุ ตรวจภาพจริงทุกช็อต |
| ภาพและเสียง | วางคำพูดก่อนตัดภาพ เลือกเสียงตามเหตุการณ์ ลดเสียงประกอบขณะพูด และดูคลิปตรวจทั้งเรื่องก่อนเรนเดอร์ |
| หลักฐาน | ตรวจไฟล์ที่เปลี่ยน คำรีวิวซ้ำและหลักฐานที่ขาด ใช้ตัวตรวจจากสกิลต้นฉบับก่อนเรนเดอร์และหลังส่งออก |
| ส่งงาน | เก็บภาพและวิดีโอตรวจใน `proof/` แยกไฟล์พร้อมส่งออกมาใน `delivery/` |

<a id="quickstart"></a>

## เริ่มใช้งานใน Codex

ติดตั้งครั้งแรกด้วย PowerShell เมื่อโฟลเดอร์ปลายทางยังไม่มีสกิลนี้

```powershell
git clone https://github.com/sutthiphatchuenban/2d-limited-animation.git "$HOME/.codex/skills/2d-limited-animation"
```

ถ้าติดตั้งผ่าน Git แล้ว ให้ตรวจ `git status -sb` ในโฟลเดอร์สกิลก่อนอัปเดตด้วย `git pull --ff-only` บนสาขา `main` หากเป็นสำเนาไฟล์ ให้ตรวจความต่างและเก็บการแก้ไขเฉพาะเครื่องไว้ก่อนซิงก์จาก Repo ถ้า Global ลิงก์ไป Codex ให้อัปเดตปลายทางครั้งเดียว

เปิดแชตใหม่แล้วลองสั่ง

> $2d-limited-animation ทำการ์ตูนแนวตั้ง 60 วินาที เรื่องเด็กที่อยากบอกลาครูแต่ไม่กล้าพูด เปิดที่มือเด็กกำซองจดหมายข้างโต๊ะครูที่กำลังเก็บของ จบแบบอบอุ่น ใช้เสียงไทยและบรรยากาศห้องเรียน

เตรียม Python 3.11 ขึ้นไป, Node.js 22 ขึ้นไป, npm, FFmpeg และ ffprobe ตาม [คู่มือเตรียมเครื่อง](references/project.md) งานพากย์ไทยต้องติดตั้งโมเดล MakHamTTS และเครื่องมือเสียงเพิ่ม ดู [เสียงและ X-Sheet](references/dialogue.md)

<a id="gallery"></a>

## ตัวอย่างภาพตามเนื้อเรื่อง

| จดหมายถึงครู · 16:9 | ลูกค้าสี่ขา · 16:9 |
|---|---|
| [![เด็กยื่นจดหมายให้ครู](references/examples/classroom.jpg)](references/examples/classroom.json) | [![พ่อค้า ลูกค้า และแมวในตลาด](references/examples/market.jpg)](references/examples/market.json) |

<details>
<summary>เพื่อนใหม่หลังเลิกเรียน · 9:16</summary>

[![เด็กกับหุ่นยนต์ในห้องเรียน](references/examples/bot.jpg)](references/examples/bot.json)

</details>

### เทียบฝีมือจากเรื่องช่องลมของยาย

| ภาพคู่ | จังหวะสัมผัส | ปฏิกิริยา |
|---|---|---|
| ![ปั้นกับยาย](references/vent/shot-6.jpg) | ![มือเคาะประตู](references/vent/shot-7.jpg) | ![ปั้นตกใจ](references/vent/shot-21.jpg) |

ภาพคู่ใช้มือเล็กเพื่อให้เห็นอารมณ์บนใบหน้า เมื่อเสียงเคาะกลายเป็นเบาะแส ให้ตัดเข้าใกล้แล้ววาดนิ้วโป้ง ข้อมือ และขอบแขนเสื้อให้เห็นจังหวะกระทบ ดู [หกจังหวะมือเคาะ](references/vent/move-7.jpg) และ [กรณีศึกษา 36 ช็อต](references/vent.md)

<a id="cli"></a>

## ทดลองผ่าน CLI

ตัวอย่างนี้สร้างหนังสั้น 7.5 วินาทีแบบไม่มีบทพูด เริ่มในโฟลเดอร์สกิล รันทีละคำสั่งและหยุดแก้เมื่อเกิดข้อผิดพลาด ใช้โฟลเดอร์งานใหม่และเก็บตัวแปร PowerShell ไว้จนจบ

```powershell
$skill = (Get-Location).Path
$project = Join-Path (Split-Path $skill -Parent) 'demo-letter'
py scripts/new.py --study $project "จดหมายถึงครู" 7.5s --no-speech --opening-set classroom
Set-Location -LiteralPath $project
Copy-Item guide/examples/classroom.json story.json
npm.cmd ci
py -m pip install numpy pillow
py studio.py doctor
py studio.py check
py studio.py design
py studio.py animatic
```

เปิด proof/design และกรอก design-review.json ตามภาพจริง เปิด `animatic.mp4` ตรวจจังหวะก่อนทำภาพ ตัวอย่างนี้มีตัววาดพร้อมแล้ว สำหรับเรื่องใหม่ให้อ่าน `TASK.md` และ `AGENTS.md` ในงาน เขียนบทเองใน `story.json`  วาดคนใน `characters/<id>.js` และฉากใน `custom.js` งานมีบทพูดให้รัน `py studio.py audio` หลังเขียนบทและก่อนตัดช็อต ตรวจ `voice.wav` กับ `xsheet.md` ก่อนทำขั้นถัดไป

```powershell
py studio.py preview
py studio.py draft
```

เปิด `proof/review-cut.mp4` ดูและฟังทั้งเรื่อง เปิดทุกแผ่นใน `proof/report.json` และทุกเฟรมที่ระบุใน `review.json` บันทึกสิ่งที่เห็นจริงตาม [วิธีตรวจภาพ](references/inspection.md) และ [กฎตรวจหลักฐาน](references/quality.md) หากแก้ต้นฉบับให้สร้าง preview และ draft ใหม่

<a id="delivery"></a>

## ตรวจและส่งงาน

จบตัวอย่าง --study ที่ draft เท่านั้น คำสั่งต่อไปใช้กับโปรเจกต์จริงที่สร้างโดยไม่ใส่ --study เปลี่ยน $project ให้ชี้ไปยังงานจริงก่อน

ยังอยู่ในโฟลเดอร์หนัง ใช้สคริปต์จากสกิลต้นฉบับรุ่นเดียวกับที่สร้างโปรเจกต์ รันคำสั่งถัดไปเมื่อขั้นก่อนหน้าผ่านเท่านั้น

```powershell
py "$skill/scripts/audit.py" $project preflight
py studio.py render
```

หากพบเฟรมต้องตรวจ ให้เปิด `pending.mp4` เทียบกับ `flags.json` ทีละเฟรม ถ้าภาพผิดให้แก้ที่ต้นทาง ถ้าเป็นจังหวะที่ตั้งใจให้บันทึกเหตุผลและยืนยันด้วย `py studio.py publish` เมื่อมีไฟล์ส่งมอบแล้วให้เปิดดูและฟังไฟล์จริง จากนั้นรัน

```powershell
py "$skill/scripts/audit.py" $project verify
```

| ไฟล์ | แนวนอน | แนวตั้ง |
|---|---|---|
| `proof/review-cut.mp4` สำหรับตรวจจังหวะ | 480 × 270 ที่ 12 fps | 270 × 480 ที่ 12 fps |
| `delivery/final.mp4` สำหรับส่งงาน | 1920 × 1080 ที่ 60 fps | 1080 × 1920 ที่ 60 fps |

ส่งวิดีโอพร้อม `delivery/delivery.json` และ `delivery/Thai.srt` เมื่อมีบทสนทนา ตรวจ design-review.json และ performance-review.json ด้วย แยกชุดต้นฉบับออกจากไฟล์พร้อมส่ง ตัวตรวจตรวจความครบถ้วนและความตรงกันของไฟล์ได้ ความสวยและความสมเหตุสมผลต้องตัดสินจากภาพและเสียงจริง

<a id="maintain"></a>

## คู่มือและการพัฒนาสกิล

| งาน | เอกสาร |
|---|---|
| ใช้สกิล | [SKILL.md](SKILL.md) · [คำสั่งในโปรเจกต์หนัง](assets/studio/AGENTS.md) · [รายการงาน](assets/studio/TASK.md) |
| บทและการตัดต่อ | [เขียนบท](references/storytelling.md) · [ตัวอย่างตามแนวเรื่อง](references/genres.md) · [ตัดต่อ](references/editing.md) |
| ภาพ | [ออกแบบฉาก](references/scene-design.md) · [กำกับภาพ](references/direction.md) · [คนและมือ](references/characters.md) · [รายละเอียดงานวาด](references/craft.md) |
| ตรวจงาน | [เกณฑ์ QA](references/qa.md) · [ตรวจภาพ](references/inspection.md) · [ตรวจหลักฐาน](references/quality.md) |
| แก้ Repo | [AGENTS.md สำหรับผู้ดูแล](AGENTS.md) · [ตรวจเอกสาร](scripts/check_docs.py) |

เมื่อแก้สกิล ให้อัปเดตเอกสารและตัวอย่างที่เกี่ยวข้องในชุดเดียวกับโค้ด แล้วรัน `py scripts/check_docs.py` จากราก Repo

ฟอนต์ที่รวมในโปรเจกต์ใช้เงื่อนไขตาม [Mitr OFL](assets/studio/mitr-OFL.txt) และ [Srisakdi OFL](assets/studio/srisakdi-OFL.txt)


- [ไตเติลท้ายเรื่องสองภาษา](references/endcard.md) เลือก endStyle ตามบทสรุป ตรวจชื่อไทยและอังกฤษ จังหวะแสงและเสียงหลังบทสุดท้ายใน draft จริง
