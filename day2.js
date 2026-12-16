// PROTOTYPE - NOT FOR PRODUCTION
// Question: If the player carves and every figure comes out identical, and the only gesture offered is brushing Paul's hand away, do they feel John's emptiness and coldness rather than a limited game?
// Date: 2026-12-16
// The rest of Day 2 (design/levels/chapter-01-flow.md, D2.4 and D2.6 to D2.10), in the same tables as
// day1.js: the chair facing the window → the bench with the handshake outside (carving in index.html) →
// dusk and the tavern in short (day1.js, with day.n = 2) → Paul at the tavern door → the diary again →
// the music box and the wedding, which lasts as long as the spring.
'use strict';

const PAUL_COL = { coat: '#9a6f3f', legs: '#54402f', skin: '#e0ac86', hair: '#4a3020', hat: '#6f4b2c', shirt: '#e4d8bd' };
const GROOM_COL = { coat: '#41557a', legs: '#33405a', skin: '#f2c9ac', hair: '#6b4a2e', shirt: '#fbf6ea' };
const BRIDE_COL = { coat: '#fbf5e6', legs: '#efe6d2', skin: '#f6d0b4', hair: '#b5703a', shirt: '#fffaf0' };
const WALTZ = [[74, 1], [78, 1], [81, 1], [79, 2], [78, 1], [76, 1], [78, 1], [79, 1], [78, 2], [76, 1], [74, 1], [78, 1], [81, 1], [86, 2], [85, 0.5], [83, 0.5], [81, 3]];
const WALTZ_AT = WALTZ.reduce((o, [, b], i) => (o.push(i ? o[i - 1] + WALTZ[i - 1][1] : 0), o), []); // the beat each note falls on
const isDay2 = () => state.day.n === 2;

function startDay2Bench() { // the bench as it was yesterday, with one more block on it
  const s = state, D = s.day;
  D.n = 2; D.sub = {}; D.done = {}; D.deal = 0; D.over = 0;
  Object.assign(s, { phase: 'carve', pt: 0, fig: 1, p: 0, figT: 0, marks: [], shav: [], knife: [...KNIFE_REST], carving: false, row: tune.day2Row, place: null, arrive: 1, cough: null, coughed: {}, heavyDone: false, afterHeavy: -1, reach: null, paul: null, gouge: [], gouged: {}, blood: [], bloodHand: 0 });
  s.notch.fill(0); cut('bench');
}
// One figure. The bargain outside is struck while he carves, and waits for him to be busy with it.
function updateBench2(dt) {
  const s = state, D = s.day;
  if (D.deal < 1) { if (s.p > tune.dealAt || D.deal > 0) D.deal = Math.min(1, D.deal + dt / tune.dealTime); }
  D.talk = (D.talk || 0) + dt; if (D.talk > 1.7 && !D.over) { D.talk = 0; sfx('mutter'); }
  if (s.p >= 1 && !s.place && !D.over) { s.place = { t: 0 }; s.notch.fill(0); s.marks = []; events.push({ type: 'figure', n: 1 }); }
  if (s.place) { s.place.t += dt; if (s.place.t >= tune.placeTime) { s.place = null; s.row++; s.p = 0; s.arrive = 0; D.over = 0.001; sfx('knock'); } }
  else if (D.over) { if (D.deal >= 1) D.over += dt; if (D.over >= tune.benchAfter) { s.phase = 'day'; D.scene = 'bench'; startTrans('leave', 'fade'); events.push({ type: 'scene', name: 'leave' }); } }
}

Object.assign(SUB, {
  chair: () => ({ m: 'look', k: 1, look: 0, z: 0, scr: 0, bow: 0 }),
  door: () => ({ m: 'out', jx: 905, px: 1020, push: 0, warm: 0, beat: 0, off: 0 }),
  wedding: () => ({ u: 0, nt: 0.3, i: 0, ang: 0 }),
});
Object.assign(DAY1_FRAME, { chair: FRAME_BIG, door: FRAME_BIG, wedding: FRAME_BIG });
Object.assign(DAY1_SOUND, { chair: quiet(0.3), door: quiet(0.45, 1.1), wedding: () => ({ lvl: 0.04, mur: 0, mus: 1 }) });

