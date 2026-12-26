// PROTOTYPE - NOT FOR PRODUCTION
// Question: If the player carves and every figure comes out identical, and the only gesture offered is brushing Paul's hand away, do they feel John's emptiness and coldness rather than a limited game?
// Date: 2026-12-16
// The rest of Day 2 (design/levels/chapter-01-flow.md, D2.4 and D2.6 to D2.10), in the same tables as
// day1.js: the bench with the handshake outside (carving in index.html) →
// dusk and the tavern in short (day1.js, with day.n = 2) → Paul at the tavern door → the diary again →
// the music box and the wedding, which lasts as long as the spring.
'use strict';

const PAUL_COL = { coat: '#9a6f3f', legs: '#54402f', skin: '#e0ac86', hair: '#4a3020', hat: '#6f4b2c', shirt: '#e4d8bd' };
const GROOM_COL = { coat: '#2a3b61', legs: '#33383d', skin: '#f1bc94', hair: '#604331', shirt: '#fbf6ea' };
const BRIDE_COL = { coat: '#f3eade', legs: '#e0d4c4', skin: '#f5c5a1', hair: '#ae5f3a', shirt: '#fffaf0' };
const WALTZ = [[74, 1], [78, 1], [81, 1], [79, 2], [78, 1], [76, 1], [78, 1], [79, 1], [78, 2], [76, 1], [74, 1], [78, 1], [81, 1], [86, 2], [85, 0.5], [83, 0.5], [81, 3]];
const WALTZ_AT = WALTZ.reduce((o, [, b], i) => (o.push(i ? o[i - 1] + WALTZ[i - 1][1] : 0), o), []); // the beat each note falls on
const isDay2 = () => state.day.n === 2;

function startDay2Bench() { // the bench as it was yesterday, with one more block on it
  const s = state, D = s.day;
  D.n = 2; D.sub = {}; D.done = {}; D.deal = 0; D.over = 0;
  Object.assign(s, { phase: 'carve', pt: 0, fig: 1, p: 0, figT: 0, marks: [], shav: [], knife: [...KNIFE_REST], carving: false, row: tune.day2Row, place: null, arrive: 1, cough: null, coughed: {}, heavyDone: false, afterHeavy: -1, reach: null, paul: null, gouge: [], gouged: {}, coughAfter: null });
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
  door: () => ({ m: 'out', jx: 905, px: 1020, push: 0, warm: 0, beat: 0, off: 0 }),
  wedding: () => ({ u: 0, nt: 0.3, i: 0, ang: 0 }),
});
Object.assign(DAY1_FRAME, { door: FRAME_BIG, wedding: FRAME_BIG });
Object.assign(DAY1_SOUND, { door: quiet(0.45, 1.1), wedding: () => ({ lvl: 0.04, mur: 0, mus: 1 }) });

