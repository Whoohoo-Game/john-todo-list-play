// PROTOTYPE - NOT FOR PRODUCTION
// D1.1 and D1.2 in the demo's painted look (paint.js): the workshop, his face, the carving bench, and Paul.
'use strict';
// D1.2: the two men turn towards the join as Paul's frame arrives, so that an arm of a man's length can cross it.
// D1.2: Paul has left his bench, which is to the left of John's (as in the wide workshop), and stands at the end of John's bench.
const BRUSH_REACH = 0.28, PAUL_R = 54; // seconds for John's hand to reach Paul's; Paul stands a little behind, so a little smaller
const johnX = () => 640 - 40 * ((state.paul && state.paul.k) || 0), pageToJohn = ([x, y]) => [x - 278, y]; // his frame stands at x 648 once they are side by side
const paulBack = () => { const P = state.paul; return P && P.brushed ? ease(clamp((P.bt - BRUSH_REACH - 0.25) / tune.withdrawTime, 0, 1)) : 0; }; // brushed off, he steps back
const paulX = () => 788 - 36 * paulBack(), paulY = () => 208 + Math.sin(state.t * 1.5) * 1.5 + 5 * paulBack(); // in his own frame, on his feet: higher than John, who sits
const blink = () => (state.t % 4.2) < 0.14 ? 1 : 0;

