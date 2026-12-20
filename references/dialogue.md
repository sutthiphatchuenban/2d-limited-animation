# วางเสียงพูดก่อนตัดภาพ (Voice-First, X-Sheet & Multi-Shot Sync)

อ่าน [มาตรฐานตัวละคร การแสดง และดนตรี V14.0](style-performance-music.md) เพิ่ม รัน design ก่อนทำภาพครบ และตรวจ stems กับ performance-review.json ก่อนส่ง

**[จังหวะและกล้อง V14.0](pacing-camera.md)** หลัง audio อ่าน proof/pacing.json และฟังช่วงที่ไม่มีเสียงพูด ห้ามกระจายเวลาที่เหลือเป็นช่องว่าง

เขียนและล็อกเสียงพูดทั้งเรื่องให้จบก่อนวาดหรือกำหนดความยาวช็อต ตามกระบวนการแอนิเมชัน 2D มาตรฐาน (อ่านคู่กับ [คู่มือการเขียนบท](storytelling.md) และ [คู่มือการตัดต่อ](editing.md)):

1. **Radio Play (Voice Lock):** เขียน `story.dialogue` (ใส่ `id` เช่น `d01`, `d02` และปัก `[marker]` ตรงจุดที่อยากตัดภาพกลางประโยคได้) แล้วรัน `python studio.py audio` (ใช้ `py` บน Windows)
2. **X-Sheet & G2P Audit:** เปิด `xsheet.md` / `xsheet.json` และฟัง `voice.wav` โดยปิดภาพ ดูเฟรมเริ่ม–จบจริง, ตำแหน่ง `@marker`, และตาราง **Thai Pronunciation Audit** (ระบบช่วยแก้อัตโนมัติสำหรับคำ `อ นำ ย` ที่ FastThaiG2P มักอ่านเพี้ยน เช่น `อยู่` → `juː↓`, `อย่าง` → `jaːŋ↓`)
3. **Multi-Shot Cut & Animatic (Picture Lock):** เขียน `story.shots` โดยผูก anchor (`from` / `to` / `cue`) เข้ากับ `dialogue.id`, `@marker`, หรือ `%` (1 ประโยคยาวควรตัด **2–4 ช็อต** เช่น WS → Insert → Reaction!) แล้วรัน `python studio.py animatic` เปิดดูและฟัง `animatic.mp4` จริงๆ พร้อมดู `Edit tips` จาก Editing Linter ก่อนลงมือวาด `custom.js`
4. **Production & Sync:** วาดฉากใน `custom.js` และวาดตัวละครใน `characters/<id>.js` ใช้ `kit.cues`, `kit.markers`, `kit.cueProgressOf(id, offset, span, '@marker')`, `kit.floorGlow`, `kit.contactShadow`, `kit.parallax` เพื่อผูกภาพกับเสียงจริง

## วิธีใช้ `dialogue` ใน `story.json`

ใช้ `dialogue` ที่ระดับเดียวกับ `shots` ทุกช็อตภาพใช้ `voice: "none"`, `text: ""` และละ `speak` กับ `wav` ของช็อต

```json
{
  "dialogue": [
    {
      "id": "d01",
      "speaker": "narrator",
      "voice": "male",
      "voicePreset": "voiceover",
      "pitch": -1.2,
      "speed": 0.92,
      "text": "ทุกคืนที่ฝนซา [bell] กระดิ่งหน้าบ้านจะดังขึ้นเบาๆ",
      "start": 40
    },
    {
      "id": "d02",
      "speaker": "noel",
      "voice": "male",
      "pitch": 2.0,
      "speed": 1.02,
      "text": "เสียงอะไรนะ",
      "gap": 24
    },
    {
      "id": "d03",
      "speaker": "morin",
      "voice": "female",
      "voicePreset": "distant",
      "text": "ลุงมาช่วยแล้ว",
      "gap": 18
    }
  ]
}
```