Object.assign(DAY1, {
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
// The works of the music box: the spring's wheel and the drum's are fixed; two wheels between them are missing.
const GEAR_Y = 320, GEAR_FIX = [474, 806], GEAR_PINS = [[592, 62], [702, 48]], GEAR_LOOSE = [[400, 596, 48], [640, 612, 34], [880, 596, 62]]; // pins: x, the radius that fits; loose wheels: where they lie, radius
function gearsInit() { return { at: GEAR_LOOSE.map(([x, y]) => [x, y]), on: [-1, -1, -1], back: [0, 0, 0], grab: -1, spin: 0, done: 0, nt: 0.3, ni: 0 }; }
function updateGears(S, dt) { // drag a wheel to the pin it fits; the one that fits neither rolls back. Nothing can go wrong.
  const g = S.g, full = GEAR_PINS.every((_, j) => g.on.includes(j));
  if (full) { g.done += dt; g.spin += dt * 1.7; g.nt -= dt; if (g.nt <= 0 && g.ni < 3) { music('boxNote', WALTZ[g.ni][0], 0.5, tune.musicVol * 1.1); g.ni++; g.nt = 0.55; } return; }
  const place = (i, j) => { g.on[i] = j; g.at[i] = [GEAR_PINS[j][0], GEAR_Y]; sfx('knock'); events.push({ type: 'gear', i, j }); };
  if (ptr.tapped) { g.grab = -1; for (let i = 0; i < 3; i++) if (g.on[i] < 0 && dist(ptr.x, ptr.y, g.at[i][0], g.at[i][1]) < GEAR_LOOSE[i][2] + 24) { g.grab = i; g.gx = g.at[i][0] - ptr.x; g.gy = g.at[i][1] - ptr.y; g.back[i] = 0; } }
  if (g.grab >= 0) { const i = g.grab;
    if (ptr.down) g.at[i] = [ptr.x + g.gx, ptr.y + g.gy];
    else { g.grab = -1; let fit = -1, near = false;
      GEAR_PINS.forEach(([px, r], j) => { if (!g.on.includes(j) && dist(g.at[i][0], g.at[i][1], px, GEAR_Y) < tune.gearSnap) { near = true; if (r === GEAR_LOOSE[i][2]) fit = j; } });
      if (fit >= 0) place(i, fit); else if (near || g.at[i][1] < 500) { g.back[i] = 1; sfx('swish'); } } }
  for (let i = 0; i < 3; i++) if (g.back[i] > 0) { const q = Math.min(1, dt * 7); g.at[i][0] += (GEAR_LOOSE[i][0] - g.at[i][0]) * q; g.at[i][1] += (GEAR_LOOSE[i][1] - g.at[i][1]) * q; g.back[i] -= dt * 1.6; }
  if (pressed('Space') || pressed('Enter')) { const j = GEAR_PINS.findIndex((_, q) => !g.on.includes(q)); if (j >= 0) place(GEAR_LOOSE.findIndex(q => q[2] === GEAR_PINS[j][1]), j); }
}
// The drawer on Day 2: the box lifted out, wound, and, afterwards, silent in his hands.
function drawBoxInHands(c, S, L) {
  const still = S.m === 'still', x = lerp(650, 640, L), y = lerp(530, 400, L), s = lerp(1, 2, L), open = still ? 1 : S.m === 'play' ? near01(S.mt, 0.1, 0.9) : 0, ang = still ? 0.4 : S.wind * 38;
  const winding = S.m === 'wind' || S.m === 'wind0', tr = winding && S.turning ? Math.sin(state.t * 30) * 1.2 : S.m === 'jam' && S.mt < 0.6 ? Math.sin(state.t * 44) * 4 * (1 - S.mt / 0.6) : 0;
  hand(c, x - 230, y + 60 + (1 - L) * 300, 1.5, -0.25, HAND, SLEEVE, { art: 'john_hold', cuff: CUFF, curl: 0.3 });
  musicBox(c, x, y + tr, s, ang, open, still ? 0.3 : S.m === 'play' ? near01(S.mt, 0.8, 2.4) : 0);
  const hx = x + 282, hy = y + 34 + Math.sin(ang) * 14; hand(c, still ? hx + 10 : hx, (still ? y + 90 : hy) + (1 - L) * 300, 1.3, Math.PI + (still ? 0.35 : 0.12 + Math.sin(ang) * 0.2), HAND, SLEEVE, { art: still ? 'john_hold' : 'john_pinch', cuff: CUFF, curl: 0.7, flip: true });
  if (winding && S.wind < 0.04 && L > 0.95) invite(c, x + 228, y, 130);
  if (S.m === 'play') { // a little light while the tune plays, then it floods everything
    const b = near01(S.mt, tune.boxLead, tune.boxLead + tune.boxBloom);
    warmLight(c, x, y - 120, 260 + 900 * b, 0.35 * near01(S.mt, 0.1, 1.2) + 0.6 * b, '255,214,140');
    if (b > 0) { c.fillStyle = `rgba(255,240,205,${0.85 * b * b})`; c.fillRect(-40, -40, W + 80, H + 80); }
  }
}