Object.assign(DAY1, {
  // D2.4: the chair pulled out to the window. He looks. Nothing comes.
  chair(dt, D) {
    const S = sub('chair'); S.mt += dt;
    if (S.m === 'look') { // he stands at the window; hold to look
      const on = held() && S.mt > 0.6;
      S.look = Math.min(1, S.look + (on ? dt / tune.lookTime : 0)); // what he has looked is looked; it never comes to anything
      S.z += ((on ? 0.25 + S.look * 0.75 : S.look * 0.5) - S.z) * Math.min(1, dt * 0.8);
      if (isDay3() && S.look >= tune.lookDay3) { D.scene = 'bulbs'; D.t = 0; events.push({ type: 'scene', name: 'bulbs' }); } // D3.2: this time she is there; the memory grows out of this very frame
      else if (S.look >= 1) mode(S, 'end');
    } else { S.bow = near01(S.mt, 0.6, 2.2); S.z += (0 - S.z) * Math.min(1, dt * 1.1); if (S.mt > tune.lookAfter) startTrans(isDay3() ? 'sign' : 'street', 'slide'); }
  },
  // D2.8: he staggers, Paul holds him, and the only gesture is to push him off.
  door(dt, D) {
    const S = sub('door'); S.mt += dt; S.beat += dt;
    if (S.m === 'out') {
      S.jx = lerp(905, 590, near01(S.mt, 0.4, tune.staggerTime));
      if (S.beat > 0.6 && S.mt < tune.staggerTime) { S.beat = 0; sfx('step'); }
      if (S.mt > 1 && !S.cough) { S.cough = true; sfx('cough', false); }
      if (S.mt >= tune.staggerTime) mode(S, 'run');
    } else if (S.m === 'run') {
      S.px = lerp(1020, 668, near01(S.mt, 0.1, 0.9)); if (S.beat > 0.2) { S.beat = 0; sfx('step'); }
      if (S.mt > 0.95) { mode(S, 'held'); sfx('pat'); }
    } else if (S.m === 'held') {
      S.warm = Math.min(1, S.warm + dt / 0.9);
      const key = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].some(k => pressed(k)), d = S.mt > 0.8 ? dragged(dt) : 0;
      S.push = clamp(S.push + d / tune.pushDrag + (key && S.mt > 0.8 ? 0.5 : 0) - dt * 0.12, 0, 1);
      if (S.push >= 1) { mode(S, 'off'); sfx('swish'); events.push({ type: 'push' }); }
    } else { // Paul stays in the light with his hand out; John goes where there is none
      S.off = near01(S.mt, 0, 0.45); S.warm = Math.max(0, S.warm - dt / 0.8); S.px = 668 + 70 * S.off;
      S.jx = 590 - 50 * S.off - Math.max(0, S.mt - 0.9) * tune.leaveSpeed; if (S.beat > 0.72 && S.mt > 0.9) { S.beat = 0; sfx('bop', clamp(0.8 - S.mt * 0.08, 0.15, 1)); }
      if (S.mt > tune.pushAfter) startTrans('drawer', 'fade');
    }
  },
  // D2.10: the memory lasts exactly as long as the spring: the tune, the light and the two of them slow together.
  wedding(dt, D) {
    const S = sub('wedding'); S.mt += dt; S.u = Math.min(1, S.u + dt / tune.springTime);
    if (!S.carried) { S.carried = true; const B = sub('drawer'); if (B.wi != null) { S.i = B.wi; S.nt = Math.max(0, B.wnt); } } // the same tune, not a note missed
    const drag = 1 + 2.6 * Math.pow(S.u, 5); S.ang += dt * 1.5 / drag * (S.u < 1 ? 1 : 0);
    if (S.u < 1) { S.nt -= dt; if (S.nt <= 0) { const [m, b] = WALTZ[S.i % WALTZ.length]; S.i++; S.nt += b * 0.4 * drag; music('boxNote', m, b * 0.4 * drag, tune.musicVol * 1.1);
      const at = WALTZ_AT[(S.i - 1) % WALTZ.length]; if (at % 3 === 0) music('weddingBar', at / 3, 0.4 * drag, tune.weddingPiano * (1 - 0.6 * S.u)); } } // the piano keeps the box's time, slowing with it
    else { S.end = (S.end || 0) + dt; if (S.end > 1.6) { mode(sub('drawer'), 'still'); startTrans('drawer', 'fade'); } }
  },
});

