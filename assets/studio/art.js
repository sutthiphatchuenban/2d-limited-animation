const { Worker, isMainThread, workerData, parentPort } = require("worker_threads");
const os = require("os");
const mode = process.argv[2];
const res = ['preview','sets','draft','motion'].includes(mode) ? .5 : 2;
if (mode==='stream' || mode==='draft' || !isMainThread) console.log=console.error;
const { createCanvas, Path2D } = require("@napi-rs/canvas"),
  fs = require("fs");
const fonts = require("@napi-rs/canvas").GlobalFonts;
fonts.registerFromPath("Srisakdi-Bold.ttf", "Story");
fonts.registerFromPath("Mitr-Medium.ttf", "Dialog");
function tuft(x, y, h, f, edge, n = 24, wind = 0) {
  at(x, y);
  for (let i = 0; i < n; i++) {
    let a = (R() - 0.5) * h * 0.54,
      b = h * (0.32 + 0.68 * R()),
      d = (R() - 0.5) * b * 1.18 + wind * b,
      w = b * (0.01 + R() * 0.045);
    let q = "M" + a + " 0 q" + d * 0.18 + " " + -b * 0.83 + " " + d + " " + -b;
    path(
      q + " q" + (w - d * 0.8) + " " + b * 0.34 + " " + (w - d) + " " + b,
      f,
    );
    if (i % 3 === 0) path(q, null, edge, 0.52);
    if (i % 9 === 0) {
      at(a + d, -b, b / 93, Math.atan2(d, b) * 1.55);
      path("M0 3 Q-6 -12 1 -29 Q5 -17 0 3", edge);
      for (let j = 0; j < 15; j++)
        path(
          "M0 " + -j * 1.4 + " l" + (j % 2 ? 1 : -1) * (2 + R() * 5) + " -7",
          null,
          edge,
          0.8,
        );
      end();
    }
  }
  end();
}
function grove() {
  for (let j = 0; j < 3; j++) {
    let col = ["#454967", "#2d3b55", "#1a293e"][j];
    for (let i = 0; i < 58; i++) {
      let x = R() * W,
        y = 150 + j * 45 + R() * 50 + 27 * sin(x * 0.016);
      box(x, y, 4, 330 - y, col);
      for (let m = 0; m < 15; m++) {
        let a = x + R() * 73 - 36,
          b = y - R() * 49;
        oval(a, b, 12 + R() * 17, 9 + R() * 14, col);
        for (let h = 0; h < 18; h++)
          oval(
            a + R() * 40 - 20,
            b + R() * 23 - 18,
            R() * 5,
            R() * 4,
            h % 4 ? col : "#929cbc18",
          );
      }
    }
    for (let i = 0; i < 10; i++) glow(R() * W, 210 + j * 37, 155, "#b8cdee15");
  }
  for (let x of [22, 80, 798, 916]) {
    at(x, 325, 1, R() * 0.25 - 0.125);
    path(
      "M-23 0 Q-7 -177 -17 -350 L3 -351 Q-1 -85 20 0",
      "#111e33",
      "#50607b",
      1,
    );
    for (let j = 0; j < 12; j++) {
      let d = (R() - 0.5) * 383,
        y = -155 - R() * 175;
      path(
        "M0 " + y + " q" + d * 0.55 + " -15 " + d + " -135",
        null,
        "#121e32",
        4,
      );
      for (let i = 0; i < 80; i++) {
        let a = d + R() * 116 - 58,
          b = y - 120 + R() * 98 - 49;
        at(a, b, 1, R() * 3);
        oval(0, 0, 2 + R() * 4, 6 + R() * 11, i % 5 ? "#142139" : "#263653");
        end();
      }
    }
    end();
  }
  oval(622, 78, 29, 29, "#fff4ce");
  glow(622, 78, 235, "#fff7cf50");
}
function house() {
  for (let i = 0; i < 600; i++)
    box(73 + R() * 197, 187 + R() * 80, R() * 2, 4 + R() * 10, "#ffd1860e");
  for (let i = 0; i < 4; i++) box(119, 203 + i * 15, 73, 2, "#603e39");
  for (let i = 0; i < 2; i++) {
    box(94 + i * 101, 200, 21, 56, "#301f2b");
    for (let j = 0; j < 10; j++)
      box(95 + i * 101, 202 + j * 5, 19, 2, "#75453a");
  }
  box(66, 255, 216, 6, "#211d29");
  box(65, 257, 218, 1, "#ffbc75");
  box(51, 291, 246, 13, "#221d29");
  for (let i = 0; i < 20; i++) box(53 + i * 12, 265, 4, 31, "#29202c");
  box(48, 264, 251, 5, "#382a36");
  box(48, 264, 251, 1, "#ffa456");
  path("M37 182H308 M91 109H251L310 182", null, "#9391a2", 1.2);
  for (let j = 0; j < 8; j++)
    path(
      "M" + (92 - j * 7) + " " + (112 + j * 9) + "h" + (161 + j * 14),
      null,
      "#c1978533",
      1,
    );
  for (let x of [69, 269]) {
    box(x, 184, 5, 113, "#281e2b");
    box(x + 4, 189, 1, 105, "#c5804e");
  }
  glow(160, 220, 145, "#ff964654");
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 30; i++)
      tuft(
        i * 34,
        328,
        27 + R() * 46,
        j ? "#172738" : "#354556",
        j ? "#536579" : "#9c9391",
      );
}
function water() {
  box(0, 326, W, 120, sky(326, 420, "#172439", "#526589", "#233149"));
  for (let i = 0; i < 1600; i++) {
    let x = R() * W,
      y = R() * 83;
    box(
      x,
      327 + y,
      3 + R() * 39,
      0.3 + R() * 1.4,
      i % 2 ? "#0f1e3544" : "#95afc833",
    );
  }
  for (let x of [153, 622])
    for (let i = 0; i < 215; i++) {
      let y = R() * 78;
      box(
        x + (R() - 0.58) * (54 + y * 0.99),
        328 + y,
        3 + R() * 24,
        0.3 + R(),
        x === 153 ? "#ffac5660" : "#fff9d85a",
      );
    }
  for (let i = 0; i < 110; i++) {
    let x = R() * 960,
      y = 330 + R() * 45;
    if (Math.abs(x - 560) < 116) continue;
    oval(x, y, 11, 2.8, "#142335");
    oval(x, y - 1, 10, 2, "#3e595f");
    box(x - 6, y - 3, 10, 0.55, "#bac6a2");
  }
  for (let i = 0; i < 25; i++)
    tuft(i * 41, 429, 18 + R() * 23, "#172635", "#516075");
}
function bank() {
  for (let i = 0; i < 7; i++) {
    for (let x of [R() * 98 - 29, 870 + R() * 119])
      tuft(x, 563, 70 + R() * 182, "#0b1425", "#35405a", 34);
  }
  for (let i = 0; i < 31; i++)
    tuft(i * 32, 561, 25 + R() * 36, "#0b1527", "#283651");
}
const W = 960,
  H = 540;
let bg, front, room, overlay, out, capCanvas, capKey = null;
let c,
  seed = 92,
  t,
  u,
  k;
const { sin, cos, PI } = Math,
  R = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  ink = "#201728";
