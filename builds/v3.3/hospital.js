// PROTOTYPE - NOT FOR PRODUCTION
// Question: If the player carves and every figure comes out identical, and the only gesture offered is brushing Paul's hand away, do they feel John's emptiness and coldness rather than a limited game?
// Date: 2026-12-16
// The end of Day 3 (design/levels/chapter-01-flow.md, D3.7a to D3.7e), in the same tables as day1.js:
// waking in the ward → the spoon → the corridor, where the view lifts by itself → the doctor's room →
// the signature → his smile. The colour turns round here: the rooms are cold and the warmth is on John.
// The picture shows his relief and never explains it.
'use strict';

const NURSE_COL = { coat: '#56657c', legs: '#3c4656', skin: '#ecc5a8', hair: '#5f452f', shirt: '#fbfaf5' };
const DOCTOR_COL = { coat: '#3b3f4a', legs: '#2c2f38', skin: '#e2b596', hair: '#8d8a86', shirt: '#f4f1ea' };
const GOWN_COL = { coat: '#c3cad4', legs: '#aab2be', skin: '#d8b7a4', hair: '#cfcac2', shirt: '#e6eaef' };
const FORM = ['I, the undersigned, decline all further treatment', 'and leave this infirmary by my own wish.'];
// "John", one unbroken line: x, y from the start of the signature, the baseline at 0.
const SIGN_PTS = [[18, -62], [34, -76], [50, -76], [47, -40], [41, 10], [27, 34], [9, 29], [14, 8], [42, -8], [62, -24], [74, -30], [60, -24], [57, -6], [70, 2], [83, -8], [83, -24], [75, -30], [92, -26], [108, -50], [115, -74], [107, -80], [102, -50], [100, 0], [104, -16], [116, -30], [126, -25], [126, -6], [133, 2], [145, -8], [151, -28], [152, 0], [157, -17], [169, -30], [178, -25], [178, -6], [187, 2], [210, -8], [250, -24]];
let SIGN_LINE = null;
function signLine() { // the curve through those points, as short steps
  if (SIGN_LINE) return SIGN_LINE; const P = SIGN_PTS, out = [];
  for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
    for (let q = 0; q < 8; q++) { const t = q / 8, f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); out.push([f(0), f(1)]); } }
  out.push(P[P.length - 1]); return (SIGN_LINE = out);
}

Object.assign(SUB, {
  ward: () => ({ m: 'dark', eye: 0 }),
  spoon: () => ({ m: 'offer', k: 0, down: 0 }),
  corridor: () => ({ way: 0, ph: 0, beat: 0, d: 0 }),
  office: () => ({ slide: 0, tock: 0 }),
  refusal: () => ({ m: 'take', p: 0, calm: 0 }),
  smile: () => ({ glad: 0 }),
});
Object.assign(DAY1_FRAME, { ward: { x: 250, y: 70, w: 780, h: 580 }, spoon: FRAME_BIG, corridor: FRAME_MID, office: FRAME_BIG, refusal: FRAME_BIG, smile: FRAME_SQ });
Object.assign(DAY1_SOUND, { ward: () => ({ lvl: 0.3 * sub('ward').eye, mur: 0, mus: 1 }), spoon: quiet(0.25), corridor: quiet(0.2), office: quiet(0.18), refusal: quiet(0.08), smile: quiet(0.02) });