// ---- Things --------------------------------------------------------------------------------------
function armchair(c, x, y, s) { // her velvet armchair, seen from the front, worn and empty
  c.save(); c.translate(x, y); c.scale(s, s);
  inked(() => {
    pg(c, [[-82, 0], [-88, -150], [-60, -206], [60, -206], [88, -150], [82, 0]], '#9a5c68', { round: 28 });
    rr(c, -62, -92, 124, 46, 14, '#ad6d78'); rr(c, -102, -112, 42, 118, 16, '#8c505d'); rr(c, 60, -112, 42, 118, 16, '#8c505d'); rr(c, -62, -48, 124, 46, 8, '#86495a');
    pg(c, [[56, -114], [108, -114], [102, -146], [62, -146]], '#b28c57'); pg(c, [[56, -148], [106, -160], [108, -150], [60, -140]], '#c9a26a'); // the sewing basket, its lid half open
  });
  [[-36, -172], [0, -176], [36, -172], [-18, -142], [18, -142]].forEach(([a, b]) => fe(c, a, b, 3, 3, '#71404b')); c.restore();
}
function tulip(c, x, y, h, k = 1, lean = 0) { // upright and yellow, as he has made them this morning
  const tx = x + lean * h * 0.2, ty = y - h;
  pg(c, [[x - 2, y], [x - 20 * k, y - h * 0.5], [x - 3, y - h * 0.22]], '#5f8a45'); pg(c, [[x + 2, y], [x + 18 * k, y - h * 0.44], [x + 4, y - h * 0.2]], '#55803e');
  ln(c, x, y, tx, ty, 3.4 * k, '#5f8a45');
  pg(c, [[tx - 11 * k, ty + 3], [tx - 12 * k, ty - 15 * k], [tx - 4 * k, ty - 8 * k], [tx, ty - 18 * k], [tx + 4 * k, ty - 8 * k], [tx + 12 * k, ty - 15 * k], [tx + 11 * k, ty + 3], [tx, ty + 8 * k]], '#f7c024', { round: 4 });
}
// The music box in his hands. ang: the key's turn; open: 0..1, the lid.
function musicBox(c, x, y, s, ang, open) {
  c.save(); c.translate(x, y); c.scale(s, s); fe(c, 0, 62, 110, 16, 'rgba(10,6,4,0.35)');
  inked(() => {
    if (open > 0.02) { pg(c, [[-84, -42], [84, -42], [78, -42 - 88 * open], [-78, -42 - 88 * open]], '#6b3325'); pg(c, [[-72, -46], [72, -46], [67, -42 - 78 * open], [-67, -42 - 78 * open]], '#e8c98e'); }
    rr(c, 84, -4, 26, 8, 3, '#b08a3a');
    rr(c, -90, -44, 180, 104, 8, '#7a3d2c'); rr(c, -76, -30, 152, 76, 5, '#8d4c37');
    pg(c, [[-11, 24], [-12, -2], [-4, 7], [0, -6], [4, 7], [12, -2], [11, 24], [0, 31]], '#d9aa3f', { round: 4 }); ln(c, 0, 30, 0, 42, 2.5, '#d9aa3f'); // an inlaid tulip
    if (open > 0.02) rr(c, -78, -48, 156, 8, 3, '#c99b48');
    c.save(); c.translate(114, 0); const q = Math.cos(ang); fe(c, 0, -13 * q, 7, 12 * Math.abs(q) + 4, '#c99b48'); fe(c, 0, 13 * q, 7, 12 * Math.abs(q) + 4, '#d6ab58'); fe(c, 0, 0, 5, 5, '#8a6a2c'); c.restore();
  });
  c.restore();
}
// The big window on Day 2: a golden afternoon, and two men who have nothing to do with him.
function drawDealWindow(c, t) {
  const x = 46, y = 34, w = 430, h = 300, D = state.day, k = D.deal || 0;
  const near = near01(k, 0.05, 0.3), grip = near01(k, 0.22, 0.4) * (1 - near01(k, 0.8, 0.92)), sh = grip > 0.9 ? Math.sin(t * 11) * 5 : 0, gone = D.over ? near01(D.over, 1, tune.benchAfter) : 0;
  box(c, x - 12, y - 12, w + 24, h + 24, '#3a3b46', { line: 2.6 });
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = lin(c, 0, y, 0, y + h, null, '#f0cf8d', '#fbe9bf'); c.fillRect(x, y, w, h);
  [['#c98457', 46, 130], ['#b46d4c', 170, 160], ['#d09a62', 300, 120], ['#b97a52', 410, 150]].forEach(([q, a, b]) => { rr(c, a, y + h - b - 40, 118, b + 40, 2, q); pg(c, [[a - 6, y + h - b - 38], [a + 59, y + h - b - 78], [a + 124, y + h - b - 38]], '#8f5140'); rr(c, a + 20, y + h - b - 14, 22, 30, 2, '#ffe3a0'); rr(c, a + 70, y + h - b - 14, 22, 30, 2, '#ffe3a0'); });
  lonely(c, tune.dealGrey); // the street outside is as grey as his own; only the two men keep a little colour
  const s = 330 / 170, yy = 474, ax = lerp(128, 160, near) - gone * 190, bx = lerp(392, 362, near) - gone * 190, hy = yy - 98 * s + sh, hx = (ax + bx) / 2;
  const man = (px, f, col, i) => person(c, { x: px, y: yy + Math.sin(t * 1.7 + i) * 2, h: 330, f: gone > 0 ? -1 : f, ph: t * 5 + i, moving: gone > 0 && gone < 1, hat: 'top', face: true, moustache: true, col, stoop: 0.02 * Math.sin(t * 2.2 + i * 2) });
  const pale = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, greyOf(v, tune.dealPale)])); // colour, but washed out
  const A = pale({ coat: '#3f5f87', legs: '#2c3b52', skin: '#f0bd98', hair: '#5a3a26', hat: '#26324a', shirt: '#fff6e2' }), B = pale({ coat: '#8c3f3a', legs: '#4a2a28', skin: '#efb58e', hair: '#7a6a5a', hat: '#4a2422', shirt: '#fff6e2' });
  man(ax, 1, A, 0); man(bx, -1, B, 1.6);
  inked(() => { if (grip > 0.02) { const reach = (sx, f, col) => band(c, [[sx + f * 4, yy - 132 * s], [sx + f * 30, yy - 104 * s], [lerp(sx + f * 40, hx, grip), lerp(yy - 84 * s, hy, grip)]], [26, 22, 17], col); reach(ax, 1, A.coat); reach(bx, -1, B.coat); fe(c, hx - 5, hy, 11, 9, A.skin); fe(c, hx + 6, hy + 2, 11, 9, B.skin); } });
  [[ax, 1, 0], [bx, -1, 2]].forEach(([px, f0, i]) => { const f = gone > 0 ? -1 : f0, mx = px + f * 38, my = yy - 152 * s; ln(c, mx, my, mx + f * 20, my + 3, 6, '#6b4327'); fe(c, mx + f * 21, my + 3, 3.4, 3.4, '#ff8a3c'); for (let q = 0; q < 5; q++) { const a = (t * 0.35 + q * 0.2 + i * 0.1) % 1; fe(c, mx + f * 22 + Math.sin(a * 6 + q) * 8, my - a * 80, 5 + a * 14, 4 + a * 10, `rgba(255,250,236,${0.4 * (1 - a)})`); } }); // cigars
  c.restore();
  c.strokeStyle = '#3a3b46'; c.lineWidth = 8; c.lineCap = 'butt'; [1, 2].forEach(i => { c.beginPath(); c.moveTo(x + w * i / 3, y); c.lineTo(x + w * i / 3, y + h); c.stroke(); }); c.beginPath(); c.moveTo(x, y + h * 0.3); c.lineTo(x + w, y + h * 0.3); c.stroke();
  rr(c, x - 22, y + h + 8, w + 44, 14, 3, '#555869');
  c.save(); c.globalCompositeOperation = 'lighter'; pg(c, [[x + 30, 452], [x + w - 10, 452], [x + w - 90, 500], [x - 40, 500]], 'rgba(220,214,200,0.08)'); c.restore(); // their afternoon stops at the edge of his bench
}

