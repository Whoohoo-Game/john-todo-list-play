// PROTOTYPE - NOT FOR PRODUCTION
// Question: If the player carves and every figure comes out identical, and the only gesture offered is brushing Paul's hand away, do they feel John's emptiness and coldness rather than a limited game?
// Date: 2026-12-13
// Props and shape helpers in the game's flat look: thin soft outlines, no wobble.
'use strict';

const INK = '#22150c';
const PAL = {
  umber: '#2b1d14', umber2: '#3a281c', rust: '#7a3f22', ochre: '#b98a45', ochreLt: '#d8b277',
  teal: '#4f6f6a', tealDk: '#34504d', dusk: '#5d6f86', duskLt: '#8fa0b2', paper: '#e8d7b5',
  wood: '#c79858', woodLt: '#ddb57a', woodDk: '#8a5f33', pine: '#d6aa6c',
  skin: '#d6a184', skinDk: '#a8745a', skinOld: '#c9a08c', shirt: '#ddd2bb', shirtDk: '#b3a78d',
  vest: '#4a3b2e', vestJohn: '#5a5047', jacket: '#6b4a30', tweed: '#7a5a3a', grey: '#b9b3aa',
  hairPaul: '#4a3020', dress: '#3f4f45', shawl: '#a5763c', red: '#9b3226', redFade: '#a8645a',
  blue: '#2f4d77', blueFade: '#6d7f96', brass: '#b08a3a', glass: '#e9d9a6',
};

