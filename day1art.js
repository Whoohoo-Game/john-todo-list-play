// PROTOTYPE - NOT FOR PRODUCTION
// Day 1 from the workshop door to his bed (D1.3 to D1.10), painted: clean flat shapes, smooth light, no grain, no outlines.
// What happens in these scenes is in day1.js; the people are in people.js; the brushes in paint.js.
'use strict';
const DAY1ART = (() => {
  const { flat, light, smooth, poly, ell, box, line, limb, mix, clipTo } = PAINT, R = PAINT.rad, L = PAINT.lin;
  const SNOW = '#e6eef2', SNOWSH = '#b4c4d2', DK = '#2b2530', IRON = '#36404c', TRIM = '#4a3a3c';
  const paint = fn => (c, ...a) => PAINT.on(c, 1, () => fn(c, ...a));
  const cool = (c, k, o) => lonely(c, k * tune.paintedLonely, o); // the painted pictures already carry his cold in their own colours
  // ---- Things that recur ------------------------------------------------------------------------
  const slab = (x, y, w, h, col, k = 0.012) => { const p = poly([[x + w * k, y], [x + w - w * k, y], [x + w, y + h], [x, y + h]]); flat(p, col); return p; }; // a box a little out of true
  const side = (p, x0, x1, col, m = 0.8) => light(p, col, L(x0, 0, x1, 0, [0, 0], [0.5, 0.45], [1, 1]), 3, m); // light falling across, from x0 (none) to x1
  const planks = (c, x0, x1, y0, y1, gap, col) => { c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); for (let x = x0 + gap / 2; x < x1; x += gap) { c.moveTo(x + hash(x, 1) * 5 - 2, y0); c.lineTo(x + hash(x, 2) * 5 - 2, y1); } c.stroke(); };
  const courses = (c, x0, x1, y0, y1, h, col) => { c.fillStyle = col; for (let y = y0 + h, i = 0; y < y1 - h; y += h, i++) for (let x = x0 + 12 + (i % 2) * 34; x < x1 - 40; x += 68) if (hash(x, y) > 0.6) c.fillRect(x, y, 26 + hash(y, x) * 14, h * 0.42); }; // a few stones or bricks picked out, not all of them
  function sash(x, y, w, h, lit, frame = TRIM, nx = 2, ny = 3, sill = SNOW) { // a small-paned window; lit 0..1
    slab(x - 6, y - 6, w + 12, h + 12, frame, 0); const p = box(x, y, w, h); flat(p, lit > 0 ? mix('#5d7387', '#ffc068', lit) : '#5d7387');
    if (lit > 0.05) light(p, '#ffe6ae', R(x + w / 2, y + h * 0.62, 2, Math.max(w, h) * 0.75, [0, 1], [0.5, 0.5], [1, 0]), 4, lit); else clipTo(p, () => flat(poly([[x, y + h * 0.7], [x + w * 0.7, y], [x + w, y], [x + w, y + h * 0.1], [x + w * 0.2, y + h], [x, y + h]]), '#7990a2'));
    for (let i = 1; i < nx; i++) line([[x + w * i / nx, y], [x + w * i / nx, y + h]], Math.max(2, w * 0.045), frame); for (let i = 1; i < ny; i++) line([[x, y + h * i / ny], [x + w, y + h * i / ny]], Math.max(2, w * 0.045), frame);
    if (sill) flat(poly([[x - 10, y + h + 4], [x + w + 10, y + h + 4], [x + w + 13, y + h + 13], [x - 13, y + h + 13]]), sill);
  }
  const door = (x, y, w, h, col) => { slab(x - 7, y - 7, w + 14, h + 7, mix(col, '#1c1820', 0.35), 0); const p = slab(x, y, w, h, col, 0); light(p, mix(col, '#a9c6d5', 0.3), L(x, 0, x + w, 0, [0, 0], [0.5, 0.4], [1, 1]), 3, 0.6); [[0.1, 0.4], [0.56, 0.38]].forEach(([a, b]) => flat(box(x + w * 0.16, y + h * a, w * 0.68, h * b), mix(col, '#1c1820', 0.22))); flat(ell(x + w * 0.87, y + h * 0.54, w * 0.045, w * 0.045), '#d0a85a'); };
  function skyline(c, y, tone, smokeT) { // the mill town far off: roofs, two chimneys and their smoke
    [[70, 250, 26], [850, 290, 30], [1190, 230, 24]].forEach(([x, h, w], i) => { flat(poly([[x, y], [x + w * 0.15, y - h], [x + w * 0.85, y - h], [x + w, y]]), tone); if (smokeT != null) for (let k = 0; k < 4; k++) { const v = (smokeT * 0.05 + k / 4 + i * 0.13) % 1; flat(ell(x + w / 2 + v * 130, y - h - 8 - v * 62, 14 + v * 44, 9 + v * 22), `rgba(214,224,232,${(0.42 * (1 - v) * Math.min(1, v * 8)).toFixed(3)})`); } });
    for (let i = 0; i < 9; i++) { const x = i * 160 - 60, h = 62 + hash(i, 61) * 60, d = mix(tone, '#46586a', hash(i, 62) * 0.25); flat(poly([[x, y + 40], [x, y - h * 0.5], [x + 80, y - h], [x + 164, y - h * 0.5], [x + 164, y + 40]]), d); flat(poly([[x - 5, y - h * 0.5], [x + 80, y - h - 5], [x + 170, y - h * 0.5], [x + 160, y - h * 0.5 + 9], [x + 80, y - h + 11], [x + 6, y - h * 0.5 + 9]]), mix(SNOW, tone, 0.3)); }
  }
  const roofSnow = (x0, x1, y, h = 14) => { const n = 7, p = [[x0, y - h, 1], [x1, y - h, 1], [x1 + 2, y + 2]]; for (let i = n; i >= 0; i--) p.push([lerp(x0, x1, (i + 0.5) / (n + 1)), y + 2 + hash(i, x0) * h * 0.7]); p.push([x0 - 2, y + 2]); flat(smooth(p), SNOW); };
  function drifts(c, y, y1, seed = 0) { for (let i = 0; i < 9; i++) flat(ell(i * 160 + hash(i, seed) * 90, lerp(y + 18, y1, hash(i, seed + 1)), 70 + hash(i, seed + 2) * 80, 6 + hash(i, seed + 3) * 7), 'rgba(160,178,198,.32)'); }
  const wall = (c, x0, x1, y1, a, lit, stripe = 64) => { const p = box(x0, -20, x1 - x0, y1 + 20); flat(p, a); light(p, mix(a, '#1f2a3c', 0.4), L(0, -20, 0, y1, [0, 1], [0.6, 0.45], [1, 0]), 2.5); if (lit) light(p, lit, L(0, y1 * 0.3, 0, y1, [0, 0], [1, 0.8]), 3, 0.6); if (stripe) { c.fillStyle = 'rgba(255,240,220,.045)'; for (let x = x0; x < x1; x += stripe) c.fillRect(x, -20, stripe / 2, y1 + 20); } };
  const floor = (c, y, col, x0 = -20, x1 = W + 20) => { const p = box(x0, y, x1 - x0, H + 40 - y); flat(p, col); light(p, mix(col, '#ffd9a0', 0.22), L(0, y, 0, H, [0, 0.9], [0.5, 0.4], [1, 0]), 3); slab(x0, y - 16, x1 - x0, 16, mix(col, '#1f1a24', 0.35), 0); c.strokeStyle = mix(col, '#1f1a24', 0.35); c.lineWidth = 2; c.beginPath(); for (let i = -9; i <= 9; i++) { const m = (x0 + x1) / 2; c.moveTo(m + i * 74, y); c.lineTo(m + i * 140, H + 40); } c.stroke(); };
  function curtains(x, y, w, h, col = '#7a5d68') { slab(x - 34, y - 26, w + 68, 11, '#4a342e', 0); [[-26, 0.42, 1], [w + 26, 0.42, -1]].forEach(([dx, k, d]) => { const a = x + dx, p = smooth([[a, y - 16, 1], [a + d * w * k, y - 16, 1], [a + d * w * (k - 0.03), y + h * 0.5], [a + d * w * (k - 0.13), y + h + 24, 1], [a - d * 4, y + h + 24, 1]]); flat(p, col); light(p, mix(col, '#d9b0a8', 0.45), L(a, 0, a + d * w * k, 0, [0, 0], [0.5, 0.3], [1, 1]), 4, 0.7); [0.12, 0.25].forEach(q => line([[a + d * w * q, y - 12], [a + d * w * q * 0.8, y + h + 20]], 2.4, mix(col, '#2a1a26', 0.3))); }); }
  function nightPane(c, x, y, w, h) { slab(x - 9, y - 9, w + 18, h + 18, '#574048', 0); const p = box(x, y, w, h); flat(p, '#52698a'); light(p, '#8fa9c0', L(0, y, 0, y + h, [0, 0], [1, 0.9]), 3); clipTo(p, () => { flat(poly([[x, y + h], [x, y + h * 0.78], [x + w * 0.3, y + h * 0.62], [x + w * 0.6, y + h * 0.8], [x + w, y + h * 0.68], [x + w, y + h]]), '#46597a'); for (let i = 0; i < 14; i++) flat(ell(x + hash(i, 41) * w, y + (hash(i, 42) * h + state.t * 14) % h, 2, 2.4), SNOW); }); line([[x + w / 2, y], [x + w / 2, y + h]], 6, '#574048'); line([[x, y + h * 0.45], [x + w, y + h * 0.45]], 5, '#574048'); flat(poly([[x - 16, y + h + 7], [x + w + 16, y + h + 7], [x + w + 20, y + h + 18], [x - 20, y + h + 18]]), '#8c6b68'); }
  const tulip = (x, y, s, col = '#f0c24a') => { line([[x, y], [x, y + 14 * s]], 2 * s, '#7f9a66'); flat(smooth([[x - 7 * s, y - 14 * s, 1], [x - 3 * s, y - 9 * s], [x, y - 17 * s, 1], [x + 3 * s, y - 9 * s], [x + 7 * s, y - 14 * s, 1], [x + 7 * s, y - 2 * s], [x, y + 3 * s], [x - 7 * s, y - 2 * s]]), col); };
  const tex = { fold: 'rgba(120,130,150,.35)' };

  // ---- D1.3 Outside the workshop --------------------------------------------------------------------
  const leave = paint(function (c, t) {
    const S = sub('leave'), GY = 610, dropK = ease(S.sign), d2 = isDay2(), lamp = d2 ? 1 - near01(t, tune.lampOutAt, tune.lampOutAt + 1.2) : 1;
    const wEnd = 0.3 + tune.leaveWalk, walk = S.m === 'look' ? near01(S.mt, 0.3, wEnd) : 1, close = S.m === 'look' ? near01(S.mt - wEnd, 0.4, tune.leaveLook) : 1;
    const doorOpen = S.m === 'look' ? Math.min(near01(S.mt, 0, 0.35), 1 - near01(S.mt, 0.3 + tune.leaveWalk * 0.45, 0.3 + tune.leaveWalk * 0.45 + 0.8)) : 0;
    const { yard, toyBoard } = DAY3ART.kit, drop = S.m === 'drop' ? ease(S.fall || 0) : 0, z = lerp(lerp(1, tune.leaveZoom, ease(Math.max(walk * 0.6, close))), 2.1, drop); c.save(); camApply(c, lerp(lerp(640, 742, ease(close)), 790, drop), Math.min(H - H / 2 / z, 600), z, W);
    yard(c, 'dusk', '#5d7490'); if (lamp < 1) { c.save(); c.globalAlpha *= 1 - lamp; yard(c, 'out', '#5d7490'); c.restore(); } toyBoard(c); // the street of assets/scenes: the old trades boarded up on both sides, the toy workshop between them, lamps still lit
    cool(c, tune.lonelyLeave * 0.6); warmLight(c, 716, 440, 230, 0.2 * lamp * flicker(state.t, 3)); // the window is the one warm thing left in the street, and it is behind him
    if (doorOpen > 0) { flat(box(452, 390, 84, 171), '#ffc068'); warmLight(c, 494, 520, 150, 0.35 * doorOpen); flat(poly([[452, 390], [452 + 84 * (1 - doorOpen), 390 + 10 * doorOpen], [452 + 84 * (1 - doorOpen), 561 - 7 * doorOpen], [452, 561]]), '#4a3a34'); }
    if (!d2) { // the smith's sign, coming down between two ladders
      c.save(); c.translate(1076, 348); c.scale(0.75, 0.75); c.translate(-1085, -304);
      const man = (x, sgn, seed) => { // a man on a ladder, in his own lantern light
        warmLight(c, x, 420, 170, 0.16); if (!seed) { line([[x - 18, GY + 8], [x - 3, 246]], 6, '#4f392c'); line([[x + 24, GY + 8], [x + 31, 246]], 6, '#4f392c'); for (let y = 276; y < GY; y += 32) line([[x - 13 + (GY - y) * 0.03, y], [x + 27, y]], 4.4, '#6b4c37'); }
        const a = Math.sin(state.t * 7 + seed); person(c, { id: 'ladder' + seed, who: JOHN_ART.as(seed ? 'smithArt' : 'mateArt'), x, y: seed ? 461 : 470, h: 186, f: sgn, ph: 0, face: false, hat: 'cap', reach: [seed ? 1181 : 1008, 318 + a * 1.5 + dropK * 46], col: { coat: '#8f5a40', legs: '#43363a', skin: '#d6a282', hair: '#4a3028', hat: '#5d4030' } });
      };
      const sx = 1093, sy = 304 + dropK * 190; line([[1034, 238], [sx - 74, sy - 14]], 2.4, '#4a4650'); line([[1152, 238], [sx + 74, sy - 14 + dropK * 26]], 2.4, '#4a4650');
      c.save(); c.translate(sx, sy); c.rotate(0.03 + dropK * 0.12 + Math.sin(state.t * 1.3) * 0.015); slab(-92, -26, 184, 52, '#5d5246', 0); slab(-85, -19, 170, 38, '#a3967c', 0); flat(poly([[-30, -9], [22, -11], [36, -3], [12, 3], [9, 9], [16, 13], [-16, 13], [-10, 9], [-11, 2]]), '#4f4a4c'); c.restore(); // an anvil, painted long ago
      man(968, 1, 0); man(1240, -1, 2); c.restore(); // the second one is on the ladder in the picture
    } else [[-134, '#b5583c', 'cap', 'stoutArt'], [-82, '#7d7f45', '', 'ladArt'], [-30, '#8f4a5c', 'bowler', 'greyArt']].forEach(([lag, coat, hat, who], i) => { // the others go home together, the other way; they are out of the door before him
      const x = 500 - t * 62 + lag; if (x < -80 || x > 506) return; if (i === 0) warmLight(c, x - 14, 520, 160, 0.3); person(c, { id: 'home' + i, who: JOHN_ART.as(who), v: -62, x, y: 590, h: 156, f: -1, ph: t * 5.2 + i, moving: 1, face: false, hat, t, col: { coat, legs: '#4a382c', skin: '#e8b48c', hair: '#4a3024', hat: '#5d4030' } });
    });
    { const f = flicker(state.t, 6); warmLight(c, 933, 312, 120, 0.34 * f); light(ell(900, 640, 190, 36), '#ffd08a', R(900, 640, 8, 190, [0, 0.9], [0.5, 0.4], [1, 0]), 2, 0.3 * f); } // the street lamp he stops under
    // John comes out of the door and walks to where he stops, his back to all of it. He and what he smokes are drawn at (640, 664), 262 high, and set into the street from there
    const a = 0.12, we = walk < a ? walk * walk / (2 * a * (1 - a)) : walk > 1 - a ? 1 - (1 - walk) ** 2 / (2 * a * (1 - a)) : (walk - a / 2) / (1 - a), jx = 640, jy = 664, h = 262, moving = walk > 0 && walk < 1, js = lerp(152, 182, we) / h, hip = [jx + 34, jy - 132], mouth = [SMOKE_AT[0] + 6, SMOKE_AT[1] + 10];
    const px = jx + lerp(496 - 790, 0, we) / js; // where he is on the way: he himself moves, so that his feet take the steps
    c.save(); c.translate(790, lerp(566, 680, we)); c.scale(js, js); c.translate(-jx, -jy); flat(ell(px, jy, 46, 6), 'rgba(50,66,92,.28)');
    const up = S.m === 'match' ? near01(S.mt, 0, 0.6) * 0.75 : S.m === 'light' ? lerp(0.75, 1, near01(S.mt, 0.2, 0.7)) : S.m === 'smoke' ? 0.52 + 0.48 * Math.max(S.pull, 1 - near01(S.mt, 0.2, 0.9) * (S.puffs || S.pull ? 1 : 0)) : 0, at = [lerp(hip[0], mouth[0], up), lerp(hip[1], mouth[1], up)];
    person(c, { id: 'leave', x: px, y: jy, h, f: 1, ph: walk * tune.leaveWalk * 5.2, moving, col: johnCol(tune.johnGrey), face: true, moustache: true, stoop: tune.johnStoop, reach: up > 0 ? at : null });
    const butt = (x, y, len, e) => { line([[x, y], [x + len, y + 2]], 4, '#f4eee0'); flat(ell(x + len, y + 2, 3.4, 3.4), e > 0 ? mix('#c8502a', '#ffb060', e) : '#8a7f78'); };
    if (S.m === 'drop') { // the butt drops from his fingers and lands, still glowing, by his boot
      const f = S.fall || 0, x = lerp(jx + 40, jx + 34, f), y = lerp(jy - 124, jy - 4, f * f) - Math.sin(Math.min(1, (S.mt - 0.9) / 0.3) * Math.PI) * (f >= 1 ? 6 : 0); c.save(); c.translate(x, y); c.rotate(f * 5); butt(-7, 0, 13, 0.4); c.restore(); warmLight(c, x, y, 30, 0.4, '255,140,60');
    } else if (S.ember > 0 && S.m !== 'done') { const [x, y] = [at[0] + (tune.rig && JOHN_ART.who() ? -5 : 5), at[1] - 5], e = 0.5 + S.pull * 0.5; butt(x, y, 24 * S.cig, S.pull); warmLight(c, x + 22 * S.cig, y, 60 * e, 0.5 * e, '255,140,60'); }
    for (const p of S.smoke) flat(ell(p.x, p.y, p.r, p.r * 0.8), `rgba(228,234,240,${(0.34 * p.life).toFixed(3)})`);
    if (S.m === 'smoke' && S.pull === 0) invite(c, SMOKE_AT[0] + 10, SMOKE_AT[1], 70, '255,170,100');
    c.restore(); c.restore(); snowfall(c, 60, 30, 0.85); softVignette(c, 0.12);
  });
  const matchbox = paint(function (c, t) {
    const S = sub('leave'), lit = S.m === 'light', k = S.strike, x = lerp(560, 712, k), y = lerp(392, 352, k), all = box(0, 0, W, H);
    flat(all, '#5b7087'); light(all, '#7f96a8', R(640, 300, 20, 330, [0, 1], [1, 0]), 3); if (lit) light(all, '#ffc068', R(x, y - 30, 10, 320, [0, 1], [0.4, 0.55], [1, 0]), 3);
    hand(c, 772, 424, 1.15, Math.PI * 0.93, HAND, SLEEVE, { art: 'john_hold', cuff: CUFF, curl: 0.4, flip: true });
    c.save(); c.translate(650, 396); c.rotate(-0.2); flat(poly([[-94, -6], [92, -8], [90, 60], [-92, 62]]), '#a5633f'); flat(poly([[-94, -6], [92, -8], [91, 10], [-93, 12]]), '#5a4038'); flat(poly([[-58, 20], [58, 19], [57, 50], [-57, 51]]), '#ecd7a8'); PAINT.peg(0, 49, 0.55, '#e4604a', '#9c3327', 1); c.restore();
    line([[x - 74, y + 44], [x, y - 4]], 6.4, '#e0c491'); flat(ell(x + 1, y - 5, 7.5, 7), '#b5402c'); hand(c, x - (HAND_ART.ready() ? 142 : 96), y + (HAND_ART.ready() ? 82 : 60), 1.05, -0.45, HAND, SLEEVE, { art: 'john_pinch', cuff: CUFF, curl: 0.8 });
    if (lit) { const f = flicker(state.t) * Math.min(1, t * 4); flat(smooth([[x + 1, y - 74 * f, 1], [x - 15 * f, y - 26 * f], [x, y + 2], [x + 16 * f, y - 26 * f]]), '#ffb04a'); flat(smooth([[x + 1, y - 46 * f, 1], [x - 8 * f, y - 18 * f], [x, y], [x + 9 * f, y - 18 * f]]), '#fff3cf'); } else invite(c, x, y, 90);
  });

  // ---- D1.4 The walk: only the stones, and what goes over them -----------------------------------------
  const STONE = new Map();
  function cobbles(c, scroll, tint, snow) {
    flat(box(-20, -260, W + 340, H + 320), mix(tint, '#2f3b4c', 0.42)); const rh = 58, first = Math.floor((-260 - scroll) / rh), lt = mix(tint, '#dbe6ee', 0.32);
    for (let r = first; r < first + 20; r++) { const y = r * rh + scroll, off = (((r % 2) + 2) % 2) * 46;
      for (let i = -1; i < 17; i++) {
        const key = r * 40 + i; let q = STONE.get(key); if (!q) { const j = n => (hash(key * 0.37, n) - 0.5) * 9, w = 41 + j(1) * 0.5; q = { a: smooth([[-w, -20 + j(2)], [-14, -27 + j(3) * 0.4], [w - 6, -23 + j(4)], [w + 1, 4 + j(5)], [w - 12, 25 + j(6) * 0.3], [-20, 25 + j(7) * 0.3], [-w, 12 + j(8)]]), b: smooth([[-w + 6, -16 + j(2)], [-10, -23 + j(3) * 0.4], [w - 12, -19 + j(4)], [w - 18, -5 + j(5)], [-6, 1 + j(6)], [-w + 9, 5 + j(8)]]), g: hash(i, r * 3.1), s: hash(i * 5.3, r) }; if (STONE.size > 4000) STONE.clear(); STONE.set(key, q); }
        c.save(); c.translate(i * 92 + off + 42, y + 29); flat(q.a, mix(tint, q.g > 0.5 ? '#8d9aa8' : '#4c5a6c', Math.abs(q.g - 0.5) * 0.5)); flat(q.b, q.s < snow ? SNOW : mix(tint, lt, 0.35 + q.g * 0.5)); c.restore();
      } }
  }
  const walk = paint(function (c, t) {
    const S = sub('walk'), k = ease(clamp(S.way / tune.walkTime, 0, 1)), sh = S.shift, sn = S.snow;
    c.save(); c.translate(-sh * 150, S.lift); // the view drifts a little left to make room for her
    cobbles(c, S.d, mix(mix('#7c8a99', '#6f8096', k), '#73849c', sh), lerp(0.3, 0.6, sh));
    if (sn > 0) { flat(box(-20, -300, W + 340, H + 340), `rgba(226,235,242,${(0.97 * sn).toFixed(3)})`); for (let i = 0; i < 14; i++) flat(ell(((i * 211) % 1300) + 40, ((i * 97 + S.d) % 760 + 760) % 760 - 20, 96, 11), `rgba(166,184,204,${(0.42 * sn).toFixed(3)})`); } // the cobbles go under snow
    cool(c, tune.lonelyWalk);
    // the world he does not look at: lit doorways, other people's legs, just above the frame
    flat(box(-20, -320, W + 340, 282), '#6d625f'); flat(box(-20, -44, W + 340, 16), SNOW);
    [[190, 1], [560, 0], [980, 1]].forEach(([x, w]) => { flat(box(x - 8, -230, 136, 192), '#4a3a3c'); flat(box(x, -222, 120, 184), w ? '#ffc068' : '#56606c'); if (w) light(poly([[x, -30], [x + 120, -30], [x + 210, 170], [x - 90, 170]]), '#ffd08a', L(0, -30, 0, 170, [0, 0.9], [0.5, 0.4], [1, 0]), 2.5, 0.6); });
    for (let i = 0; i < 4; i++) { const v = i % 2 ? 70 : -56, x = ((i * 370 + state.t * v) % 1600 + 1600) % 1600 - 160, sw = Math.sin(state.t * 5 + i) * 18, q = ['#8f4a5c', '#b0703c', '#5f7d78', '#b5583c'][i], d = v > 0 ? 1 : -1; [[0, 1, 0.35], [26, -1, 0]].forEach(([a, m, z]) => { const u = mix(q, '#1c1820', z + 0.1), bx = x + a + sw * m; flat(limb([[x + a, -240, 17], [bx, -34, 9]]), u); flat(smooth([[bx - d * 9, -42, 1], [bx + d * 6, -42], [bx + d * 28, -30], [bx + d * 28, -24, 1], [bx - d * 9, -24, 1]]), '#33262a'); }); }
    if (S.m === 'grind') { // the butt where it fell, ground into the stones a little more with every drag
      const a = 1 - S.grind; line([[634, 384], [662, 378]], 9, mix('#f4eee0', '#7f7a78', S.grind)); flat(ell(665, 377, 5, 5), mix('#4a4444', '#ff7a34', a)); if (a > 0 && S.mt > 0.5) invite(c, 665, 377, 80 * a + 10, '255,130,60');
      for (let i = 0; i < 8; i++) if (S.grind > i / 8) flat(ell(625 + hash(i, 9) * 60, 372 + hash(i, 8) * 26, 3.4, 2.2), '#4a4648');
    }
    c.restore();
    // his boots; while the memory comes they shrink into a small boy's, and her boots and hem come up beside them
    const g = S.m === 'grind', off = g ? Math.sin(S.gx) * 26 * (S.grind < 1 ? 1 : 0) : 0, bs = lerp(1.1, 0.56, sh), bx = lerp(642, 820, sh), sway = lerp(92, 50, sh), by = lerp(470, 540, sh), b = i => by + Math.sin(S.ph + i * Math.PI) * sway;
    const bcol = mix('#4a3a38', '#6b4a3c', sh), tcol = mix('#3d4b58', '#7487a0', sh);
    if (g) { boot(c, 590, 520, 1.1, bcol, tcol); c.save(); c.translate(694 + off, lerp(560, 452, near01(S.mt, 0, 0.5))); c.rotate(Math.sin(S.gx) * 0.22); boot(c, 0, 0, 1.1, bcol, tcol); c.restore(); }
    else { boot(c, bx - 52 * bs / 1.1, b(0), bs, bcol, tcol); boot(c, bx + 52 * bs / 1.1, b(1), bs, bcol, tcol); }
    if (sh > 0) { // hers, rising from the bottom of the frame
      const rise = (1 - sh) * 420, sw = Math.sin(S.ph * 0.5) * 50 * sh; boot(c, 496, 484 + sw + rise, 0.92, '#3a3440', '#3d4458'); boot(c, 576, 484 - sw + rise, 0.92, '#3a3440', '#3d4458');
      const p = smooth([[396, 820 + rise, 1], [424, 560 + sw * 0.16 + rise], [490, 516 + sw * 0.1 + rise], [580, 520 - sw * 0.1 + rise], [650, 562 - sw * 0.16 + rise], [682, 820 + rise, 1]]); flat(p, '#4f5870'); light(p, '#8296b0', L(400, 0, 680, 0, [0, 0], [0.55, 0.35], [1, 1]), 3, 0.7); [470, 540, 610].forEach((x, i) => line([[x, 560 + rise], [x + (i - 1) * 22, 800 + rise]], 3, 'rgba(52,58,78,.4)'));
    }
    if (S.m === 'walk' && !S.way) invite(c, 642, 440, 190); if (S.m === 'mother' && S.snowT < 0.2 && !held()) invite(c, 640, 440, 190);
    warmLight(c, 640, -60 + S.lift, 420, 0.3 * (1 - sh)); // what he would see if he looked up
    snowfall(c, lerp(50, 110, sh), lerp(60, 70, sh), lerp(0.75, 0.9, sh)); softVignette(c, 0.2);
  });

  // ---- D1.5 The yard and the two hands ------------------------------------------------------------------
  const tree = (x, y, k, col, leaf) => { flat(limb([[x, y, 13 * k], [x - 3 * k, y - 120 * k, 8 * k], [x + 6 * k, y - 290 * k, 2 * k]]), col); [[-1, 0.42, 1], [1, 0.52, 1.1], [-1, 0.7, 0.75], [1, 0.78, 0.6]].forEach(([d, h, q]) => { const b = y - 290 * k * h; flat(limb([[x, b, 5.5 * k], [x + d * 44 * k * q, b - 44 * k * q, 3.4 * k], [x + d * 70 * k * q, b - 92 * k * q, 1.2 * k]]), col); }); if (leaf) [[0, -286, 1], [-52, -220, 0.8], [54, -240, 0.85], [-30, -300, 0.7], [36, -310, 0.6]].forEach(([a, b, q], i) => flat(ell(x + a * k, y + b * k, 52 * k * q, 42 * k * q), i % 2 ? leaf : mix(leaf, '#fff0c0', 0.22))); };
  function gate(x0, x1, y, h, col, bar) { [x0, x1].forEach((x, i) => { const p = slab(x - h * 0.09, y - h, h * 0.18, h, col, 0.03); side(p, x - h * 0.09, x + h * 0.09, mix(col, '#dbe6ee', 0.35)); flat(poly([[x - h * 0.13, y - h], [x + h * 0.13, y - h], [x, y - h * 1.13]]), SNOW); const d = i ? 1 : -1; for (let q = 1; q < 6; q++) line([[x + d * q * h * 0.035, y - h * 0.86 + q * 2], [x + d * q * h * 0.035, y]], h * 0.013, bar); line([[x, y - h * 0.78], [x + d * h * 0.19, y - h * 0.74]], h * 0.017, bar); line([[x, y - h * 0.16], [x + d * h * 0.19, y - h * 0.14]], h * 0.017, bar); }); }
  const yard = paint(function (c, t) {
    const S = sub('yard'), GY = 640, f = S.far;
    c.save(); camApply(c, 640, lerp(500, 360, f), lerp(1.75, 1, f), W);
    DAY3ART.kit.yard(c, 'kidyard', '#c9d3dc'); // assets/scenes/orphanage-yard.webp
    if (S.m === 'go' || S.m === 'alone') for (let i = 0; i < S.way * 14 - 0.5; i++) flat(ell(lerp(556, 206, i / 14), lerp(658, 574, i / 14) + (i % 2) * 8, 8, 3.4), '#a9bccc'); // her prints, all one way
    const giving = S.m === 'bread' ? near01(S.mt, 0.4, 1.4) : 0, given = (S.m === 'bread' && S.mt > 1.9) || S.m === 'go' || S.m === 'alone' || S.m === 'wait', walking = S.m === 'go';
    const loaf = (x, y, s) => { const p = ell(x, y, 13 * s, 8 * s); flat(p, '#a8683a'); light(p, '#e8b06a', L(0, y - 8 * s, 0, y + 8 * s, [0, 1], [0.5, 0.45], [1, 0]), 6); [-4, 2].forEach(q => line([[x + q * s, y - 4 * s], [x + (q + 3) * s, y + 2 * s]], 1.6 * s, '#8a5230')); };
    const mx = lerp(560, 206, S.way), my = lerp(GY + 16, 572, S.way) - S.gone * 8, mh = lerp(270, 196, S.way) - S.gone * 46;
    let gift = [lerp(610, 634, giving), GY - 110]; const art = KID_ART.ready(), near = S.m === 'wait' ? 1 : giving, BX = art ? 672 : 680;
    if (S.m !== 'alone') { c.save(); c.globalAlpha = 1 - ease(clamp(S.gone, 0, 1));
      if (!art) person(c, { id: 'mother', who: 'mother', x: mx, y: my, h: mh, f: walking ? -1 : 1, ph: S.ph, moving: walking, skirt: true, hat: 'hood', face: false, bend: giving * 0.2 * (S.m === 'bread' ? 1 - near01(S.mt, 2.8, 3.8) : 0), t: 0, reach: giving > 0 && !given ? [lerp(600, 624, giving), GY - 106] : null, col: MOTHER_COL });
      else if (walking) KID_ART.back(c, mx, my, mh, S.ph);
      else { const back = S.m === 'bread' ? near01(S.mt, 2.8, 3.8) : 0, h = KID_ART.draw(c, 'mother', { id: 'mother', x: mx + near * 46, y: my, h: mh, f: 1, moving: S.m === 'bread' && S.mt > 0.4 && S.mt < 1.3, ph: S.mt * 7, bend: near * 0.42 * (1 - back * 0.6), crouch: near * 100 * (1 - back), nod: near * 0.4, near: near > 0 && !given ? [lerp(588, 637, near), lerp(GY - 80, GY - 68, near)] : null }); gift = [h[0] + 9, h[1] + 4]; }
      c.restore(); }
    if (!given && giving > 0.3) loaf(...gift, 1);
    child(c, { id: 'boy', art: true, x: BX, y: GY + 18, h: 118, f: -1, col: BOY_COL, red: true, ...(art && !given && giving > 0.5 ? { near: [652, GY - 58], far: [654, GY - 56] } : null), reach: given ? 0.35 : art ? 0 : S.m === 'bread' ? giving * 0.8 : 0.2, nod: S.m === 'alone' ? near01(S.mt, 1.5, 3) : 0, hold: given ? (x, y) => loaf(x, y, 0.9) : null });
    cool(c, S.m === 'go' || S.m === 'alone' ? lerp(tune.lonelyYardA, tune.lonelyYardB, Math.max(S.way * 0.7, S.gone, S.m === 'alone' ? 1 : 0)) : tune.lonelyYardA); // the colour goes out of the gate with her
    flat(smooth([[920, 455], [916.5, 448], [920, 437], [923.5, 448]]), '#ffd27c'); warmLight(c, 920, 446, 110, 0.4); // the lamp at the door is lit, and it is not for him
    c.restore(); snowfall(c, 120, 46, 0.9); softVignette(c, 0.1);
  });
  const hands = paint(function (c, t) { // her gloved hand, his small one
    const S = sub('hands'), p = ease(S.slip), tr = held() ? Math.sin(state.t * 34) * 1.6 : 0, all = box(0, 0, W, H);
    flat(all, '#a9bac9'); light(all, '#dbe5ec', L(0, 0, 0, H, [0, 0], [0.5, 0.5], [1, 1]), 3); flat(smooth([[-40, 560, 1], [260, 520], [620, 560], [980, 516], [1320, 556, 1], [1320, 760, 1], [-40, 760, 1]]), '#e6eef2');
    const hx = 600 - p * 190, hy = 330 - p * 150, cx = 704 + p * 18, cy = 398 + p * 34;
    hand(c, cx + tr, cy + tr, 0.92, -2.5 - p * 0.15, '#eab9a0', BOY_COL.coat, { art: ['boy_hold', 'boy_flat', (p - 0.55) / 0.3], cuff: '#a9b9cc', curl: p > 0.85 ? 0.1 : 0.45, flip: true }); // his: small, red with cold
    hand(c, hx, hy, 1.75, 0.72 - p * 0.1, '#5d6880', MOTHER_COL.coat, { art: ['mother_hold', 'mother_flat', p / 0.7], cuff: '#7f8ca6', curl: 0.75 - p * 0.6 }); // hers
    if (p < 0.8 && !HAND_ART.ready()) hand(c, cx - 26 + tr, cy - 34 + tr, 0.6, -2.2, '#eab9a0', null, { curl: 0.55 }); // his fingers over her glove
    warmLight(c, 670, 380, 360, 0.1 * (1 - p), '255,170,110'); cool(c, p * tune.lonelyYardB); // warm only while they touch
    if (t > 1.2 && S.slip < 0.35 && !held()) invite(c, 680, 390, 130); snowfall(c, 70, 50, 0.9); softVignette(c, 0.12);
  });

  // ---- D1.6 The orphanage window ------------------------------------------------------------------------
  const windowScene = paint(function (c, t) {
    const S = sub('window'), q = S.round, P = PANE, spring = q === 1, late = q === 2, wz = tune.windowZoom, gy = P.y + P.h * 0.62, F = '#4b4650';
    c.save(); c.translate(640, 360); c.scale(wz, wz); c.translate(-640, -330); // close on the window
    const { yard, yardPart } = DAY3ART.kit, pic = spring ? 'paneSpring' : late ? 'paneAutumn' : 'paneWinter'; yard(c, pic, '#4b5661'); // assets/scenes/orphanage-window-*.webp
    const pane = box(P.x, P.y, P.w, P.h);
    clipTo(pane, () => {
      if (spring && S.m !== 'fogged') { // another child goes home
        const k = clamp(S.mt / (tune.seeTime * 1.7), 0, 1), x = lerp(690, 640, k), y = lerp(P.y + P.h - 6, gy + 18, k), s = lerp(1, 0.4, k), mv = { moving: 1, face: false, f: -1 };
        person(c, { ...mv, id: 'pa', x: x - 46 * s, y, h: 190 * s, ph: state.t * 6, hat: 'bowler', col: { coat: '#a07a44', legs: '#5a463c', skin: '#f3bd92', hair: '#5a3a26', hat: '#5d452e' } });
        child(c, { id: 'taken', x: x + 2 * s, y, h: 104 * s, f: -1, moving: true, ph: state.t * 8, col: { coat: '#d9683f', legs: '#5a463c', skin: '#f3c3a0', hair: '#6b4630' } });
        person(c, { ...mv, id: 'ma', x: x + 46 * s, y, h: 180 * s, ph: state.t * 6 + 2, skirt: true, col: { coat: '#b0587a', legs: '#5a463c', skin: '#f3bd92', hair: '#7a4a30' } });
      }
      if (!spring) cool(c, tune.lonelyWindow * 0.5); else warmLight(c, 640, gy, 330, 0.08, '255,214,130'); // the one season with colour in it is another child's
      if (late || q === 0) snowfall(c, 46, 26, late ? 0.5 : 0.9);
      if (!FOGC) { FOGC = document.createElement('canvas'); FOGC.width = FOG_W; FOGC.height = FOG_H; } // the fog, melted where he wiped
      const fg = FOGC.getContext('2d'), im = fg.createImageData(FOG_W, FOG_H); for (let i = 0; i < S.fog.length; i++) { im.data[i * 4] = 206; im.data[i * 4 + 1] = 218; im.data[i * 4 + 2] = 230; im.data[i * 4 + 3] = S.fog[i] * 242; }
      fg.putImageData(im, 0, 0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'medium'; c.drawImage(FOGC, P.x, P.y, P.w, P.h);
    });
    [[344, 104, 10, 364], [928, 104, 8, 364], [344, 104, 592, 11], [344, 456, 592, 12], [635, 106, 11, 356], [346, 212.5, 588, 11.5]].forEach(b => yardPart(c, pic, ...b)); // the frame and its bars again, in front of the fog and of whoever walks outside
    if (S.m === 'fogged' && S.cleared < 0.06) invite(c, 640, 290, 150, '70,76,84');
    // the boy, from behind, his head just over the sill so he can see out; a little taller each time
    const bow = S.m === 'bow' ? near01(S.mt, 0.4, 1.8) : 0, by = tune.boyY - q * 14 + bow * 20, cool1 = R(640, by - 40, 10, 120, [0, 1], [0.5, 0.5], [1, 0]);
    if (KID_ART.ready()) KID_ART.nape(c, 640, by - 24 + bow * 14, 0.46); else {
    const body = smooth([[552, 790, 1], [560, by + 104], [588, by + 60], [640, by + 42], [692, by + 60], [720, by + 104], [728, 790, 1]]); flat(body, '#5f7494'); light(body, '#8aa2be', L(0, by + 40, 0, by + 150, [0, 1], [0.5, 0.4], [1, 0]), 3); line([[640, by + 66], [640, 790]], 3, '#4d6080');
    [-1, 1].forEach(d => { flat(limb([[640 + d * 64, by + 84, 19], [640 + d * 82, by + 140, 17], [640 + d * 74, by + 220, 14]]), '#566a8a'); flat(ell(640 + d * 53, by + 12, 9, 14), '#d9a48c'); });
    flat(limb([[640, by + 34, 19], [640, by + 66, 23]]), '#c98f78'); const hd = smooth([[590, by + 18], [583, by - 22], [604, by - 56], [640, by - 67], [678, by - 57], [697, by - 22], [690, by + 18], [684, by + 44, 1], [672, by + 36], [662, by + 54, 1], [650, by + 42], [638, by + 56, 1], [626, by + 42], [612, by + 52, 1], [604, by + 36], [594, by + 42, 1]]); flat(hd, '#6b4a36'); light(hd, '#8f6546', cool1, 4, 0.8); // untidy at the neck
    [[[604, by - 34], [630, by - 50], [664, by - 46]], [[600, by - 8], [618, by - 26], [640, by - 32]], [[684, by - 12], [676, by - 30], [662, by - 38]]].forEach(a => line(a, 3, 'rgba(168,120,80,.7)')); line([[634, by - 58], [646, by - 71]], 5, '#6b4a36'); // the crown, one hair standing up
    }
    cool(c, tune.lonelyWindow, { pocket: [640, by + 60, 210, 210] }); c.restore(); softVignette(c, 0.2);
  });

  // ---- D1.7 The tavern ------------------------------------------------------------------------------------
  // A tumbler, (x, y) where the fingers go round it. tip: how far it is turned up towards his mouth (its foot then comes towards us); level 0..1
  function tumbler(c, x, y, tip, turn, level) {
    const C = Math.cos(tip), Q = Math.sin(tip), top = -46 * C, foot = 22 * C, wt = 23, wf = 18 + 3 * Q, at = v => [lerp(wf, wt, v), lerp(foot, top, v)], full = level * 0.72; c.save(); c.translate(x, y); c.rotate(turn);
    const wall = (v0, v1, m) => { const [a, y0] = at(v0), [b, y1] = at(v1); return poly([[-a + m, y0], [a - m, y0], [b - m, y1], [-b + m, y1]]); }, ry = Math.max(0, 4.5 * (1 - Q * 1.6)), fy = 16 * Q;
    flat(ell(0, top, wt, ry + 0.5), 'rgba(214,226,232,.5)'); flat(wall(0, 1, 0), 'rgba(226,236,242,.55)'); if (fy > 1) flat(ell(0, foot, wf, fy), 'rgba(226,236,242,.55)');
    if (full > 0.02) { const run = near01(tip, 0.3, 1), lo = lerp(0.06, 0.94 - full, run), hi = lerp(0.06 + full, 0.98, run); flat(wall(lo, hi, 2.5), '#b8702c'); flat(ell(0, at(hi)[1], at(hi)[0] - 2.5, Math.max(1, ry * 0.8)), '#d08a3e'); if (fy > 1 && run < 1) flat(ell(0, at(lo)[1], at(lo)[0] - 2.5, fy * 0.7), '#a5622a'); }
    flat(poly([[-17, foot - 4], [-13, foot - 4], [-16, top + 4], [-20, top + 4]]), 'rgba(255,255,255,.6)'); if (fy > 1) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.stroke(ell(0, foot, wf - 1, fy)); } c.restore();
  }
  // The handkerchief in his fist, its corners hanging and trailing after the hand. lag: how far they are behind it, in face-halves
  function handkerchief(x, y, lag) {
    const dx = -clamp(lag[0], -1, 1) * 26, dy = -clamp(lag[1], -1, 1) * 26, p = smooth([[x - 36, y - 16], [x - 16, y - 33, 1], [x + 6, y - 28], [x + 30, y - 37, 1], [x + 38, y - 6], [x + 45 + dx * 0.5, y + 24 + dy * 0.5, 1], [x + 26 + dx * 0.6, y + 30 + dy * 0.6], [x + 14 + dx, y + 50 + dy, 1], [x - 4 + dx * 0.7, y + 40 + dy * 0.7], [x - 30 + dx * 1.1, y + 58 + dy * 1.1, 1], [x - 34 + dx * 0.6, y + 26 + dy * 0.5], [x - 48 + dx * 0.4, y + 12 + dy * 0.3, 1]]);
    flat(p, '#c9ccd2'); light(p, '#f7f6f2', L(x - 40, y + 34, x + 40, y - 30, [0, 0], [0.5, 0.46], [1, 1]), 5); line([[x + 6, y + 6], [x + 11 + dx * 0.4, y + 24], [x + 13 + dx * 0.9, y + 42 + dy]], 1.8, tex.fold); line([[x - 10, y + 8], [x - 18 + dx * 0.4, y + 26], [x - 27 + dx, y + 48 + dy]], 1.8, tex.fold);
  }
  // On the skeleton (rig.js): his two arms over the table, and the glass in his hand or standing where he put it
  function drinkOnRig(c, S, J3, me3, hanky) {
    const P = J3.p, k = clamp((S.mt / tune.drinkTime - 0.45) / 0.24, 0, 1), level = clamp(1 - (S.drinks + (S.m === 'sip' ? k : 0)) / (tune.drinks + 1), 0, 1), held = !['reach', 'choke'].includes(S.m), hand = RIG.frontAt(me3, P.R.at), stand = [712, 638], g = held ? [hand[0] - 27, hand[1] + 8.2] : stand;
    const low = a => clamp((RIG.frontAt(me3, a.at)[1] - 540) / 70, 0, 1), shade = (a, w) => { const [x, y] = RIG.frontAt(me3, a.at), q = low(a); if (q > 0) flat(ell(x, y + 24, w * (1.3 - 0.3 * q), 8), `rgba(40,24,20,${(0.3 * q).toFixed(3)})`); };
    if (S.m !== 'after') warmLight(c, g[0], g[1] - 8, 110, 0.14, '255,160,70'); // the drink is the only warm thing within his reach
    if (!RIG.under(S)) shade(P.L, 34); shade(P.R, 34); if (!held || g[1] > 600) flat(ell(g[0], g[1] + 23, 26, 6), 'rgba(40,24,20,.3)');
    if (!held) tumbler(c, ...stand, 0, 0, level); if (!RIG.under(S)) RIG.frontArm(c, J3, 'L', me3, hanky);
    RIG.frontArm(c, J3, 'R', me3, held ? () => tumbler(c, ...g, P.tip, (P.R.a - 3.2) * -0.35, level) : null);
  }
  const tavern = paint(function (c, t) {
    const S = sub('tavern'), up = S.m === 'lift' ? ease(clamp(S.mt / tune.liftTime, 0, 1)) : 1, jy = 268 + Math.sin(state.t * 1.4) * 2 + S.sip * -6;
    c.save(); c.translate(0, -(1 - up) * 330); // he looks at the table, then the view comes up by itself
    layer(c, g => PAINT.on(g, 1, () => {
      DAY3ART.kit.yard(g, 'tavern', '#8c8c8c'); [[190, 155], [440, 136], [840, 136], [1150, 128]].forEach(([x, y], i) => PAINT.glow(x, y, 170 * flicker(state.t, i), 0.45)); // the room, and its lamps
      for (let i = 0; i < 11; i++) { // everyone else: warm, loud, together
        const x = 60 + i * 116, d0 = i < 5 ? 1 : -1, b = Math.abs(Math.sin(state.t * (2.4 + (i % 3) * 0.5) + i * 1.7)) * (7 + S.drinks * 4), y = 500 - b + (i % 2) * 22, woman = i % 3 === 1; if (Math.abs(x - 640) < 120) continue;
        const f = (i % 2 ? 1 : -1) * d0, coat = ['#b5583c', '#8f4a5c', '#c08a3a', '#5f7d78', '#7d7f45'][i % 5], drink = i % 2 === 0, m = [x + f * 58, y - 132 - b * 1.6];
        person(g, { id: 'inn' + i, x, y: y + 60, h: 300, f, ph: i, skirt: woman, hat: woman ? '' : ['cap', 'bowler', ''][i % 3], face: false, t: state.t, stoop: Math.sin(state.t * 2 + i) * 0.07, reach: drink ? m : null, col: { coat, legs: '#5a3b30', skin: '#f3bd92', hair: '#5a3020', hat: mix(coat, '#3a2620', 0.5) } });
        if (drink) { slab(m[0] + f * 8 - 13, m[1] - 20, 26, 32, '#e6a545', 0); flat(smooth([[m[0] + f * 8 - 15, m[1] - 18], [m[0] + f * 8 - 8, m[1] - 31], [m[0] + f * 8 + 8, m[1] - 31], [m[0] + f * 8 + 15, m[1] - 18]]), '#fff6e0'); }
      }
    }), tune.dofBlur * 0.7);
    c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(96,96,102,${tune.tavernCrowdDark})`; c.fillRect(-20, -40, W + 40, 660); c.restore(); // the crowd a darker grey than John himself
    // the handkerchief comes out first and up to his mouth; then the cough: his whole body is thrown about by it, and folds forward
    const reach = S.m === 'reach', choke = S.m === 'choke', cg = state.cough && choke ? state.cough : null, cu = cg ? cg.t / cg.dur : 0, pain = cg ? Math.min(clamp(cu / 0.08, 0, 1), clamp((1 - cu) / 0.12, 0, 1)) : 0, A = tune.tavernShake;
    const down = reach ? near01(S.mt, 0, 0.45 * tune.clothOutTime) : 0, upk = reach ? near01(S.mt, 0.5 * tune.clothOutTime, 0.95 * tune.clothOutTime) : choke ? 1 - near01(S.mt, 0.25 + tune.heavyCoughTime - 0.3, 0.5 + tune.heavyCoughTime) : 0;
    const hack = cg ? Math.max(0, Math.sin(cg.t * 11)) * pain : 0, bx = cg ? Math.sin(cg.t * 29) * A * 0.6 * pain : 0, by = hack * A * 1.6 + pain * (10 + 8 * Math.sin(cg ? cg.t * 2.3 : 0)), rot = cg ? Math.sin(cg.t * 11 + 0.6) * 0.03 * pain : 0;
    const thrown = fn => { c.save(); c.translate(640 + bx, 640 + by); c.rotate(rot); c.scale(1 + hack * 0.03, 1 + hack * 0.03); c.translate(-640, -640); fn(); c.restore(); }, r = 60;
    const drop = reach ? down * (1 - near01(S.mt, 0.5 * tune.clothOutTime, 0.7 * tune.clothOutTime)) : 0, rest = [562, 636 + drop * 100], me = { inset: 0.16, pose: { cup: upk, ct: 0, after: -1, fall: false }, quiet: true };
    const left = () => PAINT.arm(640, jy, r, -1, { ...me, to: rest, k: 0.75, a: -0.1, tool: upk > 0.02 || (reach && down > 0.95) ? (x, y) => { const p = smooth([[x - 42, y - 30], [x - 6, y - 44], [x + 40, y - 34], [x + 50, y + 8], [x + 20, y + 46], [x - 30, y + 48], [x - 50, y + 10]]); flat(p, '#c9ccd2'); light(p, '#f7f6f2', L(x - 40, y + 30, x + 40, y - 30, [0, 0], [0.5, 0.46], [1, 1]), 5); } : null });
    const rig = tune.rig, me3 = { x: 640, y: 268, r, bottom: 760, shut: blink() }, J3 = rig && (S.j && S.j.p ? S.j : RIG.tavern(S, 0)), hanky = rig && RIG.clothOut(S) ? (x, y) => handkerchief(x, y, J3.p.cloth) : null;
    if (rig) { RIG.frontBody(c, J3, me3); if (RIG.under(S)) RIG.frontArm(c, J3, 'L', me3, hanky); }
    else thrown(() => { PAINT.bust(640, jy, r, 690, { ...me, pose: { cup: Math.max(pain, upk * 0.29), ct: 0, after: -1 }, shut: S.sip > 0.3 || blink() ? 1 : 0 }); if (drop > 0.02) left(); }); // his hand goes down to his pocket, under the table's edge
    const tb = box(-40, 530, W + 80, 600), top = '#8a5c3e'; flat(tb, top); light(tb, '#b98450', R(700, 600, 20, 520, [0, 1], [0.5, 0.5], [1, 0]), 3); flat(box(-40, 526, W + 80, 9), '#5f3f2e'); c.strokeStyle = 'rgba(70,42,28,.4)'; c.lineWidth = 2.4; c.beginPath(); for (let i = -7; i <= 7; i++) { c.moveTo(640 + i * 110, 536); c.lineTo(640 + i * 230, 1100); } c.stroke();
    const bottle = (x, y, q, col) => { c.save(); c.translate(x, y); c.rotate(q); const p = smooth([[-17, 2, 1], [-18, -58], [-8, -76], [-7, -118, 1], [7, -118, 1], [8, -76], [18, -58], [17, 2, 1]]); flat(p, col); light(p, mix(col, '#e6f0f0', 0.5), L(-17, 0, 17, 0, [0, 0], [0.5, 0.42], [1, 1]), 6, 0.7); flat(poly([[-16, -48], [16, -48], [16, -20], [-16, -20]]), '#e2d3a8'); flat(box(-8, -122, 16, 9), '#6b4a36'); c.restore(); };
    bottle(300, 590, 0, '#55705a'); bottle(364, 572, 0, '#7a5a3c'); bottle(430, 640, -1.42, '#55705a'); bottle(900, 586, 0, '#4c6a72'); bottle(966, 606, 0, '#55705a'); bottle(1010, 666, 1.5, '#7a5a3c');
    if (!isDay2() && S.drinks > tune.drinks - 1 && ['glass', 'sip', 'after'].includes(S.m)) { flat(poly([[440, 600], [508, 594], [514, 626], [444, 632]]), '#f3f1ec'); line([[443, 616], [511, 610]], 2, '#c3c6cc'); } // the handkerchief, folded, clean side up
    const gx = lerp(712, 648, S.sip), gy = lerp(638, jy + 74, S.sip);
    if (rig) { drinkOnRig(c, S, J3, me3, hanky); } else {
    if (S.m !== 'after') warmLight(c, gx, gy - 8, 110, 0.14, '255,160,70'); // the drink is the only warm thing within his reach
    thrown(() => { if (drop <= 0.02) left(); PAINT.arm(640, jy, r, 1, { ...me, to: [gx + 27, gy - 8], k: 0.8, a: Math.PI + 0.12, tool: () => { flat(poly([[gx - 23, gy - 52], [gx + 23, gy - 52], [gx + 18, gy + 14], [gx - 18, gy + 14]]), 'rgba(226,236,242,.6)'); flat(poly([[gx - 20, gy - 26 + S.sip * 8], [gx + 20, gy - 26 + S.sip * 8], [gx + 16, gy + 9], [gx - 16, gy + 9]]), '#b8702c'); flat(poly([[gx - 17, gy - 47], [gx - 12, gy - 47], [gx - 10, gy + 6], [gx - 14, gy + 6]]), 'rgba(255,255,255,.6)'); } }); });
    }
    if (S.m === 'glass') invite(c, gx, gy - 20, 90, '96,90,78');
    c.restore(); c.save(); c.globalCompositeOperation = 'saturation'; c.fillStyle = `rgba(128,128,128,${tune.tavernGrey})`; c.fillRect(0, 0, W, H); c.restore();
    softVignette(c, 0.2); if (S.dim) { c.fillStyle = `rgba(24,28,40,${S.dim * 0.85})`; c.fillRect(0, 0, W, H); }
  });
  const cloth = paint(function (c, t) { // the handkerchief: her tulip in the corner, his blood beside it
    const S = sub('tavern'), k = ease(S.fold), all = box(0, 0, W, H); flat(all, '#7d5a44'); light(all, '#a07a58', R(640, 330, 20, 380, [0, 1], [1, 0]), 3); planks(c, 300, 980, 0, H, 92, 'rgba(66,42,30,.35)');
    hand(c, 452, 480, 1.15, -0.5, HAND, SLEEVE, { art: 'john_hold', cuff: CUFF, curl: 0.2 }); hand(c, 828, 480, 1.15, Math.PI + 0.5, HAND, SLEEVE, { art: 'john_hold', cuff: CUFF, curl: 0.2, flip: true });
    const p = smooth([[476, 188, 1], [560, 194], [720, 180], [806, 184, 1], [800, 300], [816, 502, 1], [700, 494], [560, 512], [468, 506, 1], [480, 340]]); flat(p, '#dfe3e6'); light(p, '#fbfaf6', L(470, 500, 800, 190, [0, 0], [0.5, 0.48], [1, 1]), 5); line([[640, 190], [640, 500]], 2, tex.fold); line([[480, 346], [806, 342]], 2, tex.fold); hand(c, 452, 480, 1.15, -0.5, HAND, SLEEVE, { art: 'john_hold', thumb: true }); hand(c, 828, 480, 1.15, Math.PI + 0.5, HAND, SLEEVE, { art: 'john_hold', thumb: true, flip: true });
    cool(c, tune.lonelyTavern); tulip(764, 446, 2); // all grey but her yellow and his red
    const s = near01(t, 0.2, 1.4); flat(smooth([[-46, -4], [-30, -34], [8, -40], [42, -22], [46, 16], [14, 38], [-28, 32]].map(([a, b]) => [628 + a * s, 332 + b * s])), '#b0302c'); flat(smooth([[-24, 0], [-6, -22], [22, -12], [24, 14], [-4, 22]].map(([a, b]) => [636 + a * s, 336 + b * s])), '#8a2226'); flat(ell(690, 366, 12 * s, 9 * s), '#b0302c'); flat(ell(712, 340, 5 * s, 4 * s), '#b0302c');
    if (k > 0) { const y1 = lerp(186, 504, k), f = Math.sin(k * Math.PI) * 26, q = poly([[476 - f * 0.3, 186 + k * 150], [806 + f * 0.3, 180 + k * 150], [812 + f, y1 + 2], [470 - f, y1 + 6]]); flat(q, '#eceff0'); light(q, '#ffffff', L(0, 186 + k * 150, 0, y1, [0, 0], [1, 1]), 4); line([[470 - f, y1 + 6], [812 + f, y1 + 2]], 2.4, tex.fold); } // folded over, from the top down
    else if (t > 1.4) invite(c, 640, 210, 130);
  });

  // ---- D1.8 The street to his house --------------------------------------------------------------------------
  const PANES = [[62, 222, 57, 81], [195, 222, 58, 81], [1031, 222, 57, 81], [1164, 222, 58, 81], [11, 362, 93, 97], [334, 362, 93, 97], [980, 362, 93, 97]]; // the neighbours' lit windows in the picture (cut-terrace.py): upstairs, then downstairs
  const house = paint(function (c, t) { // the picture of assets/scenes/garden-night.webp: his house is the only dark one
    const S = sub('house'), k = S.way, { yard, yardPart } = DAY3ART.kit;
    c.save(); camApply(c, lerp(620, 635, ease(k)), 362, 1.015 + 0.035 * ease(k), W); yard(c, 'night', '#34557a');
    cool(c, tune.lonelyHouse * 0.7); // his house gives no light; theirs do
    PANES.forEach(([x, y, w, h], i) => { yardPart(c, 'night', x, y, w, h); warmLight(c, x + w / 2, y + h / 2, 120, 0.26); if (i > 3) { const g = q => 641.5 + (q - 641.5) * 1.23; light(poly([[x - 6, 509], [x + w + 6, 509], [g(x + w + 8), 570], [g(x - 8), 570]]), '#ffd08a', L(0, 509, 0, 572, [0, 0.9], [1, 0.15]), 3, 0.34); } }); // their light on the snow of their own yards, behind the front wall
    [[633, 531], [661, 514], [718, 531], [746, 514], [775, 531]].forEach(([x, y], i) => sprout(c, x, y, 9 + (i % 3) * 2, 0)); // the bed he keeps, in winter: a few shoots
    // John: along the street from far off, then up to his gate. His prints are the only ones.
    const along = clamp(k / 0.88, 0, 1), upk = ease(clamp((k - 0.88) / 0.12, 0, 1)), X0 = 46, jx = lerp(X0, 556, along), jy = lerp(678, 654, upk), walking = held() && k < 1 && t > 0.6;
    for (let x = X0, i = 0; x < jx - 9; x += 20, i++) flat(ell(x, 679 + (i % 2) * 6, 6, 2.3), '#6f83a0');
    person(c, { id: 'home', x: jx, y: jy, h: lerp(148, 144, upk), f: 1, ph: k * tune.houseWalk * 3.3, moving: walking, col: johnCol(tune.johnGrey), face: true, moustache: true, stoop: tune.johnStoop + 0.14 });
    if (k === 0 && !held() && t > 0.6) invite(c, jx, jy - 56, 110);
    c.restore(); snowfall(c, 70, 26, 0.8); softVignette(c, 0.2);
  });

  // ---- D1.8 Inside, by one small light -----------------------------------------------------------------------
  // The dark of his house, a deep blue and never black, and how little a flame lights of it. sweep: dark only ahead of him
  function lampDark(c, src, R0, dk, lone, sweep) {
    const N = a => `rgba(26,36,60,${a})`; cool(c, lone * 0.7, src ? { hole: [src[0], src[1], R0 * 0.8] } : {});
    if (src) warmLight(c, src[0], src[1], R0 * 0.75, 0.2, '255,176,90');
    if (src && sweep) { const a = clamp((src[0] + R0 * 0.35) / W, 0, 0.98), b = clamp((src[0] + R0 * 1.25) / W, a + 0.01, 1), g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, N(0.42)); g.addColorStop(a, N(0.2)); g.addColorStop(b, N(dk)); g.addColorStop(1, N(dk)); c.fillStyle = g; c.fillRect(0, 0, W, H); return; }
    c.fillStyle = src ? rad(c, src[0], src[1], R0 * 0.18, R0, [[0, N(0)], [0.55, N(dk * 0.4)], [1, N(dk)]]) : N(dk); c.fillRect(0, 0, W, H);
  }
  const drawLiving = paint(function (c, S) { // the painted room: the photograph on the table, her chair by the window, the cold hearth, the lamp on the small table by the stairs door
    const here = ['dark', 'walk', 'lampOn', 'exit'].includes(S.m), taken = !here || S.m === 'exit' || (S.m === 'lampOn' && S.mt > 1.5), fl = flicker(state.t), M = LIVING, z = M.h / 300;
    DAY3ART.kit.yard(c, 'parlour', '#5b6470');
    const [lx, ly] = M.lamp; if (!taken) PAINT.lamp(lx, ly, M.lampS, S.lamp > 0 ? S.lamp * fl : 0);
    let src = null, what = '';
    if (here) {
      what = S.m === 'dark' ? '' : taken ? 'lamp' : 'match'; src = johnCarry(c, Math.min(S.x, 1440), M.y, M.h, 1, S.ph, held() && (S.m === 'walk' || S.m === 'exit'), what);
      if (S.m === 'dark') { const k = S.strike; c.save(); c.translate(S.x + 66 * z, M.y - 196 * z); c.scale(z, z); flat(poly([[-4, -4], [32, -6], [32, 16], [-4, 18]]), '#a5633f'); line([[k * 30, -k * 22], [26 + k * 30, -22 - k * 22]], 4, '#e0c491'); flat(ell(28 + k * 30, -24 - k * 22, 4.4, 4.4), '#b5402c'); c.restore(); }
    }
    const R0 = (what === 'lamp' ? 420 : lerp(80, 300, ease(S.lit))) * (0.96 + 0.05 * fl); if (!taken && S.lamp > 0) warmLight(c, lx, ly - 50, 260, 0.4 * S.lamp);
    lampDark(c, src, what === 'lamp' ? 680 : R0, here ? (S.m === 'dark' ? 0.8 : what === 'lamp' ? 0.46 : 0.74) : 0.5, tune.lonelyRoom, what === 'match' && S.m !== 'dark');
    if (S.m === 'dark') invite(c, S.x + 78 * z, M.y - 208 * z, 120); if (S.m === 'walk' && S.x <= M.from && !held()) invite(c, S.x + 60, M.y - 200, 190); if (S.m === 'exit' && S.mt < 9.4 && !held() && S.x < M.stop + 24) invite(c, S.x + 60, M.y - 200, 190);
  });
  const drawStairs = paint(function (c, S) { // side on. He feels his way up by the lamp.
    const T = STAIR, here = S.m === 'climb' || (S.m === 'join1' && S.join > 0.6) || (S.m === 'join2' && S.up < 0.5), top = T.y0 - T.n * T.h, xe = T.x0 + T.n * T.w;
    wall(c, 280, 1000, 660, '#7d6e7a', '#9a8688'); flat(box(280, 640, 720, 120), '#6d5042'); slab(690, 236, 160, 206, '#8f6b4c', 0.02); const m = box(704, 250, 132, 178); flat(m, '#7f95a8'); light(m, '#a9bccb', L(704, 428, 836, 250, [0, 0], [0.5, 0.48], [1, 1]), 6); // a mirror nobody looks into
    const pts = [[T.x0, T.y0]]; for (let i = 1; i <= T.n; i++) pts.push([T.x0 + (i - 1) * T.w, T.y0 - i * T.h], [T.x0 + i * T.w, T.y0 - i * T.h]); pts.push([xe + 60, top], [xe + 60, T.y0 + 80], [T.x0, T.y0 + 80]); const p = poly(pts); flat(p, '#7a5642'); light(p, '#5f4238', L(T.x0, 0, xe, T.y0 - 100, [0, 0], [1, 1]), 3);
    for (let i = 1; i <= T.n; i++) { const x = T.x0 + (i - 1) * T.w, y = T.y0 - i * T.h; flat(poly([[x - 5, y - 4], [x + T.w + 4, y - 4], [x + T.w + 2, y + 6], [x - 5, y + 6]]), '#b98a62'); flat(poly([[x + T.w * 0.44, y - 4], [x + T.w * 0.58, y - 4], [x + T.w * 0.4, y - 150], [x + T.w * 0.28, y - 150]]), '#5f4238'); }
    line([[T.x0 - 30, T.y0 - 128], [xe + 30, top - 170]], 12, '#5a3d34'); line([[T.x0 - 30, T.y0 - 131], [xe + 30, top - 173]], 4, '#946a4c'); slab(T.x0 - 44, T.y0 - 150, 24, 152, '#5a3d34', 0.03); flat(ell(T.x0 - 32, T.y0 - 158, 15, 14), '#7a5642');
    let src = null; if (here) { const k = S.climb, px = lerp(306, xe + 40, k), py = T.y0 - clamp((px - T.x0 + T.w * 0.5) / T.w, 0, T.n) * T.h; src = johnCarry(c, px, py + 2, 300, 1, S.ph, held() && S.m === 'climb', 'lamp', { id: 'stairs', stoop: 0.08, ground: x => T.y0 + 2 - clamp(Math.floor((x - T.x0) / T.w) + 1, 0, T.n) * T.h }); if (S.m === 'climb' && S.climb === 0 && !held()) invite(c, px + 40, py - 150, 170); }
    lampDark(c, src, 620 * (0.96 + 0.05 * flicker(state.t)), here ? 0.5 : 0.56, tune.lonelyRoom);
  });
  const drawHall = paint(function (c, S) { // the landing: a window on the night, the bedroom door
    const here = S.m === 'hall' || (S.m === 'join2' && S.up > 0.5) || (S.m === 'join3' && S.bedj < 0.5);
    wall(c, 280, 1000, 600, '#776c80', '#94848e'); floor(c, 600, '#735648', 260, 1020); nightPane(c, 566, 176, 118, 176);
    slab(290, 226, 140, 376, '#5a4038', 0); flat(box(302, 238, 116, 364), '#3f4660'); const d = poly([[302, 238], [344, 252], [344, 604], [302, 602]]); flat(d, '#7a5642'); flat(ell(337, 430, 4, 5), '#d0a85a'); // the bedroom door, ajar
    slab(856, 464, 22, 138, '#5a3d34', 0.03); flat(ell(867, 460, 14, 12), '#7a5642'); line([[868, 482], [1020, 482]], 10, '#5a3d34'); for (let x = 904; x < 1010; x += 34) flat(box(x - 3, 486, 7, 116), '#5f4238'); // the head of the stairs
    let src = null; if (here) { const px = lerp(1060, 300, S.hall); src = johnCarry(c, px, 612, 300, -1, S.ph, held() && S.m === 'hall', 'lamp', { id: 'hall' }); if (S.m === 'hall' && S.hall === 0 && !held()) invite(c, px - 40, 460, 170); }
    lampDark(c, src, 620 * (0.96 + 0.05 * flicker(state.t)), here ? 0.5 : 0.56, tune.lonelyRoom);
  });
  // The painted bedroom, the bed seen from its foot. o: { walk: { k 0..1, ph, moving }, sit, bend, lamp, drawer, horse }. Returns where the flame is.
  const drawBedroom = paint(function (c, o = {}) {
    const K = DAY3ART.kit, B = BEDROOM; K.yard(c, 'bedroom', '#6d706e');
    const dr = o.drawer || 0, [x, y, w, h] = B.drawer; if (dr > 0) { flat(box(x, y, w, h), '#2f2730'); c.save(); c.translate(x + w / 2, y + h / 2 + dr * 17); c.scale(1 + dr * 0.07, 1 + dr * 0.07); flat(poly([[-w / 2 + 3, -h / 2 - dr * 15], [w / 2 - 3, -h / 2 - dr * 15], [w / 2, -h / 2], [-w / 2, -h / 2]]), '#4a3a38'); c.translate(-x - w / 2, -y - h / 2); K.yardPart(c, 'bedroom', x, y, w, h); c.restore(); } // the drawer of the bedside cabinet, on his side
    let src = null; const fl = flicker(state.t, 5), [lx, ly] = B.lamp; if (o.lamp) { PAINT.lamp(lx, ly, B.lampS, fl); src = [lx, ly - 34 * B.lampS]; }
    if (o.horse) { const hs = B.horseS, hx = B.horse[0], hy = B.horse[1] - (1 - o.horse.set) * 46; if (o.horse.loose) { toyHorse(c, hx, hy - 2, hs, 0.3 + o.horse.rock, 0.6, { noRocker: true }); rockerArc(c, hx - 3, hy, hs, -0.16, 0.6); } else toyHorse(c, hx, hy, hs, o.horse.rock, 0.6 * (1 - (o.horse.warm || 0))); }
    if (o.walk) { const q = clamp((o.walk.k - 0.72) / 0.28, 0, 1); src = johnCarry(c, lerp(B.from, B.to, o.walk.k), lerp(B.near, B.far, q), lerp(B.near, B.far, q) * 0.667, -1, o.walk.ph, o.walk.moving, 'lamp', { id: 'bed' }); } // along the foot of the bed, then round it to his side
    if (o.sit) { johnSit(c, B.seat[0], B.seat[1], B.seat[2], B.sitH, -1, { bend: o.bend || 0, t: state.t, reach: o.reach || B.lap }); c.save(); c.beginPath(); B.rails.forEach(q => c.rect(...q)); B.knobs.forEach(([a, b, r]) => { c.moveTo(a + r, b); c.arc(a, b, r, 0, 7); }); c.clip(); K.yardPart(c, 'bedroom', 440, 400, 240, 270); c.restore(); } // the rail at the foot stands in front of him
    return src;
  });
  function housePanel(c, r, ox, draw) { // one room of the house as a frame on the page: drawn in a 1280 by 720 space, scaled to the frame's height. ox: how far in the view starts.
    c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(r.x + 8, r.y + 10, r.w, r.h); c.save(); c.beginPath(); c.rect(r.x, r.y, r.w, r.h); c.clip(); c.translate(r.x, r.y); c.scale(r.h / H, r.h / H); c.translate(-ox, 0); draw(); c.restore(); c.strokeStyle = BORDER; c.lineWidth = 5; c.strokeRect(r.x - 2.5, r.y - 2.5, r.w + 5, r.h + 5);
  }
  function room(c, t) { // the house in section, one frame joining the next as he goes through it
    const S = sub('room'), j1 = ease(S.join), j2 = ease(S.up), j3 = ease(S.bedj); c.fillStyle = PAGE; c.fillRect(0, 0, W, H);
    housePanel(c, lerpRect(HOUSE.big, HOUSE.living, j1), 0, () => drawLiving(c, S));
    if (j1 > 0) housePanel(c, { ...HOUSE.stairs, x: lerp(W + 40, HOUSE.stairs.x, j1) }, 280, () => drawStairs(c, S));
    if (j2 > 0) housePanel(c, { ...HOUSE.hall, y: lerp(-340, HOUSE.hall.y, j2) }, 280, () => drawHall(c, S));
    if (j3 > 0) housePanel(c, { ...HOUSE.bedroom, x: lerp(-580, HOUSE.bedroom.x, j3) }, 0, () => {
      const inRoom = S.m === 'bedroom' || S.m === 'sit' || (S.m === 'join3' && S.bedj > 0.5), sit = S.m === 'sit' && S.mt > 0.25, src = drawBedroom(c, { walk: inRoom && !sit ? { k: S.bed, ph: S.ph, moving: held() && S.m === 'bedroom' } : null, sit, lamp: sit, bend: sit ? 0.12 : 0 });
      if (S.m === 'bedroom' && S.bed === 0 && !held()) invite(c, 1150, 460, 190); lampDark(c, src, 640 * (0.96 + 0.05 * flicker(state.t)), inRoom ? 0.48 : 0.56, tune.lonelyRoom);
    });
  }

  // ---- The bed, seen from the ceiling (also Day 2's morning) ------------------------------------------------------
  // John on his back, seen from the ceiling (cut-lying.py): x, y between his eyes. The covers go over his body, his arms over the covers.
  // Only his eyes are drawn here; lk 0..1: from the ceiling to her pillow
  const LY = { k: 250 / 800, x: 436, y: 176 }, lying = (c, n, x, y) => DAY3ART.kit.picture(c, n, x - LY.x * LY.k, y - LY.y * LY.k, 250, 250);
  function sleeper(c, x, y, open, lk, gown) {
    lying(c, gown ? 'johnGown' : 'johnLying', x, y); c.save(); c.translate(x - LY.x * LY.k, y - LY.y * LY.k); c.scale(LY.k, LY.k); const d = lerp(-5, 1, lk);
    if (open) { flat(ell(392 + d, 175, 9, 11), '#232a33'); clipTo(poly([[476, 160], [484, 160], [492, 173], [494, 188], [487, 186], [481, 176]]), () => flat(ell(484 + d * 0.5, 174, 5, 11, -0.45), '#232a33')); }
    else { line([[379, 177], [386, 182], [396, 182.6], [405, 178]], 3.4, '#5b4440'); line([[484, 178], [489, 180.5], [492, 180]], 3, '#5b4440'); }
    c.restore();
  }
  const bed = paint(function (c, t, wide = 0) { // wide 0..1: drawn back until the bed is small in a wide floor. One warm spot, the tulip on her pillow
    flat(box(0, 0, W, H), '#4d5d76'); const rk = ease(clamp(t / tune.bedRevealTime, 0, 1)), pk = state.day.bedPush || 0; // the reveal: her tulip first, then John alone beside it; at the end back to her tulip
    const fx0 = lerp(lerp(782, 640, rk), 782, pk), fy0 = lerp(lerp(210, 250, rk), 205, pk), z0 = lerp(lerp(tune.bedRevealZoom, tune.bedZoom, rk) + t * 0.02, tune.matchBedZoom, pk); c.save();
    const { picture } = DAY3ART.kit, near = 1 - near01(wide, 0.3, 0.55); // cut-above.py: the bed close, laid over the whole room until the view is wide enough
    const floor = () => { if (near < 1) picture(c, 'roomAbove', -392.3, -130.6, 2064.5, 1161.3); if (near > 0) { c.save(); c.globalAlpha *= near; picture(c, 'bedAbove', 89, 64, 1102.4, 620.1); c.restore(); } };
    if (wide > 0) { const z = lerp(z0, tune.bedWideZoom, wide); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-lerp(fx0, 640, wide), -lerp(fy0, 450, wide)); flat(box(-900, -700, 3100, 2300), '#4c4e4b'); } else camApply(c, fx0, fy0, z0, W);
    const JX = 554, JY = 207; floor(); sleeper(c, JX, JY, t >= eyesAt(), clamp((t - eyesAt() - 0.7) / 0.6, 0, 1));
    clipTo(poly([[436, 334], [452, 322], [470, 316], [528, 301], [560, 294], [597, 274], [640, 262], [690, 252], [690, 690], [436, 690]]), floor); // the covers again, over him
    line([[782, 226], [782, 206]], 2.2, '#7f9a66'); flat(smooth([[782, 224, 1], [770, 214], [773, 207, 1], [781, 215]]), '#8fae70'); flat(smooth([[782, 222, 1], [794, 213], [791, 206, 1], [783, 214]]), '#8fae70'); flat(smooth([[772, 192, 1], [777, 198], [782, 187, 1], [787, 198], [792, 192, 1], [792, 205], [782, 212], [772, 205]]), '#f0c24a'); flat(smooth([[782, 187, 1], [787, 198], [792, 192, 1], [792, 205], [782, 212, 1]]), '#dba53a'); // her pillow: smooth, the small tulip embroidered in its corner
    if (state.day.sleepHorse || state.day.n !== 3) toyHorse(c, 553, 366, 0.62, 0, 0.3); // the wooden horse, held; still there on the morning of Day 2 (day.n is 1 then in a full play)
    lying(c, 'johnArms', JX, JY); // over the blanket, and over the horse
    c.save(); c.globalCompositeOperation = 'lighter'; if (wide < 1) flat(poly([[300, 40], [300, 250], [900, 620], [1100, 480]]), `rgba(150,175,210,${0.1 * (1 - wide)})`); if (wide > 0) { const g = c.createLinearGradient(-262, 0, 900, 0); g.addColorStop(0, `rgba(150,175,210,${0.24 * wide})`); g.addColorStop(1, 'rgba(150,175,210,0)'); flat(poly([[-262, 250], [-262, 630], [900, 1060], [1000, 700]]), g); } c.restore(); c.restore(); if (!wide) cool(c, tune.lonelyMorning, { hole: [(782 - fx0) * z0 + 640, (205 - fy0) * z0 + 360, 70 * z0] }); softVignette(c, 0.2); // pale light from the window on the left, across the bed
  });
  function nightbed(c, t) { // the same bed as the morning's, by lamplight, the horse in his arms; the view draws a long way back
    const w = near01(t, 0.4, tune.nightbedTime), tb = tune.bedRevealTime + tune.eyesOpenAt + t * 0.4, z = lerp(tune.bedZoom + tb * 0.02, tune.bedWideZoom, w), at = (x, y) => [(x - 640) * z + 640, (y - lerp(250, 450, w)) * z + 360];
    state.day.sleepHorse = true; bed(c, tb, Math.max(w, 0.001)); state.day.sleepHorse = false; const p = at(782, 205), l = at(375, 205);
    cool(c, tune.lonelyBed, { hole: [p[0], p[1], 240 * z] }); nightGrade(c, 0.3); warmLight(c, l[0], l[1], 330 * z * flicker(state.t), 0.3); // her pillow and its tulip keep their colour; his side has none
  }
  function sleep(c, t) { // asleep at last, the horse in his arms
    const out = near01(t, tune.sleepTime * 0.6, tune.sleepTime * 0.75), z = tune.bedWideZoom, at = (x, y) => [(x - 640) * z + 640, (y - 450) * z + 360], hp = at(566, 352), lp = at(375, 205);
    state.day.sleepHorse = true; bed(c, tune.bedRevealTime * 0.98, 1); state.day.sleepHorse = false;
    cool(c, tune.lonelyBed * (0.6 + out * 0.4), { hole: [hp[0], hp[1], 420 * z] }); nightGrade(c, 0.3 + out * 0.3); warmLight(c, hp[0], hp[1], 380 * z, 0.2 * (1 - out * 0.4)); warmLight(c, lp[0], lp[1], 330 * z, 0.3 * flicker(state.t) * (1 - out)); if (out) { c.fillStyle = `rgba(26,36,60,${out * 0.35})`; c.fillRect(0, 0, W, H); } // the warmth is where the horse is
  }

  // ---- D1.9 The drawer ---------------------------------------------------------------------------------------------
  const drawClutter = paint(function (c, S) {
    CLUTTER.forEach(([k, x0, y0, x1, y1], i) => { const q = ease(S.cl[i]), sc = k === 'cloth' || k === 'blanket' ? lerp(1, 0.72, q) : 1;
      c.save(); c.translate(lerp(x0, x1, q), lerp(y0, y1, q) - Math.sin(q * Math.PI) * 26); c.scale(sc, sc); c.rotate((hash(i, 5) - 0.5) * 0.3 + q * 0.25);
      if (k === 'cloth') { const p = smooth([[-84, -70, 1], [0, -64], [82, -78, 1], [78, 0], [88, 68, 1], [4, 62], [-80, 76, 1], [-74, 4]]); flat(p, '#c9c3b8'); light(p, '#f3eee0', L(-80, 60, 80, -60, [0, 0], [0.5, 0.46], [1, 1]), 5); line([[-76, 2], [80, -3]], 2.2, tex.fold); line([[2, -66], [4, 64]], 2.2, tex.fold); }
      else if (k === 'blanket') { const p = smooth([[-92, -60], [-10, -86], [74, -78], [100, 30], [40, 84], [-50, 76], [-94, 30]]); flat(p, '#8a7464'); light(p, '#b09a86', L(-80, 60, 80, -60, [0, 0], [0.5, 0.42], [1, 1]), 4); for (let j = -2; j <= 2; j++) line([[-74 + j * 4, j * 27 + 6], [0, j * 27 - 10], [80, j * 25 - 10]], 6, j % 2 ? '#d9c8a4' : '#6e5a4e'); }
      else if (k === 'letters') { for (let j = 0; j < 3; j++) slab(-56 + j * 4, -34 + j * 5, 108, 62, ['#cdbf9e', '#dccfae', '#f0e6cc'][j], 0.01); line([[-46, -22], [4, 12], [58, -24]], 2, '#c3b48f'); line([[-52, 6], [62, 10]], 4, '#b5583c'); line([[2, -32], [8, 40]], 4, '#b5583c'); }
      else { [-26, 26].forEach(d => { flat(ell(d, 0, 22, 18), '#a8935a'); flat(ell(d, 0, 17.6, 13.8), '#c9dae2'); flat(poly([[d - 12, 6], [d + 4, -11], [d + 10, -9], [d - 6, 10]]), '#eef5f8'); }); line([[-6, -3], [6, -3]], 4, '#a8935a'); line([[-46, -4], [-66, -22]], 3.4, '#a8935a'); line([[46, -4], [66, -22]], 3.4, '#a8935a'); }
      c.restore(); });
  });
  const wood = (c, x0 = 0) => { const all = box(-40, -40, W + 80, H + 80); flat(all, '#7a5642'); light(all, '#a87a58', R(420, 200, 20, 640, [0, 1], [0.5, 0.5], [1, 0]), 3); c.strokeStyle = 'rgba(66,42,34,.35)'; c.lineWidth = 2.4; c.beginPath(); for (let i = 0; i < 9; i++) { c.moveTo(x0, 60 + i * 86); c.quadraticCurveTo(640, 48 + i * 86 + hash(i, 4) * 24, W, 64 + i * 86); } c.stroke(); };
  const drawFix = paint(function (c, S) { // the repair, close: the horse in his hand, its rocker to be put back under its legs, two pegs to be tapped home
    const [fx, fy] = FIX_AT; wood(c); flat(box(-40, 560, W + 80, 200), '#94684c'); flat(box(-40, 556, W + 80, 9), '#c29468'); flat(ell(fx, 580, 230, 12), 'rgba(60,38,34,.3)');
    hand(c, fx - 176, fy - 108, 1.5, -0.12, HAND, SLEEVE, { art: 'john_hold', cuff: CUFF, curl: 0.45 }); toyHorse(c, fx, fy, 2.4, 0, 0.6, { noRocker: true }); // his other hand steadies it from behind
    if (!S.on) { c.save(); c.setLineDash([10, 12]); c.lineCap = 'round'; c.strokeStyle = 'rgba(255,240,206,.7)'; c.lineWidth = 3.4; c.beginPath(); c.arc(fx, fy - 92 * 2.4, 92 * 2.4, Math.PI * 0.5 - 0.62, Math.PI * 0.5 + 0.62); c.stroke(); c.restore(); }
    rockerArc(c, S.rx, S.ry, 2.4, S.on ? 0 : 0.2 * clamp(dist(S.rx, S.ry, fx, fy) / 160, 0, 1), 0.6);
    if (S.on) FIX_PEGS.forEach(([px, py], i) => { const d = S.pegs[i] ? 3 : 20; slab(px - 7, py - d, 14, d + 8, '#f0dcae', 0); flat(ell(px, py - d, 8, 3.4), '#fff3d6'); if (!S.pegs[i]) invite(c, px, py - 8, 54); });
    if (S.hit && S.hit.t < 0.28) { const [px, py] = FIX_PEGS[S.hit.i], sw = 1 - S.hit.t / 0.28; c.save(); c.translate(px + 8, py - 30); c.rotate(-sw * 0.8); slab(20, -9, 235, 17, '#8a5f46', 0); slab(-26, -34, 50, 62, '#c29468', 0.03); hand(c, HAND_ART.ready() ? 252 : 170, 0, 1.25, Math.PI, HAND, SLEEVE, { art: 'john_fist', cuff: CUFF, curl: 0.95, flip: true }); c.restore(); } // the mallet, in his right hand
    if (!S.on && !S.grab) invite(c, S.rx, S.ry - 24, 120); cool(c, tune.lonelyDrawer * 0.5, { hole: [fx, fy - 120, 460] }); softVignette(c, 0.15);
  });
  function diary(x, y, s, open) { // brown leather, a dried tulip for a bookmark
    const c = DCTX; c.save(); c.translate(x, y); c.scale(s, s); flat(poly([[-76, -98], [96, -98], [98, 122], [-74, 122]]), 'rgba(50,30,32,.28)');
    slab(-84, -110, 168, 220, '#6b3f2c', 0); slab(-74, -104, 154, 208, '#f0e4c4', 0); flat(box(68, -102, 12, 204), '#d9caa4');
    c.strokeStyle = 'rgba(110,88,80,.6)'; c.lineWidth = 1.8; for (let i = 0; i < 11; i++) { const w = 60 + hash(i, 3) * 60; c.beginPath(); for (let q = 0; q <= w; q += 5) { const v = -82 + i * 16 + Math.sin(q * 0.9 + i) * 2; q ? c.lineTo(-60 + q, v) : c.moveTo(-60, v); } c.stroke(); }
    line([[58, 106], [52, 52]], 2.6, '#8d9457'); tulip(51, 40, 0.9, '#d9ab4c');
    const a = open * 0.95, w = 168 * Math.cos(a), k = 40 * Math.sin(a), cv = poly([[-84, -110], [-84 + w, -110 - k], [-84 + w, 110 + k * 0.6], [-84, 110]]); flat(cv, '#8a4f34'); light(cv, '#b06e48', L(-84, 110, -84 + w, -110, [0, 0], [0.5, 0.44], [1, 1]), 5); // the cover, hinged on the left
    c.strokeStyle = '#d0a05c'; c.lineWidth = 2.4; c.stroke(poly([[-58, -92], [-84 + w * 0.9, -92 - k * 0.9], [-84 + w * 0.9, 92 + k * 0.5], [-58, 92]])); flat(poly([[-84, -110], [-68, -111], [-68, 111], [-84, 110]]), '#5f3626'); if (open < 0.06) line([[50, 110], [54, 134]], 3, '#8d9457'); c.restore();
  }
  let DCTX = null;
  const drawer = paint(function (c, t) {
    const S = sub('drawer'), Lf = S.lift, horsey = ['horse', 'take', 'hug'].includes(S.m), boxy = ['box', 'takebox', 'wind0', 'jam', 'gearsin', 'gears', 'gearsout', 'wind', 'play', 'still'].includes(S.m), fl = flicker(state.t); DCTX = c;
    if (S.m === 'sit') { // first, from the side: he sits on the bed and pulls out the drawer of the cabinet
      const pull = near01(S.mt, 1, 2), lean = near01(S.mt, 0.3, 1.3); c.save(); camApply(c, BEDSIDE.fx, BEDSIDE.fy, BEDSIDE.z, W); drawBedroom(c, { sit: true, lamp: true, bend: 0.24 * lean, drawer: pull, reach: [lerp(BEDROOM.lap[0], BEDROOM.knob[0], lean), lerp(BEDROOM.lap[1], BEDROOM.knob[1] + pull * 17, lean)] }); c.restore();
      lampDark(c, bedsideAt(BEDROOM.lamp[0], BEDROOM.lamp[1] - 30), 520 * (0.96 + 0.05 * fl), 0.52, tune.lonelyDrawer); softVignette(c, 0.15); return;
    }
    wood(c, 200); slab(266, 296, 748, 440, '#5f4238', 0); slab(270, 298, 740, 24, '#b98a62', 0); flat(poly([[292, 322], [988, 322], [982, 740], [298, 740]]), '#4a3438'); flat(poly([[304, 340], [976, 340], [972, 740], [308, 740]]), '#a3947f'); light(poly([[304, 340], [976, 340], [972, 740], [308, 740]]), '#cdbd9f', R(420, 400, 10, 560, [0, 1], [0.5, 0.45], [1, 0]), 3); c.fillStyle = 'rgba(120,98,84,.3)'; for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { const x = 340 + i * 74 + (j % 2) * 37, y = 372 + j * 66; if (x < 960) { c.beginPath(); c.arc(x, y, 5, 0, 7); c.arc(x + 9, y + 4, 3, 0, 7); c.fill(); } } // the drawer, lined with old flowered paper
    const gone = (x, w) => flat(ell(x, 520, w, 60), 'rgba(84,62,58,.25)');
    const mbox = (x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); flat(box(-64, -38, 146, 98), 'rgba(50,30,32,.28)'); slab(-72, -48, 144, 96, '#8a3f30', 0); slab(-61, -38, 122, 76, '#b05a42', 0); flat(ell(0, 0, 25, 25), '#d9ab58'); flat(ell(0, 0, 18, 18), '#8a3f30'); flat(box(-1.6, -6, 3.2, 17), '#e6cf90'); flat(ell(0, -8, 5, 6), '#e6cf90'); flat(box(70, -5, 20, 10), '#d0a85a'); flat(ell(96, 0, 7, 13), '#d0a85a'); c.restore(); };
    if (boxy && Lf > 0.1) gone(650, 70); else mbox(650, 530, 1); if (horsey && Lf > 0.1) gone(860, 70); else toyHorse(c, 862, 590, 1.05, 0, 0.6); if (!horsey && !boxy && Lf > 0.1) gone(430, 80); else diary(430, 530, 0.86, 0);
    drawClutter(c, S);
    if (COVERS[S.m]) { const todo = COVERS[S.m].filter(i => !S.clm[i]); // what is looked for glows once it lies bare; before that, after a while, the thing that hides it
      if (!todo.length) { if (COVERS[S.m].every(i => S.cl[i] >= 1)) invite(c, ...KEEPSAKE[S.m]); } else if (S.mt > tune.findHint) { const q = CLUTTER[todo[todo.length - 1]]; invite(c, q[1], q[2], 110); } }
    if (Lf > 0.02) {
      c.fillStyle = `rgba(44,34,50,${0.5 * Lf})`; c.fillRect(0, 0, W, H);
      if (boxy) drawBoxInHands(c, S, Lf);
      else if (!horsey) {
        const x = lerp(430, 640, Lf), y = lerp(530, 370, Lf), s = lerp(0.86, 1.6, Lf), shk = S.m === 'try' ? Math.sin(state.t * 38) * (0.6 + S.open * 9) : 0; hand(c, x - 160 * Lf, y + 120 + (1 - Lf) * 300, 1.35, -0.7, HAND, SLEEVE, { art: 'john_hold', cuff: CUFF, curl: 0.15 }); diary(x + shk, y, s, S.open); hand(c, x - 160 * Lf, y + 120 + (1 - Lf) * 300, 1.35, -0.7, HAND, SLEEVE, { art: 'john_hold', thumb: true });
        const hx = lerp(x + 260, x + 66, S.press), hy = lerp(y + 250, y + 18, S.press); hand(c, hx + (1 - Lf) * 300, hy + (1 - Lf) * 200 + shk, 1.4, Math.PI + 0.75 - S.press * 0.35, HAND, SLEEVE, { art: 'john_flat', cuff: CUFF, curl: 0.05, flip: true }); if (S.m === 'open') invite(c, x + 60, y, 150); // the hand that will not let it
      } else {
        const x = lerp(862, 640, Lf), y = lerp(590, 470, Lf), s = lerp(1.05, 2.3, Lf); hand(c, x - 172, y - 6 + (1 - Lf) * 300, 1.5, -0.45, HAND, SLEEVE, { art: 'john_hold', cuff: CUFF, curl: 0.3 }); toyHorse(c, x, y, s, 0, 0.6); hand(c, x + 176, y - 2 + (1 - Lf) * 300, 1.5, Math.PI + 0.45, HAND, SLEEVE, { art: 'john_hold', cuff: CUFF, curl: 0.45, flip: true });
      }
    }
    cool(c, tune.lonelyDrawer * (S.m === 'play' ? 1 - near01(S.mt, 0, 1) : 1), ['takebox', 'wind0', 'jam', 'gearsin', 'gears', 'gearsout', 'wind'].includes(S.m) ? { hole: [640, 390, 220 + 380 * S.wind] } : horsey ? { hole: [lerp(862, 640, Lf), lerp(560, 400, Lf), 300] } : {}); // the horse still has its colour
    warmLight(c, 300, 120, 560 * fl, 0.12, '255,190,110'); softVignette(c, 0.2);
    if (S.gk > 0) { c.save(); c.globalAlpha = S.gk; drawGears(c, S); c.restore(); } // the works of the box, over everything
  });
  // ---- D1.10 The horse, and Mary -------------------------------------------------------------------------------------
  const horse = paint(function (c, t) {
    const S = sub('horse'), fixed = S.m === 'fixout' || S.m === 'tap2', fl = flicker(state.t), fixk = S.m === 'fixin' ? near01(S.mt, 0, 0.6) : S.m === 'fix' ? 1 : S.m === 'fixout' ? 1 - near01(S.mt, 0, 0.6) : 0, jit = S.m === 'shake' ? Math.sin(S.mt * 46) * 0.5 * Math.max(0, 1 - S.mt / 1.3) : 0, set = S.m === 'set' ? near01(S.mt, 0.1, 0.9) : 1, back = S.m === 'set' ? near01(S.mt, 0.9, 1.6) : 1;
    c.save(); camApply(c, BEDSIDE.fx, BEDSIDE.fy, BEDSIDE.z, W); drawBedroom(c, { sit: true, lamp: true, drawer: 1, bend: S.m === 'set' ? 0.14 * (1 - back) : S.m === 'shake' ? 0.12 : 0.05, reach: [lerp(BEDROOM.horse[0] + 20, BEDROOM.lap[0], back), lerp(BEDROOM.horse[1] - 14 - (1 - set) * 46, BEDROOM.lap[1], back)], horse: { set, loose: !fixed, rock: fixed ? S.rock : jit, warm: S.warm } }); c.restore();
    const l = bedsideAt(BEDROOM.lamp[0], BEDROOM.lamp[1] - 30), h = bedsideAt(BEDROOM.horse[0], BEDROOM.horse[1] - 18); lampDark(c, l, 520 * (0.96 + 0.05 * fl), 0.52, tune.lonelyDrawer * (1 - S.warm * 0.7));
    if (S.warm > 0) warmLight(c, h[0], h[1], 160 + S.warm * 700, S.warm * 0.42, '255,190,110'); if (S.m === 'tap1' || (S.m === 'tap2' && !S.swings && Math.abs(S.vr) < 0.5)) invite(c, h[0], h[1], 95);
    softVignette(c, 0.15); if (fixk > 0) { c.save(); c.globalAlpha = fixk; drawFix(c, S); c.restore(); }
  });
  function memwin(c, t) { // the pane he waited at, grey; then Mary, the horse rocking in her hands, and the sun with her
    const D = state.day; if (!D.sub.window || !D.sub.window.mem) D.sub.window = { m: 'see', mt: 0, round: 0, fog: new Float32Array(FOG_W * FOG_H), cleared: 1, sound: 0, mem: true }; windowScene(c, t);
    const k = near01(t, 2, 4.4), sun = near01(t, 2.6, tune.memwinTime - 0.4), mx = lerp(1210, 930, k); c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = lin(c, 1100, 0, 260, 0, null, `rgba(255,205,120,${0.85 * sun})`, `rgba(255,205,120,${0.3 * sun * sun})`); c.fillRect(0, 0, W, H); c.restore(); warmLight(c, mx - 60, 430, 560, 0.36 * sun, '255,214,140');
    const art = KID_ART.ready(), hx = mx - (art ? 74 : 112), hy = art ? 596 : 580; if (k > 0) { toyHorse(c, hx, hy, 0.72, Math.sin(t * 3.4) * 0.35, 0); child(c, { id: 'mem', art: true, x: mx, y: 720, h: 330, f: -1, girl: true, moving: k < 1, ph: t * 8, col: MARY_COL, smile: true, near: [hx + 22, hy - 40], far: [hx + 10, hy - 44], reach: 0.95 }); }
    if (sun > 0.85) { c.fillStyle = `rgba(255,240,205,${near01(sun, 0.85, 1) * 0.5})`; c.fillRect(0, 0, W, H); }
  }
  const memory = paint(function (c, t) { // the same window he waited at, full of sun
    const S = sub('memory'), GY = 600, gl = S.m === 'glow' ? near01(S.mt, 0.5, tune.glowTime) : 0, k = S.warm, come = S.m === 'come' ? near01(S.mt, 0.6, 3.2) : 1, sat = S.m === 'play' || S.m === 'glow' ? 1 : S.m === 'give' ? near01(S.mt, 1.2, 1.9) : 0;
    c.save(); camApply(c, lerp(640, 664, sat), lerp(lerp(440, 462, sat), 400, gl), lerp(lerp(1.3, 1.62, sat), 1.12, gl), W); DAY3ART.kit.yard(c, 'kidroom', '#ecd3a4'); // assets/scenes/orphanage-room-sun.webp
    c.save(); c.globalCompositeOperation = 'lighter'; [[430, 640, 120], [650, 850, 330]].forEach(([a, b, d]) => flat(poly([[a, 120], [b, 120], [b + d, H], [a + d - 60, H]]), `rgba(255,214,130,${(0.06 + 0.05 * k).toFixed(3)})`)); c.restore(); for (let i = 0; i < 20; i++) flat(ell(380 + hash(i, 31) * 620 + Math.sin(state.t * 0.4 + i) * 20, 150 + (hash(i, 32) * 480 + state.t * 7 * (0.4 + hash(i, 33))) % 480, 2, 2), 'rgba(255,252,232,.75)');
    const mx = lerp(1120, lerp(716, 772, sat), come), jx = 570, hop = sat && Math.abs(S.rock) > 0.2 ? Math.abs(S.rock) * 5 : 0; // the boy, small against the wall, until something is held out to him
    child(c, { id: 'boyM', art: true, x: jx, y: GY + 22 - hop * 0.6, h: 190, f: 1, sit: true, col: BOY_WARM, nod: come < 0.8 ? 1 : Math.max(0, 1 - near01(t, 3, 4)), smile: S.m !== 'come' && S.m !== 'offer', reach: S.m === 'give' ? 0.8 * (1 - sat) : sat * 0.7, lean: (KID_ART.ready() ? sat * 0.09 : 0) + sat * S.rock * 0.07 });
    const thaw = S.m === 'come' || S.m === 'offer' ? 0 : near01(S.mt, 0.5, 2) * (S.m === 'give' ? 1 : 0) + (S.m === 'give' ? 0 : 1); cool(c, tune.lonelyBoy * (1 - thaw), { pocket: [jx - 40, GY - 20, 230, 210] }); // his corner is cold until the horse is in his hands
    const held0 = S.m === 'come' || S.m === 'offer' || (S.m === 'give' && S.give < 0.02), art = KID_ART.ready(), ox = mx - (art ? 50 : 70), oy = GY - (art ? 60 : 50), hx = held0 ? ox : lerp(ox, HORSE_AT[0], S.give), hy = held0 ? oy : lerp(oy, HORSE_AT[1] + 26, S.give) - Math.sin(S.give * Math.PI) * 24;
    toyHorse(c, hx, hy, HORSE_S, S.m === 'play' || S.m === 'glow' ? S.rock : 0, 0);
    child(c, { id: 'maryM', art: true, x: mx, y: GY + 24 - hop, h: 200, f: -1, girl: true, sit: tune.rig ? sat : sat > 0.5, moving: come < 1, ph: t * 8, col: MARY_COL, smile: true, ...(sat ? null : { near: [hx + 14, hy - 24], far: [hx + 6, hy - 26] }), reach: S.m === 'come' ? 1 : sat ? 0.7 : 1, lean: (art ? S.give * 0.24 * (1 - sat) + sat * 0.07 : 0) - sat * S.rock * 0.07 }); // held out to him
    if (S.m === 'offer' || (S.m === 'play' && S.swings < 1)) invite(c, hx, hy - 24, 74, '120,96,50'); c.restore();
    c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = `rgba(255,205,120,${0.15 + gl * 0.4})`; c.fillRect(0, 0, W, H); c.restore(); const wh = Math.max(1 - near01(t, 0, 2), gl * 0.55); if (wh > 0) { c.fillStyle = `rgba(255,240,205,${wh})`; c.fillRect(0, 0, W, H); }
  });
  return {
    kit: { SNOW, IRON, DK, paint, cool, slab, side, planks, courses, sash, door, roofSnow, drifts, nightPane, tree, sleeper, lying }, // Days 2 and 3 are painted with these too
    scenes: { leave, matchbox, walk, yard, hands, window: windowScene, tavern, cloth, house, room, nightbed, bed, drawer, horse, memwin, memory, sleep },
  };
})();
Object.assign(DAY_DRAW, DAY1ART.scenes);