Object.assign(DAY_DRAW, {
  chair(c, t) {
    const S = sub('chair'), GY = 560, z = lerp(1.22, 1.8, ease(S.z)), d3 = isDay3(), sink = ease(S.sink || 0), jx = d3 ? tune.chairJohnX : 0;
    const WX = 488, WY = 168, WW = 304, WH = 262, ix = WX + 14, iy = WY + 14, iw = WW - 28, ih = WH - 28; // a cottage window, sized to the man in front of it
    c.save(); camApply(c, 640 + jx * 0.25, lerp(380, 320, ease(S.z)), z, W);
    // the front of his house, the living room's window, and behind the pane her chair
    c.fillStyle = '#6f4a45'; c.fillRect(-20, -20, W + 40, GY + 20); for (let y = 4; y < GY; y += 20) { ln(c, -20, y, W + 20, y, 1.2, 'rgba(30,20,20,0.3)'); for (let x = (y / 20 % 2) * 24; x < W; x += 48) ln(c, x, y, x, y + 20, 1, 'rgba(30,20,20,0.16)'); }
    rr(c, WX, WY, WW, WH, 4, '#c9c4bb'); c.save(); c.beginPath(); c.rect(ix, iy, iw, ih); c.clip();
    c.fillStyle = lin(c, 0, iy, 0, iy + ih, null, '#2c2a31', '#3d3634'); c.fillRect(ix, iy, iw, ih); rr(c, ix + iw * 0.64, iy + 22, 54, 66, 3, '#4a413c'); rr(c, ix, iy + ih - 20, iw, 30, 0, '#2d2421');
    armchair(c, 640, iy + ih + 2, 0.72);
    [[ix, 1], [ix + iw, -1]].forEach(([x, d]) => pg(c, [[x, iy - 4], [x + d * 70, iy - 4], [x + d * 54, iy + ih * 0.5], [x + d * 40, iy + ih], [x, iy + ih]], '#6a6270', { round: 4 })); // curtains, never quite drawn here
    fe(c, 640, iy + ih * 0.5, 130, 80, 'rgba(190,196,206,0.07)'); c.restore();
    c.fillStyle = 'rgba(205,214,228,0.13)'; c.beginPath(); c.moveTo(ix + 30, iy); c.lineTo(ix + 96, iy); c.lineTo(ix + 18, iy + ih); c.lineTo(ix, iy + ih); c.lineTo(ix, iy + ih * 0.4); c.fill(); // the pane's reflection
    ln(c, 640, iy, 640, iy + ih, 6, '#c9c4bb'); ln(c, ix, iy + ih * 0.3, ix + iw, iy + ih * 0.3, 6, '#c9c4bb'); rr(c, WX - 14, WY + WH - 2, WW + 28, 14, 3, '#b5b0a8'); fe(c, 640, WY + WH - 2, WW * 0.5, 6, '#e6eaf0');
    rr(c, 1010, 150, 150, 410, 4, '#3d2c27'); rr(c, 1030, 172, 110, 150, 3, '#4a362f'); rr(c, 1030, 346, 110, 180, 3, '#4a362f'); fe(c, 1138, 356, 6, 6, '#b08a3a');
    pg(c, [[-20, GY - 4], [W + 20, GY - 4], [W + 20, H + 20], [-20, H + 20]], '#c6cbd3'); for (let i = 0; i < 9; i++) fe(c, i * 160 + 30, GY + 40 + (i % 3) * 40, 120, 11, 'rgba(165,174,188,0.5)');
    if (sink > 0) pg(c, [[190, 596], [1010, 596], [1060, 690], [140, 690]], `rgba(120,96,84,${sink})`, { round: 18 }); // the bare bed under the tulips, as it was before them
    lonely(c, tune.lonelyChair);
    for (let i = 0; i < 16; i++) { const x = 30 + i * 82; if (x > 985 && x < 1180) continue; if (sink < 1) tulip(c, x, GY + 26 + (i % 2) * 8, (74 + (i % 3) * 12) * (1 - sink), 1, Math.sin(state.t * 0.7 + i) * 0.12); } // the only colour, and it is for her
    if ((S.johnA ?? 1) > 0) { // from behind, standing still at the window, as the boy stood at the other one; on Day 3 off to the right
      c.save(); c.globalAlpha = S.johnA ?? 1; c.translate(jx, 0);
      const b = S.bow * 22, y = 548 + b * 0.5, hd = 466 + b, coat = '#6a6f7c';
      inked(() => { pg(c, [[524, 800], [540, y - 4], [600, y - 30], [680, y - 30], [740, y - 4], [756, 800]], coat, { round: 22 }); ln(c, 640, y, 640, 800, 1.6, 'rgba(40,44,54,0.5)'); rr(c, 618, hd + 34, 44, 34, 10, '#b3a6a2'); fe(c, 584, hd + 8, 9, 14, '#b3a6a2'); fe(c, 696, hd + 8, 9, 14, '#b3a6a2'); fe(c, 640, hd, 56, 60, '#b7bac2'); for (let i = -2; i <= 2; i++) ln(c, 640 + i * 15, hd - 40 + Math.abs(i) * 8, 640 + i * 19, hd + 44 - Math.abs(i) * 8, 1.3, 'rgba(110,114,126,0.5)'); });
      c.restore();
      if (S.m === 'look' && S.look < 0.05 && !held()) invite(c, 640, iy + ih * 0.5, 150, '235,240,250');
    }
    c.restore(); coolGrade(c, 0.3); snowfall(c, 50, 30, 0.6); softVignette(c, 0.4 + 0.15 * S.z);
  },
  door(c, t) {
    const S = sub('door'), GY = 600, T = state.t;
    c.save(); const held1 = S.m === 'held' ? near01(S.mt, 0, 1.2) : S.m === 'off' ? 1 - near01(S.mt, 0.4, 3) : 0;
    camApply(c, lerp(660, 620, held1), lerp(370, 440, held1), lerp(1.05, 1.4, held1), W);
    c.fillStyle = lin(c, 0, 0, 0, GY, null, '#1b2236', '#45506c'); c.fillRect(-20, -20, W + 40, H + 40);
    [[-30, 240, 300], [220, 190, 340], [420, 260, 290]].forEach(([x, w, y]) => { rr(c, x, y, w, GY - y, 2, '#2a3144'); pg(c, [[x - 10, y + 4], [x + w / 2, y - 80], [x + w + 10, y + 4]], '#b9c2d4'); [0, 1].forEach(i => rr(c, x + 34 + i * 80, y + 70, 40, 54, 3, '#1b2030')); });
    rr(c, 300, 250, 10, GY - 250, 3, '#1c2130'); pg(c, [[288, 252], [322, 252], [316, 210], [294, 210]], '#394156'); // a lamp nobody has lit
    pg(c, [[-20, GY - 4], [W + 20, GY - 4], [W + 20, H + 20], [-20, H + 20]], '#8e9ab2'); for (let i = 0; i < 9; i++) fe(c, i * 150 + 20, GY + 30 + (i % 3) * 30, 110, 11, 'rgba(190,200,218,0.35)');
    lonely(c, tune.lonelyDoor * 0.8);
    // the tavern: everything warm in the street is on this side of it
    rr(c, 712, 120, 600, GY - 120, 2, '#8a5232'); rr(c, 700, 104, 620, 22, 3, '#5a3320'); pg(c, [[700, 104], [1320, 104], [1320, 92], [712, 92]], '#f0e2cc'); rr(c, 712, 430, 600, GY - 430, 0, '#744327');
    [[742, 200], [1010, 200], [1150, 200]].forEach(([x, y], i) => { rr(c, x, y, 108, 180, 4, '#f5b055'); for (let q = 0; q < 2; q++) { const sx = x + 28 + q * 48 + Math.sin(T * 1.8 + i * 2 + q) * 5, sy = y + 180; c.fillStyle = '#b86a34'; c.beginPath(); c.arc(sx, sy - 72, 17, 0, 7); c.fill(); c.fillRect(sx - 22, sy - 56, 44, 56); } c.strokeStyle = '#5a3320'; c.lineWidth = 6; c.strokeRect(x, y, 108, 180); ln(c, x + 54, y, x + 54, y + 180, 5, '#5a3320'); ln(c, x, y + 66, x + 108, y + 66, 5, '#5a3320'); });
    rr(c, 868, 236, 116, GY - 236, 4, '#f7b263'); rr(c, 984, 236, 30, GY - 236, 2, '#4a2a1a'); ln(c, 868, 236, 868, GY, 8, '#5a3320'); ln(c, 984, 236, 984, GY, 8, '#5a3320'); ln(c, 864, 236, 988, 236, 8, '#5a3320');
    ln(c, 712, 168, 650, 168, 6, '#3a2418'); const sw = Math.sin(T * 1.3) * 0.05; c.save(); c.translate(672, 170); c.rotate(sw); ln(c, -14, 0, -14, 16, 2, '#3a2418'); ln(c, 14, 0, 14, 16, 2, '#3a2418'); rr(c, -34, 16, 68, 56, 6, '#a5652f'); rr(c, -13, 30, 22, 28, 3, '#f0c463'); rr(c, -14, 25, 24, 9, 4, '#fff3d6'); c.restore();
    lonely(c, tune.tavernDull); // the tavern is warm, but a tired, dull warm
    warmLight(c, 925, 420, 420, 0.26 * tune.tavernGlow, '255,150,70'); warmLight(c, 1100, 290, 260, 0.14 * tune.tavernGlow, '255,150,70');
    c.save(); c.globalCompositeOperation = 'lighter'; pg(c, [[868, GY - 2], [984, GY - 2], [1070, H + 20], [720, H + 20]], `rgba(255,190,100,${0.35 * tune.tavernGlow})`); c.restore();
    // the friend he was talking to, and Paul
    person(c, { x: 1100, y: 652, h: 258, f: -1, ph: 0, face: true, moustache: true, hat: 'bowler', t: T, stoop: 0.03 * Math.sin(T * 2), col: { coat: '#a0522e', legs: '#4f3626', skin: '#eab48c', hair: '#3f291c', hat: '#4a2c1a' } });
    const held2 = S.m === 'held', off = S.m === 'off', run = S.m === 'run', jy = 664;
    const sway = S.m === 'out' ? Math.sin(S.mt * 3.3) * 0.13 : run ? -0.24 : held2 ? lerp(-0.2, -0.1, S.warm) - S.push * 0.12 + (S.push > 0.05 ? Math.sin(T * 30) * 0.012 : 0) : -0.08 + Math.sin(S.mt * 2.6) * 0.09;
    const jc = johnCol(tune.johnGrey), px = S.px + (off ? 0 : S.push * 14);
    if (held2 || off) warmLight(c, 640, 480, 300, 0.34 * S.warm);
    person(c, { x: px, y: 660, h: 246, f: S.m === 'out' && S.mt < tune.staggerTime - 0.5 ? 1 : -1, ph: run ? T * 13 : 0, moving: run, face: true, hat: 'cap', col: PAUL_COL, t: T, stoop: run ? 0.2 : held2 ? 0.14 : 0.06 });
    const jm = S.m === 'out' || (off && S.mt > 0.9);
    const ps = 246 / 170, arm = (tx, ty) => inked(() => { const sx = px - 4, sy = 660 - 130 * ps; band(c, [[sx, sy], [(sx + tx) / 2, (sy + ty) / 2 + 16], [tx, ty]], [22, 19, 15], PAUL_COL.coat); fe(c, tx - 4, ty, 10, 8, PAUL_COL.skin); });
    if (held2) arm(S.jx + 34 + S.push * 22, 520);
    c.save(); c.translate(S.jx, jy); c.rotate(sway); person(c, { x: 0, y: 0, h: 268, f: -1, ph: S.mt * 3.4, moving: jm, face: true, moustache: true, col: jc, stoop: tune.johnStoop + 0.08 }); c.restore();
    if (held2) { arm(S.jx + 12 + S.push * 30, 474); inked(() => { const hx = lerp(S.jx + 22, px - 26, 0.3 + S.push * 0.7), hy = 500; band(c, [[S.jx - 4, 462], [S.jx + 26, 506], [hx, hy]], [22, 19, 14], jc.coat); fe(c, hx + 4, hy, 10, 9, jc.skin); }); if (S.mt > 0.8 && S.push < 0.1) invite(c, px - 26, 496, 110); }
    if (off) arm(px - lerp(70, 58, near01(S.mt, 1, 4)), lerp(500, 560, near01(S.mt, 2, 5))); // his hand, still out, then down
    c.restore(); coolGrade(c, 0.2); snowfall(c, 80, 34, 0.75); softVignette(c, 0.5);
  },
  boxkey(c) { // the key, seen close, winding down
    const S = sub('wedding'); c.fillStyle = lin(c, 0, 200, 0, 520, null, '#4b3527', '#2f2019'); c.fillRect(0, 0, W, H);
    lonely(c, 0.6); const out = near01(S.u, 0.78, 1); musicBox(c, 622, 372, 0.84, S.ang * 4, 1); warmLight(c, 622, 320, 170, 0.35 * (1 - out)); lonely(c, out * tune.lonelySpring);
  },
  wedding(c, t) { // a plain church, the two of them and the priest; nobody in the pews
    const S = sub('wedding'), u = S.u, live = 1 - near01(u, 0.8, 1), GY = 590, sway = Math.sin(S.ang * 1.1) * 7 * live, close = near01(u, 0.1, 0.6);
    const gap0 = lerp(112, 84, near01(u, 0.2, 0.65)), BX = 640 - gap0 + sway - 40, BY = 660 - 74 * 320 / 170; // the box, in his other hand
    const ik = ease(near01(S.mt, 0.2, 0.2 + tune.weddingIntro)); // it opens close on the box, the same box as a moment ago, then draws back
    c.save(); camApply(c, lerp(BX, 640, ik), lerp(BY - 10, lerp(372, 420, close), ik), lerp(tune.weddingIntroZoom, lerp(1.04, 1.42, close), ik), W);
    c.fillStyle = lin(c, 0, 0, 0, GY, null, '#f4d9a2', '#fdeec8'); c.fillRect(-20, -20, W + 40, H + 40);
    const arch = (x, y, w, h, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w / 2); c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y + h); c.closePath(); c.fill(); };
    [[130, 100, 130, 330], [330, 80, 130, 350], [820, 80, 130, 350], [1020, 100, 130, 330]].forEach(([x, y, w, h]) => { arch(x - 10, y - 10, w + 20, h + 16, '#e2bf85'); arch(x, y, w, h, lin(c, 0, y, 0, y + h, null, '#cfe8ee', '#fff7dc')); ln(c, x + w / 2, y, x + w / 2, y + h, 5, '#e2bf85'); for (let q = 1; q < 4; q++) ln(c, x, y + h * q / 4 + 20, x + w, y + h * q / 4 + 20, 4, '#e2bf85'); });
    arch(520, 60, 240, 440, '#efce96'); ln(c, 640, 120, 640, 250, 10, '#a8743f'); ln(c, 600, 160, 680, 160, 10, '#a8743f');
    pg(c, [[-20, GY - 30], [W + 20, GY - 30], [W + 20, H + 20], [-20, H + 20]], '#dcb277'); for (let i = -6; i <= 6; i++) ln(c, 640 + i * 60, GY - 28, 640 + i * 170, H + 20, 1.4, 'rgba(140,92,48,0.3)'); for (let i = 0; i < 4; i++) ln(c, -20, GY - 8 + i * 34, W + 20, GY - 8 + i * 34, 1.4, 'rgba(140,92,48,0.25)');
    rr(c, 500, 452, 280, 108, 4, '#fffaf0'); rr(c, 492, 442, 296, 16, 3, '#f3e6c8'); [516, 764].forEach((x, i) => { rr(c, x - 6, 404, 12, 40, 3, '#fffdf4'); fe(c, x, 396, 4, 8 * flicker(state.t, i), '#ffb84a'); warmLight(c, x, 396, 60, 0.3); });
    // the priest
    pg(c, [[500, 556], [780, 556], [800, 590], [480, 590]], '#e9c792'); // he stands a step above them
    c.save(); c.translate(0, -58);
    inked(() => { pg(c, [[596, 590], [608, 410], [628, 396], [652, 396], [672, 410], [684, 590]], '#4a4046', { round: 14 }); rr(c, 626, 402, 9, 130, 2, '#f6efdc'); rr(c, 645, 402, 9, 130, 2, '#f6efdc'); rr(c, 630, 386, 20, 16, 5, '#fffdf4'); fe(c, 640, 362, 24, 28, '#efc5a4'); pg(c, [[615, 362], [618, 342], [632, 332], [648, 332], [662, 342], [665, 362], [658, 350], [622, 350]], '#d8d2c6'); fe(c, 632, 362, 2, 2.4, '#3a2a22'); fe(c, 648, 362, 2, 2.4, '#3a2a22'); c.strokeStyle = '#a0604c'; c.lineWidth = 1.6; c.beginPath(); c.arc(640, 369, 6, 0.3, 2.8); c.stroke(); pg(c, [[606, 468], [640, 476], [674, 468], [674, 446], [640, 454], [606, 446]], '#8c3f3a', { round: 3 }); });
    c.restore();
    c.save(); c.globalCompositeOperation = 'lighter'; [[330, 460, 330], [130, 260, 260]].forEach(([a, b, d]) => pg(c, [[a, 100], [b, 100], [b + d, H], [a + d - 70, H]], `rgba(255,220,140,${0.13 * live})`)); c.restore();
    // the two of them
    const gap = lerp(112, 84, near01(u, 0.2, 0.65)), y = 660, s = 320 / 170, gx = 640 - gap + sway, bx = 640 + gap + sway, hy = y - 100 * s;
    person(c, { x: gx, y, h: 320, f: 1, ph: 0, face: true, smile: true, young: true, col: GROOM_COL, stoop: 0.04 + near01(u, 0.45, 0.7) * 0.06 });
    inked(() => band(c, [[gx - 8, y - 134 * s], [gx - 30, y - 100 * s], [BX + 6, BY + 18]], [24, 21, 16], GROOM_COL.coat)); // his other hand holds the music box
    musicBox(c, BX, BY, 0.34, S.ang * 6, 1 - near01(u, 0.85, 1) * 0.6); fe(c, BX + 6, BY + 20, 11, 9, GROOM_COL.skin);
    c.save(); c.globalAlpha = 0.85; pg(c, [[bx - 14, y - 178 * s], [bx + 22, y - 176 * s], [bx + 48, y - 120 * s], [bx + 66, y - 8 * s], [bx + 18, y - 12 * s], [bx + 10, y - 130 * s]], '#fffdf6', { round: 16 }); c.restore();
    person(c, { x: bx, y, h: 300, f: -1, ph: 0, skirt: true, face: true, smile: true, lady: true, col: BRIDE_COL, stoop: near01(u, 0.45, 0.7) * 0.05 });
    for (let i = 0; i < 5; i++) fe(c, bx - 4 + i * 8 - (i === 4 ? 2 : 0), y - 300 + Math.abs(i - 1.5) * 3 - 6, 5, 4, '#fff6dc'); // a small wreath
    inked(() => { const mx = 640 + sway; band(c, [[gx + 2, y - 134 * s], [gx + 26, y - 104 * s], [mx - 4, hy + 8]], [24, 21, 16], GROOM_COL.coat); fe(c, mx - 2, hy + 8, 11, 9, GROOM_COL.skin); band(c, [[bx - 2, y - 236], [bx - 24, y - 186], [mx + 10, hy + 6]], [20, 18, 13], BRIDE_COL.coat); fe(c, mx + 7, hy + 5, 9, 8, BRIDE_COL.skin); });
    const qx = bx - 8, qy = y - 148; [[-16, 2, -0.5], [-6, -8, -0.2], [6, -8, 0.2], [16, 2, 0.5], [0, 4, 0]].forEach(([a, b, l]) => tulip(c, qx + a * 0.4, qy + 26, 44 - b, 0.95, l * 2.4)); inked(() => { pg(c, [[qx - 10, qy + 8], [qx + 10, qy + 8], [qx + 6, qy + 36], [qx - 6, qy + 36]], '#fffaf0', { round: 4 }); band(c, [[bx + 8, y - 236], [bx + 22, y - 180], [qx + 4, qy + 18]], [20, 18, 13], BRIDE_COL.coat); fe(c, qx, qy + 18, 9, 8, BRIDE_COL.skin); }); // yellow tulips
    for (let i = 0; i < 26; i++) { const x = 240 + hash(i, 41) * 800 + Math.sin(S.ang + i) * 20, yy = 120 + (hash(i, 42) * 460 + S.ang * 12 * (0.4 + hash(i, 43))) % 460; fe(c, x, yy, 1.9, 1.9, `rgba(255,250,225,${0.75 * live})`); }
    c.restore();
    // empty pews, close to us
    layer(c, c => [[-60, 1], [W + 60, -1]].forEach(([x, d]) => { pg(c, [[x, 560], [x + d * 300, 600], [x + d * 320, H + 40], [x, H + 40]], '#9a6538'); pg(c, [[x, 540], [x + d * 306, 584], [x + d * 306, 606], [x, 566]], '#b87f48'); }), tune.fgBlur * 0.6);
    c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = `rgba(255,205,120,${0.3 * live})`; c.fillRect(0, 0, W, H); c.restore();
    lonely(c, near01(u, 0.78, 1) * tune.lonelySpring); // the colour runs out with the spring
    const wh = 1 - near01(S.mt, 0, 1.8); if (wh > 0) { c.fillStyle = `rgba(255,240,205,${wh})`; c.fillRect(0, 0, W, H); }
    softVignette(c, 0.2 + 0.35 * (1 - live));
  },
});
// The drawer on Day 2: the box lifted out, wound, and, afterwards, silent in his hands.
function drawBoxInHands(c, S, L) {
  const still = S.m === 'still', x = lerp(650, 640, L), y = lerp(530, 400, L), s = lerp(1, 2, L), open = still ? 1 : S.m === 'play' ? near01(S.mt, 0.1, 0.9) : 0, ang = still ? 0.4 : S.wind * 38;
  const tr = S.m === 'wind' && S.turning ? Math.sin(state.t * 30) * 1.2 : 0;
  hand(c, x - 230, y + 60 + (1 - L) * 300, 1.5, -0.25, HAND, SLEEVE, { cuff: CUFF, curl: 0.3 });
  musicBox(c, x, y + tr, s, ang, open);
  const hx = x + 282, hy = y + 34 + Math.sin(ang) * 14; hand(c, still ? hx + 10 : hx, (still ? y + 90 : hy) + (1 - L) * 300, 1.3, Math.PI + (still ? 0.35 : 0.12 + Math.sin(ang) * 0.2), HAND, SLEEVE, { cuff: CUFF, curl: 0.7, flip: true });
  if (S.m === 'wind' && S.wind < 0.04 && L > 0.95) invite(c, x + 228, y, 130);
  if (S.m === 'play') { // a little light while the tune plays, then it floods everything
    const b = near01(S.mt, tune.boxLead, tune.boxLead + tune.boxBloom);
    warmLight(c, x, y - 120, 260 + 900 * b, 0.35 * near01(S.mt, 0.1, 1.2) + 0.6 * b, '255,214,140');
    if (b > 0) { c.fillStyle = `rgba(255,240,205,${0.85 * b * b})`; c.fillRect(-40, -40, W + 80, H + 80); }
  }
}