Object.assign(DAY1, {
  // D3.7a: the same waking as every morning, in a bed with room for one.
  ward(dt, D) {
    const S = sub('ward'); S.mt += dt;
    if (S.m === 'dark') { if (D.t > 0.8) S.eye = clamp(S.eye + (held() ? dt / tune.wakeTime : -dt * 0.12), 0, 1); if (S.eye >= 1) { mode(S, 'awake'); sfx('bell'); } }
    else if (S.mt > tune.wardLook) startTrans('spoon', 'fade');
  },
  // D3.7b: the spoon. He lifts his hand, palm out: no more. However hard the player drags, it rises gently.
  spoon(dt, D) {
    const S = sub('spoon'); S.mt += dt;
    if (S.m === 'offer') { if (S.mt > 2.2) mode(S, 'aside'); }
    else if (S.m === 'aside') {
      let up = 0; for (const [, b, , y] of ptr.segs) up += Math.max(0, b - y); // only the upward part of a drag lifts it
      if (down.has('Space') || down.has('ArrowUp')) up += tune.keyDrag * dt;
      S.k = Math.min(1, S.k + Math.min(up, tune.gentle * dt) / tune.spoonDrag); if (S.k >= 1) { mode(S, 'down'); sfx('glass'); }
    }
    else { S.down = near01(S.mt, 0.3, 1.8); if (S.mt > 3) startTrans('corridor', 'slide'); }
  },
  // D3.7c: hold to walk, as on Day 1. This time nobody has to pull the view up.
  corridor(dt, D) {
    const S = sub('corridor'), k = S.way / tune.corridorWalk;
    if (held() && k < 1) { S.way += dt; S.ph += dt * Math.PI / tune.stepTime; S.d += dt * 150; bop(S, dt, tune.stepTime, 0.75 - 0.6 * k); }
    if (k >= 1) { S.mt += dt; if (S.mt > 1.2) startTrans('office', 'fade'); }
  },
  // D3.7d: nothing to do but look at them.
  office(dt, D) {
    const S = sub('office'); S.tock += dt; if (S.tock > 1) { S.tock = 0; S.hi = !S.hi; sfx('tock', S.hi); }
    S.slide = near01(D.t, tune.officeLook, tune.officeLook + 1.4); if (S.slide > 0 && !S.pp) { S.pp = true; sfx('paper'); }
    if (D.t > tune.officeLook + 2.2) cut('refusal');
  },
  // D3.7e: the one thing his hands do well in all three days.
  refusal(dt, D) {
    const S = sub('refusal'); S.mt += dt;
    if (S.m === 'take') { if (S.mt > 1.6) mode(S, 'sign'); }
    else if (S.m === 'sign') {
      const d = Math.min(dragged(dt), tune.signPace * dt); S.p = Math.min(1, S.p + d / tune.signDrag); S.calm = Math.min(1, S.calm + (d > 0.2 ? dt / 0.7 : 0));
      if (d > 0.2 && state.t - (S.scr || 0) > 0.26) { S.scr = state.t; sfx('pen'); } if (S.p >= 1) { mode(S, 'signed'); }
    } else if (S.mt > 1.8) startTrans('smile', 'fade');
  },
  smile(dt, D) {
    const S = sub('smile'); if (D.t > 0.8 && !S.mus) { S.mus = true; music('release', tune.musicVol); }
    S.glad = near01(D.t, 1.6, 4.6); if (D.t > tune.smileTime) { scene = 'results'; state.t = 0; events.push({ type: 'end' }); }
  },
});