// ---- Wobbly ink -------------------------------------------------------------------------
function hash(a, b) { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }
function mid(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
function tracePath(c, pts, closed, smooth) {
  c.beginPath();
  const n = pts.length;
  if (!smooth) {
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n; i++) c.lineTo(pts[i][0], pts[i][1]);
    if (closed) c.closePath();
    return;
  }
  if (closed) {
    const m0 = mid(pts[n - 1], pts[0]); c.moveTo(m0[0], m0[1]);
    for (let i = 0; i < n; i++) { const p = pts[i], m = mid(p, pts[(i + 1) % n]); c.quadraticCurveTo(p[0], p[1], m[0], m[1]); }
    c.closePath();
  } else {
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n - 1; i++) { const m = mid(pts[i], pts[i + 1]); c.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); }
    c.lineTo(pts[n - 1][0], pts[n - 1][1]);
  }
}
// Fill a shape and ink its outline. o: { wob, sid, line, ink, open, smooth }
function shape(c, pts, fill, o = {}) {
  tracePath(c, pts, !o.open, o.smooth !== false);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (o.line !== 0) {
    const soft = typeof fill === 'string' && fill[0] === '#' ? shadeC(fill, 0.7) : fill ? 'rgba(70,44,26,0.5)' : 'rgba(52,34,22,0.65)';
    c.strokeStyle = o.ink || soft; c.lineWidth = Math.min(1.6, o.line || 1.6); c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke();
  }
}
function stroke(c, pts, o = {}) { shape(c, pts, null, { ...o, open: true }); }
function ell(cx, cy, rx, ry, n = 22, a0 = 0, a1 = Math.PI * 2, rot = 0) {
  const p = [], full = Math.abs(a1 - a0 - Math.PI * 2) < 1e-6, cnt = full ? n : n + 1;
  const cr = Math.cos(rot), sr = Math.sin(rot);
  for (let i = 0; i < cnt; i++) {
    const a = a0 + (a1 - a0) * i / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
    p.push([cx + x * cr - y * sr, cy + x * sr + y * cr]);
  }
  return p;
}
// A box with a little wobble on its edges, kept square at the corners.
function box(c, x, y, w, h, fill, o = {}) {
  const k = 3, pts = [];
  const corners = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  for (let e = 0; e < 4; e++) {
    const a = corners[e], b = corners[(e + 1) % 4];
    for (let i = 0; i < k; i++) pts.push([a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k]);
  }
  shape(c, pts, fill, { ...o, smooth: false, wob: o.wob ?? 0.9 });
}
// A limb: a tapered band from a to b, rounded at both ends.
function limb(c, a, b, wa, wb, fill, o = {}) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const pts = [];
  const capA = ell(a[0], a[1], wa / 2, wa / 2, 8, Math.atan2(ny, nx), Math.atan2(ny, nx) + Math.PI);
  const capB = ell(b[0], b[1], wb / 2, wb / 2, 8, Math.atan2(-ny, -nx), Math.atan2(-ny, -nx) + Math.PI);
  pts.push(...capA, ...capB);
  shape(c, pts, fill, o);
}
function lin(c, x0, y0, x1, y1, col, a, b) { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
function rad(c, x, y, r0, r1, stops) { const g = c.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; }

// ---- Paper grain and vignette (made once) ------------------------------------------------
let GRAIN = null;
function makeGrain(w, h) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'), img = g.createImageData(w, h);
  let s = 12345;
  const r = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 150 + r() * 105;
    img.data[i] = v; img.data[i + 1] = v * 0.93; img.data[i + 2] = v * 0.8; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  // fibres
  g.globalAlpha = 0.18; g.strokeStyle = '#6b5236'; g.lineWidth = 1;
  for (let i = 0; i < 900; i++) {
    const x = r() * w, y = r() * h, a = r() * Math.PI, l = 4 + r() * 14;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  return cv;
}

// ---- The identical wooden figure (the profile every block comes out as) ------------------
// Half-width at height t (0 base .. 1 top), for a block 55 px half-wide.
const TEMPLATE = [[0, 40], [0.05, 42], [0.12, 38], [0.35, 33], [0.5, 37], [0.58, 38], [0.63, 34], [0.67, 17], [0.71, 18], [0.75, 26], [0.81, 29], [0.88, 26], [0.94, 18], [0.98, 9], [1, 0]];
function templR(t) {
  for (let i = 1; i < TEMPLATE.length; i++) {
    const a = TEMPLATE[i - 1], b = TEMPLATE[i];
    if (t <= b[0]) return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]);
  }
  return 0;
}
// Outline points for a profile function r(t) at base (x, y), height h, scale s.
function profilePts(x, y, h, r, s = 1, n = 40) {
  const L = [], R = [];
  for (let i = 0; i <= n; i++) { const t = i / n; L.push([x - r(t) * s, y - t * h]); R.push([x + r(t) * s, y - t * h]); }
  return [...L, ...R.reverse()];
}
function drawPeg(c, x, y, s, o = {}) {
  const h = 270 * s;
  c.save();
  const pts = profilePts(x, y, h, templR, s);
  shape(c, pts, o.fill || lin(c, x - 40 * s, 0, x + 40 * s, 0, null, PAL.woodLt, PAL.woodDk), { line: o.line || Math.max(1.4, 2.6 * s), sid: 5 });
  // a groove at the neck and the waist: the same two cuts on every figure
  c.strokeStyle = 'rgba(60,35,15,0.55)'; c.lineWidth = Math.max(1, 1.4 * s);
  [[0.5, 37], [0.67, 17]].forEach(([t, r]) => { c.beginPath(); c.moveTo(x - r * s * 0.9, y - t * h); c.quadraticCurveTo(x, y - t * h + 4 * s, x + r * s * 0.9, y - t * h); c.stroke(); });
  c.restore();
}

