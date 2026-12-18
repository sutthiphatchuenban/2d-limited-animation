<div align="center">

# 2D Limited Animation

**ห้ามลัดขั้นตรวจคุณภาพ** อ่าน [ข้อห้ามและการตรวจหลักฐาน](references/quality.md) ก่อนเริ่มและก่อนส่งทุกครั้ง ห้ามแก้ตัวตรวจ ลบคำเตือน คัดลอกรีวิว สร้างคำตอบอัตโนมัติ หรือเปลี่ยนชื่อไฟล์ร่างเป็นงานส่ง หลัง preview ต้องรัน draft แล้วเปิดดูและฟังจริง ใช้ `py scripts/audit.py PROJECT preflight` จากโฟลเดอร์สกิลต้นฉบับก่อน render และ `py scripts/audit.py PROJECT verify` หลังได้ไฟล์ส่งมอบ หากหลักฐานขาด ให้แก้ต้นเหตุและตรวจใหม่ รายงานตรงตามสิ่งที่ตรวจได้เท่านั้น

**เริ่มจากเหตุการณ์ในเรื่อง** อ่าน [ออกแบบภาพตามบท](references/scene-design.md) ก่อนเลือกฉาก ตัวละคร หรือเปิดภาพอ้างอิง เขียน plan.opening ตามโจทย์และให้ shots[0].set ตรงกัน สถานที่ ตัวละคร เวลา และของประกอบต้องมาจากเรื่อง ห้ามเปิดด้วยบ้านยาย บ่อ ปั้น หรือฉากจากตัวอย่างเพียงเพราะมีตัววาดพร้อม ใช้ Vent เทียบวิธีลงเส้น แสง วัสดุ และความละเอียดเท่านั้น ถ้าไม่มีฉากตรงบทให้วาดใหม่ ตรวจทุกช็อตโดยปิดเสียงและซับแล้วบันทึก scene ใน review.json

**มาตรฐานภาพและเสียง V7.2** เปิด [วิธีเทียบปั้นและบ้านยาย](references/craft.md) ก่อนวาดทุกเรื่อง ตรวจภาพคู่ ใบหน้า มือ และสถานที่ใหม่ทุกแห่งเทียบ Vent ที่ขนาดเดียวกัน บันทึก `contact` และ `materials` ทุกช็อตใน review.json หลัง `py studio.py preview` ใช้ `py studio.py draft` ตรวจการเคลื่อนไหวกับเสียงที่ `proof/review-cut.mp4` ส่งเฉพาะงานที่ผ่านตรวจใน `delivery/` ดู [ตัวอย่างและโค้ด](references/siam-magic/README.md)

**จากเรื่องสั้นหนึ่งประโยค สู่การ์ตูนเล่าเรื่องด้วยโค้ด**

สร้างโดย **ช่อง Title Sutthiphat** และ **Page NISIO**

