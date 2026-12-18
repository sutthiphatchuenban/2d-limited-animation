// Siam Wizarding Academy — 7 original Thai fantasy sets & magical props (V6)
// Uses kit.floorGlow, kit.contactShadow, kit.parallax, rgba glow, and kit.cueProgressOf.
const INK = "#1b1418";

function lanterns(kit, count, yBase, spreadY, seedOff = 0, scale = 1, alpha = 0.9) {
  const { t, oval, glow, box } = kit;
  for (let i = 0; i < count; i++) {
    const h1 = Math.sin((i + 1 + seedOff) * 12.9898) * 43758.5453;
    const h2 = Math.sin((i + 1 + seedOff) * 78.233) * 43758.5453;
    const r1 = h1 - Math.floor(h1);
    const r2 = h2 - Math.floor(h2);
    const speed = 10 + r2 * 14;
    const x = 40 + r1 * 880 + Math.sin(t * (0.7 + r2 * 0.5) + i) * 10;
    const y = ((yBase - (t * speed + r2 * spreadY)) % spreadY + spreadY) % spreadY + (yBase - spreadY);
    const sz = (0.45 + r2 * 0.65) * scale;
    glow(x, y, 24 * sz, `rgba(255,196,92,${(0.32 * alpha).toFixed(3)})`);
    box(x - 5 * sz, y - 7 * sz, 10 * sz, 13 * sz, "#ffcf73", INK, 1.1 * sz);
    oval(x, y + 3 * sz, 3.2 * sz, 3.2 * sz, "#fff8dc");
  }
}

function thaiRoof(kit, cx, topY, halfW, h, fill = "#35222c", trim = "#e6b856") {
  const { path } = kit;
  // Classic curved Thai gabled roof + golden chofa finials
  path(
    `M${cx} ${topY} Q${cx - halfW * 0.45} ${topY + h * 0.72} ${cx - halfW} ${topY + h} L${cx + halfW} ${topY + h} Q${cx + halfW * 0.45} ${topY + h * 0.72} ${cx} ${topY} Z`,
    fill, INK, 2.4
  );
  kit.at(cx,topY);
  for(let i=0;i<5;i++){
    const y=h*(.48+i*.11),w=halfW*(y/h)**1.9;
    path(`M${-w} ${y}Q0 ${y+4} ${w} ${y}`,null,"#d58a684f",1.6);
  }
  kit.box(-halfW,h-4,halfW*2,6,"#713f36",INK,1.5);
  for(const d of [-1,1]){
    kit.at(0,h);kit.c.scale(d,1);
    path(`M${halfW-14} -4q17 -4 21 -20q1 14 -7 21Z`,trim,INK,1.2);
    kit.end();
  }
  kit.at(0,h*.73,h/65);
  path("M0 -16Q-21 2 0 12Q21 2 0 -16Z",trim,INK,1.6);
  path("M0 -7Q-10 2 0 8Q10 2 0 -7Z","#944338");
  kit.end();kit.end();
  // Golden gable trim & chofa tip
  path(
    `M${cx - halfW - 6} ${topY + h - 4} Q${cx - halfW * 0.45} ${topY + h * 0.7} ${cx} ${topY - 2} Q${cx + halfW * 0.45} ${topY + h * 0.7} ${cx + halfW + 6} ${topY + h - 4}`,
    null, trim, 3.2
  );
  path(`M${cx} ${topY + 2} Q${cx - 3} ${topY - 16} ${cx + 5} ${topY - 24} Q${cx + 4} ${topY - 12} ${cx + 3} ${topY + 2} Z`, trim, INK, 1.4);
}

function watArun(kit, cx, baseY, s = 1, glowAlpha = 0.35) {
  const { path, glow, oval } = kit;
  glow(cx, baseY - 70 * s, 110 * s, `rgba(255,204,112,${glowAlpha.toFixed(3)})`);
  const tiers = [
    [34, 24], [26, 48], [19, 72], [13, 96], [8, 118], [4, 138]
  ];
  for (let i = 0; i < tiers.length; i++) {
    const [hw, h] = tiers[i];
    const prevH = i === 0 ? 0 : tiers[i - 1][1];
    path(
      `M${cx - hw * s} ${baseY - prevH * s} L${cx - hw * 0.76 * s} ${baseY - h * s} L${cx + hw * 0.76 * s} ${baseY - h * s} L${cx + hw * s} ${baseY - prevH * s} Z`,
      i % 2 ? "#e8c47e" : "#cfa25c", INK, 1.5 * s
    );
  }
  // Golden pinnacle spire
  path(`M${cx} ${baseY - 138 * s} L${cx} ${baseY - 160 * s}`, null, "#ffe296", 2.4 * s);
  oval(cx, baseY - 162 * s, 3 * s, 3 * s, "#fff7d6");
  // Side prangs
  for (const dir of [-1, 1]) {
    const sx = cx + dir * 48 * s;
    path(`M${sx - 15 * s} ${baseY} L${sx - 7 * s} ${baseY - 68 * s} L${sx + 7 * s} ${baseY - 68 * s} L${sx + 15 * s} ${baseY} Z`, "#b3874c", INK, 1.3 * s);
    path(`M${sx} ${baseY - 68 * s} L${sx} ${baseY - 82 * s}`, null, "#f0c878", 1.8 * s);
  }
}

function broomCharacter(kit, x, y, sc, coat, dir = 1) {
  const { at, end, path, box, oval, glow, t } = kit;
  at(x, y, sc);
  if (dir < 0) kit.c.scale(-1, 1);
  const bob = Math.sin(t * 5 + x * 0.02) * 4;
  kit.c.translate(0, bob);
  // Magic sparkle trail
  for (let i = 0; i < 4; i++) {
    const p = (t * 2 + i * 0.25) % 1;
    oval(-42 - p * 46, 6 + Math.sin(t * 8 + i) * 4, 4 * (1 - p), 4 * (1 - p), "rgba(255,226,138,0.75)");
  }
  // Coconut-leaf broomstick
  path("M-55 12 L52 -2", null, "#6b4428", 5);
  path("M-55 12 L52 -2", null, INK, 1.5);
  path("M-52 12 L-82 2 L-78 14 L-84 23 L-50 15 Z", "#d6a952", INK, 1.8);
  // Rider silhouette
  oval(2, -16, 13, 18, coat, INK, 2);
  oval(6, -38, 13, 12, "#f3b88c", INK, 2);
  oval(3, -44, 14, 7, "#2c2235");
  glow(54, -2, 18, "rgba(255,214,120,0.45)");
  end();
}