Object.assign(DAY_DRAW, {
  workshop(c, t) { // front on: every bench faces us. He is in the far corner, by the window; the view closes on him.
    const T = tune.workshopTime, k = ease(near01(t, T * 0.12, T * 0.42)), pose = coughPose();
    const tremble = state.cough || t > T * 0.45 ? 0 : near01(t, T * 0.22, T * 0.4), looks = pose.cup > 0 ? near01(pose.ct, 0.25, 0.8) : pose.after >= 0 ? 1 - near01(pose.after, 0.75, 1) : 0;
    c.save(); camApply(c, lerp(640, tune.wsX, k), lerp(360, tune.wsY, k), lerp(1, tune.wsZoom, k), W);
    PAINT.on(c, W / 1920, () => PAINT.workshop(state.t, { pose, tremble, shut: blink(), paul: ease(looks) }));
    c.restore();
  },
  atbench(c, t) { // the square frame: his careworn face, and behind him the room he is not part of
    const D = state.day, z = 1 + Math.min(0.08, D.deskT * 0.014), pose = coughPose();
    c.save(); c.translate(W / 2, 330); c.scale(z, z); c.translate(-W / 2, -330);
    PAINT.on(c, 1, () => {
      PAINT.hisWall(state.t, [610, 90, 1010, 560, 8]);
      [[420, 214, 34, 0.75], [470, 330, 22, 0.6], [398, 404, 46, 0.8], [500, 236, 15, 0.5]].forEach(([x, y, r, a], i) => PAINT.glow(x, y, r * (0.94 + 0.06 * flicker(state.t, i)), a)); // the others' lamps, out of focus
      const hy = 330 + Math.sin(state.t * 1.6) * 2, me = { pose, amp: 1.1 }; if (tune.rig) { // he is carving, below the picture
        const o = { x: 640, y: 330, r: 94, bottom: H + 60, shut: blink() }, w = pose.cup > 0 || pose.after >= 0 ? 0 : Math.max(0, Math.sin(state.t * 4)), j = RIG.sit('face', RIG.sitting(o, 'carve', { at: [560, 850], a: 0 }, { at: [730, 830 + w * 22], z: 2, a: 2.6, k: 0.9 }, { nod: 0.34, sh: [0.02, w * 0.08] })); o.blood = j.blood;
        RIG.frontBody(c, j, o); RIG.frontArm(c, j, 'R', o); RIG.frontArm(c, j, 'L', o); coldBreath(j, o);
      } else { PAINT.bust(640, hy, 94, H + 30, { ...me, shut: blink() }); PAINT.arm(640, hy, 94, 1, me); PAINT.arm(640, hy, 94, -1, me); }
    });
    c.restore();
  },
  johnside(c) { // D1.2: John, alone in his frame
    const P = state.paul, gone = P && P.brushed ? ease(P.bt / tune.withdrawTime) : 0, near = P && !P.brushed ? near01(paulT(), 0.4, 1.4) : P ? 1 - gone : 0;
    PAINT.on(c, 1, () => {
      PAINT.hisWall(state.t, [430, 60, 740, 420, 6]);
      const x = johnX(), rig = tune.rig, hy = 296 + Math.sin(state.t * 1.6) * 2, me = { pose: coughPose(), amp: 1.2, wide: 1.06 }; if (!rig) PAINT.bust(x, hy, 62, H + 30, { ...me, shut: blink(), look: -near * 0.5 });
      let j3, o3; if (rig) { // both hands on the bench; the one away from Paul crosses his chest to Paul's, and his shoulder and his face with it
        const b = P && P.brushed ? P.bt : -1, g = b < 0 ? 0 : ease(clamp(b / BRUSH_REACH, 0, 1)) * (1 - ease(clamp((b - BRUSH_REACH - 0.35) / 0.9, 0, 1))), at = b < 0 ? null : pageToJohn(paulHandAt(Math.min(b, BRUSH_REACH + 0.25))), away = b < 0 ? 0 : near01(b, 0.3, 1.5);
        o3 = { x, y: 296, r: 62, bottom: H + 30, shut: blink(), look: -near * 0.5 * (1 - g) }; const R3 = { at: at ? [lerp(x + 56, at[0] + 24, g), lerp(580, at[1] + 27, g)] : [x + 56, 580], z: 1.9 + 0.3 * g, a: lerp(Math.PI - 0.2, Math.PI + 0.75, g), k: lerp(0.7, 0.25, g), pole: [1, lerp(-0.1, 0.5, g), lerp(-1.1, 0, g)], snap: g > 0 };
        j3 = RIG.sit('side', RIG.sitting(o3, 'rest', { at: [x - 60, 580], z: 1.9, a: -0.1, k: 0.7, pole: [-1, -0.1, -1.1] }, R3, { chest: [0.04 * g, 0.05 * away, 0.015 * g, 0.2 + 0.25 * g + 0.2 * away], sh: [0.08 * away, -0.16 * g + 0.08 * away], head: [-0.03 * g + 0.06 * away, 0.08 * away, 0.05 * away], nod: 0.14 + 0.2 * g + 0.32 * away, gaze: [-near * 0.8 * (1 - away) + 0.6 * away, 0.2 + 0.9 * Math.max(g, away)] })); o3.blood = j3.blood; RIG.frontBody(c, j3, o3); }
      const top = PAINT.box(340, 566, 620, 200); PAINT.flat(top, '#8f8a84'); PAINT.light(top, '#cfdee5', PAINT.lin(340, 0, 960, 0, [0, 0.3], [0.5, 0.55], [1, 0.9]), 4, 0.8); PAINT.flat(PAINT.box(340, 600, 620, 200), '#6b4f3d');
      for (let i = 0; i < 4; i++) PAINT.figure(388 + i * 36, 588, 84);
      if (rig) { RIG.frontArm(c, j3, 'L', o3); RIG.frontArm(c, j3, 'R', o3); coldBreath(j3, o3); return; }
      PAINT.arm(x, hy, 62, -1, { ...me, to: [x - 60, 580], k: 0.8, a: -0.15 });
      const rest = [x + 56, 580], b = P && P.brushed ? P.bt : -1; let to = rest, k = 0.8, a = Math.PI - 0.3, lift = 0; // the same hand that lay on the bench crosses his chest and lifts Paul's away
      if (b >= 0) { const g = ease(clamp(b / BRUSH_REACH, 0, 1)) * (1 - ease(clamp((b - BRUSH_REACH - 0.35) / 0.9, 0, 1))), at = pageToJohn(paulHandAt(Math.min(b, BRUSH_REACH + 0.25))); to = [lerp(rest[0], at[0] + 24, g), lerp(rest[1], at[1] + 27, g)]; lift = g; k = lerp(0.8, 0.25, g); a = lerp(Math.PI - 0.3, Math.PI + 0.75, g); }
      PAINT.arm(x, hy, 62, 1, { ...me, to, k, a, lift });
    });
    lonely(c, tune.paintedLonely * lerp(tune.lonelyFace * (1 - near * 0.7), tune.lonelyBrush, gone));
    warmLight(c, 432, 420, 280, tune.paulWarmth * 0.4 * near * (P && P.brushed ? 1 - 0.6 * ease(clamp(P.bt / BRUSH_REACH, 0, 1)) : 1)); // what Paul's hand brings, and takes away with it
  },
  paulside(c) { // D1.2: Paul, in the frame that slides in on the left of John's. He has got up: his own bench, lamp and all, is behind him
    const back = paulBack();
    PAINT.on(c, 1, () => {
      const K = DAY3ART.kit; if (K.hasPicture('shop')) { // the place he has got up from, in the picture of the workshop: [left, top, side] of the square we see of it
        const [sx, sy, sd] = [574, 132, 339], z = FRAME_SQ.w / sd; c.save(); c.translate(FRAME_SQ.x, FRAME_SQ.y); c.scale(z, z); c.translate(-sx, -sy); K.yardPart(c, 'shop', sx - 6, sy - 6, sd + 12, sd + 12);
        [[683, 410], [694, 410], [799, 410]].forEach(([x, y], i) => PAINT.halo(x, y, i ? 0.6 : 0.4, 0.8 * flicker(state.t, 4 + i))); c.restore();
      } else { const all = PAINT.box(0, 0, W, H); PAINT.flat(all, '#a8916f'); PAINT.light(all, '#e0b880', PAINT.rad(440, 420, 20, 560, [0, 1], [0.5, 0.55], [1, 0]), 2.5); } // warm plaster
      PAINT.bust(paulX(), paulY(), PAUL_R, H + 30, { paul: true, look: lerp(1, 0.2, back), tilt: lerp(0.05, -0.02, back), flip: true, shut: (state.t % 3.7) < 0.13 ? 1 : 0 });
      PAINT.arm(paulX(), paulY(), PAUL_R, -1, { paul: true, wide: 0.92, side: -1, to: [paulX() - 78, 560], k: 0.55, a: 1.6 }); // the other arm hangs
    });
  },
});

