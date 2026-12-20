# วาดตัวละครใหม่ทั้งตัวรายบุคคล (V14.0)

งานใหม่ทุกเรื่องต้องสร้างตัวละครขึ้นเองจากบทใน `characters/<id>.js` โดยเริ่มจาก `cast.json` ว่างเสมอ

## ข้อกำหนดที่ระบบตรวจอัตโนมัติ
1. **แยกไฟล์รายตัว:** ทุก `actor.kind` ใน `story.shots` ต้องลงทะเบียนใน `cast.json` (`rig` เป็น `human`, `animal` หรือ `bot` พร้อม `goal`, `habit`, `roleDesign` และโทนสี) และมีไฟล์ `characters/<id>.js` ของตัวเอง
2. **โค้ดวาดอิสระ (Self-contained):** ห้ามใช้ `require(...)`, `import`, หรืออ้างอิงตัววาดตัวอย่างใน `characters/<id>.js`
3. **ครบ 4 ชั้นวาดจริง:** ต้องส่งออก `exports.body`, `exports.head`, `exports.face`, `exports.details` (และ `exports.grip` เมื่อถือวัตถุใน `story.actions`) และทุกชั้นต้องวาดพิกเซลจริงอย่างน้อย 32 พิกเซลในโหมด `design`
4. **ห้ามก๊อปโค้ดเปลี่ยนสี:** ระบบเปรียบเทียบโครงสร้างโค้ดระหว่างตัวละครทุกตัวในเรื่อง (หลังตัดรหัสสีและช่องว่าง) หากคล้ายกัน `>= 90%` จะบล็อกทันที
5. **ตรวจบอร์ดและทะเบียนตัววาด:** รัน `py studio.py design` ตรวจ `proof/design/*.png` เทียบ [style.jpg](style.jpg) และตรวจ `proof/design/renderers.json` ให้ตรง `brief.visualStyle` (`storybook` หรือ `custom`)
