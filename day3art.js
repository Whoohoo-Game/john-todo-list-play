// PROTOTYPE - NOT FOR PRODUCTION
// Day 3 painted: the window and her chair, the first bulbs, the clouds, the sign coming down, the cleared workshop, the
// letter, and the infirmary up to his smile. What happens is in day3.js and hospital.js; people in people.js; brushes in
// paint.js; walls, windows and snow shared with Day 1 come from day1art.js.
'use strict';
const DAY3ART = (() => {
  const { flat, light, smooth, poly, ell, box, line, limb, mix, clipTo } = PAINT, R = PAINT.rad, L = PAINT.lin;
  const { SNOW, IRON, DK, paint, cool, slab, side, planks, courses, sash, door, roofSnow, drifts, sleeper, lying } = DAY1ART.kit;
  const blurred = (c, fn, b) => layer(c, g => PAINT.on(g, 1, () => fn(g)), b);
  const beam = (c, pts, col) => { c.save(); c.globalCompositeOperation = 'lighter'; flat(poly(pts), col); c.restore(); };
  const veil = (c, col) => { c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = col; c.fillRect(-W, -H, W * 3, H * 3); c.restore(); };

  // ---- Things ------------------------------------------------------------------------------------------
  const armchair = paint(function (c, x, y, s, basket = true) { // her velvet armchair from the front (cut-parlour.py), its feet at y
    c.save(); c.translate(x, y); c.scale(s, s); const k = 1 / 2.95; picture(c, 'chairFront', -640 * k, -681 * k, W * k, H * k); if (!basket) { c.restore(); return; } c.translate(0, 10);
    flat(poly([[56, -116], [108, -116], [102, -148], [62, -148]]), '#b98a52'); [-126, -137].forEach(q => line([[60, q], [105, q]], 1.6, '#8a6238')); line([[76, -148], [90, -168]], 2.4, '#dfe5ea'); flat(ell(94, -150, 9, 7), '#f0c24a'); c.restore(); // the sewing basket on its arm
  });
  const wifeSeated = paint(function (c, x, y, s, k, look) { // his wife in it. k: her hand, from the paper to her belly; look 0..1: up from the page, at him
    c.save(); c.translate(x, y); c.scale(s, s); const M = PEOPLE.mary, C = M.cols(WIFE_COL), q = C.coat, dk = mix(q, '#33455c', 0.42), lt = mix(q, '#fff0cc', 0.45), sk = C.skin, sd = mix(sk, '#b3603f', 0.2), hr = C.hair, hd = mix(hr, '#4a2420', 0.32), hl = mix(hr, '#ffd08a', 0.42), hy = -163 + look * -2 + (1 - look) * 3;
    // her dress, one shape from the shoulders over the child she carries and her knees down to the floor
    [-15, 15].forEach(d => flat(ell(d, 5, 9, 4), '#4a3430'));
    const D = smooth([[-8, -141], [-22, -138], [-25, -122], [-17, -108], [-27, -96], [-33, -78], [-31, -62], [-45, -54], [-47, -34], [-42, 3, 1], [42, 3, 1], [47, -34], [45, -54], [31, -62], [33, -78], [27, -96], [17, -108], [25, -122], [22, -138], [8, -141]]);
    flat(D, q); light(D, dk, L(-46, 0, 14, 0, [0, 1], [0.5, 0.5], [1, 0]), 2.5, 0.85); clipTo(D, () => {
      flat(smooth([[-40, -52], [-24, -56], [0, -50], [24, -56], [40, -52], [30, -40], [0, -36], [-30, -40]]), mix(q, dk, 0.5)); // the shadow under her belly, on her lap
      [-1, 1].forEach(d => { const kn = ell(d * 22, -32, 19, 17); light(kn, lt, R(d * 22 + 5, -38, 1, 19, [0, 1], [0.5, 0.5], [1, 0]), 1.5, 0.3); line([[d * 6, -34], [d * 5, -16], [d * 9, 4]], 1.2, mix(q, dk, 0.7)); line([[d * 28, -20], [d * 30, -8], [d * 29, 4]], 1, mix(q, dk, 0.5)); });
      flat(box(-60, -4, 120, 2.6), mix(q, '#fffaf0', 0.5)); });
    const be = smooth([[-17, -110], [0, -113], [17, -110], [28, -96], [31, -78], [22, -60], [0, -53], [-22, -60], [-31, -78], [-28, -96]]); flat(be, mix(q, dk, 0.12)); light(be, dk, L(-33, 0, 4, 0, [0, 1], [0.5, 0.45], [1, 0]), 2.5, 0.6); light(be, lt, R(9, -90, 2, 30, [0, 1], [0.5, 0.5], [1, 0]), 1.5, 0.5);
    flat(smooth([[-19, -113, 1], [0, -116], [19, -113, 1], [20, -108, 1], [0, -111], [-20, -108, 1]]), C.sash); // the sash above it
    flat(limb([[0, hy + 12, 5], [0, -140, 5.4]]), mix(sk, '#b3603f', 0.3)); [-1, 1].forEach(d => flat(smooth([[0, -139], [d * 7, -144], [d * 14, -138], [d * 11, -129], [d * 3, -130]]), d < 0 ? '#ece4d8' : '#fffaf0')); flat(ell(0, -133, 2, 2), '#e9c46a'); // a white collar
    if (JOHN_ART.who()) JOHN_ART.front(c, 2, -145, 0.1 + (1 - look) * 0.2); else { // turned to him, a little; bent over her page until she looks up
    // her face, and her hair parted, combed back and knotted on top
    const kt = ell(1, hy - 25, 10, 8.6); flat(kt, hd); light(kt, hr, L(-8, 0, 9, 0, [0, 0], [0.5, 0.45], [1, 1]), 4); line([[-6, hy - 25], [1, hy - 31], [8, hy - 25]], 0.9, hl); flat(smooth([[-18, hy + 7], [-21, hy - 6], [-14, hy - 20], [0, hy - 24], [14, hy - 20], [21, hy - 6], [18, hy + 7], [0, hy + 12]]), hd);
    const fc = smooth([[-15, hy - 8], [-15.5, hy + 4], [-10, hy + 15], [0, hy + 21.5], [10, hy + 15], [15.5, hy + 4], [15, hy - 8], [0, hy - 19]]); flat(fc, sk); light(fc, sd, L(-16, 0, 3, 0, [0, 1], [0.5, 0.45], [1, 0]), 3, 0.8);
    [-1, 1].forEach(d => { const e = d * 6.2; if (look > 0.5) { flat(ell(e, hy + 1.4, 1.7, 2.2), '#3a2622'); flat(ell(e + 0.6, hy + 0.6, 0.55, 0.55), '#ffffff'); line([[e - 2.8, hy + 0.2], [e, hy - 1.9], [e + 2.8, hy + 0.2]], 0.95, '#3a2622'); } else line([[e - 3, hy + 0.8], [e, hy + 3], [e + 3, hy + 0.8]], 1.1, '#3a2622'); line([[d * 3.4, hy - 4.6], [d * 6.6, hy - 6.6], [d * 10, hy - 4.4]], 0.9, hd); flat(ell(d * 9, hy + 7.4, 3.8, 2.6), 'rgba(222,112,88,.32)'); });
    line([[0.4, hy + 3.4], [2, hy + 7], [-0.8, hy + 7.4]], 0.9, mix(sd, '#8a4a3a', 0.3)); line([[-3.8, hy + 11.2], [0, hy + 14.2], [3.8, hy + 11.2]], 1.4, '#c2584a');
    [-1, 1].forEach(d => { const w = smooth([[d * -1, hy - 19, 1], [d * 9, hy - 23.5], [d * 20, hy - 12], [d * 19, hy + 5], [d * 15.4, hy + 7, 1], [d * 15, hy - 3], [d * 10, hy - 10]]); flat(w, d < 0 ? mix(hr, hd, 0.45) : hr); if (d > 0) light(w, hl, R(10, hy - 18, 1, 13, [0, 1], [0.5, 0.45], [1, 0]), 3, 0.6); [0, 1].forEach(n => line([[d * (2 + n), hy - 18 + n * 1.6], [d * (10 + n), hy - 16 + n * 4], [d * (17 - n), hy - 3 + n * 2]], 0.6, hd)); });
    }
    // the scarf half knitted, on its needles over the arm of the chair, and its ball of wool
    const kn = poly([[-110, -112], [-66, -116], [-62, -50], [-70, -44], [-78, -51], [-88, -44], [-97, -51], [-108, -44]]); flat(kn, '#3f7f9f'); clipTo(kn, () => { for (let i = 0; i < 4; i++) line([[-114, -99 + i * 14], [-58, -103 + i * 14]], 4, '#326b88'); }); line([[-120, -122], [-56, -106]], 2.6, '#efe4c8'); line([[-116, -102], [-52, -126]], 2.6, '#efe4c8'); line([[-86, -32], [-85, -46]], 1.6, '#3f7f9f'); flat(ell(-86, -23, 12, 12), '#3f7f9f'); flat(ell(-82, -27, 6, 6), '#79b2c9');
    flat(poly([[-5, -46], [41, -51], [45, -17], [-3, -13]]), '#8a5636'); flat(poly([[0, -44], [37, -48], [40, -21], [2, -18]]), '#fffdf4'); for (let i = 0; i < 4; i++) line([[6, -39 + i * 5], [30 - (i === 3 ? 10 : 0), -41 + i * 5]], 1, '#9aa2b2'); // her notebook, and the pen
    const h = [lerp(24, 10, k), lerp(-34, -76, k)]; M.arm([-24, -130], [-37, -98], [-14, -72], C, false); M.arm([24, -130], [lerp(40, 41, k), lerp(-88, -98, k)], h, C, false); if (k < 0.4) line([[h[0] - 5, h[1] + 8], [h[0] + 3, h[1] - 11]], 1.8, '#5a4030');
    c.restore();
  });
  function cloud(c, x, y, s, col, lit) { // one heavy flat shape, lighter where the sun still finds its top
    const f = q => [x + q[0] * s, y + q[1] * s, q[2]], p = smooth([[-146, 40, 1], [-150, 8], [-104, -4, 1], [-104, -44], [-52, -52, 1], [-34, -92], [30, -88], [44, -50, 1], [86, -62], [106, -14, 1], [148, -10], [146, 40, 1], [60, 52], [-60, 50]].map(f)); flat(p, col); light(p, lit, L(x, y - 80 * s, x, y + 44 * s, [0, 1], [0.5, 0.42], [1, 0]), 3, 0.7);
  }
  const ragDoll = paint(function (c, x, y, s, n, pop) { // n stitched: an eye, an eye, a smile
    c.save(); c.translate(x, y); c.scale(s, s); const CL = '#f3dcc0', H = '#d98f3f';
    [[[-20, 32, 8], [-42, 58, 7], [-52, 84, 7]], [[20, 32, 8], [42, 58, 7], [52, 84, 7]], [[-13, 100, 8], [-14, 140, 8]], [[13, 100, 8], [14, 140, 8]]].forEach(q => flat(limb(q, 1), CL)); [-15, 15].forEach(q => flat(ell(q, 144, 11, 8), '#7a4430'));
    const d = smooth([[-20, 22, 1], [20, 22, 1], [28, 60], [46, 112, 1], [-46, 112, 1], [-28, 60]]); flat(d, '#b8503f'); light(d, '#e0745a', L(-40, 0, 40, 0, [0, 0], [0.5, 0.46], [1, 1]), 5); flat(poly([[-14, 34], [14, 34], [23, 100], [-23, 100]]), '#fbf1dc');
    [-46, 46].forEach(q => { flat(limb([[q * 0.8, -14, 10], [q, 16, 11], [q * 1.02, 38, 5]], 1), H); flat(box(q - 8, 8, 16, 5), '#c9503c'); }); flat(ell(0, -14, 46, 45), H); const fc = ell(0, -8, 38, 37); flat(fc, '#ecc8a4'); light(fc, '#fbe6ca', L(-36, 0, 36, 0, [0, 0], [0.5, 0.46], [1, 1]), 5);
    flat(smooth([[-39, -10, 1], [-34, -46], [0, -58], [34, -46], [39, -10, 1], [20, -32], [0, -36], [-20, -32]]), '#eba85a');
    const z = i => 1 + 0.8 * Math.max(0, 1 - (state.t - pop[i * 2]) * 3); if (n > 0) flat(ell(-14, -6, 4.6 * z(0), 5.4 * z(0)), '#3a2a22'); if (n > 1) flat(ell(14, -6, 4.6 * z(1), 5.4 * z(1)), '#3a2a22');
    if (n > 2) { const q = 13 * z(2); line([[-q, 8], [-q * 0.5, 8 + q * 0.62], [0, 8 + q * 0.8], [q * 0.5, 8 + q * 0.62], [q, 8]], 3, '#b5473a'); [-24, 24].forEach(v => flat(ell(v, 7, 6, 4), 'rgba(224,121,90,.5)')); } c.restore();
  });
  const wheel = paint(function (c, x, y, r, i) { flat(ell(x, y, r, r), '#b5832f'); flat(ell(x, y, r * 0.8, r * 0.8), '#ecc262'); for (let q = 0; q < 3; q++) { const a = q * 2.1 + i; line([[x, y], [x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8]], 1.6, '#8a6227'); } flat(ell(x, y, r * 0.28, r * 0.28), '#6b4a24'); });
  const MEN = [['#6f7d8b', '#4c5866'], ['#7b7f86', '#525862'], ['#657686', '#465260']];
  const manCol = i => ({ cool: true, coat: MEN[i % 3][0], legs: MEN[i % 3][1], skin: '#b3b2b2', hair: '#4a525c', hat: '#465260', shirt: '#b9c2c8' });
  const faceless = (c, x, y, h, f, i, t, o = {}) => person(c, { id: 'worker' + i, x, y, h, f, ph: o.ph || 0, moving: o.moving, bend: o.bend || 0, t, face: false, hat: i % 2 ? 'cap' : 'bowler', noArm: o.noArm, reach: o.reach, col: manCol(i) });

  // ---- D2.3 and D3.2 One garden, straight on: his small house, painted (cut-garden.py), grey now and years ago in the sun ----------------
  const GY = 560, YARDS = Object.fromEntries(Object.entries({ johnLying: '../john/lying_body', johnArms: '../john/lying_arms', johnGown: '../john/lying_gown', johnGownArms: '../john/lying_gown_arms', day: 'garden-day', night: 'garden-night', spring: 'garden-spring', tulips: 'garden-tulips', parlour: 'parlour-night', bedroom: 'bedroom-night', dusk: 'street-dusk', out: 'street-out', white: 'street-day', shop: 'workshop-full', corner: 'workshop-corner', panes: 'workshop-panes', cleared: 'workshop-cleared', row: 'street-row', far: 'street-skyline', town: 'town-dawn', cornerNow: 'parlour-window-day', cornerThen: 'parlour-window-spring', wallNow: 'parlour-wall', chairFront: 'armchair-front', chairSide: 'armchair-side', chairNear: 'armchair-near', kidyard: 'orphanage-yard', paneWinter: 'orphanage-window-winter', paneSpring: 'orphanage-window-spring', paneAutumn: 'orphanage-window-autumn', kidroom: 'orphanage-room-sun', tavern: 'tavern-room', inn: 'tavern-street-night', ward: 'infirmary-ward', springbed: 'infirmary-farewell', bedAbove: 'bedroom-above-bed', roomAbove: 'bedroom-above-room', wardAbove: 'infirmary-above', linen: 'infirmary-linen', hall: 'infirmary-corridor', office: 'infirmary-office', church: 'church' }).map(([n, file]) => { const i = new Image(); i.src = `assets/scenes/${file}.webp`; return [n, i]; }));
  const has = i => i.complete && i.naturalWidth > 0;
  // Pictures are drawn with 'medium' smoothing everywhere: 'high' looks the same when one is made smaller, and costs some 3 ms a time when a window wider than the picture makes it larger.
  function picture(c, n, x, y, w, h) { if (has(YARDS[n])) { c.imageSmoothingQuality = 'medium'; c.drawImage(YARDS[n], x, y, w, h); } }
  function yard(c, n, bare) { flat(box(-60, -60, W + 120, H + 120), bare); if (has(YARDS[n])) { c.imageSmoothingQuality = 'medium'; c.drawImage(YARDS[n], 0, 0, W, H); } } // the beds in them are empty: the game grows its own flowers
  // What stands in the room: behind the curtains and the bars of the painted window
  const PANE = [[646, 242], [756, 242], [775, 300], [789, 352], [785, 375], [776, 453], [628, 453], [620, 375], [613, 352], [630, 300]].map(q => q.map(v => v * 1280 / 1300)), BARS = [[685, 237, 11, 210], [592, 337, 195, 12]];
  function yardPart(c, n, x, y, w, h) { const i = YARDS[n], k = i.naturalWidth / W; if (has(i)) { c.imageSmoothingQuality = 'medium'; c.drawImage(i, x * k, y * k, w * k, h * k, x, y, w, h); } } // one piece of the picture again, over what was drawn on it
  function indoors(c, n, draw) { clipTo(poly(PANE), draw); BARS.forEach(q => yardPart(c, n, ...q)); }
  const toyBoard = paint(function (c, x = 640, y = 303, s = 1) { // the toymakers' board: the one in the picture of the street, with their horse and their two soldiers on it
    c.save(); c.translate(x, y); c.scale(s, s); c.translate(-640, -303); clipTo(poly([[557, 290], [592, 288], [622, 279], [640, 277], [658, 279], [690, 288], [723, 289], [723, 325], [557, 326]]), () => yardPart(c, 'dusk', 550, 270, 180, 60)); flat(smooth([[564, 294, 1], [604, 293], [640, 286], [676, 293], [716, 294, 1], [716, 319, 1], [564, 319, 1]]), 'rgba(226,196,140,.72)');
    PAINT.horse(640, 309, 0.24, 1); PAINT.peg(590, 317, 0.44, '#e4604a', '#9c3327', 1); PAINT.peg(690, 317, 0.44, '#e4604a', '#9c3327', -1); c.restore();
  });
  const garden = paint(function (c) { // now: snow, a few shoots, her chair empty behind the pane, and his outside
    const G = state.day.garden, d3 = isDay3(), Y = GARDEN.gy, fx = GARDEN.fx, fy = GARDEN.fy, pour = ease(G.pour || 0), sat = G.mode === 'sit' && G.mt > 0.3 || ['look', 'toher', 'end'].includes(G.mode), wet = ease(Math.min(1, G.grow * 2));
    c.save(); camApply(c, G.cam.x, G.cam.y, G.cam.z, W); yard(c, 'day', '#c3cfda'); cool(c, tune.lonelyChair * 0.7);
    if (G.mode === 'toher') warmLight(c, GARDEN.hers.x, GARDEN.hers.y + 78, 200, 0.4 * near01(G.mt, 0.4, tune.toHerTime), '255,214,140');
    if (wet > 0) flat(ell(fx + 2, fy, 62 * wet, 13 * wet), 'rgba(52,38,42,.5)'); // the wet soil
    for (let i = 0; i < Math.min(26, (G.x - 500) / 34); i++) flat(ell(508 + i * 34, Y + 1 + (i % 2) * 5, 9, 3), '#a9bccc'); // his prints, from where the flags end
    for (const i of [2, 4, 6, 8, 10, 12, 1, 3, 5, 7, 9, 11, 13]) { // the even ones in the back row, then the front row. The shoots: few on Day 2, more on Day 3; the one he waters only trembles under the water
      if (!d3 && ![3, 4, 7, 10, 11].includes(i)) continue;
      const x = GARDEN.x0 + i * GARDEN.dx, y = fy - (i % 2 ? 0 : GARDEN.back), focus = i === 7, q = focus ? ease(G.grow) : 0, h = d3 ? (focus ? 40 : 28 + hash(i, 91) * 18) : (focus ? 18 : 14 + hash(i, 91) * 8), nod = focus ? Math.sin(state.t * 9) * 0.07 * pour : 0;
      if (focus && q < 1) flat(ell(x, y + 2, 25 * (1 - q), 7 * (1 - q)), '#d3dde7'); c.save(); c.translate(x, y); c.rotate(nod); sprout(c, 0, 0, h, d3 && focus ? 0.6 : d3 && i % 5 === 2 ? 0.5 : 0);
      if (q > 0.3) [[-0.27, 0.72], [0.2, 0.6], [0.14, 0.95]].forEach(([a, b]) => flat(ell(a * h, -b * h, 1.5 * near01(q, 0.3, 0.6), 1.9 * near01(q, 0.3, 0.6)), '#e4f1f7')); c.restore(); // the snow round it melts and the water stays on its leaves: it does not grow while he looks
    }
    const rig = tune.rig, j = rig ? G.j || RIG.garden(G, 0) : null, cy = Y + (rig ? (96 - GARDEN.seat) * 1.14 : 0), down = rig ? sat && (G.mode !== 'sit' || G.mt > 1.35) : sat; flat(ell(GARDEN.his, Y + 1, 56, 7), 'rgba(110,130,152,.35)'); woodChair(c, GARDEN.his, Y, 1.14, rig ? GARDEN.seat : 96);
    if (!down) flat(smooth([[GARDEN.his - 46, cy - 108, 1], [GARDEN.his - 30, cy - 115], [GARDEN.his + 24, cy - 115], [GARDEN.his + 44, cy - 108, 1]]), SNOW); flat(smooth([[GARDEN.his + 32, cy - 225, 1], [GARDEN.his + 39, cy - 232], [GARDEN.his + 46, cy - 225, 1]]), SNOW);
    if (G.can) wateringCan(c, GARDEN.bedX + 60, Y + 2 - 63 * 1.09, 1.09);
    if (G.x > -60) { // John: in from the left with his can, to the bed, then onto the plain chair, turned to her window
      const col = johnCol(tune.johnGrey);
      if (rig) RIG.paint(c, j, { col, face: true, moustache: true, shut: blink() || G.mode === 'end' && G.bow > 0.75 }, G.can ? null : (h, tilt) => wateringCan(c, h[0], h[1], RIG.CAN, tilt, G.pour > 0.6 ? 1 : 0, fy));
      else if (sat) johnSit(c, GARDEN.his, Y - 104, Y, 250, -1, { stoop: (G.bow || 0) * 0.22 });
      else { const w = G.can ? null : [G.x + lerp(23, 68, pour), Y - lerp(123 + Math.sin(G.ph * 2) * 2, 152, pour)]; if (w) wateringCan(c, w[0], w[1] + 3, 1.09, 0.6 * pour, G.pour > 0.6 ? 1 : 0, fy); person(c, { x: G.x, y: Y, h: 250, f: 1, ph: G.ph, moving: G.moving, bend: 0.3 * pour, col, face: true, moustache: true, stoop: tune.johnStoop, t: state.t, reach: w }); }
    }
    const q = '110,116,124'; if ((G.mode === 'walk1' && G.x <= GARDEN.inX + 38 || G.mode === 'walk2' && G.mt < 9 && G.x <= GARDEN.bedX + 2) && !held()) invite(c, G.x + 60, Y - 130, 150, q);
    if (G.mode === 'idle') invite(c, fx, fy - 12, 70, '170,170,150'); if (G.mode === 'tend' && !held() && G.grow < 1) invite(c, fx, fy - 12, 90, q); if (G.mode === 'look' && G.look < 0.03 && !held()) invite(c, GARDEN.hers.x - 30, GARDEN.hers.y + 38, 130, '120,126,136');
    c.restore(); snowfall(c, 50, 30, 0.7); softVignette(c, 0.1 + 0.12 * ease(G.look));
  });
  const bulbs = paint(function (c, t) { // the same window in sunlight, with her in it
    const S = sub('bulbs'), am = S.m === 'arrive' ? S.mt : 99, back = near01(am, 1.6, tune.bulbsArrive);
    c.save(); camApply(c, lerp(lerp(GARDEN.hers.x, 640, back), 690, S.push), lerp(lerp(GARDEN.hers.y, 372, back), 410, S.push), lerp(lerp(tune.toHerZoom, 1.06, back), 1.16, S.push), W); // it opens on her chair, where the garden left it, and draws back
    const look = ['go', 'dig', 'drop', 'cover', 'glow'].includes(S.m) ? 1 : S.m === 'wait' && S.n ? (S.mt < 1.2 ? 1 : 0) : 0, ma = clamp((am - 1.4) / tune.maryWalk, 0, 1), sit = near01(am, 1.4 + tune.maryWalk, 2.1 + tune.maryWalk); // she walks in from the left of the room, slowly, and sits down
    yard(c, 'spring', '#c9d984'); indoors(c, 'spring', () => { const cx = 714, wy = 460, k = 0.6; armchair(c, cx, wy, k); const wx = lerp(560, cx, ma); if (ma > 0 && sit < 1) { c.save(); c.globalAlpha = 1 - sit; person(c, { id: 'maryW', x: wx, y: wy, h: 146, f: 1, ph: 0, moving: ma < 1, skirt: true, lady: true, who: JOHN_ART.as('maryArt'), face: true, smile: true, young: true, belly: 1.3, stoop: -0.05, col: WIFE_COL, reach: [wx + 22, wy - 79] }); c.restore(); } if (sit > 0) { c.save(); c.globalAlpha = sit; wifeSeated(c, cx, wy, k, S.m === 'glow' ? near01(S.mt, 0.8, 2) : 0, look); c.restore(); } });
    [572, 602].forEach((y, r) => { for (let i = 0; i < 14; i++) { const x = 534 + i * 27 + r * 13 + hash(i, 71 + r) * 6; if (x > 898 || r && BULB_X.some(q => Math.abs(q - x) < 34)) continue; tulip(c, x, y + hash(i, 73) * 4, 48 + r * 6 + hash(i, 75 + r) * 13, 0.7 + r * 0.1, Math.sin(state.t * 0.8 + i * 0.7 + r) * 0.1); } }); // the bed is already in flower, with three places left
    c.save(); c.translate(0, BULB_Y - 640); // drawn round a bulb at 640
    BULB_X.forEach((x, i) => { const cur = i === S.n && ['dig', 'drop', 'cover'].includes(S.m), hk = S.hole * (1 - S.fill); flat(ell(x, 640, 27, 9), '#744a34');
      if (cur) { flat(ell(x, 641, 22 * hk, 9 * hk), '#4a2e26'); flat(smooth([[x + 36 - 22 * hk, 643], [x + 36 - 8 * hk, 643 - 15 * hk], [x + 36 + 10 * hk, 643 - 13 * hk], [x + 36 + 23 * hk, 643], [x + 36, 643 + 5 * hk]]), '#6b4330'); // the hole, and the soil beside it
        if (S.bulb > 0 && S.fill < 0.85) { const by = lerp(590, 637, ease(S.bulb)); clipTo(box(x - 40, 0, 80, 643), () => { const p = smooth([[x - 9, by + 4], [x - 7, by - 5], [x, by - 17, 1], [x + 7, by - 5], [x + 9, by + 4], [x, by + 9]]); flat(p, '#a86c3c'); light(p, '#e0a468', L(x - 8, 0, x + 8, 0, [0, 0], [0.5, 0.45], [1, 1]), 5); }); } }
      const up = i < S.n ? 1 : cur ? S.fill : 0; if (up > 0) { flat(smooth([[x - 27, 643], [x - 15, 643 - 9 * up], [x + 2, 643 - 12 * up], [x + 17, 643 - 8 * up], [x + 27, 643], [x, 648]]), '#6b4330'); flat(smooth([[x - 14, 643 - 5 * up], [x + 2, 643 - 11 * up], [x + 17, 643 - 6 * up], [x + 4, 643 - 5 * up]]), '#8f6044'); } }); // a little mound of fresh soil, and nothing to see yet
    c.restore();
    const G = '130,104,56'; if (S.m === 'wait' || (S.m === 'drop' && !S.bulb)) invite(c, BULB_X[S.n], BULB_Y - 10, 90, G); if ((S.m === 'dig' && S.hole < 0.05) || (S.m === 'cover' && S.fill < 0.05 && S.mt > 0.2)) invite(c, BULB_X[S.n] + (S.m === 'cover' ? 36 : 0), BULB_Y - 4, 70, G);
    // he goes down on his knees to plant, as he will for the rest of his life
    const dn = ease(clamp(S.bend, 0, 1)) * 80, dig = S.m === 'dig' || S.m === 'cover', bx = BULB_X[Math.min(S.n, 2)]; c.save();
    if (tune.rig) person(c, { id: 'planter', who: JOHN_ART.as('youngArt'), x: S.x, y: 668, h: 250, f: S.m === 'glow' && S.mt > 0.5 ? -1 : 1, moving: true, kneel: ease(S.bend), face: true, smile: true, young: true, col: YOUNG_COL, reach: S.bend > 0.6 && ['dig', 'drop', 'cover'].includes(S.m) ? [bx - 6 + (dig ? Math.sin(state.t * 8) * 7 : 0) + (S.m === 'cover' ? 14 : 0), BULB_Y - (S.m === 'drop' && S.bulb ? 24 : 8)] : null, reach2: JOHN_ART.who() && S.bend > 0.6 && ['dig', 'drop', 'cover'].includes(S.m) ? [bx - 30, BULB_Y + 22] : null }); // his other hand on the edge of the bed
    else {
    if (dn > 40) { flat(limb([[S.x + 6, 657, 12], [S.x - 32, 659, 9], [S.x - 58, 660, 6.6]], 1), '#4d4034'); flat(smooth([[S.x - 54, 653, 1], [S.x - 70, 654], [S.x - 74, 669], [S.x - 62, 670, 1]]), '#2a1f20'); } if (dn > 0.5) { c.beginPath(); c.rect(S.x - 300, 0, 800, 667); c.clip(); }
    person(c, { x: S.x, y: 668 + dn, h: 250, f: S.m === 'glow' && S.mt > 0.5 ? -1 : 1, ph: S.ph, moving: (S.m === 'go' && S.mt < 0.55) || (S.m === 'arrive' && S.x > 251 && S.x < 459), bend: S.bend * 0.6, t: 0, face: true, smile: true, young: true, col: YOUNG_COL, stoop: 0.03, reach: dn > 60 && S.n < 3 ? [bx - 6 + (dig ? Math.sin(state.t * 8) * 7 : 0) + (S.m === 'cover' ? 14 : 0), BULB_Y - (S.m === 'drop' && S.bulb ? 24 : 8)] : null }); } c.restore();
    beam(c, [[880, -20], [1180, -20], [640, H + 20], [140, H + 20]], 'rgba(255,220,140,0.09)'); c.restore(); veil(c, 'rgba(255,205,120,0.14)'); softVignette(c, 0.08);
  });

  // ---- D3.3 The clouds, from inside, beside her --------------------------------------------------------------------
  const clouds = paint(function (c, t) {
    const S = sub('clouds'), lit = 1 - S.cover, ill = S.ill, T = state.t, over = S.cover * (0.5 + ill * 0.5), e = near01(S.m === 'end' ? S.mt : 0, 0.3, 4), VX = 562, VY = 72, VW = 656, VH = 456;
    c.save(); camApply(c, lerp(640, 560, e), 360, 1.04 + 0.2 * e, W); const wl = box(-20, -20, W + 40, 620); flat(wl, mix('#e2b478', '#a99c98', over)); light(wl, mix('#ffe2ac', '#c3b8b2', over), R(890, 300, 60, 760, [0, 1], [0.5, 0.5], [1, 0]), 3); c.fillStyle = 'rgba(255,248,226,.13)'; for (let x = 6; x < W; x += 60) c.fillRect(x, -20, 28, 620);
    const fl = box(-20, 592, W + 40, 160); flat(fl, mix('#b57a48', '#857470', over)); flat(box(-20, 580, W + 40, 13), mix('#fff3d6', '#c9c4c2', over)); planks(c, 0, W, 596, H + 30, 90, 'rgba(110,66,40,.3)');
    slab(VX - 24, VY - 24, VW + 48, VH + 48, mix('#d9ab70', '#8f8580', over), 0); const p = box(VX, VY, VW, VH);
    clipTo(p, () => { flat(p, mix('#7fc0dc', '#7c879a', over)); light(p, mix('#fff3d0', '#b3bac2', over), L(0, VY, 0, 420, [0, 0], [0.5, 0.45], [1, 1]), 3); PAINT.glow(920, 180, 190, 0.7 * lit + 0.1); flat(ell(920, 180, 46, 46), mix('#fff6cc', '#dfe0dc', over));
      flat(smooth([[540, 380, 1], [680, 342], [860, 372], [1040, 338], [1240, 372, 1], [1240, 440, 1], [540, 440, 1]]), mix('#a9cf8a', '#83918f', over)); // the hills behind the town
      [[572, 96], [690, 74], [1112, 104]].forEach(([x, h], i) => { const q = slab(x, 400 - h, 96, h, mix('#d59a72', '#8f8580', over), 0); side(q, x, x + 96, mix('#f2c79a', '#a89f9a', over), 0.7); flat(poly([[x - 9, 403 - h], [x + 48, 362 - h], [x + 105, 403 - h]]), mix('#b85f44', '#6f6468', over)); flat(box(x + 38, 424 - h, 18, 24), mix('#7a94a4', '#5f6a78', over)); });
      const gr = box(540, 394, 700, 150); flat(gr, mix('#9dbb62', '#7c8a72', over)); light(gr, mix('#c9d984', '#97a186', over), L(0, 394, 0, 528, [0, 1], [0.5, 0.45], [1, 0]), 3); flat(smooth([[606, 456], [620, 450], [1170, 450], [1186, 456], [1232, 522], [1214, 532], [576, 532], [560, 522]]), mix('#8a5a3e', '#62504c', over));
      for (let i = 0; i < 12; i++) tulip(c, 620 + i * 50, 486 + (i % 2) * 22, 44 + (i % 3) * 6, 0.62, Math.sin(T + i) * 0.1);
      person(c, { id: 'garden', who: JOHN_ART.as('youngArt'), x: 850, y: 522, h: 150, f: -1, ph: 0, bend: 0.42 + 0.12 * Math.sin(T * 1.3), t: T, face: true, smile: ill < 0.5, young: true, col: YOUNG_COL });
      const off = (1 - S.cover) * 640; CLOUD_AT.forEach(([x, y, s, d], i) => cloud(c, x + d * off + Math.sin(T * 0.3 + i * 2) * 10, y + Math.sin(T * 0.4 + i) * 5, s * (1 + ill * 0.22), mix('#98a4ba', '#4f5a72', ill), mix('#dfe5ee', '#7d879c', ill)));
      if (S.cover > 0.3) { c.fillStyle = `rgba(70,82,110,${0.2 * S.cover * (0.5 + ill)})`; c.fillRect(VX, VY, VW, VH); } });
    const F = mix('#fffaf0', '#c9c8ca', over); line([[890, VY], [890, VY + VH]], 10, F); line([[VX, 300], [VX + VW, 300]], 7, F); flat(poly([[524, 544], [1256, 544], [1266, 568], [514, 568]]), F); flat(poly([[514, 568], [1266, 568], [1258, 576], [522, 576]]), mix('#c99a62', '#7d7472', over));
    beam(c, [[562, 90], [562, 528], [60, H + 20], [-40, 330]], `rgba(255,216,140,${0.03 + 0.12 * lit})`); // the light that reaches her
    // she, in her armchair, turned to the window
    const bk = smooth([[56, 760, 1], [40, 420], [58, 270], [112, 232], [176, 240], [212, 300], [228, 760, 1]]); flat(bk, '#7a4658'); light(bk, '#b0707c', L(60, 0, 220, 0, [0, 0], [0.5, 0.4], [1, 1]), 4, 0.7);
    const C = PEOPLE.mary.cols({ coat: mixc('#7fa9ad', '#8d9a9c', ill * 0.6), skin: mixc('#f6d0b4', '#e6dfda', ill), hair: mixc('#b5703a', '#94705a', ill) }, ill), thin = 1 - 0.12 * ill, q = C.coat, dk = mix(q, '#33455c', 0.42), lt = mix(q, '#fff0cc', 0.42 * (1 - ill * 0.8)), dip = ill * 9;
    const pen = [380 + Math.sin(T * 2.4) * 3 * (1 - ill), 566], her = JOHN_ART.who() && JOHN_ART.seated(c, { x: 236, y: 582, floor: 900, knee: [46, 3], h: 640, near: pen, far: [352, 590], lean: 0.06 + ill * 0.06, look: 0.06 + ill * 0.16, belly: 1, ill });
    if (!her) {
    c.save(); c.translate(262, 930); c.scale(thin, 1); // her dress in one piece: her back, the child she is carrying, her lap
    const dr = smooth([[2, -546 + dip], [-30, -536 + dip], [-52, -496], [-50, -440], [-38, -392], [-52, -340], [-56, -240, 1], [236, -240, 1], [246, -306], [214, -344], [150, -350], [112, -346], [122, -384], [112, -424], [78, -452], [46, -464], [56, -490 + dip], [46, -522 + dip], [26, -544 + dip]]);
    flat(dr, q); light(dr, dk, L(-62, 0, 52, 0, [0, 1], [0.5, 0.5], [1, 0]), 2.5, 0.85); clipTo(dr, () => {
      light(ell(58, -398, 66, 62), lt, R(80, -424, 4, 62, [0, 1], [0.5, 0.5], [1, 0]), 1.5, 0.45); light(box(90, -352, 170, 120), lt, L(0, -350, 0, -290, [0, 1], [0.5, 0.42], [1, 0]), 3, 0.5);
      flat(smooth([[-6, -338], [50, -334], [122, -352], [104, -330], [40, -316], [-10, -322]]), mix(q, dk, 0.6)); // where her belly rests on her lap
      flat(smooth([[-70, -464], [0, -458], [84, -474], [84, -460], [0, -443], [-70, -450]]), C.sash); [[[-30, -436], [-20, -400], [-34, -356]], [[2, -436], [8, -414], [4, -392]], [[150, -340], [190, -322], [204, -290]]].forEach(l => line(l, 3, mix(q, dk, 0.5))); });
    flat(limb([[4, -522 + dip, 18], [8 + ill * 6, -552 + dip, 14.5], [10 + ill * 10, -574 + dip, 15.5]]), mix(C.skin, '#b3603f', 0.26 * (1 - ill * 0.6))); flat(smooth([[-20, -546 + dip], [24, -552 + dip], [42, -526 + dip], [24, -504 + dip], [2, -514 + dip], [-26, -522 + dip]]), '#fffaf0');
    c.save(); c.translate(11 + ill * 13, -596 + dip); c.scale(3.76, 3.76); c.rotate(0.04 + ill * 0.12); PEOPLE.mary.head(C); c.restore(); c.restore();
    }
    flat(poly([[338, 566], [470, 540], [488, 590], [352, 618]]), '#8a5636'); flat(poly([[345, 566], [404, 554], [418, 604], [357, 612]]), '#fffdf4'); flat(poly([[406, 554], [466, 543], [481, 588], [420, 603]]), '#f0e8d4'); for (let i = 0; i < 5; i++) { line([[353 + i * 2, 573 + i * 7], [398 + i * 2 - (i === 4 ? 18 : 0), 564 + i * 7]], 1.6, '#9aa2b2'); if (i < 2) line([[414 + i * 2, 562 + i * 7], [458 + i * 2, 553 + i * 7]], 1.6, '#9aa2b2'); } // her notebook, open on her knee
    if (her) { her.near(); line([[pen[0] + 4, pen[1] + 14], [pen[0] + 26, pen[1] - 32]], 3.6, '#4a342e'); } else {
    const hx = 262 + 124 * thin, wob = Math.sin(T * 2.4) * 3 * (1 - ill); c.save(); c.translate(262, 930); c.scale(thin, 1); { const k = 3.76, S = [2 / k, (-498 + dip) / k], [el, hd] = RIG.two(S, [((hx - 262) / thin + wob) / k, -352 / k], 28, 27, -1); c.scale(k, k); PEOPLE.mary.arm(S, el, hd, C, false); } c.restore(); line([[hx + 8 + wob, 588], [hx + 34 + wob, 540]], 3.6, '#4a342e'); } // and the pen
    const ar = smooth([[84, 780, 1], [84, 640], [104, 610], [360, 606], [402, 626], [404, 780, 1]]); flat(ar, '#94586a'); light(ar, '#c08490', L(0, 606, 0, 720, [0, 1], [0.5, 0.36], [1, 0]), 4, 0.8); flat(ell(378, 640, 23, 27), '#7a4658'); flat(ell(378, 640, 11, 13), '#b0707c');
    const kn = poly([[232, 600], [326, 598], [336, 700], [324, 710], [310, 700], [296, 710], [282, 700], [268, 710], [254, 700], [240, 708]]); flat(kn, '#3f7f9f'); clipTo(kn, () => { for (let q = 0; q < 6; q++) line([[226, 616 + q * 17], [342, 612 + q * 17]], 5, '#326b88'); }); line([[214, 612], [346, 588]], 4, '#efe4c8'); line([[218, 590], [342, 616]], 4, '#efe4c8'); line([[330, 640], [400, 690], [452, 662]], 2.4, '#3f7f9f'); flat(ell(470, 664, 27, 27), '#3f7f9f'); flat(ell(478, 656, 15, 15), '#79b2c9'); [0, 1, 2].forEach(q => line([[452 + q * 8, 678 - q * 2], [470 + q * 6, 668 - q * 4], [482 + q * 5, 650 - q * 2]], 1.6, '#28566f')); // the scarf, half knitted, over the arm of her chair
    cool(c, ill * tune.lonelyClouds * (0.9 + 0.3 * S.cover)); if (S.m === 'push' && S.p < 0.15) invite(c, 920, 190, 210, '110,116,130'); c.restore(); softVignette(c, 0.06 + 0.16 * ill);
  });

  // ---- D3.4 The sign comes down -----------------------------------------------------------------------------------------
  const sign = paint(function (c) { // the whole street grey; the board they are taking down is the last warm thing in it
    const S = sub('sign'), T = state.t, n = S.n, near = near01(S.m === 'look' ? S.mt : 9, 1, tune.signLook), bx = 860, by = 236;
    const GY = 560, z = lerp(1.2, 1.4, near); c.save(); camApply(c, lerp(610, 612, near), H - H / 2 / z, z, W); yard(c, 'white', '#a3acb8'); // the street of assets/scenes by day, nothing lit; the paler brick is where the board was
    flat(box(452, 390, 84, 171), '#2c303a'); light(box(452, 390, 84, 171), '#4a515e', L(0, 390, 0, 561, [0, 0], [1, 1]), 3, 0.7); flat(poly([[536, 390], [562, 384], [562, 567], [536, 561]]), '#4a4440'); // the door stands open on an empty room
    cool(c, tune.lonelySign * 0.5);
    c.save(); c.translate(640, 568); c.scale(0.75, 0.75); c.translate(-bx, -GY - 8); // the two men and their ladders
    const ladder = x => { [[x - 18, x - 6], [x + 24, x + 32]].forEach(([a, q]) => line([[a, GY + 8], [q, 190]], 7, '#5f5a5c')); for (let y = 216; y < GY; y += 34) line([[x - 12 - (y - 190) * 0.02, y], [x + 30, y]], 5, '#77706e'); };
    const man = (x, sgn, i) => { const hit = S.m === 'strike' && ((n - (S.out ? 1 : 0)) % 2 === i) ? Math.sin(clamp(S.mt / 0.5, 0, 1) * Math.PI) : 0.12 + 0.1 * Math.sin(T * 6 + i * 2), hx = x + 6 + sgn * lerp(34, 54, hit), hy = lerp(238, 266, hit), o = { id: 'nail' + i, x: x + 6, y: 408, h: 196, f: sgn, col: manCol(i) };
      person(c, { ...o, ph: 0, t: T, face: false, hat: i % 2 ? 'cap' : 'bowler', noArm: true }); line([[hx, hy], [hx + sgn * 13, hy - 30]], 5, '#8a6a52'); flat(poly([[hx + sgn * 13 - 14, hy - 42], [hx + sgn * 13 + 14, hy - 40], [hx + sgn * 13 + 14, hy - 27], [hx + sgn * 13 - 14, hy - 28]]), '#3f4854'); armOver(c, o, [hx, hy]); };
    const LX = [bx - 164, bx + 128]; LX.forEach(x => ladder(x)); c.restore();
    // the board: nail by nail it hangs by less
    const rot = [0, 0.012, 0.035, 0.34, 0.1][n], r0 = S.m === 'strike' && S.out ? lerp([0, 0, 0.012, 0.035, 0.34][n], rot, near01(S.mt, 0.26, 0.6)) : rot, sway = n === 3 ? Math.sin(T * 1.6) * 0.025 : 0, KX = 0.4, KY = 0.4;
    c.save(); c.translate(640, 303); c.scale(KX, KY); if (n >= 3) { const k = S.drop; c.translate(196, 34 + k * 520); c.rotate(lerp(-r0 - sway, -0.06, k)); c.translate(-196, -34); } else c.rotate(r0);
    toyBoard(c, 0, 0, 1 / KX); NAILS.forEach(([x, y], i) => { if (i < n) flat(ell(x, y, 6, 6), '#4a3228'); else { flat(ell(x, y, 8, 8), '#59636f'); flat(ell(x + 2, y - 2, 3.6, 3.6), '#dfe5ea'); } }); c.restore();
    c.save(); c.translate(640, 568); c.scale(0.75, 0.75); c.translate(-bx, -GY - 8); man(LX[0], 1, 0); man(LX[1], -1, 1); c.restore();
    if ((S.m === 'strike' && S.out) || (S.m === 'frag' && S.mt < 0.5)) { const q = S.m === 'strike' ? S.mt - 0.26 : S.mt + 0.34, [nx, ny] = NAILS[n - 1]; c.save(); c.translate(640 + nx * 0.4 + q * 30 * Math.sign(nx), 303 + ny * 0.4 - q * 45 + q * q * 400); c.scale(0.7, 0.7); c.rotate(q * 9); line([[-8, 0], [8, 0]], 3.4, '#59636f'); flat(ell(-8, 0, 3, 5), '#59636f'); c.restore(); }
    person(c, { id: 'watch', x: 232 + (S.x - 210) * 0.5, y: 692, h: 184, f: 1, ph: S.ph, moving: S.mv, col: johnCol(tune.johnGrey), face: true, moustache: true, stoop: lerp(tune.johnStoop, 0.02, near) }); // for once he looks up
    c.restore(); snowfall(c, 50, 30, 0.75); softVignette(c, 0.14);
  });

  // ---- D3.5 and D3.6 The workshop being emptied ----------------------------------------------------------------------------
  function crate(x, y, w, h) { const p = slab(x, y - h, w, h, '#8f7058', 0); side(p, x + w, x, '#b8967a', 0.7); for (let q = 1; q < 3; q++) line([[x + 2, y - h + h * q / 3], [x + w - 2, y - h + h * q / 3]], 2.4, '#6b5244'); [x, x + w - 11].forEach(a => flat(box(a, y - h, 11, h), '#a5846a')); flat(box(x, y - h, w, 4), '#c9a98c'); }
  const shopRoom = paint(function (c, t, o = {}) { // g: how much of the old afternoon has come back
    const g = o.warm || 0; yard(c, 'cleared', '#8d877c'); if (g) { c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = `rgba(255,190,90,${0.75 * g})`; c.fillRect(-60, -60, W + 120, H + 120); c.restore(); }
    cool(c, tune.lonelyCleared * 0.5 * (1 - g));
    if (o.props) o.props(crate); else { PAINT.peacock(345, 566, 0.9, 0.1); crate(280, 612, 130, 76); PAINT.ship(520, 562, 0.8, 0.2); crate(450, 606, 140, 70); } PAINT.soldier(662, 568, 0.8); PAINT.soldier(694, 570, 0.8); crate(630, 602, 100, 50); // what still has a colour is on its way out
  });
  const cleared = paint(function (c, t) {
    const S = sub('cleared'), stop = near01(S.stop || 0, 0.2, 1.5), g = S.gold, cm = ease(S.cam), tw = S.tw, T = state.t, walkM = S.m === 'walk' || S.m === 'walk2';
    c.save(); camApply(c, lerp(lerp(S.x + 190, 960, stop), tune.memX, cm), lerp(lerp(420, 470, stop), 520, cm), lerp(lerp(1.3, 1.6, stop), tune.memZoom, cm), W);
    const py = lerp(572, tune.memPeacockY, ease(S.lift)), done = walkM ? 3 : S.n, G = '130,104,56';
    shopRoom(c, tw, { warm: g, props: () => { // box one, the doll; box two, the peacock
      clipTo(box(0, 0, W, 580), () => ragDoll(c, 295, lerp(552, tune.memDollY, ease(S.lift)), 0.5, walkM || (S.m === 'freeze' && S.lift < 0.5) ? 3 : S.sn, S.pops)); crate(230, 612, 130, 76);
      const bird = () => { PAINT.peacock(520, py, 1, S.fan); for (let i = 0; i < done; i++) wheel(c, 520 + WHEEL_AT[i], py + 8, 9, i); }, up = py < 530; if (!up) bird(); // still in its box
      crate(450, 606, 140, 70); if (up) { const p = slab(476, py + 16, 88, 536 - py - 14, '#9a7148', 0); side(p, 476, 564, '#c99b6a', 0.7); flat(box(470, py + 12, 100, 8), '#d9ab74'); bird(); } // up on a block on the lid, to work on it
      if (S.m === 'make') for (let i = S.n; i < 3; i++) { c.save(); c.setLineDash([3, 4]); c.lineCap = 'round'; c.strokeStyle = 'rgba(255,250,226,.95)'; c.lineWidth = 2; c.beginPath(); c.arc(520 + WHEEL_AT[i], py + 8, 9, 0, 7); c.stroke(); c.restore(); } } }); // where each wheel goes
    const yo = S.yo; // the two men, and who they were
    if (yo < 1) { c.save(); c.globalAlpha = 1 - yo; faceless(c, 180, 618, 226, 1, 0, tw, { bend: 0.4 + 0.06 * Math.sin(tw * 2) }); faceless(c, 640, 612, 222, -1, 1, tw, { bend: 0.36 + 0.05 * Math.sin(tw * 5) }); c.restore(); }
    if (yo > 0) { c.save(); c.globalAlpha = yo; const live = S.m === 'stitch', sx = 262 + (live ? Math.sin(T * 5) * 5 : 0), sy = tune.memDollY + 30;
      person(c, { id: 'maryS', who: JOHN_ART.as('maryArt'), x: 186, y: 618, h: 230, f: 1, ph: 0, bend: 0.2, t: T, skirt: true, lady: true, face: true, smile: true, young: true, col: WIFE_COL, reach: [sx, sy] }); person(c, { id: 'johnS', who: JOHN_ART.as('youngArt'), x: 634, y: 612, h: 236, f: -1, ph: 0, bend: 0.24, t: T, face: true, smile: true, young: true, col: YOUNG_COL, reach: [566, py + 10] });
      if (live) line([[sx + 4, sy - 4], [sx + 22, sy - 16]], 2, '#dfe5ea'); c.restore(); } // her needle
    if (S.m === 'make' || (S.m === 'done' && S.mt < 0.1)) for (let i = S.n; i < 3; i++) { // the loose wheels, and the one on its way
      const [lx, ly] = WHEEL_FROM[i], k = ease(S.w[i]), x = lerp(lx, 520 + WHEEL_AT[i], k), y = lerp(ly, py + 8, k) - Math.sin(k * Math.PI) * 26; if (k < 0.05) flat(ell(x + 2, y + 8, 10, 3), 'rgba(80,46,30,.35)'); wheel(c, x, y, 9, i); if (i === S.n && S.w[i] < 0.05 && !S.lock) { invite(c, lx, ly, 46, G); invite(c, 520 + WHEEL_AT[i], py + 8, 22, G); } }
    if (S.m === 'stitch' && S.sn < 3) invite(c, 295, tune.memDollY - 6, 46, G); if (S.m === 'windup' && S.wd < 0.05 && S.mt > 0.3) invite(c, 520, py - 14, 56, G);
    if (g > 0) { [[92, 160], [344, 160], [582, 158]].forEach(([x, w]) => beam(c, [[x, 120], [x + w, 120], [x + w + 200, 700], [x + 120, 700]], `rgba(255,214,130,${(0.07 * g).toFixed(3)})`)); for (let i = 0; i < 18; i++) flat(ell(80 + (hash(i, 31) * 760 + T * 9 * (0.4 + hash(i, 32))) % 760, 330 + hash(i, 33) * 300 + Math.sin(T * 0.6 + i) * 8, 1.6, 1.6), `rgba(255,250,220,${0.7 * g})`); }
    if (S.m === 'drain') lonely(c, tune.lonelyCleared * 0.8 * g, { hole: [tune.memX, 520, Math.max(2, lerp(560, 0, ease(S.drain)))] }); // from the edges in
    flat(poly([[984, 482], [1040, 482], [1048, 492], [978, 492]]), '#fbf6ea'); flat(poly([[978, 492], [1048, 492], [1048, 495], [978, 495]]), '#c3b8a6'); PAINT.soldier(1086, 494, 0.6, { faded: true, key: true }); // the letter, and the old soldier
    person(c, { id: 'cleared', x: S.x, y: 640, h: 262, f: S.face, ph: S.ph, moving: S.mv, col: johnCol(tune.johnGrey), face: true, moustache: true, stoop: tune.johnStoop }); // he stays as he is
    if (!S.mv && S.x < 92 && S.m === 'walk') invite(c, S.x, 560, 130, '110,116,124'); c.restore(); softVignette(c, 0.16 - 0.08 * g);
  });

  // ---- D3.6 The letter, and what it does ---------------------------------------------------------------------------------------
  function paperBall(c, x, y, r, k, rot) { // k: 0 the open sheet, 1 a tight ball
    c.save(); c.translate(x, y); c.rotate(rot); const n = 22, e = Math.pow(k, 0.7), P = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + 0.07, cs = Math.cos(a), sn = Math.sin(a), q = 1 / Math.max(Math.abs(cs) / 390, Math.abs(sn) / 285), b = r * (0.86 + 0.28 * hash(i, 51)), j = 1 - 0.3 * Math.sin(e * Math.PI) * hash(i, 52); P.push([cs * lerp(q, b, e) * j, sn * lerp(q, b, e) * j]); }
    const p = poly(P); c.save(); c.translate(8, 14); flat(p, 'rgba(50,36,40,.25)'); c.restore(); flat(p, '#f6f0e2');
    clipTo(p, () => { if (e < 0.6) { c.save(); c.globalAlpha = 1 - e / 0.6; c.scale(1 - e * 0.5, 1 - e * 0.5); c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = `italic 25px ${FONT}`; c.fillStyle = '#2c2a33'; letterLines(c).forEach(([s, yy]) => c.fillText(s, -344, -226 + yy)); c.restore(); }
      c.globalAlpha = Math.min(1, k * 3); for (let i = 0; i < 12; i++) { const a = P[(i * 5) % n], b = P[(i * 7 + 4) % n], m = [(a[0] + b[0]) * 0.3 * hash(i, 53), (a[1] + b[1]) * 0.4 * hash(i, 54)]; flat(poly([a, m, b]), i % 2 ? 'rgba(140,128,130,.2)' : 'rgba(255,255,252,.5)'); line([a, m], 1.6, 'rgba(140,124,116,.5)'); } }); c.restore();
  }
  function drawLetter(c, S) {
    const T = state.t, cx = 640, PW = 780, TH = 190, open = !['lie', 'take'].includes(S.m), tr = S.m === 'read' ? S.read * 2.4 : S.m === 'slam' || S.m === 'crush' ? 3 : 0, sx = Math.sin(T * 43) * tr, sy = Math.cos(T * 37) * tr, J = (S.jolt || 0) * 14;
    c.save(); c.translate(Math.sin(T * 70) * J, Math.cos(T * 61) * J); const all = box(-60, -60, W + 120, H + 120); flat(all, '#94765e'); light(all, '#b8a08a', R(640, 300, 60, 760, [0, 1], [0.5, 0.5], [1, 0]), 3); c.strokeStyle = 'rgba(96,70,56,.45)'; c.lineWidth = 2.4; c.beginPath(); for (let i = -7; i <= 7; i++) { c.moveTo(640 + i * 110, -30); c.lineTo(640 + i * 150, H + 40); } c.stroke();
    for (let i = 0; i < 16; i++) { const x = hash(i, 81) * W, y = hash(i, 82) * H; line([[x, y], [x + 30 + hash(i, 83) * 50, y + 6 - hash(i, 84) * 12]], 2.4, 'rgba(96,70,56,.4)'); } cool(c, tune.lonelyLetter); // a lifetime of knife marks
    const k0 = S.fall, tot = S.m === 'cough' ? Math.sin(S.mt * 6) * 0.05 * Math.min(5, S.mt) : Math.sin(T * 40) * (S.jolt || 0) * 0.12; flat(ell(1152, 334, 44, 10), `rgba(50,36,40,${0.28 * (1 - k0)})`); c.save(); c.translate(1150 + k0 * k0 * 130, 330 + k0 * k0 * 520); c.rotate(tot + k0 * 2.1); PAINT.soldier(0, 0, 1.5, { faded: true, key: true }); c.restore(); // the old soldier, at the edge
    const H1 = HAND, SL = SLEEVE, C1 = CUFF, q1 = open ? 1 : S.take, cr = S.crush, in1 = cr * 250, HA = HAND_ART.ready(), tight = S.m === 'slam' || cr > 0 && !HA, out = HA ? 26 * (1 - cr) - 80 * Math.sin(Math.PI * cr) : 0, low = HA ? lerp(484, 566, S.m === 'take' ? 0 : near01(S.bot, -0.4, 1)) : 566; // his hands: higher while the letter is still folded
    const both = thumb => { const y = low - cr * 160 + (1 - q1) * 420 - (S.m === 'slam' ? S.slam * 120 : 0), o = { art: tight ? 'john_fist' : 'john_hold', cuff: C1, curl: tight ? 0.8 : 0.35, thumb }; hand(c, 226 + in1 + sx - out, y + sy, 1.55, -0.35, H1, SL, o); hand(c, 1054 - in1 + sx + out, y - sy, 1.55, Math.PI + 0.35, H1, SL, { ...o, flip: true }); };
    const behind = HA && !tight; if (behind && !['lie', 'throw', 'cough'].includes(S.m)) both(false); // open, the fingers are behind the sheet and the thumbs on it
    if (S.m === 'lie') { flat(box(460, 262, 380, 230), 'rgba(50,36,40,.25)'); flat(box(450, 250, 380, 230), '#efe6d2'); light(box(450, 250, 380, 230), '#fbf6ea', L(450, 480, 830, 250, [0, 0], [0.5, 0.45], [1, 1]), 3); flat(poly([[450, 250], [830, 250], [640, 388]]), '#dccfb8'); flat(poly([[456, 250], [824, 250], [640, 380]]), '#f6efdf'); flat(smooth([[620, 376], [628, 358], [648, 356], [661, 370], [656, 392], [634, 396]]), '#8f3a30'); flat(ell(642, 374, 11, 11), '#b8503f'); if (S.mt > 0.8) invite(c, 640, 370, 190, '90,92,100'); }
    else if (S.m === 'throw' || S.m === 'cough') { const k = S.fly; if (k < 1) paperBall(c, lerp(640, 1420, k), 380 - Math.sin(k * Math.PI) * 190 + k * 330, 70, 1, k * 7); }
    else if (S.crush > 0) paperBall(c, cx + sx, 365 + sy, 70, S.crush, 0);
    else {
      const rise = open ? 0 : (1 - S.take) * 420, up = S.m === 'slam' ? S.slam * 26 : 0; c.save(); c.translate(cx + sx, 360 + rise + sy - up);
      const part = (y, h, f) => { if (Math.abs(f) >= 0.02) flat(box(-PW / 2, Math.min(y, y + h * f), PW, Math.abs(h * f)), f > 0 ? '#fbf7ec' : '#ddd3c2'); };
      const words = (a, b, piv, f) => { if (f <= 0.04) return; c.save(); c.translate(0, piv); c.scale(1, f); c.translate(0, -piv); c.beginPath(); c.rect(-PW / 2, a, PW, b - a); c.clip(); c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = `italic 25px ${FONT}`; c.fillStyle = '#2c2a33'; letterLines(c).forEach(([s, y]) => c.fillText(s, -PW / 2 + 46, -226 + y)); c.restore(); };
      const f1 = Math.min(1, S.top), f2 = Math.min(1, S.bot); flat(box(-PW / 2 + 9, -TH / 2 + 12 - Math.max(0, f1) * TH, PW, TH * (1 + Math.max(0, f1) + Math.max(0, f2))), 'rgba(50,36,40,.25)');
      part(-TH / 2, TH, 1); words(-TH / 2, TH / 2, 0, 1); part(TH / 2, TH, f2); words(TH / 2, TH * 1.5, TH / 2, f2); part(-TH / 2, -TH, f1); words(-TH * 1.5, -TH / 2, -TH / 2, f1); [-1, 1].forEach(q => line([[-PW / 2, q * TH / 2], [PW / 2, q * TH / 2]], 1.6, 'rgba(150,138,120,.4)'));
      if (S.m === 'top' && S.top < -0.9) invite(c, 0, -30, 200, '90,78,56'); if (S.m === 'bot' && S.bot < -0.9) invite(c, 0, 40, 200, '90,78,56'); c.restore();
    }
    if (S.m === 'cough') { const b = near01(S.mt, 0.3, 1.1), gone = near01(S.mt, 5, 6.3), gx = 470 + gone * 40, gy = 560 + (1 - b) * 260 + gone * 240; // one hand back from his mouth, the other on the edge of the bench
      hand(c, gx, gy, 1.7, -0.75, H1, SL, { art: 'john_palm', cuff: C1, curl: 0.1 }); [[6, -6, 15], [18, 2, 8]].forEach(([x, y, r]) => flat(ell(gx + x, gy + y, r * S.blood, r * 0.8 * S.blood), '#a8322a')); hand(c, 960 + gone * 60, 640 + gone * 220, 1.6, -2, H1, SL, { art: 'john_hold', cuff: C1, curl: 0.5, flip: true });
    } else if (S.m === 'throw') { const k = near01(S.mt, 0, 0.35); hand(c, 820 + k * 150, 470 - k * 40 + near01(S.mt, 0.5, 1.2) * 300, 1.6, -0.6, H1, SL, { art: 'john_flat', cuff: C1, curl: 0.2 }); }
    else if (S.m !== 'lie') both(behind);
    if (S.m === 'read' && S.read >= 1) [226, 1054].forEach(x => invite(c, x, 566, 130, '96,100,110')); if (S.m === 'crush' && S.crush < 0.05) invite(c, 640, 365, 260, '80,70,60'); c.restore();
  }
  const letter = (c, t) => { const S = sub('letter'); blurred(c, g => drawLetter(g, S), S.blur); softVignette(c, 0.12 + S.blur * 0.05); };
  const slump = (c, t) => {
    const S = sub('slump'), k = S.k, out = near01(t, tune.slumpTime - 2.6, tune.slumpTime - 0.3);
    blurred(c, c => { c.save(); camApply(c, lerp(900, 860, k), lerp(460, 540, k), lerp(1.35, 1.75, near01(t, 0, 5)), W); shopRoom(c, t, { empty: true });
      c.save(); c.translate(640, 676); c.rotate(-1.5); PAINT.soldier(0, 12, 0.6, { faded: true, key: true }); c.restore(); flat(poly([[1136, 670], [1150, 652], [1168, 656], [1178, 670], [1164, 684], [1144, 682]]), '#efe6d6'); flat(poly([[1150, 652], [1168, 656], [1178, 670], [1158, 668]]), '#fffdf6'); // the soldier on the floor, and the letter he threw
      if (S.j) { flat(ell(S.j.x - 20 * k, 657, 60 + 80 * k, 11), 'rgba(50,46,56,.3)'); RIG.paint(c, S.j, { col: johnCol(tune.johnGrey), face: true, moustache: true, lying: true, shut: k > 0.55 || undefined }); c.restore(); return; }
      if (k > 0.5) flat(ell(860, 680, 150 * k, 13), `rgba(50,46,56,${0.3 * k})`); c.save(); c.translate(lerp(850, 972, k), lerp(652, 664, k)); c.rotate(lerp(Math.sin(t * 5) * 0.03, -1.55, k)); person(c, { id: 'slump', x: 0, y: 0, h: 262, f: 1, ph: 0, bend: lerp(0.28, 0.08, k), col: johnCol(tune.johnGrey), face: true, moustache: true, stoop: lerp(0.3, 0.12, k), t: 0, lying: k > 0.15, limp: k }); c.restore(); c.restore();
    }, lerp(tune.faintBlur * 0.45, 0.4, near01(t, 0, 1.4)) + out * tune.faintBlur);
    softVignette(c, 0.25); if (out > 0) { c.fillStyle = `rgba(20,24,36,${out})`; c.fillRect(0, 0, W, H); }
  };

  // ---- D3.7 The infirmary --------------------------------------------------------------------------------------------------------
  const GOWN = { cool: true, scarf: true, coat: '#c3ced9', legs: '#aab2be', skin: '#d3cdc7', hair: '#eef2f3', shirt: '#eef3f6' }, STEEL = '#5d6c7c';
  function nurse(c, x, y, h, f, low, grave) { // apron, bib and cap over the plain person; her arms are the scene's
    const who = JOHN_ART.as('nurseArt'), s = h / 170, st = 0.02 + low * 0.14, col = { coat: '#5f7896', legs: '#3c4656', skin: '#ecc5a8', hair: '#7a4f34', shirt: '#fbfaf5' }, o = { id: 'nurse', lady: true, moving: true, stoop: st, x, y, h, f, col, skirt: true, sh: [x + f * (1 + 54 * Math.sin(st)) * s, y - (80 + 54 * Math.cos(st)) * s] };
    if (who) { Object.assign(o, { who, grave, ph: 0, noArm: true, face: true }); o.back = (to, fist) => armOver(c, { ...o, fist }, to, true); o.front = (to, fist) => armOver(c, { ...o, fist }, to); o.body = () => person(c, o); return o; } // as on her sheet (cut-ward.py)
    o.back = to => armOver(c, o, to, true); o.front = to => armOver(c, o, to); o.body = () => { person(c, { ...o, ph: 0, noArm: true, face: true, grave: true }); const R = tune.rig, wear = (part, old, fn) => { if (R) RIG.worn(c, o, part, fn); else { c.save(); c.translate(x, y); c.scale(f * s, s); old(); fn(); c.restore(); } };
      wear('legs', () => {}, () => { const p = R ? RIG.body(o).p : null, dx = p ? p.skF - 19 - p.hip[0] : 0, ap = smooth([[-2, -97, 1], [10, -97, 1], [15, -52], [21 + dx, -14, 1], [dx * 0.8, -12, 1], [-1, -52]]); flat(ap, '#dfe6ec'); light(ap, '#ffffff', L(-2, 0, 20, 0, [0, 0], [0.5, 0.4], [1, 1]), 4); });
      wear('chest', () => { c.translate(0, -80); c.rotate(st); }, () => { flat(poly([[0, -54], [10, -54], [12, -17], [-2, -17]]), '#fbfcfc'); flat(poly([[-10, -20], [12, -20], [12, -15], [-10, -15]]), '#dfe6ec'); });
      const hx = R ? 0 : 3 + st * 30, hy = R ? 0 : -78 + st * 14; wear('head', () => { c.translate(0, -80); c.rotate(st); }, () => { flat(smooth([[hx - 17, hy - 7, 1], [hx - 17, hy - 20], [hx - 4, hy - 26], [hx + 9, hy - 19], [hx + 11, hy - 11, 1], [hx - 3, hy - 13]]), '#fbfcfc'); flat(smooth([[hx - 17, hy - 7, 1], [hx - 17, hy - 20], [hx - 8, hy - 24], [hx - 9, hy - 12, 1]]), '#d3dde6'); }); };
    return o;
  }
  function wardWall(c, Y, hi, lo, fl) { const w = box(-40, -40, W + 80, Y + 40); flat(w, hi); light(w, mix(hi, '#ffffff', 0.4), R(660, 220, 60, 720, [0, 1], [0.5, 0.5], [1, 0]), 3); const d = box(-40, Y - 190, W + 80, 190); flat(d, lo); light(d, mix(lo, '#ffffff', 0.18), L(0, Y - 190, 0, Y, [0, 1], [1, 0]), 3); flat(box(-40, Y - 197, W + 80, 9), mix(lo, '#3a4656', 0.35)); flat(box(-40, Y - 16, W + 80, 16), mix(lo, '#3a4656', 0.35)); const f = box(-40, Y, W + 80, H); flat(f, fl); light(f, mix(fl, '#ffffff', 0.3), R(700, Y + 20, 20, 560, [0, 1], [0.5, 0.5], [1, 0]), 3); c.strokeStyle = mix(fl, '#3a3a48', 0.28); c.lineWidth = 2; c.beginPath(); for (let i = -9; i <= 9; i++) { c.moveTo(640 + i * 80, Y); c.lineTo(640 + i * 180, H + 40); } c.stroke(); }
  function tallWindow(c, x, y, w, h) { slab(x - 14, y - 14, w + 28, h + 28, '#f3f6f8', 0); const p = box(x, y, w, h); flat(p, '#a9c0d3'); light(p, '#e8f0f5', L(0, y, 0, y + h, [0, 0], [0.5, 0.45], [1, 1]), 3); clipTo(p, () => { for (let i = 0; i < 16; i++) flat(ell(x + hash(i, 91) * w, y + (hash(i, 92) * h + state.t * 22 * (0.5 + hash(i, 93))) % h, 2.4, 2.4), '#ffffff'); }); line([[x + w / 2, y], [x + w / 2, y + h]], 6, '#f3f6f8'); for (let q = 1; q < 4; q++) line([[x, y + h * q / 4], [x + w, y + h * q / 4]], 5, '#f3f6f8'); flat(poly([[x - 22, y + h + 12], [x + w + 22, y + h + 12], [x + w + 28, y + h + 25], [x - 28, y + h + 25]]), '#d3dde6'); }
  // The wheelchair, of wood and cane, facing right: (x, y) the ground under the seat, roll how far its wheels have turned.
  // back: what is behind whoever sits in it; front: the near wheel and arm, over him.
  function wheelchair(c, x, y, s, f, roll, part) {
    const wd = '#7d5a40', wl = '#a67c56', wk = '#573c2c'; c.save(); c.translate(x, y); c.scale(f * s, s);
    const wheel = (wx, wy, r, n, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(wx, wy, r - w / 2, 0, 7); c.stroke(); for (let i = 0; i < n; i++) { const a = roll / r * f + i * Math.PI * 2 / n; line([[wx, wy], [wx + Math.cos(a) * (r - w), wy + Math.sin(a) * (r - w)]], w * 0.36, col); } flat(ell(wx, wy, w * 1.1, w * 1.1), col); };
    if (part === 'back') {
      flat(ell(4, 1, 74, 7), 'rgba(50,62,82,.25)'); wheel(-2, -44, 44, 10, wk, 5); wheel(50, -13, 13, 5, wk, 4);
      const b = poly([[-36, -62], [-28, -62], [-42, -166], [-51, -164]]); flat(b, wd); flat(poly([[-34, -74], [-29, -74], [-41, -156], [-46, -156]]), '#c9ad80'); line([[-46, -150], [-68, -154]], 6, wk);
      flat(poly([[-38, -70], [40, -70], [40, -59], [-38, -59]]), wd); line([[36, -62], [56, -14], [84, -12]], 6, wd);
    } else {
      line([[-42, -103], [34, -103]], 8, wl); line([[31, -100], [31, -64]], 6, wd); line([[-38, -64], [40, -64]], 7, wl); wheel(-6, -44, 44, 10, wl, 6); wheel(46, -13, 13, 5, wl, 4.4);
    } c.restore();
  }
  function lapRug(c, x, y, s, f) { c.save(); c.translate(x, y); c.scale(f * s, s); const p = smooth([[-16, -92, 1], [10, -108], [38, -119], [66, -108], [80, -66], [78, -24, 1], [50, -22, 1], [44, -60], [-14, -70, 1]]); flat(p, '#7f8fa8'); light(p, '#b3c1d2', L(-10, -100, 60, -40, [0, 1], [0.45, 0.4], [1, 0]), 4); line([[52, -30], [77, -32]], 3, '#e3ebf1'); c.restore(); }
  // John in it, in his gown and scarf, with a rug over his knees (RIG.ride)
  function riding(c, S, o, roll) { const j = S.j || RIG.ride(S, 0, o), s = o.h / 296; wheelchair(c, o.x, o.y, s, 1, roll, 'back'); RIG.paint(c, j, { col: GOWN, gown: true, face: true, moustache: true, lying: true }); lapRug(c, o.x, o.y, s, 1); wheelchair(c, o.x, o.y, s, 1, roll, 'front'); return [o.x - 66 * s, o.y - 154 * s]; }
  function ironBed(c, x, y, w) { [[x, 190], [x + w, 120]].forEach(([q, h]) => { line([[q, y - h + 60], [q, y + 98]], 9, STEEL); flat(ell(q, y - h + 56, 9, 9), '#93a3b2'); }); line([[x, y - 100], [x + 34, y - 100]], 5, STEEL); line([[x, y], [x + w, y]], 13, STEEL); }
  const ward = paint(function (c, t) { // from the ceiling, as every morning; the bed is narrow and nothing beside him is empty
    const S = sub('ward'), e = S.eye, awake = S.m === 'awake', lk = awake ? near01(S.mt, 0.8, 1.8) : 0;
    blurred(c, c => { const all = box(0, 0, W, H); flat(all, '#a9b8c5'); c.save(); camApply(c, 640, 250, tune.bedZoom + (awake ? S.mt * 0.02 : 0), W);
      picture(c, 'wardAbove', 89, 64, 1102.4, 620.1); // cut-above.py
      flat(poly([[553, 226], [727, 226], [727, 330], [553, 330]]), '#e6eaeb'); [538, 727].forEach(x => clipTo(box(x, 214, 16, 98), () => picture(c, 'wardAbove', 89, 156, 1102.4, 620.1))); // the sheet he lies on: the covers are turned down to his chest, so the bed's rails show
      sleeper(c, 648, 194, awake && (state.t % 3.9) >= 0.14, lk, true); // the same waking face, in the hospital's gown
      clipTo(poly([[543, 308], [590, 295], [640, 290], [690, 295], [737, 308], [737, 600], [543, 600]]), () => picture(c, 'wardAbove', 89, 116, 1102.4, 620.1)); // the painted covers, 52 lower
      lying(c, 'johnGownArms', 648, 194);
      PAINT.scarfEnd(562, 122, 13, 104, 0.03, true); // his scarf, over the head of the bed
      beam(c, [[W, 20], [W, 250], [500, 720], [220, 720]], 'rgba(190,210,235,.1)');
      cool(c, tune.lonelyWard * 0.6); c.restore(); }, (1 - ease(e)) * 12);
    if (!awake) { const o = ease(e), q = 40 + o * 420; c.fillStyle = '#1b2334'; c.save(); c.beginPath(); c.rect(-40, -40, W + 80, H + 80); c.ellipse(640, 360, 760, Math.max(1, q * (0.15 + o)), 0, 0, Math.PI * 2, true); c.fill('evenodd'); c.restore(); c.fillStyle = `rgba(27,35,52,${0.75 * (1 - o)})`; c.fillRect(0, 0, W, H); if (t > 0.8 && e < 0.03) invite(c, 640, 360, 260, '150,162,190'); }
    softVignette(c, 0.16);
  });
  const rise = paint(function (c, t) { // up from the bed, twice, and into the wheelchair
    const S = sub('rise'), I = INFIRM, Y = 600, j = S.j || RIG.infirm(S, 0), wide = S.m === 'fetch' || S.n ? 1 : 0, low = S.m === 'fall' ? 1.5 : S.cx == null && S.m !== 'fetch' ? lerp(1.4, 0.45, S.k) : 0.45; // she bends to him
    S.z = S.z == null ? 0 : S.z + (wide - S.z) * 0.03; c.save(); camApply(c, lerp(610, 660, S.z), 420, lerp(1.4, 1.26, S.z), W); yard(c, 'ward', '#b9c8d1'); c.save(); c.translate(0, 34);
    { const bl = smooth([[392, 500, 1], [404, 474], [450, 466], [500, 482], [530, 486], [520, 524], [470, 552, 1], [398, 540, 1]]); flat(bl, '#7f97b0'); light(bl, '#a9bfd1', L(0, 466, 0, 550, [0, 1], [0.5, 0.42], [1, 0]), 3); } c.restore(); // the blanket, thrown back
    const hold = S.cx == null, N = nurse(c, S.nx + (S.cx == null && S.m !== 'fetch' ? 34 * S.k : 0), 648, 296, S.nf, low, S.m === 'fall' || S.m === 'shake'), sh = [j.x + j.p.sh[0] * j.p.dir * j.p.wide * j.s, j.y + j.p.sh[1] * j.s], el = [j.x + j.p.far.el[0] * j.p.dir * j.p.wide * j.s, j.y + j.p.far.el[1] * j.s];
    const helping = hold && S.m !== 'fetch', grip = S.cx != null ? [S.cx + 66, I.y - 154] : null, rest = [S.nx + S.nf * 26, 500];
    if (grip) wheelchair(c, S.cx, I.y, 1, -1, S.nx, 'back');
    if (helping) { N.back([sh[0] + 22, sh[1] + 12]); N.body(); } else if (grip) { N.back([grip[0], grip[1] - 3], true); N.body(); N.front(grip, true); } else { N.back([rest[0] + 6, rest[1]]); N.body(); N.front(rest); }
    RIG.paint(c, j, { col: GOWN, gown: true, face: true, moustache: true }); if (helping) N.front([el[0] + 4, el[1] + 8]); // one hand at his shoulder, one under his arm
    if (grip) wheelchair(c, S.cx, I.y, 1, -1, S.nx, 'front');
    cool(c, tune.lonelyWard * 0.5); if (S.m === 'try' && (S.k < 0.05 || S.idle > 0.6)) invite(c, 575, 455, 130, '96,102,112'); c.restore(); softVignette(c, 0.14);
  });
  const corridor = paint(function (c, t) { // from the side: the windows go by, and their light goes over him
    const S = sub('corridor'), Y = 590, o = { x: S.d, y: 640, h: 300, up: near01(t, 2, 5) }, cam = S.d - 610, i0 = Math.floor((cam - 300) / (W / 3)), i1 = i0 + 6;
    c.save(); camApply(c, 640, 400, lerp(1.16, 1.24, near01(t, 0, 8)), W); 
    c.translate(-cam, 0); for (let k = Math.floor((cam - 80) / W); k <= Math.floor((cam + W + 80) / W); k++) { c.save(); c.translate(k * W, 0); c.scale(1 + 1.5 / W, 1); yardPart(c, 'hall', 0, 0, W, H); c.restore(); } // the same three windows, again and again; no doors, since behind them is the open air
    const s = o.h / 296, N = nurse(c, S.d - 118, 646, 300, 1, 0.3), g = [o.x - 66 * s, o.y - 154 * s]; N.back([g[0], g[1] - 3], true); N.body(); riding(c, S, o, S.d); N.front(g, true);
    for (let i = i0; i <= i1; i++) { const x = i * W / 3 + 32; beam(c, [[x, 90], [x + 170, 90], [x + 330, 760], [x + 110, 760]], 'rgba(214,226,240,.13)'); }
    c.restore(); cool(c, tune.lonelyWard * 0.5); softVignette(c, 0.18);
  });
  const office = paint(function (c, t) { // the doctor looks for the words, and there are none
    const S = sub('office'), T = state.t, Y = 610, br = Math.sin(T * 1.5) * 1.5, in1 = near01(t, 0.5, tune.officeLook), bow = near01(t, 2, 3.4), shk = t > 3.8 && t < 6.2 ? Math.sin((t - 3.8) / 2.4 * Math.PI * 4) * Math.sin((t - 3.8) / 2.4 * Math.PI) : 0, dark = near01(t, 1.5, 6.5);
    c.save(); camApply(c, 690, 390, lerp(1.08, 1.26, in1), W); yard(c, 'office', '#b4bfc2');
    const st = lerp(0.12, 0.3, bow) + S.slide * 0.1, who = JOHN_ART.as('doctorArt'), dc = { ...(who ? { who, id: 'doctor', stoop: st } : { still: true }), x: who ? 916 : 906, y: (who ? 660 : 690) + br, h: 300, f: -1, col: { coat: '#4f5a6c', legs: '#2c2f38', skin: '#e2b596', hair: '#a3a3a3', shirt: '#f4f1ea' }, sh: [889, 690 + br - 235], fist: S.slide < 0.05 }; clipTo(box(0, 0, W, 530), () => { armOver(c, dc, who ? [lerp(840, 862, near01(S.slide, 0, 0.3)), lerp(484, 489, near01(S.slide, 0, 0.3))] : [842, 498], true); person(c, { ...dc, ph: 0, noArm: true, face: true, moustache: true, stoop: st, headTurn: 1 - 0.34 * Math.abs(shk) }); });
    const px = lerp(842, who ? 770 : 712, S.slide); yardPart(c, 'office', 660, 495, 400, 162); // his desk again, in front of him
    flat(poly([[986, 500], [990, 480], [1010, 480], [1014, 500]]), '#2f3848'); line([[1000, 482], [1020, 436]], 3.4, '#f3efe4'); flat(poly([[px - 40, 511], [px - 28, 500], [px + 36, 500], [px + 32, 511]]), '#fffdf4'); { const m = near01(S.slide, 0, 0.12), hx = lerp(850, px + 40, m); if (m < 1 && !who) flat(ell(841, 498, 10, 7.5, -0.3), '#cf9f82'); armOver(c, dc, [hx, who ? lerp(486, 501, m) : lerp(496, 502, m)]); } // his hands clasped; then the form, across the desk
    const o = { x: 500, y: 652, h: 272, up: 1 }, s = o.h / 296, g = [o.x - 66 * s, o.y - 154 * s], N = nurse(c, 392, 652, 272, 1, 0.5 + 0.9 * bow, bow > 0.3); N.back([g[0], g[1] - 3], true); N.body(); riding(c, S, o, 0); N.front(g, true); // she stands behind his chair, her head down
    cool(c, tune.lonelyOffice * 0.8); if (dark > 0) { c.fillStyle = rad(c, 690, 440, 120, 620, [[0, `rgba(18,24,40,${tune.officeDark * 0.35 * dark})`], [1, `rgba(18,24,40,${Math.min(1, tune.officeDark * 1.7) * dark})`]]); c.fillRect(-60, -60, W + 120, H + 120); } c.restore(); softVignette(c, 0.16); // the room closes in on them
  });
  const refusal = paint(function (c) {
    const S = sub('refusal'), T = state.t, Q = signLine(), n = S.p * (Q.length - 1), sc = 1.5, X0 = 520, Y0 = 520, shake = (1 - ease(S.calm)) * 3.2, at = S.m === 'take' ? near01(S.mt, tune.formRead, tune.formRead + 1.4) : 1, out = S.m === 'signed' ? near01(S.mt, 0.5, 1.7) : 0;
    const all = box(0, 0, W, H); flat(all, '#94765e'); light(all, '#b8a08a', R(640, 340, 60, 760, [0, 1], [0.5, 0.5], [1, 0]), 3); c.strokeStyle = 'rgba(96,70,56,.4)'; c.lineWidth = 2.4; c.beginPath(); for (let i = 0; i < 9; i++) { c.moveTo(0, 40 + i * 84 + hash(i, 95) * 20); c.lineTo(W, 50 + i * 84); } c.stroke();
    flat(ell(1154, 196, 48, 44), 'rgba(50,36,40,.25)'); flat(ell(1150, 190, 44, 42), '#2f3848'); flat(ell(1154, 184, 30, 27), '#59687c'); flat(ell(1152, 186, 23, 21), '#1c2340'); flat(box(272, 74, 760, 620), 'rgba(50,36,40,.25)'); const pp = box(260, 60, 760, 620); flat(pp, '#f3eee0'); light(pp, '#fffdf5', L(260, 680, 1020, 60, [0, 0], [0.5, 0.4], [1, 1]), 3);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#2c2a33'; c.font = `30px ${FONT}`; c.fillText('ASHWORTH INFIRMARY', 640, 128); line([[520, 160], [760, 160]], 1.6, '#8a8790'); c.font = `italic 30px ${FONT}`; c.fillText('Refusal of Treatment', 640, 194); c.font = `26px ${FONT}`; FORM.forEach((s, i) => c.fillText(s, 640, 254 + i * 38 + (i > 1 ? 12 : 0))); c.textAlign = 'left'; c.font = `italic 24px ${FONT}`; c.fillText('Signed', 340, 530); line([[440, 544], [940, 544]], 1.8, '#8a8790');
    cool(c, tune.lonelyOffice * 0.5); c.strokeStyle = '#1c2340'; c.lineCap = 'round'; c.lineJoin = 'round'; let tip = Q[0]; // the ink, as smooth as anything he ever made
    if (S.p > 0) { c.beginPath(); c.moveTo(X0 + Q[0][0] * sc, Y0 + Q[0][1] * sc); for (let i = 1; i <= n; i++) c.lineTo(X0 + Q[i][0] * sc, Y0 + Q[i][1] * sc); tip = Q[Math.floor(n)]; c.lineWidth = 4.2; c.stroke(); }
    const tx = X0 + tip[0] * sc + Math.sin(T * 41) * shake + out * 190, ty = Y0 + tip[1] * sc + Math.cos(T * 37) * shake - (S.m === 'take' ? 14 : 0) + out * 120;
    c.save(); c.translate((1 - at) * 560, (1 - at) * 480); if (HAND_ART.ready()) HAND_ART.write(c, tx, ty, 1.35, Math.PI + 0.85, 'gown_pen'); else { hand(c, tx + 108, ty + 62, 1.35, Math.PI + 0.5, HAND, '#b4c0cd', { art: 'gown_pen', cuff: '#dfe6ec', curl: 0.75, flip: true }); flat(limb([[tx + 18, ty - 10, 6], [tx + 78, ty - 50, 7], [tx + 160, ty - 108, 4]], 1), '#8a4a34'); flat(limb([[tx + 22, ty - 15, 2], [tx + 78, ty - 53, 2.6], [tx + 154, ty - 106, 1.6]], 1), '#c07a56'); flat(poly([[tx, ty], [tx + 13, ty - 15], [tx + 24, ty - 6]]), '#aebcc4'); } c.save(); c.translate(tx + 62, ty + 4); c.rotate(-2.2); flat(limb([[-18, 0, 12], [14, 0, 11]]), mix(hex6(HAND), '#6a5868', 0.12)); c.restore(); c.restore(); // his thumb over the pen
    if (S.m === 'sign' && S.p < 0.02) invite(c, tx, ty, 120, '120,96,56'); softVignette(c, 0.12);
  });
  const smile = paint(function (c, t) { // the frame the chapter opened on, his face; what has changed is his mouth
    const S = sub('smile'), g = S.glad; c.save(); c.translate(370, 90); const z = tune.deskZoom + Math.min(0.2, t * 0.022); c.translate(270, 270); c.scale(z, z); c.translate(-270, -270);
    flat(box(-40, -40, 620, 620), '#b4bfc2'); c.save(); c.translate(-156, 0); c.scale(0.8, 0.8); yardPart(c, 'office', 0, 0, W, H); c.restore(); // the wall of the doctor's room
    if (g > 0) { const a = tune.smileWarm * g, r1 = tune.smileGlow * ease(g); c.fillStyle = rad(c, 285, 380, 10, r1, [[0, `rgba(255,214,122,${Math.min(1, a * 1.3)})`], [0.45, `rgba(255,220,140,${a})`], [1, 'rgba(255,228,170,0)']]); c.fillRect(-60, -60, 700, 700); } // Mary's yellow on the wall behind him
    johnFront(c, 270, 210 + Math.sin(state.t * 1.4) * 2, 560, t > tune.smileTime - 3.6 ? 1 : (state.t % 4.2) < 0.14 ? 1 : 0, g, 0, { gown: true, bare: true });
    const hr = tune.smileGlow * ease(g); cool(c, tune.lonelyOffice, hr > 2 ? { hole: [300, 380, hr] } : {}); if (g > 0) warmLight(c, 285, 420, hr * 0.5, tune.smileWarm * g * 0.36, '255,196,90'); // Mary's yellow: soft, out from his heart, and it gets into the room
    c.restore(); softVignette(c, 0.1);
  });
  return { things: { ragDoll }, kit: { yard, yardPart, picture, hasPicture: n => has(YARDS[n]), toyBoard, armchair, tallWindow, ironBed, wardWall, beam, veil, blurred, cloud }, scenes: { garden, bulbs, clouds, sign, cleared, letter, slump, ward, rise, corridor, office, refusal, smile } };
})();
const { ragDoll } = DAY3ART.things; // also in day3.js's older two-frame version of the memory
Object.assign(DAY_DRAW, DAY3ART.scenes);