// ---- The carving bench ---------------------------------------------------------------------
function paintToy(toy, g, t) {
  const y = SHELF_Y, s = toy.s;
  if (toy.kind === 'peacock') PAINT.peacock(toy.x, y, s, g);
  else if (toy.kind === 'soldiers') { PAINT.soldier(toy.x - 23, y, s * 0.88, { step: g * Math.sin(t * 6) }); PAINT.soldier(toy.x + 23, y, s * 0.88); }
  else if (toy.kind === 'horse') PAINT.horse(toy.x, y - 16 * s, s * 1.1, 1, g * Math.sin(t * 4));
  else PAINT.ship(toy.x, y, s, g * Math.sin(t * 2.4));
}
// A toy faded on its shelf. The filter runs once on a finished picture, and again only while a look wakes the toy.
const TOY_PIC = [];
function drawDimToy(c, toy, i, g, t) {
  const bx = toy.x - 140, by = SHELF_Y - 180, bw = 280, bh = 210, k = c.canvas.width / W; let p = TOY_PIC[i];
  if (!p || p.k !== k || p.g > 0.02 || g > 0.02) {
    if (!p || p.k !== k) { p = TOY_PIC[i] = { k, raw: document.createElement('canvas'), dim: document.createElement('canvas') }; for (const cv of [p.raw, p.dim]) { cv.width = Math.ceil(bw * k); cv.height = Math.ceil(bh * k); } }
    p.g = g; const r = p.raw.getContext('2d'), d = p.dim.getContext('2d');
    r.setTransform(1, 0, 0, 1, 0, 0); r.clearRect(0, 0, p.raw.width, p.raw.height); r.setTransform(k, 0, 0, k, -bx * k, -by * k); PAINT.on(r, 1, () => paintToy(toy, g, t));
    d.clearRect(0, 0, p.dim.width, p.dim.height); d.filter = `brightness(${lerp(0.8, 1.06, g)}) saturate(${lerp(0.4, 1.1, g)})`; d.drawImage(p.raw, 0, 0); d.filter = 'none';
  }
  c.drawImage(p.dim, bx, by, p.dim.width / k, p.dim.height / k);
}