exports.sets = {
  bangkok_magic(kit) {
    const { c, W, H, t, box, sky, oval, glow, path, parallax, shot } = kit;
    const bg = parallax(0.25);
    const mid = parallax(0.55);

    // 1. Deep night sky & moon
    box(0, 0, W, H, sky(0, H * 0.66, "#0f1529", "#243154", "#3d486e"));
    for (let i = 0; i < 48; i++) {
      const sx = ((i * 73.1) % W) + bg.dx * 0.5;
      const sy = 16 + ((i * 31.7) % 175) + bg.dy * 0.5;
      const tw = 0.45 + 0.55 * Math.sin(t * 2.4 + i);
      oval(sx, sy, 1.2, 1.2, `rgba(255,244,210,${tw.toFixed(2)})`);
    }
    glow(715 + bg.dx, 92 + bg.dy, 150, "rgba(245,232,190,0.28)");
    oval(715 + bg.dx, 92 + bg.dy, 30, 30, "#f6eed8");

    // 2. Distant Bangkok skyline silhouettes
    c.save();
    c.fillStyle = "#182038";
    const bldgs = [[20, 170, 58], [86, 145, 52], [148, 190, 64], [220, 130, 48], [278, 175, 56], [344, 155, 62], [418, 195, 55], [760, 160, 58], [830, 135, 66], [902, 180, 60]];
    for (const [bx, by, bw] of bldgs) {
      const x = bx + bg.dx;
      box(x,by,bw,320-by,sky(by,320,"#4c4c69","#192038"),INK,1.5);
      box(x+2,by+1,5,319-by,"#ffc48732");
      box(x+bw-11,by+1,10,319-by,"#14132860");
      box(x+bw*.22,by-8,bw*.5,8,"#363650",INK,1);
      path(`M${x+bw*.46} ${by-8}v-16`,null,INK,2);
      oval(x+bw*.46,by-24,1.8,1.8,"#ffa687");
      for (let wy = by + 12; wy < 290; wy += 18) {
        for (let wx = x + 8; wx < x + bw - 10; wx += 14) {
          if ((((wx-x+bx) * 7 + wy * 13) % 5) < 2) {
            box(wx, wy, 6, 8, "rgba(255,212,130,0.55)");
          }
        }
      }
    }
    c.restore();

    // 3. Glowing Wat Arun Prang on right bank
    watArun(kit, 640 + mid.dx, 322, 0.92, 0.42);

    // 4. Starlight BTS Skytrain viaduct & gliding magic train
    const ty = 212;
    box(0, ty + 14, W, 8, "#292f4d", INK, 2);
    for (let px = 60; px < W; px += 150) {
      box(px + mid.dx * 0.8, ty + 22, 16, 102, "#1f243d", INK, 1.8);
    }
    // Starlight glowing rail
    box(0, ty + 11, W, 3, "#ffe49c");
    const trainX = ((t * 145 + 120) % (W + 380)) - 220;
    glow(trainX + 110, ty, 110, "rgba(155,225,255,0.34)");
    box(trainX, ty - 14, 210, 24, "#dbe8ff", INK, 2.2);
    path(`M${trainX+208} ${ty-14}q17 1 17 23h-17Z`,"#afd0e2",INK,2);
    box(trainX+211,ty-7,9,7,"#31425a");
    glow(trainX+223,ty+5,24,"#ffedb2ab");
    for(let i=0;i<3;i++){
      box(trainX+6+i*63,ty-18,24,4,"#7f92a8",INK,1);
      box(trainX+6+i*63,ty-11,6,19,"#577295",INK,1);
    }
    box(trainX + 4, ty - 6, 202, 5, "#4fa8d8");
    for (let w = 0; w < 6; w++) {
      box(trainX + 14 + w * 31, ty - 11, 20, 11, "#ffe596", INK, 1.2);
    }
    // Stardust trail behind skytrain
    for (let i = 0; i < 8; i++) {
      const sp = (t * 2.5 + i * 0.13) % 1;
      oval(trainX - 8 - sp * 110, ty + Math.sin(t * 9 + i) * 7, 3.2 * (1 - sp), 3.2 * (1 - sp), `rgba(255,236,158,${(0.8 * (1 - sp)).toFixed(2)})`);
    }

    for(let i=0;i<14;i++){
      const x=(i<7?0:405)+i*33+mid.dx;
      const y=282+(i%3)*6;
      box(x,y,35,320-y,"#513344",INK,1.6);
      path(`M${x-4} ${y}l20 -17 23 17Z`,"#8e5144",INK,1.8);
      for(let j=0;j<3;j++)box(x+5+j*9,y+6,6,11,"#ffd58b",INK,1);
    }
    // 5. Shimmering Chao Phraya River
    box(0, 320, W, 220, sky(320, 540, "#1d2c4a", "#121a30"));
    for (let i = 0; i < 24; i++) {
      const rx = ((i * 53 + t * 18) % (W + 80)) - 40;
      const ry = 335 + (i % 7) * 26;
      const rw = 24 + (i % 4) * 14;
      box(rx, ry, rw, 2, i % 3 === 0 ? "rgba(255,216,130,0.42)" : "rgba(175,205,255,0.28)");
    }
    for(let i=0;i<80;i++){
      const x=[111,260,640,827][i%4]+Math.cos(i*35+t)*17+mid.dx;
      box(x,324+i*1.6,12+6*Math.sin(i+t),1.7,"#ffcb7a60");
    }
    // Golden reflection of Wat Arun on river
    glow(640 + mid.dx, 380, 90, "rgba(255,196,95,0.28)");

    // 6. Floating glowing Thai longtail boat on river
    const boatX = 560 - ((t * 32) % 420) + 120;
    const boatY = 398 + Math.sin(t * 2.4) * 3;
    glow(boatX, boatY - 6, 75, "rgba(255,202,102,0.38)");
    path(`M${boatX - 68} ${boatY} Q${boatX} ${boatY + 18} ${boatX + 74} ${boatY - 2} L${boatX + 86} ${boatY - 22} L${boatX + 60} ${boatY + 6} L${boatX - 52} ${boatY + 8} Z`, "#6b432b", INK, 2.2);
    kit.at(boatX,boatY);
    path("M-40 0V-26H34V1M-14 1V-26M11 1V-26",null,"#cb9257",3);
    path("M-50 -24L-30 -36H24L46 -24Z","#bc6441",INK,2);
    path("M-66 1Q4 12 72 0L57 14H-46Z","#8b4c32",INK,2);
    path("M-55 5H61",null,"#ffc773",2);
    kit.end();
    oval(boatX + 74, boatY - 12, 7, 9, "#ffe28a", INK, 1.4);

    // 7. Rising floating lanterns (extra dense on lantern_sky ending!)
    lanterns(kit, shot.prop === "lantern_sky" ? 28 : 9, 310, 320, 3, 0.9, shot.prop === "lantern_sky" ? 0.95 : 0.6);
  },

  platform93(kit) {
    const { c, W, H, t, box, sky, oval, glow, path, floorGlow, cueProgressOf } = kit;
    const portalBoost = cueProgressOf ? cueProgressOf("d12", 0, 24, "@go") : 0;

    // 1. Warm morning Hua Lamphong arched station dome
    box(0, 0, W, H, sky(0, H * 0.72, "#2f354f", "#6a5865", "#c79a74"));
    for(let i=0;i<3;i++)path(`M${110+i*10} 360 A${370-i*10} ${300-i*10} 0 0 1 ${850-i*10} 360`,null,i===1?"#cc906a":"#382736",7);
    // Big arched skylight behind tracks
    path("M140 360 A340 270 0 0 1 820 360 Z", sky(90, 360, "#ffe4b0", "#d49a73"), INK, 3);
    c.save();
    c.beginPath();c.ellipse(480,360,340,270,0,0,2*Math.PI);c.clip();
    c.strokeStyle = "#60404a";
    c.lineWidth = 4;
    for (let x = 220; x <= 740; x += 65) {
      c.beginPath(); c.moveTo(x, 120); c.lineTo(x, 360); c.stroke();
    }
    for (let y = 170; y <= 310; y += 70) {
      c.beginPath(); c.moveTo(155, y); c.lineTo(805, y); c.stroke();
    }
    c.restore();

    // Diagonal warm morning sunbeams
    c.save();
    c.fillStyle = "rgba(255,232,178,0.12)";
    c.beginPath(); c.moveTo(260, 120); c.lineTo(390, 120); c.lineTo(540, 450); c.lineTo(360, 450); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(460, 110); c.lineTo(590, 110); c.lineTo(760, 450); c.lineTo(580, 450); c.closePath(); c.fill();
    c.restore();

    // Vintage hanging station clock at top-left
    box(336, 0, 4, 128, INK);
    oval(338, 146, 36, 36, "#f5ead4", INK, 3);
    oval(338, 146, 29, 29, null, "#8a6a4d", 1.5);
    path("M338 146 L338 124 M338 146 L354 152", null, INK, 2.5);

    // 2. Platform stone floor & safety line
    box(0, 360, W, 180, sky(360, 540, "#75635c", "#423434"));
    box(0, 360, W, 10, "#e2b84c", INK, 1.5);
    c.save();
    c.strokeStyle = "rgba(35,24,28,0.35)";
    c.lineWidth = 2;
    for (let x = -60; x < W + 120; x += 110) {
      c.beginPath(); c.moveTo(x, 370); c.lineTo(x + (x - 480) * 0.45, 540); c.stroke();
    }
    c.restore();

    // 3. Brick arches & left normal column
    box(80, 110, 62, 265, "#6b4740", INK, 2.6);
    box(72, 104, 78, 16, "#865d52", INK, 2);
    box(72, 362, 78, 16, "#543834", INK, 2);

    // 4. THE MAGICAL PORTAL PILLAR "9 3/4" (x: 615..695)
    floorGlow(655, 415, 160, 36, `rgba(255,214,116,${(0.38 + 0.35 * portalBoost).toFixed(3)})`);
    box(615, 92, 80, 326, "#785249", INK, 2.8);
    box(606, 86, 98, 18, "#94685c", INK, 2.2);
    box(606, 404, 98, 16, "#5a3d38", INK, 2.2);
    for(const [x,w,y] of [[81,60,121],[616,78,105]]){
      for(let j=y;j<360;j+=18){
        box(x,j,w,2,"#2d17275e");
        box(x,j+2,w,1,"#ffdf9c5a");
        box(x+w*((j-y)%36?.33:.67),j,2,18,"#32203665");
      }
      box(x+3,y,4,235,"#ffe69650");
      box(x+w-10,y,10,235,"#24142666");
    }
    for(let i=0;i<12;i++)oval(338+25*Math.sin(i*Math.PI/6),146+25*Math.cos(i*Math.PI/6),1.6,1.6,INK);
    // Brass plaque 9 3/4
    box(624, 152, 62, 34, "#e8be5a", INK, 2.2);
    c.save();
    c.fillStyle = INK;
    c.font = "bold 20px Dialog";
    c.textAlign = "center";
    c.fillText("๙ ๓/๔", 655, 176);
    c.restore();

    // Shimmering golden magic portal rings on pillar face!
    const px = 655, py = 292;
    glow(px, py, 95 + 55 * portalBoost, `rgba(255,218,124,${(0.45 + 0.38 * portalBoost).toFixed(3)})`);
    for (let i = 0; i < 3; i++) {
      const rp = (t * 0.75 + i / 3) % 1;
      oval(px, py, 16 + rp * 42, 36 + rp * 64, null, `rgba(255,244,195,${((1 - rp) * 0.85).toFixed(2)})`, 2.4);
    }
    for (let i = 0; i < 10; i++) {
      const a = t * 1.8 + i * 0.63;
      oval(px + Math.cos(a) * (24 + (i % 3) * 14), py + Math.sin(a) * (48 + (i % 3) * 18), 2.8, 2.8, "#fff8d6");
    }
  },

  sky_boat(kit) {
    const { c, W, H, t, box, sky, oval, glow, path, parallax, shot } = kit;
    const bg = parallax(0.2);

    // 1. Starlit deep blue sky above Bangkok
    box(0, 0, W, H, sky(0, H, "#111933", "#263a66", "#3d5485"));
    for (let i = 0; i < 52; i++) {
      const sx = ((i * 67.3 - t * 6) % W + W) % W;
      const sy = 14 + ((i * 29.1) % 210);
      oval(sx, sy, 1.3, 1.3, "rgba(255,246,216,0.75)");
    }
    glow(740 + bg.dx, 92 + bg.dy, 145, "rgba(255,238,196,0.28)");
    oval(740 + bg.dx, 92 + bg.dy, 28, 28, "#f8f0d8");

    // 2. Tiny glowing Bangkok & Wat Arun far below the clouds
    watArun(kit, 720 + bg.dx * 1.4, 495, 0.52, 0.32);

    // 3. Drifting luminous moonlit cloud sea (moving left -> flying sensation!)
    for (let layer = 0; layer < 2; layer++) {
      const spd = layer === 0 ? 28 : 58;
      const col = layer === 0 ? "rgba(115,142,194,0.34)" : "rgba(182,204,242,0.28)";
      for (let i = 0; i < 8; i++) {
        const cx = ((i * 175 - t * spd) % (W + 260) + (W + 260)) % (W + 260) - 130;
        const cy = 365 + layer * 65 + (i % 3) * 20;
        oval(cx, cy, 110, 34, col);
        oval(cx - 42, cy - 12, 62, 26, col);
        oval(cx + 46, cy - 8, 68, 24, col);
      }
    }

    // 4. Flying Teak Longtail Boat (centered for actors at y ~ 392)
    const bob = Math.sin(t * 2.6) * 5;
    c.save();
    c.translate(0, bob);
    // Golden magic lift wake underneath hull
    for (let i = 0; i < 12; i++) {
      const wp = (t * 1.8 + i * 0.09) % 1;
      oval(230 - wp * 190, 412 + Math.sin(t * 7 + i) * 10, 5 * (1 - wp), 3 * (1 - wp), `rgba(255,222,128,${(0.75 * (1 - wp)).toFixed(2)})`);
    }
    glow(450, 405, 190, "rgba(255,198,104,0.22)");
    // Boat hull + high Thai curved prow on right
    path(
      "M140 375 L640 375 Q715 362 762 292 L744 286 Q700 342 628 352 L175 352 L135 375 Z",
      "#7a4c30", INK, 2.8
    );
    path("M148 375 Q410 426 675 378 L636 416 Q410 442 182 414 Z", "#593522", INK, 2.8);
    // Colorful Thai prow silk ribbons streaming in the wind
    for (const [rc, oy] of [["#e85a5a", 0], ["#f5c445", 8], ["#48b8c4", 16]]) {
      path(`M732 ${316 + oy} Q${692} ${324 + oy + Math.sin(t * 9 + oy) * 5} ${655} ${318 + oy + Math.cos(t * 8 + oy) * 6}`, null, rc, 4);
    }
    // Warm golden prow lantern hanging off right bow
    glow(760, 314, 110, "rgba(255,198,94,0.45)");
    box(752, 298, 16, 22, "#ffe08a", INK, 1.8);
    oval(760, 310, 5, 7, "#fff9df");

    // Optional steaming Tom-Yum pot on Granny's boat (Act 5!)
    if (shot.prop === "tomyum_boat") {
      const px = 505, py = 358;
      glow(px, py - 6, 70, "rgba(255,180,92,0.42)");
      oval(px, py + 8, 28, 16, "#9e4d30", INK, 2.2);
      oval(px, py - 2, 26, 8, "#eb6b38", INK, 1.8);
      for (let i = 0; i < 3; i++) {
        const sp = (t * 0.7 + i * 0.33) % 1;
        oval(px - 10 + i * 10 + Math.sin(t * 3 + i) * 4, py - 12 - sp * 34, 5, 7, `rgba(255,244,220,${(Math.sin(sp * Math.PI) * 0.5).toFixed(2)})`);
      }
    }
    c.restore();
  },

  siam_academy(kit) {
    const { c, W, H, t, box, sky, oval, glow, path, parallax, shot } = kit;
    const storm = shot.prop === "storm_sky";
    const bg = parallax(0.25);

    // 1. Magical Sky (stormy violet-slate vs radiant indigo starlight)
    box(0, 0, W, H, storm ? sky(0, H, "#0e1120", "#1e233a", "#2b2f47") : sky(0, H, "#101630", "#22315c", "#4b4b75"));
    if (!storm) {
      for (let i = 0; i < 60; i++) {
        const sx = ((i * 71.9) % W) + bg.dx;
        const sy = 12 + ((i * 37.3) % 240);
        const tw = 0.4 + 0.6 * Math.sin(t * 2.3 + i);
        oval(sx, sy, 1.3, 1.3, `rgba(255,245,214,${tw.toFixed(2)})`);
      }
      glow(755 + bg.dx, 86 + bg.dy, 160, "rgba(255,238,195,0.34)");
      oval(755 + bg.dx, 86 + bg.dy, 30, 30, "#f8f0d8");
    }

    // 2. Floating rock & luminous cloud foundation
    const floatY = Math.sin(t * 1.1) * 4;
    c.save();
    c.translate(0, floatY);
    for (let i = 0; i < 7; i++) {
      oval(160 + i * 105, 405 + (i % 2) * 16, 120, 42, storm ? "rgba(38,44,68,0.85)" : "rgba(128,150,196,0.45)");
    }
    path("M200 382 L760 382 L670 468 L480 510 L295 462 Z", storm ? "#1f2236" : "#2f2c47", INK, 2.8);

    // 3. Majestic Thai Academy Complex (Central Tower + Left/Right Pavilions)
    // Left & right Thai wing pavilions
    for (const [wx, wy, ww, wh] of [[255, 290, 150, 92], [555, 290, 150, 92]]) {
      box(wx, wy, ww, wh, "#4b302b", INK, 2.4);
      panel(kit,wx,wy,ww,wh,14);
      thaiRoof(kit, wx + ww / 2, wy - 48, ww * 0.65, 52, "#34202b", "#e6b856");
      for (let i = 0; i < 3; i++) {
        const lx = wx + 22 + i * 44;
        box(lx, wy + 24, 22, 34, storm ? "#8c6940" : "#ffd480", INK, 1.6);
        if (!storm) glow(lx + 11, wy + 40, 34, "rgba(255,196,95,0.28)");
      }
    }

    // Central Grand Hall & Guardian Lantern Spire!
    box(392, 232, 176, 150, "#54352e", INK, 2.6);
    panel(kit,392,232,176,150,16);
    box(450,101,60,63,"#6c4238",INK,2);
    panel(kit,450,101,60,63,12);
    box(420,162,120,69,"#853f35",INK,2);
    panel(kit,420,162,120,69,14);
    thaiRoof(kit, 480, 166, 118, 70, "#3b2230", "#f3c766");
    thaiRoof(kit, 480, 122, 74, 48, "#2e1a29", "#f8d47c");
    // Guardian Lantern Beacon at very top!
    const beaconCol = storm ? "rgba(255,160,90,0.25)" : "rgba(255,222,124,0.65)";
    glow(480, 94, storm ? 60 : (shot.prop === "star_clear" ? 185 : 120), beaconCol);
    box(468, 76, 24, 34, storm ? "#8f6a44" : "#fff0b2", INK, 2);
    thaiRoof(kit, 480, 48, 28, 30, "#3b2230", "#ffd97d");
    // Tall glowing arched hall windows
    for (const gx of [420, 466, 512]) {
      box(gx, 268, 28, 66, storm ? "#7a5e3c" : "#ffdb8c", INK, 1.8);
    }
    for(const x of [277,321,365,577,621,665,420,466,512]){
      const big=x>=420&&x<=512,w=big?28:22,y=big?268:314,h=big?66:34;
      box(x+w/2-1,y,2,h,"#673a39");box(x,y+h*.4,w,2,"#673a39");
      box(x-4,y+h,w+8,4,"#b0794e",INK,1);
    }
    for(let i=0;i<5;i++)box(436-i*6,356+i*6,88+i*12,6,"#a76b4c",INK,1);
    for(const x of [243,556]){
      for(let j=0;j<13;j++)box(x+j*13,357,4,24,"#a96240",INK,1);
      box(x,354,161,5,"#f1bc69",INK,1.5);
    }
    if (!storm) glow(480, 300, 150, "rgba(255,192,90,0.32)");
    c.restore();

    // 4. Floating lanterns or Storm lightning/rain
    if (storm) {
      if (Math.sin(t * 17) > 0.88) {
        path("M620 0 L585 95 L612 105 L560 245", null, "#e4f2ff", 4);
        glow(585, 115, 160, "rgba(195,225,255,0.35)");
      }
      if (kit.rain) kit.rain(0, 0, W, H);
    } else {
      lanterns(kit, shot.prop === "star_clear" ? 30 : 18, 430, 420, 11, 0.85, 0.92);
    }

    // 5. Coconut-broom flyers (Act 3 flying class!)
    if (shot.prop === "broom_fly") {
      const a1 = t * 1.4;
      broomCharacter(kit, 480 + Math.cos(a1) * 260, 165 + Math.sin(a1 * 2) * 38, 0.72, "#2c4e75", -Math.sin(a1) >= 0 ? 1 : -1);
      broomCharacter(kit, 480 + Math.cos(a1 + 2.1) * 220, 195 + Math.sin(a1 * 2 + 1) * 32, 0.68, "#d88b48", -Math.sin(a1 + 2.1) >= 0 ? 1 : -1);
      broomCharacter(kit, 480 + Math.cos(a1 + 4.2) * 290, 145 + Math.sin(a1 * 2 + 2) * 36, 0.74, "#2a5d4b", -Math.sin(a1 + 4.2) >= 0 ? 1 : -1);
    }
  },

  great_hall(kit) {
    const { c, W, H, t, box, sky, oval, glow, path, floorGlow, shot } = kit;
    const dark = shot.prop === "hall_dark";

    // 1. Soaring Teakwood Great Hall interior
    box(0, 0, W, H, sky(0, H * 0.72, dark ? "#14121f" : "#261a24", dark ? "#221d2e" : "#442a28"));
    panel(kit,0,0,W,382,37);
    // Tall arched night windows on back wall
    for (const wx of [130, 415, 700]) {
      path(`M${wx} 320 L${wx} 125 Q${wx + 65} 55 ${wx + 130} 125 L${wx + 130} 320 Z`, dark ? "#151d33" : "#1d2948", INK, 3);
      if (dark && kit.rain) kit.rain(wx + 4, 95, 122, 220);
      // Lattice dividers
      box(wx + 63, 88, 4, 232, INK);
      box(wx, 195, 130, 4, INK);
    }
    // Carved teak pillars
    for (const px of [48, 305, 610, 868]) {
      box(px, 0, 44, 388, dark ? "#271a1c" : "#4a2c24", INK, 2.6);
      box(px + 8, 0, 6, 388, dark ? "rgba(120,90,90,0.12)" : "rgba(255,205,130,0.15)");
      panel(kit,px,82,44,300,22);
      for(let j=0;j<3;j++)box(px-4,350+j*10,52,7,"#986347",INK,1.5);
      // Golden Thai pillar capital
      box(px - 6, 68, 56, 14, dark ? "#7a5e34" : "#d9a646", INK, 2);
    }

    // 2. Polished teakwood hall floor
    box(0, 382, W, 158, sky(382, 540, dark ? "#24191c" : "#4d3126", dark ? "#140e12" : "#291815"));
    box(0, 382, W, 6, "#1f1210");
    if (!dark) {
      floorGlow(480, 438, 280, 56, "rgba(255,198,108,0.24)");
    }

    boards(kit);
    // 3. Suspended floating lanterns across ceiling (flickering/dim if hall_dark!)
    const lCount = dark ? 4 : 11;
    for (let i = 0; i < lCount; i++) {
      const lx = 90 + i * (780 / Math.max(1, lCount - 1));
      const ly = 58 + (i % 3) * 26 + Math.sin(t * 1.9 + i) * 5;
      const fl = dark ? (0.2 + 0.3 * Math.abs(Math.sin(t * 11 + i))) : 0.85;
      glow(lx, ly, 46, `rgba(255,200,98,${(0.36 * fl).toFixed(3)})`);
      path(`M${lx} 0V${ly-10}m0 18v10`,null,"#cb975e",1);
      box(lx - 7, ly - 10, 14, 18, dark ? "#9c723b" : "#ffda82", INK, 1.5);
    }

    // 4. Scene props inside Great Hall
    if (shot.prop === "sorting_garland" || shot.prop === "naga_aura") {
      // Golden Phan-Phum pedestal
      const px = shot.actors.length===1 && shot.actors[0].kind==="chai"?610:460, py = 368;
      path(`M${px - 36} ${py + 22} L${px - 18} ${py - 8} L${px + 18} ${py - 8} L${px + 36} ${py + 22} Z`, "#d9a43e", INK, 2.2);
      oval(px, py - 10, 34, 9, "#f5cc64", INK, 2);
      // Floating Sorting Jasmine Garland (มาลัยคัดสรร)
      const gy = 322 + Math.sin(t * 2.8) * 8;
      const naga = shot.prop === "naga_aura";
      glow(px, gy, naga ? 185 : 95, naga ? "rgba(95,235,255,0.52)" : "rgba(255,222,140,0.42)");
      oval(px, gy, 32, 32, null, "#fff9e8", 9);
      oval(px, gy, 32, 32, null, INK, 1.6);
      for(let i=0;i<24;i++){
        const a=i*Math.PI/12;
        oval(px+32*Math.cos(a),gy+32*Math.sin(a),5,5,i%6?"#fff4cf":"#db6751","#9e684f",1);
      }
      // 4 House Orbs orbiting the garland!
      const hCols = ["#46d8f0", "#f5c242", "#e85c4a", "#f2efe6"];
      for (let i = 0; i < 4; i++) {
        const a = t * 1.7 + i * Math.PI / 2;
        const ox = px + Math.cos(a) * (naga ? 86 : 62);
        const oy = gy + Math.sin(a) * (naga ? 30 : 22);
        glow(ox, oy, 26, naga ? "rgba(95,235,255,0.45)" : "rgba(255,220,140,0.35)");
        oval(ox, oy, 7, 7, hCols[i], INK, 1.4);
      }
    }
  },

  potion_lab(kit) {
    const { c, W, H, t, box, sky, oval, glow, path, floorGlow, contactShadow, shot } = kit;
    // 1. Warm dark wooden Thai herbal apothecary
    box(0, 0, W, H, sky(0, H * 0.72, "#1c1829", "#342736"));
    box(0, 384, W, 156, sky(384, 540, "#452e27", "#231614"));

    panel(kit,0,0,W,384,40);
    boards(kit);
    // Herb shelves along back wall
    for (const sy of [118, 206, 294]) {
      box(70, sy, 820, 12, "#57372a", INK, 2.2);
      const cols = ["#4fd9c2", "#f5b84c", "#c678f0", "#76d968", "#f06e6e"];
      for (let j = 0; j < 9; j++) {
        const jx = 104 + j * 88 + (sy % 23);
        const col = cols[(j + sy) % cols.length];
        glow(jx, sy - 20, 26, "rgba(255,220,150,0.14)");
        kit.at(jx,sy, .78+(j*7+sy)%4*.073);
        path("M-7 -38Q-7 -32 -15 -29L-15 -5Q-15 0 -10 0H10Q15 0 15 -5L15 -29Q7 -32 7 -38Z",sky(-38,0,"#eceacd82",col,"#433041"),INK,2);
        box(-13,-20,26,13,"#ecd3ab",INK,1);
        path("M-5 -10Q-6 -18 6 -18Q6 -11 -5 -10","#785134");
        oval(-9,-26,2,4,"#fffbeabb");
        box(-8,-44,16,7,"#b88761",INK,1.5);
        kit.end();


      }
    }

    // The workbench occludes the actors. Draw it in foreground.
  },

  storm_tower(kit) {
    const { c, W, H, t, box, sky, oval, glow, path, floorGlow, shot } = kit;
    const lit = shot.prop === "lantern_lit" || shot.prop === "tomyum_table";
    const charge = shot.prop === "wand_charge";

    // 1. Dramatic Tower Sky (Storm vs Radiant Starlight after spell!)
    box(0, 0, W, H, lit ? sky(0, H * 0.72, "#121a38", "#2b3e6e", "#5b557a") : sky(0, H * 0.72, "#0c0f1d", "#1b2138", "#2d334f"));
    if (lit) {
      for (let i = 0; i < 54; i++) {
        const sx = (i * 79.3) % W;
        const sy = 12 + ((i * 31.1) % 240);
        oval(sx, sy, 1.4, 1.4, "rgba(255,248,220,0.82)");
      }
      glow(760, 88, 160, "rgba(255,238,195,0.34)");
      oval(760, 88, 28, 28, "#f8f0d8");
      lanterns(kit, 16, 330, 320, 21, 0.75, 0.85);
    } else {
      // Storm clouds & occasional lightning bolt behind railing
      for (let i = 0; i < 7; i++) {
        oval(80 + i * 145 + Math.sin(t * 0.9 + i) * 14, 72 + (i % 2) * 24, 140, 48, "rgba(22,26,44,0.82)");
      }
      if (Math.sin(t * 15) > 0.9) {
        path("M720 0 L685 110 L712 120 L660 275", null, "#e8f4ff", 4.5);
        glow(690, 120, 180, "rgba(190,224,255,0.34)");
      }
      if (kit.shot.rain && kit.rain) kit.rain(0, 0, W, 385);
    }

    for(let i=0;i<6;i++){
      const x=10+i*175,y=282+(i%3)*16;
      box(x-65,y,130,375-y,"#242239");
      path(`M${x-85} ${y}q48 -8 85 -56q33 45 85 56Z`,"#191937");
      for(let k=-2;k<=2;k++)box(x+k*23-6,y+12,12,24,lit?"#e8a76599":"#79799860");
    }
    // 2. Wooden Tower Balustrade & Carved Corner Posts
    box(0, 294, W, 12, "#4a3028", INK, 2.4);
    box(0, 372, W, 10, "#3a241e", INK, 2);
    for (let x = 32; x < W; x += 38) {
      box(x, 306, 13, 66, "#402822", INK, 1.8);
    }
    for (const px of [44, 884]) {
      box(px, 120, 32, 266, "#4d3129", INK, 2.6);
      panel(kit,px,122,32,257,16);
      thaiRoof(kit, px + 16, 86, 34, 36, "#34202b", "#e6b856");
    }

    // 3. Wet Tower Wooden Deck Floor
    box(0, 382, W, 158, sky(382, 540, lit ? "#4e3429" : "#2f2429", lit ? "#291a16" : "#18131a"));
    boards(kit);
    if (lit) {
      floorGlow(480, 435, 290, 56, "rgba(255,212,118,0.34)");
    }

    // 4. Central Guardian Lantern Pedestal (x=480, y=346)
    const lx = 480, ly = 342;
    path(`M${lx - 42} ${ly + 42} L${lx - 26} ${ly - 22} L${lx + 26} ${ly - 22} L${lx + 42} ${ly + 42} Z`, "#4f3a34", INK, 2.6);
    box(lx - 32, ly - 32, 64, 12, "#c89b44", INK, 2);
    path("M450 327H510M445 367H515M441 376H519",null,"#c59857",3);
    path("M480 331L494 347L480 363L466 347Z","#bc7b47",INK,2);
    oval(480,347,5,7,"#ffdd86");
    // Glass lantern housing
    const flameA = lit ? 1.0 : (charge ? 0.35 : 0.14 + 0.16 * Math.abs(Math.sin(t * 14)));
    box(lx - 22, ly - 88, 44, 56, lit ? "#fff2b5" : `rgba(255,180,90,${(0.28 + 0.3 * flameA).toFixed(2)})`, INK, 2.4);
    for(const x of [461,495])box(x,255,4,55,"#bc7c42",INK,1);
    path("M467 277L478 260M467 285L482 262",null,"#fff8c790",2);
    thaiRoof(kit, lx, ly - 118, 38, 32, "#35212c", "#f3c766");
    if (lit) {
      glow(lx, ly - 60, 260, "rgba(255,216,112,0.58)");
      glow(lx, ly - 60, 110, "rgba(255,250,210,0.85)");
      path("M480 303Q461 294 483 264Q479 279 490 287Q497 297 480 303","#efa343",INK,1.4);
    } else {
      glow(lx, ly - 60, 68, `rgba(255,155,75,${(0.32 * flameA).toFixed(2)})`);
      oval(lx, ly - 54, 6 * flameA + 2, 10 * flameA + 3, "#ffbb55");
    }
  }
};