// ---- Shelf toys: the old marvels, dim until hovered ------------------------------------
function drawPeacock(c, x, y, s, fan) {
  c.save(); c.translate(x, y); c.scale(s, s);
  // tail fan behind: opens with fan (0 folded .. 1 open)
  const spread = 0.5 + fan * 1.1, n = 9;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 - spread / 2 + spread * i / (n - 1) - 0.35, L = 78 + (i % 2) * 6;
    const ex = -18 + Math.cos(a) * L, ey = -30 + Math.sin(a) * L;
    limb(c, [-18, -30], [ex, ey], 4, 15, PAL.teal, { line: 1.6, sid: 40 + i });
    shape(c, ell(ex, ey, 6, 7, 10), PAL.ochre, { line: 1.3, sid: 60 + i });
    shape(c, ell(ex, ey, 3, 3.4, 8), PAL.tealDk, { line: 0, sid: 80 + i });
  }
  shape(c, [[-30, -10], [-26, -38], [-6, -48], [10, -36], [12, -14], [0, -4]], PAL.tealDk, { sid: 3 });
  limb(c, [2, -40], [10, -78], 9, 6, PAL.teal, { sid: 4 });
  shape(c, ell(12, -82, 7, 6, 12), PAL.teal, { sid: 6 });
  stroke(c, [[19, -82], [26, -80]], { line: 2 });
  [[-2, 10], [4, 12], [10, 9]].forEach(([dx], i) => stroke(c, [[10, -88], [10 + dx * 0.6, -100 - i]], { line: 1.2 }));
  // wooden base and wind-up key
  box(c, -36, -4, 64, 10, PAL.woodDk, { line: 2 });
  stroke(c, [[-36, -10], [-46, -14]], { line: 2 });
  shape(c, ell(-50, -15, 5, 7, 10), PAL.brass, { line: 1.6 });
  c.restore();
}
function drawTinSoldier(c, x, y, s, o = {}) {
  const red = o.faded ? PAL.redFade : PAL.red, blue = o.faded ? PAL.blueFade : PAL.blue, step = o.step || 0;
  c.save(); c.translate(x, y); c.scale(s, s);
  // legs
  limb(c, [-5, -38], [-6 - step * 5, 0], 8, 7, blue, { sid: 11 });
  limb(c, [5, -38], [6 + step * 5, 0], 8, 7, blue, { sid: 12 });
  shape(c, ell(-7 - step * 5, 1, 7, 3, 10), INK, { line: 1, sid: 13 });
  shape(c, ell(7 + step * 5, 1, 7, 3, 10), INK, { line: 1, sid: 14 });
  // coat
  shape(c, [[-12, -76], [12, -76], [14, -40], [-14, -40]], red, { smooth: false, sid: 15 });
  stroke(c, [[0, -74], [0, -42]], { line: 1.2, ink: '#d9c48a' });
  c.fillStyle = '#d9c48a'; [-68, -60, -52].forEach(yy => { c.beginPath(); c.arc(3, yy, 1.6, 0, 7); c.fill(); });
  limb(c, [-13, -72], [-16, -44], 7, 6, red, { sid: 16 });
  limb(c, [13, -72], [16, -44], 7, 6, red, { sid: 17 });
  // head and shako
  shape(c, ell(0, -86, 8, 9, 12), o.faded ? '#cdb6a2' : PAL.skin, { sid: 18 });
  c.fillStyle = INK; c.beginPath(); c.arc(3, -87, 1.2, 0, 7); c.fill();
  box(c, -8, -112, 16, 20, o.faded ? '#4b4540' : '#1e1a17', { line: 2 });
  stroke(c, [[-10, -93], [10, -93]], { line: 2.4 });
  shape(c, ell(0, -114, 3, 3, 8), red, { line: 1.2, sid: 19 });
  if (o.key) { // the bent, rusted key on the back
    stroke(c, [[-12, -62], [-22, -60], [-26, -54]], { line: 2.2 });
    shape(c, ell(-28, -50, 5, 6, 10), o.faded ? '#8a6a3c' : PAL.brass, { line: 1.6, sid: 20 });
  }
  if (o.faded) { // chipped paint
    c.fillStyle = 'rgba(190,180,160,0.8)';
    [[-6, -60, 3], [8, -50, 2.4], [-3, -20, 2], [6, -84, 1.6]].forEach(([a, b, r]) => { c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); });
  }
  c.restore();
}
function drawHorse(c, x, y, s, nod) {
  c.save(); c.translate(x, y); c.scale(s, s);
  // wheeled plinth
  box(c, -44, -14, 88, 10, PAL.woodDk, { line: 2 });
  [-30, 30].forEach((wx, i) => { shape(c, ell(wx, -2, 7, 7, 12), PAL.umber2, { line: 1.8, sid: 30 + i }); });
  // legs
  [[-26, -1], [-14, 1], [16, -1], [28, 1]].forEach(([lx, k], i) => limb(c, [lx, -50], [lx + k * 2, -14], 8, 6, PAL.wood, { sid: 33 + i }));
  // body
  shape(c, ell(0, -58, 36, 15, 18), PAL.wood, { sid: 37 });
  // neck and head, nodding
  c.save(); c.translate(26, -64); c.rotate(nod * 0.25);
  limb(c, [0, 0], [12, -30], 16, 12, PAL.wood, { sid: 38 });
  shape(c, [[6, -38], [20, -44], [36, -30], [34, -24], [16, -24]], PAL.wood, { sid: 39 });
  c.fillStyle = INK; c.beginPath(); c.arc(20, -36, 1.8, 0, 7); c.fill();
  stroke(c, [[2, -6], [-4, -26], [6, -40]], { line: 3, ink: PAL.umber });
  c.restore();
  // saddle and tail
  shape(c, [[-12, -72], [10, -72], [8, -60], [-10, -60]], PAL.red, { sid: 41 });
  stroke(c, [[-36, -62], [-48, -50], [-46, -36]], { line: 3.2, ink: PAL.umber });
  c.restore();
}
function drawShip(c, x, y, s, billow) {
  c.save(); c.translate(x, y); c.scale(s, s);
  box(c, -34, -10, 68, 10, PAL.woodDk, { line: 2 }); // stand
  stroke(c, [[-20, -10], [-16, -22]], { line: 2 }); stroke(c, [[20, -10], [16, -22]], { line: 2 });
  shape(c, [[-52, -44], [46, -44], [52, -50], [36, -20], [-36, -20]], PAL.wood, { sid: 51, smooth: false });
  stroke(c, [[-46, -36], [44, -36]], { line: 1.2 });
  stroke(c, [[-6, -44], [-6, -128]], { line: 2.6 });
  stroke(c, [[-30, -116], [18, -116]], { line: 2 }); stroke(c, [[-34, -78], [22, -78]], { line: 2 }); // yards
  const b = 3 + billow * 8;
  shape(c, [[-28, -114], [16, -114], [18 + b, -96], [16, -81], [-28, -81], [-26 - b * 0.4, -96]], PAL.paper, { sid: 52 });
  shape(c, [[-32, -76], [20, -76], [22 + b, -60], [20, -48], [-32, -48], [-30 - b * 0.4, -60]], '#e3d0aa', { sid: 53 });
  shape(c, [[-4, -124], [-4, -50], [44 + b, -50]], '#dccaa2', { sid: 55, smooth: false }); // jib
  stroke(c, [[-6, -128], [52, -48]], { line: 1 });
  shape(c, [[-6, -130], [8, -134], [-6, -138]], PAL.red, { line: 1.4, sid: 54, smooth: false });
  c.restore();
}
function drawLamp(c, x, y, s, lit, chain = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (chain) stroke(c, [[0, -chain], [0, -18]], { line: 2 });
  shape(c, [[-10, -18], [10, -18], [14, -8], [-14, -8]], PAL.brass, { sid: 61 });
  shape(c, [[-7, -8], [7, -8], [11, 14], [8, 26], [-8, 26], [-11, 14]], lit ? 'rgba(255,214,140,0.95)' : 'rgba(120,110,90,0.8)', { sid: 62 });
  if (lit) { c.fillStyle = 'rgba(255,245,200,0.95)'; c.beginPath(); c.ellipse(0, 12, 3, 6 + lit, 0, 0, 7); c.fill(); }
  shape(c, [[-14, 26], [14, 26], [10, 36], [-10, 36]], PAL.brass, { sid: 63 });
  c.restore();
}
