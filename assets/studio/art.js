const { Worker, isMainThread, workerData, parentPort } = require("worker_threads");
const os = require("os");
const visual = require('./visual');
const mode = process.argv[2];
const res = ['preview','sets','draft','motion'].includes(mode) ? .5 : 2;
if (mode==='stream' || mode==='draft' || !isMainThread) console.log=console.error;
const { createCanvas, Path2D } = require("@napi-rs/canvas"),
  fs = require("fs");
const fonts = require("@napi-rs/canvas").GlobalFonts;
fonts.registerFromPath("Srisakdi-Bold.ttf", "Story");
fonts.registerFromPath("Mitr-Medium.ttf", "Dialog");
const W = 960,
  H = 540;
let overlay, out, capCanvas, capKey = null;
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
const job = JSON.parse(
  fs.readFileSync("story.json", "utf8").replace(/^\uFEFF/, ""),
);
const portrait = job.aspect === '9:16';
const sw = portrait ? 540 : 960, sh = portrait ? 960 : 540;

function initCanvases() {
  if (!out) {
    out = createCanvas(sw * res, sh * res);
    out.getContext("2d").scale(res, res);
  }
}
function wood(x, y, w, h, f = "#553846") {
  const prevSeed = seed;
  seed = (Math.abs(Math.floor(x * 31 + y * 17 + w * 7 + h * 13)) % 2147483640) || 92;
  box(x, y, w, h, f);
  box(x, y, w, 1.6, "#f6c99950");
  box(x, y + h - 3, w, 3, "#140b1d78");
  const n = Math.min(60, Math.max(4, Math.floor(w / 3)));
  for (let i = 0; i < n; i++)
    box(
      x + R() * w * 0.78,
      y + R() * h,
      R() * w * 0.21,
      0.7 + R() * 1.6,
      i % 2 ? "#130c1a36" : "#efbe8a1c",
    );
  seed = prevSeed;
}
function bevel(x, y, w, h, fill, stroke = ink, lw = 2.6, rivets = false) {
  box(x, y, w, h, fill);
  box(x + 1, y + 1, Math.max(0, w - 2), Math.min(4, h * 0.18), "rgba(255,232,188,0.28)");
  box(x + 1, y + 1, Math.min(3, w * 0.08), Math.max(0, h - 2), "rgba(255,232,188,0.12)");
  box(x + 1, y + h - Math.min(5, h * 0.22), Math.max(0, w - 2), Math.min(5, h * 0.22), "rgba(12,7,22,0.34)");
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = lw;
    c.strokeRect(x, y, w, h);
  }
  if (rivets && w >= 24 && h >= 24) {
    const pad = Math.min(9, w * 0.14, h * 0.14);
    for (const [rx, ry] of [[x + pad, y + pad], [x + w - pad, y + pad], [x + pad, y + h - pad], [x + w - pad, y + h - pad]]) {
      oval(rx, ry, 3.2, 3.2, "#c68944", stroke || ink, 1.3);
      oval(rx - 0.9, ry - 0.9, 1.1, 1.1, "#fff1ca");
    }
  }
}
function brickWall(x, y, w, h, base = "#8a3f38", mortar = "#2d161b", rows = 5, cols = 3) {
  box(x, y, w, h, mortar);
  const rh = h / rows;
  const cw = w / cols;
  const gap = Math.max(1.6, Math.min(3, rh * 0.12));
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  for (let r = 0; r < rows; r++) {
    const shift = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const bx = x + col * cw + shift + gap * 0.5;
      const by = y + r * rh + gap * 0.5;
      const bw = cw - gap;
      const bh = rh - gap;
      const hash = ((r * 37 + (col + 5) * 19) % 7) - 3;
      box(bx, by, bw, bh, base);
      if (hash > 0) box(bx, by, bw, bh, `rgba(255,214,172,${(hash * 0.032).toFixed(3)})`);
      else if (hash < 0) box(bx, by, bw, bh, `rgba(18,8,20,${(-hash * 0.045).toFixed(3)})`);
      box(bx, by, bw, Math.min(2.2, bh * 0.18), "rgba(255,226,188,0.22)");
      box(bx, by + bh - Math.min(2.8, bh * 0.22), bw, Math.min(2.8, bh * 0.22), "rgba(18,8,20,0.34)");
    }
  }
  c.restore();
  c.strokeStyle = ink;
  c.lineWidth = 2.2;
  c.strokeRect(x, y, w, h);
}
function blush(x, y, rx = 13, ry = 7, col = "rgba(241,105,76,0.44)") {
  floorGlow(x, y, rx, ry, col);
}
function ear(x, y, side = -1, skin = "#eba980", stroke = ink, fold = "#a95c4d") {
  c.save();
  c.translate(x, y);
  c.scale(side < 0 ? 1 : -1, 1);
  c.lineCap = "round";
  c.lineJoin = "round";
  path("M3 -10 C-9 -12 -14 -2 -11 7 C-8 14 0 14 4 10 Z", skin);
  path("M1 -10 C-9 -11 -13 -2 -10 6 C-8 13 -1 13 3 10", null, stroke, 2.3);
  path("M-2 -5 C-7 -4 -8 2 -4 6", null, fold, 1.7);
  c.restore();
}
function hairSheen(d, col = "rgba(255,228,186,0.36)", w = 5) {
  c.save();
  c.lineCap = "round";
  c.lineJoin = "round";
  path(d, null, col, w);
  path(d, null, "rgba(255,248,228,0.28)", Math.max(1.4, w * 0.42));
  c.restore();
}
function rim(d, col = "rgba(255,216,154,0.48)", w = 2.6) {
  c.save();
  c.lineCap = "round";
  c.lineJoin = "round";
  path(d, null, col, w);
  c.restore();
}
function mist(x, y, w, h, col = "rgba(182,208,242,0.18)") {
  const tr = transparentOf(col);
  box(x, y, w, h, grad(c.createLinearGradient(0, y, 0, y + h), tr, col, tr));
}
function sunbeam(x1, y1, x2, y2, w1, w2, col = "rgba(255,238,188,0.18)") {
  c.save();
  const g = c.createLinearGradient(x1, y1, x2, y2);
  g.addColorStop(0, col);
  g.addColorStop(0.65, col);
  g.addColorStop(1, transparentOf(col));
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x1 - w1 / 2, y1);
  c.lineTo(x1 + w1 / 2, y1);
  c.lineTo(x2 + w2 / 2, y2);
  c.lineTo(x2 - w2 / 2, y2);
  c.closePath();
  c.fill();
  c.restore();
}
function eye(x, y, opts = {}) {
  const { mood = "calm", blink = false, gaze = 0, lookY = 0, ink: col = ink, size = 1, sclera = "#fff8ea", iris = "#231728" } = opts;
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.lineCap = "round";
  c.lineJoin = "round";
  if (blink) {
    path("M-7 0 Q0 4.5 7 0", null, col, 2.6);
  } else if (mood === "happy") {
    path("M-7.5 2 Q0 -6.5 7.5 2", null, col, 2.8);
  } else if (mood === "shock") {
    oval(0, 0, 7.6, 8.6, sclera, col, 2.2);
    oval(gaze * 1.4, lookY * 1.2, 3.1, 3.6, iris);
    oval(gaze * 1.4 - 1.2, lookY * 1.2 - 1.4, 1.3, 1.3, "#ffffff");
  } else {
    oval(0, 0, 6.4, 7.2, sclera, col, 1.9);
    const px = clamp(gaze + 0.5) * 3 - 1.5;
    const py = clamp(lookY + 0.5) * 2.4 - 1.2;
    oval(px, py, 4.0, 4.8, iris);
    oval(px - 1.5, py - 1.8, 1.7, 1.7, "#ffffff");
    oval(px + 1.4, py + 1.6, 0.9, 0.9, "rgba(255,244,218,0.85)");
    if (mood === "tired" || mood === "sad") {
      path("M-7.5 -2 Q0 -4.5 7.5 -1 L7.5 -8 L-7.5 -8 Z", "rgba(235,169,128,0.88)");
      path("M-7.5 -2 Q0 -4.5 7.5 -1", null, col, 2.3);
    } else {
      path("M-7 -4.6 Q0 -8.4 7 -4.4", null, col, 2.3);
    }
  }
  c.restore();
}
function mouth(x, y, opts = {}) {
  const { mood = "calm", talking = false, level = 0, ink: col = ink, cavity = "#5b1e29", tongue = "#f19892", teeth = "#fff6e8", size = 1 } = opts;
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.lineCap = "round";
  c.lineJoin = "round";
  if (talking) {
    const open = 4.6 + clamp(level) * 5.8;
    const rx = 6.2 + clamp(level) * 2.4;
    oval(0, open * 0.28, rx, open, cavity, col, 2.2);
    path(`M${(-rx * 0.62).toFixed(1)} ${(open * 0.68).toFixed(1)} Q0 ${(open * 0.18).toFixed(1)} ${(rx * 0.62).toFixed(1)} ${(open * 0.68).toFixed(1)} Q0 ${(open * 1.18).toFixed(1)} ${(-rx * 0.62).toFixed(1)} ${(open * 0.68).toFixed(1)} Z`, tongue);
    if (open > 6.5) path(`M${(-rx * 0.55).toFixed(1)} ${(-open * 0.42).toFixed(1)} Q0 ${(-open * 0.2).toFixed(1)} ${(rx * 0.55).toFixed(1)} ${(-open * 0.42).toFixed(1)}`, null, teeth, 2.0);
  } else if (mood === "happy") {
    path("M-9 -1 Q0 10.5 9 -1 Q0 1.2 -9 -1 Z", cavity, col, 2.2);
    path("M-5 3.6 Q0 1.4 5 3.6 Q0 7.4 -5 3.6 Z", tongue);
    path("M-6.4 -0.4 Q0 1.2 6.4 -0.4", null, teeth, 2.1);
  } else if (mood === "shock") {
    oval(0, 2.5, 5.2, 6.2, cavity, col, 2.2);
    oval(0, 5.2, 3.0, 2.1, tongue);
  } else if (mood === "sad" || mood === "worried" || mood === "angry") {
    path("M-7 3.5 Q0 -2.2 7 3.5", null, col, 2.5);
  } else {
    path("M-7.5 0 Q0 5.5 7.5 0", null, col, 2.5);
  }
  c.restore();
}
function build() {
  initCanvases();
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
const characters=registered.createRenderer(brief);
for(const item of job.shots)for(const a of item.actors)characters.route(a.kind);
if (process.argv[2]==='sets') {
  for (const s of job.shots) {
    visual.resolve(s.lighting,brief.visualStyle);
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
function applyGrade(grade, W, H, idx) {
  c.save();
  if (grade === "flashback") {
    c.globalCompositeOperation = "color";
    box(0, 0, W, H, "rgba(196,148,88,0.42)");
    c.globalCompositeOperation = "screen";
    box(0, 0, W, H, "rgba(182,126,56,0.14)");
    c.globalCompositeOperation = "source-over";
    box(
      0,
      0,
      W,
      H,
      grad(
        c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.24, W / 2, H / 2, Math.max(W, H) * 0.64),
        "rgba(32,16,8,0)",
        "rgba(32,16,8,0.52)",
      ),
    );
    // Subtle deterministic vintage film dust & inner memory border
    const tick = Math.floor(idx / 4);
    for (let i = 0; i < 3; i++) {
      const sx = ((tick * 137 + i * 311) % (W - 40)) + 20;
      box(sx, 0, 1, H, "rgba(255,232,184,0.06)");
    }
    c.strokeStyle = "rgba(255,222,162,0.22)";
    c.lineWidth = 2;
    c.strokeRect(14, 14, W - 28, H - 28);
  } else if (grade === "dream") {
    c.globalCompositeOperation = "screen";
    box(0, 0, W, H, "rgba(186,204,255,0.16)");
    c.globalCompositeOperation = "source-over";
    box(
      0,
      0,
      W,
      H,
      grad(
        c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.22, W / 2, H / 2, Math.max(W, H) * 0.64),
        "rgba(232,238,255,0)",
        "rgba(222,228,255,0.40)",
      ),
    );
    for (let i = 0; i < 8; i++) {
      const ox = ((i * 157 + idx * 0.6) % W);
      const oy = 32 + ((i * 83 + Math.sin(idx * 0.04 + i) * 18 + H) % (H - 64));
      glow(ox, oy, 22 + (i % 3) * 10, "rgba(244,242,255,0.16)");
    }
  } else if (grade === "tense") {
    c.globalCompositeOperation = "multiply";
    box(0, 0, W, H, "rgba(166,192,228,0.88)");
    c.globalCompositeOperation = "source-over";
    box(
      0,
      0,
      W,
      H,
      grad(
        c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.22, W / 2, H / 2, Math.max(W, H) * 0.62),
        "rgba(6,10,24,0)",
        "rgba(6,10,24,0.52)",
      ),
    );
  } else if (grade === "noir") {
    c.globalCompositeOperation = "saturation";
    box(0, 0, W, H, "#808080");
    c.globalCompositeOperation = "source-over";
    box(
      0,
      0,
      W,
      H,
      grad(
        c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.22, W / 2, H / 2, Math.max(W, H) * 0.62),
        "rgba(8,10,18,0)",
        "rgba(8,10,18,0.56)",
      ),
    );
  }
  c.restore();
}
let joinTile;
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
  const kit = {motion,W,H,rain,speaker:cue?.speaker,level:smoothEnv[idx]||0,
    neck:(pose,opts)=>visual.neck(c,pose,opts),
    material:(y0,y1,colors,kind)=>visual.material(c,y0,y1,colors,kind),
    frame:idx,localFrame:n,cue:cue||null,cueId:cue?.id||null,cueProgress,cues:cuesById,cueProgressOf,
    markers:cue?.markers||{},parallax,floorGlow,contactShadow,
    bevel,brickWall,blush,ear,hairSheen,rim,mist,sunbeam,eye,mouth,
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
  };
  if (['high','low','top','pov'].includes(shot.angle)){
    const draw=custom.views?.[shot.set]?.[shot.angle];
    if(typeof draw!=='function') throw Error('Draw exports.views.'+shot.set+'.'+shot.angle+' for this perspective');
    draw(kit);
  } else custom.sets[shot.set](kit);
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
    if (shot.set==='__design' && registered.cast[actor.kind].rig==='human') {
      const saved=c, oldSeed=seed;
      joinTile=createCanvas(320,320);
      try {
        c=joinTile.getContext('2d');
        c.setTransform(actor.flip?-2:2,0,0,2,160,450);
        c.lineCap='round';
        characters.draw({...kit,c},actor,talking);
      } finally { c=saved; seed=oldSeed; }
    }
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
  if (shot.light) glow(...shot.light);
  end();
  if (shot.grade) applyGrade(shot.grade, W, H, idx);
  // Keep the lighting in stage space so camera motion cannot shift the wash.
  if (!shot.endStyle && shot.set!=='__design') visual.paint(c,W,H,shot.lighting,brief.visualStyle);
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
  build();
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
      build();
      speechAt.length=0;
      custom.sets.__design=({box,W,H})=>box(0,0,W,H,'#d9c7ad');
      custom.background=()=>{};
      custom.foreground=()=>{};
      const ids=[...new Set(job.shots.flatMap(s=>s.actors.map(a=>a.kind)))];
      fs.mkdirSync('proof/design',{recursive:true});
      const saved=job.shots[0];
      for(const id of ids){
        const human=registered.cast[id]?.rig==='human';
        const samples=['calm','happy','sad','shock'].map(mood=>({mood}));
        if(human){
          for(const view of ['threeQuarter','side','rearThreeQuarter','rear']){
            for(const flip of [false,true])samples.push({view,flip,mood:'calm',pitch:view==='threeQuarter'?(flip?-.55:.55):0});
          }
        }else{
          for(const flip of [false,true])for(const alt of [false,true])
            samples.push({flip,walk:alt,mood:alt?'curious':'calm'});
        }
        const joins=human?createCanvas(960,1056):null;
        const checks=[];
        const refY=samples.length/4*430;
        const board=createCanvas(960,refY),dc=board.getContext('2d');
        for(const [index,sample] of samples.entries()){
          const col=index%4,row=Math.floor(index/4);
          job.shots[0]={start:0,frames:120,set:'__design',camera:[sw/2,sh/2,1,sw/2,sh/2,1],actors:[
            {kind:id,at:[sw/2,sh*.82,sh/540*1.1],...sample}],fx:[],text:''};
          renderScene(0,60,out);
          dc.save();dc.translate(col*240,row*430);
          dc.fillStyle='#d9c7ad';dc.fillRect(0,0,240,430);
          const sourceW=Math.min(sw,sh*240/390),width=390*sourceW/sh;
          dc.drawImage(out,(sw-sourceW)/2*res,0,sourceW*res,sh*res,(240-width)/2,0,width,390);
          const label=sample.view||(sample.walk?'walk':sample.mood);
          dc.fillStyle='#1d2231';dc.font='15px sans-serif';dc.fillText(id+' '+label+(sample.flip?' L':''),8,413,224);
          dc.restore();
          if(human && (index===0 || index>=4)){
            const j=checks.length,x=j%3*320,y=Math.floor(j/3)*352;
            const jc=joins.getContext('2d');
            jc.fillStyle='#e6d8be';jc.fillRect(x,y,320,320);
            jc.drawImage(joinTile,x,y);
            const gap=visual.inspectJoin(joinTile.data(),320,320);
            const view=(sample.view||'front')+(sample.flip?' L':' R');
            checks.push({view,gapPixels:gap});
            jc.fillStyle=gap>=4?'#942e30':'#243046';jc.fillRect(x,y+320,320,32);
            jc.fillStyle='white';jc.font='16px sans-serif';
            jc.fillText(view+(gap>=4?'   REVIEW gap '+gap+'px':''),x+10,y+342);
          }
        }
        if(human){
          fs.mkdirSync('proof/design/joins',{recursive:true});
          fs.writeFileSync('proof/design/joins/'+id+'.png',joins.toBuffer('image/png'));
          for(const check of checks)if(check.gapPixels>=4)console.warn('REVIEW neck gap',id,check);
        }
        fs.writeFileSync('proof/design/'+id+'.png',board.toBuffer('image/png'));
      }
      fs.writeFileSync('proof/design/renderers.json',JSON.stringify(characters.report(),null,2));
      job.shots[0]=saved;
      return;
    }
    if(mode==="draft"){
      build();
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
      build();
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
      build()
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
      build();
      frame(i, n);
      fs.writeFileSync("detail.png", out.toBuffer("image/png"));
      return;
    }
    build();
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