exports.foreground = (kit) => {
  const { c, W, H, t, shot, box, oval, glow, path, at, end, contactShadow, cueProgressOf } = kit;
  const p = shot.prop;
  if(shot.actors[0]?.linked){
    const [g]=shot.actors;
    const x=g.at[0]+(g.to[0]-g.at[0])*kit.u;
    const y=364+Math.sin(t*9)*4;
    path(`M${x+36} 338q16 29 49 ${y-338}Q${x+104} 366 ${x+132} 335`,null,INK,5);
    at(x+85,y,1,-.2);
    oval(-4,0,9,7,"#f3bb90",INK,2);
    path("M0 -5Q9 -10 12 0Q10 7 1 7L-4 2Q-6 -2 0 -1Z","#eda478",INK,1.6);
    end();
  }
  if(shot.set==="potion_lab"){
    const {floorGlow}=kit;
    // 2. Grounded wooden alchemy table + Bubbling Clay Pot (หม้อดินเผา)
    const cx = 484, cy = 367;
    floorGlow(cx, 440, 210, 44, "rgba(185,120,255,0.22)");
    contactShadow(cx, 450, 150, 16, 0.5);
    // Table legs & tabletop
    box(cx - 108, cy + 44, 18, 130, "#3b241c", INK, 2.2);
    box(cx + 90, cy + 44, 18, 130, "#3b241c", INK, 2.2);
    box(cx - 128, cy + 32, 256, 18, "#633f2e", INK, 2.5);
    // Glowing charcoal brazier under pot
    glow(cx, cy + 28, 70, "rgba(255,130,52,0.45)");
    oval(cx, cy + 28, 36, 10, "#ff8738", INK, 1.6);
    // Clay pot
    oval(cx, cy + 8, 52, 34, "#964a30", INK, 2.6);
    oval(cx, cy - 16, 46, 12, "#54d6a8", INK, 2.2);
    glow(cx, cy - 22, 110, shot.prop === "potion_boom" ? "rgba(218,125,255,0.58)" : "rgba(105,235,180,0.38)");
    // Floating lemongrass stalks & kaffir lime leaves
    path(`M${cx - 22} ${cy - 18} L${cx - 46} ${cy - 48}`, null, "#8fd66e", 5);
    oval(cx + 18, cy - 26 + Math.sin(t * 4) * 3, 12, 6, "#54b858", INK, 1.4);
    path("M438 372Q482 400 530 372M447 389Q482 407 521 389",null,"#ffcc8680",2);
    for(const x of [428,540])oval(x,366,9,7,null,"#c68955",4);
    // Rising potion bubbles
    for (let i = 0; i < 6; i++) {
      const bp = (t * 1.1 + i * 0.17) % 1;
      oval(cx - 24 + i * 10, cy - 22 - bp * 68, 4 + (i % 3) * 2, 4 + (i % 3) * 2, `rgba(185,255,220,${(1 - bp).toFixed(2)})`);
    }
  }
  if(shot.set==="sky_boat"){
    at(0,Math.sin(t*2.6)*5);
    path("M147 375Q405 386 675 374L636 416Q410 442 182 414Z",kit.sky(375,423,"#96563a","#492437"),INK,2.4);
    path("M155 380Q405 395 668 379M171 396Q400 423 649 397",null,"#f7b968",2);
    for(let i=0;i<16;i++)oval(192+i*28,391+11*Math.sin(i*.21),2.1,2.1,"#ffcd86",INK,1);
    end();
  }

  // Room props: glowing teak wand box & golden banana-leaf letter
  if (p === "wand_box") {
    const bx = 668, by = 313;
    box(bx-16,by+54,124,10,"#835744",INK,2);
    for(const x of [bx-9,bx+86])box(x,by+64,12,66,"#502d29",INK,2);
    glow(bx + 46, by + 6, 95, "rgba(255,212,115,0.48)");
    box(bx, by, 92, 54, "#593728", INK, 2.4);
    box(bx - 4, by - 12, 100, 16, "#6e4431", INK, 2.4);
    for(let x of [bx+8,bx+76]){
      box(x,by-10,7,62,"#b78a51",INK,1.3);
      for(let y of [-5,45])oval(x+3,by+y,2,2,"#ffe397");
    }
    // Golden light leaking out of chest seam
    box(bx + 4, by + 2, 84, 4, "#fff2b2");
    box(bx + 38, by - 4, 16, 18, "#e6b852", INK, 1.8);
  }
  if (p === "seal_closeup") {
    // Dramatic ECU of the folded banana-leaf envelope & glowing chofa gold wax seal!
    const lx = 480, ly = 315;
    glow(lx, ly, 165, "rgba(255,218,120,0.48)");
    box(lx - 118, ly - 72, 236, 144, "#4b8c48", INK, 3.2);
    path(`M${lx - 118} ${ly - 72} L${lx} ${ly + 14} L${lx + 118} ${ly - 72}`, "#3c753a", INK, 2.6);
    // Leaf veins
    for (let i = -80; i <= 80; i += 28) {
      path(`M${lx + i} ${ly + 70} L${lx + i * 0.7} ${ly + 24}`, null, "rgba(170,225,140,0.28)", 1.6);
    }
    // Gleaming golden chofa wax seal
    glow(lx, ly + 10, 62, "rgba(255,232,148,0.65)");
    oval(lx, ly + 10, 28, 28, "#f3c349", INK, 2.6);
    oval(lx, ly + 10, 21, 21, null, "#b87e1a", 1.8);
    path(`M${lx} ${ly + 22} Q${lx - 6} ${ly + 4} ${lx + 6} ${ly - 6} Q${lx + 6} ${ly + 8} ${lx + 3} ${ly + 22} Z`, "#fff4c2", INK, 1.2);
  }
  if (p === "magic_feast") {
    // Grounded teak feast table + floating boat noodles & glowing Thai iced tea!
    const tx = 480, ty = 404;
    box(tx - 165, ty + 24, 18, 120, "#3b241c", INK, 2.2);
    box(tx + 147, ty + 24, 18, 120, "#3b241c", INK, 2.2);
    box(tx - 190, ty + 8, 380, 18, "#6b4432", INK, 2.6);
    // Floating boat-noodle bowls
    for (let i = 0; i < 3; i++) {
      const bx = 365 + i * 115;
      const by = ty - 22 + Math.sin(t * 2.8 + i * 1.4) * 7;
      glow(bx, by, 42, "rgba(255,204,116,0.34)");
      path(`M${bx - 28} ${by} C${bx - 24} ${by + 20} ${bx + 24} ${by + 20} ${bx + 28} ${by} Z`, "#f2ece1", INK, 2);
      oval(bx, by, 27, 7, "#8c4a26", INK, 1.6);
      for(let n=-2;n<=2;n++)path(`M${bx+n*7-4} ${by}q5 -7 9 0`,null,"#ffd690",1.8);
      oval(bx+11,by-3,5,2.4,"#89ad4d");
      path(`M${bx-23} ${by+5}q23 9 46 0`,null,"#426789",2);
      // Rising noodle steam
      const sp = (t * 0.7 + i * 0.3) % 1;
      oval(bx + Math.sin(t * 3 + i) * 4, by - 12 - sp * 28, 4, 6, `rgba(255,248,232,${(Math.sin(sp * Math.PI) * 0.5).toFixed(2)})`);
    }
    // Glowing orange Thai Iced Tea (ชาเย็น)
    for (const gx of [422, 538]) {
      glow(gx, ty - 16, 44, "rgba(255,152,66,0.45)");
      box(gx - 12, ty - 30, 24, 38, "#f08535", INK, 2);
      box(gx - 10, ty - 28, 20, 9, "#fff4e0");
      path(`M${gx + 4} ${ty - 32} L${gx + 10} ${ty - 48}`, null, "#ffe296", 3);
    }
  }
  if (p === "potion_boom") {
    // Swirling purple-gold comedy smoke clouds filling the potion room
    for (let i = 0; i < 9; i++) {
      const cx = 310 + i * 52 + Math.sin(t * 2.1 + i) * 18;
      const cy = 200 + (i % 3) * 58 + Math.cos(t * 1.8 + i) * 14;
      const r = 42 + (i % 3) * 18;
      oval(cx, cy, r, r * 0.78, i % 2 ? "rgba(182,118,225,0.46)" : "rgba(218,162,250,0.38)");
    }
  }
  if (p === "tomyum_table") {
    // Grounded warm wooden table with Granny's steaming Tom-Yum pot & bowls!
    const bx = 480, by = 388;
    contactShadow(bx, 460, 120, 14, 0.45);
    box(bx - 78, by + 26, 16, 130, "#3b241c", INK, 2);
    box(bx + 62, by + 26, 16, 130, "#3b241c", INK, 2);
    box(bx - 96, by + 13, 192, 16, "#6c4836", INK, 2.4);
    glow(bx, by - 4, 120, "rgba(255,192,102,0.44)");
    // Steaming Tom-Yum clay pot
    oval(bx, by + 6, 36, 18, "#9c4a2e", INK, 2.2);
    oval(bx, by - 4, 34, 9, "#eb6936", INK, 1.8);
    for (const [ox, oy] of [[-12, -4], [0, -2], [11, -5]]) oval(bx + ox, by + oy, 3, 2, "#66b856");
    for (let i = 0; i < 3; i++) {
      const sp = (t * 0.6 + i * 0.33) % 1;
      const sx = bx - 14 + i * 14 + Math.sin(t * 2.4 + i) * 5;
      const sy = by - 14 - sp * 46;
      c.strokeStyle = `rgba(255,248,232,${(Math.sin(sp * Math.PI) * 0.55).toFixed(2)})`;
      c.lineWidth = 2.6;
      c.beginPath(); c.moveTo(sx, sy + 12); c.quadraticCurveTo(sx + 6, sy + 2, sx - 5, sy - 10); c.stroke();
    }
  }
};