![Version](https://img.shields.io/badge/Version-5-805b9e?style=flat-square)
![Video](https://img.shields.io/badge/1080p-60_fps-235d65?style=flat-square)
![Format](https://img.shields.io/badge/16%3A9-9%3A16-b87443?style=flat-square)
![Voice](https://img.shields.io/badge/Thai_voice-MakHamTTS-423959?style=flat-square)

<img src="references/vent/shot-3.jpg" alt="ชื่อเรื่องช่องลมของยาย เหนือบ้านไม้ริมบ่อยามค่ำ" width="960">

*ช่องลมของยาย · ตัวอย่างงานภาพที่ใช้สอนการกำกับฉากในสกิลนี้*

[เริ่มใช้งาน](#quickstart) · [ดูตัวอย่าง](#gallery) · [คู่มือผลิต](references/project.md) · [ตรวจภาพ](references/inspection.md)

</div>

สกิลสำหรับ Codex และเอเจนต์ที่อ่านคำสั่งในไฟล์ Markdown และรัน Python กับ Node.js ได้ เริ่มจากชื่อเรื่องหรือพล็อตสั้น ๆ กับความยาว แล้วให้เอเจนต์วางเหตุการณ์ ออกแบบตัวละคร วาดฉากด้วยโค้ด จัดเสียงไทย และตรวจภาพก่อนส่งออก MP4

<a id="gallery"></a>

## ภาพหนึ่งเรื่องเปลี่ยนตามระยะกล้องอย่างไร

| ภาพคู่ | ภาพแทรก | ปฏิกิริยา |
|:---:|:---:|:---:|
| ![ยายกับปั้น](references/vent/shot-6.jpg) | ![กำมือเคาะ](references/vent/shot-7.jpg) | ![ปั้นตกใจ](references/vent/shot-21.jpg) |
| เห็นว่าใครอยู่กับใคร | เห็นมือและจังหวะเคาะ | เห็นว่าตัวละครรู้สึกอย่างไร |

ภาพกว้างใช้แขนเส้นบางและมือเล็ก เมื่อเสียงเคาะกลายเป็นเบาะแส กล้องตัดไปที่มือซึ่งวาดใหม่ให้เห็นนิ้วโป้งและปลายแขนเสื้อ ลองไล่ดูหกเฟรมด้านล่างจากซ้ายไปขวา จะเห็นจังหวะเคาะสองครั้ง เว้น แล้วเคาะอีกครั้ง

![หกจังหวะมือเคาะประตู](references/vent/move-7.jpg)

[ดูครบ 36 ช็อต](references/vent.md) · [วิธีวาดคนและมือ](references/characters.md) · [แนวทางเขียนเรื่อง 12 แนว](references/genres.md)

## ลองเปลี่ยนฉากและสัดส่วนภาพ

| จดหมายถึงครู · แนวนอน | ลูกค้าสี่ขา · แนวนอน |
|:---:|:---:|
| [![เด็กยื่นจดหมาย](references/examples/classroom.jpg)](references/examples/classroom.json) | [![ตลาดและแมว](references/examples/market.jpg)](references/examples/market.json) |

<details>
<summary><strong>ดูตัวอย่างแนวตั้ง 9:16 · เพื่อนใหม่หลังเลิกเรียน</strong></summary>

![เด็กกับหุ่นยนต์ในห้องเรียน](references/examples/bot.jpg)

[เปิดไฟล์บทและตำแหน่งกล้อง](references/examples/bot.json)

</details>

สามช่องซ้ายของแผ่นตรวจเป็นภาพจากช็อตใหม่ ส่วนช่องขวาคือภาพจากเรื่องยายสำหรับเทียบสัดส่วนและอารมณ์ ช่องอ้างอิงนี้ไม่ปรากฏในวิดีโอที่ส่งออก

<a id="quickstart"></a>

## เริ่มใช้งานใน Codex

ติดตั้งด้วย PowerShell ในเครื่องที่ยังไม่มีสกิลนี้ ถ้ามีอยู่แล้วให้ตรวจรุ่นและสำรองการแก้ไขเดิมก่อน

```powershell
git clone https://github.com/sutthiphatchuenban/2d-limited-animation.git "$HOME/.codex/skills/2d-limited-animation"
```

เปิดแชตใหม่แล้วลองสั่ง

> $2d-limited-animation ทำเรื่อง “จดหมายถึงครู” ความยาว 60 วินาที แนวตั้ง เด็กคนหนึ่งอยากบอกลาครูแต่ไม่กล้าพูด ขอจบแบบอบอุ่น พากย์ไทยและมีเสียงบรรยากาศห้องเรียน

อ่าน [SKILL.md](SKILL.md) เพื่อดูขั้นตอนที่เอเจนต์ต้องทำ การติดตั้งสกิลเพิ่มคู่มือและแม่แบบ ส่วนเครื่องมือเรนเดอร์และโมเดลเสียงติดตั้งแยกตาม [คู่มือเตรียมเครื่อง](references/project.md)

## ทดลองผ่าน CLI

ใช้ Python 3.11+, Node.js 22+, npm, FFmpeg และ ffprobe จากรากรีโป ลองสร้างแบบฝึก 7.5 วินาทีแบบไม่มีบทพูดในโฟลเดอร์ใหม่ รันทีละบรรทัดและหยุดหากคำสั่งใดล้มเหลว

```powershell
py scripts/new.py ../demo-letter "จดหมายถึงครู" 7.5s --no-speech
Set-Location ../demo-letter
Copy-Item guide/examples/classroom.json story.json
npm.cmd ci
py -m pip install numpy pillow
py studio.py doctor
py studio.py check
py studio.py preview
```

เปิด `proof/report.json` ดูภาพทุกแผ่นและเฟรมที่ระบุ ฟัง `mix.wav` แล้วบันทึกสิ่งที่ตรวจจริงใน `review.json` ตาม [ขั้นตอนตรวจภาพ](references/inspection.md) เมื่อครบจึงส่งออก

```powershell
py studio.py preflight
py studio.py render
```

| ขั้นตอน | แนวนอน | แนวตั้ง |
|---|---|---|
| ภาพพรีวิว | 480 × 270 | 270 × 480 |
| วิดีโอจริง | 1920 × 1080 | 1080 × 1920 |

- วาดด้วย Canvas บน CPU และเลือก GPU สำหรับเข้ารหัสเมื่อมีตัวเข้ารหัสที่ใช้งานได้ ส่งออก 60 fps ในรอบเดียว
- หากพบเฟรมต้องสงสัย ให้ตรวจ `pending.mp4` กับ `flags.json` ก่อนใช้ `py studio.py publish` เมื่อยืนยันแล้ว
- ผลลัพธ์ประกอบด้วย `delivery/final.mp4`, `delivery/Thai.srt` และ `delivery/delivery.json` เก็บไฟล์บทและโค้ดไว้แก้ไขต่อได้
- สำหรับเสียงไทย ใช้ MakHamTTS ร่วมกับ FastThaiG2P หรือกำหนดเสียงอ่านด้วย `phones` ดู [วิธีเตรียมเสียง](references/project.md#voices)

## แผนที่ไฟล์

| ตำแหน่ง | ใช้ทำอะไร |
|---|---|
| [SKILL.md](SKILL.md) | จุดเริ่มต้นของเอเจนต์ |
| [scripts/new.py](scripts/new.py) | สร้างโฟลเดอร์งานใหม่ |
| [assets/studio](assets/studio) | แม่แบบตัวละคร ฉาก เสียง และระบบเรนเดอร์ |
| [references](references) | คู่มือภาพ บทตัวอย่าง และภาพตรวจ |

ฟอนต์ที่รวมในโปรเจกต์มีเงื่อนไขตาม [Mitr OFL](assets/studio/mitr-OFL.txt) และ [Srisakdi OFL](assets/studio/srisakdi-OFL.txt)

---

<div align="center">

สร้างโดย <strong>ช่อง Title Sutthiphat</strong> และ <strong>Page NISIO</strong>

</div>