// ---- Things --------------------------------------------------------------------------------------
function nurse(c, x, y, h, f, low) { // apron, bib and cap over the plain person; her arms are the scene's
  const s = h / 170; person(c, { x, y, h, f, ph: 0, skirt: true, noArm: true, lady: true, face: true, col: NURSE_COL, stoop: 0.02 + low * 0.14 });
  c.save(); c.translate(x, y); c.scale(f, 1);
  inked(() => { pg(c, [[0, -100 * s], [14 * s, -100 * s], [25 * s, -14 * s], [-6 * s, -14 * s]], '#f3f3f0', { round: 4 * s }); });
  c.translate(0, -80 * s); c.rotate(0.02 + low * 0.14); const st = 0.02 + low * 0.14, hx = 3 * s + st * 30 * s, hy = -80 * s + st * 14 * s;
  inked(() => { pg(c, [[1 * s, -56 * s], [13 * s, -56 * s], [13 * s, -18 * s], [-1 * s, -18 * s]], '#f3f3f0', { round: 3 * s }); pg(c, [[hx - 15 * s, hy - 8 * s], [hx - 12 * s, hy - 21 * s], [hx + 1 * s, hy - 25 * s], [hx + 10 * s, hy - 18 * s], [hx + 9 * s, hy - 12 * s]], '#fbfbf8', { round: 4 * s }); });
  c.restore();
}
function wardWall(c, GY, tint = '#b9c0c6') { c.fillStyle = lin(c, 0, 0, 0, GY, null, liftC(tint, 0.1), tint); c.fillRect(-40, -40, W + 80, GY + 40); rr(c, -40, GY - 190, W + 80, 190, 0, shadeC(tint, 0.82)); rr(c, -40, GY - 196, W + 80, 10, 0, shadeC(tint, 0.66)); pg(c, [[-40, GY - 4], [W + 40, GY - 4], [W + 40, H + 40], [-40, H + 40]], '#8f8579'); for (let i = -8; i <= 8; i++) ln(c, 640 + i * 80, GY, 640 + i * 190, H + 30, 1.5, 'rgba(40,32,28,0.28)'); }
function tallWindow(c, x, y, w, h) { rr(c, x - 12, y - 12, w + 24, h + 24, 3, '#e4e7ea'); rr(c, x, y, w, h, 2, '#dbe6f0'); for (let i = 0; i < 14; i++) fe(c, x + hash(i, 91) * w, y + (hash(i, 92) * h + state.t * 22 * (0.5 + hash(i, 93))) % h, 2.2, 2.2, 'rgba(255,255,255,0.9)'); ln(c, x + w / 2, y, x + w / 2, y + h, 6, '#e4e7ea'); for (let q = 1; q < 4; q++) ln(c, x, y + h * q / 4, x + w, y + h * q / 4, 5, '#e4e7ea'); }
function ironBed(c, x, y, w) { inked(() => { [[x, 190], [x + w, 120]].forEach(([q, h]) => { rr(c, q - 5, y - h + 60, 10, h + 40, 3, '#5d646f'); fe(c, q, y - h + 58, 8, 8, '#767e8a'); }); }); ln(c, x, y - 110, x - 1, y - 20, 4, '#5d646f'); rr(c, x, y - 8, w, 14, 3, '#5d646f'); }