// His bench is a short one, as in the wide view of the workshop: both its ends are in the picture, and the floor beyond them.
const BENCH = { l: 150, r: 1110, y: 452, fl: 105, fr: 1180, fy: 668 }; // the back edge (l to r at y) and the front edge (fl to fr at fy)
// The blocks he has not carved yet lie on the bench by his left hand, one on the other. A block's place: its middle, its turn, its size.
const SPARE = { x: 330, y: 584, s: 0.96 }, sparesLeft = () => state.day.n === 2 ? 0 : clamp(tune.figures + 1 - state.fig, 0, 3);
const spareAt = i => ({ x: SPARE.x + (i % 2 ? 14 : 0), y: SPARE.y - i * 2 * BHALF * SPARE.s, a: -Math.PI / 2, s: SPARE.s });
// The next block on its way (arrive 0..1): his hand goes to the pile, takes it by the end, and stands it up before him
function blockComing() {
  const s = state, q = spareAt(sparesLeft()), k = ease(clamp((s.arrive - 0.35) / 0.65, 0, 1)), z = lerp(q.s, 1, k), a = q.a * (1 - k), x = lerp(q.x, BX, k), y = lerp(q.y, BY - BH / 2, k) - Math.sin(k * Math.PI) * 34;
  const gx = lerp(-10, -60, k) * BK * z, gy = lerp(118, 85, k) * BK * z; return { x, y, a, s: z, k, hand: [x + gx * Math.cos(a) - gy * Math.sin(a), y + gx * Math.sin(a) + gy * Math.cos(a)] };
}
function paintSpare(q) { // a whole block, not cut yet, lying down
  const l = 2 * BHALF * q.s, w = BH * q.s, x = q.x - w / 2, y = q.y - l / 2;
  PAINT.flat(PAINT.box(x, y, w, l), '#b98a5e'); PAINT.flat(PAINT.box(x, y, w, l * 0.5), '#ecc794'); // the light falls on its upper side
  [0.2, 0.36, 0.66, 0.84].forEach((g, i) => PAINT.line([[x + 3, y + l * g], [x + w / 2, y + l * g + (i % 2 ? 3 : -3)], [x + w - 3, y + l * g + 1]], 1.6, 'rgba(140,92,54,.35)')); PAINT.flat(PAINT.box(x, y + l - 2, w, 2), 'rgba(80,50,34,.45)');
}

function paintBlock(c, lifted) { // the block under the knife: two flat planes of wood, thinner wherever it has been cut
  const s = state, L = [], R = [], X = BX, wood = '#b98a5e', lit = '#ecc794';
  for (let k = 0; k < N; k++) { const y = BY - (k / (N - 1)) * BH, r = disp(k); L.push([X - r, y]); R.push([X + r, y]); }
  const p = PAINT.poly([...L, ...R.reverse()]);
  if (!lifted) PAINT.flat(PAINT.ell(X + 26 * BK, BY + 2, 92 * BK, 10), 'rgba(60,40,34,.28)'); PAINT.flat(p, wood); PAINT.light(p, lit, PAINT.lin(X - BHALF, 0, X + BHALF, 0, [0, 0], [0.5, 0.49], [1, 1]), 6);
  PAINT.clipTo(p, () => {
    [-34, -14, 18, 38].forEach((g, i) => PAINT.line([[X + g * BK, BY], [X + g * BK + (i % 2 ? 5 : -4), BY - BH / 2], [X + g * BK + 1, BY - BH]], 1.6, 'rgba(140,92,54,.3)'));
    for (const m of s.marks) { const y = BY - (m.k / (N - 1)) * BH, r = disp(m.k); PAINT.line([[X + m.side * (r - 1), y], [X + m.side * (r - m.len), y + 2]], 2, `rgba(120,76,42,${0.6 * m.a})`); }
  });
  if (s.p < 0.95 && !lifted) { // the faint line of the one shape every block becomes
    c.save(); c.setLineDash([5, 7]); c.lineCap = 'round'; c.strokeStyle = `rgba(92,54,30,${0.6 * (1 - s.p)})`; c.lineWidth = 2; c.stroke(PAINT.smooth(profilePts(X, BY, BH, templR, BK, 30))); c.restore();
  }
  for (const g of s.gouge) { // where the knife slipped: a dark cut into the inside of the figure
    const y = BY - (g.k / (N - 1)) * BH, r = disp(g.k), d = Math.min(1, g.t / 0.15) * 26 * BK, x0 = X + g.side * (r + 2); PAINT.flat(PAINT.poly([[x0, y - 9 * BK], [x0 - g.side * d, y + 1], [x0, y + 7 * BK]]), '#5a3420');
  }
}

// The breath a cough leaves in the cold air, from behind his hand
function coldBreath(j, o) {
  const g = state.cough; if (!g) return; const m = RIG.frontAt(o, j.p.mouth), r = o.r, k = clamp((g.dur - g.t) / 0.3, 0, 1);
  for (let i = 0; i < 3; i++) { const v = (g.t * 2.1 + i / 3) % 1; PAINT.flat(PAINT.ell(m[0] - (0.85 + v * 1.3) * r, m[1] + (-0.15 + (i - 1) * 0.3 - v * 0.4) * r, r * (0.12 + v * 0.34), r * (0.09 + v * 0.24)), `rgba(238,245,248,${((1 - v) * 0.5 * k).toFixed(3)})`); }
}

