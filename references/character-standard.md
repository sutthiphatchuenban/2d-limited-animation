# มาตรฐานสร้างและแก้ตัวละคร (V14.0)

**V16.1** อ่าน [หัว คอ ไหล่](anatomy.md) ใช้ `kit.neck` ใน body ก่อนวาดเสื้อ ตรวจ `proof/design/joins/<id>.png` หลัง design และบันทึก `neck` รายคนใน design-review.json ก่อนส่ง


ทุกครั้งที่สร้างตัวละครใหม่หรือแก้ไข `characters/<id>.js` หรือ `cast.json` ต้องรัน `py studio.py design` เพื่อสร้างบอร์ดตรวจใน `proof/design/<id>.png` และตรวจทุกช่องด้วยตาจริงก่อนกรอก `design-review.json`

## ขั้นตอนตรวจบอร์ด `proof/design/`
1. เปิดโจทย์และเทียบมาตรฐานลายเส้น แขนขา แสงเงา กับ [style.jpg](style.jpg) และ [examples/cast.jpg](examples/cast.jpg)
2. ตรวจขนาดบอร์ดและความครบถ้วน:
   - **`rig: "human"`:** 12 ช่อง (`960 × 1290`) ครอบคลุม 4 อารมณ์ (`calm`, `happy`, `sad`, `shock`) + 4 มุมมอง (`threeQuarter`, `side`, `rearThreeQuarter`, `rear`) ทั้งซ้ายและขวา (`flip`)
   - **`rig: "animal"` / `"bot"`:** 8 ช่อง (`960 × 860`) ครอบคลุม 4 อารมณ์ + ท่าทางซ้าย/ขวา
3. ตรวจทุกจุดแล้วบันทึกลง `design-review.json`:
   - `shape`: สัดส่วนหัว-คอ-ลำตัว (คอต้องเชื่อมหัวกับไหล่สนิท ห้ามหัวลอยแยกจากตัว), แขนเสื้อ-ข้อมือ-มือกลม และขา-รองเท้าบูตยืนมั่นคงที่ `y = 0`
   - `face`: ตา คิ้ว ปาก จมูก และสีหน้าตาม `mood` ไม่เบี้ยวหรือหลุดกรอบหน้า
   - `materials`: น้ำหนักเส้นขอบ แสงเงา และการไล่โทนสีสอดคล้องทั้งตัว
   - `comparison`: ความกลมกลืนกับ [style.jpg](style.jpg) และตัวละครอื่นในเรื่องเดียวกัน
   - `views`: ทุกมุม (`front`, `threeQuarter`, `side`, `rearThreeQuarter`, `rear`) แตกต่างชัดเจน ไม่วาดซ้ำมุมเดิม
   - `accessories`: หมวก แว่น เครา หูฟัง ผ้าพันคอ หรือเครื่องประดับยึดถูกตำแหน่งไม่ซ้อนผิดชั้น
4. ตรวจ `proof/design/renderers.json` ว่าทุกตัวละครเรนเดอร์ผ่านโหมดที่ตรงกับ `brief.visualStyle` (`storybook` หรือ `custom`)
