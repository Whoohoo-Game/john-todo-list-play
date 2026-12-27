// PROTOTYPE - NOT FOR PRODUCTION
// Question: If the player carves and every figure comes out identical, and the only gesture offered is brushing Paul's hand away, do they feel John's emptiness and coldness rather than a limited game?
// Date: 2026-12-16
// The end of Day 3 (design/levels/chapter-01-flow.md, D3.7a to D3.7e), in the same tables as day1.js:
// waking in the ward → getting up, twice, into a wheelchair → pushed down the corridor → the doctor's room →
// the signature → his smile, and Mary's yellow light that comes from him into the cold room.
// The picture shows his relief and never explains it.
'use strict';

const FORM = ['The physician has told me that I have', 'about thirty days left to live.', 'I decline all further treatment', 'and leave this infirmary by my own wish.']; // how long he has: John and the player learn it here
// "John", one unbroken line: x, y from the start of the signature, the baseline at 0.
const SIGN_PTS = [[18, -62], [34, -76], [50, -76], [47, -40], [41, 10], [27, 34], [9, 29], [14, 8], [42, -8], [62, -24], [74, -30], [60, -24], [57, -6], [70, 2], [83, -8], [83, -24], [75, -30], [92, -26], [108, -50], [115, -74], [107, -80], [102, -50], [100, 0], [104, -16], [116, -30], [126, -25], [126, -6], [133, 2], [145, -8], [151, -28], [152, 0], [157, -17], [169, -30], [178, -25], [178, -6], [187, 2], [210, -8], [250, -24]];
let SIGN_LINE = null;
function signLine() { // the curve through those points, as short steps
  if (SIGN_LINE) return SIGN_LINE; const P = SIGN_PTS, out = [];
  for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
    for (let q = 0; q < 8; q++) { const t = q / 8, f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); out.push([f(0), f(1)]); } }
  out.push(P[P.length - 1]); return (SIGN_LINE = out);
}

// Where things stand beside his bed: he sits at hip [x, y], stands on feet, and the chair comes to him from the right.
const INFIRM = { y: 640, h: 296, hip: [548, 532], feet: 604, chair: 668, nurse: 694, off: 1230 };
Object.assign(SUB, {
  ward: () => ({ m: 'dark', eye: 0 }),
  rise: () => ({ m: 'help', k: 0, push: 0, idle: 9, n: 0, nx: INFIRM.nurse, nf: -1, cx: null, j: null }),
  corridor: () => ({ d: 0, beat: 0, j: null }),
  office: () => ({ slide: 0, tock: 0, j: null }),
  refusal: () => ({ m: 'take', p: 0, calm: 0 }),
  smile: () => ({ glad: 0 }),
});
Object.assign(DAY1_FRAME, { ward: { x: 250, y: 70, w: 780, h: 580 }, rise: FRAME_BIG, corridor: FRAME_BIG, office: FRAME_BIG, refusal: FRAME_BIG, smile: FRAME_SQ });
Object.assign(DAY1_SOUND, { ward: () => ({ lvl: 0.3 * sub('ward').eye, mur: 0, mus: 1 }), rise: quiet(0.25), corridor: quiet(0.2), office: quiet(0.18), refusal: quiet(0.08), smile: quiet(0.02) });