function drawCarve(c) {
  const s = state, t = s.t, d2 = s.day.n === 2, pose = coughPose(), P = s.paul, C = PAINT.J, tr = trembleK();
  const worn = clamp((s.fig - 1 + s.p) / tune.figures, 0, 1), gone = P && P.brushed ? ease(P.bt / tune.withdrawTime) : 0;
  const cold = tune.paintedLonely * (d2 ? tune.lonelyBenchDay2 : lerp(lerp(tune.lonelyBenchA, tune.lonelyBenchB, worn), tune.lonelyBrush, gone));
  const toys = lit => TOYS.forEach((toy, i) => { const g = s.toyGlow[i]; if (lit && g < 0.02) return; if (g > 0.02) warmLight(c, toy.x, SHELF_Y - 55, 120, 0.3 * g); drawDimToy(c, toy, i, g, t); });
  const HY = 170 + Math.sin(t * 1.6) * 2, R = 66, me = { pose, tremble: tr };
  PAINT.on(c, 1, () => {
    DAY3ART.kit.yard(c, 'corner', '#bab6a9'); if (d2) drawDealWindow(c, t); const all = PAINT.box(-40, -40, W + 80, H + 80); if (!d2) { PAINT.light(all, '#d99a58', PAINT.rad(-20, 480, 20, 520, [0, 0.7], [0.5, 0.35], [1, 0]), 3); // the others' lamps reach only the left of it
      PAINT.station(118, 452, 0.86, [190, 110], { ...PAINT.PAUL, kind: 'ball', side: -1, work: 'peg', w: 0.98, h: 1 }, t, 3); } // Paul's bench, next to his
  });
  toys(false);
  // his left hand holds the block, carries the finished figure to the row, and waits there for the next block; his right has the knife
  const grip = [BX - 60 * BK, BY - 50 * BK], row = n => [ROW_X0 + n * ROW_DX + 6, ROW_Y - 8]; let to = grip;
  if (s.place) { const k = ease(s.place.t / tune.placeTime), q = lerp(1, ROW_S, k); to = [lerp(BX, ROW_X0 + s.row * ROW_DX, k) - 60 * BK * q + 24 * k, lerp(BY, ROW_Y + 6, k) - Math.sin(k * Math.PI) * 90 - 50 * BK * q]; }
  else if (s.arrive < 1) { const f = row(s.row - 1), b = d2 ? null : blockComing(), k = ease(d2 ? s.arrive : clamp(s.arrive / 0.35, 0, 1)), g = d2 ? grip : b.hand; to = [lerp(f[0], g[0], k), lerp(f[1], g[1], k)]; } // to the pile, then back with the block
  let kx = s.knife[0], ky = s.knife[1];
  if (s.reach) { const k = Math.sin(Math.min(1, s.reach.t / 1.2) * Math.PI); kx = lerp(kx, kx + (s.reach.tx - kx) * 0.28, k); ky = lerp(ky, ky + (s.reach.ty - ky) * 0.3, k); }
  kx += (Math.sin(t * 47) + Math.sin(t * 29) * 0.6) * tune.trembleAmp * tr; ky += (Math.cos(t * 41) + Math.sin(t * 23) * 0.5) * tune.trembleAmp * tr; // the hand that will not hold still
  const busy = !s.coughDry && (s.cough || (s.coughAfter != null && s.coughAfter < 1)), o3 = { x: BX, y: 170, r: R, bottom: 480, shut: blink() }, away = s.place ? Math.sin(Math.PI * ease(s.place.t / tune.placeTime)) : 0, reach3 = s.reach ? Math.sin(Math.min(1, s.reach.t / 1.2) * Math.PI) : 0;
  const j3 = tune.rig ? RIG.carving(d2 ? 'bench2' : 'bench', o3, [kx, ky], 84, s.side, s.carving, { at: to, z: 1.75, a: -0.05, k: s.place ? 0.75 : 0.45, pole: [-1, 0.15, -0.35], snap: !busy }, { shiver: tr, pose: reach3 ? { nod: 0.1 * (1 - reach3), gaze: [1.1, 0.2 - reach3], head: [0.08 * reach3, 0.04, 0.04 * reach3] } : away ? { gaze: [-1, 1], head: [-0.12 * away, 0.1, -0.05 * away], chest: [-0.12 * away, 0.05, -0.02 * away, 0.45] } : null }) : null;
  PAINT.on(c, 1, () => {
    if (j3) { o3.blood = j3.blood; RIG.frontBody(c, j3, o3); } else PAINT.bust(BX, HY, R, 480, { ...me, shut: blink() });
    // the bench top, coming towards us: cold where the window reaches it, warm only at Paul's end
    const { l, r, y: by, fl, fr, fy } = BENCH, top = PAINT.poly([[l, by], [r, by], [fr, fy], [fl, fy]]);
    PAINT.clipTo(PAINT.poly([[l, by], [r, by], [fr, fy], [fr, H + 40], [fl, H + 40], [fl, fy]]), () => DAY3ART.kit.yardPart(c, 'corner', 90, 440, 1110, 280)); // the bench of the picture again, in front of him
    PAINT.light(top, '#c9d2d6', PAINT.rad(BX + 60, 470, 60, 640, [0, 1], [0.5, 0.55], [1, 0]), 3, 0.5); if (!d2) PAINT.light(top, '#e0a765', PAINT.rad(60, 470, 20, 330, [0, 1], [0.5, 0.5], [1, 0]), 3, 0.7);
    PAINT.lamp(932, 508, 1.4, 0); // his own lamp, out
    for (let i = 0; i < s.row; i++) { const j = s.cough && tune.coughShake > 0 ? (hash(i, Math.floor(t * 20)) - 0.5) * 3 * (s.cough.heavy ? 1.6 : 1) : 0; PAINT.figure(ROW_X0 + i * ROW_DX + j, ROW_Y + 6, BH * ROW_S, '#d3cfc8', '#857f7e'); }
    PAINT.soldier(1004, 546, 0.9, { faded: true, key: true }); // the old tin soldier on his bench
    PAINT.flat(PAINT.poly([[904, 626], [986, 612], [988, 620], [906, 634]]), '#c3cdd2'); PAINT.flat(PAINT.poly([[984, 609], [1040, 599], [1043, 611], [987, 622]]), '#a8573f'); // a chisel, laid down
    const left = sparesLeft(); if (left) PAINT.flat(PAINT.ell(SPARE.x + 8, SPARE.y + BHALF * SPARE.s, 100, 9), 'rgba(60,40,34,.28)'); for (let i = 0; i < left; i++) paintSpare(spareAt(i)); // the wood still to carve
    if (s.place) { const k = ease(s.place.t / tune.placeTime), h = BH * lerp(1, ROW_S, k); PAINT.figure(lerp(BX, ROW_X0 + s.row * ROW_DX, k), lerp(BY, ROW_Y + 6, k) - Math.sin(k * Math.PI) * 90, h, PAINT.mix('#ecc794', '#d3cfc8', k), PAINT.mix('#b98a5e', '#857f7e', k)); }
    else if (!s.day.over) { const rk = j3 && s.arrive >= 1 ? j3.rock : 0; if (rk) { c.save(); c.translate(BX, BY); c.rotate(rk); c.translate(-BX, -BY); } if (s.arrive < 1 && !d2) { const b = blockComing(); if (b.k <= 0) paintSpare(spareAt(left)); else { c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.scale(b.s, b.s); c.translate(-BX, BH / 2 - BY); paintBlock(c, true); c.restore(); } } else paintBlock(c); if (rk) c.restore(); } // it gives a little under the knife
    for (const p of s.shav) { c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.globalAlpha = Math.min(1, p.life); c.strokeStyle = '#f0d3a6'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, p.r, 0, 4.2); c.stroke(); c.restore(); }
    if (!j3) PAINT.arm(BX, HY, R, -1, { ...me, to, k: 0.75, a: -0.15 });
    if (j3) { const h = RIG.frontAt(o3, j3.p.R.at); kx = h[0] - Math.cos(j3.th) * 84; ky = h[1] - Math.sin(j3.th) * 84; } // if his arm will not reach, the knife stays in his hand
    const dx = j3 ? Math.cos(j3.th) : 0.82, dy = j3 ? Math.sin(j3.th) : -0.57, at = q => [kx + dx * q, ky + dy * q], f = at(84), a = at(56), b = at(118), blade = () => { PAINT.flat(PAINT.poly([[kx, ky], [a[0] - dy * 9, a[1] + dx * 9], [a[0] + dy * 7, a[1] - dx * 7]]), '#aebcc4'); PAINT.flat(PAINT.poly([[kx, ky], a, [a[0] + dy * 7, a[1] - dx * 7]]), '#eef3f5'); PAINT.flat(PAINT.limb([[...a, 8], [...b, 9]]), '#7a4a30'); };
    if (j3) { RIG.frontArm(c, j3, 'L', o3); RIG.frontArm(c, j3, 'R', o3, blade); coldBreath(j3, o3); }
    else PAINT.arm(BX, HY, R, 1, { ...me, to: [f[0] + 2, f[1] + 2], k: 1, a: Math.PI - 0.62, tool: blade });
  });
  lonely(c, cold); // colour leaves the bench with every identical figure
  toys(true); // a toy he looks at still has its colour
  if (d2) layer(c, g => { // the two men outside keep a little of their own colour, so they are laid on again last, but they are behind him: his shape is taken out of it
    drawDealWindow(g, t, true); g.save(); g.globalCompositeOperation = 'destination-out';
    PAINT.on(g, 1, () => { if (j3) { RIG.frontBody(g, j3, o3); RIG.frontArm(g, j3, 'L', o3); RIG.frontArm(g, j3, 'R', o3); } else { PAINT.bust(BX, HY, R, 480, { ...me, shut: blink() }); PAINT.arm(BX, HY, R, -1, { ...me, to, k: 0.75, a: -0.15 }); }
      if (s.place) { const k = ease(s.place.t / tune.placeTime); PAINT.figure(lerp(BX, ROW_X0 + s.row * ROW_DX, k), lerp(BY, ROW_Y + 6, k) - Math.sin(k * Math.PI) * 90, BH * lerp(1, ROW_S, k), '#d3cfc8', '#857f7e'); } }); g.restore();
  }, 0.31);
}