function draw(f, s, w) {
  if (f) {
    c.fillStyle = f;
    c.fill();
  }
  if (s) {
    c.strokeStyle = s;
    c.lineWidth = w || 2;
    c.stroke();
  }
}
function oval(x, y, a, b, f, s, w) {
  c.beginPath();
  c.ellipse(x, y, a, b, 0, 0, 7);
  draw(f, s, w);
}
function box(x, y, a, b, f, stroke, width=2) {
  c.fillStyle = f;
  c.fillRect(x, y, a, b);
  if(stroke){ c.strokeStyle=stroke; c.lineWidth=width; c.strokeRect(x,y,a,b); }
}
const pathCache = new Map();
function path(d, f, s, w) {
  let p = pathCache.get(d);
  if (!p) {
    p = new Path2D(d);
    if (pathCache.size < 4096) pathCache.set(d, p);
  }
  if (f) {
    c.fillStyle = f;
    c.fill(p);
  }
  if (s) {
    c.strokeStyle = s;
    c.lineWidth = w || 2;
    c.stroke(p);
  }
}
function at(x, y, z = 1, r = 0) {
  c.save();
  c.translate(x, y);
  c.scale(z, z);
  c.rotate(r);
}
function end() {
  c.restore();
}
function grad(g, ...a) {
  a.forEach((v, i) => g.addColorStop(i / (a.length - 1), v));
  return g;
}
function sky(y, h, ...a) {
  return grad(c.createLinearGradient(0, y, 0, h), ...a);
}
function transparentOf(col) {
  if (typeof col !== "string") return "rgba(0,0,0,0)";
  const s = col.trim();
  if (s.startsWith("#")) {
    if (s.length === 4 || s.length === 5) return s.slice(0, 4) + "0";
    return s.slice(0, 7) + "00";
  }
  const m = s.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
  if (m) return `rgba(${m[1]},${m[2]},${m[3]},0)`;
  return "rgba(0,0,0,0)";
}
function glow(x, y, r, col) {
  box(
    x - r,
    y - r,
    r * 2,
    r * 2,
    grad(c.createRadialGradient(x, y, 0, x, y, r), col, transparentOf(col)),
  );
}
function floorGlow(x, y, rx, ry, col) {
  if (rx <= 0 || ry <= 0) return;
  c.save();
  c.translate(x, y);
  c.scale(1, ry / rx);
  glow(0, 0, rx, col);
  c.restore();
}
function contactShadow(x, y, rx, ry, alpha = 0.48) {
  floorGlow(x, y, rx, ry, `rgba(12,10,20,${clamp(alpha).toFixed(3)})`);
}
function background() {
  c = bg.getContext("2d");
  box(0, 0, W, H, sky(0, 360, "#191a3b", "#495780", "#ad8292"));
  for (let i = 0; i < 170; i++) oval(R() * W, R() * 220, R(), 1, "#ffedd883");
  glow(622, 78, 170, "#ffffdf60");
  oval(622, 78, 31, 31, "#fff2d4");
  grove();

  for (let x of [90, 243]) box(x, 200, 12, 145, "#211e30");
  box(70, 164, 208, 111, "#493541");
  for (let x = 70; x < 278; x += 17) box(x, 166, 2, 107, "#2d2536");
  path("M34 182 L92 110 H250 L310 182Z", "#232137", "#171729", 5);
  for (let x = 94; x < 250; x += 12)
    path("M" + x + " 111l" + (x - 170) * 0.65 + " 68", null, "#353048", 3);
  box(119, 204, 73, 49, "#ffbf77");
  glow(154, 226, 113, "#ff983688");
  box(151, 203, 5, 52, ink);
  house();
  water();

  for (let y = 417; y < 541; y += 24) {
    box(0, y, W, 23, sky(y, y + 24, "#635464", "#373344"));
    for (let i = 0; i < 90; i++)
      box(R() * W, y + R() * 21, R() * 90, 1, "#15152949");
  }
  c = front.getContext("2d");
  bank();
}
const job = JSON.parse(
  fs.readFileSync("story.json", "utf8").replace(/^\uFEFF/, ""),
);
const portrait = job.aspect === '9:16';
const sw = portrait ? 540 : 960, sh = portrait ? 960 : 540;

function initCanvases(needBuiltin) {
  if (!out) {
    out = createCanvas(sw * res, sh * res);
    out.getContext("2d").scale(res, res);
  }
  if (needBuiltin && !bg) {
    bg = createCanvas(W * res, H * res);
    front = createCanvas(W * res, H * res);
    room = createCanvas(960 * res, 540 * res);
    for (let a of [room, bg, front]) a.getContext("2d").scale(res, res);
  }
}
function wood(x, y, w, h, f = "#553846") {
  box(x, y, w, h, f);
  box(x, y, w, 1.4, "#f3b48852");
  box(x, y + h - 3, w, 3, "#180f2377");
  for (let i = 0; i < Math.min(60, w / 3); i++)
    box(
      x + R() * w * 0.78,
      y + R() * h,
      R() * w * 0.21,
      R() * 2,
      i % 2 ? "#130c1a36" : "#efbe8a18",
    );
}
function build(needBuiltin = true) {
  initCanvases(needBuiltin);
  if (needBuiltin) {
    seed = 92;
    background();
    c = room.getContext("2d");
  box(0, 0, W, H, sky(0, 460, "#211b2d", "#573747", "#231c2d"));
  for (let j = 0; j < 24; j++) {
    let x = j * 42;
    box(x, 0, 2, 440, "#170f21");
    box(x + 2, 0, 1, 430, "#ffab6a41");
    for (let i = 0; i < 78; i++)
      box(
        x + R() * 42,
        R() * 420,
        1 + R(),
        R() * 65,
        i % 2 ? "#ffc9820a" : "#17091620",
      );
  }
  for (let y = 402; y < 550; y += 26) wood(0, y, 960, 26, "#493344");
  for (let x of [22, 470, 896]) {
    box(x, 0, 26, 425, "#221729");
    box(x + 4, 0, 2, 425, "#885958");
  }
  wood(0, 0, W, 24, "#291e30");
  wood(0, 385, W, 25, "#2d1c2c");
  for (let [x, y, w, h] of [
    [104, 34, 200, 114],
    [556, 68, 302, 244],
  ]) {
    box(x - 9, y - 9, w + 18, h + 18, "#1a1324");
    wood(x - 14, y - 12, w + 28, 13);
    wood(x - 18, y + h, w + 36, 18);
    box(x, y, w, h, "#192441");
  }
  // bedside altar and clock
  wood(355, 235, 113, 10);
  box(367, 147, 64, 86, "#b4804a");
  box(372, 152, 54, 76, "#392834");
  oval(400, 179, 17, 20, "#c29775");
  oval(400, 169, 17, 10, "#382935");
  oval(400, 214, 22, 12, "#735761");
  for (let x of [340, 454]) {
    box(x, 199, 6, 35, "#c89b6a");
    oval(x + 3, 195, 3, 7, "#ffe3a0");
    glow(x, 194, 48, "#ff9e3977");
  }
  oval(516, 148, 33, 33, "#241827", "#c99660", 3);
  oval(516, 148, 29, 29, "#e2c49b");
  for (let j = 0; j < 12; j++)
    oval(
      516 + 24 * cos((j * PI) / 6),
      148 + 24 * sin((j * PI) / 6),
      1.6,
      1.6,
      ink,
    );
  // bed posts and quilt base
  for (let x of [44, 443]) {
    box(x, 311, 19, 143, "#251827");
    oval(x + 9, 306, 15, 14, "#704334", ink);
  }
  wood(40, 368, 432, 38, "#573342");
  box(57, 326, 390, 42, "#ab8473");
  oval(150, 313, 91, 35, "#d3b59a", ink, 3);
  oval(152, 317, 70, 22, "#b99988");
  for (let i = 0; i < 12; i++) oval(88 + i * 11, 330, 2, 2, "#f5d9b4");
  // storage chest
  wood(605, 359, 207, 82, "#463042");
  wood(598, 347, 220, 24, "#71473f");
  for (let x of [628, 777]) box(x, 347, 11, 94, "#261f2a");
  box(695, 360, 26, 31, "#ae7a42");
  oval(708, 375, 4, 6, ink);
    glow(330, 234, 300, "#ffa33c42");
  }
  // Pre-bake vignette + grain onto a single static overlay canvas (source-over is associative).
  seed = 4201337;
  const grain = createCanvas(1000, 560);
  c = grain.getContext("2d");
  let m = c.createImageData(1000, 560);
  for (let i = 0; i < m.data.length; i += 4) {
    m.data[i] = m.data[i + 1] = m.data[i + 2] = R() * 255;
    m.data[i + 3] = 255;
  }
  c.putImageData(m, 0, 0);
  overlay = createCanvas(sw * res, sh * res);
  c = overlay.getContext("2d");
  c.setTransform(res, 0, 0, res, 0, 0);
  box(
    0,
    0,
    sw,
    sh,
    grad(
      c.createRadialGradient(sw / 2, sh / 2, 116, sw / 2, sh / 2, 550),
      "#100f2806",
      "#080619ab",
    ),
  );
  c.globalAlpha = 0.026;
  c.drawImage(grain, 0, 0, sw, sh);
  c.globalAlpha = 1;
}
function quilt() {
  at(0, 2.2 * sin(3 * t));
  path(
    "M183 319 Q212 265 267 294 Q304 270 371 305 Q438 294 449 366H175Z",
    sky(282, 368, "#61918c", "#265066"),
    ink,
    2,
  );
  for (let i = 0; i < 10; i++) {
    let x = 193 + 24 * i;
    path("M" + x + " 319l-7 44", null, "#d7b48855", 2);
  }
  for (let i = 0; i < 3; i++) box(191, 332 + i * 10, 245, 2, "#d7b4887a");
  path("M188 364Q190 306 228 292", null, "#bbbe9b", 9);
  end();
}
function hand(x, y, z, a) {
  at(x, y, z, a);
  path("M-220 -27H-40V26H-220Z", "#c97b43", ink, 3);
  box(-58, -26, 12, 52, "#e8a060");
  path(
    "M-39 -14 Q-8 -42 10 -26L18 -18Q51 -19 35 2Q30 33 -40 15Z",
    "#ecad81",
    ink,
    2.4,
  );
  path("M-9 -16 Q17 -4 19 -17", null, "#a85d53", 2);
  end();
}
const clamp = (x) => Math.min(1, Math.max(0, x)),
  ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