function panel({box,path,sky},x,y,w,h,step){
  box(x,y,w,h,sky(y,y+h,"#120e23a8","#d882541c","#1b0c1c68"));
  for(let i=step;i<w;i+=step){
    box(x+i-2,y,2,h,"#180d216e");
    box(x+i,y,1,h,"#ffc98b60");
    const start=y+(i*37)%(h*.6);
    path(`M${x+i-5} ${start}q-4 ${h*.1} 0 ${h*.27}`,null,"#ffcc8b25",1);
  }
  for(const v of [y+5,y+h-11]){
    box(x,v,w,7,"#5c3938",INK,1);
    box(x,v,w,1.4,"#f0bd865c");
  }
}
function boards({path,box}){
  for(const y of [392,412,442,486]) {
    box(0,y,960,2,"#14091e80");box(0,y+2,960,1,"#ffd49838");
  }
  for(let x=-60;x<1080;x+=82)
    path(`M${x} 385l${(x-480)*.52} 155`,null,"#1d10245e",1.6);
}

exports.grip=({shot,path,oval,glow,sky,t,at,end},actor)=>{
  const cat=actor.kind==="som";
  if(actor.item==="leaf"){
    at(0,cat?19:-12,1,cat?.07:-.12);
    path("M-30 -19H30V19H-30Z",sky(-19,19,"#87ab53","#305340"),INK,2);
    for(let x=-25;x<30;x+=7)path(`M${x} 17l4 -16`,null,"#cce89155",1);
    path("M-30 -19L0 3L30 -19","#528759",INK,1.4);
    oval(0,3,7,7,"#fbc959",INK,1.5);oval(0,3,4,4,null,"#a86226",1);
    end();
    if(cat){path("M-7 -3Q0 4 7 -3",null,INK,2);return;}
  } else if(actor.item==="wand"){
    const bright=shot.prop==="wand_charge";
    at(0,0,1,bright?-.92:-.48);
    path("M-12 -3L59 -1L59 1L-12 4Z","#b17142",INK,1.5);
    path("M11 -3V3M15 -3V3",null,"#ffd483",2);
    const r=(t*1.8)%1;
    glow(59,0,bright?68+10*Math.sin(t*5):13,"#ffce6dbb");
    for(let i=0;i<(bright?9:1);i++){
      const v=(r+i/9)%1;
      oval(59+v*32*Math.cos(i*2.4),v*35*Math.sin(i*2.4),2-v,2-v,"#fff0b1");
    }
    end();
  } else return;
  path("M-8 1Q-9 -10 -3 -8L3 -5Q10 -8 8 0Q6 9 -4 6Z","#efac79",INK,1.6);
  path("M-5 -4Q0 -6 2 -1L-2 1",null,"#995040",1.2);
};
exports.underActor=({shot,path,at,end},actor)=>{
  if(shot.prop!=="broom_race")return;
  at(0,-31,1,-.11);
  path("M-102 -4H102V4H-102Z","#a76a38",INK,2);
  path("M-88 -5L-147 -20L-139 -3L-147 15L-88 5Z","#d89844",INK,2);
  for(let i=-2;i<=2;i++)path(`M-90 ${i*2}L-139 ${i*7}`,null,"#754126",1.5);
  path("M-95 -6V6M-90 -6V6",null,"#ffe28c",3);
  end();
};