// D1.2: John alone in a square frame; he coughs, it is pushed aside to the right, Paul's frame slides in on its left, and Paul's arm
// reaches across the join. After the brush-off Paul's frame leaves and John's drifts back, alone.
function drawPaulPanels(c) {
  const s = state, P = s.paul, pt = paulT(), [hx, hy] = paulHand(), sl = ease(clamp((P.t - tune.paulSlideAt) / tune.paulSlideTime, 0, 1));
  const out = P.brushed ? ease(clamp((P.bt - tune.withdrawTime) / tune.afterBrush, 0, 1)) : 0, k = sl * (1 - out);
  const jr = { x: lerp(FRAME_SQ.x, 648, k), y: 90, w: 540, h: 540 }, pr = { x: lerp(-570, 92, k), y: 90, w: 540, h: 540 };
  c.fillStyle = PAGE; c.fillRect(0, 0, W, H);
  P.k = k; const reaching = pt > 0 && out <= 0, gone = P.brushed ? ease(clamp((P.bt - BRUSH_REACH) / tune.withdrawTime, 0, 1)) : 0;
  if (k > 0) drawFramed(c, 'paulside', P.t, pr);
  drawFramed(c, 'johnside', P.t, jr);
  if (k <= 0) return;
  if (reaching) warmLight(c, hx + 20, hy + 20, 230, tune.paulWarmth * 0.3 * (1 - gone) * (P.brushed ? 1 - 0.7 * ease(clamp(P.bt / BRUSH_REACH, 0, 1)) : 1)); // the warmth comes with his hand, and lies under it
  const dx = pr.x + 270 - W / 2, to = reaching ? [hx - dx, hy] : [PAUL_FROM[0] + 278, PAUL_FROM[1]], up = clamp((hx - PAUL_FROM[0]) / (PAUL_SPOT[0] - PAUL_FROM[0]), 0, 1) * (reaching ? 1 : 0);
  c.save(); c.translate(dx, 0); PAINT.on(c, 1, () => PAINT.arm(paulX(), paulY(), PAUL_R, 1, { paul: true, wide: 0.92, side: -1, to, k: lerp(0.55, 0.3, up), a: lerp(1.6, 0.2, up), f: up > 0.5 ? 1 : -1 })); c.restore(); // the one arm of his that leaves its frame
  if (!reaching) return;
  if (!P.brushed && pt > 1.3) invite(c, hx, hy, 70);
}