function rain(x, y, w, h) {
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  for (let i = 0; i < 86; i++) {
    let a =
        x + ((((i * 173.351 + Math.sin(i * 53) * 260 - t * 115) % w) + w) % w),
      b = y + ((i * 71.987 + 125 + Math.cos(i * 29) * 120 + t * 370) % h);
    path("M" + a + " " + b + "l-6 19", null, "#d1e6ff88", 1);
  }
  end();
}
function boy(x, y, z, walk, shock, back, kit) {
  let a = walk ? sin(t * 10) : 0;
  at(x, y, z);
  if(!actor.airborne)oval(0, 2, 83, 9, "#100f20aa");
  for (let i of [-1, 1]) {
    at(20 * i, -34, 1, a * i * 0.56);
    box(-7, 0, 14, 33, "#262039");
    oval(3, 30, 14, 6, "#171425");
    end();
  }
  at(0, -Math.abs(a) * 5 + sin(t * 3) * 1.6);
  box(-43, -54, 86, 30, "#292539");
  path(
    "M-49 -45Q-47 -145 0 -145Q49 -141 49 -46 Q7 -36 -49 -45",
    sky(-132, -40, "#d88b48", "#935034"),
    ink,
    3,
  );
  path("M-47 -53Q-45 -98 -36 -111", null, "#ffda91", 3);
  path("M-31 -124L39 -43", null, "#42283a", 9);
  oval(29, -62, 23, 17, "#704039", ink);
  if(!actor.linked)path("M-35 -104 Q-63 -85 -46 -55",null,ink,5);
  path("M37 -106 Q55 -72 81 -77", null, ink, 5);
  if(!actor.linked)oval(-46,-55,5,5,"#e4a078",ink);
  at(81,-77);
  oval(0,0,7,6,"#d69166",ink);
  if(actor.item && custom.grip)custom.grip(kit,actor);
  end();
  const mood = actor.mood || (shock ? "shock" : "calm");
  const isShock = mood === "shock";
  const headTilt = isShock ? -0.09 : mood === "curious" ? 0.08 : mood === "sad" ? -0.05 : 0.035 * sin(t * 3);
  at(0, -174, 1, headTilt);
  let hair =
    "M-73 6Q-86 -74 -14 -77Q71 -87 74 -16L70 22Q60 67 -10 59Q-72 54 -73 6";
  path(hair, sky(-80, 45, "#403049", "#21192d"), ink, 3);
  if (back) locks(0, 20, 1, false, true);
  if (!back) {
    path(
      "M-53 2 Q-51 -52 16 -54Q67 -53 73 10Q88 64 9 63Q-41 63 -52 31 C-80 31 -78 -5 -53 2",
      sky(-45, 63, "#b67060", "#f6b78a"),
      ink,
      2.6,
    );
    path(
      "M-59 8 Q-17 -2 -4 -34L-7 -13Q25 -15 41 -44L-4 -65L-62 -35Z",
      "#342438",
    );
    path("M-55 9 Q-67 2 -62 20 Q-54 15 -53 26", null, "#9b514a", 1.5);
    path(
      "M-49 14 Q-25 9 -7 -26L-11 -7Q21 -12 39 -37L38 -48L-52 -21Z",
      "#54273835",
    );

    glow(-3, 26, 20, "#ec644767");
    glow(53, 23, 18, "#ed72515a");
    path("M57 -26 Q72 -10 73 18", null, "#ffe0ab", 1.5);
    for (let idxE = 0; idxE < 2; idxE++) {
      const i = idxE === 0 ? 3 : 47;
      if (actor.sleep) {
        path("M" + (i - 6) + " 8q6 6 12 0", null, ink, 2);
        continue;
      }
      if (isShock) oval(i, 8, 14, 18, "#ffeddf", ink);
      if (mood === "happy" && !talking && t % 3 >= 0.12) {
        path("M" + (i - 4) + " 10q7 -6 14 0", null, ink, 2.2);
      } else {
        oval(i + 3, 8, 3.4, t % 3 < 0.12 ? 1 : (mood === "sad" ? 4.2 : 5), ink);
        if (t % 3 >= 0.12) oval(i + 4, 6, 1, 1, "#fff7eb");
      }
      if (mood === "sad") {
        path(idxE === 0 ? "M-6 -12q7 -1 14 -6" : "M38 -18q7 5 14 6", null, ink, 2);
      } else if (mood === "angry") {
        path(idxE === 0 ? "M-6 -16q7 4 14 7" : "M38 -9q7 -3 14 -7", null, ink, 2.3);
      } else if (mood === "curious") {
        path(idxE === 0 ? "M-6 -14q7 -3 15 -2" : "M38 -20q7 -7 15 -2", null, ink, 2);
      } else {
        path("M" + (i - 9) + " -16q7 -7 15 -3", null, ink, 2);
      }
      for (let j = 0; j < 3; j++)
        oval(i - 10 + j * 6, 26 + (j % 2) * 3, 1.4, 1.4, "#9f5347");
    }
    if (talking || (isShock && !speaking && !activeCue))
      oval(26, 37, 5, talking ? 4 + 7 * voiceLevel : 6.5, ink);
    else if (isShock) path("M20 38q6 -2 12 0", null, ink, 2);
    else if (mood === "sad") path("M18 40q7 -5 14 0", null, ink, 2);
    else if (mood === "angry") path("M18 39q7 -3 14 1", null, ink, 2.2);
    else if (mood === "curious") path("M20 37q5 1 10 -1", null, ink, 2);
    else if (mood === "happy") path("M15 35q9 8 19 -1", null, ink, 2.2);
    else path("M17 36q7 3 15 -1", null, ink);
  }
  if (actor.hat !== false) {
    path(
      "M-76 -19Q-78 -88 -7 -86Q56 -86 72 -38Q11 -56 -76 -19",
      sky(-86, -23, "#609397", "#255060"),
      ink,
      3,
    );
    path(
      "M-75 -18Q-2 -55 89 -29Q104 -38 69 -46Q-5 -69 -75 -30Z",
      "#457983",
      ink,
    );
    path("M-76 -24Q-72 -83 -12 -85", null, "#ffdeb0", 4);
    path(
      "M-70 -25 Q-6 -57 71 -39 M-21 -50 Q-16 -79 6 -85",
      null,
      "#223448",
      0.9,
    );
    path("M-64 -22 Q0 -50 78 -34", null, "#a8cabc", 0.7);
    path("M-33 -44 Q-32 -72 1 -85", null, "#a2cfcb", 0.8);
    oval(-50, -49, 10, 10, "#ffc96b", ink);
    path("M-55 -46 Q-50 -56 -44 -50 Q-48 -42 -55 -46", "#955431");
    path("M-56 -45l10 -5", null, "#ffe4a2", 1);
  }
  end();
  end();
  end();
}
function ghost(x, y, z) {
  at(x, y + 11 * sin(3 * t), z);
  glow(0, 27, 211, "#ff384baf");
  for (let i = -2; i <= 2; i++) {
    let d =
      "M0 27 q" +
      i * 33 +
      " 48 " +
      (i * 15 + sin(t * 5 + i) * 14) +
      " 86 t" +
      i * 12 +
      " " +
      (32 + 15 * cos(i + t * 4));
    path(d, null, "#4e102b", 9);
    path(d, null, "#fa5055", 4);
  }
  oval(0, 62, 22, 33, "#9e203e", ink);
  glow(0, 68, 73, "#ff733df1");
  path(
    "M-52 61Q-78 -71 0 -72Q70 -72 55 22Q58 51 93 74Q42 71 28 43L-27 42Q-51 77 -76 62Z",
    "#26162c",
    "#ff9172",
    3,
  );
  oval(-3, 0, 50, 51, sky(-47, 51, "#734054", "#ffb197"), ink);
  path(
    "M-55 13Q-65 -67 0 -66Q53 -67 52 -1Q20 -5 1 -40Q-7 -6 -55 13",
    "#70505b",
  );
  locks(-2, -4, 0.94, false);
  for (let i of [-24, 14]) {
    oval(i, 8, 8, 5, "#fffbd5");
    glow(i, 8, 23, "#ff481758");
    oval(i, 8, 1.4, 4, ink);
  }
  oval(-5, 30, 6, talking ? 3 + 6 * voiceLevel : 3, ink);
  for (let i = 0; i < 5; i++)
    oval(39 + 8 * cos(i * 1.257), -32 + 8 * sin(i * 1.257), 6, 6, "#fff2da");
  oval(39, -32, 5, 5, "#ffae42");
  end();
}
function granny(x, y, z, sleep = false) {
  at(x, y, z, sleep ? -0.31 : sin(t * 2) * 0.04);
  if (!sleep && !actor.headOnly) {
    path("M-41 171L-33 106H33L43 171Z", "#583043", ink);
    for (let j = 0; j < 4; j++) box(-36, 131 + j * 9, 73, 2, "#d59573");
    path(
      "M-46 119Q-48 31 0 29Q44 30 47 119Z",
      sky(44, 120, "#b26074", "#813f59"),
      ink,
      3,
    );
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 3; j++) {
        oval(i * 16 - 32, j * 16 + 73, 3, 4, "#ffc99480");
      }
    path("M-42 109Q-41 78 -31 67",null,"#ffddaa99",2);
    path("M-34 62Q-69 97 -30 108",null,ink,5);
    if(!actor.linked)path("M32 61Q64 96 16 108",null,ink,5);
  }
  oval(-39, -48, 29, 27, sky(-76, -23, "#aa8d86", "#4f3946", "#271d30"), ink);
  for (let j = 0; j < 6; j++)
    path(
      "M-65 -44 Q-62 " + (-81 + j * 3) + " -27 " + (-70 + j * 2),
      null,
      j % 2 ? "#3a223555" : "#ffdbab4a",
      1.4,
    );
  oval(0, -6, 65, 64, sky(-65, 35, "#a9908f", "#463243"), ink, 3);
  oval(0, 9, 56, 50, sky(-45, 55, "#b17363", "#f5c49e"), ink, 2);
  path(
    "M-59 11Q-61 -71 7 -60Q63 -57 58 2Q20 -5 8 -36Q-10 -4 -59 11",
    sky(-60, 0, "#b89e91", "#583f50"),
  );
  for(let i=0;i<4;i++)
    path(`M-53 ${-5-i*5}Q-16 ${-11-i*3} 7 -47`,null,"#ffe5cc45",1.25);
  path("M-51 14Q-20 6 8 -31Q20 -9 53 5",null,"#6e344428",5);
  path("M14 -68Q51 -63 61 -27",null,"#ffdda488",2.2);
  for(const side of [-1,1])glow(side*28,26,19,"#ed725159");
  const gMood = actor.mood || "calm";
  for (let idxE = 0; idxE < 2; idxE++) {
    const x = idxE === 0 ? -19 : 18;
    oval(x, 11, 18, 16, "#ffe3ce2a", "#623b39", 1.5);
    if (sleep) path("M" + (x - 6) + " 10q6 5 12 0", null, ink, 2);
    else if (gMood === "happy" && !talking) path("M" + (x - 5) + " 12q5 -5 10 0", null, ink, 2);
    else oval(x, 11, gMood === "shock" ? 4.4 : 3.3, gMood === "shock" ? 6 : 4.6, ink);
    if (gMood === "sad") path(idxE === 0 ? "M-27 -3q7 -2 14 -6" : "M10 -9q7 4 14 6", null, ink, 1.8);
    else if (gMood === "angry") path(idxE === 0 ? "M-27 -7q7 3 14 6" : "M10 -1q7 -3 14 -6", null, ink, 2);
    else if (gMood === "curious") path(idxE === 0 ? "M-27 -5q7 -3 14 -2" : "M10 -9q7 -6 14 -2", null, ink, 1.8);
    else path("M" + (x - 8) + " -5q6 -5 14 -2", null, ink, 1.7);
    if(!sleep && (gMood!=="happy" || talking))oval(x+1,9,1,1,"#fff7eb");
    path(`M${x-12} 3q4 -5 10 -5`,null,"#fff4d88c",1.2);
  }
  box(-3, 9, 6, 1.7, "#5f3837");
  if (talking) oval(-2, 36, 6, 2 + 5 * voiceLevel, "#752c3a");
  else if (gMood === "sad") path("M-8 38Q-2 33 5 38", null, ink, 2);
  else if (gMood === "angry") path("M-8 37L6 36", null, ink, 2);
  else if (gMood === "shock") oval(-2, 36, 4.5, 5.5, "#752c3a");
  else if (gMood === "curious") path("M-6 36Q-1 37 4 35", null, ink, 2);
  else path("M-9 35Q-2 42 6 34", null, ink, 2);
  flower(43, -32);
  end();
}
function flower(x, y) {
  for (let i = 0; i < 5; i++)
    oval(x + 8 * cos(i * 1.257), y + 8 * sin(i * 1.257), 6, 6, "#fff5df");
  oval(x, y, 5, 5, "#f8ae4a");
}
function drawCaptionBody() {
  if (portrait) {
    let lines = shot.caption || [shot.text];
    let y = lines.length===2 ? 736 : 764;
    box(0,626,sw,334,sky(626,960,"#07122500","#071225ca"));
    c.font="27px Dialog";
    c.fillStyle="#fff9e8"; c.shadowColor="#000"; c.shadowBlur=3*res;
    lines.forEach((line,i)=>safeText(line,270,y+i*39));
  } else {
    box(0, 389, sw, 151, sky(389, 540, "#06081700", "#060819ae"));
    c.font = "27px Dialog";
    c.shadowColor = "#040414";
    c.shadowBlur = 7 * res / 2;
    c.shadowOffsetY = 3 * res / 2;
    c.fillStyle = "#fff6e5";
    const rows=shot.cue ? shot.caption : [shot.text];
    rows.forEach((row,i)=>safeText(row,480,489-(rows.length-i-1)*37));
  }
}
function letters() {
  const alpha = (shot.cue && !shot.title) ? 1 : Math.min(1, u * 10, (1 - u) * 11);
  if (alpha <= 0) return;
  if (!shot.title && alpha >= 1) {
    const rows = portrait ? (shot.caption || [shot.text]) : (shot.cue ? shot.caption : [shot.text]);
    const key = (portrait ? "P|" : "L|") + rows.join("\n");
    const capY = portrait ? 626 : 389;
    const capH = portrait ? 334 : 151;
    if (capKey !== key) {
      if (!capCanvas) capCanvas = createCanvas(sw * res, capH * res);
      const prevC = c;
      c = capCanvas.getContext("2d");
      c.setTransform(res, 0, 0, res, 0, 0);
      c.clearRect(0, 0, sw, capH);
      c.save();
      c.translate(0, -capY);
      c.textAlign = "center";
      drawCaptionBody();
      c.restore();
      c = prevC;
      capKey = key;
    }
    c.drawImage(capCanvas, 0, capY, sw, capH);
    return;
  }
  c.save();
  c.textAlign = "center";
  c.globalAlpha = alpha;
  if (!shot.title) {
    drawCaptionBody();
  } else {
    at(sw/2, sh/2 - 25 + 7 * (1 - u) ** 3, portrait ? .69 : 1);
    glow(0, -4, 255, "#120e21f4");
    c.font = "bold 111px Story";
    c.shadowColor = "#0a0514";
    c.shadowBlur = 16 * res / 2;
    c.shadowOffsetY = 5 * res / 2;
    c.fillStyle = sky(-98, 29, "#fff4c9", "#ffdea5", "#bf6347");
    safeText(shot.title[0], 0, 0);
    c.shadowBlur = 6 * res / 2;
    c.font = "bold 53px Story";
    c.fillStyle = "#ffe3b4";
    safeText(shot.title[1] || "", 0, 66);
    if (shot.title[1] && c.measureText(shot.title[1]).width < 170)
      for (let s of [-1, 1]) {
        c.save();
        c.scale(s, 1);
        path(
          "M88 50 Q137 48 213 50 Q151 51 88 50 M112 50l7 -4 7 4 -7 4Z",
          "#e2aa76",
        );
        end();
      }
    end();
  }
  end();
}
// Soft secondary motion only at tips. Roots, parting and silhouette stay attached.
function locks(x, y, z, silver, short = false) {
  at(x, y, z);
  const drift = 1.3 * sin(t * 1.85 + 0.42);
  const mask = new Path2D(
    "M-58 10 Q-60 -69 6 -58 Q58 -56 57 0 Q20 -5 8 -36 Q-10 -4 -58 10",
  );
  c.save();
  c.clip(mask);
  let sheen = grad(
    c.createLinearGradient(0, -62, 10, -5),
    "#130f2512",
    "#ffdaa53d",
    "#ffd7ae04",
    "#18122a4f",
  );
  c.fillStyle = sheen;
  c.fill(mask);
  for (let side of [-1, 1]) {
    c.save();
    c.translate(8, -43);
    c.scale(side, side === 1 ? 0.84 : 1);
    for (let j = 0; j < 17; j++) {
      let b = j * 1.65 + sin(j * 6.7),
        h = 53 - 2.22 * b + 3 * sin(j * 5),
        a = 60 + 5 * cos(j * 3.82) + drift;
      let curve =
        "M" +
        (-5 + b * 0.28) +
        " " +
        -b * 0.84 +
        " Q" +
        (20 + b * 0.63) +
        " " +
        (45 - 2 * b) +
        " " +
        a +
        " " +
        h;
      let tint = j % 4 === 0 ? "#25152e48" : silver ? "#ffefd23a" : "#e7af9630";
      let g = grad(
        c.createLinearGradient(0, 0, 59, 0),
        "#00000000",
        tint,
        tint,
        "#00000000",
      );
      path(
        curve +
          " Q" +
          (21 + b * 0.65) +
          " " +
          (43 - 2 * b - (j % 4 === 0 ? 4 : 0)) +
          " " +
          (-5 + b * 0.28) +
          " " +
          -b * 0.84,
        g,
      );
    }
    end();
  }
  end();
  if (!short) {
    for (let j = 0; j < 2; j++) {
      path(
        "M" +
          (6 - j) +
          " -44 Q" +
          (-12 - j * 3) +
          " " +
          (-6 - j * 5) +
          " " +
          (-54 + j * 3 + drift) +
          " " +
          (10 - j * 4),
        null,
        silver ? "#533e43a6" : "#372137af",
        0.65,
      );
    }
    path("M-47 -39Q-66 -16 -53 14", null, "#553d45a8", 0.82);
  }
  end();
}
function safeText(text, x, y) {
  if (c.measureText(text).width > (portrait ? (shot.title ? 650 : 454) : 830))
    throw Error("Shorten text or split shot " + k + ": " + text);
  c.fillText(text, x, y);
}
let shot,
  actor,
  talking,
  speaking,
  activeCue,
  voiceLevel,
  local,
  env = [],
  smoothEnv = [],
  mouthOpen = [];
