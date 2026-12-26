// PROTOTYPE - NOT FOR PRODUCTION
// The end of the chapter painted (what happens is in home.js): her room by its window, now and years ago; the dust on her
// chair; the tin soldier being sewn on; her hospital bed and the two hands; the tulips; the diary, his list, her last letter.
// People come from people.js and rig.js, brushes from paint.js, the house and her chair from day3art.js.
'use strict';
const HOMEART = (() => {
  const { flat, light, smooth, poly, ell, box, line, limb, mix, clipTo, SCARF } = PAINT, R = PAINT.rad, L = PAINT.lin;
  const { SNOW, DK, paint, cool, slab, planks, drifts } = DAY1ART.kit, { yard, yardPart, picture, armchair, ironBed, wardWall, beam, veil, blurred } = DAY3ART.kit;
  const M = PEOPLE.mary, ILL = { coat: '#738a8e', legs: '#5d7f84', skin: '#e7dac6', hair: '#96684a', shirt: '#fffaf0' }, pt = (j, q) => [j.x + q[0] * j.p.dir * j.p.wide * j.s, j.y + q[1] * j.s];
  const run = (c, pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); }; // PAINT.line takes three points at most
  const LEATHER = '#8a4f34', PAPER = '#f3e8cc', INK = '#6b4a3a', HIS = '#26304a';

  // ---- Her room ---------------------------------------------------------------------------------------------------
  // The window corner of it, painted (cut-parlour.py), now and years ago. view: what is outside, drawn behind the curtains and the bars.
  const VX = 688, VY = 108, VW = 382, VH = 364, GLASS = [[709, 108], [1051, 108], [1062, 200], [1070, 300], [1070, 472], [688, 472], [690, 300], [698, 200]];
  function parlour(c, n, view) { yard(c, n, '#5b6470'); if (view) { clipTo(poly(GLASS), view); [[874, 106, 12, 368], [688, 284, 382, 13]].forEach(q => yardPart(c, n, ...q)); } }
  // Her armchair from the side, facing the window. part: 'back', then whoever sits in it, then 'front': its near arm
  function chairSide(c, part, dust = 0) {
    c.save(); c.translate(PARLOUR.x, PARLOUR.y - 4); const near = part === 'front', haze = (a, k) => { if (dust > 0) flat(smooth(a), `rgba(222,218,214,${k * dust})`); };
    if (!near) { flat(ell(0, 3, 96, 8), 'rgba(24,18,26,.32)'); picture(c, 'chairSide', -91.7, -254.2, 183.3, 262.5); haze([[-78, -238], [-62, -247], [-46, -243], [-62, -240]], 0.5); haze([[52, -90], [66, -91], [75, -84], [62, -86]], 0.5); }
    else { picture(c, 'chairNear', -91.7, -254.2, 183.3, 262.5); haze([[-38, -119], [-20, -122], [36, -122], [50, -115], [10, -116]], 0.55); }
    c.restore();
  }
  function book(c, x, y, a, s = 1) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); flat(box(-15, -20, 32, 41), '#5f3626'); flat(box(-13, -18, 30, 37), PAPER); const p = box(-17, -21, 30, 41); flat(p, LEATHER); light(p, '#b06e48', L(-17, 20, 13, -20, [0, 0], [0.5, 0.44], [1, 1]), 5); run(c, [[-12, -16], [8, -16], [8, 15], [-12, 15], [-12, -16]], 1.3, '#d0a05c'); c.restore(); }
  const shoots = up => { for (let i = 0; i < 13; i++) sprout(DCTX, 730 + i * 26, 446 + (i % 2) * 14, up + hash(i, 91) * 5, 0); };
  let DCTX = null;
  const johnHome = (c, S) => { const j = S.j || RIG.parlour(S, 0); RIG.paint(c, j, { col: johnCol(tune.johnGrey), open: true, face: true, moustache: true, lying: j.seated > 0.5 }, (h, tilt, dir) => { const q = pt(j, j.p.far.hand); book(c, q[0] + dir * 5, q[1] - 2, dir * 0.12, 1.02); }); return j; };
  const home = paint(function (c, t) { // the last pale sun of the day reaches as far as her chair
    const S = sub('home'), z = S.m === 'sit' ? near01(S.mt, 2.4, tune.chairLook) : 0; DCTX = c; if (!S.j) RIG.parlour(S, 0);
    c.save(); camApply(c, lerp(640, 560, z), lerp(370, 400, z), lerp(1.04, 1.34, z), W); parlour(c, 'cornerNow', () => { shoots(15); });
    const near = S.j.seated > 0.02; chairSide(c, 'back', S.dust); if (near) { johnHome(c, S); chairSide(c, 'front', S.dust); } else { chairSide(c, 'front', S.dust); johnHome(c, S); }
    beam(c, [[700, 100], [1000, 100], [560, H + 40], [200, H + 40]], 'rgba(255,214,150,.11)'); for (let i = 0; i < 16; i++) flat(ell(320 + hash(i, 3) * 420 + Math.sin(state.t * 0.4 + i) * 12, 220 + (hash(i, 4) * 340 + state.t * 6) % 360, 1.6, 1.6), 'rgba(255,240,214,.5)');
    cool(c, tune.lonelyHome); c.restore(); softVignette(c, 0.18);
  });
  const dust = paint(function (c, t) { // the seat and the back of it, from the front, as grey as the room until his hand has been there
    const S = sub('dust'), all = box(0, 0, W, H); flat(all, '#6d767c'); picture(c, 'wallNow', 0, 0, W, H);
    const chair = g => { g.save(); g.translate(640, 681); g.scale(2.95, 2.95); armchair(g, 0, 0, 1, false); g.restore(); }; chair(c);
    if (!S.mask) { const m = document.createElement('canvas'); m.width = 640; m.height = 360; const g = m.getContext('2d'); g.scale(0.5, 0.5); PAINT.on(g, 1, () => { chair(g); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#cfcac8'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 240; i++) flat(ell(hash(i, 1) * W, hash(i, 2) * H, 14 + hash(i, 3) * 34, 6 + hash(i, 4) * 12), i % 2 ? 'rgba(236,232,228,.35)' : 'rgba(168,162,166,.3)'); }); S.mask = m; } // a skin of dust the shape of the chair
    if (S.fresh.length) { const g = S.mask.getContext('2d'); g.save(); g.setTransform(0.5, 0, 0, 0.5, 0, 0); g.globalCompositeOperation = 'destination-out'; S.fresh.forEach(([x, y]) => { const r = tune.dustBrush * 1.12, q = g.createRadialGradient(x, y, r * 0.45, x, y, r); q.addColorStop(0, 'rgba(0,0,0,.8)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }); g.restore(); S.fresh.length = 0; }
    c.save(); c.globalAlpha = 0.74 * (S.m === 'clean' ? 1 - near01(S.mt, 0, 0.9) : 1); c.drawImage(S.mask, 0, 0, W, H); c.restore();
    beam(c, [[760, -20], [1180, -20], [760, H + 20], [240, H + 20]], 'rgba(255,214,150,.12)'); S.puffs.forEach(p => flat(ell(p[0], p[1], 3 + (1 - p[4]) * 9, 2.4 + (1 - p[4]) * 7), `rgba(238,232,224,${0.42 * p[4]})`));
    cool(c, tune.lonelyHome * 0.8); const away = S.m === 'clean' ? near01(S.mt, 0.2, 1.2) : 1 - near01(S.mt, 0, 0.6); hand(c, S.hx + 34 + away * 260, S.hy + 40 + away * 420, 1.5, -2.2, HAND, SLEEVE, { art: 'john_flat', cuff: CUFF, curl: 0.05, flip: true });
    if (S.m === 'wipe' && S.left > 0.93 && !held()) invite(c, 640, 420, 230, '190,176,150'); softVignette(c, 0.16);
  });

  // ---- D3.8b Mary, ill, in the same chair ---------------------------------------------------------------------------
  // Seated, from the side, in the units of clouds (3.76 to one of a body 170 high), the ground at 0. near, far: her hands on the page
  function mary(c, S, near, far, lean) {
    if (JOHN_ART.who()) return JOHN_ART.seated(c, { who: 'fadedArt', x: PARLOUR.x + 2, y: PARLOUR.y - 110, floor: PARLOUR.y - 4, h: PARLOUR.h, near, far, lean: 0.1 + lean * 0.2, look: 0.12 + lean * 0.05 });
    const s = PARLOUR.h / 170 / 3.76, C = M.cols(ILL, 0.7), q = C.coat, dk = mix(q, '#33455c', 0.42), lt = mix(q, '#fff0cc', 0.25), k = 3.76, X = PARLOUR.x + 4, Y = PARLOUR.y - 4, loc = p => [(p[0] - X) / s / k, (p[1] - Y) / s / k], fw = lean * 34, sh = [(4 + fw) / k, -372 / k];
    c.save(); c.translate(X, Y); c.scale(s, s); const arm = (to, back) => { c.save(); c.scale(k, k); const [el, h] = RIG.two(sh, loc(to), 28, 27, -1); M.arm(sh, el, h, C, back); c.restore(); };
    const p = { far: () => { c.save(); c.translate(X, Y); c.scale(s, s); arm(far, true); c.restore(); }, near: () => { c.save(); c.translate(X, Y); c.scale(s, s); arm(near, false); c.restore(); } };
    const d = smooth([[2 + fw, -420], [-28 + fw * 0.8, -410], [-48 + fw * 0.5, -366], [-44, -300], [-54, -220], [-50, -120, 1], [60, -120], [84, 0, 1], [204, 0, 1], [206, -90], [214, -176], [190, -212], [120, -222], [44, -226], [40, -290], [54 + fw * 0.6, -346], [44 + fw, -398], [26 + fw, -418]]); flat(ell(196, -4, 26, 9), '#4a3430'); flat(d, q); light(d, dk, L(-54, 0, 60, 0, [0, 1], [0.5, 0.5], [1, 0]), 2.5, 0.8); clipTo(d, () => { light(box(40, -240, 180, 110), lt, L(0, -230, 0, -170, [0, 1], [0.5, 0.42], [1, 0]), 3, 0.6); flat(poly([[-60, -262], [60, -270], [60, -250], [-60, -240]]), C.sash); [[96, -190, 110, -10], [150, -196, 158, -10], [186, -170, 188, -10]].forEach(l => line([[l[0], l[1]], [l[2], l[3]]], 3, mix(q, dk, 0.5))); });
    flat(limb([[4 + fw, -400, 17], [10 + fw * 1.1, -428, 13.5], [14 + fw * 1.2, -448, 14.5]]), mix(C.skin, '#b3603f', 0.12)); flat(smooth([[-20 + fw, -420], [24 + fw, -426], [42 + fw, -400], [24 + fw, -378], [2 + fw, -388], [-26 + fw, -396]]), '#fffaf0');
    c.save(); c.translate(18 + fw * 1.3, -470); c.scale(k, k); c.rotate(0.1 + lean * 0.06); M.head(C); c.restore(); c.restore(); return p;
  }
  const scarf = paint(function (c, t) {
    const S = sub('scarf'), wr = S.m === 'wrap', u = wr ? S.mt : 0, j = S.j || RIG.beside(S, 0), T = state.t; DCTX = c;
    c.save(); camApply(c, 522, lerp(420, 408, near01(u, 0, 3)), lerp(1.42 + near01(t, 0, 5) * 0.1, 2.1, wr ? near01(u, 0, 3) : 0), W); parlour(c, 'cornerThen', () => { for (let i = 0; i < 13; i++) sprout(c, 730 + i * 26, 446 + (i % 2) * 14, 24, 0.7); });
    const nk = pt(j, j.p.neck), hd = pt(j, j.p.head), put = near01(u, 0.5, 1.7), on = u > 1.7, wipe = near01(u, 3.4, 4.1) * (1 - near01(u, 6, 6.8)), lap = [510, 508], sw = Math.sin(T * 2.6) * 5; // from her lap to his neck; then his cheek
    const back = near01(u, 2, 2.8), rest = [488, 516], hold = [lerp(lap[0] + sw, nk[0] - 8, put), lerp(lap[1] - 16 - Math.abs(sw), nk[1] + 8, put)], n0 = [lerp(hold[0], rest[0], back), lerp(hold[1], rest[1], back)], ch = [hd[0] - (JOHN_ART.who() ? 20 : 12) + Math.sin(u * 3) * 2, hd[1] + (JOHN_ART.who() ? 29 : 14)], near = [lerp(n0[0], ch[0], wipe), lerp(n0[1], ch[1], wipe)], far = [lerp(lerp(lap[0] - 16, nk[0] + 6, put), nk[0] - 4, back), lerp(lerp(lap[1] - 6, nk[1] + 2, put), nk[1] + 34, back)];
    chairSide(c, 'back'); const m = mary(c, S, near, far, wr ? 0.35 + 0.65 * put : 0.3);
    if (!on) m.far(); RIG.paint(c, j, { who: JOHN_ART.as('youngArt'), kneel: 1, col: { ...YOUNG_COL, scarf: on }, young: true, face: true, lying: true }); if (on) m.far();
    if (u > 2.4 && u < 4.4) { const q = near01(u, 2.4, 3.7), gone = near01(u, 3.9, 4.3); c.save(); c.globalAlpha = 1 - gone; if (JOHN_ART.who()) c.translate(14, 5); flat(smooth([[hd[0] - 13, hd[1] + 1 + q * 12, 1], [hd[0] - 10.6, hd[1] + 7 + q * 12], [hd[0] - 13, hd[1] + 9.4 + q * 12], [hd[0] - 15.4, hd[1] + 7 + q * 12]]), '#d3efff'); c.restore(); } // the tear, and her hand that takes it away
    chairSide(c, 'front');
    if (!on) { const a = near, b = far, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; flat(limb([[a[0] - 2, a[1], 7], [mx, my + 9, 9], [b[0] + 2, b[1], 7]]), SCARF.c); PAINT.scarfEnd(a[0], a[1] + 4, 9.4, lerp(84, 58, put), 0.05, true); }
    m.near(); if (!wr) line([[near[0] + 6, near[1] - 5], [near[0] + 17, near[1] - 13]], 1.4, '#eef2f6'); // her needle
    beam(c, [[660, 100], [980, 100], [520, H + 40], [160, H + 40]], 'rgba(255,220,140,.1)'); c.restore(); c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = `rgba(255,214,130,${tune.scarfSun})`; c.fillRect(0, 0, W, H); c.restore(); warmLight(c, 900, 260, 620, 0.2 * tune.scarfSun, '255,214,140'); cool(c, tune.lonelyFarewell * 0.2); softVignette(c, 0.1);
  });
  const sew = paint(function (c, t) { // the end of the scarf on her knee, and the soldier she is sewing to it
    const S = sub('sew'), all = box(0, 0, W, H), T = state.t, done = S.m === 'done'; flat(all, ILL.coat); light(all, '#c3cbc4', R(560, 200, 40, 760, [0, 1], [0.5, 0.45], [1, 0]), 3); [[180, 0, 240, 720], [1080, 0, 1010, 720]].forEach(l => line([[l[0], l[1]], [l[2], l[3]]], 5, 'rgba(70,90,104,.35)'));
    c.save(); c.translate(640, 350); c.rotate(-0.04); const p = poly([[-250, -420], [250, -420], [262, 214], [-262, 214]]); for (let i = 0; i < 15; i++) line([[-248 + i * 35.4, 206], [-250 + i * 35.7, 270 + (i % 3) * 6]], 9, i % 2 ? SCARF.c : SCARF.d); flat(p, SCARF.c); light(p, SCARF.lt, L(-250, 0, 250, -100, [0, 0], [0.5, 0.3], [1, 1]), 4, 0.6); clipTo(p, () => { for (let y = -400; y < 214; y += 21) for (let x = -250; x < 262; x += 26) line([[x, y], [x + 7, y + 9], [x + 14, y]], 2.4, 'rgba(32,74,98,.34)'); }); line([[-258, 176], [258, 176]], 14, SCARF.lt);
    const B = [[-54, -150, 108, 96, '#1f272e'], [-40, -58, 80, 54, '#ecd2bc'], [-88, -6, 176, 118, '#c4574a']]; flat(box(-86, 112, 172, 36), '#dfe6ea'); B.forEach(([x, y, w, h, q]) => { flat(box(x + 5, y + 6, w, h), 'rgba(22,50,68,.28)'); const b = box(x, y, w, h); flat(b, q); light(b, mix(q, '#ffffff', 0.3), L(x, 0, x + w, 0, [0, 0], [0.55, 0.4], [1, 1]), 3, 0.6); }); line([[0, 114], [0, 146]], 3, '#a9b6c0'); [-16, 16].forEach(x => flat(ell(x, -34, 4, 5), '#2b2224')); line([[-10, -16], [0, -12], [10, -16]], 3, '#a8574a'); [22, 56, 90].forEach(y => flat(ell(0, y, 5, 5), '#e9c46a')); line([[-88, 6], [88, 40]], 5, '#f3efe4'); // his cap, his face, his red coat
    SEW_AT.forEach(([x, y], i) => { const o = Math.sign(x), lit = i < S.n; if (lit) { line([[x - o * 13, y - 5], [x + o * 11, y + 5]], 5, '#fffaf0'); } else flat(ell(x, y, 3.4, 3.4), 'rgba(255,250,240,.5)'); });
    if (!done) { const [x, y] = SEW_AT[S.n], o = Math.sign(x), inn = S.m === 'in' ? near01(S.mt, 0, 0.45) : 1, q = S.pull, nx = x + o * lerp(lerp(70, 14, inn), 190, q), ny = y - lerp(lerp(60, 4, inn), 150, q), prev = SEW_AT[Math.max(0, S.n - 1)], sag = (1 - q) * 60; c.strokeStyle = '#fffaf0'; c.lineWidth = 3; c.beginPath(); c.moveTo(S.n ? prev[0] : x - o * 20, S.n ? prev[1] : y + 50); if (S.m === 'pull') { c.quadraticCurveTo((prev[0] + x) / 2 + o * sag, (prev[1] + y) / 2 + sag, x, y); c.quadraticCurveTo((x + nx) / 2, (y + ny) / 2 + sag * 0.6, nx - o * 4, ny + 4); } else c.quadraticCurveTo(x + o * 50, y + 50, nx, ny); c.stroke();
      line([[nx, ny], [nx + o * 44, ny - 34]], 5, '#dfe5ea'); line([[nx + 1, ny - 2], [nx + o * 40, ny - 32]], 1.6, '#ffffff'); hand(c, nx + o * 62, ny - 34, 1.15, o > 0 ? Math.PI - 0.6 : 0.6 - 0.05, ILL.skin, ILL.coat, { art: 'mary_pinch', cuff: '#fffaf0', curl: 0.7, flip: o > 0 }); if (S.m === 'pull' && q < 0.05 && !held()) invite(c, nx, ny, 90, '255,246,214'); }
    c.restore(); warmLight(c, 820, 160, 620, done ? 0.26 : 0.14, '255,214,140'); softVignette(c, 0.14);
  });

  // ---- D3.3 The clouds, from inside, beside her -----------------------------------------------------------------------
  // The same room and the same chair as the scarf, years earlier: she writes and carries their child, he works in the garden outside, and the clouds come over their own street.
  const clouds = paint(function (c, t) {
    const S = sub('clouds'), lit = 1 - S.cover, ill = S.ill, T = state.t, over = S.cover * (0.5 + ill * 0.5), e = near01(S.m === 'end' ? S.mt : 0, 0.3, 4), k = VW / 656, sky = (x, y) => [VX + (x - 562) * k, VY + 6 + (y - 72) * 0.5]; DCTX = c;
    c.save(); camApply(c, lerp(728, 600, e), lerp(350, 400, e), lerp(1.5, 1.72, e), W);
    parlour(c, 'cornerThen', () => {
      const [sx, sy] = sky(900, 172); PAINT.glow(sx, sy, 108, 0.62 * lit + 0.05); flat(ell(sx, sy, 21, 21), mix('#fff6cc', '#dfe0dc', over));
      if (over > 0) { const g = c.createLinearGradient(0, VY, 0, 260); g.addColorStop(0, `rgba(96,108,132,${0.95 * over})`); g.addColorStop(1, `rgba(150,158,174,${0.95 * over})`); c.fillStyle = g; c.fillRect(VX, VY, VW, 160); }
      c.save(); c.beginPath(); c.rect(VX, VY, VW, 222); c.clip(); const off = (1 - S.cover) * 640; CLOUD_AT.forEach(([x, y, s, d], i) => { const [cx, cy] = sky(x + d * off + Math.sin(T * 0.3 + i * 2) * 10, y + 24 + Math.sin(T * 0.4 + i) * 5); DAY3ART.kit.cloud(c, cx, cy, s * k * (1 + ill * 0.22), mix('#98a4ba', '#4f5a72', ill), mix('#dfe5ee', '#7d879c', ill)); }); c.restore();
      yardPart(c, 'cornerThen', VX, 222, VW, 250); if (over > 0) { c.fillStyle = `rgba(62,72,98,${0.42 * over})`; c.fillRect(VX, 222, VW, 250); } // the street and the garden stay in front of the sky, and fall into its shadow
      flat(ell(918, 437, 26, 4), 'rgba(58,48,44,.3)'); person(c, { id: 'garden', who: JOHN_ART.as('youngArt'), x: 922, y: 436, h: 112, f: -1, ph: 0, bend: 0.42 + 0.12 * Math.sin(T * 1.3), t: T, face: true, smile: ill < 0.5, young: true, lying: true, col: YOUNG_COL });
      for (let i = 0; i < 12; i++) DAY2ART.things.tulip(c, 716 + i * 30, 452 + (i % 2) * 14, 26 + (i % 3) * 4, 0.46, Math.sin(T + i) * 0.08); });
    if (over > 0) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(148,156,184,${0.62 * over})`; c.fillRect(-60, -60, W + 120, H + 120); c.restore(); } // the light goes out of the room as well
    clipTo(box(-60, -60, 706, H + 120), () => beam(c, [[700, 110], [1050, 110], [560, H + 40], [180, H + 40]], `rgba(255,220,140,${0.02 + 0.13 * lit})`)); // on the wall and the floor, not across the glass
    chairSide(c, 'back'); const X = PARLOUR.x + 2, Y = PARLOUR.y - 110, pen = [X + 71 + Math.sin(T * 2.4) * 1.4 * (1 - ill), Y - 6], her = JOHN_ART.seated(c, { x: X, y: Y, floor: PARLOUR.y - 4, h: PARLOUR.h, near: pen, far: [X + 58, Y + 2], lean: 0.08 + ill * 0.06, look: 0.08 + ill * 0.16, belly: 1, ill });
    c.save(); c.translate(X + 74, Y + 3); c.scale(0.5, 0.5); c.rotate(-0.1); flat(poly([[-62, -10], [66, -10], [72, 26], [-66, 26]]), '#8a5636'); flat(poly([[-57, -11], [1, -14], [2, 20], [-60, 21]]), '#fffdf4'); flat(poly([[1, -14], [61, -11], [66, 21], [2, 20]]), '#f0e8d4'); for (let i = 0; i < 4; i++) { line([[-50, -4 + i * 6], [-8 - (i === 3 ? 16 : 0), -6 + i * 6]], 1.6, '#9aa2b2'); if (i < 2) line([[10, -6 + i * 6], [54, -4 + i * 6]], 1.6, '#9aa2b2'); } c.restore(); // her notebook, open on her knee
    chairSide(c, 'front'); her.near(); line([[pen[0] + 4, pen[1] + 6], [pen[0] + 15, pen[1] - 16]], 2, '#4a342e'); // and the pen
    { const x = 424, y = 520; c.save(); c.translate(x, y); const q = poly([[-26, -4], [24, -6], [26, 48], [18, 53], [10, 48], [2, 53], [-6, 48], [-14, 53], [-24, 49]]); flat(q, SCARF.c); clipTo(q, () => { for (let i = 0; i < 6; i++) line([[-30, 5 + i * 9], [30, 3 + i * 9]], 2.6, SCARF.d); }); line([[-34, 1], [32, -11]], 2.2, '#efe4c8'); line([[-32, -10], [32, 2]], 2.2, '#efe4c8'); c.restore(); } // the scarf, half knitted, over the arm of her chair
    cool(c, ill * tune.lonelyClouds * (0.9 + 0.3 * S.cover)); if (S.m === 'push' && S.p < 0.15) invite(c, ...sky(920, 220), 118, '110,116,130'); c.restore(); softVignette(c, 0.06 + 0.16 * ill);
  });

  // ---- D3.8c Her hospital bed -----------------------------------------------------------------------------------------
  // Her legs under the blanket: the top of the painted blanket (springbed) is drawn up a little over her legs, stretched out, and more over her toes. It stays flat at her waist: the child is born.
  // [x, how high] along the bed, in the picture's own units; the cloth is stretched between its far edge and the front edge of the mattress.
  const LEGS = [[538, 0], [580, 1], [610, 5], [640, 10], [672, 15], [696, 16], [724, 12], [746, 12], [764, 21], [777, 25], [790, 19], [806, 7], [820, 0]], EDGE = [[538, 449], [560, 429], [578, 420], [592, 416], [634, 416], [642, 421], [760, 421], [878, 421]], LOW = 463;
  const along = (P, x) => { const i = Math.max(1, P.findIndex(p => p[0] >= x)), [x0, y0] = P[i - 1], [x1, y1] = P[i], k = clamp((x - x0) / (x1 - x0), 0, 1); return y0 + (y1 - y0) * k; };
  const rise = x => { let q = 0; for (let i = -4; i <= 4; i++) q += along(LEGS, clamp(x + i * 2.5, 538, 820)); return q / 9; }; // rounded off
  let drape = null;
  function legsUnder(c) {
    const k = 2.125, X0 = 538, Y0 = 350, w = 282;
    if (!drape) { if (!DAY3ART.kit.hasPicture('springbed')) return; const p = document.createElement('canvas'); p.width = 1280 * k; p.height = 720 * k; const pc = p.getContext('2d'); picture(pc, 'springbed', 0, 0, p.width, p.height);
      const d = document.createElement('canvas'); d.width = Math.ceil(w * k); d.height = Math.ceil((LOW - Y0) * k); const dc = d.getContext('2d');
      for (let i = 0; i < d.width; i++) { const x = X0 + i / k, e = along(EDGE, x) + 1.5, top = e - rise(x); dc.drawImage(p, i + X0 * k, e * k, 1, (LOW - e) * k, i, (top - Y0) * k, 1, (LOW - top) * k); }
      drape = d; }
    c.drawImage(drape, X0, Y0, w, drape.height / k);
    const top = x => along(EDGE, x) + 1.5 - rise(x), ridge = []; for (let x = 614; x <= 818; x += 6) ridge.push([x, top(x)]);
    clipTo(poly([...ridge, [860, 440], [860, 470], [596, 470]]), () => { // the light comes from the window: the side turned to us falls into shade
      const q = smooth([[600, 474, 1], [618, 452], [644, 437], [676, 428], [700, 428], [724, 433], [746, 431], [764, 421], [779, 417], [793, 427], [806, 446], [826, 460], [852, 466, 1], [852, 474, 1]]); light(q, '#7c868d', L(0, 415, 0, 466, [0, 0], [0.45, 0.3], [1, 1]), 5, 0.7);
      [[778, 430, 17]].forEach(([x, y, r]) => light(smooth([[x - r * 1.5, 474], [x - r * 0.7, y + 10], [x, y], [x + r * 0.8, y + 12], [x + r * 1.6, 474]]), '#78828a', L(0, y, 0, 468, [0, 0], [1, 1]), 5, 0.45)); }); // rounder at the toes
    [[[702, 414], [720, 424], [742, 428]], [[690, 420], [676, 434], [652, 442]], [[770, 408], [758, 422], [738, 432]], [[783, 410], [789, 430], [787, 452]]].forEach(q => run(c, q, 2, 'rgba(92,106,126,.4)')); // the cloth pulls between her knees and her toes
  }
  const farewell = paint(function (c, t) {
    const S = sub('farewell'), T = state.t; if (S.m !== 'give') { hands2(c, S); return; }
    const g = near01(S.mt, 1.2, 2.8), lay = near01(S.mt, 4.2, 6.2), z = near01(S.mt, 0, 7); c.save(); camApply(c, lerp(520, 516, z), lerp(456, 474, z), lerp(1.5, 1.62, z), W); const room = draw => { c.save(); c.translate(88, 180); c.scale(0.714, 0.714); draw(); c.restore(); }; room(() => picture(c, 'springbed', 0, 0, W, H)); // the infirmary he wakes in himself, years ago and in spring (cut-farewell.py)
    const hs = 300 / 170, SEAT = 562, FLOOR = 660, sx = 604; // he sits on a chair close beside her, on our side of the bed, all of him in sight
    const his = { id: 'husband', who: JOHN_ART.as('youngArt'), x: sx, y: SEAT + 80 * hs, h: 300, f: -1, col: { ...YOUNG_COL, scarf: true }, young: true, face: true, grave: true, stoop: 0.12 + 0.1 * lay, noArm: true, lying: true }, bk = [lerp(lerp(512, 538, g), 556, lay), lerp(lerp(478, 486, g), 534, lay)]; his.reach = [bk[0] + 10, bk[1] + 10]; // he takes the diary, and keeps it on his knee
    const C = M.cols({ ...ILL, coat: '#8fa2b6' }, 0.85), art = !!JOHN_ART.who(), her = { who: 'illArt', x: 0, y: 0, h: 300 }, held = [lerp(lerp(506, 516, g), 513, lay), lerp(lerp(490, 494, g), 494, lay)]; // held: her hand, that he takes in his
    if (art) JOHN_ART.arm(c, { ...her, sh: [454, 450] }, [500, 492], true); // her far arm, at rest in her lap
    // She leans back on the pillow: one long line from her neck to her hips, and her legs go straight on under the blanket
    const gown = smooth([[436, 437], [445, 431], [456, 435], [466, 448], [476, 466], [492, 479], [540, 488], [540, 526, 1], [470, 510], [450, 501], [437, 482], [427, 460], [427, 446]]); flat(gown, art ? '#aab2c2' : C.coat); light(gown, art ? '#c4cad7' : '#b9c8d6', L(436, 480, 474, 456, [0, 0], [0.5, 0.42], [1, 1]), 3);
    [[[452, 494], [462, 484], [476, 479]], [[447, 484], [456, 477], [464, 474]]].forEach(q => run(c, q, 1.6, 'rgba(120,130,152,.45)')); // where the gown creases at her waist
    if (art) { const a = -0.16 + 0.22 * lay; JOHN_ART.part(c, 'illArt', 'coat_neck', [444, 438], a * 0.6, 1.76); JOHN_ART.part(c, 'illArt', 'coat_head', [lerp(442, 445, lay), lerp(428, 429, lay)], a, 1.76); } else { c.save(); c.translate(lerp(446, 450, lay), lerp(406, 408, lay)); c.scale(1.76, 1.76); c.rotate(-0.3 + 0.24 * lay); flat(limb([[-3, 10, 4.6], [-2, 20, 4.8]]), mix(C.skin, '#b3603f', 0.1)); M.head(C); c.restore(); } flat(smooth([[432, 441], [441, 436], [453, 437], [461, 445], [455, 452], [445, 446], [435, 449]]), '#fffaf0'); // her white collar
    room(() => { clipTo(poly([[540, 447], [560, 428], [592, 416], [640, 415], [664, 421], [760, 419], [878, 421], [878, 326], [930, 326], [930, 662], [912, 662], [912, 575], [538, 575]]), () => picture(c, 'springbed', 0, 0, W, H)); legsUnder(c); }); // the blanket again, over her lap and her legs
    const near = () => { if (art) JOHN_ART.arm(c, { ...her, sh: [443, 452] }, held); else { c.save(); c.translate(446, 452); c.scale(1.76, 1.76); const [el, h] = RIG.two([0, 0], [(held[0] - 446) / 1.76, (held[1] - 452) / 1.76], 28, 27, -1); M.arm([0, 0], el, h, C, false); c.restore(); } }; near();
    const far = [lerp(sx - 52, held[0] + 21, lay), lerp(548, held[1] + 3, lay)], sh = RIG.shoulder(his); if (art) JOHN_ART.arm(c, { ...his, sh: [sh[0] - 12, sh[1] + 2], fist: lay > 0.9 }, far, true); // his other hand, from his knee to hers, and it closes on it
    { const wood = '#8f6243', dk = '#6f4a34', post = (x0, y0, x1, y1, w, q) => flat(poly([[x0 - w, y0], [x0 + w, y0], [x1 + w * 0.8, y1], [x1 - w * 0.8, y1]]), q), x = sx; flat(ell(x - 14, FLOOR + 2, 84, 7), 'rgba(70,52,44,.26)');
      post(x - 26, SEAT + 6, x - 29, FLOOR - 7, 4, dk); post(x + 30, SEAT + 6, x + 34, FLOOR - 7, 4, dk); [[SEAT - 90, 9], [SEAT - 58, 7]].forEach(([y, h]) => flat(poly([[x + 46, y], [x + 55, y], [x + 55, y + h], [x + 45, y + h]]), dk)); // the far legs, and the back seen from its side
      post(x + 53, SEAT - 106, x + 42, SEAT + 4, 4.6, wood); post(x - 36, SEAT + 6, x - 40, FLOOR, 4.8, wood); post(x + 42, SEAT + 4, x + 47, FLOOR, 4.8, wood); flat(poly([[x - 38, 617], [x + 44, 617], [x + 44, 623], [x - 38, 623]]), dk); flat(smooth([[x - 46, SEAT + 1, 1], [x + 48, SEAT + 1, 1], [x + 48, SEAT + 10, 1], [x - 46, SEAT + 10, 1]]), wood); }
    c.save(); c.beginPath(); c.rect(sx - 400, 0, 800, SEAT + 6); c.clip(); person(c, his); c.restore(); if (art) JOHN_ART.sitLegs(c, sx, SEAT, FLOOR, hs, -1, 'youngArt'); book(c, bk[0], bk[1] - 8, -0.1 + g * 0.1 - 0.25 * lay, 0.86); armOver(c, his, his.reach);
    beam(c, [[512, 60], [684, 60], [560, H], [300, H]], 'rgba(255,232,180,.07)'); c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = `rgba(255,208,130,${tune.farewellSun})`; c.fillRect(0, 0, W, H); c.restore(); warmLight(c, 520, 420, 300, 0.24 * tune.farewellSun, '255,214,140'); cool(c, tune.lonelyFarewell * 0.2); c.restore(); softVignette(c, 0.16);
  });
  function hands2(c, S) { // k: how far hers has let go
    const k = ease(S.k), gone = S.m === 'gone' ? near01(S.mt, 0, 1.6) : 0, T = state.t, g = S.grip || 0, all = box(0, 0, W, H); flat(all, '#b9c0c4'); picture(c, 'linen', 0, 0, W, H); flat(all, 'rgba(120,128,140,.22)');
    if (S.m === 'hold' && S.mt > 0.6 && !held() && S.k < 0.9) invite(c, 660, 390, 210, '255,226,170'); // behind the hands, so that they stay clear
    const hx = 604 - k * 26 - gone * 34, hy = 356 + k * 14 + gone * 44, x = 730 - g * 26, y = 404 - g * 14, tr = Math.sin(T * 30) * 0.8 * (1 - gone);
    hand(c, x, y + 16, 1.62, Math.PI + 0.34, YOUNG_COL.skin, YOUNG_COL.coat, { art: 'young_hold', cuff: '#fbf6ea', curl: 0.2 + 0.2 * g, flip: true }); // his, under hers
    hand(c, hx, hy, 1.34, 0.3 + k * 0.1 + gone * 0.08, ILL.skin, '#a9b9c8', { art: ['mary_hold', 'mary_flat', k], cuff: '#fffaf0', curl: 0.72 * (1 - k) + 0.04 }); // hers
    if (HAND_ART.ready()) hand(c, x, y + 16, 1.62, Math.PI + 0.34, YOUNG_COL.skin, YOUNG_COL.coat, { art: 'young_hold', flip: true, thumb: true }); else { c.save(); c.translate(x - 52 + tr, y - 40 + (1 - g) * -26); c.rotate(Math.PI + 0.7); const th = limb([[-54, -4, 20], [0, 0, 19], [34, 4, 15]]); flat(th, mix(YOUNG_COL.skin, '#6a5868', 0.1)); light(th, YOUNG_COL.skin, L(0, 18, 0, -18, [0, 0], [0.5, 0.45], [1, 1]), 4); c.restore(); } // his thumb over the back of her hand
    warmLight(c, 640, 380, 420, 0.12 * (1 - k), '255,206,130'); cool(c, tune.lonelyFarewell * k); softVignette(c, 0.14 + 0.1 * k);
  }
  const tulips = paint(function (c, t) { // the first bulbs, years on; every one of them opens on the same morning, and her chair is empty
    const S = sub('tulips'), k = S.k; c.save(); camApply(c, lerp(700, 640, k), lerp(420, 372, k), lerp(1.4, 1.06, k), W); yard(c, 'tulips', '#c9d984');
    cool(c, tune.lonelyFarewell * 0.6);
    [568, 586, 604].forEach((y, r) => { for (let i = 0; i < 16; i++) { const x = 528 + i * 24 + r * 8 + hash(i, 71 + r) * 6; if (x > 898) continue; const o = near01(k, 0.05 + hash(i, 40 + r) * 0.25, 0.6 + hash(i, 50 + r) * 0.4), h = 44 + r * 6 + hash(i, 75 + r) * 15; if (o < 0.12) sprout(c, x, y, h * 0.86, 0.8); else tulip(c, x, y, h * lerp(0.88, 1, o), (0.5 + 0.5 * o) * (0.8 + r * 0.1), Math.sin(state.t * 0.8 + i * 0.7 + r) * 0.1); } });
    warmLight(c, 711, 580, 420, 0.16 * k, '255,216,110'); c.restore(); softVignette(c, 0.12);
  });

  // ---- D3.9 The diary ---------------------------------------------------------------------------------------------------
  const { x: BX, y: BY, w: BW, h: BH } = LEAF;
  const lap = c => { const all = box(-200, -200, W + 400, H + 400); flat(all, '#6b4356'); light(all, '#8f6072', R(640, 160, 60, 760, [0, 1], [0.5, 0.45], [1, 0]), 3); [[260, 1], [1020, -1]].forEach(([x, d]) => { const p = smooth([[x - d * 300, 800, 1], [x - d * 190, 330], [x, 190], [x + d * 260, 240], [x + d * 420, 800, 1]]); flat(p, '#313a46'); light(p, '#4b5a68', L(x - 260, 0, x + 260, 0, [0, 0], [0.5, 0.4], [1, 1]), 3, 0.7); }); }; // his knees, in her chair
  const leather = (x, d) => { flat(poly([[x, BY - 14], [x + d * (BW + 14), BY - 14], [x + d * (BW + 14), BY + BH + 14], [x, BY + BH + 14]]), LEATHER); };
  function page(d) { const x = d < 0 ? BX - BW : BX, p = box(x, BY, BW, BH); flat(p, PAPER); light(p, '#fff8e4', L(BX, 0, BX + d * BW, 0, [0, 0], [0.3, 0.5], [1, 1]), 3); light(p, '#d3c19c', L(BX, 0, BX + d * 70, 0, [0, 1], [1, 0]), 4, 0.6); }
  // A leaf, or the cover, on its way over from the right to the left. k 0..1
  function leaf(c, k, cover) { const a = Math.PI * k, x = BX + Math.cos(a) * (cover ? BW + 14 : BW), l = Math.sin(a) * 46, e = cover ? 14 : 0, p = poly([[BX, BY - e], [x, BY - e - l], [x, BY + BH + e - l * 0.4], [BX, BY + BH + e]]), q = cover && k < 0.5 ? LEATHER : cover ? '#d9b98c' : k < 0.5 ? '#fbf1d8' : '#e9dab6'; flat(p, q); light(p, mix(q, '#ffffff', 0.3), L(BX, 0, x + 0.1, 0, [0, 0], [0.5, 0.42], [1, 1]), 4, 0.7); if (cover && k < 0.5) run(c, [[lerp(BX, x, 0.09), BY + 14 - l * 0.09], [lerp(BX, x, 0.93), BY + 14 - l * 0.93], [lerp(BX, x, 0.93), BY + BH - 14 - l * 0.38], [lerp(BX, x, 0.09), BY + BH - 14], [lerp(BX, x, 0.09), BY + 14 - l * 0.09]], 3, '#d0a05c'); return [x, BY + BH * 0.62 - l * 0.7]; }
  const scrawl = (c, x, seed, n = 11) => { for (let i = 0; i < n; i++) { const w = 220 + hash(i, seed) * 130, y = BY + 66 + i * 40, pts = []; for (let q = 0; q <= w; q += 7) pts.push([x + q, y + Math.sin(q * 0.55 + i * 2 + seed) * 3.2]); run(c, pts, 1.7, 'rgba(107,74,58,.55)'); } }; // her writing, too far off to read
  function dried(c, x, y, a, s = 1) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); line([[0, 150], [6, 80], [0, 0]], 4, '#8d9457'); flat(smooth([[2, 120, 1], [-26, 84], [-30, 44, 1], [-8, 84]]), '#9a9a62'); const p = smooth([[-24, -34, 1], [-10, -20], [0, -44, 1], [10, -20], [24, -34, 1], [23, -4], [0, 16], [-23, -4]]); flat(p, '#c08f35'); light(p, '#dfb85a', L(-24, 0, 24, 0, [0, 0], [0.5, 0.42], [1, 1]), 5); c.restore(); }
  const herWords = (c, p) => { c.font = proseFont(); c.textAlign = 'left'; c.textBaseline = 'middle'; wishWords(p).forEach(([s, x, y, n]) => { c.fillStyle = n >= 0 ? '#6e3f2c' : INK; c.fillText(s, PROSE.x + x, PROSE.y + y); }); };
  const pages = paint(function (c) {
    const S = sub('pages'), T = state.t, sh = (S.m === 'still' ? 1 : 1 - S.calm) * (S.n ? 0 : 1), tx = Math.sin(T * 38) * 1.6 * sh, off = lerp(-235, 0, S.n ? 1 : ease(S.k)); lap(c); c.save(); c.translate(off + tx, 0);
    flat(box(BX - 4, BY + 10, BW + 40, BH + 26), 'rgba(24,18,26,.3)'); leather(BX, 1); if (S.n || S.k > 0.5) { if (S.n) { leather(BX, -1); page(-1); } }
    page(1); const right = n => n === 0 ? scrawl(c, BX + 62, 3) : n === 1 ? scrawl(c, BX + 62, 9) : null; if (S.n < 2) right(S.n); if (S.n === 1) flat(box(BX - BW, BY, BW, BH), '#d9b98c'); if (S.n === 2) scrawl(c, BX - BW + 60, 6);
    if (S.n >= 2) dried(c, 880, 330, 0.24, 1.35); if (S.m === 'found') { herWords(c, 0); warmLight(c, 880, 340, 260, 0.3 * near01(S.mt, 0.2, 1.6), '255,214,120'); }
    const c0 = S.m === 'found' ? [1160, 560] : S.n === 0 || S.k > 0 ? leaf(c, S.k, S.n === 0) : [BX + BW, BY + BH * 0.62]; if (S.n === 0 && S.k < 0.03) { line([[BX + BW - 70, BY + BH + 12], [BX + BW - 60, BY + BH + 38]], 5, '#8d9457'); }
    hand(c, c0[0] + 46 + tx, c0[1] + 60 + (S.m === 'found' ? near01(S.mt, 0, 0.8) * 300 : 0), 1.4, Math.PI + 0.7, HAND, SLEEVE, { art: 'john_flat', cuff: CUFF, curl: 0.12, flip: true }); if (S.m === 'turn' && S.k < 0.03 && !held()) invite(c, c0[0] - 40, c0[1], 150, '255,226,170'); c.restore(); cool(c, tune.lonelyDiary * (S.m === 'found' ? 1 - 0.7 * near01(S.mt, 0.2, 1.6) : 1), S.m === 'found' ? { hole: [880, 340, 40 + 190 * near01(S.mt, 0, 1.4)] } : {}); softVignette(c, 0.18);
  });
  // ---- The list ---------------------------------------------------------------------------------------------------------
  const wishes = paint(function (c) {
    const S = sub('wishes'), T = state.t, v = sheetView(); c.save(); c.translate(W / 2, H / 2); c.scale(v.z, v.z); c.translate(-v.x, -v.y); lap(c); leather(BX, 1); leather(BX, -1); page(-1); page(1);
    const show = S.m === 'leaf' && S.turn > 0.5 ? S.page + 1 : S.page;
    if (S.view < 1) { if (S.m === 'read') wishWords(S.page).forEach(([, x, y, n, w]) => { if (n < 0) return; const id = S.page * 3 + n, a = S.got.includes(id) ? 0.2 : S.mt > 0.5 || S.got.length % 3 ? 0.36 + 0.14 * Math.sin(T * 2.6 + n * 2) : 0; if (a) flat(box(PROSE.x + x - 4, PROSE.y + y - 15, w + 13, 31), `rgba(246,196,84,${a})`); }); herWords(c, show); } // what she longed for glows in her own words
    dried(c, 250, 566, 1.35, 0.6);
    flat(box(SHEET.x + 7, SHEET.y + 9, SHEET.w, SHEET.h), 'rgba(70,46,40,.3)'); const sh = box(SHEET.x, SHEET.y, SHEET.w, SHEET.h); flat(sh, '#eef0ee'); light(sh, '#ffffff', L(SHEET.x, SHEET.y + SHEET.h, SHEET.x + SHEET.w, SHEET.y, [0, 0], [0.5, 0.4], [1, 1]), 3); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = HIS; c.font = `bold 27px ${FONT}`; c.fillText('What Mary longed for', SHEET.x + 34, SHEET.y + 46); line([[SHEET.x + 34, SHEET.y + 66], [SHEET.x + 318, SHEET.y + 65]], 2, HIS);
    c.font = `21px ${FONT}`; let pen = null; S.got.forEach((id, i) => { const [x, y] = boxAt(i), w = i === S.got.length - 1 ? S.w : 1, s = WISHES[id], tw = c.measureText(s).width, b = clamp(w / 0.18, 0, 1), q = clamp((w - 0.18) / 0.82, 0, 1); run(c, [[x - 9, y - 9], [x + 9, y - 9], [x + 9, y + 9], [x - 9, y + 9], [x - 9, y - 9]].slice(0, 1 + Math.ceil(b * 4)), 2, HIS); c.save(); c.beginPath(); c.rect(x, y - 24, 24 + tw * q, 48); c.clip(); c.fillStyle = HIS; c.fillText(s, x + 24, y + 1 + Math.sin(i * 2.3) * 1.4); c.restore(); if (w < 1) pen = [x + 24 + tw * q, y + 4 + Math.sin(T * 30) * 2];
      const k = id < WISHES_DONE ? S.tick[id] : 0; if (S.m === 'tick' && id < WISHES_DONE && !k) flat(ell(x, y, 15, 15), `rgba(246,196,84,${0.42 + 0.2 * Math.sin(T * 3 + i)})`); if (k) { line([[x - 7, y], [lerp(x - 7, x - 1, Math.min(1, k * 2)), lerp(y, y + 8, Math.min(1, k * 2))]], 3.6, '#c08a24'); if (k > 0.5) line([[x - 1, y + 8], [lerp(x - 1, x + 13, k * 2 - 1), lerp(y + 8, y - 13, k * 2 - 1)]], 3.6, '#c08a24'); if (k < 1) pen = [x + 6, y]; } });
    if (S.m === 'leaf') leaf(c, S.turn, false);
    const last = S.got.length ? boxAt(Math.min(8, S.got.length)) : [SHEET.x + 80, SHEET.y + 150], [px, py] = pen || [Math.min(1130, last[0] + 300), last[1] + 70]; S.pen = S.pen ? [S.pen[0] + (px - S.pen[0]) * 0.45, S.pen[1] + (py - S.pen[1]) * 0.45] : [px, py]; const [hx, hy] = S.pen, hide = S.m === 'tick' && !pen && S.tick.every(q => q) ? near01(S.mt, 0.3, 1.4) : 0;
    c.save(); c.translate(hide * 160, hide * 520); if (HAND_ART.ready()) HAND_ART.write(c, hx, hy, 1.02, Math.PI + 0.85 + 0.4 * S.view, 'john_pen'); else { hand(c, hx + 60, hy + 66, 1.02, Math.PI + 0.55 + 0.5 * S.view, HAND, SLEEVE, { art: 'john_pen', cuff: CUFF, curl: 0.72, flip: true }); flat(limb([[hx + 2, hy - 2, 2], [hx + 60, hy - 28, 4.4], [hx + 116, hy - 58, 3]], 1), '#8a4a34'); flat(poly([[hx, hy], [hx + 10, hy - 9], [hx + 14, hy - 2]]), '#aebcc4'); } c.restore();
    c.restore(); cool(c, tune.lonelyDiary * (1 - S.got.length / 9) * 0.6); warmLight(c, 420, 340, 620, 0.05 + 0.012 * S.got.length, '255,214,130'); softVignette(c, 0.14);
  });
  const lastpage = paint(function (c) {
    const S = sub('lastpage'), T = state.t, k = 1 - S.shut; lap(c); c.save(); c.translate(lerp(-235, 0, ease(k)), 0); leather(BX, 1); if (S.shut <= 0) leather(BX, -1); page(1); if (S.shut <= 0) page(-1);
    const words = (g, d) => { g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = INK; const font = `italic 22px ${FONT}`; let y = BY + 44; const x0 = d ? BX + 46 : BX - BW + 40; LAST_LETTER[d].forEach((s, i) => { const f = flow(g, 'l' + d + i, s, font, 390, 30), sign = d && i > 2; g.font = sign && i === 4 ? `italic 34px ${FONT}` : font; f.forEach(([q, x, v]) => g.fillText(q, x0 + x + (sign ? 170 : 0), y + v)); y += f.lines * 30 + (sign ? 6 : 16); }); };
    if (S.shut <= 0) { blurred(c, g => { words(g, 0); words(g, 1); }, S.blur * tune.tearBlur); S.tears.forEach(([x, y, at]) => { const a = clamp((T - at) / 0.25, 0, 1); flat(ell(x, y, 15 * a, 13 * a), 'rgba(150,140,130,.22)'); flat(ell(x - 2, y - 2, 11 * a, 9 * a), 'rgba(255,255,255,.35)'); }); } else leaf(c, k, true);
    c.restore(); cool(c, tune.lonelyDiary * 0.35); warmLight(c, 640, 330, 620, 0.12, '255,214,130'); if (S.m === 'read' && S.mt > tune.lastRead) invite(c, 1000, 560, 170, '200,160,90'); softVignette(c, 0.14 + 0.06 * S.blur);
  });

  // ---- D3.9d Mary, far off -------------------------------------------------------------------------------------------------
  const faraway = paint(function (c, t) { // the only colour in all that winter
    const S = sub('faraway'), g = S.see, up = ['go', 'reach', 'notyet'].includes(S.m) ? 1 : 0, end = S.m === 'notyet' ? near01(S.mt, 3, tune.notYet) : 0, out = S.m === 'notyet' ? near01(S.mt, tune.notYet - 1.8, tune.notYet - 0.1) : 0; DCTX = c; if (!S.j) RIG.parlour(S, 0);
    S.z = S.z == null ? 0 : S.z + (up - S.z) * 0.012; const mx = 976, my = 428, far = 1 - 0.1 * S.r; // as he reaches, she is a little farther
    c.save(); camApply(c, lerp(lerp(600, 800, S.z), 826, end), lerp(lerp(385, 352, S.z), 346, end), lerp(lerp(1.14, 1.52, S.z), 1.66, end), W); parlour(c, 'cornerNow', () => { shoots(15); cool(c, tune.lonelyHome * 0.8);
      if (g > 0) { c.fillStyle = rad(c, mx, my - 46, 4, tune.maryGlow * (0.6 + 0.4 * g), [[0, `rgba(255,226,130,${0.95 * g})`], [0.3, `rgba(255,212,110,${0.6 * g})`], [1, 'rgba(255,206,110,0)']]); c.fillRect(VX, VY, VW, VH); c.save(); c.globalAlpha = g; flat(ell(mx + 2, my + 1, 19, 3.6), 'rgba(58,48,44,.34)'); person(c, { id: 'far', who: JOHN_ART.as('goldArt'), x: mx, y: my, h: 104 * far, f: -1, col: { ...WIFE_COL, coat: '#e9bd58' }, lady: true, young: true, face: true, smile: true, skirt: true, lying: true }); c.restore(); } });
    c.save(); snowIn(c); c.restore(); cool(c, tune.lonelyHome, g > 0 ? { hole: [mx, my - 40, tune.maryGlow * 0.9 * g] } : {});
    chairSide(c, 'back'); const seated = S.j.seated > 0.5; if (!seated) chairSide(c, 'front'); johnHome(c, S); if (seated) chairSide(c, 'front');
    beam(c, [[820, 110], [1180, 110], [720, H + 40], [330, H + 40]], `rgba(255,206,110,${0.13 * g + 0.05 * end})`); const hd = pt(S.j, S.j.p.head); warmLight(c, hd[0] + 14, hd[1] + 20, 150, 0.07 * g + 0.05 * end, '255,206,110');
    if (S.m === 'reach' && S.r < 0.08 && !held()) { const h = pt(S.j, S.j.p.near.hand); invite(c, h[0] + 30, h[1], 100, '255,226,150'); } c.restore(); softVignette(c, 0.14); if (out > 0) { c.fillStyle = `rgba(246,241,230,${out})`; c.fillRect(0, 0, W, H); }
  });
  const snowIn = c => clipTo(box(VX, VY, VW, VH), () => { for (let i = 0; i < 34; i++) flat(ell(VX + (hash(i, 21) * VW + Math.sin(state.t * 0.5 + i) * 14) % VW, VY + (hash(i, 22) * VH + state.t * (14 + hash(i, 23) * 14)) % VH, 1.9, 1.9), 'rgba(255,255,255,.75)'); });
  return { scenes: { clouds: (c, t) => (JOHN_ART.who() ? clouds : DAY3ART.scenes.clouds)(c, t), home, dust, scarf, sew, farewell, tulips, pages, wishes, lastpage, faraway } };
})();
Object.assign(DAY_DRAW, HOMEART.scenes);
