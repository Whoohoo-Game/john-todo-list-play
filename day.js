// PROTOTYPE - NOT FOR PRODUCTION
// Question: If the player carves and every figure comes out identical, and the only gesture offered is brushing Paul's hand away, do they feel John's emptiness and coldness rather than a limited game?
// Date: 2026-12-13
// The framed scenes' engine and the morning of Day 2, in flat simple shapes where colour
// carries the mood (Day 1 is in day1.js): dawn (full screen) → his bed seen from the ceiling, cold → the garden, grey tulips he tends
// to yellow → the ash-grey street that warms as he nears the workshop → his desk, framed.
'use strict';

// ---- Colour helpers ---------------------------------------------------------------------
function rgbOf(hex) { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function mixc(a, b, k) {
  const A = rgbOf(a), B = rgbOf(b), q = Math.max(0, Math.min(1, k));
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * q)).join(',')})`;
}
function greyOf(hex, k = 1) { // drain a colour toward ash grey
  const [r, g, b] = rgbOf(hex), l = Math.round(0.3 * r + 0.59 * g + 0.11 * b);
  const toHex = v => v.toString(16).padStart(2, '0');
  return mixc(hex, '#' + toHex(l) + toHex(l) + toHex(l), k);
}
// ---- The look: soft flat illustration -----------------------------------------------------
// Every filled shape gets a thin ink outline a shade darker than itself, the same width on
// screen whatever the camera's zoom; translucent fills and tiny shapes stay unlined.
const LOOK = { ink: false, inkW: 1.3, grad: true, round: 9 };
// Only characters carry an ink line (LOOK.ink is switched on inside person()); everything
// else is soft: corners rounded, each shape lit a little from above.
function parseC(col) {
  if (col[0] === '#') return rgbOf(col);
  const m = col.match(/[\d.]+/g); return [Number(m[0]), Number(m[1]), Number(m[2])];
}
function shadeC(col, k = 0.78) { const [r, g, b] = parseC(col); return `rgb(${r * k | 0},${g * k | 0},${b * k | 0})`; }
function liftC(col, k) { const [r, g, b] = parseC(col); return `rgb(${r + (255 - r) * k | 0},${g + (255 - g) * k | 0},${b + (255 - b) * k | 0})`; }
function inkOf(col) {
  if (typeof col !== 'string' || col.startsWith('rgba')) return null;
  const [r, g, b] = parseC(col); return `rgba(${r * 0.35 + 10 | 0},${g * 0.35 + 10 | 0},${b * 0.38 + 14 | 0},0.85)`;
}
function solid(col) { return typeof col === 'string' && !col.startsWith('rgba'); }
function fillOf(c, col, y0, y1) {
  if (!LOOK.grad || !solid(col) || y1 - y0 < 18) return col;
  const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, liftC(col, 0.09)); g.addColorStop(1, shadeC(col, 0.93)); return g;
}
function outline(c, col, size) {
  if (!LOOK.ink || size < 5) return;
  const k = inkOf(col); if (!k) return;
  const m = c.getTransform(), base = c.canvas.width / W, sc = Math.hypot(m.a, m.b) || 1;
  c.strokeStyle = k; c.lineWidth = LOOK.inkW * base / sc; c.lineJoin = 'round'; c.stroke();
}
function fe(c, x, y, rx, ry, col, rot = 0) { c.fillStyle = fillOf(c, col, y - Math.abs(ry), y + Math.abs(ry)); c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2); c.fill(); outline(c, col, 2 * Math.min(Math.abs(rx), Math.abs(ry))); }
function rr(c, x, y, w, h, r, col) { c.fillStyle = fillOf(c, col, y, y + h); c.beginPath(); c.roundRect(x, y, w, h, Math.max(r, Math.min(LOOK.round * 0.5, w / 4, h / 4))); c.fill(); outline(c, col, Math.min(w, h)); }
// A polygon with softly rounded corners (o.sharp keeps them pointed: roofs, spires).
function pg(c, pts, col, o = {}) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  c.fillStyle = fillOf(c, col, y0, y1); c.beginPath();
  const n = pts.length, R = o.sharp ? 0 : (o.round ?? LOOK.round);
  if (!R || n < 3) { c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < n; i++) c.lineTo(pts[i][0], pts[i][1]); }
  else for (let i = 0; i <= n; i++) {
    const p = pts[i % n], a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
    const la = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, lb = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1;
    const ra = Math.min(R, la * 0.45) / la, rb = Math.min(R, lb * 0.45) / lb;
    const pa = [p[0] + (a[0] - p[0]) * ra, p[1] + (a[1] - p[1]) * ra], pb = [p[0] + (b[0] - p[0]) * rb, p[1] + (b[1] - p[1]) * rb];
    if (i === 0) c.moveTo(pb[0], pb[1]); else { c.lineTo(pa[0], pa[1]); c.quadraticCurveTo(p[0], p[1], pb[0], pb[1]); }
  }
  c.closePath(); c.fill(); outline(c, col, Math.min(x1 - x0, y1 - y0));
}
// A soft round shadow (no hard edge).
function blob(c, x, y, rx, ry, a) {
  c.save(); c.translate(x, y); c.scale(1, ry / rx);
  c.fillStyle = rad(c, 0, 0, 0, rx, [[0, `rgba(10,12,18,${a})`], [0.6, `rgba(10,12,18,${a * 0.6})`], [1, 'rgba(10,12,18,0)']]);
  c.beginPath(); c.arc(0, 0, rx, 0, Math.PI * 2); c.fill(); c.restore();
}
// Light snow drifting down over a frame, in screen space.
function snowfall(c, n, speed, alpha) {
  const t = state.t;
  for (let i = 0; i < n; i++) {
    const k = hash(i, 3), r = 1.2 + k * 2.6, v = speed * (0.5 + k);
    const y = (hash(i, 7) * (H + 40) + t * v) % (H + 40) - 20;
    const x = (hash(i, 11) * (W + 60) + Math.sin(t * 0.7 + i) * 18 + t * v * 0.15) % (W + 60) - 30;
    c.fillStyle = `rgba(232,236,242,${alpha * (0.45 + k * 0.55)})`; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  }
}
// Draw part of a scene on its own layer and blur it (depth of field, out-of-focus foregrounds).
let LAYER = null;
let OVER = null;
function overDraw(c, draw, a) { // draw a whole scene off to one side, then lay it over this one at alpha a
  const cv = c.canvas;
  if (!OVER || OVER.width !== cv.width || OVER.height !== cv.height) { OVER = document.createElement('canvas'); OVER.width = cv.width; OVER.height = cv.height; }
  const g = OVER.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(c.getTransform()); draw(g);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.drawImage(OVER, 0, 0); c.restore();
}
function layer(c, draw, blur) {
  if (blur < 0.3) { draw(c); return; }
  const cv = c.canvas;
  if (!LAYER || LAYER.width !== cv.width || LAYER.height !== cv.height) { LAYER = document.createElement('canvas'); LAYER.width = cv.width; LAYER.height = cv.height; }
  const g = LAYER.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(c.getTransform());
  draw(g);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = `blur(${(blur * cv.width / W).toFixed(1)}px)`; c.drawImage(LAYER, 0, 0); c.restore();
}
// Dark leaves right at the lens in the garden, sliding faster than the scene.
function gardenForeground(c, camX) {
  const off = -camX * tune.fgParallax;
  [[-60, 1.0], [520, 0.75], [1060, 1.15], [1600, 0.9]].forEach(([x, k], i) => {
    const px = ((x + off) % 2000 + 2000) % 2000 - 300, col = i % 2 ? '#2a2d2f' : '#24282a';
    band(c, [[px, H + 30], [px + 30 * k, H - 140 * k], [px + 90 * k, H - 250 * k]], [70 * k, 38 * k, 6], col);
    band(c, [[px + 40, H + 30], [px + 10 * k, H - 110 * k], [px - 60 * k, H - 190 * k]], [60 * k, 30 * k, 5], col);
  });
}
// Passers-by brushing past right in front of the lens on the street, dark and soft.
function streetForeground(c, S) {
  const span = W + 2600;
  [[0, -340, 'bowler'], [1500, 290, '']].forEach(([x0, v, hat], i) => {
    const px = ((x0 - S.x * tune.fgParallax + state.t * v) % span + span) % span - 500;
    if (px < -420 || px > W + 420) return;
    const g = i ? '#2b2e33' : '#26292d';
    person(c, { x: px, y: H + 330, h: 1150, f: v > 0 ? 1 : -1, ph: state.t * 4.2 + i, moving: 1, face: false, hat, skirt: i === 1, col: { coat: g, legs: g, skin: '#3a3d42', hair: g, hat: g, shirt: '#33363b' } });
  });
}
// A cool, quiet grade: John's grey world, with a blue chill in it.
function coolGrade(c, a) { c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = `rgba(70,96,128,${a})`; c.fillRect(0, 0, W, H); c.restore(); }
// John's loneliness as colour: drains what is already drawn and lays a cold blue over it, k = 0..1.
// o.pocket [x, y, rx, ry]: only around that point, fading outward (the cold he carries in a warm room).
// o.hole [x, y, r]: everywhere but around that point (the little warmth a lamp keeps).
// Whatever is drawn after it keeps its own colour.
function lonely(c, k, o = {}) {
  if (k <= 0.01) return;
  const p = o.pocket, h = o.hole, fill = (col, a) => {
    const q = v => `rgba(${col},${a * v})`;
    if (p) return rad(c, 0, 0, 0, 1, [[0, q(1)], [0.5, q(0.94)], [0.75, q(0.5)], [1, q(0)]]);
    if (h) return rad(c, h[0], h[1], h[2] * 0.25, h[2], [[0, q(0)], [0.6, q(0.5)], [1, q(1)]]);
    return q(1);
  };
  c.save(); if (p) { c.translate(p[0], p[1]); c.scale(p[2], p[3]); }
  const box = p ? [-1, -1, 2, 2] : [-W, -H, W * 3, H * 3];
  c.globalCompositeOperation = 'saturation'; c.fillStyle = fill('128,128,128', k * tune.lonelyDrain); c.fillRect(...box);
  c.globalCompositeOperation = 'color'; c.fillStyle = fill('84,112,158', k * tune.lonelyBlue); c.fillRect(...box);
  c.globalCompositeOperation = 'multiply'; c.fillStyle = fill('112,134,176', k * tune.lonelyCold); c.fillRect(...box);
  c.restore();
}
function warmLight(c, x, y, r, a, col = '255,180,95') { // a warmth that reaches only so far
  if (a <= 0.01) return;
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rad(c, x, y, 4, r, [[0, `rgba(${col},${a})`], [0.5, `rgba(${col},${a * 0.35})`], [1, `rgba(${col},0)`]]); c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
function ln(c, x0, y0, x1, y1, w, col) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
function softVignette(c, a = 0.35) {
  c.fillStyle = rad(c, W / 2, H / 2, H * 0.45, H * 0.95, [[0, 'rgba(0,0,0,0)'], [1, `rgba(0,0,0,${a})`]]); c.fillRect(0, 0, W, H);
}
function paper(c) { // a light paper grain over a frame
  if (!GRAIN) GRAIN = makeGrain(W, H);
  c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.16; c.drawImage(GRAIN, 0, 0, W, H); c.restore();
}
// A limb or sleeve: a smooth tapered band through points pts with widths ws.
function band(c, pts, ws, col) {
  const L = [], R = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
    L.push([p[0] - dy * ws[i] / 2, p[1] + dx * ws[i] / 2]); R.push([p[0] + dy * ws[i] / 2, p[1] - dx * ws[i] / 2]);
  });
  pg(c, L.concat(R.reverse()), col);
}

// ---- A person, side view: big soft head, knee-length coat, tapered sleeves and trousers ----
// o: { x, y (feet), h (height px), f (1 faces right), ph (walk phase), moving, bend (0..1),
//      col: { coat, legs, skin, hair, hat, shirt }, hat: 'cap'|'bowler'|'top'|'', skirt, face, moustache, t }
function person(c, o) {
  const s = o.h / 170, col = o.col, bend = o.bend || 0, shirt = col.shirt || mixc(col.skin[0] === '#' ? col.skin : '#cccccc', '#f4f1ea', 0.6);
  const inkWas = LOOK.ink, st = o.stoop || 0; LOOK.ink = true;
  c.save(); c.translate(o.x, o.y);
  blob(c, 0, 1 * s, 34 * s, 7 * s, 0.32); // soft contact shadow
  c.scale(o.f || 1, 1);
  const a = o.moving ? Math.sin(o.ph) * 0.36 : 0, hipY = -80 * s + bend * 9 * s;
  const leg = (ang, back) => {
    const fwd = Math.cos(o.ph + (back ? Math.PI : 0)), lift = o.moving ? Math.max(0, fwd) * 6 * s : 0;
    const knee = [Math.sin(ang) * 38 * s + (o.moving ? Math.max(0, fwd) * 5 * s : 0) + bend * 6 * s, hipY + 41 * s - lift * 0.4];
    const foot = [Math.sin(ang) * 72 * s - bend * 6 * s, -lift - 2 * s];
    const lc = back ? shadeC(col.legs) : col.legs;
    if (!o.skirt) band(c, [[0, hipY], knee, foot], [17 * s, 12 * s, 10 * s], lc);
    pg(c, [[foot[0] - 7 * s, foot[1] - 6 * s], [foot[0] + 8 * s, foot[1] - 6 * s], [foot[0] + 16 * s, foot[1] - 2 * s], [foot[0] + 16 * s, foot[1] + 2 * s], [foot[0] - 7 * s, foot[1] + 2 * s]], back ? '#191513' : '#231e1b');
  };
  if (o.skirt) {
    leg(-a * 0.4, true); leg(a * 0.4, false);
    const sw = Math.sin(o.ph || 0) * 3 * s;
    pg(c, [[-11 * s, -96 * s], [13 * s, -96 * s], [22 * s + sw, -30 * s], [27 * s + sw, -5 * s], [-25 * s + sw, -5 * s], [-20 * s + sw, -30 * s]], col.coat);
    pg(c, [[-11 * s, -96 * s], [-4 * s, -96 * s], [-12 * s + sw, -5 * s], [-25 * s + sw, -5 * s], [-20 * s + sw, -30 * s]], shadeC(col.coat));
  } else { leg(-a, true); leg(a, false); }
  c.save(); c.translate(0, hipY); c.rotate(bend * 1.05 + (o.stoop || 0));
  const swing = o.moving ? -Math.sin(o.ph) * 0.45 : 0;
  const arm = (ang, back) => {
    const reach = bend > 0 ? bend * 1.4 + Math.sin((o.t || 0) * 7) * 0.18 * bend : 0;
    const A = ang + reach, sh = [2 * s, -56 * s];
    const el = [sh[0] + Math.sin(A) * 27 * s, sh[1] + Math.cos(A) * 27 * s];
    const B = A + 0.28 + (o.moving ? 0.15 : 0), wr = [el[0] + Math.sin(B) * 25 * s, el[1] + Math.cos(B) * 25 * s];
    const cc = back ? shadeC(col.coat) : col.coat;
    band(c, [sh, el, wr], [13 * s, 11 * s, 10 * s], cc);
    fe(c, wr[0] + Math.sin(B) * 2 * s, wr[1] + Math.cos(B) * 2 * s, 4.6 * s, 4 * s, back ? shadeC(col.skin, 0.9) : col.skin, -B);
    if (!back && o.bag) { rr(c, wr[0] - 10 * s, wr[1] + 3 * s, 22 * s, 16 * s, 3 * s, o.bag); ln(c, wr[0] - 3 * s, wr[1] + 3 * s, wr[0] + 4 * s, wr[1] + 3 * s, 2 * s, shadeC(o.bag, 0.7)); }
  };
  if (!o.noArm) arm(-swing, true);
  if (o.skirt) { // a fitted bodice and a shawl
    pg(c, [[-12 * s, -60 * s], [13 * s, -60 * s], [12 * s, -16 * s], [-11 * s, -16 * s]], col.coat);
    pg(c, [[-14 * s, -62 * s], [15 * s, -62 * s], [10 * s, -38 * s], [-2 * s, -30 * s], [-15 * s, -40 * s]], shadeC(col.coat, 0.88));
  } else { // a knee-length coat, its back in shadow
    pg(c, [[-13 * s, -60 * s], [11 * s, -61 * s], [16 * s, -46 * s], [13 * s, -14 * s], [19 * s, 32 * s], [-20 * s, 32 * s], [-14 * s, -16 * s], [-15 * s, -40 * s]], col.coat);
    pg(c, [[-13 * s, -60 * s], [-5 * s, -60 * s], [-8 * s, 32 * s], [-19 * s, 32 * s], [-15 * s, -20 * s]], shadeC(col.coat));
    fe(c, 12 * s, -38 * s, 1.4 * s, 1.4 * s, shadeC(col.coat, 0.6)); fe(c, 12.5 * s, -26 * s, 1.4 * s, 1.4 * s, shadeC(col.coat, 0.6));
    if (st > 0) fe(c, -5 * s, -57 * s, 9 * s, 4.5 * s, col.coat); // rounded shoulders
    pg(c, [[3 * s, -62 * s], [12 * s, -60 * s], [8 * s, -48 * s]], shirt, { round: 2 }); // collar
  }
  const hx = 3 * s + st * 30 * s, hy = -80 * s + st * 14 * s, hr = 15 * s; // a stoop carries the head forward and down
  band(c, [[2 * s, -58 * s], [hx - 1 * s, hy + 8 * s]], [10 * s, 9 * s], shadeC(col.skin, 0.92)); // neck
  fe(c, hx, hy, hr, hr * 1.05, col.skin);
  if (o.face !== false) { if (o.lady) pg(c, [[hx + 12 * s, hy - 1 * s], [hx + 17.6 * s, hy + 3.6 * s], [hx + 13 * s, hy + 5.4 * s]], col.skin, { round: 1.6 * s }); else fe(c, hx + hr * 0.93, hy + 2.5 * s, 2.8 * s, 2.3 * s, col.skin); } // nose
  if (o.face !== false) fe(c, hx - 2 * s, hy + 1.5 * s, 2.4 * s, 3.3 * s, shadeC(col.skin, 0.9)); // ear (the faceless crowd has none)
  if (o.face) {
    fe(c, hx + 8.5 * s, hy - 0.5 * s, 1.2 * s, 1.4 * s, '#2a211c');
    if (o.smile) { c.strokeStyle = shadeC(col.hair, 0.7); c.lineWidth = (o.lady ? 0.7 : 1.2) * s; c.lineCap = 'round'; c.beginPath(); c.arc(hx + 8.5 * s, hy - 3 * s, 4 * s, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); fe(c, hx + 5 * s, hy + 6 * s, 3.4 * s, 2.4 * s, `rgba(226,110,86,${0.35 * (1 - (o.ill || 0))})`); if (o.ill) { pg(c, [[hx + 1 * s, hy + 3 * s], [hx + 7 * s, hy + 5 * s], [hx + 6 * s, hy + 11 * s], [hx + 2 * s, hy + 10 * s]], `rgba(96,78,98,${0.3 * o.ill})`, { round: 5 * s }); ln(c, hx + 6 * s, hy + 2.6 * s, hx + 11 * s, hy + 2.8 * s, 0.9 * s, `rgba(96,78,98,${0.5 * o.ill})`); } }
    else ln(c, hx + 5 * s, hy - 6 * s, hx + 12 * s, hy - 5 * s, 1.8 * s, shadeC(col.hair, 0.7));
    if (o.moustache) pg(c, [[hx + 7 * s, hy + 7 * s], [hx + 15 * s, hy + 6.5 * s], [hx + 14 * s, hy + 9 * s], [hx + 8 * s, hy + 9.5 * s]], col.hair);
    if (o.lady) { ln(c, hx + 8.6 * s, hy - 1.8 * s, hx + 11.4 * s, hy - 2.8 * s, 0.7 * s, '#4a342a'); c.strokeStyle = o.ill ? mixc('#c0584c', '#a08a8e', o.ill) : '#c0584c'; c.lineWidth = 1.3 * s; c.beginPath(); c.arc(hx + 10.4 * s, hy + 6.6 * s, 3.2 * s, 0.5, 2); c.stroke(); }
    else if (o.smile) { c.strokeStyle = '#a0604c'; c.lineWidth = 1.2 * s; c.beginPath(); c.arc(hx + 10 * s, hy + 8 * s, 4 * s, 0.25, 2.2); c.stroke(); }
    else ln(c, hx + 9 * s, hy + 12 * s, hx + 13 * s, hy + 12 * s, 1.2 * s, shadeC(col.skin, 0.7)); // a thin, flat mouth
  }
  if (o.hat === 'hood') { // a shawl drawn over the head: the face stays in its shadow
    fe(c, hx - 2 * s, hy - 1 * s, 19 * s, 20 * s, col.hat); fe(c, hx + 8 * s, hy + 2 * s, 9 * s, 13 * s, shadeC(col.hat, 0.45));
    pg(c, [[hx - 18 * s, hy + 4 * s], [hx + 12 * s, hy + 12 * s], [16 * s, -36 * s], [-18 * s, -32 * s]], col.hat);
  } else if (o.hat === 'cap') { fe(c, hx - 1 * s, hy - 10 * s, 14.5 * s, 7 * s, col.hat); pg(c, [[hx + 6 * s, hy - 9 * s], [hx + 22 * s, hy - 6 * s], [hx + 8 * s, hy - 4 * s]], col.hat); }
  else if (o.hat === 'bowler') { fe(c, hx, hy - 11 * s, 12.5 * s, 10 * s, col.hat); rr(c, hx - 17 * s, hy - 7 * s, 34 * s, 4 * s, 2 * s, col.hat); }
  else if (o.hat === 'top') { rr(c, hx - 10 * s, hy - 38 * s, 20 * s, 30 * s, 2 * s, col.hat); rr(c, hx - 17 * s, hy - 10 * s, 34 * s, 4 * s, 2 * s, col.hat); }
  else if (o.lady || o.young) { // a full head of hair, the ear half covered
    pg(c, [[hx - 13 * s, hy + (o.lady ? 13 : 9) * s], [hx - 17.5 * s, hy + 2 * s], [hx - 16 * s, hy - 10 * s], [hx - 7 * s, hy - 18 * s], [hx + 5 * s, hy - 17.5 * s], [hx + 13.5 * s, hy - 10 * s], [hx + 14 * s, hy - 5 * s], [hx + 8 * s, hy - 9 * s], [hx + 3 * s, hy - 6 * s], [hx + 1 * s, hy + (o.lady ? 5 : 1) * s], [hx - 5 * s, hy + (o.lady ? 11 : 8) * s]], col.hair, { round: 5 * s });
    if (o.lady) { fe(c, hx - 16 * s, hy - 4 * s, 7.5 * s, 8 * s, col.hair); ln(c, hx - 11 * s, hy + 5 * s, hx + 1 * s, hy - 12 * s, 0.7 * s, shadeC(col.hair, 0.8)); ln(c, hx - 8 * s, hy + 8 * s, hx + 6 * s, hy - 11 * s, 0.7 * s, shadeC(col.hair, 0.8)); }
  } else {
    pg(c, [[hx - 15 * s, hy + 7 * s], [hx - 16 * s, hy - 5 * s], [hx - 10 * s, hy - 13 * s], [hx, hy - 15.5 * s], [hx + 8 * s, hy - 13.5 * s], [hx + 3 * s, hy - 11 * s], [hx - 4 * s, hy - 10 * s], [hx - 8 * s, hy - 4 * s], [hx - 7 * s, hy + 7 * s]], col.hair); // thinning hair, a bare brow
    if (o.skirt) fe(c, hx - 13 * s, hy - 3 * s, 5 * s, 5.5 * s, col.hair); // a small bun low at the back
  }
  if (!o.noArm) arm(swing, false);
  c.restore();
  c.restore();
  LOOK.ink = inkWas;
}
const JOHN_COL = { coat: '#6a5646', legs: '#3e3833', skin: '#e2b9a0', hair: '#cfcac2', hat: '#333' };
function johnCol(grey) { return { coat: greyOf(JOHN_COL.coat, grey), legs: greyOf(JOHN_COL.legs, grey), skin: greyOf(JOHN_COL.skin, grey * 0.6), hair: JOHN_COL.hair, hat: '#333' }; }

// John's head and shoulders, facing us. shut: 1 = eyes closed. bottom: where his body is cut off.
function johnFront(c, cx, hy, bottom, shut, glad = 0, pain = 0) { // glad: 0..1, his mouth and brows easing into a smile; pain: eyes screwed shut
  pg(c, [[cx - 120, bottom], [cx - 110, hy + 120], [cx - 60, hy + 86], [cx + 60, hy + 86], [cx + 110, hy + 120], [cx + 120, bottom]], greyOf('#5d4b3d', tune.johnGrey)); // waistcoat and shoulders
  pg(c, [[cx - 26, hy + 86], [cx, hy + 142], [cx + 26, hy + 86]], '#e6ded0'); // shirt collar
  rr(c, cx + 44, hy + 142, 12, 16, 2, '#a8645a'); rr(c, cx + 44, hy + 156, 12, 10, 2, '#6d7f96'); rr(c, cx + 44, hy + 134, 12, 9, 2, '#2a2420'); // the embroidered tin soldier
  rr(c, cx - 18, hy + 52, 36, 40, 10, '#d8b39e'); // neck
  fe(c, cx, hy, 62, 72, '#e0bba5'); // head
  pg(c, [[cx - 64, hy + 10], [cx - 66, hy - 30], [cx - 40, hy - 68], [cx, hy - 76], [cx + 40, hy - 68], [cx + 66, hy - 30], [cx + 64, hy + 10], [cx + 56, hy - 24], [cx + 30, hy - 50], [cx - 30, hy - 50], [cx - 56, hy - 24]], '#cfc9c0'); // grey hair
  fe(c, cx - 64, hy + 6, 10, 16, '#d6ae98'); fe(c, cx + 64, hy + 6, 10, 16, '#d6ae98'); // ears
  if (pain > 0.5) { [-1, 1].forEach(d => { const x = cx + d * 22; c.strokeStyle = '#4a3a32'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - d * 9, hy - 2); c.lineTo(x + d * 6, hy + 4); c.lineTo(x - d * 9, hy + 9); c.stroke(); }); } // screwed shut
  else if (shut > 0.5) { ln(c, cx - 30, hy + 4, cx - 14, hy + 4, 3, '#4a3a32'); ln(c, cx + 14, hy + 4, cx + 30, hy + 4, 3, '#4a3a32'); }
  else { fe(c, cx - 22, hy + 4, 5, 5.5, '#2a211c'); fe(c, cx + 22, hy + 4, 5, 5.5, '#2a211c'); }
  const ez = glad * 5, pz = pain * 8; ln(c, cx - 36, hy - 8 - ez + pz * 0.6, cx - 10, hy - 14 - ez - pz * 0.5, 5, '#9a948c'); ln(c, cx + 10, hy - 14 - ez - pz * 0.5, cx + 36, hy - 8 - ez + pz * 0.6, 5, '#9a948c'); // tired, heavy brows; knotted up in pain
  ln(c, cx - 6, hy - 4, cx - 2, hy + 4, 2, '#b68b76'); // the crease between the brows
  pg(c, [[cx - 4, hy + 6], [cx + 6, hy + 26], [cx - 6, hy + 28]], '#c99d88'); // nose
  if (glad > 0.01) { c.strokeStyle = '#7d5747'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - 16 - glad * 5, hy + 44 - glad * 5); c.quadraticCurveTo(cx, hy + 44 + glad * 11, cx + 16 + glad * 5, hy + 44 - glad * 5); c.stroke(); [-1, 1].forEach(d => ln(c, cx + d * 40, hy + 2, cx + d * 47, hy - 2 + 1, 1.6, `rgba(150,100,80,${0.6 * glad})`)); }
  else ln(c, cx - 16, hy + 44, cx + 16, hy + 44, 3, '#7d5747'); // mouth, flat
  ln(c, cx - 40, hy + 22, cx - 34, hy + 38, 2, 'rgba(150,100,80,0.5)'); ln(c, cx + 40, hy + 22, cx + 34, hy + 38, 2, 'rgba(150,100,80,0.5)');
}

// A camera on the character: centre (fx, fy) in world px, zoom z, kept inside the world.
function camApply(c, fx, fy, z, worldW) {
  const br = tune.camBreath; fx += Math.sin(state.t * 0.33) * br / z; fy += Math.sin(state.t * 0.23 + 1.3) * br * 0.6 / z; // the camera breathes
  const hw = W / 2 / z, hh = H / 2 / z;
  fx = clamp(fx, hw, Math.max(hw, worldW - hw)); fy = clamp(fy, hh, H - hh);
  c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-fx, -fy);
  return fx - hw; // the view's left edge, in world px
}

// ---- The day's state -------------------------------------------------------------------
const STREET = { startX: 60 };
function streetCenter() { return W / 2 / tune.streetZoom; } // where John reaches the middle of the screen
function streetSpeed() { return (streetCenter() - STREET.startX) / tune.streetPhaseA; }
function doorX() { return streetCenter() + streetSpeed() * (tune.streetPhaseB + tune.streetPhaseC); }
// Close on John while he walks; in the last seconds pull back to show the workshop.
function streetView(S) {
  const Z = tune.streetZoom, dX = doorX(), span = streetSpeed() * tune.revealTime;
  const k = ease(clamp((S.x - (dX - span)) / span, 0, 1));
  const z = lerp(Z, 1, k);
  const fx = lerp(Math.max(S.x + (S.lead ?? 50), W / 2 / Z), dX - 20, k), fy = lerp(H - H / 2 / Z, H / 2, k);
  return { fx, fy, z, left: fx - W / 2 / z };
}
function dayInit() {
  return { scene: 'opening', sub: {}, t: 0, trans: null, done: {}, garden: { x: 245, mode: 'door', mt: 0, level: 0, shown: 0, cam: { x: 330, y: 470, z: tune.gardenZoom } }, street: null, deskT: 0 };
}
function streetInit() {
  const crowd = [];
  for (let i = 0; i < tune.crowd; i++) {
    const depth = rng(), dir = rng() < 0.5 ? -1 : 1, woman = rng() < 0.42;
    crowd.push({ x: -200 + rng() * 1700, y: 580 + depth * 56, h: 150 + depth * 34 + rng() * 10, dir, v: tune.crowdSpeed * (0.8 + rng() * 0.45), ph: rng() * 6,
      woman, bag: rng() < 0.35, hat: woman ? '' : ['cap', 'bowler', 'top', ''][Math.floor(rng() * 4)], g: 0.38 + rng() * 0.25 });
  }
  crowd.sort((a, b) => a.y - b.y);
  return { x: STREET.startX, walking: false, ph: 0, crowd, stopT: -1, stepT: 0, clockT: -1, tockT: 0 };
}
function startTrans(to, kind) { const D = state.day; D.trans = { to, kind, k: 0, dur: kind === 'fade' ? tune.fadeTime : kind === 'match' ? tune.matchTime : tune.slideTime }; }
function music(name, ...a) { if (audio && !muted) SFX[name](audio, ...a); }
// Which piece of music runs under the scene: the orphanage has its own, so do the memories of Mary;
// the music box and the last smile are heard alone; everything else is John's present.
const ORPHAN_SCENES = new Set(['yard', 'hands', 'window']), MARY_SCENES = new Set(['memory', 'bulbs']);
function musicTrack() {
  const D = state.day; if (!D || !D.sub) return 'present';
  const m = name => D.sub[name] && D.sub[name].m;
  if (ORPHAN_SCENES.has(D.scene) || (D.scene === 'walk' && (['shift', 'mother'].includes(m('walk')) || (m('walk') === 'walk' && D.sub.walk.way > tune.walkTime - tune.orphanLead)))) return 'orphan';
  if (D.scene === 'memory') return m('memory') === 'glow' ? 'mary' : null; // with the horse, the music waits for its rocking
  if (MARY_SCENES.has(D.scene) || (D.scene === 'cleared' && !['walk', 'walk2'].includes(m('cleared')))) return 'mary';
  if (['wedding', 'clouds', 'smile'].includes(D.scene) || (D.scene === 'drawer' && m('drawer') === 'play')) return null; // the music box, the clouds' slowing waltz, and his last smile have their own
  return 'present';
}
// The day's sound: ambience level, street murmur and music level, read by the main loop.
function dayAmbience() {
  const D = state.day, G = D.garden, S = D.street;
  if (DAY1_SOUND[D.scene]) return DAY1_SOUND[D.scene](D);
  const hushed = D.hush && state.t < D.hush;
  let mur = 0;
  if (D.scene === 'garden' && G.level >= 3) mur = 0.6 * clamp((G.mt - tune.gardenLinger) / tune.gardenAfter, 0, 1); // the street is heard before it is seen
  if (D.scene === 'garden' && D.trans) mur = 0.6;
  if (D.scene === 'street') mur = S && S.stopT >= 0 ? 0.6 * (1 - clamp(S.stopT / tune.doorPause, 0, 1)) : 0.6;
  return { lvl: hushed ? 0 : 0.45, mur: hushed ? 0 : mur, mus: hushed ? 0 : 1 };
}

function updateDay(dt) {
  const s = state, D = s.day;
  if (D.trans) {
    D.trans.k += dt / D.trans.dur;
    if (D.trans.k >= 1) { D.scene = D.trans.to; D.t = 0; D.trans = null; events.push({ type: 'scene', name: D.scene }); }
    return;
  }
  D.t += dt;
  const holding = ptr.down || down.has('Space');
  const once = (k, fn) => { if (!D.done[k]) { D.done[k] = true; fn(); } };
  if (DAY1[D.scene]) DAY1[D.scene](dt, D, once);
  else if (D.scene === 'dawn') {
    if (D.t > 0.4) once('rooster', () => { sfx('rooster'); setTimeoutStep(1.7, () => sfx('bell')); setTimeoutStep(3.3, () => sfx('bell')); });
    if (D.t >= (isDay3() ? tune.dawnDay3 : tune.dawnTime)) startTrans('bed', 'fade');
  } else if (D.scene === 'bed') {
    if (D.t >= eyesAt()) once('eyes', () => { events.push({ type: 'eyes' }); D.hush = state.t + tune.hushTime; if (audio) SFX.cutMusic(audio); }); // waking: a hard silence
    const pushAt = eyesAt() + tune.bedAfterEyes;
    D.bedPush = ease(clamp((D.t - pushAt) / tune.bedPushTime, 0, 1)); // he looks at her pillow; the camera goes to her tulip
    if (D.t >= pushAt + tune.bedPushTime) { // match cut: her yellow tulip dissolves into a grey one in his garden
      const G = D.garden; G.mode = 'hold'; G.mt = 0; G.cam = { x: 904, y: 556, z: tune.matchGardenZoom };
      startTrans('garden', 'match');
    }
  } else if (D.scene === 'garden') {
    const G = D.garden; G.mt += dt;
    if (G.mode === 'hold') { if (G.mt >= tune.matchHold) { G.mode = 'door'; G.mt = 0; } }
    else if (G.mode === 'door') { if (G.mt > 0.2) once('door', () => sfx('creak')); if (G.mt >= tune.doorTime) { G.mode = 'walk'; G.mt = 0; } }
    else if (G.mode === 'walk') {
      G.x = Math.min(tune.gardenStopX, G.x + tune.gardenWalkSpeed * dt);
      G.step = (G.step || 0) + dt; if (G.step > 0.45) { G.step = 0; sfx('step'); }
      if (G.x >= tune.gardenStopX) { G.mode = 'idle'; G.mt = 0; }
    } else if (G.mode === 'idle') {
      const onBed = ptr.tapped; // a click anywhere in the garden frame
      if (G.level < 3 && (onBed || pressed('Space') || pressed('Enter'))) { G.mode = 'tend'; G.mt = 0; events.push({ type: 'tend', level: G.level + 1 }); }
      if (G.level >= 3 && G.mt >= (tune.gardenLinger + tune.gardenAfter) * (isDay3() ? 0.8 : 1)) startTrans('chair', 'slide');
    } else if (G.mode === 'tend') {
      G.beat = (G.beat || 0) + dt; if (G.beat > 0.5) { G.beat = 0; sfx('pat'); }
      if (G.mt >= tune.tendTime) { G.mode = 'idle'; G.mt = 0; G.level += isDay3() ? 3 : 1; music('waltz', G.level - 1, tune.musicVol); } // on Day 3 his hands know the way: one spell does it // a piece of the wedding waltz on a music box
    }
    G.shown += (G.level - G.shown) * Math.min(1, dt * 1.6); // the yellow comes in softly
    // the camera stays close on John; it pulls back only when the whole garden has turned yellow
    let tx = G.x + 140, ty = 470, tz = tune.gardenZoom;
    if (G.mode === 'hold') { tx = 904; ty = 556; tz = tune.matchGardenZoom; }
    if (G.mode === 'door') tx = 330;
    if (G.mode === 'tend') { tx = G.x + 110; ty = 500; tz = tune.tendZoom; }
    if (G.level >= 3 && G.mode === 'idle' && G.mt >= tune.gardenLinger) { tx = W / 2; ty = H / 2; tz = 1; } // a pause on John first, looking
    const r = Math.min(1, dt * (G.level >= 3 ? 0.9 : 1.8));
    G.cam.x += (tx - G.cam.x) * r; G.cam.y += (ty - G.cam.y) * r; G.cam.z += (tz - G.cam.z) * r;
  } else if (D.scene === 'street') {
    if (!D.street) D.street = streetInit();
    const S = D.street, end = doorX();
    S.walking = holding && S.x < end;
    S.lead = S.lead ?? 50; S.lead += ((S.walking ? tune.leadRoom : 50) - S.lead) * Math.min(1, dt * 1.1); // room ahead of him, eased
    if (S.walking) {
      S.x = Math.min(end, S.x + streetSpeed() * dt); S.ph += dt * 5; // slow, heavy steps
      S.stepT += dt; if (S.stepT > 0.42) { S.stepT = 0; sfx('step'); }
    }
    const cam = streetView(S).left;
    for (const p of S.crowd) {
      p.x += p.dir * p.v * dt; p.ph += dt * p.v / tune.crowdStride; // long, calm strides: they cover ground fast without flailing
      if (p.x < cam - 220) p.x += W + 440; else if (p.x > cam + W + 220) p.x -= W + 440;
    }
    // time passing: a close insert of the tower clock, its hands running through the morning
    if (S.clockT < 0 && S.x >= streetCenter() + streetSpeed() * tune.streetPhaseB * 0.3) { S.clockT = 0; sfx('bell'); }
    if (S.clockT >= 0 && S.clockT < tune.clockInsertTime) { S.clockT += dt; S.tockT += dt; if (S.tockT > 0.3) { S.tockT = 0; S.tick = !S.tick; music('tock', S.tick); } }
    if (S.x >= end && S.stopT < 0) [0.3, 0.9, 1.4, 2.0, 2.5].forEach(t => setTimeoutStep(t, () => sfx('carve'))); // the knife is heard before the bench is seen
    if (S.x >= end) { if (S.stopT < 0) S.stopT = 0; S.stopT += dt; if (S.stopT >= tune.doorPause) startTrans('desk', 'slideUp'); }
  } else if (D.scene === 'desk') {
    D.deskT += dt;
    if (D.deskT > tune.deskDay2Time || (D.deskT > tune.deskSettle && (ptr.tapped || pressed('Enter') || pressed('Space')))) startDay2Bench(); // D2.6, in day2.js
  }
}
function w0(S) { return streetWarmth(S); }
function streetWarmth(S) { const a = streetCenter(), b = doorX(); const k = clamp((S.x - a) / (b - a), 0, 1); return k < 0.5 ? k / 0.5 * tune.warmthAtB : tune.warmthAtB + (k - 0.5) / 0.5 * (1 - tune.warmthAtB); }

// ---- Drawing ---------------------------------------------------------------------------
// Every scene sits in a bordered frame on a dark page, like a panel of a picture book.
// A big moment opens its frame almost to the screen's left and right edges.
const PAGE = '#16110e', BORDER = '#efe6d4';
const FRAME_BIG = { x: 22, y: 40, w: 1236, h: 640 };
const FRAME_MID = { x: 130, y: 76, w: 1020, h: 568 };
function lerpRect(a, b, k) { return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), w: lerp(a.w, b.w, k), h: lerp(a.h, b.h, k) }; }
function frameFor(name) {
  const D = state.day;
  if (DAY1_FRAME[name]) return DAY1_FRAME[name];
  if (name === 'dawn') return FRAME_BIG;
  if (name === 'bed') return { x: 250, y: 70, w: 780, h: 580 };
  if (name === 'garden') {
    const G = D.garden, k = G.level >= 3 ? clamp((tune.gardenZoom - G.cam.z) / (tune.gardenZoom - 1), 0, 1) : 0;
    return lerpRect(FRAME_MID, FRAME_BIG, ease(k));
  }
  if (name === 'street') {
    const S = D.street; if (!S) return FRAME_MID;
    const k = clamp((tune.streetZoom - streetView(S).z) / (tune.streetZoom - 1), 0, 1);
    return lerpRect(FRAME_MID, FRAME_BIG, ease(k));
  }
  return { x: (W - 540) / 2, y: (H - 540) / 2, w: 540, h: 540 }; // desk
}
// Draw one scene inside rect r, its content centred in the frame and clipped to it.
function drawFramed(c, name, t, r, dx = 0, dy = 0, dark = 0) {
  if (name === 'opening') { c.save(); c.globalAlpha = 1 - dark; DAY_DRAW.opening(c, t); c.restore(); return; } // the title has no frame: it is the page itself
  c.save(); c.translate(dx, dy);
  c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(r.x + 8, r.y + 10, r.w, r.h); // a soft drop shadow on the page
  c.save(); c.beginPath(); c.rect(r.x, r.y, r.w, r.h); c.clip();
  c.translate(r.x + r.w / 2 - W / 2 + state.shake[0], r.y + r.h / 2 - H / 2 + state.shake[1]);
  DAY_DRAW[name](c, t);
  paper(c);
  c.restore();
  if (dark > 0) { c.fillStyle = `rgba(0,0,0,${dark})`; c.fillRect(r.x, r.y, r.w, r.h); }
  c.strokeStyle = BORDER; c.lineWidth = 5; c.strokeRect(r.x - 2.5, r.y - 2.5, r.w + 5, r.h + 5);
  c.restore();
}
function drawDay(c) {
  const D = state.day;
  c.fillStyle = PAGE; c.fillRect(0, 0, W, H);
  if (!D.trans) {
    const r = frameFor(D.scene);
    drawFramed(c, D.scene, D.t, r);
    if (DAY1_INSERT[D.scene]) DAY1_INSERT[D.scene](c, D, r);
    const S = D.street;
    if (D.scene === 'street' && S && S.clockT >= 0 && S.clockT < tune.clockInsertTime) { // an insert: the tower clock
      const k = S.clockT / tune.clockInsertTime, a = clamp(Math.min(k / 0.1, (1 - k) / 0.1), 0, 1);
      const ir = { x: r.x + r.w - 320, y: r.y + 30 - (1 - a) * 16, w: 280, h: 280 }; // ahead of John, clear of him
      c.save(); c.globalAlpha = a; drawFramed(c, 'clock', S.clockT, ir); c.restore();
    }
    return;
  }
  const raw = D.trans.k, kind = D.trans.kind, from = frameFor(D.scene), to = frameFor(D.trans.to);
  if (kind === 'match') { // one tulip becomes another, in the same place on the page
    const a = ease(raw), r = lerpRect(from, to, a);
    drawFramed(c, D.scene, D.t, r);
    c.save(); c.globalAlpha = a; drawFramed(c, D.trans.to, 0, r); c.restore();
    return;
  }
  if (kind === 'fade') { // the frame darkens, reshapes, and opens on the next scene
    const r = lerpRect(from, to, ease(raw));
    if (raw < 0.5) drawFramed(c, D.scene, D.t, r, 0, 0, raw * 2);
    else drawFramed(c, D.trans.to, 0, r, 0, 0, 2 - raw * 2);
    return;
  }
  // turning to the next panel: the old frame leaves, a beat of empty page, the new one arrives
  // slideUp: the view tilts up, the next panel comes down from above; rise: the old panel goes up and the next comes up from below
  const up = kind === 'slideUp', rise = kind === 'rise', v = up ? 1 : rise ? -1 : 0, dist = v ? H : W;
  const kOut = ease(clamp(raw / 0.6, 0, 1)), kIn = ease(clamp((raw - 0.4) / 0.6, 0, 1));
  if (kOut < 1) drawFramed(c, D.scene, D.t, from, v ? 0 : -dist * kOut, v * dist * kOut);
  if (kIn > 0) drawFramed(c, D.trans.to, 0, to, v ? 0 : dist * (1 - kIn), -v * dist * (1 - kIn));
}

const DAY_DRAW = {
  dawn(c, t) {
    c.save(); camApply(c, W / 2, lerp(H * 0.64, H * 0.46, ease(t / tune.dawnTime)), tune.dawnZoom, W); // a slow tilt up to the tower
    c.fillStyle = lin(c, 0, 0, 0, H, null, '#5f6f8e', '#f2c9a0'); c.fillRect(0, 0, W, H);
    fe(c, W * 0.72, H * 0.74, 70, 70, 'rgba(255,226,170,0.9)');
    c.fillStyle = rad(c, W * 0.72, H * 0.74, 60, 420, [[0, 'rgba(255,215,160,0.55)'], [1, 'rgba(255,215,160,0)']]); c.fillRect(0, 0, W, H);
    pg(c, [[0, H * 0.7], [W * 0.3, H * 0.62], [W * 0.6, H * 0.68], [W, H * 0.6], [W, H], [0, H]], '#8a7f8f'); // far hills
    const tx = W * 0.6, top = H * 0.24; // the church tower
    rr(c, tx - 40, top, 80, H, 2, '#4d4a5e');
    pg(c, [[tx - 46, top + 2], [tx, top - 120], [tx + 46, top + 2]], '#433f52', { sharp: true });
    ln(c, tx, top - 120, tx, top - 150, 3, '#433f52'); ln(c, tx - 9, top - 140, tx + 9, top - 140, 3, '#433f52');
    rr(c, tx - 20, top + 30, 40, 52, 18, '#2a2733');
    const sw = Math.sin(t * 2.4) * 0.5 * Math.max(0, 1 - t / 7);
    c.save(); c.translate(tx, top + 40); c.rotate(sw); pg(c, [[-13, 30], [-10, 8], [0, 2], [10, 8], [13, 30]], '#d1a94e'); c.restore();
    const roofs = [[-0.02, 0.2, 0.68], [0.17, 0.33, 0.74], [0.31, 0.5, 0.7], [0.66, 0.82, 0.74], [0.8, 1.02, 0.68]];
    roofs.forEach(([a, b, y0], i) => {
      const x0 = a * W, x1 = b * W, m = (x0 + x1) / 2, y1 = y0 - 0.18;
      pg(c, [[x0, H], [x0, y0 * H], [m, y1 * H], [x1, y0 * H], [x1, H]], i % 2 ? '#514a5c' : '#5d5466', { sharp: true });
      pg(c, [[x0 - 4, y0 * H + 2], [m, y1 * H - 4], [x1 + 4, y0 * H + 2], [x1 - 6, y0 * H + 10], [m, y1 * H + 6], [x0 + 6, y0 * H + 10]], '#eef0f4');
      rr(c, m + 30, y1 * H + 10, 16, 40, 2, '#463f50');
      rr(c, m - 14, y0 * H + 46, 14, 18, 2, 'rgba(255,205,130,0.85)');
    });
    const rx = W * 0.1, ry = H * 0.62; // the rooster on a fence post
    rr(c, rx - 8, ry, 16, H, 2, '#3a2f29'); ln(c, 0, ry + 40, W * 0.25, ry + 44, 5, '#3a2f29');
    const crow = t > 0.4 && t < 2.3 ? 1 : 0;
    c.save(); c.translate(rx, ry); c.rotate(-0.25 * crow);
    fe(c, 0, -22, 22, 16, '#2c2421');
    pg(c, [[-16, -28], [-44, -60], [-34, -26], [-50, -42], [-28, -14]], '#241d1a');
    ln(c, 12, -30, 20, -52, 11, '#2c2421'); fe(c, 22, -56, 9, 8, '#2c2421');
    pg(c, [[18, -64], [23, -72], [26, -63]], '#9b2f22'); pg(c, [[30, -57], [38 + crow * 3, -55 - crow * 4], [30, -52]], '#c99232');
    ln(c, -5, -8, -5, 0, 3, '#2c2421'); ln(c, 5, -8, 5, 0, 3, '#2c2421');
    c.restore();
    c.restore();
    snowfall(c, 40, 22, 0.5);
    softVignette(c, 0.3);
  },
  clock(c, t) { // the church tower's clock, close: stone, snow, hands running from seven to eight
    const cx = W / 2, cy = H / 2;
    c.fillStyle = lin(c, 0, cy - 160, 0, cy + 160, null, '#6f6c72', '#55525a'); c.fillRect(cx - 200, cy - 200, 400, 400);
    c.strokeStyle = 'rgba(30,28,34,0.25)'; c.lineWidth = 2; for (let y = cy - 200; y < cy + 200; y += 34) { c.beginPath(); c.moveTo(cx - 200, y); c.lineTo(cx + 200, y); c.stroke(); }
    fe(c, cx, cy, 118, 118, '#3c3944'); fe(c, cx, cy, 104, 104, '#e9e2d0');
    for (let i = 0; i < 12; i++) { const an = i / 12 * Math.PI * 2; ln(c, cx + Math.sin(an) * 84, cy - Math.cos(an) * 84, cx + Math.sin(an) * 96, cy - Math.cos(an) * 96, i % 3 ? 3 : 6, '#3a3640'); }
    const k = ease(clamp(t / tune.clockInsertTime, 0, 1)), mn = (5 + k * 60) / 60, hr = (7 + mn) / 12;
    c.save(); c.translate(cx, cy); c.rotate(hr * Math.PI * 2); pg(c, [[-5, 8], [0, -58], [5, 8]], '#2a2730'); c.restore();
    c.save(); c.translate(cx, cy); c.rotate(mn * Math.PI * 2); pg(c, [[-3.5, 10], [0, -86], [3.5, 10]], '#2a2730'); c.restore();
    fe(c, cx, cy, 7, 7, '#2a2730');
    pg(c, [[cx - 124, cy - 112], [cx + 124, cy - 112], [cx + 110, cy - 102], [cx - 110, cy - 102]], '#eef0f4'); // snow on the ledge
    coolGrade(c, 0.4);
    snowfall(c, 30, 30, 0.7);
  },
  bed(c, t) {
    // seen from the ceiling: cold, still, blue-grey; one warm spot, the tulip on her pillow
    c.fillStyle = '#2f3846'; c.fillRect(0, 0, W, H);
    const rk = ease(clamp(t / tune.bedRevealTime, 0, 1)); // the reveal: her tulip first, then John alone beside it
    const pk = state.day.bedPush || 0; // the end: back to her tulip, for the match cut
    c.save(); camApply(c, lerp(lerp(782, 640, rk), 782, pk), lerp(lerp(210, 250, rk), 205, pk), lerp(lerp(tune.bedRevealZoom, tune.bedZoom, rk) + t * 0.02, tune.matchBedZoom, pk), W);
    for (let x = 0; x < W; x += 64) { c.fillStyle = x / 64 % 2 ? '#323c4b' : '#2c3542'; c.fillRect(x, 0, 64, H); }
    rr(c, 300, 300, 680, 360, 14, '#3a3d52'); // a worn rug
    rr(c, 320, 160, 110, 110, 6, '#4a4f5c'); // the bedside table and its cold lamp
    fe(c, 375, 205, 26, 26, '#5d6370'); fe(c, 375, 205, 12, 12, '#7c8290');
    rr(c, 440, 100, 400, 560, 12, '#4b5464'); // bed frame
    rr(c, 440, 100, 400, 36, 10, '#262c36'); // iron headboard
    rr(c, 456, 140, 368, 506, 10, '#aeb6c2'); // sheet
    rr(c, 474, 156, 156, 78, 26, '#cdd3dc'); rr(c, 650, 156, 156, 78, 26, '#cdd3dc'); // pillows
    // her pillow: smooth, the small tulip embroidered in its corner
    ln(c, 782, 226, 782, 206, 2, '#6f8a5c'); pg(c, [[782, 224], [772, 210], [774, 208], [782, 218]], '#7f9a66'); pg(c, [[782, 222], [792, 212], [790, 210], [782, 216]], '#7f9a66'); // stem and two leaves
    pg(c, [[774, 206], [772, 193], [777, 197], [782, 189], [787, 197], [792, 193], [790, 206], [786, 210], [778, 210]], '#e7c24a'); ln(c, 782, 197, 782, 207, 1.2, 'rgba(176,130,30,0.8)'); // the cup of a tulip, three points, in yellow thread
    // the blanket: raised over John on the left, flat on the right
    rr(c, 456, 262, 368, 384, 12, '#5a6a80');
    rr(c, 456, 262, 368, 24, 8, '#c5ccd6'); // the turned-down sheet
    fe(c, 552, 420, 74, 170, 'rgba(120,140,165,0.45)'); // his body under it
    c.strokeStyle = 'rgba(40,50,65,0.5)'; c.lineWidth = 2; [330, 430, 530].forEach(y => { c.beginPath(); c.moveTo(480, y); c.quadraticCurveTo(560, y + 18, 620, y - 4); c.stroke(); });
    // John's face on his pillow
    const fx = 552, fy = 205;
    fe(c, fx, fy - 6, 40, 36, '#bfbab4'); // grey hair against the pillow
    fe(c, fx, fy + 8, 30, 34, '#d9b7a3');
    const open = t >= eyesAt();
    const look = clamp((t - eyesAt() - 0.7) / 0.6, 0, 1) * 4; // his eyes turn to her pillow
    if (open) { fe(c, fx - 11 + look, fy + 6, 3, 3.4, '#2a211c'); fe(c, fx + 11 + look, fy + 6, 3, 3.4, '#2a211c'); }
    else { ln(c, fx - 16, fy + 6, fx - 7, fy + 7, 2, '#6b4f43'); ln(c, fx + 7, fy + 7, fx + 16, fy + 6, 2, '#6b4f43'); }
    ln(c, fx - 17, fy - 1, fx - 6, fy - 4, 3, '#8f8a84'); ln(c, fx + 6, fy - 4, fx + 17, fy - 1, 3, '#8f8a84'); // tired brows
    fe(c, fx, fy + 15, 3.4, 4, '#c99d88'); ln(c, fx - 6, fy + 27, fx + 6, fy + 27, 2, '#8d6656');
    band(c, [[600, 300], [540, 290], [486, 296]], [30, 26, 22], '#7d8aa0'); // his arm in a pyjama sleeve, over the blanket
    fe(c, 474, 298, 14, 11, '#d9b7a3', 0.2); // the hand, open, on the cold sheet
    if (state.day.sleepHorse || state.day.n === 2) { toyHorse(c, 566, 352, 0.75, 0, 0.6); band(c, [[640, 330], [590, 340], [530, 330]], [28, 26, 20], '#7d8aa0'); fe(c, 522, 328, 14, 11, '#d9b7a3', 0.2); } // the wooden horse, held
    // pale cold light from the window, across the bed
    c.save(); c.globalCompositeOperation = 'lighter';
    c.fillStyle = 'rgba(150,175,210,0.13)'; pg(c, [[W, 40], [W, 260], [520, 720], [260, 720]], c.fillStyle);
    c.restore();
    c.restore();
    softVignette(c, 0.55);
  },
  garden(c, t) {
    // close framing: John large, the bed of tulips filling the lower right
    const G = state.day.garden, warm = 0, GY = 650; // John's world stays grey: only the tulips take colour
    const cam = G.cam, open = G.mode === 'door' ? ease(G.mt / tune.doorTime) : 1;
    const near = clamp((cam.z - 1) / (tune.gardenZoom - 1), 0, 1.6);
    layer(c, c => { // everything behind the tulips, softly out of focus when the camera is close
      c.save(); camApply(c, cam.x, cam.y, cam.z, W);
    c.fillStyle = lin(c, 0, 0, 0, H, null, mixc('#7d8185', '#efdcb8', warm), mixc('#9a9d9f', '#f6e7c8', warm)); c.fillRect(0, 0, W, H);
    if (warm > 0) { c.fillStyle = rad(c, 1100, 120, 20, 700, [[0, `rgba(255,214,140,${0.45 * warm})`], [1, 'rgba(255,214,140,0)']]); c.fillRect(0, 0, W, H); }
    // low clouds and bare winter trees far behind, paler with distance
    [[260, 120, 160], [700, 80, 220], [1080, 140, 180]].forEach(([x, y, r], i) => { fe(c, x, y, r, r * 0.28, 'rgba(160,163,166,0.55)'); fe(c, x + r * 0.4, y - 14, r * 0.5, r * 0.22, 'rgba(160,163,166,0.55)'); });
    [[470, 0.9], [640, 1.1], [905, 0.8], [1150, 1]].forEach(([x, k], i) => {
      const tc = '#8b8e8f', top = 470 - 230 * k;
      band(c, [[x, 472], [x + 4, top + 80 * k], [x - 6, top]], [16 * k, 9 * k, 3], tc);
      [[-1, 0.45], [1, 0.6], [-1, 0.75], [1, 0.3]].forEach(([d, h], j) => { const by = 472 - (472 - top) * h; band(c, [[x, by], [x + d * 40 * k, by - 50 * k], [x + d * 62 * k, by - 66 * k]], [6 * k, 3, 1.5], tc); });
    });
    c.fillStyle = lin(c, 0, 250, 0, 480, null, 'rgba(176,184,192,0)', 'rgba(176,184,192,0.55)'); c.fillRect(0, 250, W, 230); // mist
    // a low fence and the neighbour's wall far behind
    pg(c, [[0, 470], [W, 470], [W, GY], [0, GY]], '#7f8281');
    for (let x = 360; x < W + 40; x += 58) { rr(c, x, 400, 14, 120, 3, '#5a5957'); pg(c, [[x, 400], [x + 7, 388], [x + 14, 400]], '#5a5957'); fe(c, x + 7, 391, 9, 4, '#a8abac'); }
    ln(c, 350, 428, W + 20, 428, 7, '#5a5957'); ln(c, 350, 482, W + 20, 482, 7, '#5a5957');
    pg(c, [[0, GY - 10], [W, GY - 10], [W, H], [0, H]], '#b4b7b8'); // snow, grey in the overcast
    // the house at the left, its door
    rr(c, -60, 120, 400, GY - 110, 4, '#66605e');
    c.strokeStyle = 'rgba(40,38,38,0.18)'; c.lineWidth = 2; for (let y = 160; y < GY; y += 26) { c.beginPath(); c.moveTo(-60, y); c.lineTo(340, y); c.stroke(); } // weatherboards
    rr(c, 250, 120, 90, GY - 110, 2, '#59544f'); // the house's shaded side
    rr(c, 240, 10, 40, 90, 2, '#4a4644'); rr(c, 234, 4, 52, 12, 2, '#3f3c3b'); // chimney
    fe(c, 268, -26, 26, 14, 'rgba(150,152,155,0.5)'); fe(c, 290, -52, 34, 16, 'rgba(150,152,155,0.35)');
    pg(c, [[-80, 130], [140, 20], [360, 130], [360, 142], [-80, 142]], '#3f3c3b', { round: 4 });
    rr(c, 30, 200, 120, 130, 4, '#3a3536'); rr(c, 22, 328, 136, 12, 3, '#77726e'); // window and its sill rr(c, 38, 208, 104, 114, 2, '#5a5d6a'); ln(c, 90, 208, 90, 322, 4, '#3a3536'); ln(c, 38, 265, 142, 265, 4, '#3a3536');
    rr(c, 180, GY - 300, 130, 300, 4, '#211b19'); // the doorway
    rr(c, 180, GY - 300, 130 * (1 - open * 0.82), 300, 4, '#4a4440'); if (open < 0.3) { rr(c, 196, GY - 280, 98, 110, 4, '#433d3a'); rr(c, 196, GY - 150, 98, 120, 4, '#433d3a'); } fe(c, 180 + 112 * (1 - open * 0.82), GY - 150, 6, 6, '#8d8a84');
    rr(c, 168, GY - 10, 154, 14, 3, '#6f6c6a'); // the step
      c.restore();
    }, near * tune.dofBlur);
    c.save(); camApply(c, cam.x, cam.y, cam.z, W);
    // the tulip bed
    rr(c, 400, GY - 26, 900, 56, 22, '#4a4542');
    const lv = G.shown;
    const petal = lv < 1 ? mixc('#707074', '#efe3a6', lv) : lv < 2 ? mixc('#efe3a6', '#f2cf52', lv - 1) : mixc('#f2cf52', '#ffbf12', lv - 2);
    const petalD = shadeC(petal);
    const stem = mixc('#5f6461', '#5f8a45', Math.min(1, lv / 2)), droop = Math.max(0, 1 - lv / 3);
    const glow = G.mode === 'idle' && G.level < 3 ? 0.08 + 0.07 * Math.sin(state.t * 3) : 0;
    if (glow) { c.fillStyle = rad(c, 860, 560, 40, 520, [[0, `rgba(255,240,200,${glow})`], [1, 'rgba(255,240,200,0)']]); c.fillRect(360, 300, W, 420); }
    for (let i = 0; i < 12; i++) {
      const x = 450 + i * 70 + (i % 2) * 10, base = GY - 6, hgt = 130 + (i % 3) * 22;
      const tipX = x + droop * (34 + (i % 2) * 10), tipY = base - hgt + droop * 44;
      pg(c, [[x - 3, base], [x - 36, base - 62], [x - 6, base - 30]], stem); pg(c, [[x + 3, base], [x + 32, base - 54], [x + 6, base - 24]], stem);
      c.strokeStyle = stem; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x, base - hgt * 0.75, tipX, tipY); c.stroke();
      c.save(); c.translate(tipX, tipY); c.rotate(droop * 1.9);
      pg(c, [[-17, 4], [-19, -24], [-7, -13], [0, -29], [7, -13], [19, -24], [17, 4], [0, 12]], petal);
      pg(c, [[-7, -13], [0, -29], [7, -13], [0, 8]], petalD);
      c.restore();
    }
    // John: out of the door, to the middle of the garden, bending to work
    if (G.mode !== 'door' || open > 0.5) {
      const tending = G.mode === 'tend', bend = tending ? Math.sin(Math.min(1, G.mt / tune.tendTime) * Math.PI) : 0;
      person(c, { x: G.x, y: GY + 4, h: 330, f: 1, ph: G.x / 26, moving: G.mode === 'walk', bend: bend * 0.9, col: johnCol(tune.johnGrey), face: true, moustache: true, stoop: tune.johnStoop, t: state.t });
    }
    c.restore();
    layer(c, c => gardenForeground(c, cam.x * cam.z), tune.fgBlur);
    coolGrade(c, 0.4);
    snowfall(c, 70, 38, 0.75);
    softVignette(c, 0.3);
  },
  street(c, t) {
    const D = state.day, S = D.street || streetInit();
    if (!D.street) D.street = S;
    const V = streetView(S), cam = V.left, w = streetWarmth(S), dX = doorX(), wx = dX - 300, ww = 560;
    const near = clamp((V.z - 1) / (tune.streetZoom - 1), 0, 1);
    layer(c, c => { // the facades, softly out of focus while the camera is close on John
    // sky and the street, ash grey warming to a soft yellow near the workshop
    c.fillStyle = lin(c, 0, 0, 0, 420, null, '#828282', '#9a9a9a'); c.fillRect(0, 0, W, H);
    c.save(); c.translate(-cam * 0.35, 0); // distant rooftops
    for (let i = -1; i < 14; i++) { const x = i * 260; pg(c, [[x, 330], [x + 130, 250 + (i % 3) * 20], [x + 260, 330]], '#747474'); }
    c.restore();
    c.save(); camApply(c, V.fx, V.fy, V.z, 1e6);
    // the facades along the pavement
    let x = -120, i = 0;
    while (x < dX - 300) {
      const bw = 220 + hash(i, 61) * 110, bh = 230 + hash(i, 62) * 90, mid = x + bw / 2;
      const bwarm = 0; // the rest of the street never warms
      const base = ['#686868', '#5e5e5e', '#717171', '#646464'][i % 4], warmBase = ['#b07a5e', '#a88b6a', '#9c6f58', '#b39470'][i % 4];
      rr(c, x, 560 - bh, bw - 6, bh, 2, mixc(base, warmBase, bwarm));
      rr(c, x + bw - 6 - bw * 0.14, 560 - bh, bw * 0.14, bh, 0, shadeC(base, 0.86)); // the side in shadow
      c.strokeStyle = 'rgba(30,32,36,0.14)'; c.lineWidth = 2; for (let y = 560 - bh + 20; y < 560; y += 22) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + bw - 6, y); c.stroke(); }
      rr(c, x - 4, 560 - bh - 12, bw + 2, 14, 2, '#545454'); // cornice
      rr(c, x + 30, 560 - bh - 46, 18, 36, 2, '#575757'); rr(c, x + bw - 70, 560 - bh - 40, 16, 30, 2, '#575757'); // chimneys
      const win = '#4c4c4c', ww3 = (bw - 80) / 3;
      for (let r = 0; r < 2; r++) for (let q = 0; q < 3; q++) {
        const wx0 = x + 22 + q * (bw - 50) / 3, wy0 = 560 - bh + 30 + r * 80;
        rr(c, wx0, wy0, ww3, 50, 2, win); ln(c, wx0 + ww3 / 2, wy0 + 2, wx0 + ww3 / 2, wy0 + 48, 2, '#5c5c5c');
        rr(c, wx0 - 4, wy0 + 50, ww3 + 8, 6, 2, '#7a7a7a'); // sill
      }
      rr(c, mid - 18, 480, 36, 80, 2, '#424242');
      x += bw; i++;
    }
    c.fillStyle = lin(c, 0, 180, 0, 560, null, 'rgba(150,158,170,0.45)', 'rgba(150,158,170,0.05)'); c.fillRect(cam - 60, 180, W + 120, 380); // mist on the upper floors
    // the toy workshop: warm brick, a wide window of little panes lit from inside, the old sign
    rr(c, wx, 250, ww, 310, 2, mixc('#686868', '#a5583f', w));
    rr(c, wx - 6, 236, ww + 12, 18, 2, mixc('#545454', '#6a3d2c', w));
    rr(c, wx + 160, 268, 240, 50, 6, mixc('#777', '#e9d4a0', w)); // the faded sign board
    person(c, { x: wx + 280, y: 312, h: 36, f: 1, ph: 0, moving: 0, col: { coat: mixc('#666', '#b23a2a', w), legs: mixc('#555', '#2f4d77', w), skin: mixc('#999', '#e2b9a0', w), hair: '#222', hat: mixc('#444', '#1e1a17', w) }, hat: 'top' });
    rr(c, wx + 30, 340, 200, 150, 4, mixc('#5a5a5a', '#f3c870', w)); // the shop window
    c.strokeStyle = mixc('#4a4a4a', '#5e3a26', w); c.lineWidth = 5;
    for (let q = 1; q < 4; q++) { c.beginPath(); c.moveTo(wx + 30 + q * 50, 340); c.lineTo(wx + 30 + q * 50, 490); c.stroke(); }
    for (let r = 1; r < 3; r++) { c.beginPath(); c.moveTo(wx + 30, 340 + r * 50); c.lineTo(wx + 230, 340 + r * 50); c.stroke(); }
    fe(c, wx + 90, 470, 14, 18, mixc('#4a4a4a', '#8a5a33', w)); fe(c, wx + 170, 466, 10, 22, mixc('#4a4a4a', '#9b3226', w)); // toys in the window
    rr(c, wx + 270, 400, 90, 160, 4, mixc('#4f4f4f', '#4a2f20', w)); // the big dark door
    fe(c, wx + 345, 482, 5, 5, mixc('#888', '#d1a94e', w));
    rr(c, wx + 390, 340, 140, 150, 4, mixc('#5a5a5a', '#f3c870', w * 0.8));
    // beyond: more of the street
    for (let k = 0; k < 4; k++) rr(c, wx + ww + 6 + k * 250, 300 + (k % 2) * 30, 244, 260, 2, '#636363');
      c.restore();
    }, near * tune.dofBlur);
    c.save(); camApply(c, V.fx, V.fy, V.z, 1e6);
    // pavement and street
    rr(c, cam - 60, 556, W + 120, 10, 0, '#5f5f5f'); // kerb
    pg(c, [[cam - 50, 560], [cam + W + 50, 560], [cam + W + 50, H + 40], [cam - 50, H + 40]], '#767676');
    for (let k = Math.floor((cam - 50) / 80); k < (cam + W + 50) / 80; k++) ln(c, k * 80, 562, k * 80 - 30, H, 2, '#686868');
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.restore();
    // gas lamps along the pavement, unlit in the day
    for (let k = Math.floor((cam - 100) / 460); k < (cam + W + 100) / 460; k++) {
      const lx = k * 460 + 120; if (Math.abs(lx - (wx + 280)) < 320) continue;
      rr(c, lx - 4, 380, 8, 186, 3, '#3f3f3f'); rr(c, lx - 13, 562, 26, 8, 2, '#3a3a3a');
      pg(c, [[lx - 14, 350], [lx + 14, 350], [lx + 10, 384], [lx - 10, 384]], '#6a6a6a'); pg(c, [[lx - 17, 352], [lx, 338], [lx + 17, 352]], '#3f3f3f');
    }
    { c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(70,96,128,0.35)'; c.fillRect(cam - 60, -100, W + 120, H + 200); c.restore(); } // the cool grade, under the workshop's light
    // a soft warm light that belongs to the workshop alone, growing as he nears it
    if (w > 0) { c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = rad(c, wx + 280, 400, 40, tune.workshopGlow, [[0, `rgba(255,200,110,${0.9 * w})`], [0.6, `rgba(255,200,110,${0.35 * w})`], [1, 'rgba(255,200,110,0)']]); c.fillRect(wx - 600, 0, ww + 1200, H + 40); c.restore(); }
    // the crowd: ash grey, faceless; John among them, the only one with colour
    const all = S.crowd.map(p => ({ p })).concat([{ john: true, y: 664 }]);
    all.sort((a, b) => (a.john ? a.y : a.p.y) - (b.john ? b.y : b.p.y));
    for (const e of all) {
      if (e.john) { person(c, { x: S.x, y: 664, h: 196, f: 1, ph: S.ph, moving: S.walking, col: johnCol(tune.johnGrey), face: true, moustache: true, stoop: tune.johnStoop }); continue; }
      const p = e.p, g = Math.round(78 + p.g * 70), gc = `rgb(${g},${g + 3},${g + 9})`, gd = `rgb(${g - 30},${g - 27},${g - 21})`;
      person(c, { x: p.x, y: p.y, h: p.h, f: p.dir, ph: p.ph, moving: 1, skirt: p.woman, hat: p.hat, face: false, bag: p.bag ? gd : null, col: { coat: gc, legs: gd, skin: `rgb(${g + 25},${g + 25},${g + 25})`, hair: gd, hat: gd, shirt: `rgb(${g + 45},${g + 45},${g + 45})` } });
    }
    // before the first step: a soft ring under his feet invites the hold
    if (!S.walking && S.x === STREET.startX) { const sx = S.x, a = 0.25 + 0.2 * Math.sin(state.t * 3); c.strokeStyle = `rgba(255,240,200,${a})`; c.lineWidth = 3; c.beginPath(); c.ellipse(sx, 668, 50, 13, 0, 0, 7); c.stroke(); }
    c.restore();
    layer(c, c => streetForeground(c, S), tune.fgBlur);
    snowfall(c, 60, 34, 0.6 * (1 - w * 0.6));
    softVignette(c, 0.3);
  },
  desk(c, t, cold = tune.lonelyDesk) { // the lamp and the toys stay warm behind him; he does not
    const D = state.day, k = ease(Math.min(1, D.deskT / 1.0));
    c.fillStyle = '#17110d'; c.fillRect(0, 0, W, H);
    const size = 540, x0 = (W - size) / 2, y0 = (H - size) / 2;
    const cx = size / 2;
    c.save(); c.beginPath(); c.rect(x0, y0, size, size); c.clip(); c.translate(x0, y0);
    const dz = tune.deskZoom + Math.min(0.18, D.deskT * 0.025); c.translate(size / 2, 270); c.scale(dz, dz); c.translate(-size / 2, -270); // head, hands and bench fill the frame
    // the workshop wall in dim amber, a shelf of old toys behind him
    c.fillStyle = lin(c, 0, 0, 0, size, null, '#5b4433', '#3a2a1f'); c.fillRect(0, 0, size, size);
    rr(c, 30, 120, 480, 10, 2, '#7a5636');
    fe(c, 90, 100, 14, 20, '#4f6f6a'); rr(c, 150, 76, 14, 44, 3, '#8f3a2c'); rr(c, 176, 76, 14, 44, 3, '#8f3a2c'); fe(c, 420, 104, 30, 16, '#a8835a'); rr(c, 470, 70, 4, 50, 1, '#6a4a30');
    // the lamp's warm pool
    c.fillStyle = rad(c, 400, 300, 20, 360, [[0, 'rgba(255,190,110,0.32)'], [1, 'rgba(255,190,110,0)']]); c.fillRect(0, 0, size, size);
    johnFront(c, size / 2, 210 + Math.sin(state.t * 1.6) * 2, size, (state.t % 4.2) < 0.14 ? 1 : 0);
    // the desk and what is on it
    rr(c, -10, 400, size + 20, 160, 4, '#7b5534'); rr(c, -10, 400, size + 20, 12, 3, '#946a42');
    for (let i = 0; i < 6; i++) { const px = 44 + i * 30; fe(c, px, 382, 9, 10, '#d0a26a'); rr(c, px - 9, 390, 18, 22, 6, '#c4955c'); } // the identical figures
    rr(c, cx - 90, 380, 30, 24, 8, '#e0bba5'); rr(c, cx + 60, 380, 30, 24, 8, '#e0bba5'); // his hands
    fe(c, cx - 30, 360, 14, 16, '#d6aa6c'); rr(c, cx - 42, 368, 26, 36, 8, '#d6aa6c'); // the figure he is carving
    ln(c, cx + 20, 392, cx + 70, 388, 4, '#c9c3b5'); ln(c, cx + 70, 388, cx + 96, 386, 7, '#6b4a30'); // knife
    rr(c, 430, 352, 18, 30, 4, '#a8645a'); rr(c, 430, 380, 18, 22, 3, '#6d7f96'); fe(c, 439, 344, 8, 9, '#cdb6a2'); rr(c, 431, 324, 16, 16, 2, '#2a2420'); // the old tin soldier
    for (let i = 0; i < 8; i++) { const sx = 300 + hash(i, 71) * 120, sy = 404 + hash(i, 72) * 10; c.strokeStyle = '#d6aa6c'; c.lineWidth = 2; c.beginPath(); c.arc(sx, sy, 4, 0, 4); c.stroke(); }
    lonely(c, cold, { pocket: [size / 2, 290, 215, 300] });
    c.restore();
    // the frame
    if (k < 1) { c.fillStyle = `rgba(23,17,13,${1 - k})`; c.fillRect(0, 0, W, H); }
  },
};