if (fs.existsSync("levels.json")) {
  env = JSON.parse(fs.readFileSync("levels.json"));
  smoothEnv = env.map((_, i) => {
    const a = env[Math.max(0, i - 1)] || 0;
    const b = env[i] || 0;
    const c_ = env[Math.min(env.length - 1, i + 1)] || 0;
    return (a + b + c_) / 3;
  });
  let open = false;
  for (let i = 0; i < smoothEnv.length; i++) {
    if (i % 3 === 0) {
      const v = smoothEnv[i];
      if (!open && v > 0.16) open = true;
      else if (open && v < 0.09) open = false;
    }
    mouthOpen[i] = open;
  }
}
function camEase(x, mode) {
  const v = clamp(x);
  if (mode === "linear") return v;
  if (mode === "in") return v * v;
  if (mode === "out") return 1 - (1 - v) * (1 - v);
  return ease(v);
}
const custom = require("./custom");
const brief=JSON.parse(fs.readFileSync('brief.json','utf8').replace(/^\uFEFF/,''));
const actionEngine=require('./motion')
const stageMotion=actionEngine.engine(job)
let witness=null
// Repaint the same actor without stage translation or camera. A controlled
// change of just the limb endpoints exposes a renderer ignoring the pose.
function verifyMark(draw,what){
 if(!witness){draw();return}
 const snapshot=()=>c.getImageData(0,0,c.canvas.width,c.canvas.height).data
 const before=snapshot()
 draw()
 const after=snapshot()
 for(let i=0;i<after.length;i++)if(Math.abs(after[i]-before[i])>8)return
 throw Error('Action BLOCK: missing visible '+what)
}
function witnessPose(kit,a,pose,talking){
 const world=c,oldSeed=seed
 const tile=createCanvas(240,240)
 function paint(q){
  c=tile.getContext('2d')
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,240,240)
  c.setTransform(.5,0,0,.5,120,205)
  seed=oldSeed
  characters.draw({...kit,c,motion:{...kit.motion,poses:{...kit.motion.poses,[a.kind]:q}}},a,talking)
  return Buffer.from(tile.data())
 }
 try{
  const real=paint(pose)
  const file='proof/actions/'+pose.event+'-'+kit.frame+'-'+a.kind+'.png'
  fs.writeFileSync(file,tile.toBuffer('image/png'))
  const delta={}
  for(const key of ['hands','feet']){
   const alt=paint({...pose,[key]:pose[key].map(([x,y])=>[x+16,y-17])})
   let pixels=0
   for(let j=0;j<real.length;j+=4)if(Math.abs(real[j+3]-alt[j+3])>16||Math.abs(real[j]-alt[j])>16)pixels++
   delta[key]=pixels
  }
  witness.push({id:pose.event,frame:kit.frame,name:a.kind,file,delta,pose})
 }finally{c=world;seed=oldSeed}
}
const registered=require('./players');
const characters=registered.createRenderer(brief,{
  boy:(kit,a)=>boy(0,0,1,a.walk,a.shock,a.back,kit),
  granny:(kit,a)=>granny(0,0,1,a.sleep),
  ghost:()=>ghost(0,0,1)
});
for(const item of job.shots)for(const a of item.actors)characters.route(a.kind);
// New projects opt into a Vent backdrop explicitly. Legacy stories keep their original sets.
function usesVentSet(name){
  return !portrait && (name==='room'||name==='pond') &&
    (!job.plan?.opening || Object.hasOwn(job.plan.ventSets||{},name));
}
if (process.argv[2]==='sets') {
  for (const s of job.shots) {
    if (usesVentSet(s.set)) continue;
    if (!Object.hasOwn(custom.sets || {},s.set) || typeof custom.sets[s.set] !== 'function')
      throw Error('Draw exports.sets.'+s.set+' in custom.js for '+job.aspect);
  }
  process.exit(0);
}
const speechAt = [];
const cuesById = {};
if (job.dialogue?.length && fs.existsSync('dialogue.json')) {
  for (const cue of JSON.parse(fs.readFileSync('dialogue.json','utf8'))) {
    for (let n=cue.start;n<cue.end;n++) speechAt[n]=cue;
    const id = cue.id || ('d' + String((cue.line ?? 0) + 1).padStart(2, '0'));
    if (!cuesById[id]) {
      cuesById[id] = { id, line: cue.line, speaker: cue.speaker, start: cue.lineStart ?? cue.start, end: cue.lineEnd ?? cue.end, text: cue.text, markers: cue.markers || {} };
    } else {
      cuesById[id].start = Math.min(cuesById[id].start, cue.start);
      cuesById[id].end = Math.max(cuesById[id].end, cue.end);
      cuesById[id].text += ' ' + cue.text;
      if (cue.markers) Object.assign(cuesById[id].markers, cue.markers);
    }
  }
}
let dissolveCanvas = null;
function renderScene(index, n, targetCanvas) {
  const W=sw,H=sh;
  shot = job.shots[index];
  const idx = shot.start + n;
  const cue = speechAt[idx];
  activeCue = cue && cue.speaker !== 'narrator' ? cue : null;
  if (cue) shot = {...shot, cue, text:cue.text, caption:cue.text.split('\n')};
  k = index;
  local = n / 60;
  u = n / Math.max(1, shot.frames - 1);
  t = idx / 60;
  seed = 231;
  c = targetCanvas.getContext("2d");
  c.setTransform(res,0,0,res,0,0);
  c.clearRect(0,0,W,H);
  c.save();
  c.lineCap = "round";
  let [x, y, z, destX = x, destY = y, destZ = z + 0.06] = shot.camera;
  let p = ease(u);
  let cp = camEase(u, shot.cameraEase);
  const camX = x + (destX - x) * cp;
  const camY = y + (destY - y) * cp;
  const camZ = z + (destZ - z) * cp;
  c.save();
  c.scale(camZ, camZ);
  c.translate(
    -Math.min(W - W / camZ, Math.max(0, camX - W / 2 / camZ)),
    -Math.min(H - H / camZ, Math.max(0, camY - H / 2 / camZ)),
  );
  const parallax = (depth = 1) => ({
    dx: (camX - W / 2) * (1 - depth),
    dy: (camY - H / 2) * (1 - depth),
  });
  let indoor = shot.set === "room";
  const builtin = usesVentSet(shot.set);
  if (builtin) c.drawImage(indoor ? room : bg, 0, 0, W, H);
  if (indoor && builtin) {
    for (let [a, b, w, h] of [
      [104, 34, 200, 114],
      [556, 68, 302, 244],
    ]) {
      c.drawImage(bg, 365*res, 20*res, 325*res, 248*res, a, b, w, h);
      if (shot.rain) rain(a, b, w, h);
    }
    let angle = ((shot.hour ?? 6) * PI) / 6;
    path(
      "M516 125V148l" + sin(angle) * 15 + " " + -cos(angle) * 15,
      null,
      ink,
      2,
    );
    if (shot.bed) quilt();
  } else if (builtin && shot.rain) rain(0, 0, W, H);
  const lineStart = cue ? (cue.lineStart ?? cue.start) : 0;
  const lineEnd = cue ? (cue.lineEnd ?? cue.end) : 1;
  const cueProgress = cue ? clamp((idx - lineStart) / Math.max(1, lineEnd - lineStart - 1)) : 0;
  const cueProgressOf = (id, offset = 0, span = 18, at = 'start') => {
    const ref = cuesById[id];
    if (!ref) return 0;
    let base = ref.start;
    if (at === 'end') base = ref.end;
    else if (typeof at === 'string' && at.startsWith('@')) {
      const mk = ref.markers?.[at.slice(1)];
      if (mk === undefined) return 0;
      base = mk;
    } else if (typeof at === 'number') {
      base = ref.start + Math.round((ref.end - ref.start) * clamp(at));
    }
    return clamp((idx - (base + offset)) / Math.max(1, span));
  };
  const motion=shot.set==='__design'?{poses:{},objects:[],active:[]}:stageMotion(shot,idx)
  const kit = {motion,W,H,rain,grip:custom.grip,speaker:cue?.speaker,level:smoothEnv[idx]||0,
    frame:idx,localFrame:n,cue:cue||null,cueId:cue?.id||null,cueProgress,cues:cuesById,cueProgressOf,
    markers:cue?.markers||{},parallax,floorGlow,contactShadow,
    c,
    shot,
    t,
    u,
    local,
    ease,
    oval,
    path,
    box,
    glow,
    wood,
    at,
    end,
    sky,
    hand,
    flower,
    tuft,
  };
  if (['high','low','top','pov'].includes(shot.angle)){
    const draw=custom.views?.[shot.set]?.[shot.angle];
    if(typeof draw!=='function') throw Error('Draw exports.views.'+shot.set+'.'+shot.angle+' for this perspective');
    draw(kit);
  } else if (!builtin) custom.sets[shot.set](kit);
  custom.background(kit);
  for (actor of shot.actors) {
    let [a, b, size] = actor.at,
      [ax, ay, az] = actor.to || actor.at;
    let move = actor.walk ? u : p;
    at(a + (ax - a) * move, b + (ay - b) * move, size + (az - size) * move);
    if (actor.flip) c.scale(-1, 1);
    if(custom.underActor) custom.underActor(kit,actor);
    voiceLevel = kit.level;
    speaking = cue ? cue.speaker !== 'narrator' && cue.speaker === (actor.speaker || actor.kind) : !!actor.speak;
    talking = speaking && (mouthOpen[idx] ?? voiceLevel > 0.14);
    const pose=motion.poses[actor.kind]
    if(witness&&pose)witnessPose(kit,actor,pose,talking)
    characters.draw(kit,actor,talking);
    end();
  }
  for(const obj of motion.objects){
    if(typeof custom.props?.[obj.id]!=='function')throw Error('Draw exports.props.'+obj.id+' in custom.js')
    at(...obj.center)
    verifyMark(()=>custom.props[obj.id](kit,obj),'prop '+obj.id+' f'+idx)
    end()
    for(const event of motion.active)if(event.prop===obj)for(const person of event.people){
      const pose=motion.poses[person.name]
      if(pose.grip<.98)continue
      at(person.x,person.y,person.z)
      if(person.dir<0)c.scale(-1,1)
      verifyMark(()=>characters.grip(kit,shot.actors.find(a=>a.kind===person.name),pose),'grip '+person.name+' f'+idx)
      end()
    }
  }
  custom.foreground(kit);
  if (builtin && !indoor) c.drawImage(front, 0, 0, W, H);
  if (shot.light) glow(...shot.light);
  end();
  c.drawImage(overlay, 0, 0, W, H);
  c.restore();
  return cue;
}
function frame(index, n) {
  const W=sw,H=sh;
  const rawShot = job.shots[index];
  const diss = index > 0 && rawShot.dissolve > 0 && n < rawShot.dissolve ? rawShot.dissolve : 0;
  if (diss > 0) {
    if (!dissolveCanvas) dissolveCanvas = createCanvas(W * res, H * res);
    const prevShot = job.shots[index - 1];
    renderScene(index - 1, prevShot.frames - 1, dissolveCanvas);
  }
  const cue = renderScene(index, n, out);
  c = out.getContext("2d");
  c.setTransform(res,0,0,res,0,0);
  c.save();
  if (diss > 0) {
    c.save();
    c.globalAlpha = 1 - ease((n + 1) / (diss + 1));
    c.drawImage(dissolveCanvas, 0, 0, W, H);
    c.restore();
  }
  if (rawShot.flash) {
    const fLen = Array.isArray(rawShot.flash) ? rawShot.flash[0] : rawShot.flash;
    const fCol = Array.isArray(rawShot.flash) ? (rawShot.flash[1] || "#ffffff") : "#ffffff";
    if (fLen > 0 && n < fLen) {
      c.save();
      c.globalAlpha = Math.pow(1 - n / fLen, 1.6) * 0.92;
      box(0, 0, W, H, fCol);
      c.restore();
    }
  }
  const fadeCol = rawShot.fadeColor || "#070812";
  if (rawShot.fadeIn > 0 && n < rawShot.fadeIn) {
    c.save();
    c.globalAlpha = 1 - ease(n / rawShot.fadeIn);
    box(0, 0, W, H, fadeCol);
    c.restore();
  }
  if (rawShot.fadeOut > 0 && n >= rawShot.frames - rawShot.fadeOut) {
    c.save();
    c.globalAlpha = ease((n - (rawShot.frames - rawShot.fadeOut) + 1) / rawShot.fadeOut);
    box(0, 0, W, H, fadeCol);
    c.restore();
  }
  if (shot.endStyle) require("./endcard")(c,sw,sh,u,shot);
  else if (shot.title || shot.text) letters();
  if (shot.title && cue) {
    shot = {...shot,title:null};
    letters();
  }
  c.restore();
}
function needsBuiltin(first, last) {
  if (portrait) return false;
  for (let i = 0; i < job.shots.length; i++) {
    const s = job.shots[i];
    if (s.start + s.frames <= first || s.start >= last) continue;
    if (usesVentSet(s.set)) return true;
    if (i > 0 && s.dissolve > 0) {
      const prev = job.shots[i - 1];
      if (usesVentSet(prev.set)) return true;
    }
  }
  return false;
}
function findShot(f) {
  let lo = 0, hi = job.shots.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const s = job.shots[mid];
    if (f < s.start) hi = mid - 1;
    else if (f >= s.start + s.frames) lo = mid + 1;
    else return mid;
  }
  throw Error("Frame out of range: " + f);
}
const PIX_FMT = process.env.PIX_FMT === "yuv420p" ? "yuv420p" : "rgba";
function rgbaToYuv420(rgba, dst, w, h) {
  const ySize = w * h;
  const uOff = ySize;
  const vOff = ySize + (ySize >> 2);
  let uvIdx = 0;
  for (let y = 0; y < h; y += 2) {
    const row0 = y * w;
    const row1 = row0 + w;
    for (let x = 0; x < w; x += 2) {
      const i0 = (row0 + x) << 2;
      const i1 = i0 + 4;
      const i2 = (row1 + x) << 2;
      const i3 = i2 + 4;
      const r0 = rgba[i0], g0 = rgba[i0 + 1], b0 = rgba[i0 + 2];
      const r1 = rgba[i1], g1 = rgba[i1 + 1], b1 = rgba[i1 + 2];
      const r2 = rgba[i2], g2 = rgba[i2 + 1], b2 = rgba[i2 + 2];
      const r3 = rgba[i3], g3 = rgba[i3 + 1], b3 = rgba[i3 + 2];
      dst[row0 + x] = ((66 * r0 + 129 * g0 + 25 * b0 + 128) >> 8) + 16;
      dst[row0 + x + 1] = ((66 * r1 + 129 * g1 + 25 * b1 + 128) >> 8) + 16;
      dst[row1 + x] = ((66 * r2 + 129 * g2 + 25 * b2 + 128) >> 8) + 16;
      dst[row1 + x + 1] = ((66 * r3 + 129 * g3 + 25 * b3 + 128) >> 8) + 16;
      const r = (r0 + r1 + r2 + r3 + 2) >> 2;
      const g = (g0 + g1 + g2 + g3 + 2) >> 2;
      const b = (b0 + b1 + b2 + b3 + 2) >> 2;
      dst[uOff + uvIdx] = ((-38 * r - 74 * g + 112 * b + 128) >> 8) + 128;
      dst[vOff + uvIdx] = ((112 * r - 94 * g - 18 * b + 128) >> 8) + 128;
      uvIdx++;
    }
  }
}
const WRITE_CHUNK = 512 * 1024;
function writeFrame(buf) {
  return new Promise((resolve, reject) => {
    let off = 0;
    const step = () => {
      while (off < buf.byteLength) {
        const end = Math.min(buf.byteLength, off + WRITE_CHUNK);
        const slice = buf.subarray(off, end);
        const isLast = end === buf.byteLength;
        off = end;
        const ok = process.stdout.write(slice, (err) => {
          if (err) reject(err);
          else if (isLast) resolve();
        });
        if (!ok && !isLast) {
          process.stdout.once("drain", step);
          return;
        }
      }
    };
    step();
  });
}
async function streamParallel(first, last, workerCount) {
  const pw = sw * res, ph = sh * res;
  const useYuv = PIX_FMT === "yuv420p" && (pw % 2 === 0) && (ph % 2 === 0);
  const frameBytes = useYuv ? (pw * ph * 3) / 2 : pw * ph * 4;
  const slotCount = workerCount * 4;
  const sab = new SharedArrayBuffer(slotCount * frameBytes);
  const slotViews = Array.from({ length: slotCount }, (_, i) =>
    new Uint8Array(sab, i * frameBytes, frameBytes)
  );
  const freeSlots = Array.from({ length: slotCount }, (_, i) => i);
  const idle = [];
  const ready = new Map();
  let nextDispatch = first;
  let nextWrite = first;
  let writing = false;
  let finished = false;

  await new Promise((resolve, reject) => {
    const workers = [];
    const fail = (err) => {
      if (finished) return;
      finished = true;
      for (const w of workers) w.terminate().catch(() => {});
      reject(err);
    };
    process.stdout.on("error", fail);

    const flush = async () => {
      if (writing || finished) return;
      writing = true;
      try {
        while (!finished && ready.has(nextWrite)) {
          const slot = ready.get(nextWrite);
          ready.delete(nextWrite);
          nextWrite++;
          await writeFrame(slotViews[slot]);
          freeSlots.push(slot);
          pump();
        }
        if (!finished && nextWrite === last) {
          finished = true;
          await Promise.all(workers.map((w) => w.terminate()));
          resolve();
        }
      } catch (err) {
        fail(err);
      } finally {
        writing = false;
      }
    };

    const pump = () => {
      if (finished) return;
      while (idle.length > 0 && freeSlots.length > 0 && nextDispatch < last) {
        const w = idle.pop();
        const slot = freeSlots.pop();
        const f = nextDispatch++;
        w.postMessage({ f, slot });
      }
    };

    for (let i = 0; i < workerCount; i++) {
      const w = new Worker(__filename, {
        workerData: { sab, frameBytes, first, last },
        argv: ["worker"],
      });
      w.on("message", ({ f, slot }) => {
        if (finished) return;
        ready.set(f, slot);
        idle.push(w);
        flush();
        pump();
      });
      w.on("error", fail);
      w.on("exit", (code) => {
        if (!finished && code !== 0) fail(new Error("Worker exited with code " + code));
      });
      workers.push(w);
      idle.push(w);
    }
    pump();
  });
}
if (!isMainThread) {
  const { sab, frameBytes, first, last } = workerData;
  const pw = sw * res, ph = sh * res;
  const useYuv = PIX_FMT === "yuv420p" && (pw % 2 === 0) && (ph % 2 === 0);
  build(needsBuiltin(first, last));
  const sabView = new Uint8Array(sab);
  parentPort.on("message", ({ f, slot }) => {
    const i = findShot(f);
    frame(i, f - job.shots[i].start);
    const rgba = out.data();
    if (useYuv) rgbaToYuv420(rgba, sabView.subarray(slot * frameBytes, (slot + 1) * frameBytes), pw, ph);
    else sabView.set(rgba, slot * frameBytes);
    parentPort.postMessage({ f, slot });
  });
} else {
  if (mode === 'still') {
    const s = job.shots[Number(process.argv[3])], n = Number(process.argv[4]);
    if (!s || !Number.isInteger(n) || n < 0 || n >= s.frames) throw Error("Invalid still shot/frame");
  }
  async function main() {
    if(mode==="design"){
      build(false);
      speechAt.length=0;
      custom.sets.__design=({box,W,H})=>box(0,0,W,H,'#d9c7ad');
      custom.background=()=>{};
      custom.foreground=()=>{};
      const ids=[...new Set(job.shots.flatMap(s=>s.actors.map(a=>a.kind)))];
      fs.mkdirSync('proof/design',{recursive:true});
      const saved=job.shots[0];
      for(const id of ids){
        const human=['braids','bob','elder','curl'].includes(registered.cast[id]?.rig);
        const samples=['calm','happy','sad','shock'].map(mood=>({mood}));
        if(human){
          for(const view of ['threeQuarter','side','rearThreeQuarter','rear']){
            for(const flip of [false,true])samples.push({view,flip,mood:'calm',pitch:view==='threeQuarter'?(flip?-.55:.55):0});
          }
        }else{
          for(const flip of [false,true])for(const alt of [false,true])
            samples.push({flip,back:id==='boy'&&alt,walk:alt&&id!=='granny',sleep:id==='granny'&&alt,mood:alt?'curious':'calm'});
        }
        const refY=samples.length/4*430;
        const board=createCanvas(960,refY+270),dc=board.getContext('2d');
        for(const [index,sample] of samples.entries()){
          const col=index%4,row=Math.floor(index/4);
          const center=id==='granny'?.43:id==='ghost'?.48:.82;
          job.shots[0]={start:0,frames:120,set:'__design',camera:[sw/2,sh/2,1,sw/2,sh/2,1],actors:[
            {kind:id,at:[sw/2,sh*center,sh/540*1.1],...sample}],fx:[],text:''};
          renderScene(0,60,out);
          dc.save();dc.translate(col*240,row*430);
          dc.fillStyle='#d9c7ad';dc.fillRect(0,0,240,430);
          const sourceW=Math.min(sw,sh*240/390),width=390*sourceW/sh;
          dc.drawImage(out,(sw-sourceW)/2*res,0,sourceW*res,sh*res,(240-width)/2,0,width,390);
          const label=sample.view|| (sample.back?'back':sample.sleep?'sleep':sample.mood);
          dc.fillStyle='#1d2231';dc.font='15px sans-serif';dc.fillText(id+' '+label+(sample.flip?' L':''),8,413,224);
          dc.restore();
        }
        for(const [col,ref] of ['guide/vent/shot-6.jpg','guide/vent/shot-21.jpg'].entries()){
          const b=fs.readFileSync(ref);
          const im=await require('@napi-rs/canvas').loadImage(b);
          dc.drawImage(im,col*480,refY,480,270);
        }
        fs.writeFileSync('proof/design/'+id+'.png',board.toBuffer('image/png'));
      }
      fs.writeFileSync('proof/design/renderers.json',JSON.stringify(characters.report(),null,2));
      job.shots[0]=saved;
      return;
    }
    if(mode==="draft"){
      build(needsBuiltin(0,job.frames));
      for(let f=0;f<job.frames;f+=5){
        const i=findShot(f);
        frame(i,f-job.shots[i].start);
        await writeFrame(out.data());
      }
      return;
    }
    if (mode === "stream") {
      const first = Number(process.argv[3] || 0), last = Number(process.argv[4] || job.frames);
      const envW = process.env.WORKERS !== undefined ? Number(process.env.WORKERS) : 1;
      const workerCount = Number.isFinite(envW) ? Math.max(1, Math.min(os.cpus().length, Math.floor(envW))) : 1;
      if (workerCount > 1 && last - first >= 16) {
        await streamParallel(first, last, workerCount);
        return;
      }
      build(needsBuiltin(first, last));
      const pw = sw * res, ph = sh * res;
      const useYuv = PIX_FMT === "yuv420p" && (pw % 2 === 0) && (ph % 2 === 0);
      const yuvBuf = useYuv ? new Uint8Array((pw * ph * 3) / 2) : null;
      for (const [i, s] of job.shots.entries()) {
        for (let n = Math.max(0, first - s.start); n < Math.min(s.frames, last - s.start); n++) {
          frame(i, n);
          const rgba = out.data();
          if (useYuv) {
            rgbaToYuv420(rgba, yuvBuf, pw, ph);
            await writeFrame(yuvBuf);
          } else {
            await writeFrame(rgba);
          }
        }
      }
      return;
    }
    if(mode==='motion'){
      build(needsBuiltin(0,job.frames))
      fs.mkdirSync('proof/actions',{recursive:true})
      const plan=actionEngine.inspect(job)
      const frames=new Set()
      witness=[]
      for(const row of plan.samples){
        if(frames.has(row.frame))continue
        frames.add(row.frame)
        renderScene(row.shot,row.frame-job.shots[row.shot].start,out)
      }
      fs.writeFileSync('proof/actions/poses.json',JSON.stringify(witness))
      return
    }
    if (mode === "still") {
      const i = Number(process.argv[3]), n = Number(process.argv[4]);
      const s = job.shots[i];
      build(needsBuiltin(s.start, s.start + s.frames));
      frame(i, n);
      fs.writeFileSync("detail.png", out.toBuffer("image/png"));
      return;
    }
    build(needsBuiltin(0, job.frames));
    for (const [i, s] of job.shots.entries()) {
      let samples = mode === "preview" ? s.previewFrames : null;
      if (samples) {
        for (const [j, q] of samples.entries()) {
          let n = q;
          frame(i, n);
          const bytes = Buffer.from(out.data());
          frame(i, n);
          if (!bytes.equals(out.data()))
            throw Error("Non-repeatable drawing in shot " + i);
          fs.writeFileSync(
            "proof/" + i + "-" + j + ".png",
            out.toBuffer("image/png"),
          );
        }
      } else if (mode === "probe") {
        const n = s.previewFrames[1];
        frame(i, n);
        if (out.data().length !== sw * sh * 16) throw Error("RGBA size in shot " + i);
        fs.writeFileSync("proof/probe-" + i + ".png", out.toBuffer("image/png"));
      } else throw Error("Use preview, still or stream");
    }
  }
  main().catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
}