- `id` รหัสเฉพาะ (`[A-Za-z0-9_-]+`) สำหรับผูกช็อตใน `shots[]`
- `[marker]` ใน `text` ปักหมุดจุดตัดกลางประโยค (ระบบตัดออกจากซับและ TTS ให้เอง และ snap ลงช่วงเงียบใกล้สุดใน `dialogue.json` / `xsheet.md`)
- `pitch` (ตัวเลือก, `-6` ถึง `+6` semitones) ช่วยแยกเสียงตัวละครเมื่อใช้โทนเสียงเดียวกัน เช่น เด็ก `+1.5..+2.5`, ผู้บรรยาย `-1.0..-2.0`
- `voicePreset` (ตัวเลือก): `"room"` (ค่าเริ่มต้นของตัวละครในฉาก), `"voiceover"` (ค่าเริ่มต้นของ `narrator` — แห้งชัดใกล้หู), `"memory"` (เสียงความทรงจำก้องนุ่ม), `"distant"` (เสียงดังมาจากไกล/อีกห้อง)
- `ducking` (ระดับ `story`, ค่าเริ่มต้น `true`): ลดความดังดนตรีอัตโนมัติ ~4.4 dB ช่วงที่มีคนพูด แล้วค่อยๆ ดันกลับในช่วงเงียบ
- `start` / `gap` ใช้เพียงอย่างใดอย่างหนึ่ง (`gap` ติดลบได้ถึง `-30` เฟรม หรือใช้ `"overlap": true` คู่กับ `start` เพื่อพูดแทรก)
- `captions.js` แบ่งซับไทยเป็น **การ์ดสั้นอ่านง่ายแบบหนัง/อนิเมะ** อัตโนมัติ: ตัดหน้าซับตาม `[marker]` ก่อนเพื่อให้ซับเปลี่ยนตรงคัตและไม่สปอยล์ช็อตหน้า จากนั้นแบ่งตามวรรคตอนภาษาไทย (เว้นวรรค) และขอบคำ โดยค่าเริ่มต้น **1 บรรทัดกระชับ (`<= 38` อักขระหลัก / `660px`) ใน 16:9** และ **สูงสุด 2 บรรทัดสมดุล (`<= 32` อักขระหลัก / `404px`) ใน 9:16** พร้อม snap จุดเปลี่ยนการ์ดลงช่วงเงียบจาก `levels.json` (ปรับแต่งได้ผ่าน `story.captionStyle`: `maxWidth`, `maxRows`, `maxCardChars`, `minFrames`)

## รูปแบบ Anchor ใน `shots[]` (`from` / `to` / `cue`)
- `"start"` (เฟรม 0), `"end"` (`story.frames`), `"prev"` (ท้ายช็อตก่อน)
- `"d02.start+18"` (J-cut: เสียงมาก่อนคัต 18 เฟรม), `"d02.start-12"`, `"d02.end+24"`
- **หมุดกลางประโยค:** `"d01@bell"`, `"d01@bell-6"`, หรือ `{"dialogue":"d01","at":"marker","marker":"bell","offset":0}`
- **สัดส่วนกลางประโยค:** `"d01.45%"`, `"d01.70%+6"`, หรือ `{"dialogue":"d01","at":"pct","pct":45}`
- **ระบุหน้าซับ:** `{"dialogue":"d01","at":"page","page":1,"edge":"start"}`
- **แบบสั้น 1 ต่อ 1:** `"cue":"d02"`, `"lead":12`, `"tail":18`
- **SFX ที่รองรับใน `shot.fx` (18 เสียง):** `knock`, `step`, `slide`, `drop`, `sting`, `bell`, `door`, `creak`, `thunder`, `whoosh`, `pop`, `clock`, `wind`, `heart`, `rustle`, `rail`, `ceramic`, `simmer`

## เลือกเสียงตามวัสดุและตรวจระดับเสียง

ใช้ `rail` สำหรับจังหวะรถไฟ `ceramic` สำหรับถ้วยกระทบ และ `simmer` สำหรับของเหลวเดือดเบา ๆ กำหนดเวลาเป็นวินาทีภายในช็อตและตำแหน่งซ้ายขวาให้ตรงต้นเสียง เช่น `["ceramic", 0.6, -0.25]` เมื่อถ้วยแตะโต๊ะด้านซ้าย หากไม่มีเหตุให้เกิดเสียง ปล่อย `fx` ว่างได้ ตรวจคำเตือนเรื่องการใช้เสียงซ้ำ ฟังเสียงพากย์เดี่ยวแล้วเทียบมิกซ์กับคลิปตรวจ ดู [การวัดความดัง](craft.md) และ [หลักฐานก่อนส่ง](quality.md)
