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
// The garden, straight on: his small house, the door on the left, her window and the tulip bed under it on the right (assets/scenes/garden-day.webp).
// inX: his doorstep, where he comes out; back: the bed's back row, that much behind the front one; gy: where he walks; bedX: where he stops to water; fx, fy: the shoot he waters; his: his chair, at the right end of the bed; view: the whole frame; sat: him and her window.
const GARDEN = { gy: 668, inX: 336, bedX: 601, fx: 711, fy: 606, x0: 515, dx: 28, back: 38, his: 902, n: 14, stand: 54, seat: 56, view: { x: 640, y: 372, z: 1.06 }, sat: { x: 760, y: 425, z: 1.22 }, hers: { x: 729, y: 322 }, tend: { x: 690, y: 500 } };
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
  if (S.cart && S.cart.x > -1100 && S.cart.x < W + 800) { // the cart, dark and huge at the lens
    const g = '#4a5562', X = S.cart.x, Y = H + 40, b = state.t * 9;
    c.save(); c.translate(X, Y); c.scale(2.3, 2.3);
    fe(c, 0, -150, 92, 44, g); pg(c, [[-66, -172], [-118, -246], [-92, -256], [-36, -184]], g, { round: 8 }); pg(c, [[-124, -258], [-172, -220], [-162, -204], [-100, -236]], g, { round: 6 }); pg(c, [[-112, -256], [-104, -276], [-96, -254]], g);
    [[-62, 0], [-40, 1.6], [48, 3.1], [70, 4.7]].forEach(([x, p]) => band(c, [[x, -126], [x + Math.sin(b + p) * 16, -62], [x + Math.sin(b + p) * 30, 0]], [15, 11, 9], g));
    band(c, [[88, -164], [116, -130], [112, -90]], [8, 6, 2], g);
    ln(c, 60, -156, 210, -150, 7, g); rr(c, 196, -250, 330, 120, 8, g); rr(c, 196, -264, 330, 16, 4, '#5a6572'); fe(c, 232, -292, 20, 24, g); rr(c, 212, -272, 44, 40, 10, g);
    [[270, -58], [450, -58]].forEach(([x, y]) => { c.strokeStyle = g; c.lineWidth = 11; c.beginPath(); c.arc(x, y, 58, 0, 7); c.stroke(); for (let q = 0; q < 6; q++) ln(c, x, y, x + Math.cos(-b * 0.5 + q * 1.047) * 56, y + Math.sin(-b * 0.5 + q * 1.047) * 56, 5, g); fe(c, x, y, 10, 10, g); });
    c.restore();
  }
  const span = W + 2600;
  [[0, -340, 'bowler'], [1500, 290, '']].forEach(([x0, v, hat], i) => {
    const px = ((x0 - S.x * tune.fgParallax + state.t * v) % span + span) % span - 500;
    if (px < -420 || px > W + 420) return;
    const g = i ? '#56616e' : '#4a5562';
    person(c, { id: 'near' + i, x: px, y: H + 330, h: 1150, f: v > 0 ? 1 : -1, ph: state.t * 4.2 + i, moving: 1, face: false, hat, skirt: i === 1, col: { cool: true, ash: true, coat: g, legs: g, skin: '#6b7683', hair: g, hat: g, shirt: '#626d7a' } });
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
  const fx = lerp(Math.max(S.x + (S.lead ?? 50), W / 2 / Z), dX + 70, k), fy = lerp(H - H / 2 / Z, H / 2, k);
  return { fx, fy, z, left: fx - W / 2 / z };
}
function dayInit() {
  return { scene: 'opening', sub: {}, t: 0, trans: null, done: {}, garden: { x: GARDEN.inX, mode: 'in', mt: 0, grow: 0, look: 0, bow: 0, ph: 0, cam: { ...GARDEN.view } }, street: null, deskT: 0 };
}
function streetInit() {
  const crowd = [];
  for (let i = 0; i < tune.crowd; i++) {
    const depth = rng(), dir = rng() < 0.5 ? -1 : 1, woman = rng() < 0.42;
    crowd.push({ x: -200 + rng() * 1700, y: 580 + depth * 56, h: 150 + depth * 34 + rng() * 10, dir, v: tune.crowdSpeed * (0.8 + rng() * 0.45), ph: rng() * 6,
      woman, bag: rng() < 0.35, hat: woman ? '' : ['cap', 'cap', 'cap', 'bowler', 'cap', 'bowler', 'top', ''][Math.floor(rng() * 8)], g: 0.38 + rng() * 0.25, pair: rng() < tune.pairShare ? (rng() < 0.5 ? 'couple' : 'child') : '' });
  }
  crowd.sort((a, b) => a.y - b.y);
  return { x: STREET.startX, walking: false, ph: 0, crowd, stopT: -1, stepT: 0, clockT: -1, tockT: 0, bump: -1, cart: null };
}
function startTrans(to, kind) { const D = state.day; D.trans = { to, kind, k: 0, dur: kind === 'fade' ? tune.fadeTime : kind === 'match' ? tune.matchTime : tune.slideTime }; }
function music(name, ...a) { if (audio && !muted) SFX[name](audio, ...a); }
// Which piece of music runs under the scene: the orphanage has its own, so do the memories of Mary;
// the music box and the last smile are heard alone; everything else is John's present.
const ORPHAN_SCENES = new Set(['yard', 'hands', 'window']), MARY_SCENES = new Set(['memory', 'bulbs', 'scarf', 'sew', 'wishes', 'lastpage']);
function musicTrack() {
  const D = state.day; if (!D || !D.sub) return 'present';
  const m = name => D.sub[name] && D.sub[name].m;
  if (ORPHAN_SCENES.has(D.scene) || (D.scene === 'walk' && (['shift', 'mother'].includes(m('walk')) || (m('walk') === 'walk' && D.sub.walk.way > tune.walkTime - tune.orphanLead)))) return 'orphan';
  if (D.scene === 'memwin') return D.t < 2.2 ? 'orphan' : null; // the grey pane keeps the orphanage's music until she comes
  if (D.scene === 'horse' && D.sub.horse && D.sub.horse.swings > 0) return null; // the rocking plays her waltz by itself
  if (D.scene === 'memory') return m('memory') === 'glow' ? 'mary' : null; // with the horse, the music waits for its rocking
  if (MARY_SCENES.has(D.scene) || (D.scene === 'cleared' && !['walk', 'walk2'].includes(m('cleared')))) return 'mary';
  if (['wedding', 'clouds', 'smile', 'farewell', 'tulips', 'dust', 'faraway'].includes(D.scene) || (D.scene === 'drawer' && m('drawer') === 'play')) return null; // the music box, the clouds' slowing waltz, and his last smile have their own
  return 'present';
}
// The day's sound: ambience level, street murmur and music level, read by the main loop.
function dayAmbience() {
  const D = state.day, G = D.garden, S = D.street;
  if (DAY1_SOUND[D.scene]) return DAY1_SOUND[D.scene](D);
  const hushed = D.hush && state.t < D.hush;
  let mur = 0;
  if (D.scene === 'garden' && G.mode === 'end') mur = 0.6 * clamp(G.mt / tune.lookAfter, 0, 1); // the street is heard before it is seen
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
    if (D.t >= pushAt + tune.bedPushTime) { // match cut: her yellow tulip dissolves into a green shoot in his garden
      const G = D.garden; G.mode = 'hold'; G.mt = 0; G.cam = { x: GARDEN.fx, y: GARDEN.fy - 58, z: tune.matchGardenZoom };
      startTrans('garden', 'match');
    }
  } else if (D.scene === 'garden') { // one frame: the winter bed and its shoots, his chair, and hers behind the window
    const G = D.garden, w = held(), d3 = isDay3(), go = () => { G.x += tune.gardenWalkSpeed * dt; G.ph += dt * 3.6; G.moving = true; G.step = (G.step || 0) + dt; if (G.step > 0.5) { G.step = 0; sfx('step'); } };
    const rig = tune.rig, his = GARDEN.his - (rig ? GARDEN.stand : 0), walk = (on, stop = 1e9) => { // on the skeleton he gathers speed and slows down before he stops
      if (!rig) { if (on) go(); return; } G.v = (G.v || 0) + ((on ? Math.min(tune.johnWalkSpeed, 24 + (stop - G.x) * 2.4) : 0) - (G.v || 0)) * Math.min(1, dt * 5); if (!on && G.v < 5) G.v = 0; G.x += G.v * dt; G.moving = G.v > 0; };
    G.mt += dt; G.moving = false; const to = m => { G.mode = m; G.mt = 0; };
    if (G.mode === 'hold') { if (G.mt >= tune.matchHold) to('in'); }
    else if (G.mode === 'in') { if (G.mt > 0.2) once('door', () => sfx('creak')); walk(true); if (G.x >= GARDEN.inX + 36) to('walk1'); } // out of his front door
    else if (G.mode === 'walk1') { walk(w, GARDEN.bedX); if (G.x >= GARDEN.bedX - 0.5) { G.x = GARDEN.bedX; G.v = 0; to('idle'); } }
    else if (G.mode === 'idle') { if (act() && G.mt > 0.3) { to('tend'); events.push({ type: 'tend' }); } }
    else if (G.mode === 'tend') { // hold: he waters the shoots (G.grow: how far the water has soaked in; nothing grows while he stands there)
      const on = w && G.grow < 1; G.pour = clamp((G.pour || 0) + (on ? dt : -dt) / 0.5, 0, 1);
      if (G.pour > 0.6) { G.grow = Math.min(1, G.grow + dt / tune.sproutTime); G.beat = (G.beat || 0) + dt; if (G.beat > 0.07) { G.beat = 0; sfx('water'); } }
      if (G.grow < 1) G.mt = Math.min(G.mt, 1); else if (!G.wet) { G.wet = true; G.mt = 0; music('waltz', d3 ? 2 : 0, tune.musicVol); }
      if (G.wet && G.mt > 1.6) to('rise');
    } else if (G.mode === 'rise') { if (G.mt > (rig ? 0.9 : 0.2) && !G.can) { G.can = true; sfx('knock'); } if (G.mt > (rig ? 1.8 : 1)) to('walk2'); } // the can stays by the bed
    else if (G.mode === 'walk2') { walk(w, his); if (G.x >= his - 0.5) { G.x = his; G.v = 0; to('sit'); if (!rig) sfx('creak'); } }
    else if (G.mode === 'sit') { if (rig && G.mt > 1.85 && !G.down) { G.down = true; sfx('creak'); } if (G.mt > (rig ? 2.8 : 1.6)) to('look'); }
    else if (G.mode === 'look') { // from the plain chair outside, he looks in at her window, at her empty one; hold to look
      if (w && G.mt > 0.5) G.look = Math.min(1, G.look + dt / (tune.lookTime * (d3 ? tune.lookDay3 : 1)));
      if (G.look >= 1) to(d3 ? 'toher' : 'end');
    } else if (G.mode === 'toher') { if (G.mt > tune.toHerTime) startTrans('bulbs', 'match'); } // Day 3: the view goes in to her chair, and this time she is there
    else if (G.mode === 'end') { G.bow = near01(G.mt, 0.6, 2.2); if (G.mt > tune.lookAfter) startTrans(d3 ? 'sign' : 'street', 'slide'); }
    if (rig) { RIG.garden(G, dt); if (G.j.landed) sfx('step'); }
    const V = GARDEN.view, N = GARDEN.sat; let tx = V.x, ty = V.y, tz = V.z; // the whole frame, except while he tends and while he looks
    if (G.mode === 'hold') { tx = GARDEN.fx; ty = GARDEN.fy - 58; tz = tune.matchGardenZoom; }
    if (G.mode === 'tend') { tx = GARDEN.tend.x; ty = GARDEN.tend.y; tz = tune.sproutZoom; }
    if (G.mode === 'look' || G.mode === 'end') { const k = ease(G.look); tx = lerp(V.x, N.x, k); ty = lerp(V.y, N.y, k); tz = lerp(V.z, N.z, k); }
    if (G.mode === 'toher') { tx = GARDEN.hers.x; ty = GARDEN.hers.y; tz = tune.toHerZoom; }
    const r = Math.min(1, dt * (G.mode === 'tend' ? 1.3 : G.mode === 'toher' ? 2.8 : 1.8));
    G.cam.x += (tx - G.cam.x) * r; G.cam.y += (ty - G.cam.y) * r; G.cam.z += (tz - G.cam.z) * r;
  } else if (D.scene === 'street') {
    if (!D.street) D.street = streetInit();
    const S = D.street, end = doorX();
    S.walking = holding && S.x < end;
    if (S.bump < 0 && S.x >= STREET.startX + (end - STREET.startX) * tune.bumpAt) { // a man in a hurry knocks his shoulder and does not look back
      S.bump = 0; sfx('thudSoft'); events.push({ type: 'bump' });
      S.crowd.push({ x: S.x + 30, y: 669, h: 206, dir: -1, v: tune.crowdSpeed * 1.25, ph: 0, woman: false, bag: true, hat: 'bowler', g: 0.3, pair: '' });
    }
    if (S.bump >= 0 && S.bump < 1) { S.bump = Math.min(1, S.bump + dt / tune.bumpTime); S.walking = false; }
    if (!S.cart && S.x >= streetCenter() + streetSpeed() * tune.streetPhaseB * 0.7) { S.cart = { x: W + 700 }; sfx('creak'); } // a horse and cart cross close to the lens
    if (S.cart) { S.cart.x -= tune.cartSpeed * dt; S.cart.hoof = (S.cart.hoof || 0) + dt; if (S.cart.hoof > 0.28 && S.cart.x > -900) { S.cart.hoof = 0; sfx('knock'); } }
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
  if (name === 'garden') return FRAME_BIG;
  if (name === 'street') {
    const S = D.street; if (!S) return FRAME_MID;
    const k = clamp((tune.streetZoom - streetView(S).z) / (tune.streetZoom - 1), 0, 1);
    return lerpRect(FRAME_MID, FRAME_BIG, ease(k));
  }
  return { x: (W - 540) / 2, y: (H - 540) / 2, w: 540, h: 540 }; // desk
}
// Draw one scene inside rect r, its content centred in the frame and clipped to it.
function drawFramed(c, name, t, r, dx = 0, dy = 0, dark = 0) {
  if (name === 'opening' || name === 'room') { c.save(); c.globalAlpha = 1 - dark; DAY_DRAW[name](c, t); c.restore(); return; } // the title has no frame: it is the page itself; the house lays out frames of its own
  c.save(); c.translate(dx, dy);
  c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(r.x + 8, r.y + 10, r.w, r.h); // a soft drop shadow on the page
  c.save(); c.beginPath(); c.rect(r.x, r.y, r.w, r.h); c.clip();
  c.translate(r.x + r.w / 2 - W / 2 + state.shake[0], r.y + r.h / 2 - H / 2 + state.shake[1]);
  DAY_DRAW[name](c, t);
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

const DAY_DRAW = {}; // every scene's picture: day1art.js, day2art.js, day2.js (the chair), day3.js, hospital.js
