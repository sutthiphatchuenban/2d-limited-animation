> V16.1 เพิ่มเครื่องมือแสงและวัสดุ ดู [มาตรฐานภาพ](visual-bible.md)

# [ขั้นตอนตรวจภาพรายเฟรมและแก้บั๊ก](inspection.md) (V16.1)

**V16.1** อ่าน [หัว คอ ไหล่](anatomy.md) ใช้ `kit.neck` ใน body ก่อนวาดเสื้อ ตรวจ `proof/design/joins/<id>.png` หลัง design และบันทึก `neck` รายคนใน design-review.json ก่อนส่ง


**V16.1 [ท่าทางและจุดสัมผัส](motion.md)** เมื่อมีการกระทำ ให้เขียน story.actions และวาดจาก state.pose ตรวจ proof/action-report.json และภาพแยกใน proof/actions คู่กับ draft ก่อนส่ง

**V16.1 [กำกับภาพตามบท](cinematography.md)** วางแกนกับทิศคนก่อนวาด ตรวจ proof/camera-report.json และ proof/camera-contact-sheet.jpg ทุกหน้าหลัง preview แล้วเปิด draft เทียบการกระทำกับบท ห้ามเปลี่ยนแค่ชื่อมุมหรือซูมเพื่อหลบตัวตรวจ

อ่าน [มาตรฐานตัวละคร การแสดง และดนตรี V16.1](style-performance-music.md) เพิ่ม รัน design ก่อนทำภาพครบ และตรวจ stems กับ performance-review.json ก่อนส่ง

**[จังหวะและกล้อง V16.1](pacing-camera.md)** ตรวจกรอบคนหลังกล้องเคลื่อนและจังหวะบทใน proof/direction.json ก่อนตรวจภาพจริง

**V16.1** ทำตาม [กฎป้องกันการข้ามขั้น](quality.md) รัน preview ตามด้วย draft ทุกครั้ง ตรวจผ่าน scripts/audit.py ก่อน render และหลังได้ไฟล์ส่งมอบ

# Inspection protocol

Before production, match every spoken assertion to something visible, audible or intentionally withheld. Confirm duration, character designs and shot geography. Record exceptions and original asset provenance in the project.

Preview generates 480×270 or 270×480 PNGs at first and last frame, 9%, 50%, 91%, visible speech peaks and event samples per shot and proof/sheet-*.jpg. Check opacity, exposure, caption width and spoken duration. The render probe compares the full-size midpoint with the preview. Read proof/report.json. Inspect each sheet, then open individual PNGs at preview size and use the full-size still command only if low resolution hides hair, anatomy, typography or dark detail. For a critical prop contact, occlusion, transition or fast action, inspect the event samples at the exact local frame and ±1 and ±4 frames, requesting a still only if unclear. Inspect neighboring shots together. Repeated rendering alone cannot detect deterministic flicker. Check backgrounds, rain, eyes, highlights and shadows over time.

For each shot record the actual observations in review.json using the existing zero-based shot number, checked true, visual describing visible placement and motion describing a change across the sampled times or an intentional hold. Check the following before marking:

1. Can the location, action and stakes be understood with subtitles hidden? Correct horizon, scale, grounded feet and bed, no impossible access or teleportation.
2. No clipped hair, ghost limbs, black boxes, disconnected hands, sliding grip, duplicate reflected subjects, premature clue exposure or UI debris. Check seams around camera edges.
3. No unreadable shadow detail or clipped highlights. Verify light direction, contrast, water reflections and foreground overlap.
4. Captions avoid focal objects, face and lower edge. Verify Thai combining marks and actual spoken pronunciation. Listen to the actual mix and draft. If playback is unavailable, leave the review pending. Check room tone, peaks, panning, music ducking, latency and dialogue tails. Do not report unperformed listening.
5. Fix issues in editable code or data. Regenerate proof after changes. When warnings exist, describe the fix or intentional exception in resolution. Keep proof, beat and shot identifiers untouched. Never copy findings between shots. Run py scripts/audit.py PROJECT preflight from the skill root. A digest links the checked inputs with render. Do not bypass a stale review.

Final verification decodes all frames, checks metadata, compares sampled reduced RGB to approved stills and holds suspect non-cut jumps in flags.json before publication and records inspectFrames in delivery/delivery.json after publication. Inspect flagged frames in context. These are numerical warnings, not semantic judgments. Look at decoded full-size moving detail and subtitles. If a material defect is found, correct the source and repeat the affected work. Never re-encode a completed MP4 to make a smaller copy as part of the normal render. Disclose any unverified areas.

## จังหวะสั้นที่ต้น กลาง ท้ายตรวจไม่เจอ

ตัวอย่าง [ตัวอย่างแนวตั้ง 9:16](examples/portrait.jpg) ถ้าดูแค่สามภาพหลักจะไม่เห็นจังหวะที่ไฟติดแล้วดับในวินาทีที่สอง ใส่ inspect เป็นวินาทีภายในช็อต เช่น [1.18,1.39] โปรแกรมเพิ่มภาพที่เฟรมใกล้ที่สุดและก่อนหลังหนึ่งกับสี่เฟรม รวมจังหวะจาก fx ด้วย เปิดทุกไฟล์ใน proof/report.json ช่อง sheets รวม event-*.jpg เรียงตามเลขเฟรม ไม่ใช่เดาจากชื่อไฟล์ ตรวจท่ามือ การเผยตัว และคำเฉลยที่ไม่มีเสียงด้วย ถ้ายังไม่แน่ใจใช้ node art.js still ตามเฟรมที่ระบุ

## ตัวอย่างบันทึกตรวจหนึ่งช็อต

คงค่า shot, beat, proof และ warnings ที่ตัวตรวจสร้างไว้ เติมเฉพาะผลสังเกตจริง ตัวอย่างจากการตรวจภาพจริง

- visual — ป้ายอยู่ซ้ายเหนือชานชาลา ไฟรถสองดวงอยู่ในแนวราง ไม่มีข้อความบัง
- motion — เฟรม 71 หลอดไฟสว่าง เฟรม 83 ดับ ไฟหน้ารถเข้าจากจุดรวมสายตา
- resolution — เปลี่ยนกล่องสีเป็นหัวรถมีกรอบหน้าต่าง ล้อและไฟคู่ เพิ่มขอบชานชาลากับเงาสัมผัสแล้วตรวจซ้ำ
- checked — true เมื่อแก้แล้วและดูภาพที่สร้างใหม่จริง

อย่าเขียนว่า “สวยดี” “ผ่านหมด” หรือคัดลอกบันทึกนี้ไปใช้กับภาพอื่น ตัวตรวจเช็กว่ามีบันทึกและไฟล์ตรงรุ่นเท่านั้น ไม่สามารถรับรองว่า AI เห็นภาพจริงหรือเข้าใจเนื้อเรื่อง


## เทียบกับภาพจริงก่อนยืนยัน

เปิด `proof/sheet-*.jpg` (ซ้ายไปขวา 3 ช่อง: ต้น/กลาง/ท้ายช็อต) คู่กับ [style.jpg](style.jpg) และ `proof/review-cut.mp4` ตรวจคอเชื่อมหัว-ไหล่ แขนขาข้อต่อ จุดสัมผัสพื้น และซับไทย 1 บรรทัดให้ครบทุกช็อตก่อนตั้ง `checked: true`