Object.assign(DAY_DRAW, {
  ward(c, t) { // from the ceiling, as every morning; the bed is narrow and nothing beside him is empty
    const S = sub('ward'), e = S.eye, awake = S.m === 'awake', look = awake ? near01(S.mt, 0.8, 1.8) * 4 : 0;
    layer(c, c => {
      c.fillStyle = '#aab1b8'; c.fillRect(0, 0, W, H); c.save(); camApply(c, 640, 250, tune.bedZoom + (awake ? S.mt * 0.02 : 0), W);
      for (let x = 0; x < W; x += 56) for (let y = 0; y < H; y += 56) { c.fillStyle = (x / 56 + y / 56) % 2 ? '#b4bac0' : '#a2a9b1'; c.fillRect(x, y, 56, 56); } // tiles
      [250, 1030].forEach(x => { rr(c, x - 98, 110, 196, 540, 8, '#5d646f'); rr(c, x - 88, 130, 176, 506, 6, '#d3d8de'); rr(c, x - 64, 146, 128, 70, 22, '#e6e9ed'); }); // the beds on either side, made and empty
      rr(c, 786, 150, 92, 92, 4, '#8a7c6c'); fe(c, 815, 184, 13, 13, '#35558a'); fe(c, 815, 184, 5, 5, '#8c6a44'); fe(c, 850, 206, 17, 17, '#dfe3e8'); fe(c, 850, 206, 12, 12, '#eef1f4'); // medicine and a bowl
      rr(c, 542, 110, 196, 540, 8, '#4d545f'); for (let i = 1; i < 6; i++) ln(c, 542 + i * 33, 112, 542 + i * 33, 128, 4, '#6e7682'); rr(c, 552, 130, 176, 506, 6, '#dfe3e8'); rr(c, 570, 146, 140, 78, 24, '#eef0f3');
      rr(c, 548, 264, 184, 380, 10, '#8f99a6'); rr(c, 548, 264, 184, 24, 8, '#e9ecf0'); fe(c, 640, 430, 70, 170, 'rgba(180,190,202,0.4)');
      fe(c, 640, 199, 40, 36, '#c6c1bb'); fe(c, 640, 213, 30, 34, '#d9b7a3');
      if (awake) { const bl = (state.t % 3.9) < 0.14; [629, 651].forEach(x => bl ? ln(c, x - 4, 212, x + 4, 212, 2, '#6b4f43') : fe(c, x + look, 211, 3, 3.4, '#2a211c')); } else { ln(c, 624, 211, 633, 212, 2, '#6b4f43'); ln(c, 647, 212, 656, 211, 2, '#6b4f43'); }
      ln(c, 623, 204, 634, 201, 3, '#8f8a84'); ln(c, 646, 201, 657, 204, 3, '#8f8a84'); fe(c, 640, 220, 3.4, 4, '#c99d88'); ln(c, 634, 232, 646, 232, 2, '#8d6656');
      [[586, -1], [694, 1]].forEach(([x, d]) => { band(c, [[640 + d * 46, 286], [x + d * 8, 340], [x - d * 14, 392]], [28, 25, 20], '#c3cad4'); fe(c, x - d * 18, 402, 11, 14, '#d9b7a3'); });
      c.save(); c.globalCompositeOperation = 'lighter'; pg(c, [[W, 20], [W, 250], [500, 720], [220, 720]], 'rgba(190,210,235,0.14)'); c.restore();
      lonely(c, tune.lonelyWard); c.restore();
    }, (1 - ease(e)) * 12);
    if (!awake) { const o = ease(e), q = 40 + o * 420; c.fillStyle = '#08090d'; c.save(); c.beginPath(); c.rect(-40, -40, W + 80, H + 80); c.ellipse(640, 360, 760, Math.max(1, q * (0.15 + o)), 0, 0, Math.PI * 2, true); c.fill('evenodd'); c.restore(); c.fillStyle = `rgba(8,9,13,${0.75 * (1 - o)})`; c.fillRect(0, 0, W, H); if (t > 0.8 && e < 0.03) invite(c, 640, 360, 260, '200,210,230'); }
    softVignette(c, 0.4);
  },
  spoon(c, t) {
    const S = sub('spoon'), T = state.t, GY = 600, k = ease(S.k), come = near01(t, 0.3, 2), dn = S.down;
    c.save(); camApply(c, 660, 370, lerp(1.2, 1.36, near01(t, 0, 4)), W); wardWall(c, GY); tallWindow(c, 500, 60, 150, 290); tallWindow(c, 860, 60, 150, 290);
    ironBed(c, 1010, 520, 240); rr(c, 1016, 486, 230, 30, 8, '#dfe3e8'); // the next bed, empty
    ironBed(c, 330, 520, 330); rr(c, 336, 476, 320, 40, 10, '#e6e9ed'); pg(c, [[336, 480], [350, 384], [390, 380], [402, 480]], '#f1f3f5', { round: 14 });
    rr(c, 232, 430, 78, 178, 3, '#8a7c6c'); rr(c, 226, 420, 90, 12, 2, '#9a8c7a'); rr(c, 246, 376, 22, 44, 5, '#35558a'); rr(c, 251, 364, 12, 14, 2, '#8c6a44'); rr(c, 249, 390, 16, 16, 1, '#eee6d2'); pg(c, [[276, 402], [312, 402], [306, 420], [282, 420]], '#eef1f4', { round: 4 });
    person(c, { x: 420, y: 632, h: 300, f: 1, ph: 0, noArm: true, face: true, moustache: true, col: GOWN_COL, stoop: 0.1 }); // sitting up
    inked(() => { pg(c, [[392, 474], [500, 452], [640, 470], [664, 512], [664, 580], [392, 580]], '#97a1ae', { round: 18 }); pg(c, [[388, 470], [470, 452], [486, 470], [402, 492]], '#e9ecf0', { round: 8 }); });
    const nx = lerp(830, 700, come), low = dn * 0.9; nurse(c, nx, 640, 296, -1, low);
    const sx = 520 + (1 - come) * 130 + dn * 60, sy = 340 + dn * 70 + (1 - come) * 40; // the spoon, and her hand that holds it
    inked(() => { band(c, [[nx + 2, 404], [nx - 30, 440], [sx + 46, sy + 6]], [26, 22, 15], NURSE_COL.coat); fe(c, sx + 42, sy + 5, 10, 8, NURSE_COL.skin); });
    ln(c, sx + 40, sy + 3, sx + 8, sy + 1, 3, '#b9bec6'); fe(c, sx, sy, 11, 5, '#c9ced6'); fe(c, sx, sy - 1, 8, 3, '#6b4630');
    // his hand, from his lap up between him and the spoon, palm out: no
    const up = ease(k) * (1 - dn * 0.85), wx = lerp(500, 548, up), wy = lerp(478, 414, up), ex = lerp(452, 486, up), ey = lerp(456, 462, up);
    inked(() => band(c, [[428, 398], [ex, ey], [wx, wy]], [26, 22, 16], GOWN_COL.coat));
    if (up > 0.15) hand(c, wx + 2, wy - 4, 0.55, -Math.PI / 2 + 0.3 - 0.2 * (1 - up), GOWN_COL.skin, null, { curl: 0.05 }); else inked(() => fe(c, wx + 5, wy, 10, 8, GOWN_COL.skin));
    lonely(c, tune.lonelyWard * 0.8); if (S.m === 'aside' && S.k < 0.06) invite(c, wx, wy, 100, '230,236,250');
    c.restore(); softVignette(c, 0.4);
  },
  corridor(c, t) {
    const S = sub('corridor'), k = S.way / tune.corridorWalk, up = near01(k, 0.22, 0.9), bobY = Math.sin(S.ph * 2) * 4;
    c.save(); c.translate(0, up * 700 + bobY * up);
    // what is ahead, above his lowered eyes: one point of light, and the nurse walking towards it
    c.fillStyle = '#b6bdc4'; c.fillRect(-40, -760, W + 80, 770); pg(c, [[-60, -760], [W + 60, -760], [760, -520], [520, -520]], '#ced4d9', { round: 0 });
    pg(c, [[-60, 10], [W + 60, 10], [760, -330], [520, -330]], '#8f8579', { round: 0 }); for (let i = -7; i <= 7; i++) ln(c, 640 + i * 92, 4, 640 + i * 17, -330, 2, 'rgba(40,32,28,0.35)');
    pg(c, [[-60, 10], [-60, -180], [520, -385], [520, -330]], '#98a0a8', { round: 0 }); pg(c, [[W + 60, 10], [W + 60, -180], [760, -385], [760, -330]], '#98a0a8', { round: 0 });
    [[0, 0.3], [0.42, 0.6], [0.7, 0.8], [0.87, 0.93]].forEach(([a, b]) => { const X = q => lerp(W + 60, 760, q), Y0 = q => lerp(-700, -500, q), Y1 = q => lerp(-230, -398, q); pg(c, [[X(a), Y0(a)], [X(b), Y0(b)], [X(b), Y1(b)], [X(a), Y1(a)]], '#eef4fa', { round: 2 }); const L = q => lerp(-60, 520, q); pg(c, [[L(a), Y0(a) + 30], [L(b), Y0(b) + 10], [L(b), lerp(10, -330, b)], [L(a), lerp(10, -330, a)]], '#7d7468', { round: 2 }); c.save(); c.globalCompositeOperation = 'lighter'; const F = q => lerp(10, -330, q); pg(c, [[lerp(W, 750, a), F(a)], [lerp(W, 750, b), F(b)], [lerp(560, 620, b), F(b) + 10 * (1 - b)], [lerp(480, 610, a), F(a) + 14 * (1 - a)]], 'rgba(225,236,250,0.14)', { round: 0 }); c.restore(); });
    rr(c, 560, -500, 160, 170, 2, '#f8fbff');
    const ny = lerp(-120, -190, up), ns = lerp(1.15, 0.95, up), sw = Math.sin(S.ph) * 5; c.save(); c.translate(640, ny); c.scale(ns, ns); blob(c, 0, 0, 60, 10, 0.3);
    inked(() => { pg(c, [[-26, -150], [26, -150], [58 + sw, -6], [-58 + sw, -6]], NURSE_COL.coat, { round: 10 }); pg(c, [[-30, -226], [30, -226], [26, -146], [-26, -146]], NURSE_COL.coat, { round: 10 }); band(c, [[-30, -218], [-42, -178], [-34, -136]], [18, 16, 12], NURSE_COL.coat); band(c, [[30, -218], [42, -178], [34, -136]], [18, 16, 12], NURSE_COL.coat); rr(c, -28, -156, 56, 10, 2, '#f3f3f0'); pg(c, [[-4, -150], [-18, -164], [-20, -144]], '#f3f3f0'); pg(c, [[4, -150], [18, -164], [20, -144]], '#f3f3f0'); ln(c, -5, -148, -9, -104, 6, '#f3f3f0'); ln(c, 5, -148, 8, -108, 6, '#f3f3f0'); rr(c, -8, -240, 16, 18, 5, NURSE_COL.skin); fe(c, 0, -258, 25, 27, NURSE_COL.hair); fe(c, 0, -244, 13, 10, shadeC(NURSE_COL.hair, 0.9)); pg(c, [[-25, -262], [-18, -288], [18, -288], [25, -262], [0, -268]], '#fbfbf8', { round: 8 }); });
    c.restore();
    // the floor at his feet
    const fan = near01(up, 0, 0.3) * 0.225, px = (i, y) => 640 + i * (92 + fan * (y - 4)); // the boards open towards us as his eyes leave the floor
    c.fillStyle = '#8f8579'; c.fillRect(-40, 2, W + 80, H + 60); for (let i = -9; i <= 9; i++) { ln(c, px(i, 4), 4, px(i, H + 60), H + 60, 2, 'rgba(40,32,28,0.35)'); for (let r = -1; r < 5; r++) { const y = ((r * 220 + S.d + (i & 1) * 110) % 1100 + 1100) % 1100 - 200; if (y > 8) ln(c, px(i, y), y, px(i + 1, y), y, 2, 'rgba(40,32,28,0.35)'); } }
    lonely(c, lerp(tune.lonelyWalk, 0.35, up));
    const b = i => 470 + Math.sin(S.ph + i * Math.PI) * 92; boot(c, 590, b(0), 1.1, '#3a2f29', '#4b4642'); boot(c, 694, b(1), 1.1, '#3a2f29', '#4b4642');
    if (!S.way) invite(c, 642, 440, 190, '220,228,245'); warmLight(c, 640, -420, 420, 0.5 * up, '255,244,220'); c.restore();
    coolGrade(c, 0.25); softVignette(c, lerp(0.55, 0.25, up)); const wh = near01(k, 0.86, 1) * 0.45; if (wh > 0) { c.fillStyle = `rgba(248,250,255,${wh})`; c.fillRect(0, 0, W, H); }
  },
  office(c, t) { // two people grieve for him in a cold room; John is as grey as they are
    const S = sub('office'), T = state.t, GY = 610, br = Math.sin(T * 1.5) * 1.5, in1 = near01(t, 0.5, tune.officeLook);
    c.save(); camApply(c, 650, 380, lerp(1.08, 1.26, in1), W); wardWall(c, GY, '#a9a79f'); tallWindow(c, 640, 50, 210, 310);
    rr(c, 960, 110, 220, 330, 3, '#6d5b49'); for (let r = 0; r < 4; r++) { rr(c, 972, 124 + r * 80, 196, 66, 2, '#4d4034'); for (let i = 0; i < 11; i++) { const h = 38 + hash(i, r + 60) * 20; rr(c, 978 + i * 17, 188 + r * 80 - h, 13, h, 1, ['#7d4a42', '#4f6470', '#8a7448', '#5c6350'][(i + r) % 4]); } }
    rr(c, 300, 130, 96, 130, 3, '#6d5b49'); fe(c, 348, 180, 34, 34, '#efece2'); ln(c, 348, 180, 348, 156, 3, '#2a2730'); ln(c, 348, 180, 364, 188, 3, '#2a2730'); ln(c, 348, 214, 348 + Math.sin(T * Math.PI) * 9, 244, 3, '#c9a24c');
    nurse(c, 560, 636, 268, 1, 1); inked(() => { band(c, [[562, 424], [584, 474], [606, 498]], [23, 20, 14], NURSE_COL.coat); fe(c, 608, 500, 9, 8, NURSE_COL.skin); }); // her hands folded, her eyes down
    person(c, { x: 902, y: 694 + br, h: 300, f: -1, ph: 0, noArm: true, face: true, moustache: true, col: DOCTOR_COL, stoop: 0.2 }); ln(c, 850, 452 + br, 866, 450 + br, 2, '#c9a24c');
    inked(() => { rr(c, 660, 500, 400, 22, 3, '#7d5a3c'); rr(c, 676, 520, 368, 130, 2, '#6a4b32'); }); rr(c, 700, 540, 100, 90, 2, '#5d412b'); rr(c, 920, 540, 100, 90, 2, '#5d412b'); rr(c, 980, 476, 26, 24, 3, '#2c3040'); ln(c, 993, 480, 1012, 436, 3, '#e6e2d6');
    const px = lerp(850, 704, S.slide); inked(() => { pg(c, [[px - 34, 498], [px - 26, 491], [px + 34, 491], [px + 30, 498]], '#fbf8ee', { round: 1 }); band(c, [[900, 490 + br], [870, 520], [px + 36, 490]], [28, 24, 17], DOCTOR_COL.coat); fe(c, px + 32, 489, 11, 8, DOCTOR_COL.skin); });
    person(c, { x: 440, y: 650, h: 272, f: 1, ph: 0, face: true, moustache: true, col: johnCol(tune.johnGrey), stoop: lerp(tune.johnStoop, 0.04, in1) }); // he stands straighter than he has in three days
    lonely(c, tune.lonelyOffice); // the cold is on all of them, John too
    c.restore(); softVignette(c, 0.4);
  },
  refusal(c, t) {
    const S = sub('refusal'), T = state.t, L = signLine(), n = S.p * (L.length - 1), sc = 1.5, X0 = 520, Y0 = 520, shake = (1 - ease(S.calm)) * 3.2, at = S.m === 'take' ? near01(S.mt, 0.2, 1.5) : 1, out = S.m === 'signed' ? near01(S.mt, 0.5, 1.7) : 0;
    c.fillStyle = lin(c, 0, 0, 0, H, null, '#7d5a3c', '#5d412b'); c.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) ln(c, 0, 40 + i * 84 + hash(i, 95) * 20, W, 50 + i * 84, 1.6, 'rgba(40,22,10,0.35)');
    fe(c, 1150, 190, 44, 40, '#2c3040'); fe(c, 1150, 182, 26, 20, '#14161f'); c.fillStyle = 'rgba(20,12,8,0.28)'; c.fillRect(268, 72, 760, 620); inked(() => rr(c, 260, 60, 760, 620, 2, '#fbf8ee'));
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#2c2a33'; c.font = `30px ${FONT}`; c.fillText('ASHWORTH INFIRMARY', 640, 128); ln(c, 520, 160, 760, 160, 1.5, '#6d6a72'); c.font = `italic 30px ${FONT}`; c.fillText('Refusal of Treatment', 640, 200); c.font = `26px ${FONT}`; FORM.forEach((s, i) => c.fillText(s, 640, 284 + i * 42)); c.textAlign = 'left'; c.font = `italic 24px ${FONT}`; c.fillText('Signed', 340, 530); ln(c, 440, 544, 940, 544, 1.6, '#6d6a72');
    lonely(c, tune.lonelyOffice * 0.8);
    c.strokeStyle = '#1c2340'; c.lineCap = 'round'; c.lineJoin = 'round'; let tip = L[0]; // the ink, as smooth as anything he ever made
    if (S.p > 0) { c.beginPath(); c.moveTo(X0 + L[0][0] * sc, Y0 + L[0][1] * sc); for (let i = 1; i <= n; i++) c.lineTo(X0 + L[i][0] * sc, Y0 + L[i][1] * sc); tip = L[Math.floor(n)]; c.lineWidth = 4.2; c.stroke(); }
    const tx = X0 + tip[0] * sc + Math.sin(T * 41) * shake + out * 190, ty = Y0 + tip[1] * sc + Math.cos(T * 37) * shake - (S.m === 'take' ? 14 : 0) + out * 120;
    c.save(); c.translate((1 - at) * 260, (1 - at) * 260); inked(() => { pg(c, [[tx, ty], [tx + 12, ty - 2], [tx + 24, ty + 14], [tx + 12, ty + 16]], '#b9bec6', { round: 1 }); band(c, [[tx + 16, ty + 8], [tx + 150, ty - 96]], [12, 7], '#6b3b2c'); });
    hand(c, tx + 108, ty + 62, 1.35, Math.PI + 0.5, HAND, SLEEVE, { cuff: CUFF, curl: 0.75, flip: true }); c.restore();
    if (S.m === 'sign' && S.p < 0.02) invite(c, tx, ty, 120, '255,225,170'); softVignette(c, 0.35);
  },
  smile(c, t) { // the frame the chapter opened on, his face; what has changed is his mouth
    const S = sub('smile'), g = S.glad, x0 = 370, y0 = 90, out = near01(t, tune.smileTime - 2, tune.smileTime - 0.2);
    c.save(); c.translate(x0, y0); const z = tune.deskZoom + Math.min(0.2, t * 0.022); c.translate(270, 270); c.scale(z, z); c.translate(-270, -270);
    c.fillStyle = lin(c, 0, 0, 0, 540, null, '#aeb0ac', '#8b8d8c'); c.fillRect(-40, -40, 620, 620); tallWindow(c, 330, 20, 150, 260); rr(c, 40, 60, 90, 130, 3, '#6d5b49'); rr(c, 50, 70, 70, 110, 2, '#dcd9cf');
    johnFront(c, 270, 210 + Math.sin(state.t * 1.4) * 2, 560, t > tune.smileTime - 3.6 ? 1 : (state.t % 4.2) < 0.14 ? 1 : 0, g);
    // a glimmer, not happiness: a little colour comes back, out from his heart and over him; the room stays grey
    const hr = tune.smileGlow * ease(g); lonely(c, tune.lonelyOffice, hr > 2 ? { hole: [300, 380, hr] } : {});
    if (g > 0) warmLight(c, 300, 380, hr, tune.smileWarm * g, '255,205,140');
    c.restore(); softVignette(c, 0.3); if (out > 0) { c.fillStyle = `rgba(246,241,230,${out})`; c.fillRect(0, 0, W, H); }
  },
});
