// PROTOTYPE - NOT FOR PRODUCTION
// John from the approved sheet (design/art/approved-2026-12-26/john-sheet.png), in parts, on the skeleton of rigdata.js (johnArt).
// cut-john.py cuts the parts; this file only places them: rig.js still decides every pose. tune.johnArt 0: John as he was.
// Used wherever he is seen from the side in his coat; and in the hospital's nightshirt (o.gown); not facing us. Until every part has loaded, who() is empty and he stays the old John.
'use strict';
const JOHN_ART = (() => {
  // px, py: a part's pivot. cx, j: a strip laid out straight, its middle line and the heights of its joints. In pixels of the sheet.
  const PARTS = {
    coat_head: {w: 150, h: 149, px: 63.0, py: 131.0},
    coat_neck: {w: 28, h: 70, px: 13.0, py: 48.0},
    coat_body: {w: 181, h: 440, cx: 90, j: [60.0, 140.1, 219.3, 420.3]},
    coat_arm: {w: 61, h: 267, cx: 30, j: [22.0, 134.5, 253.6]},
    coat_hand: {w: 43, h: 79, px: 26.0, py: 14.0},
    coat_fist: {w: 44, h: 52, px: 22.0, py: 10.0},
    shirt_leg_near: {w: 73, h: 343, cx: 36, j: [28.0, 191.5, 337.6]},
    shirt_leg_far: {w: 73, h: 343, cx: 36, j: [28.0, 191.0, 337.0]},
    shirt_heel: {w: 58, h: 45, px: 15.0, py: 13.0},
    shirt_toe: {w: 38, h: 25, px: -35.0, py: -8.0},
  };
  // In the infirmary (cut-gown.py): the same parts in a nightshirt, bareheaded, bare legs, slippers
  const GOWN = { coat_head: 'gown_head', coat_body: 'gown_body', coat_arm: 'gown_arm', shirt_leg_near: 'gown_leg', shirt_leg_far: 'gown_leg', shirt_heel: 'gown_heel', shirt_toe: 'gown_toe' }; let worn = null; // worn: what he has on while he is being drawn
  for (const [n, g] of Object.entries(GOWN)) PARTS[g] = PARTS[n];
  // Paul's sheet was drawn over John's (cut-paul.py), so he goes on the same skeleton with parts of his own; the friend at the tavern is made from him
  const HEAD = { side_: { w: 146, h: 150, px: 61, py: 135 }, friend_: { w: 146, h: 150, px: 61, py: 135 }, owner_: { w: 168, h: 199, px: 75, py: 183 }, buyer_: { w: 168, h: 197, px: 75, py: 182 } }, WEAR = { paulArt: {}, friendArt: {}, ownerArt: {}, buyerArt: {} }, LID = { john: ['#b59d95', '#4a4348', 1.45], other: ['#dea07e', '#6b3f2e', 1.75], her: ['#eeb596', '#7a3f2a', 2.05], ill: ['#d8c9b4', '#6a5048', 2.05] };
  for (const [who, pre] of [['paulArt', 'side_'], ['friendArt', 'friend_'], ['ownerArt', 'owner_'], ['buyerArt', 'buyer_']]) for (const n of Object.keys(GOWN).concat('coat_neck', 'coat_hand', 'coat_fist')) {
    if (HEAD[pre].w > 150 && n.startsWith('shirt')) { WEAR[who][n] = 'friend_' + n; continue; } // the two rich men (cut-owners.py) are only seen above the sill
    WEAR[who][n] = pre + n; PARTS[pre + n] = { ...PARTS[n], ...(n === 'coat_head' ? HEAD[pre] : null), file: `assets/paul/${pre + n}.webp` }; }
  // John as a young man and Mary (cut-young.py), whose sheets were drawn over his too. Her skirt hides her legs: only the tips of her shoes are seen.
  const LADY = { nurseArt: 1, maryArt: 1, brideArt: 1, goldArt: 1, illArt: 1, fadedArt: 1, greyArt: 1 }, BODY = { w: 201, h: 569, cx: 100, j: [60, 140.1, 219.3, 563.3] }, BLINK = { paulArt: 1.6, friendArt: 2.9, ownerArt: 0.7, buyerArt: 3.6, youngArt: 2.2, groomArt: 2.2, nurseArt: 1.1, doctorArt: 3.4, ladArt: 0.4, stoutArt: 2.5, greyArt: 3.8, mateArt: 1.3, smithArt: 3.2 };
  { const young = n => 'young_' + n, put = (n, m) => { PARTS[n] = { ...m, file: `assets/young/${n}.webp` }; return n; }, base = pre => ({ coat_neck: put(pre + '_neck', PARTS.coat_neck), coat_hand: put(pre + '_hand', pre === 'ill' ? { w: 44, h: 84, px: 26, py: 14 } : pre === 'mary' ? { w: 42, h: 78, px: 26, py: 14 } : PARTS.coat_hand), coat_fist: put(pre + '_fist', PARTS.coat_fist) }), Y = base('young'), M = base('mary'), I = base('ill');
    for (const n of ['heel', 'toe']) Y['shirt_' + n] = M['shirt_' + n] = I['shirt_' + n] = put(young(n), PARTS['shirt_' + n]);
    const his = { w: 129, h: 140, px: 64, py: 124 }, hers = { w: 146, h: 141, px: 84, py: 124 }; put('young_sad', his); Y.coat_head = put('young_head', his); M.coat_head = put('mary_head', hers); I.coat_head = put('ill_head', hers);
    for (const [who, pre] of [['youngArt', 'young'], ['groomArt', 'groom']]) WEAR[who] = { ...Y, coat_body: put(pre + '_body', PARTS.coat_body), coat_arm: put(pre + '_arm', PARTS.coat_arm), shirt_leg_near: put(pre + '_leg_near', PARTS.shirt_leg_near), shirt_leg_far: put(pre + '_leg_far', PARTS.shirt_leg_far) };
    for (const [who, pre, b] of [['maryArt', 'mary', M], ['brideArt', 'bride', M], ['goldArt', 'gold', M], ['illArt', 'ill', I], ['fadedArt', 'faded', I]]) WEAR[who] = { ...b, coat_arm: put(pre + '_arm', PARTS.coat_arm), coat_body: put((pre === 'ill' ? 'faded' : pre) + '_body', BODY) }; // in her nightdress she is only seen in bed, above the blanket
    // the nurse and the physician (cut-ward.py); he is only seen behind his desk
    const ward = (pre, head, body) => Object.fromEntries(Object.entries({ head, neck: { ...PARTS.coat_neck, w: pre === 'nurse' ? 27 : 26, px: 12 }, body, arm: PARTS.coat_arm, hand: pre === 'nurse' ? { w: 42, h: 78, px: 26, py: 14 } : PARTS.coat_hand, fist: PARTS.coat_fist }).map(([n, m]) => { PARTS[`${pre}_${n}`] = { ...m, file: `assets/ward/${pre}_${n}.webp` }; return ['coat_' + n, `${pre}_${n}`]; }));
    PARTS.nurse_grave = { w: 146, h: 161, px: 76, py: 146, file: 'assets/ward/nurse_grave.webp' }; WEAR.nurseArt = { ...M, ...ward('nurse', { w: 146, h: 161, px: 76, py: 146 }, BODY) }; WEAR.doctorArt = { ...WEAR.ownerArt, ...ward('doctor', { w: 127, h: 146, px: 64, py: 126 }, PARTS.coat_body) };
    // the workers going home and the two men on the ladders (cut-crew-side.py): their own head and coat, the rest is Paul's, his friend's or hers
    for (const who of ['lad', 'stout', 'mate', 'smith', 'grey']) { const her = who === 'grey', own = (n, m) => { PARTS[`crew_${who}_${n}`] = { ...m, file: `assets/crew/side_${who}_${n}.webp` }; return `crew_${who}_${n}`; }, friend = Object.fromEntries(Object.entries(WEAR.friendArt).filter(([n]) => n.startsWith('shirt')));
      WEAR[who + 'Art'] = { ...(her ? M : { ...WEAR.paulArt, ...friend }), coat_head: own('head', her ? hers : { ...PARTS.coat_head, ...HEAD.side_ }), coat_body: own('body', her ? BODY : PARTS.coat_body), coat_arm: own('arm', PARTS.coat_arm) }; }
    WEAR.brideArt.coat_head = put('bride_head', { w: 147, h: 152, px: 84, py: 135 }); }
  const U = 4.06, img = {}, far = {}; let left = Object.keys(PARTS).length; const meta = PARTS; // U: pixels of the sheet to one unit of the skeleton
  for (const n of Object.keys(PARTS)) { const i = new Image(); i.onload = () => { // and a darker copy, for the arm and the leg on his far side
    const k = document.createElement('canvas'); k.width = i.width; k.height = i.height; const q = k.getContext('2d'); q.drawImage(i, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(20,28,40,.24)'; q.fillRect(0, 0, k.width, k.height); img[n] = i; far[n] = k; left--; }; i.src = PARTS[n].file || `assets/john/${n}.png`; }
  // A rigid part: its pivot on p, turned by a
  function part(c, n, p, a, set = img) { n = worn && worn[n] || n; const m = meta[n]; c.save(); c.translate(p[0], p[1]); c.rotate(a); c.scale(1 / U, 1 / U); c.drawImage(set[n], -m.px, -m.py); c.restore(); }
  // A strip bent over its bones: thin slices, turning little by little round each joint. bend: how much of the bones a joint takes.
  // side(t, x): optional [left, right] edges for a slice, for a coat that has to cover what the legs do
  function strip(c, n, pts, bend, o = {}) {
    n = worn && worn[n] || n; const m = meta[n], J = m.j, last = J.length - 1, A = pts.slice(1).map((q, i) => Math.atan2(-(q[0] - pts[i][0]), q[1] - pts[i][1])), set = o.set || img;
    for (let i = 1; i < A.length; i++) { while (A[i] - A[i - 1] > Math.PI) A[i] -= 2 * Math.PI; while (A[i] - A[i - 1] < -Math.PI) A[i] += 2 * Math.PI; }
    const st = A.some((a, i) => i && Math.abs(a - A[i - 1]) > 1) ? 0.8 : o.side ? 1.5 : 3; // finer slices round a sharp bend, or its outside shows teeth
    const at = v => { let i = 0; while (i < last - 1 && v > J[i + 1]) i++; const k = (v - J[i]) / (J[i + 1] - J[i]), q = clamp(k, 0, 1), a = pts[i], b = pts[i + 1], over = (v - J[i] - q * (J[i + 1] - J[i])) / U; let an = A[i];
      const w = bend * (J[i + 1] - J[i]), near = (g, s, f) => { const d = Math.abs(v - J[g]); if (d < w) an = lerp((A[g - 1] + A[g]) / 2, an, ease(d / w)); }; if (i > 0) near(i); if (i < last - 1) near(i + 1);
      return [a[0] + (b[0] - a[0]) * q - Math.sin(A[i]) * over, a[1] + (b[1] - a[1]) * q + Math.cos(A[i]) * over, an]; };
    // the joint itself is rounded off, so that a sleeve bends in a curve and not in a corner
    const soft = v => { const g = J.slice(1, -1).find(q => Math.abs(q - v) < bend * 60); if (g == null) return at(v); const w = bend * 60, a = at(g - w), b = at(g + w), m2 = at(g), u = (v - g + w) / (2 * w), q = k => { const c1 = 2 * m2[k] - (a[k] + b[k]) / 2; return (1 - u) * (1 - u) * a[k] + 2 * u * (1 - u) * lerp(m2[k], c1, 0.25) + u * u * b[k]; }; return [q(0), q(1), at(v)[2]]; };
    for (let v = 0; v < m.h; v += st) { const [x, y, an] = soft(v + st / 2), h = Math.min(m.h - v, st * 2.2); c.save(); c.translate(x, y); c.rotate(an); const e = o.side && o.side(v); if (e) { const n2 = o.side(v + st) || e; c.transform(e[1], 0, (n2[0] - e[0]) * U / st, 1, e[0], 0); } c.drawImage(set[n], 0, v, m.w, h, -m.cx / U, -st / 2 / U, m.w / U, h / U); c.restore(); }
  }
  // Her dress, from the shoulders to just off the ground: the hem is pushed out by whichever foot goes that way, and belly is the child she is carrying
  const carry = (v, b) => { const q = b * 9 * Math.exp(-(((v - 205) / 46) ** 2)); return [q / 2, 1 + q / 26]; };
  function skirt(c, p, belly) {
    const J = BODY.j, end = [p.hip[0], -3], l = Math.min(-19.5, p.skB - 2), r = Math.max(19.5, p.skF + 2);
    strip(c, 'coat_body', [p.sh, p.mid, p.hip, end], 0.3, { side: v => { const k = clamp((v - J[2]) / (J[3] - J[2]), 0, 1), b = carry(v, belly); return [k * (l + r) / 2 + b[0], lerp(1, (r - l) / 39, k) * b[1]]; } });
  }
  // Mary in a chair, from the side: her skirt goes with her thighs, over the knee and down. (x, y): her hips on the page; floor: where her feet are; near, far: her hands on the page.
  // Her far arm goes behind her; far() draws again what is in front of her, over whoever is there. look: her head bent (+) or raised. ill 0..1: from well to ill. It draws all of her but her arms, and gives those back to be drawn when it suits the scene.
  function seated(c, o) {
    const s = o.h / 170, f = o.f || 1, q = v => [(v[0] - o.x) * f / s, (v[1] - o.y) / s], L = (o.floor - o.y) / s, a = o.lean || 0, up = (p, g, l) => [p[0] + Math.sin(g) * l, p[1] - Math.cos(g) * l], hip = [0, 0], mid = up(hip, a * 0.75, 19.5), sh = up(mid, a, 19.5), neck = up(sh, a * 0.8 + 0.12, 14), hd = (o.look || 0) + a * 0.3, side = RIG_DATA.people.johnArt.side, off = d => rot(sh, a, d), kn = o.knee || [36, Math.max(-4, L - 52)], hem = [kn[0] + 5, L - 3], ill = o.ill || 0;
    const on = fn => { c.save(); c.imageSmoothingQuality = 'medium'; c.translate(o.x, o.y); c.scale(f * s, s); fn(); c.restore(); worn = null; }, faces = fn => { worn = WEAR[o.who || 'maryArt']; fn(); if (ill > 0) { c.save(); c.globalAlpha *= ill; worn = WEAR.fadedArt; fn(); c.restore(); } };
    const arm = (at, S, set) => on(() => { const [el, hand] = RIG.two(S, q(at), 27, 29, -1), A = { S, el, hand }; faces(() => { part(c, 'coat_hand', hand, lower(A), set); strip(c, 'coat_arm', [S, el, hand], 0.3, { set }); }); });
    const m = BODY.j, J = [m[0], m[1], m[2], m[2] + 146, m[3]], keep = meta.mary_body.j;
    arm(o.far, off(side.far), far); on(() => { [[hem[0] + 3, far], [hem[0] - 4, img]].forEach(([x, set]) => { worn = WEAR.maryArt; part(c, 'shirt_toe', [x, L - 7.4], 0, set); part(c, 'shirt_heel', [x, L - 7.4], 0, set); });
      faces(() => { const n = worn.coat_body; meta[n].j = J; try { strip(c, 'coat_body', [sh, mid, hip, kn, hem], 0.42, { side: v => { return [0, lerp(1, 0.86, near01(v, m[2], m[2] + 146))]; } }); if (o.belly) { const e = PAINT.ell(11 + a * 8, -14.5, 14.5 * o.belly, 13.5 * o.belly), q = worn === WEAR.fadedArt ? '#738a8e' : '#5e8a90'; PAINT.flat(e, q); PAINT.light(e, PAINT.mix(q, '#33455c', 0.22), PAINT.lin(0, -14 + 15 * o.belly, 0, -14, [0, 1], [0.5, 0.45], [1, 0]), 1, 0.8); } } finally { meta[n].j = keep; } });
      faces(() => part(c, 'coat_neck', sh.map((v, i) => lerp(v, neck[i], 0.62)), a * 0.5 + hd * 0.5)); faces(() => { part(c, 'coat_head', neck, hd * 0.8); }); lids(c, neck, hd * 0.8, ill > 0.5 ? 'illArt' : 'maryArt', o.shut); });
    return { near: () => arm(o.near, off(side.near), img), far: () => { c.save(); c.translate(o.x, o.y); c.scale(f * s, s); c.beginPath(); c.rect(sh[0] + 14, -200, 200, 400); c.clip(); c.scale(1 / (f * s), 1 / s); c.translate(-o.x, -o.y); arm(o.far, off(side.far), far); c.restore(); }, head: [o.x + neck[0] * f * s, o.y + (neck[1] - 14) * s] };
  }
  const GRIP = 6; // from his wrist to the middle of his closed hand
  const rot = (p, a, q) => [p[0] + Math.cos(a) * q[0] - Math.sin(a) * q[1], p[1] + Math.sin(a) * q[0] + Math.cos(a) * q[1]];
  const lower = a => Math.atan2(-(a.hand[0] - a.el[0]), a.hand[1] - a.el[1]), palm = a => rot(a.hand, lower(a), [0, GRIP]);
  // Eyes closed, or a blink, each of them in a time of his own
  function lids(c, at, a, who, shut) {
    if (!(shut ?? (WEAR[who] ? (state.t + (BLINK[who] ?? 3.1)) % 4.3 < 0.13 : blink()))) return; const [skin, lash, ry] = LID[LADY[who] ? who === 'illArt' || who === 'fadedArt' ? 'ill' : 'her' : WEAR[who] ? 'other' : 'john'];
    c.save(); c.translate(at[0], at[1]); c.rotate(a); (LADY[who] ? [[2.1, -14, 1.75], [11.6, -14, 1.5]] : [[2.35, -13.55, 1.5], [12.7, -13.8, 1.05]]).forEach(([x, y, r]) => { c.fillStyle = skin; c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, 7); c.fill(); c.strokeStyle = lash; c.lineWidth = 0.45; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r * 0.9, y + 0.7); c.lineTo(x + r * 0.9, y + 0.7); c.stroke(); }); c.restore();
  }
  const HX = [-5.2, 6]; // the hips are set apart, as he is seen three-quarter
  const foot = (c, l, dx, set) => { const u = near01(l.pitch, 0.75, 1.25), a = lerp(l.pitch, 2.9, u), an = [l.an[0] + dx, l.an[1]], ball = rot(an, a, [10.3, 5]), flatten = lerp(Math.min(0, l.pitch), a, u); part(c, 'shirt_toe', rot(ball, flatten, [-10.3, -5]), flatten, set); part(c, 'shirt_heel', an, a, set); }; // u: on his knees the foot lies back along the ground, sole up
  const limb = (c, l, i, set) => { foot(c, l, HX[i], set); strip(c, i ? 'shirt_leg_far' : 'shirt_leg_near', [l.h, l.kn, l.an].map(q => [q[0] + HX[i], q[1]]), 0.24, { set }); };
  // Lying down, his far arm falls to his side like the near one, by k
  const limp = ({ near, far }, k) => { const by = q => far[q].map((v, i) => v + (far.S[i] + near[q][i] - near.S[i] - v) * k); return { S: far.S, el: by('el'), hand: by('hand') }; };
  // o.shut: eyes closed (else he blinks). o.reach: his near hand has hold of something. o.open: it has not, what is held is in the other. held(point, tilt, dir): draws what is in his near hand, which then closes round it.
  function draw(c, j, o, held) { worn = o.gown ? GOWN : WEAR[o.who] || null; if (o.grave && worn && worn.coat_head === 'young_head') worn = { ...worn, coat_head: 'young_sad' }; if (o.grave && worn && worn.coat_head === 'nurse_head') worn = { ...worn, coat_head: 'nurse_grave' }; try { drawn(c, j, o, held); } finally { worn = null; } }
  function drawn(c, j, o, held) {
    const p = j.p;
    const wear = fn => { c.save(); c.imageSmoothingQuality = 'medium'; c.translate(j.x, j.y); c.rotate(p.tilt); c.scale(p.dir * p.wide * j.s, j.s); fn(); c.restore(); }, page = q => { const X = q[0] * p.dir * p.wide * j.s, Y = q[1] * j.s, C = Math.cos(p.tilt), S = Math.sin(p.tilt); return [j.x + X * C - Y * S, j.y + X * S + Y * C]; };
    const arm = (a, hand, set) => { part(c, hand, a.hand, lower(a), set); strip(c, 'coat_arm', [a.S, a.el, a.hand], 0.3, { set }); };
    wear(() => {
      if (!o.lying && !o.ground) blob(c, (p.legs[0].an[0] + p.legs[1].an[0] + p.hip[0] * 2) / 4, 0, 31, 6, 0.24);
      if (!o.noArm) arm(o.limp ? limp(p, o.limp) : p.far, 'coat_hand', far); const lap = i => { if (worn !== GOWN) return; const l = p.legs[i], h = [l.h[0] + HX[i], l.h[1]], k = [l.kn[0] + HX[i], l.kn[1]], e = [lerp(k[0], l.an[0] + HX[i], 0.32), lerp(k[1], l.an[1], 0.32)], g = PAINT.limb([[...h, 12], [...k, 10], [...e, 10.5]]); PAINT.flat(g, i ? '#93a2b3' : '#b3c1cf'); }; // the nightshirt goes with his thighs, over the knee
      const her = LADY[o.who]; if (her) { if (!o.noFeet) { foot(c, p.legs[1], 0, far); foot(c, p.legs[0], 0, img); } } else { limb(c, p.legs[1], 1, far); lap(1); limb(c, p.legs[0], 0, img); lap(0); }
      part(c, 'coat_neck', p.sh.map((v, i) => lerp(v, p.neck[i], 0.62)), lerp(p.a2, p.hd, 0.5));
      // below the hips the coat hangs, and is pushed out by whichever leg goes that way
      if (her) skirt(c, p, o.belly || 0); else {
      const J = meta.coat_body.j, full = (J[3] - J[2]) / U, len = p.tilt || !(o.kneel > 0) ? full : Math.min(full, -p.hip[1] - 3), X = d => p.legs.map((l, i) => { const D = l.kn[1] - l.h[1], q = d / Math.max(8, D); return HX[i] + (q < 1 ? lerp(l.h[0], l.kn[0], q) : l.kn[0] + (l.an[0] - l.kn[0]) * 0.4 * clamp((d - D) / 36, 0, 1)); });
      const dr = p.drop || 0, sw = lerp((p.hemF + p.hemB) / 2 * 0.55, (p.legs[0].th + p.legs[1].th) / 2, dr), end = [p.hip[0] + Math.sin(sw) * len, p.hip[1] + Math.cos(sw) * len];
      strip(c, 'coat_body', [p.sh, p.mid, p.hip, end], 0.35, { side: v => { const d = (v - J[2]) / U; if (d <= 0) return null; const x = X(d * 0.98), mid = lerp(p.hip[0], end[0], d / len), w = lerp(12.5, 17, d / len), k = near01(d, 0, 22) * (1 - dr), l = Math.min(-w, Math.min(...x) - mid - 7), r = Math.max(w, Math.max(...x) - mid + 7); return [lerp(0, (l + r) / 2, k), lerp(1, (r - l) / (2 * w), k)]; } }); }
      if (o.col.scarf) PAINT.scarfSide(p.sh[0] + Math.sin(p.a2) * 5, p.sh[1] - Math.cos(p.a2) * 5, p.a2, p.F * 0.09 - Math.min(0.2, Math.max(0, p.can)) * 0.1 + (p.drop ? p.a2 * near01(-p.a2, 0.2, 1.1) : 0)); // hers, and never without it
      part(c, 'coat_head', p.neck, p.hd * 0.8);
      lids(c, p.neck, p.hd * 0.8, o.who, o.shut);
    });
    if (held) held(page(palm(p.near)), p.can, p.dir);
    if (!o.noArm) wear(() => arm(p.near, (held || o.reach) && !o.open ? 'coat_fist' : 'coat_hand', img));
  }
  // One arm of his by itself, over somebody else (armOver in people.js): from o.sh to a point on the page
  function arm(c, o, to, back) {
    const s = o.h / 170, f = o.f || 1, q = v => [(v[0] - o.x) * f / s, (v[1] - o.y) / s], S = q(o.sh), [el, hand] = RIG.two(S, q(to), 27, 29, -1), set = back ? far : img, a = { S, el, hand }; worn = WEAR[o.who] || null;
    c.save(); c.imageSmoothingQuality = 'medium'; c.translate(o.x, o.y); c.scale(f * s, s); if (!o.noHand) part(c, o.fist ? 'coat_fist' : 'coat_hand', hand, lower(a), set); strip(c, 'coat_arm', [S, el, hand], 0.3, { set }); c.restore(); worn = null;
  }
  // His legs over the edge of a seat (johnSit in people.js): the thighs slope down to where the shins just reach the floor
  function sitLegs(c, x, seatY, floorY, s, f, who) {
    worn = WEAR[who] || null;
    const L = (floorY - seatY) / s, kn = Math.max(4, L - 43.6), run = Math.sqrt(Math.max(400, 1600 - (kn - 2) * (kn - 2)));
    c.save(); c.imageSmoothingQuality = 'medium'; c.translate(x, seatY); c.scale(f * s, s);
    [1, 0].forEach(i => { const dx = 2 + i * 1.5; limb(c, { h: [dx, 2], kn: [dx + run, kn], an: [dx + run - 2, L - 7.4], pitch: 0 }, i, i ? far : img); }); c.restore(); worn = null;
  }
  const who = () => tune.johnArt && left === 0 ? 'johnArt' : undefined; // for person({ who }): him as on the sheet, or as he was
  const as = n => who() && n; // for person({ who }): 'paulArt' or 'friendArt', once they are there
  const front = (c, x, y, a) => { worn = WEAR.maryArt; c.save(); c.imageSmoothingQuality = 'medium'; c.translate(x, y); c.scale(-1.28, 1.28); part(c, 'coat_head', [-1, 1], a); lids(c, [-1, 1], a, 'maryArt'); c.restore(); worn = null; }; // her head on her as she sits facing us (wifeSeated in day3art.js), turned to our left
  return { as, draw, arm, seated, front, part: (c, who, n, p, a, k = 1) => { worn = WEAR[who]; c.save(); c.translate(p[0], p[1]); c.scale(k, k); part(c, n, [0, 0], a); c.restore(); worn = null; }, sitLegs, palm, GRIP, who };
})();