Object.assign(DAY1, {
  // D3.7a: the same waking as every morning, in a bed with room for one.
  ward(dt, D) {
    const S = sub('ward'); S.mt += dt;
    if (S.m === 'dark') { if (D.t > 0.8) S.eye = clamp(S.eye + (held() ? dt / tune.wakeTime : -dt * 0.12), 0, 1); if (S.eye >= 1) { mode(S, 'awake'); sfx('bell'); } }
    else if (S.mt > tune.wardLook) startTrans('rise', 'fade');
  },
  // D3.7b: she has helped him sit. Tap, and keep tapping, and he stands; the first time his legs give way. Then she brings a wheelchair, and he
  // gets up once more, turns and sits down in it. He rises gently however fast the player taps, and sinks back as soon as the taps stop.
  rise(dt, D) {
    const S = sub('rise'), I = INFIRM; S.mt += dt;
    if (S.m === 'help') { if (S.mt > 2.4) mode(S, 'try'); }
    else if (S.m === 'try') {
      if (act()) { S.push = Math.min(S.push + tune.riseTap, tune.riseTap * 2); S.idle = 0; } else S.idle += dt; // no more than two taps ahead, so that he stops when they do
      const goal = S.n ? 1 : tune.riseFail, up = Math.min(S.push, tune.risePace * dt); S.push -= up;
      S.k = clamp(S.k + (up > 0 ? up : S.idle > tune.riseRest ? -tune.riseSink * dt : 0), 0, goal);
      if (S.k > 0.06 && !S.cr) { S.cr = true; sfx('creak'); } if (S.k >= goal) { S.top = S.k; mode(S, S.n ? 'seat' : 'shake'); }
    } else if (S.m === 'shake') { if (S.mt > 0.7) mode(S, 'fall'); } // for a moment he stands, and his knees tremble
    else if (S.m === 'fall') { S.k = S.top * (1 - clamp(S.mt / 0.42, 0, 1) ** 2); if (S.mt > 0.38 && !S.th) { S.th = true; sfx('thudSoft'); } if (S.mt > 2.4) { S.k = 0; S.push = 0; S.idle = 9; S.n = 1; S.cr = false; mode(S, 'fetch'); } }
    else if (S.m === 'fetch') { // she goes out of the picture and comes back pushing the chair
      const v = 250 * dt; if (!S.back) { S.nf = 1; if (S.mt > 0.3) S.nx = Math.min(I.off, S.nx + v); if (S.nx >= I.off) { S.back = true; S.nf = -1; } }
      else { const to = I.chair + 92; S.nx = Math.max(to, S.nx - v * 0.8); S.cx = S.nx - 92; if (S.nx <= to) { sfx('knock'); mode(S, 'try'); } }
    } else if (S.m === 'seat') { if (S.mt > 2.0 && !S.sat) { S.sat = true; sfx('creak'); } if (S.mt > 3.8) startTrans('corridor', 'fade'); }
    RIG.infirm(S, dt);
  },
  // D3.7c: she pushes him. Nothing to hold: he no longer walks by himself.
  corridor(dt, D) {
    const S = sub('corridor'); S.d += dt * tune.corridorSpeed * near01(D.t, 0, 1.2); S.beat += dt; if (S.beat > 1.15) { S.beat = 0; sfx('creak'); }
    RIG.ride(S, dt, { x: S.d, y: 640, h: 300, up: near01(D.t, 2, 5) }); if (D.t > tune.corridorTime) startTrans('office', 'fade');
  },
  // D3.7d: nothing to do but look at them.
  office(dt, D) {
    const S = sub('office'); RIG.ride(S, dt, { x: 500, y: 652, h: 272, up: 1 }); S.tock += dt; if (S.tock > 1) { S.tock = 0; S.hi = !S.hi; sfx('tock', S.hi); }
    S.slide = near01(D.t, tune.officeLook, tune.officeLook + 1.4); if (S.slide > 0 && !S.pp) { S.pp = true; sfx('paper'); }
    if (D.t > tune.officeLook + 2.2) cut('refusal');
  },
  // D3.7e: the one thing his hands do well in all three days.
  refusal(dt, D) {
    const S = sub('refusal'); S.mt += dt;
    if (S.m === 'take') { if (S.mt > tune.formRead + 1.6) mode(S, 'sign'); }
    else if (S.m === 'sign') {
      const d = Math.min(dragged(dt), tune.signPace * dt); S.p = Math.min(1, S.p + d / tune.signDrag); S.calm = Math.min(1, S.calm + (d > 0.2 ? dt / 0.7 : 0));
      if (d > 0.2 && state.t - (S.scr || 0) > 0.26) { S.scr = state.t; sfx('pen'); } if (S.p >= 1) { mode(S, 'signed'); }
    } else if (S.mt > 1.8) startTrans('smile', 'fade');
  },
  smile(dt, D) {
    const S = sub('smile'); if (D.t > 0.8 && !S.mus) { S.mus = true; music('release', tune.musicVol); }
    S.glad = near01(D.t, 1.6, 4.6); if (D.t > tune.smileTime) startTrans('home', 'fade');
  },
});
// The pictures are in day3art.js.
