// PROTOTYPE - NOT FOR PRODUCTION
// Day 2 painted: dawn, the street, his bench close up, the bargain in the window, the tavern door,
// the music box and the wedding. What happens is in day.js and day2.js; people in people.js; brushes in paint.js;
// the walls, windows and snow shared with Day 1 come from day1art.js.
'use strict';
const DAY2ART = (() => {
  const { flat, light, smooth, poly, ell, box, line, limb, mix, clipTo } = PAINT, R = PAINT.rad, L = PAINT.lin;
  const { SNOW, IRON, DK, paint, cool, slab, side, planks, courses, sash, door, roofSnow, drifts, nightPane } = DAY1ART.kit;
  const bird = '#3a3340';

  // ---- Things (used by Day 3 too, with the same calls as before) ------------------------------------
  const sprout = paint(function (c, x, y, h, bud = 0) { // a tulip's shoot out of the cold soil; bud: 0 none, to 1 a closed green bud
    flat(smooth([[x - 2, y, 1], [x - h * 0.3, y - h * 0.4], [x - h * 0.34, y - h * 0.94, 1], [x - h * 0.06, y - h * 0.5], [x + 1, y, 1]]), '#5f8f4a');
    if (bud > 0) { line([[x, y - h * 0.3], [x, y - h]], 2.4, '#6b9a4e'); flat(smooth([[x - 5.5 * bud, y - h * 1.02], [x, y - h * 1.02 - 17 * bud, 1], [x + 5.5 * bud, y - h * 1.02], [x, y - h * 0.96]]), '#b9c460'); }
    flat(smooth([[x - 1, y, 1], [x + h * 0.07, y - h * 0.5], [x + h * 0.16, y - h * 1.02, 1], [x + h * 0.34, y - h * 0.5], [x + 3, y, 1]]), '#8fbf5a');
  });
  const tulip = paint(function (c, x, y, h, k = 1, lean = 0) { // upright and yellow
    const tx = x + lean * h * 0.2, ty = y - h, f = q => [tx + q[0] * k, ty + q[1] * k, q[2]];
    flat(smooth([[x - 2, y, 1], [x - 15 * k, y - h * 0.3], [x - 20 * k, y - h * 0.6, 1], [x - 5 * k, y - h * 0.3], [x + 1, y, 1]]), '#5f8f4a'); flat(smooth([[x + 2, y, 1], [x + 5 * k, y - h * 0.26], [x + 18 * k, y - h * 0.52, 1], [x + 14 * k, y - h * 0.22], [x + 3, y, 1]]), '#7aa652');
    line([[x, y], [(x + tx) / 2 + lean, (y + ty) / 2], [tx, ty]], 3.2 * k, '#6b9a4e');
    const p = smooth([[-12, -16, 1], [-5, -9], [0, -20, 1], [5, -9], [12, -16, 1], [12, -2], [0, 8], [-12, -2]].map(f)); flat(p, '#e8a92e'); light(p, '#ffd95e', L(tx - 12 * k, 0, tx + 12 * k, 0, [0, 0], [0.5, 0.42], [1, 1]), 6);
  });
  const woodChair = paint(function (c, x, y, s, seat = 96) { // seat: how high; the back goes with it
    // the plain chair he sits on
    c.save(); c.translate(x, y); c.scale(s, s); const q = '#7a5240', l = '#a5744f', D = 96 - seat; flat(poly([[27, 0], [30, D - 198], [39, D - 198], [37, 0]]), q); flat(poly([[-35, 0], [-34, D - 86], [-25, D - 86], [-28, 0]]), q); [-186, -152, -122].forEach(v => flat(box(20, D + v, 14, 9), q)); line([[-30, -34 + D * 0.3], [32, -34 + D * 0.3]], 5, q); flat(poly([[-42, D - 96], [40, D - 96], [40, D - 83], [-40, D - 83]]), l); flat(box(-40, D - 86, 80, 4), q); c.restore();
  });
  // His watering can, hung from its handle at (x, y). tilt: 0 carried, about 0.75 pouring; f: 0..1, how hard the water falls, down to page height gy.
  const wateringCan = paint(function (c, x, y, s, tilt = 0, f = 0, gy = 0) {
    c.save(); c.translate(x, y); c.rotate(tilt); c.scale(s, s); line([[17, 52], [38, 34], [56, 15]], 6.4, '#6d7f8c'); flat(poly([[50, 9], [57, 4], [67, 16], [60, 22]]), '#8fa3af');
    c.strokeStyle = '#6d7f8c'; c.lineWidth = 4; c.beginPath(); c.moveTo(-20, 26); c.quadraticCurveTo(-18, 0, 0, 0); c.quadraticCurveTo(17, 0, 18, 26); c.stroke();
    const b = poly([[-22, 24], [19, 24], [23, 63], [-26, 63]]); flat(b, '#7d909c'); light(b, '#b9cad3', L(-24, 0, 22, 0, [0, 0], [0.5, 0.42], [1, 1]), 5); [32, 55].forEach(q => line([[-23 - q * 0.03, q], [20 + q * 0.03, q]], 2, '#5f707c')); c.restore();
    if (f > 0) { const C = Math.cos(tilt), S = Math.sin(tilt), rx = x + (63 * C - 13 * S) * s, ry = y + (63 * S + 13 * C) * s; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const dx = (i - 2) * 6, len = gy - ry; for (let j = 0; j < 4; j++) { const u = (state.t * 2.6 + j / 4 + hash(i, 5)) % 1, v = Math.min(1, u + 0.14); if (hash(i, j) > f) continue; line([[rx + dx * (0.3 + u), ry + len * u * u], [rx + dx * (0.3 + v), ry + len * v * v]], 2.4, '#e6f3fa'); } } [-13, 2, 15].forEach((d, i) => { const u = (state.t * 3 + i * 0.37) % 1; flat(ell(rx + d + (d > 0 ? 1 : -1) * u * 5, gy - 9 * Math.sin(u * Math.PI), 2, 2), '#e6f3fa'); }); }
  });
  // The music box. ang: the key's turn; open: 0..1, the lid; rings: 0..1, the velvet cushion risen out of it; has: the two rings still on it.
  const musicBox = paint(function (c, x, y, s, ang, open, rings = 0, has = true) {
    c.save(); c.translate(x, y); c.scale(s, s); flat(ell(4, 62, 108, 13), 'rgba(50,30,32,.28)');
    if (open > 0.02) { const h = 88 * open; flat(poly([[-88, -42], [88, -42], [82, -42 - h], [-82, -42 - h]]), '#7a3527'); const p = poly([[-76, -42], [76, -42], [71, -42 - h * 0.88], [-71, -42 - h * 0.88]]); flat(p, '#d9b06a'); light(p, '#f6dfa8', L(-70, -42, 70, -130, [0, 0], [0.5, 0.45], [1, 1]), 5); }
    if (open > 0.02 && rings > 0) { const ry = -44 - 36 * rings; flat(smooth([[-42, ry + 60, 1], [-44, ry + 8], [-34, ry], [34, ry], [44, ry + 8], [42, ry + 60, 1]]), '#7a3548'); flat(smooth([[-36, ry + 8], [-28, ry + 3], [28, ry + 3], [36, ry + 8], [28, ry + 14], [-28, ry + 14]]), '#a8566a');
      if (has) [-16, 16].forEach(d => { [['#a87a28', 6], ['#ffd766', 3.4]].forEach(([q, w]) => { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.ellipse(d, ry - 7, 11, 13, 0, 0, 7); c.stroke(); }); }); } // it is the ring box too
    flat(box(84, -4, 28, 8), '#b08a3a'); const b = slab(-90, -44, 180, 104, '#8a3f30', 0); side(b, -90, 90, '#a85642', 0.7); flat(box(-74, -28, 148, 72), '#b05a42'); light(box(-74, -28, 148, 72), '#cf7a58', L(-74, 44, 74, -28, [0, 0], [0.5, 0.46], [1, 1]), 6, 0.7);
    flat(smooth([[-14, -8, 1], [-6, 2], [0, -13, 1], [6, 2], [14, -8, 1], [13, 12], [0, 22], [-13, 12]]), '#f0c24a'); line([[0, 20], [0, 38]], 2.6, '#e6cf90'); // an inlaid tulip
    flat(box(-92, -48, 184, 8), '#d9ab58');
    c.save(); c.translate(116, 0); const q = Math.cos(ang); flat(ell(0, -13 * q, 7.5, 12 * Math.abs(q) + 4), '#d0a14a'); flat(ell(0, 13 * q, 7.5, 12 * Math.abs(q) + 4), '#e6c070'); flat(ell(0, 0, 5, 5), '#8a6a2c'); c.restore(); c.restore();
  });

  // ---- D2.1 Dawn ---------------------------------------------------------------------------------------
  const dawn = paint(function (c, t) { // Ashworth from the hillside, before the mills start: assets/scenes/town-dawn.webp
    const T = isDay3() ? tune.dawnDay3 : tune.dawnTime, k = ease(clamp(t / T, 0, 1)), crow = t > 0.4 && t < 2.3 ? 1 : 0;
    c.save(); camApply(c, W / 2, lerp(H * 0.64, H * 0.46, k), tune.dawnZoom, W); DAY3ART.kit.yard(c, 'town', '#8fa3bd'); // a slow tilt up from the wall to the hills
    const hop = ease(clamp((t - 2.5) / 0.5, 0, 1)); c.save(); c.beginPath(); c.rect(330, 540, 130, 73); c.clip(); c.translate(392, 611 - Math.sin(hop * Math.PI) * 9 + hop * 56); /* he crows on the wall, then hops down behind it */ c.scale(0.62, 0.62); c.rotate(-0.25 * crow); line([[-5, -10], [-5, 0]], 3, '#c99232'); line([[5, -10], [5, 0]], 3, '#c99232');
    [[-52, -62, '#3f5f6b'], [-56, -44, '#2f4a58'], [-44, -26, bird]].forEach(([a, b, q]) => flat(limb([[-10, -24, 10], [(a - 10) / 2 - 4, (b - 24) / 2 - 8, 9], [a, b, 3]]), q)); const bd = smooth([[-22, -26], [-10, -38], [8, -42], [14, -58], [24, -66], [32, -56], [28, -36], [16, -12], [-6, -8]]); flat(bd, '#8a4a34'); light(bd, '#d98a4c', L(-20, 0, 32, 0, [0, 0], [0.5, 0.36], [1, 1]), 5); flat(smooth([[-14, -30], [4, -30], [-2, -15], [-14, -18]]), bird);
    flat(smooth([[17, -64, 1], [19, -74], [23, -68], [27, -76], [31, -64, 1]]), '#c9432e'); flat(poly([[31, -60], [42 + crow * 3, -57 - crow * 5], [31, -54]]), '#f0b84a'); flat(ell(33, -50, 3, 5), '#c9432e'); flat(ell(27, -58, 1.8, 2), '#1f1a24'); c.restore();
    c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = tune.dawnCold * (1 - k); c.fillStyle = '#6f86ad'; c.fillRect(-20, -20, W + 40, H + 40); c.restore(); // blue-grey at first
    c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = tune.dawnWarm * k; const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,196,150,.3)'); g.addColorStop(0.19, 'rgba(255,150,80,1)'); g.addColorStop(0.34, 'rgba(255,180,130,.3)'); g.addColorStop(0.6, 'rgba(255,200,160,.08)'); g.addColorStop(1, 'rgba(255,200,160,0)'); c.fillStyle = g; c.fillRect(-20, -20, W + 40, H + 40); c.restore(); 
    c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = tune.dawnWarm * k; c.translate(610, 150); c.scale(1, 0.3); const h = c.createRadialGradient(0, 0, 30, 0, 0, 760); h.addColorStop(0, '#ffcf9f'); h.addColorStop(0.45, '#ffe0c6'); h.addColorStop(1, '#ffffff'); c.fillStyle = h; c.fillRect(-700, -700, 1400, 1500); c.restore(); // then the pale orange comes up behind the hills
    c.restore(); snowfall(c, 40, 22, 0.6); softVignette(c, 0.1);
  });
  const clock = paint(function (c, t) { // the church tower's clock, close: its hands run from seven to eight
    const cx = W / 2, cy = H / 2, p = box(cx - 200, cy - 200, 400, 400); flat(p, '#8593a4'); light(p, '#b3c0cb', L(cx - 140, cy + 140, cx + 140, cy - 140, [0, 0], [0.5, 0.45], [1, 1]), 3); courses(c, cx - 210, cx + 230, cy - 210, cy + 210, 34, 'rgba(255,255,255,.2)');
    flat(ell(cx, cy, 118, 118), '#4c5a6e'); flat(ell(cx, cy, 106, 106), '#dcdfe0'); light(ell(cx, cy, 106, 106), '#f8f5ec', L(cx - 80, cy + 80, cx + 80, cy - 80, [0, 0], [0.5, 0.48], [1, 1]), 6);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; line([[cx + Math.sin(a) * 82, cy - Math.cos(a) * 82], [cx + Math.sin(a) * 96, cy - Math.cos(a) * 96]], i % 3 ? 3 : 6.5, '#3f4a5c'); }
    const k = ease(clamp(t / tune.clockInsertTime, 0, 1)), mn = (5 + k * 60) / 60, hr = (7 + mn) / 12, hd = (a, r, w) => { c.save(); c.translate(cx, cy); c.rotate(a * Math.PI * 2); flat(poly([[-w, 12], [-w * 1.3, -r * 0.55], [0, -r], [w * 1.3, -r * 0.55], [w, 12]]), '#36404c'); c.restore(); };
    hd(hr, 60, 4); hd(mn, 90, 2.6); flat(ell(cx, cy, 8, 8), '#b08a48'); flat(smooth([[cx - 122, cy - 66, 1], [cx - 88, cy - 112], [cx, cy - 137], [cx + 88, cy - 112], [cx + 122, cy - 66, 1], [cx + 78, cy - 92], [cx, cy - 115], [cx - 78, cy - 92]]), SNOW); snowfall(c, 30, 30, 0.8);
  });

  // ---- D2.4 The street: ash grey, and one warm house at the end of it -------------------------------------------
  const SHOP = [[404, 577], [404, 184], [397, 184], [397, 178], [436, 106], [822, 107], [822, 92], [834, 62], [834, 54], [842, 42], [856, 42], [858, 64], [868, 66], [867, 122], [905, 178], [905, 186], [896, 200], [896, 577]], SHOP_W = 478; // its outline in the picture of the street, 1300 wide
  function shopfront(c, wx, w) { // the toy workshop of that picture, set into the row; from grey to warm as he nears it
    const u = 0.94, k = 1300 / 1280, { yardPart, toyBoard } = DAY3ART.kit; c.save(); c.translate(wx, 562); c.scale(u, u); c.translate(-397, -575); clipTo(poly(SHOP), () => { c.scale(k, k); yardPart(c, 'dusk', 380, 30, 530, 545); toyBoard(c); c.scale(1 / k, 1 / k);
      if (w < 1) { c.globalCompositeOperation = 'saturation'; c.fillStyle = `rgba(128,128,128,${1 - w})`; c.fillRect(380, 30, 540, 560); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(150,158,172,${(1 - w) * 0.6})`; c.fillRect(380, 30, 540, 560); c.globalCompositeOperation = 'source-over'; } }); c.restore();
  }
  const street = paint(function (c, t) {
    const D = state.day, S = D.street || (D.street = streetInit()), V = streetView(S), cam = V.left, w = streetWarmth(S), dX = doorX(), wx = dX - 97, near = clamp((V.z - 1) / (tune.streetZoom - 1), 0, 1), vR = cam + W / V.z;
    layer(c, g2 => PAINT.on(g2, 1, () => { const c = g2; // the facades, softly out of focus while the view is close on John
      const { yardPart } = DAY3ART.kit; flat(box(0, 0, W, H), '#b9c8d4'); c.save(); c.translate(-cam * 0.35 - 24, 0); c.scale(1.25, 1.25); yardPart(c, 'far', 0, 0, W, 580); c.restore(); // the town: church, mills and hills, slower than the houses
      const row = x => { if (x < vR + 40 && x + W > cam - 40) { c.save(); c.translate(x, 170); c.scale(1 + 1 / W, 1); yardPart(c, 'row', 0, 0, W, 402); c.restore(); } }; // one terrace, six houses and shops of one pattern: assets/scenes/street-row.webp
      c.save(); camApply(c, V.fx, V.fy, V.z, 1e6); row(wx + 10 - W * 2); row(wx + 10 - W); row(wx + SHOP_W - 12); c.restore();
      c.save(); c.globalCompositeOperation = 'saturation'; c.fillStyle = `rgba(128,128,128,${tune.streetGrey * (1 - 0.4 * w)})`; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgba(158,168,180,${0.3 * (1 - 0.6 * w)})`; c.fillRect(0, 0, W, H); c.restore(); // ash grey, to him
      c.save(); camApply(c, V.fx, V.fy, V.z, 1e6); shopfront(c, wx, w);
      c.restore();
    }), near * tune.dofBlur);
    c.save(); camApply(c, V.fx, V.fy, V.z, 1e6);
    const x0 = cam - 60, gw = W / V.z + 120, g = box(x0, 568, gw, H); flat(g, '#b3bbc4'); light(g, '#d6dce1', L(0, 568, 0, H, [0, 1], [0.5, 0.45], [1, 0]), 3); c.strokeStyle = 'rgba(100,110,122,.35)'; c.lineWidth = 2; c.beginPath(); for (let k = Math.floor(x0 / 90); k < (x0 + gw) / 90 + 2; k++) { c.moveTo(k * 90, 568); c.lineTo(k * 90 - 46, H + 20); } [606, 660].forEach(y => { c.moveTo(x0, y); c.lineTo(x0 + gw, y); }); c.stroke(); for (let k = Math.floor(x0 / 210); k < (x0 + gw) / 210 + 1; k++) flat(ell(k * 210 + hash(k, 3) * 90, 582 + hash(k, 4) * 120, 60 + hash(k, 5) * 40, 6), 'rgba(236,240,243,.7)'); // slabs, and trodden snow
    for (let k = Math.floor((cam - 100) / 460); k < (vR + 100) / 460; k++) { const x = k * 460 + 120; if (Math.abs(x - (wx + 240)) < 280) continue; flat(poly([[x - 11, 572], [x + 11, 572], [x + 6, 552], [x - 6, 552]]), IRON); line([[x, 556], [x, 384]], 7, IRON); flat(poly([[x - 10, 384], [x + 10, 384], [x + 15, 350], [x - 15, 350]]), '#aeb6bd'); [-1, 1].forEach(q => line([[x + q * 10, 384], [x + q * 15, 350]], 2.4, IRON)); flat(poly([[x - 19, 351], [x + 19, 351], [x, 334]]), IRON); flat(smooth([[x - 15, 346], [x, 329], [x + 15, 346], [x, 341]]), '#e4e7e9'); } // gas lamps, unlit in the day
    if (w > 0) { light(poly([[wx + 190, 564], [wx + 430, 564], [wx + 540, H + 20], [wx + 90, H + 20]]), '#ffd08a', L(0, 564, 0, H, [0, 0.9], [0.5, 0.4], [1, 0]), 3, 0.6 * w); c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = rad(c, wx + 310, 440, 40, tune.workshopGlow, [[0, `rgba(255,200,110,${0.7 * w})`], [0.6, `rgba(255,200,110,${0.28 * w})`], [1, 'rgba(255,200,110,0)']]); c.fillRect(wx - 600, 0, 1760, H + 40); c.restore(); } // a warm light that belongs to the workshop alone
    const all = S.crowd.map(p => ({ p })).concat([{ john: true, y: 664 }]); all.sort((a, b) => (a.john ? a.y : a.p.y) - (b.john ? b.y : b.p.y)); // the crowd: ash grey, faceless; John among them, the only one with colour
    for (const e of all) {
      if (e.john) { const bk = S.bump >= 0 && S.bump < 1 ? Math.sin(S.bump * Math.PI) : 0; person(c, { id: 'street', x: S.x - bk * 12, y: 664, h: 196, f: 1, ph: S.ph, moving: S.walking, col: johnCol(tune.johnGrey), face: true, moustache: true, stoop: tune.johnStoop + bk * 0.2 }); continue; } // knocked, he has to stop
      const p = e.p, id = 'crowd' + S.crowd.indexOf(p), v = p.dir * p.v, k = Math.round(tune.crowdDark + Math.max(0, p.g - 0.38) * 4 * tune.crowdSpread + (636 - p.y) * 0.25), q = d => `rgb(${k + d},${k + d + 3},${k + d + 8})`, n = Math.floor(p.ph * 10) % 6, skin = 'rgb(168,172,178)', pc = { cool: true, ash: true, coat: q(0), legs: q(-18), skin, hair: q(-26), shirt: q(44) }; // n: what he or she wears; mill-town wool: caps and mufflers, shawls over the head, aprons, baskets
      const man = { ...pc, hat: q(-20), muffler: n % 2 ? q(26) : null }, wife = { ...pc, hat: q(n > 3 ? 10 : -14), apron: n > 2 ? q(20) : null };
      if (p.x < cam - 90 || p.x > vR + 90) continue;
      if (p.pair) { const kid = p.pair === 'child', x2 = p.x + p.dir * (kid ? 34 : -36), h2 = kid ? p.h * 0.6 : p.h * (p.woman ? 1.06 : 0.93), at = [(p.x + x2) / 2, p.y - p.h * (kid ? 0.36 : 0.5)]; // two by two: arm in arm, or a child by the hand
        if (kid) child(c, { id: id + 'b', v, x: x2, y: p.y + 2, h: h2, f: p.dir, ph: p.ph * 1.5, moving: true, hat: n % 2 ? 'cap' : 'hood', girl: false, col: { ...pc, coat: q(14), hat: q(n % 2 ? -16 : -8) } }); else person(c, { id: id + 'b', v, x: x2, y: p.y + 2, h: h2, f: p.dir, ph: p.ph + 1.6, moving: 1, skirt: !p.woman, hat: p.woman ? 'cap' : n % 3 ? 'hood' : '', face: false, col: p.woman ? man : wife, reach: at });
        person(c, { id, v, x: p.x, y: p.y, h: p.h, f: p.dir, ph: p.ph, moving: 1, skirt: p.woman, hat: p.woman && n % 3 ? 'hood' : p.hat, face: false, col: p.woman ? wife : man, reach: at }); continue; }
      person(c, { id, v, x: p.x, y: p.y, h: p.h, f: p.dir, ph: p.ph, moving: 1, skirt: p.woman, hat: p.woman && n % 3 ? 'hood' : p.hat, face: false, bag: p.bag && !p.woman ? q(-34) : null, basket: p.bag && p.woman ? q(-14) : null, col: p.woman ? wife : man });
    }
    if (!S.walking && S.x === STREET.startX) { c.strokeStyle = `rgba(255,248,226,${0.45 + 0.3 * Math.sin(state.t * 3)})`; c.lineWidth = 3; c.beginPath(); c.ellipse(S.x, 668, 50, 13, 0, 0, 7); c.stroke(); } // before the first step
    c.restore(); layer(c, g2 => streetForeground(g2, S), tune.fgBlur); snowfall(c, 60, 34, 0.75 * (1 - w * 0.4)); softVignette(c, 0.14);
  });
  const greySash = (x, y, w, h, dk) => { flat(box(x - 4, y - 4, w + 8, h + 8), dk); flat(box(x, y, w, h), '#65707c'); flat(poly([[x, y + h * 0.75], [x + w * 0.75, y], [x + w, y], [x + w, y + h * 0.15], [x + w * 0.2, y + h], [x, y + h]]), '#8d97a1'); line([[x + w / 2, y], [x + w / 2, y + h]], 2.4, dk); line([[x, y + h / 2], [x + w, y + h / 2]], 2.4, dk); flat(box(x - 7, y + h + 3, w + 14, 6), '#e4e7e9'); };

  // ---- D2.5 His bench, close: the lamp and the toys are warm behind him; he is not --------------------------------
  const DESK = { k: 0.8, x: 180, y: 133 }; // where the picture of his corner lies
  const desk = paint(function (c, t, cold = tune.lonelyDesk) {
    const D = state.day, k = ease(Math.min(1, D.deskT)), z = tune.deskZoom + Math.min(0.18, D.deskT * 0.025), cx = 640, hy = 268 + Math.sin(state.t * 1.6) * 2, r = 50;
    c.save(); c.translate(640, 360); c.scale(z, z); c.translate(-640, -360);
    // his corner of the workshop as on the first day (assets/scenes/workshop-corner.webp): its window behind his shoulder, its shelf, its bench. part: below this height of the picture, over him
    const corner = from => clipTo(box(0, DESK.y + from * DESK.k, W, H), () => DAY3ART.kit.picture(c, 'corner', DESK.x, DESK.y, W * DESK.k, H * DESK.k));
    flat(box(0, 0, W, H), '#b9b5ab'); corner(0); { const X = q => DESK.x + q * DESK.k, y = DESK.y + 261 * DESK.k; PAINT.horse(X(792), y - 13, 0.5, -1); } PAINT.halo(866, 440, 1.1); warmLight(c, 850, 420, 330, 0.26);
    // on the skeleton: a long cut down the side of the figure, the knife lifted off, and back up
    const rig = tune.rig, o3 = { x: cx, y: 268, r, bottom: 640, shut: (state.t % 4.2) < 0.14 ? 1 : 0 }, u = (state.t * 0.62) % 1, dn = u < 0.55 ? ease(u / 0.55) : 1 - ease((u - 0.55) / 0.45), off = u < 0.55 ? 0 : Math.sin(Math.PI * (u - 0.55) / 0.45), tip = [655 + off * 16, 490 + dn * 42 - off * 6];
    const j3 = rig ? RIG.carving('desk', o3, tip, 48, 1, u < 0.55, { at: [606, 536], z: 1.8, a: -0.05, k: 0.5, pole: [-1, 0.1, -0.5], snap: true }) : null; if (rig) RIG.frontBody(c, j3, o3);
    const pose = coughPose(), me = { pose, inset: 0.1 }; if (!rig) PAINT.bust(cx, hy, r, 640, { ...me, shut: (state.t % 4.2) < 0.14 ? 1 : 0 });
    corner(449); warmLight(c, 850, 520, 300, 0.22); // the bench and what is on it
    PAINT.lamp(866, 512, 1.5, flicker(state.t)); for (let i = 0; i < 5; i++) PAINT.figure(450 + i * 30, 530 + (i % 2) * 3, 62, '#d3cfc8', '#857f7e'); PAINT.soldier(794, 532, 0.62, { faded: true, key: true }); // the identical figures; the old tin soldier
    const cut = pose.cup > 0 || pose.after >= 0 ? 0 : Math.sin(state.t * 2.2) * 4; PAINT.figure(634, 562, 96, '#ecc794', '#b98a5e'); for (let i = 0; i < 9; i++) { c.strokeStyle = '#f0d3a6'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.arc(640 + hash(i, 71) * 110, 556 + hash(i, 72) * 16, 5, hash(i, 73) * 6, hash(i, 73) * 6 + 4); c.stroke(); }
    if (rig) { RIG.frontArm(c, j3, 'L', o3); RIG.frontArm(c, j3, 'R', o3, (x, y) => { c.save(); c.translate(x, y); c.rotate(j3.th); flat(poly([[-48, 0], [-13, -5], [-13, 5]]), '#c3cdd2'); flat(limb([[-14, 0, 5], [24, 0, 6]]), '#6b4636'); c.restore(); }); }
    else { PAINT.arm(cx, hy, r, -1, { ...me, to: [604, 536], k: 0.75, a: -0.1 }); PAINT.arm(cx, hy, r, 1, { ...me, to: [700 + cut, 530 - cut * 0.5], k: 1, a: Math.PI - 0.3, tool: (x, y) => { flat(poly([[x - 52, y + 16], [x - 14, y - 1], [x - 10, y + 8]]), '#c3cdd2'); flat(poly([[x - 16, y - 4], [x + 22, y - 14], [x + 25, y - 4], [x - 12, y + 8]]), '#6b4636'); } }); }
    cool(c, cold, { pocket: [640, 380, 200, 270] }); c.restore(); softVignette(c, 0.1); if (k < 1) { c.fillStyle = `rgba(23,17,13,${1 - k})`; c.fillRect(0, 0, W, H); }
  });

  // ---- D2.6 The bargain, seen through his big window: two men who have nothing to do with him ---------------------
  // The window is the one in the picture of his corner (assets/scenes/workshop-corner.webp), the same on every day. The men stand outside it, behind its bars
  // (workshop-panes.webp). They are drawn with the room, and lose their colour with it; then once more over it (own), to keep a little.
  const drawDealWindow = paint(function (c, t, own) {
    const x = 48, y = 36, w = 430, h = 298, D = state.day, k = D.deal || 0, gone = D.over ? near01(D.over, 1, tune.benchAfter) : 0, bars = () => DAY3ART.kit.picture(c, 'panes', 20, 10, 480, 352);
    const near = near01(k, 0.05, 0.3), grip = near01(k, 0.22, 0.4) * (1 - near01(k, 0.8, 0.92)), sh = grip > 0.9 ? Math.sin(t * 11) * 3 : 0;
    c.save();
    clipTo(box(x, y, w, h), () => {
      const H = 264, s = H / 170, yy = 387, ax = lerp(84, 179, near) - gone * 260, bx = lerp(440, 341, near) - gone * 260, hy = yy - 97 * s + sh, hold = grip > 0.02; // when they shake hands each head is in a pane of its own, and the hands meet in the one between, near enough for both elbows to stay bent
      const hx = ax + 65, as = n => JOHN_ART.as(n), cig = (me, i) => {
        const f = me.f, [mx, my] = tune.rig ? RIG.spot(me, 'head', tune.johnArt ? [8, 8.5] : [14, 10]) : [me.x + f * 26, yy - 148 * s]; line([[mx, my], [mx + f * 17, my + 3]], 4.6, '#7a4c30'); flat(ell(mx + f * 18, my + 3, 2.9, 2.9), '#ff8a3c');
        for (let q = 0; q < 5; q++) { const a = (t * 0.35 + q * 0.2 + i * 0.1) % 1; flat(ell(mx + f * 19 + Math.sin(a * 6 + q) * 7, my - a * 74, 4 + a * 12, 3 + a * 8), `rgba(250,250,248,${(0.45 * (1 - a)).toFixed(3)})`); } };
      const man = (px, f0, i, o) => ({ id: 'deal' + i, x: px, y: yy, h: H, f: gone > 0 ? -1 : f0, ph: t * 5 + i, moving: gone > 0 && gone < 1, hat: 'top', face: true, moustache: true, t, stoop: 0.02 * Math.sin(t * 2.2 + i * 2) + 0.05 * grip, ...o });
      // right hands: the near one of the man on the left, the far one of the man on the right
      const A = man(ax, 1, 0, { who: as('ownerArt'), col: { coat: '#3f6f9f', legs: '#2c3b52', skin: '#f0bd98', hair: '#5a3a26', hat: '#26324a', shirt: '#fff6e2' }, reach: hold ? [hx, hy] : null }), B = man(bx, -1, 1.6, { who: as('buyerArt'), col: { coat: '#a8483e', legs: '#4a2a28', skin: '#efb58e', hair: '#7a6a5a', hat: '#4a2422', shirt: '#fff6e2' }, reach2: hold ? [hx + 9, hy - 1] : null });
      person(c, B); person(c, A); cig(B, 1.6); cig(A, 0);
      if (!own) { c.globalAlpha = 0.1; flat(box(x, y, w, h), '#dfe8ee'); c.globalAlpha = 1; } // the glass
    });
    if (own) { c.globalCompositeOperation = 'destination-in'; c.fillStyle = `rgba(0,0,0,${1 - tune.dealPale})`; c.fillRect(-60, -60, W + 120, H + 120); c.globalCompositeOperation = 'destination-out'; } bars(); // thinned as a whole, so that a hand does not show through its cuff
     c.restore();
  });

  // ---- D2.8 At the tavern door ------------------------------------------------------------------------------------
  const doorScene = paint(function (c, t) {
    const K = DAY3ART.kit, S = sub('door'), GY = 600, T = state.t, held2 = S.m === 'held', off = S.m === 'off', run = S.m === 'run', k1 = held2 ? near01(S.mt, 0, 1.2) : off ? 1 - near01(S.mt, 0.4, 3) : 0;
    c.save(); camApply(c, lerp(660, 620, k1), lerp(370, 440, k1), lerp(1.05, 1.4, k1), W);
    K.yard(c, 'inn', '#40547a'); cool(c, tune.lonelyDoor * 0.45, { hole: [930, 400, 330] }); // everything warm in the street is at the tavern
    c.save(); c.globalCompositeOperation = 'multiply'; [738, 1034, 1174].forEach((x, i) => clipTo(box(x + 6, 200, 98, 184), () => [0, 1].forEach(q => { const sx = x + 28 + q * 50 + Math.sin(T * 1.8 + i * 2 + q) * 5; flat(ell(sx, 308, 15, 18), '#b98a5c'); flat(smooth([[sx - 26, 390, 1], [sx - 22, 342], [sx - 7, 328], [sx + 7, 328], [sx + 22, 342], [sx + 26, 390, 1]]), '#a97850'); if (i + q !== 1) flat(smooth([[sx - 17, 300, 1], [sx - 12, 286], [sx + 12, 286], [sx + 17, 300, 1]]), '#8a5c40'); }))); c.restore(); // the people inside, shadows on the light
    line([[712, 166], [644, 166]], 6, IRON); c.save(); c.translate(672, 168); c.rotate(Math.sin(T * 1.3) * 0.05); [-16, 16].forEach(q => line([[q, 0], [q, 16]], 2, IRON)); slab(-38, 16, 76, 62, '#5f3f37', 0); slab(-32, 22, 64, 50, '#d9bd8a', 0); flat(poly([[-14, 34], [10, 34], [8, 66], [-12, 66]]), '#e09a3a'); line([[10, 40], [18, 42], [18, 56], [9, 58]], 3.4, '#b5702c'); flat(smooth([[-17, 36], [-12, 27], [-2, 25], [8, 27], [13, 36]]), '#fffaf0'); c.restore(); // the sign: a mug
    cool(c, tune.tavernDull * 0.35); warmLight(c, 928, 420, 380, 0.22 * tune.tavernGlow, '255,150,70');
    person(c, { id: 'friend', who: JOHN_ART.as('friendArt'), x: 1100, y: 652, h: 258, f: -1, ph: 0, face: true, moustache: true, hat: 'bowler', t: T, stoop: 0.03 * Math.sin(T * 2), col: { coat: '#a5532e', legs: '#4f3626', skin: '#eab48c', hair: '#3f291c', hat: '#5a3420' } }); // the friend he was talking to, and Paul
    // He turns round to whoever has hold of him (nobody can push away what is behind his back), draws back to arm's length, and pushes.
    const turned = (held2 && S.mt > 0.3) || (off && S.mt < 0.6), tk = held2 ? near01(S.mt, 0.25, 0.85) : off ? 1 : 0, pk = held2 ? S.push : off ? 1 : 0, jx = S.jx - 30 * tk, px = S.px + 14 * tk + 24 * pk, jy = 664, jm = S.m === 'out' || (off && S.mt > 0.9);
    const sway = S.m === 'out' ? Math.sin(S.mt * 3.3) * 0.13 : run ? -0.24 : held2 ? lerp(-0.2, -0.05, near01(S.mt, 0.15, 0.75)) + S.push * 0.07 + (S.push > 0.05 ? Math.sin(T * 30) * 0.008 : 0) : lerp(0.02, -0.08 + Math.sin(S.mt * 2.6) * 0.09, near01(S.mt, 0.1, 0.9));
    if (held2 || off) warmLight(c, 640, 480, 280, 0.2 * S.warm);
    const paul = { id: 'paul', who: JOHN_ART.as('paulArt'), x: px, y: 660, h: 246, f: S.m === 'out' && S.mt < tune.staggerTime - 0.5 ? 1 : -1, ph: run ? T * 13 : 0, moving: run, face: true, hat: 'cap', col: PAUL_COL, t: T, stoop: run ? 0.2 : held2 ? lerp(0.14, 0.04, tk) - S.push * 0.1 : 0.02 }, john = { id: 'drunk', x: jx, y: jy, h: 268, f: turned ? 1 : -1, tilt: sway, moving: jm, col: johnCol(tune.johnGrey), stoop: tune.johnStoop + 0.08 * (1 - tk) };
    const arms = held2 ? near01(S.mt, 0, 0.3) : 0, hang = [px - 26, 560], hold1 = [lerp(hang[0], lerp(S.jx + 26, jx + 20, tk) + S.push * 26, arms), lerp(hang[1], lerp(500, 482, tk), arms)], hold2 = [lerp(hang[0], lerp(S.jx + 6, jx + 26, tk) + S.push * 30, arms), lerp(hang[1], lerp(486, 502, tk), arms)];
    const out = off ? [px - lerp(82, 40, near01(S.mt, 1, 4)), lerp(500, 560, near01(S.mt, 2, 5))] : null; // his hand, still out, then down
    person(c, { ...paul, noArm: held2, reach: held2 ? hold2 : out, reach2: held2 ? hold1 : null }); if (held2) armOver(c, paul, hold1, true);
    // one hand on Paul's chest, the other on his sleeve; the push straightens both arms. The places are given to a body that leans, so they are turned back by as much.
    const press = turned && (held2 ? S.mt > 0.45 : S.mt < 0.3), C = Math.cos(-sway), Q = Math.sin(-sway), un = ([x, y]) => [jx + (x - jx) * C - (y - jy) * Q, jy + (x - jx) * Q + (y - jy) * C];
    person(c, { ...john, ph: S.mt * 3.4, face: true, moustache: true, reach: press ? un([lerp(px - 52, px - 40, pk), lerp(530, 520, pk)]) : null, reach2: press ? un([px - 26, lerp(512, 500, pk)]) : null, open: true });
    if (held2) { armOver(c, paul, hold2); if (S.mt > 0.8 && S.push < 0.1) invite(c, px - 26, 496, 100, '170,140,100'); } // he is held; the only gesture is to push him away
    c.restore(); snowfall(c, 80, 34, 0.8); softVignette(c, 0.16);
  });

  // ---- D2.10 The wedding ---------------------------------------------------------------------------------------------
  const boxkey = paint(function (c) { // the key, seen close, winding down
    const S = sub('wedding'), out = near01(S.u, 0.78, 1), p = box(0, 0, W, H); flat(p, '#7a5642'); light(p, '#a87a58', R(622, 330, 20, 420, [0, 1], [0.5, 0.5], [1, 0]), 3); musicBox(c, 622, 372, 0.84, S.ang * 4, 1); warmLight(c, 622, 320, 170, 0.2 * (1 - out)); cool(c, 0.3 + out * tune.lonelySpring);
  });
  function boxStand(c, x, top, floor) { // a tall oak stand with a small linen cloth, as high as his waist
    const oak = '#8a5c38', lt = '#b5804f', dk = '#63402a', h = floor - top; flat(ell(x + 4, floor, 54, 7), 'rgba(50,30,32,.24)');
    [-1, 1].forEach(d => flat(poly([[x + d * 27 - 4, top + 14], [x + d * 27 + 4, top + 14], [x + d * 31 + 3, floor - 8], [x + d * 31 - 3, floor - 8]]), dk)); flat(box(x - 30, top + h * 0.66, 60, 5), dk); // the two legs behind
    [-1, 1].forEach(d => { const p = poly([[x + d * 38 - 5.5, top + 12], [x + d * 38 + 5.5, top + 12], [x + d * 44 + 4, floor], [x + d * 44 - 4, floor]]); flat(p, oak); light(p, lt, L(x + d * 41 - 6, 0, x + d * 41 + 6, 0, [0, 0], [0.55, 0.45], [1, 1]), 4, 0.8); });
    const r = box(x - 42, top + h * 0.72, 84, 7); flat(r, oak); flat(box(x - 42, top + h * 0.72, 84, 2.4), lt); const a = box(x - 43, top + 7, 86, 17); flat(a, oak); light(a, dk, L(0, top + 7, 0, top + 24, [0, 1], [0.4, 0.5], [1, 0]), 3, 0.7);
    flat(poly([[x - 52, top + 1], [x + 52, top + 1], [x + 50, top + 9], [x - 50, top + 9]]), lt); flat(poly([[x - 48, top - 3], [x + 48, top - 3], [x + 52, top + 2], [x - 52, top + 2]]), '#c99360');
    const l = poly([[x - 34, top - 3], [x + 34, top - 3], [x + 37, top + 3], [x + 35, top + 17], [x, top + 27], [x - 35, top + 17], [x - 37, top + 3]]); flat(l, '#efe6d2'); light(l, '#fffaf0', L(x - 36, 0, x + 36, 0, [0, 0], [0.5, 0.4], [1, 1]), 4, 0.9);
  }
  function posy(c, x, y, a) { // a small hand-tied bunch of tulips: (x, y) is where the hand closes round the stems, a its lean
    c.save(); c.translate(x, y); c.rotate(a);
    [-0.5, -0.25, 0, 0.25, 0.5].forEach((d, i) => line([[0, -4], [d * 13, 19 - Math.abs(d) * 5]], 2.6, i % 2 ? '#5f8f4a' : '#74a457')); // the cut ends below her hand
    [-1, 1].forEach(d => { flat(smooth([[0, 2, 1], [d * 9, -12], [d * 21, -27, 1], [d * 15, -9]]), d < 0 ? '#5f8f4a' : '#74a457'); });
    [[-0.42, 27], [0.42, 27], [-0.17, 33], [0.19, 33], [0, 24]].forEach(([q, h]) => { c.save(); c.rotate(q); tulip(c, 0, 2, h, 0.62, 0); c.restore(); });
    flat(poly([[-5, -7], [5, -7], [4.4, 6], [-4.4, 6]]), '#fffaf0'); [-1, 1].forEach(d => flat(smooth([[d * 1, 4, 1], [d * 5, 12], [d * 4, 25, 1], [d * 8, 23, 1], [d * 8, 11], [d * 4, 3, 1]]), d < 0 ? '#fffaf0' : '#e9dcc2')); // a white ribbon round them, its two ends hanging
    c.restore();
  }
  const wedding = paint(function (c, t) { // a plain church, the two of them and the priest; nobody in the pews
    const S = sub('wedding'), u = S.u, live = 1 - near01(u, 0.8, 1), GY = 590, sway = Math.sin(S.ang * 1.1) * 7 * live, close = near01(u, 0.1, 0.6), y = 660, s = 320 / 170, s2 = 300 / 170, gap = lerp(84, 74, near01(u, 0.2, 0.65)), gx = 640 - gap + sway, bx = 640 + gap + sway, BX = tune.weddingBoxX, BY = 470, BS = 0.42; // the box plays on a tall stand beside them
    const ik = ease(near01(S.mt, 1.9, 1.9 + tune.weddingIntro)); // it opens close on the box, long enough to see the cushion lift the rings, then draws back
    c.save(); camApply(c, lerp(BX, 640, ik), lerp(BY - 16, lerp(372, 420, close), ik), lerp(tune.weddingIntroZoom, lerp(1.04, 1.42, close), ik), W);
    if (DAY3ART.kit.hasPicture('church')) { DAY3ART.kit.yard(c, 'church', '#d8c196'); [512, 768].forEach((x, i) => warmLight(c, x, 392, 62 + 6 * flicker(state.t, i), 0.22)); } else { // assets/scenes/church.webp, the priest in it
    const wl = box(-20, -20, W + 40, H + 40); flat(wl, '#efcf98'); light(wl, '#fdeecb', R(640, 260, 60, 660, [0, 1], [0.5, 0.5], [1, 0]), 3);
    const arch = (x, y0, w, h) => smooth([[x, y0 + h, 1], [x, y0 + w * 0.55, 1], [x + w * 0.14, y0 + w * 0.22], [x + w / 2, y0, 1], [x + w * 0.86, y0 + w * 0.22], [x + w, y0 + w * 0.55, 1], [x + w, y0 + h, 1]]);
    [[130, 92, 130, 330], [330, 72, 130, 350], [820, 72, 130, 350], [1020, 92, 130, 330]].forEach(([x, y0, w, h], i) => { flat(arch(x - 12, y0 - 16, w + 24, h + 20), '#d9ab70'); const p = arch(x, y0, w, h); flat(p, '#a9d6e2'); light(p, '#fff6d6', L(0, y0, 0, y0 + h, [0, 0], [0.5, 0.45], [1, 1]), 3); clipTo(p, () => { flat(smooth([[x, y0 + h * 0.8, 1], [x + w * 0.5, y0 + h * 0.72], [x + w, y0 + h * 0.82, 1], [x + w, y0 + h, 1], [x, y0 + h, 1]]), '#b4d67c'); if (i % 3 === 0) flat(ell(x + w * 0.5, y0 + h * 0.55, 34, 40), '#9fcb74'); [0.25, 0.5, 0.75].forEach(q => line([[x, y0 + h * q + 20], [x + w, y0 + h * q + 20]], 4, '#f3dcae')); line([[x + w / 2, y0], [x + w / 2, y0 + h]], 5, '#f3dcae'); }); flat(poly([[x - 20, y0 + h + 2], [x + w + 20, y0 + h + 2], [x + w + 26, y0 + h + 14], [x - 26, y0 + h + 14]]), '#fff3d6'); });
    flat(arch(508, 36, 264, 480), '#d9ab70'); { const p = arch(522, 54, 236, 460); flat(p, '#e9bf84'); light(p, '#ffe2ac', R(640, 300, 10, 230, [0, 1], [0.5, 0.5], [1, 0]), 3); } flat(box(633, 108, 14, 150), '#a86c3c'); flat(box(596, 148, 88, 13), '#a86c3c'); flat(box(641, 108, 6, 150), '#c98a50');
    const fl = box(-20, GY - 34, W + 40, 200); flat(fl, '#cf9a60'); light(fl, '#f0c48a', R(640, 600, 20, 620, [0, 1], [0.5, 0.5], [1, 0]), 3); c.strokeStyle = 'rgba(140,84,42,.35)'; c.lineWidth = 2; c.beginPath(); for (let i = -9; i <= 9; i++) { c.moveTo(640 + i * 74, GY - 32); c.lineTo(640 + i * 150, H + 30); } c.stroke(); flat(poly([[574, GY - 4], [706, GY - 4], [800, H + 20], [480, H + 20]]), '#c9563f'); flat(poly([[582, GY - 4], [698, GY - 4], [782, H + 20], [498, H + 20]]), '#d9704c'); // a red runner
    flat(poly([[500, 452], [780, 452], [784, 562], [496, 562]]), '#fffaf0'); [540, 590, 690, 740].forEach(x => line([[x, 466], [x + (x - 640) * 0.03, 560]], 2.4, '#e6d8bc')); flat(box(490, 442, 300, 14), '#fff3d6'); flat(box(490, 453, 300, 4), '#dfc08c'); [516, 764].forEach((x, i) => { flat(box(x - 6, 402, 12, 40), '#fffdf4'); flat(smooth([[x, 382 - 4 * flicker(state.t, i), 1], [x - 4.5, 396], [x, 402], [x + 4.5, 396]]), '#ffb84a'); warmLight(c, x, 394, 60, 0.2); });
    // the priest, a step above them
    flat(poly([[494, 558], [786, 558], [806, 592], [474, 592]]), '#e0b276'); flat(poly([[494, 558], [786, 558], [789, 564], [491, 564]]), '#f6dcaa');
    { const p = smooth([[594, 562, 1], [600, 470], [606, 372], [628, 344], [652, 344], [674, 372], [680, 470], [686, 562, 1]]); flat(p, '#fff9ec'); light(p, '#e2d0b4', L(594, 0, 686, 0, [0, 1], [0.5, 0.42], [1, 0]), 4, 0.8); [-1, 1].forEach(d => { flat(poly([[640 + d * 6, 344], [640 + d * 18, 346], [640 + d * 20, 526], [640 + d * 8, 526]]), '#7a8f5a'); flat(box(640 + d * 14 - 5, 508, 10, 4), '#f0c24a'); flat(limb([[640 + d * 30, 366, 11], [640 + d * 40, 408, 12], [640 + d * 10, 428, 9]]), d > 0 ? '#fff9ec' : '#ecdcc0'); });
      slab(616, 414, 48, 26, '#8a4632', 0); flat(poly([[619, 414], [640, 419], [661, 414], [658, 408], [640, 413], [622, 408]]), '#fffdf4'); flat(ell(614, 428, 7, 7), '#efb58e'); flat(ell(666, 428, 7, 7), '#f3c6a0'); flat(box(630, 330, 20, 17), '#e0a27c'); const hd = smooth([[616, 306], [620, 284], [640, 274], [660, 284], [664, 306], [655, 330], [640, 338], [625, 330]]); flat(hd, '#e0a27c'); light(hd, '#f8d0ac', L(616, 0, 664, 0, [0, 0], [0.45, 0.5], [1, 1]), 6); flat(smooth([[614, 310], [612, 288], [622, 276], [619, 296]]), '#e8e4da'); flat(smooth([[666, 310], [668, 288], [658, 276], [661, 296]]), '#fffdf6'); [-9, 9].forEach(d => { line([[640 + d - 3, 306], [640 + d, 303.4], [640 + d + 3, 306]], 1.8, '#3a2a22'); line([[640 + d - 4, 298], [640 + d + 4, 298]], 2.4, '#e8e4da'); flat(ell(640 + d * 1.4, 315, 4.4, 3), 'rgba(224,121,90,.45)'); }); flat(poly([[640, 304], [645, 315], [637, 315]]), '#fbe0c4'); line([[633, 321], [640, 325.4], [647, 321]], 2, '#b8503f'); }
    }
    c.save(); c.globalCompositeOperation = 'lighter'; [[330, 460, 330], [130, 260, 260]].forEach(([a, b, d]) => flat(poly([[a, 100], [b, 100], [b + d, H], [a + d - 70, H]]), lin(c, 0, 100, 0, 330, null, 'rgba(255,214,130,0)', `rgba(255,214,130,${(0.07 * live).toFixed(3)})`))); c.restore();
    // the two of them
    const lean = near01(u, 0.45, 0.7), mx = 640 + sway, hy = y - 111 * s, groom = { id: 'groom', who: JOHN_ART.as('groomArt'), young: true, stoop: 0.04 + lean * 0.06, x: gx, y, h: 320, f: 1, col: GROOM_COL }, bride = { id: 'bride', who: JOHN_ART.as('brideArt'), young: true, lady: true, stoop: lean * 0.05, x: bx, y, h: 300, f: -1, col: BRIDE_COL, skirt: true };
    const art = !!groom.who; boxStand(c, BX, BY + 60 * BS, 646); musicBox(c, BX, BY, BS, S.ang * 6, 1 - near01(u, 0.85, 1) * 0.6, near01(S.mt, 0.9, 2.1), u < 0.5); // the cushion lifts the two rings; once they are given it is empty
    armOver(c, groom, [mx - 23, hy + 20], true); person(c, { ...groom, ph: 0, face: true, smile: true, noArm: true }); if (!art) flat(ell(gx + 14, y - 126 * s, 5, 5), '#f0c24a');
    { const v = smooth([[bx - (art ? -10 : 6), y - (art ? 160 : 178) * s2, 1], [bx + (art ? 24 : 20), y - (art ? 160 : 176) * s2], [bx + 46, y - 130 * s2], [bx + 58, y - 60 * s2], [bx + 78, y - 6, 1], [bx + 22, y - 8, 1], [bx + 12, y - 110 * s2]]); flat(v, 'rgba(255,253,246,.92)'); light(v, '#e6d6b8', L(bx, 0, bx + 74, 0, [0, 0], [0.5, 0.35], [1, 0.9]), 4, 0.6); }
    if (art) armOver(c, bride, [mx + 1, hy + 13]); // her far arm goes to him, from behind her; the near one has the tulips
    person(c, { ...bride, ph: 0, face: true, smile: true, noArm: true }); if (!art) for (let i = 0; i < 6; i++) flat(ell(bx + 14 - i * 7, y - 172 * s2 - Math.sin(i / 5 * Math.PI) * 6, 5, 4.4), i % 2 ? '#ffd95e' : '#fffdf6'); // a small wreath
    armOver(c, groom, art ? [mx - 26, hy + 14] : [mx - 3, hy + 6]); if (!art) armOver(c, bride, [mx + 6, hy + 3]);
    const qx = bx - 17, qy = y - 99 * s2; posy(c, qx, qy, -0.3 + lean * 0.05); armOver(c, { ...bride, fist: true }, [qx + 5, qy + 3]); // her yellow tulips, held close at her breast
    for (let i = 0; i < 26; i++) flat(ell(240 + hash(i, 41) * 800 + Math.sin(S.ang + i) * 20, 120 + (hash(i, 42) * 460 + S.ang * 12 * (0.4 + hash(i, 43))) % 460, 2, 2), `rgba(255,252,232,${(0.8 * live).toFixed(3)})`);
    c.restore();
    layer(c, g2 => PAINT.on(g2, 1, () => [[-60, 1], [W + 60, -1]].forEach(([x, d]) => { flat(poly([[x, 560], [x + d * 300, 600], [x + d * 320, H + 40], [x, H + 40]]), '#80573a'); flat(poly([[x, 540], [x + d * 306, 584], [x + d * 306, 606], [x, 566]]), '#a98056'); })), tune.fgBlur * 0.4); // empty pews, close to us
    cool(c, near01(u, 0.78, 1) * tune.lonelySpring * 1.5); // the colour runs out with the spring
    const wh = 1 - near01(S.mt, 0, 1.8); if (wh > 0) { c.fillStyle = `rgba(255,240,205,${wh})`; c.fillRect(0, 0, W, H); } softVignette(c, 0.06 + 0.2 * (1 - live));
  });

  // ---- D2.9 The works of the music box --------------------------------------------------------------------------------
  function gearWheel(x, y, r, ang, col) {
    const c = GC, n = Math.round(r / 5.6), pts = []; for (let i = 0; i < n * 4; i++) { const a = (i - 0.5) / (n * 4) * Math.PI * 2, q = i % 4 < 2 ? r + 7 : r - 3; pts.push([Math.cos(a) * q, Math.sin(a) * q]); }
    flat(ell(x + 4, y + 7, r + 5, r + 5), 'rgba(40,24,26,.3)'); c.save(); c.translate(x, y); c.rotate(ang); const p = poly(pts), a = -ang; flat(p, col); light(p, mix(col, '#fff0b8', 0.55), L(-Math.cos(a) * r, -Math.sin(a) * r, Math.cos(a) * r, Math.sin(a) * r, [0, 0], [0.5, 0.46], [1, 1]), 6); flat(ell(0, 0, r * 0.64, r * 0.64), mix(col, '#4a2c1c', 0.55)); for (let i = 0; i < 4; i++) line([[0, 0], [Math.cos(i * Math.PI / 2) * r * 0.62, Math.sin(i * Math.PI / 2) * r * 0.62]], r * 0.14, col); flat(ell(0, 0, r * 0.2, r * 0.2), col); flat(ell(0, 0, 5, 5), '#4a3328'); c.restore();
  }
  let GC = null;
  const drawGears = paint(function (c, S) {
    const g = S.g; if (!g) return; GC = c; const full = GEAR_PINS.every((_, j) => g.on.includes(j)), sp = g.spin, brass = '#c99b48', all = box(-20, -20, W + 40, H + 40);
    flat(all, '#7a5642'); light(all, '#a87a58', R(640, 320, 40, 640, [0, 1], [0.5, 0.5], [1, 0]), 3); c.strokeStyle = 'rgba(66,42,34,.35)'; c.lineWidth = 2.4; c.beginPath(); for (let i = 0; i < 9; i++) { c.moveTo(0, 60 + i * 86); c.quadraticCurveTo(640, 48 + i * 86 + hash(i, 4) * 24, W, 64 + i * 86); } c.stroke();
    flat(box(380, 192, 562, 290), 'rgba(50,30,32,.3)'); flat(box(334, 310, 44, 18), brass); flat(ell(322, 319, 13, 26), '#d9ab58'); flat(ell(322, 319, 5, 14), '#8a6a2c'); const b = slab(372, 176, 560, 290, '#8a3f30', 0); side(b, 372, 932, '#b05a42', 0.8); flat(box(392, 196, 520, 250), '#4a3036'); light(box(392, 196, 520, 250), '#6b4a48', R(640, 320, 10, 320, [0, 1], [1, 0]), 3); // the box, its back off, and the key
    const dr = box(840, 234, 48, 174); flat(dr, '#a87a38'); light(dr, '#e6c070', L(840, 0, 888, 0, [0, 0], [0.5, 0.48], [1, 1]), 5); for (let i = 0; i < 9; i++) { flat(ell(850 + (i * 17 + sp * 22) % 34, 248 + i * 18, 2.2, 2.2), '#6b4a24'); const pl = full ? Math.sin(sp * 6 + i * 1.3) * 3 : 0; line([[890, 250 + i * 18], [908, 250 + i * 18 + pl]], 4, '#dfe5ea'); } // the drum and its comb
    gearWheel(GEAR_FIX[0], GEAR_Y, 56, sp, brass); gearWheel(GEAR_FIX[1], GEAR_Y, 56, -sp * 0.99 + 0.3, brass);
    GEAR_PINS.forEach(([px, r], j) => { if (g.on.includes(j)) return; c.save(); c.setLineDash([8, 11]); c.lineCap = 'round'; c.strokeStyle = 'rgba(255,240,206,.75)'; c.lineWidth = 3.4; c.beginPath(); c.arc(px, GEAR_Y, r, 0, 7); c.stroke(); c.restore(); flat(ell(px, GEAR_Y, 7, 7), '#dfe5ea'); });
    slab(300, 532, 680, 160, '#5f4238', 0); flat(box(310, 542, 660, 140), '#b9a98c'); light(box(310, 542, 660, 140), '#d9caa8', R(500, 560, 10, 420, [0, 1], [0.5, 0.45], [1, 0]), 3); // a tray for the loose wheels
    GEAR_LOOSE.forEach(([hx, hy, r], i) => { const j = g.on[i], [x, y] = g.at[i]; gearWheel(x, y, r, j < 0 ? 0.2 * i : j === 0 ? -sp * 56 / 62 + 0.28 : sp * 56 / 48, i === 1 ? '#a39a8a' : '#e0b25a'); if (j < 0 && g.grab !== i && !full && g.back[i] <= 0 && dist(x, y, hx, hy) < 4) invite(c, x, y, r + 26, '150,130,90'); });
    softVignette(c, 0.12);
  });
  return { things: { sprout, tulip, wateringCan, woodChair, musicBox, drawDealWindow, drawGears }, scenes: { dawn, clock, street, desk, door: doorScene, boxkey, wedding } };
})();
const { sprout, tulip, wateringCan, woodChair, musicBox, drawDealWindow, drawGears } = DAY2ART.things;
Object.assign(DAY_DRAW, DAY2ART.scenes);
