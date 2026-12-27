// PROTOTYPE - NOT FOR PRODUCTION
// Everyone who walks, sits or reaches, in the demo's painted look (paint.js; rules: design/art/demo-art-style.md).
// Side views share one skeleton: hip 80, shoulder 136 and head 158 up, on a body 170 high; arms are two bones, 27 and 25.
'use strict';
const hex6 = col => '#' + parseC(col).slice(0, 3).map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
// John: the one cold person in every picture. grey: 0 as he was, 1 as he is now.
function johnCol(grey) { return { john: true, scarf: true, coat: mixc('#6a5646', '#3a4a57', grey), legs: mixc('#3e3833', '#2c3741', grey), skin: mixc('#e2b9a0', '#d3cdc7', grey), hair: '#eef2f3', hat: '#2e3a45' }; }

const PEOPLE = (() => {
  const { flat, light, smooth, poly, ell, line, limb, mix, clipTo } = PAINT, R = PAINT.rad, L = PAINT.lin;
  // One sleeve and its mitten hand, from the shoulder to a wrist; the elbow hangs down and back.
  function sleeve(sh, to, a, b, w, coat, lit, skin, back) {
    const dx = to[0] - sh[0], dy = to[1] - sh[1], d = Math.hypot(dx, dy) || 1, far = (a + b) * 0.985, wr = d > far ? [sh[0] + dx * far / d, sh[1] + dy * far / d] : to, el = dx < -4 || !tune.rig ? PAINT.elbow(sh, wr, a, b, -1) : RIG.two(sh, wr, a, b, -1)[0];
    const parts = PAINT.armParts(sh, el, wr, w); parts.forEach(p => flat(p, coat)); if (!back) [parts[1], parts[3]].forEach(p => light(p, lit, L(sh[0] - w[0], 0, sh[0] + w[0] * 3, 0, [0, 0], [0.5, 0.45], [1, 1]), 3, 0.7));
    const l = Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1, ux = (wr[0] - el[0]) / l, uy = (wr[1] - el[1]) / l, r = w[2]; flat(ell(wr[0] + ux * r * 0.8, wr[1] + uy * r * 0.8, r * 1.35, r * 1.05, Math.atan2(uy, ux)), skin); return wr;
  }
  // ---- Mary grown: one design for her at every size, in the same units as everyone (a body 170 high) ----
  // Her head from the side: a soft brow, a small nose, a round chin, her hair put up in a knot. C: { skin, hair, ill }
  function maryHead(C) {
    const sk = C.skin, ill = C.ill || 0, sd = mix(sk, '#b3603f', 0.2), hr = C.hair, hd = mix(hr, '#4a2420', 0.32), hl = mix(hr, '#ffd08a', 0.42), rose = (a, b = 1) => `rgba(222,112,88,${(a * (1 - ill * b)).toFixed(3)})`;
    const kn = ell(-15.5, -11.5, 8.2, 7.6, -0.5); flat(kn, hd); light(kn, hr, L(-22, -6, -10, -18, [0, 0], [0.5, 0.45], [1, 1]), 4); line([[-20.5, -10.5], [-16.5, -17], [-10.5, -13]], 0.8, hl); // the knot
    const f = smooth([[-8, -13], [8, -14], [12.4, -6.5], [11, -2.4], [12.4, 1], [17, 5.2], [12.6, 7], [14.2, 9.4], [12, 10.8], [13.2, 13.4], [9.6, 18.2], [3, 17.4], [-5, 12], [-11, 4]]);
    flat(f, sd); light(f, sk, L(-7, 8, 5, 0, [0, 0], [0.45, 0.5], [1, 1]), 4); flat(ell(5.4, 7.2, 4.2, 3), rose(0.34)); if (ill) flat(ell(6.6, 3.6, 4, 2), `rgba(96,78,108,${0.26 * ill})`);
    line([[5.6, 0.2], [8, 2.5], [10.8, 0.8]], 1.05, '#3a2622'); line([[5.7, 0.4], [4.4, 1.3]], 0.8, '#3a2622'); line([[4.8, -4.6], [7.8, -6.6], [11, -5.2]], 0.85, hd); // lowered lashes, a thin brow
    line([[9.2, 10], [11, 11.3], [13.1, 10.1]], 1.15, mix('#c2584a', '#a08a8e', ill)); flat(ell(12.9, 6.4, 0.7, 0.45), mix(sd, '#8a4a3a', 0.4));
    flat(ell(-3.6, 4.2, 2.3, 3.4, 0.15), mix(sk, sd, 0.3)); line([[-4.2, 2.8], [-2.6, 4.2], [-4, 5.8]], 0.6, sd); flat(ell(-3.6, 8.6, 0.9, 1.1), '#e9c46a');
    const h = smooth([[12.6, -7, 1], [14, -13.5], [7, -20.5], [-6, -21], [-16, -13], [-16, 1], [-11, 9.5], [-7, 9, 1], [-6.5, 2.5], [-3.5, -0.6], [1.5, -1.6], [5, -6], [9, -8.6]]); flat(h, hr); light(h, hd, L(-15, 8, 2, -10, [0, 1], [0.5, 0.45], [1, 0]), 3, 0.75); light(h, hl, R(5, -17, 1, 13, [0, 1], [0.5, 0.45], [1, 0]), 3, 0.55);
    [[[10.5, -10.5], [1, -14], [-9.5, -13]], [[7, -8], [-2, -9], [-11.5, -8.5]], [[2.6, -3.4], [-5, -4], [-12.4, -5]]].forEach(q => line(q, 0.6, hd)); line([[-6.6, 8], [-5.4, 12], [-7.4, 14.6]], 0.8, hr); // how it is combed back, and one loose strand
  }
  // Her dress from the side, bodice and skirt in one piece. p: { hip, a: lean of her back, front, back: the hem, y: the hem's height }, belly 0..1: the child she carries
  function maryDress(p, C, belly) {
    const X = p.hip[0], Y = p.hip[1], cs = Math.cos(p.a), sn = Math.sin(p.a), T = (x, y, k) => [X + x * cs - y * sn, Y + x * sn + y * cs, k], b = belly, q = C.coat, dk = mix(q, '#33455c', 0.42), lt = mix(q, '#fff0cc', 0.42), hem = p.y ?? -4;
    const d = smooth([T(-2, -65), T(-9.5, -58), T(-11.5, -44), T(-7.5, -26), T(-9, -14), [X - 14.5, Y + 6], [X - 16, Y + 40], [p.back - 3, hem, 1], [p.front + 3 + b * 3, hem, 1], [X + 16 + b * 6, Y + 38], [X + 13 + b * 12, Y + 8], T(9 + b * 19, -6), T(7.5 + b * 19, -20), T(7 + b * 4, -32), T(12.5, -43), T(9.5, -55), T(5.5, -64)]);
    flat(d, q); light(d, dk, L(X - 19, 0, X + 8, 0, [0, 1], [0.5, 0.5], [1, 0]), 3, 0.85); light(d, lt, L(X, 0, X + 24 + b * 6, 0, [0, 0], [0.5, 0.3], [1, 1]), 3, 0.6);
    if (b) clipTo(d, () => { const g = ell(...T(12, -13).slice(0, 2), 17 * b, 17 * b); light(g, lt, R(...T(17, -20).slice(0, 2), 1, 17, [0, 1], [0.5, 0.5], [1, 0]), 2.5, 0.6); line([T(17 * b + 6, 3).slice(0, 2), [X + 8, Y + 14], [X - 4, Y + 10]], 0.9, mix(q, dk, 0.6)); }); // round and full, the cloth gathered under it
    clipTo(d, () => { const w = b ? [-31, -33] : [-23, -24]; flat(poly([T(-20, w[0] - 2.2), T(24, w[1] - 2.2), T(24, w[1] + 2.2), T(-20, w[0] + 2.2)]), C.sash); [[-6, -12], [3, 1], [10 + b * 4, 12 + b * 4]].forEach(([u, v]) => line([[X + u, Y + 16], [X + u + (v - u) * 0.4, Y + 44], [X + v, hem]], 0.9, mix(q, dk, 0.55))); flat(poly([[X - 60, hem - 5], [X + 70, hem - 5], [X + 70, hem - 2.6], [X - 60, hem - 2.6]]), mix(q, '#fffaf0', 0.5)); }); // a sash, the folds, a band at the hem
    return T;
  }
  const maryCollar = T => { flat(smooth([T(-5, -66), T(6, -67), T(10, -59), T(5, -54), T(-1, -57), T(-7, -59)]), '#fffaf0'); };
  // One arm of hers: a gathered shoulder, a sleeve in one shape, a white cuff, and a hand with a thumb.
  function maryArm(S, el, h, C, back) {
    const q = back ? mix(C.coat, '#33455c', 0.42) : mix(C.coat, '#33455c', 0.1), sk = back ? mix(C.skin, '#b3603f', 0.25) : C.skin, l = Math.hypot(h[0] - el[0], h[1] - el[1]) || 1, u = [(h[0] - el[0]) / l, (h[1] - el[1]) / l], w = [h[0] - u[0] * 2.4, h[1] - u[1] * 2.4], at = (a, b) => [w[0] + u[0] * a - u[1] * b, w[1] + u[1] * a + u[0] * b], a = Math.atan2(u[1], u[0]);
    flat(smooth([at(-1, -2), at(4, -2.9), at(8.4, -1.9), at(9.4, 0.6), at(6, 2.7), at(-1, 2)]), sk); if (!back) line([at(3, -1.2), at(5.4, -2.6), at(7, -2.7)], 1.5, mix(sk, '#b3603f', 0.12));
    const P = new Path2D(), knob = (x, y, a, b, r = 0) => { const e = new Path2D(); e.ellipse(x, y, a, b, r, 0, -Math.PI * 2, true); return e; }; [limb([[...S, 5.2], [lerp(S[0], el[0], 0.5), lerp(S[1], el[1], 0.5), 5], [...el, 4.3]], 1), limb([[...el, 4.3], [lerp(el[0], w[0], 0.35), lerp(el[1], w[1], 0.35), 4.3], [...w, 2.9]]), knob(...el, 4.3, 4.3), knob(S[0], S[1] + 2, 6.9, 7.8, Math.atan2(el[1] - S[1], el[0] - S[0]) - Math.PI / 2)].forEach(p => P.addPath(p));
    flat(P, q); if (!back) { light(P, mix(C.coat, '#fff0cc', 0.42), L(S[0] - 5, S[1] + 4, S[0] + 14, S[1] - 4, [0, 0], [0.5, 0.4], [1, 1]), 3, 0.45); [[-2.4, -0.5], [1.6, 0.6]].forEach(([v, e]) => line([[S[0] + v, S[1] + 9], [S[0] + v * 1.2 + e, S[1] + 5], [S[0] + v * 0.7, S[1] + 1]], 0.7, mix(C.coat, '#33455c', 0.45))); }
    flat(ell(...at(-0.6, 0), 1.7, 3.5, a), back ? '#d9d6d0' : '#fffaf0');
  }
  const maryCols = (k, ill = 0) => ({ coat: hex6(k.coat), skin: hex6(k.skin), hair: hex6(k.hair), sash: k.sash || mix(hex6(k.coat), '#33455c', 0.35), ill });
  // A mill woman's wool shawl: over the head, held together under the chin, spread over the shoulders. About (0, 0), her head.
  function shawl(col) {
    const dk = mix(col, '#22262d', 0.26), cape = smooth([[-8, 8], [-17, 21], [-20, 46, 1], [-4, 51], [15, 43, 1], [13, 25], [8, 13], [2, 9]]), hood = smooth([[9, -16, 1], [2, -20], [-9, -18], [-16.5, -6], [-15, 7], [-9, 15], [4, 17], [9, 14, 1], [3, 8], [0, -3], [3, -11]]);
    flat(cape, col); line([[5, 17], [-3, 31], [-7, 47]], 1.2, dk); line([[8, 17], [7, 31], [9, 43]], 1.2, dk); flat(hood, col); light(hood, mix(col, '#e6ebef', 0.12), L(-16, 0, 6, -10, [0, 0], [0.5, 0.4], [1, 1]), 2, 0.8); line([[9, -16], [3, -11], [0, -3], [3, 8], [8, 14]], 1.8, dk); line([[-9, 15], [-1, 17.5], [6, 16.5]], 1.4, dk);
  }
  // A head from the side, about (0, 0), facing right. The rig (rig.js) puts it on its own neck.
  function headOf(c, o, { k, cold, skin, skD, hair, hat, hc }) {
      if (o.lady && o.young) return maryHead(maryCols(k, o.ill));
      const p = smooth([[-11, 8], [-13, -6], [-4, -15], [8, -13], [12.5, -4], [11.5, 9], [4, 15], [-6, 14]]);
      flat(p, skD); light(p, skin, L(-9, 0, 9, 0, [0, 0], [0.42, 0.5], [1, 1]), 6);
      if (o.face !== false) {
        flat(poly([[10.5, -3], [o.lady ? 17 : 18.5, 4.6], [10.5, 6]]), mix(skin, '#ffffff', 0.22)); flat(poly([[10.5, 3.6], [o.lady ? 17 : 18.5, 4.6], [10.5, 6.2]]), skD); flat(ell(-2.5, 1.5, 2.2, 3.2), mix(skin, skD, 0.6));
        if (o.smile || o.lady || o.skirt) flat(ell(6, 6, 3.4, 2.2), `rgba(224,121,90,${0.45 * (1 - (o.ill || 0))})`);
      }
      if (o.face) {
        if (o.ill) { flat(ell(7, 3, 3.6, 2), `rgba(96,78,108,${0.34 * o.ill})`); flat(smooth([[1, 4], [7, 6], [6, 11], [2, 10]]), `rgba(96,78,108,${0.26 * o.ill})`); }
        if (o.smile) line([[5.4, -0.2], [7.4, -2.4], [9.6, -0.2]], 1.2, '#2b1d1c'); else flat(ell(7.4, -0.4, 1.25, 1.7), '#2b1d1c');
        line([[4.4, cold ? -5.6 : -5.4], [10.4, cold ? -4 : -5]], o.lady ? 1 : 1.9, cold ? '#eef2f3' : hair);
        if (o.moustache) flat(smooth([[4, 9.5], [8, 5.6], [13, 6.4], [15.5, 10], [10, 9.6]]), hair);
        else if (o.grave) line([[7.6, 10.2], [9.8, 9.6], [12, 10.4]], 1.2, '#a8574a');
        else if (o.smile || o.lady) line([[7, 9], [9.4, 11.2], [12, 8.8]], 1.2, o.ill ? mix('#b8503f', '#a08a8e', o.ill) : '#b8503f'); else line([[8, 10.4], [12, 10]], 1.2, skD);
      }
      const hl = p2 => light(p2, k.ash ? mix(hc, '#e6ebef', 0.13) : mix(hc, cold || k.cool ? '#9fbccb' : '#ffc97e', cold ? 0.5 : 0.26), L(-4, 0, 16, -14, [0, 0], [0.5, 0.35], [1, 1]), k.ash ? 2 : 7, 0.85);
      if (hat === 'hood' && k.ash) shawl(hc);
      else if (hat === 'hood') { const q = smooth([[6, -20], [-10, -19], [-18, -4], [-17, 16], [-15, 42, 1], [14, 40, 1], [11, 18], [6, 12], [5, -4], [13, -12]]); if (!k.ash) flat(p, mix(hc, '#1c1820', 0.45)); flat(q, hc); light(q, mix(hc, '#cfe0ea', k.ash ? 0.12 : 0.3), L(-14, 0, 14, 0, [0, 0], [0.6, 0.4], [1, 1]), 5, 0.7); } // a shawl over her head: her face stays in its shadow
      else if (hat === 'cap') { flat(smooth([[-12, 5], [-14, -6], [-6, -8], [-6, 3]]), hair); const q = smooth([[-15, -4, 1], [-16.5, -13], [-6, -20.5], [8, -18.5], [15, -11], [14, -5, 1]]); flat(q, hc); hl(q); flat(smooth([[3, -7], [14, -9], [23, -4], [13, -2.4]]), mix(hc, '#141218', 0.45)); }
      else if (hat === 'bowler') { flat(smooth([[-12, 5], [-14, -6], [-6, -8], [-6, 3]]), hair); const q = smooth([[-12, -7, 1], [-13, -17], [0, -23], [13, -17], [12, -7, 1]]); flat(q, hc); hl(q); flat(smooth([[-19, -8], [0, -11], [19, -8], [17, -4.5], [0, -6.5], [-17, -4.5]]), mix(hc, '#141218', 0.4)); }
      else if (hat === 'top') { flat(smooth([[-12, 5], [-14, -6], [-6, -8], [-6, 3]]), hair); const q = poly([[-10, -8], [-12, -39], [12, -39], [10, -8]]); flat(q, hc); hl(q); flat(smooth([[-19, -9], [0, -11], [19, -9], [17, -5.5], [0, -7], [-17, -5.5]]), mix(hc, '#141218', 0.4)); }
      else {
        const full = o.lady || o.young || o.skirt, q = full ? smooth([[-9, 12], [-15.5, 4], [-16, -9], [-6, -18.5], [6, -18], [14, -9, 1], [6, -9], [1, -3], [-2, 6]]) : smooth([[-10, 8], [-15, -2], [-13, -12], [-2, -17], [9, -14, 1], [0, -10.5], [-6, -4]]);
        if (o.lady || o.skirt) flat(ell(-14.5, -5, 6, 6.6), mix(hair, '#2a1a1e', 0.2)); flat(q, hair); light(q, k.ash ? mix(hair, '#e6ebef', 0.13) : mix(hair, k.cool ? '#9fbccb' : '#ffc97e', 0.45), L(-12, 0, 13, -12, [0, 0], [0.55, 0.4], [1, 1]), k.ash ? 2 : 6, 0.7);
      }
    }
  // o: { x, y (feet), h, f (1 faces right), ph, moving, bend 0..1, stoop, col, hat, skirt, face, moustache, smile, lady, young, ill, bag, noArm, t, reach [x, y]: where his near hand is, on the page }
  // id: the same person from frame to frame, so that he walks and turns instead of jumping (rig.js); still: this drawing, not the rig
  function person(c, o) {
    if (tune.rig && !o.still) return RIG.person(c, o);
    if (o.tilt) { const { tilt, ...q } = o; c.save(); c.translate(o.x, o.y); c.rotate(tilt); person(c, { ...q, x: 0, y: 0, reach: null }); c.restore(); return; }
    const s = o.h / 170, k = o.col, bend = o.bend || 0, st = o.stoop || 0, cold = !!k.john, coat = hex6(k.coat), legs = hex6(k.legs), skin = hex6(k.skin), hair = hex6(k.hair), hat = o.hat ?? (cold ? 'cap' : ''), hc = hex6(k.hat || k.coat);
    const dark = mix(coat, cold ? '#1d2731' : '#2a1a26', 0.42), lit = cold || k.cool ? mix(coat, '#a9c6d5', cold ? 0.55 : 0.38) : mix(coat, '#ffd08a', 0.36), skD = cold || k.cool ? mix(skin, '#6d8290', 0.5) : mix(skin, '#a04a34', 0.3), shirt = k.shirt ? hex6(k.shirt) : cold ? '#b9c2c6' : mix(skin, '#f4f1ea', 0.6);
    const f = o.f || 1, hipY = -80 + bend * 9, rot = bend * 1.05 + st, a = o.moving ? Math.sin(o.ph) * 0.36 : 0;
    c.save(); c.translate(o.x, o.y); if (!o.lying) blob(c, 0, s, 30 * s, 6 * s, 0.24); c.scale(f * s, s);
    PAINT.on(c, 1, () => {
      const leg = (ang, back) => {
        const up = o.moving ? Math.max(0, Math.cos(o.ph + (back ? Math.PI : 0))) : 0, knee = [Math.sin(ang) * 38 + up * 5 + bend * 6, hipY + 41 - up * 2.4], x = Math.sin(ang) * 72 - bend * 6, y = -up * 6 - 2, q = back ? mix(legs, '#14121a', 0.35) : legs;
        if (!o.skirt) flat(limb([[0, hipY, 8.5], [...knee, 6], [x, y - 5, 3.9]]), q);
        flat(smooth([[x - 5, y - 8, 1], [x + 4, y - 8], [x + 15, y - 2], [x + 15, y + 2.5, 1], [x - 5, y + 2.5, 1]]), back ? '#1e1719' : '#2a1f20');
      };
      if (o.skirt) {
        leg(-a * 0.4, true); leg(a * 0.4, false); const sw = Math.sin(o.ph || 0) * 3, p = smooth([[-8, -98], [9, -98], [15, -52], [23 + sw, -5, 1], [-21 + sw, -5, 1], [-14, -52]]);
        flat(p, coat); light(p, dark, L(-20, 0, 14, 0, [0, 1], [0.5, 0.5], [1, 0]), 3); light(p, lit, L(0, 0, 22, 0, [0, 0], [0.5, 0.3], [1, 1]), 3, 0.8);
      } else { leg(-a, true); leg(a, false); }
      c.translate(0, hipY); c.rotate(rot);
      const swing = o.moving ? Math.sin(o.ph) * 0.45 : 0, sh = [1, -54], W3 = o.skirt ? [5.4, 4.6, 3.4] : [6.2, 5.2, 3.8];
      const hang = (ang, back) => { const A = ang + (bend > 0 ? bend * 1.4 + Math.sin((o.t || 0) * 7) * 0.18 * bend : 0), B = A + (o.moving ? 0.43 : 0.28), to = [sh[0] + Math.sin(A) * 27 + Math.sin(B) * 25, sh[1] + Math.cos(A) * 27 + Math.cos(B) * 25]; return sleeve(sh, to, 27, 25, W3, back ? dark : mix(coat, dark, 0.25), lit, back ? skD : skin, back); };
      if (!o.noArm) hang(swing, true);
      const body = o.skirt ? smooth([[-3, -64], [-11, -54], [-10, -34], [-8, -15, 1], [9, -15, 1], [11, -36], [10, -54], [5, -64]]) : smooth([[-2, -66], [-12, -55], [-14, -40], [-12.5, -14], [-17, 32, 1], [16, 32, 1], [12, -12], [13, -40], [10, -57], [5, -65]]);
      flat(body, coat); light(body, dark, L(-17, 0, 9, 0, [0, 1], [0.5, 0.55], [1, 0]), 3.5); light(body, lit, L(-2, 0, 17, 0, [0, 0], [0.55, 0.3], [1, 1]), 4, 0.8);
      if (o.skirt) { const q = smooth([[-4, -66], [-14, -52], [-15, -34, 1], [-1, -27], [12, -40, 1], [12, -55], [6, -65]]); flat(q, mix(coat, '#2a1a26', 0.18)); light(q, lit, L(-4, 0, 14, 0, [0, 0], [0.6, 0.4], [1, 1]), 6, 0.5); } // a shawl
      else { flat(poly([[3, -64], [9, -61], [7, -46]]), shirt); line([[10, -46], [12, 30]], 0.8, dark); }
      const hx = 3 + st * 30, hy = -78 + st * 14; flat(limb([[1, -57, 5], [hx - 1, hy + 8, 5]]), skD); if (k.scarf) { c.save(); c.rotate(-rot); const C = Math.cos(rot), S = Math.sin(rot); PAINT.scarfSide(C + 54 * S, S - 54 * C, rot, 0); c.restore(); }
      c.save(); c.translate(hx, hy); if (o.headTurn) c.scale(o.headTurn, 1); headOf(c, o, { k, cold, skin, skD, hair, hat, hc }); c.restore();
      if (!o.noArm) {
        if (o.reach) { const wx = (o.reach[0] - o.x) * f / s, wy = (o.reach[1] - o.y) / s - hipY, cs = Math.cos(-rot), sn = Math.sin(-rot); sleeve(sh, [wx * cs - wy * sn, wx * sn + wy * cs], 27, 25, W3, mix(coat, dark, 0.25), lit, skin); }
        else { const w = hang(-swing, false); if (o.bag) { const q = hex6(o.bag); line([[w[0] - 3, w[1] + 5], [w[0] + 1, w[1] - 1], [w[0] + 5, w[1] + 5]], 1.6, mix(q, '#1c1416', 0.4)); flat(poly([[w[0] - 11, w[1] + 5], [w[0] + 11, w[1] + 5], [w[0] + 13, w[1] + 20], [w[0] - 12, w[1] + 20]]), q); } }
      }
    });
    c.restore();
  }
  // One more arm of a person drawn already, over whatever has come between: to is its hand on the page. sh: its shoulder on the page, if he leans.
  function armOver(c, o, to, back) {
    if (tune.rig && o.id) o = { ...o, sh: RIG.shoulder(o, back) };
    if ((o.col.john || /Art$/.test(o.who)) && tune.rig && JOHN_ART.who()) return JOHN_ART.arm(c, o, to, back);
    if (o.lady && o.young && tune.rig) { const s = o.h / 170, f = o.f || 1, q = p => [(p[0] - o.x) * f / s, (p[1] - o.y) / s], S = q(o.sh), [el, h] = RIG.two(S, q(to), 27, 25, -1); c.save(); c.translate(o.x, o.y); c.scale(f * s, s); PAINT.on(c, 1, () => maryArm(S, el, h, maryCols(o.col), back)); c.restore(); return; }
    const s = o.h / 170, f = o.f || 1, k = o.col, cold = !!k.john, coat = hex6(k.coat), skin = hex6(k.skin), dark = mix(coat, cold ? '#1d2731' : '#2a1a26', 0.42), lit = cold || k.cool ? mix(coat, '#a9c6d5', cold ? 0.55 : 0.38) : mix(coat, '#ffd08a', 0.36), sh = o.sh ? [(o.sh[0] - o.x) * f / s, (o.sh[1] - o.y) / s] : [1, -134];
    c.save(); c.translate(o.x, o.y); c.scale(f * s, s); PAINT.on(c, 1, () => sleeve(sh, [(to[0] - o.x) * f / s, (to[1] - o.y) / s], 27, 25, o.skirt ? [5.4, 4.6, 3.4] : [6.2, 5.2, 3.8], back ? dark : mix(coat, dark, 0.25), lit, skin, back)); c.restore();
  }
  // A child, side view: a big head and a smock. sit: on the floor, legs out. reach: arm held out, 0..1.
  function child(c, o) {
    if (o.art && KID_ART.ready()) { KID_ART.child(c, o); return; } // John and Mary, from their approved picture (kidart.js)
    const s = o.h / 100, k = o.col, coat = hex6(k.coat), legs = hex6(k.legs), skin = hex6(k.skin), hair = hex6(k.hair), dark = k.ash ? mix(coat, '#22262d', 0.28) : mix(coat, '#3a2430', 0.34), lit = k.ash ? mix(coat, '#e6ebef', 0.15) : k.cool ? mix(coat, '#c9dcea', 0.45) : mix(coat, '#ffe2a8', 0.42), skD = k.ash ? mix(skin, '#4a515b', 0.24) : mix(skin, k.cool ? '#8a7480' : '#b0583c', 0.3), sw = o.moving ? Math.sin(o.ph) : 0, r = o.reach || 0, hem = o.girl ? 19 : 14, to = [lerp(8, 29, r), lerp(-31, -47, r)], f = o.f || 1;
    const j = tune.rig ? RIG.body({ ...o, who: 'child', stoop: 0, bend: 0, reach: r ? [o.x + f * to[0] * s, o.y + (to[1] + 24 * Number(o.sit || 0)) * s] : null }) : null, P = j && j.p, dn = P ? P.hip[1] + 30 : o.sit ? 24 : 0, ox = P ? P.hip[0] : 0; // with the rig: legs and arms from the skeleton, the smock and the head on its hips
    c.save(); c.translate(o.x, o.y); blob(c, 0, 0, 22 * s, 5 * s, 0.22); c.scale(P ? P.dir * P.wide : f, 1); c.rotate(o.lean || 0); c.save(); c.scale(s, s);
    PAINT.on(c, 1, () => {
      const shoe = (x, y) => flat(smooth([[x - 4, y - 6, 1], [x + 3, y - 6], [x + 10, y - 1], [x + 10, y + 1, 1], [x - 4, y + 1, 1]]), k.ash ? '#33383f' : '#3a2622');
      if (P) [1, 0].forEach(i => { const l = P.legs[i], q = i ? dark : legs; c.save(); c.translate(l.an[0], l.an[1]); c.rotate(l.pitch); shoe(0, 3); c.restore(); flat(limb([[l.h[0], l.h[1], 5], [...l.kn, 4.2], [l.an[0], l.an[1] - 1, 3.2]], 1), q); });
      else if (o.sit) { flat(limb([[-4, -7, 6.5], [14, -9, 5.4], [30, -4.5, 3.6]]), legs); flat(smooth([[28, -12, 1], [34, -13], [36, 0], [28, 0, 1]]), '#3a2622'); }
      else [-1, 1].forEach(i => { const x = i * 3.4, a = sw * 7 * i; flat(limb([[x, -30, 4.8], [x + a, -5, 3.2]]), i < 0 ? dark : legs); shoe(x + a, -1); });
      if (P) sleeve(P.far.S, r ? [P.near.hand[0] - 2, P.near.hand[1] - 1] : P.far.hand, 16.5, 15, [4.4, 3.8, 2.8], dark, lit, skD, true);
      c.save(); c.translate(ox, dn); if (P) { c.translate(0, -30); c.rotate(P.a1); c.translate(0, 30); }
      if (!P) sleeve([1, -54], [to[0] - 2, to[1] - 1], 16.5, 15, [4.4, 3.8, 2.8], dark, lit, skD, true);
      const hf = P ? clamp(Math.sin(P.hemF) * 12 - 2, -3, 6) : 0, hb = P ? clamp(Math.sin(P.hemB) * 12 + 2, -6, 3) : 0, b = smooth([[-2, -65], [-9, -58], [-11, -42], [-hem + hb, -24, 1], [hem + hf, -24, 1], [10, -44], [8, -58], [4, -65]]); flat(b, coat); light(b, dark, L(-hem, 0, 8, 0, [0, 1], [0.5, 0.5], [1, 0]), 3); light(b, lit, L(-2, 0, hem, 0, [0, 0], [0.5, 0.3], [1, 1]), 4, 0.8);
      if (o.girl) flat(smooth([[-8, -61], [8, -61], [6, -52], [0, -50], [-6, -52]]), '#f7efe0');
      const n = (o.nod || 0) * 5; c.save(); c.translate(1 + n, -78 + n); c.rotate((o.nod || 0) * 0.16);
      if (o.girl) { flat(limb([[-12, 0, 5], [-20, 13, 4.6], [-18, 27, 2]]), hair); flat(poly([[-23, 21], [-14, 20], [-15, 27], [-22, 28]]), '#c94f38'); }
      const p = smooth([[-13, 11], [-17, -5], [-6, -18], [10, -16], [17, -4], [15, 10], [5, 18], [-7, 17]]); flat(p, skD); light(p, skin, L(-13, 0, 11, 0, [0, 0], [0.4, 0.5], [1, 1]), 6);
      if (!k.ash) { // the children of the street are as faceless as everyone there
      flat(poly([[14.4, -1], [20.5, 4.8], [14, 6]]), mix(skin, '#ffffff', 0.25)); if (o.red || !k.cool) flat(ell(8, 7, 4.4, 2.8), o.red ? 'rgba(206,88,72,.6)' : 'rgba(224,121,90,.45)'); flat(ell(-3, 3, 2.6, 3.6), mix(skin, skD, 0.6));
      if (o.smile) { line([[7.4, 0], [9.6, -2.6], [12, 0]], 1.4, '#2b1d1c'); line([[8, 10], [11, 13], [14, 9.6]], 1.5, '#b8503f'); } else { flat(ell(9.8, -0.4, 1.7, 2.3), '#2b1d1c'); line([[10, 11.4], [14, 11]], 1.3, skD); }
      line([[6.6, -6.2], [12.6, o.smile ? -6.4 : -5.2]], 1.6, hair);
      }
      if (o.hat === 'cap') { flat(smooth([[-14, 9], [-17, -4], [-8, -10], [-7, 3]]), hair); flat(smooth([[-18, -5, 1], [-19, -15], [-6, -23], [9, -21], [17, -13], [16, -6, 1]]), hex6(k.hat)); flat(smooth([[4, -8], [16, -10], [25, -5], [14, -3]]), mix(hex6(k.hat), '#22262d', 0.3)); }
      else if (o.hat === 'hood') { c.save(); c.scale(1.14, 1.06); shawl(hex6(k.hat)); c.restore(); }
      else { const q = smooth([[-11, 12], [-18.5, 2], [-17, -13], [-3, -21.5], [12, -18], [18, -7, 1], [6, -10], [-2, -5], [-6, 5]]); flat(q, hair); light(q, mix(hair, k.cool ? '#9fbccb' : '#ffd08a', 0.45), L(-14, 0, 15, -14, [0, 0], [0.55, 0.4], [1, 1]), 6, 0.75); } c.restore();
      if (!P) sleeve([0, -54], to, 16.5, 15, [4.8, 4.1, 3], mix(coat, dark, 0.3), lit, skin); c.restore(); if (P) sleeve(P.near.S, P.near.hand, 16.5, 15, [4.8, 4.1, 3], mix(coat, dark, 0.3), lit, skin);
    });
    c.restore(); if (o.hold) { const [hx, hy] = P ? P.near.hand : [to[0], to[1] + dn]; o.hold((hx + 6) * s, (hy + 4) * s, s); } c.restore();
  }
  // The wooden horse on its rockers, the lowest point at (x, y). worn: 0 bright, 1 faded.
  function toyHorse(c, x, y, s, rock = 0, worn = 0, o = {}) {
    const m = (a, b) => mix(a, b, worn), body = m('#c98344', '#94806c'), lt = m('#ffd08a', '#c9b9a2'), mane = m('#7a3f2a', '#5b4a41'), red = m('#c94f38', '#94685c');
    c.save(); c.translate(x, y); c.rotate(rock * 0.3); c.scale(s, s);
    PAINT.on(c, 1, () => {
      if (!o.noRocker) rocker(c, worn); const g = L(-34, 0, 58, 0, [0, 0.1], [0.5, 0.46], [1, 1]);
      flat(poly([[-20, -38], [-10, -38], [-14, -6], [-22, -6]]), mix(body, '#3a2420', 0.35)); flat(poly([[12, -38], [22, -38], [23, -6], [15, -6]]), mix(body, '#3a2420', 0.35));
      flat(smooth([[-32, -58], [-50, -50], [-51, -20], [-42, -26], [-36, -42]]), mane);
      const p = poly([[-33, -6], [-29, -32], [-36, -52], [-28, -63], [12, -62], [23, -86], [26, -99], [30, -111], [36, -100], [59, -85], [56, -75], [38, -78], [29, -40], [34, -6], [24, -6], [17, -33], [-14, -33], [-23, -6]]); flat(p, body); light(p, lt, g, 6);
      flat(smooth([[31, -108, 1], [18, -100], [6, -62, 1], [17, -58], [25, -78]]), mane); flat(ell(42, -90, 2.2, 2.6), '#2b1d1c'); line([[52, -80], [56, -79]], 1.2, mix(body, '#3a2420', 0.5));
      flat(poly([[-15, -65], [8, -65], [9, -46], [-17, -46]]), red); flat(poly([[-3, -65], [8, -65], [9, -46], [-3, -46]]), mix(red, '#ffb07a', 0.3)); flat(poly([[-17, -49], [9, -49], [9, -46], [-17, -46]]), m('#e6cf90', '#b8a988'));
    });
    c.restore();
  }
  function rocker(c, worn) { const red = mix('#a8402c', '#7f5f56', worn), lt = mix('#e8862e', '#b08a78', worn), a = Math.PI * 0.5; c.lineCap = 'round'; c.lineWidth = 8; c.strokeStyle = red; c.beginPath(); c.arc(0, -92, 90, a - 0.62, a + 0.62); c.stroke(); c.lineWidth = 3.4; c.strokeStyle = lt; c.beginPath(); c.arc(0, -92, 88, a - 0.6, a + 0.3); c.stroke(); }
  function rockerArc(c, x, y, s, rot, worn = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); rocker(c, worn); c.restore(); }
  // A hand close to, reaching along ang from (x, y), its sleeve running back out of the frame. art: which painted hand (handart.js); thumb: only its thumb, over what it holds; curl: 0 open .. 1 a fist, for the old drawing.
  function hand(c, x, y, s, ang, col, slv, o = {}) {
    const sk = hex6(col), C = { hand: sk, handSh: mix(sk, '#6a5868', 0.3), deep: mix(sk, '#4a3a48', 0.5) };
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s * (o.flip ? -1 : 1));
    if (o.art && HAND_ART.ready()) { PAINT.on(c, 1, () => (o.thumb ? HAND_ART.thumb(c, o.art) : HAND_ART.draw(c, o.art, !slv))); c.restore(); return; } if (o.thumb) { c.restore(); return; }
    PAINT.on(c, 1, () => {
      if (slv) { const q = hex6(slv), p = limb([[-760, 0, 60], [-240, 0, 47], [-42, 0, 32]]); flat(p, q); light(p, mix(q, '#a9c6d5', 0.42), L(0, -48, 0, 44, [0, 1], [0.45, 0.35], [1, 0]), 3, 0.8); light(p, mix(q, '#1d2731', 0.5), L(0, 48, 0, -10, [0, 1], [1, 0]), 3, 0.6); if (o.cuff) flat(poly([[-60, -35], [-36, -34], [-36, 34], [-60, 35]]), hex6(o.cuff)); }
      PAINT.mitt(-2, 0, 36, 0, o.curl || 0, 1, C);
    });
    c.restore();
  }
  // One boot from above, toe up the frame.
  function boot(c, x, y, s, col, trouser) {
    const q = hex6(col); c.save(); c.translate(x, y); c.scale(s, s);
    PAINT.on(c, 1, () => {
      flat(ell(6, 6, 32, 68), 'rgba(24,30,46,.22)'); if (trouser) { const t = hex6(trouser), p = limb([[0, 520, 58], [0, 90, 38], [0, 24, 33]]); flat(p, t); light(p, mix(t, '#a9c6d5', 0.35), L(-36, 0, 36, 0, [0, 0], [0.55, 0.3], [1, 1]), 4, 0.8); }
      const p = smooth([[-24, 44, 1], [-29, -14], [-24, -56], [0, -76], [24, -56], [29, -14], [24, 44, 1]]); flat(p, q); light(p, mix(q, '#c3d3dc', 0.4), L(-26, 0, 28, 0, [0, 0], [0.5, 0.46], [1, 1]), 6);
      for (let i = 0; i < 3; i++) line([[-11, -14 + i * 13], [11, -16 + i * 13]], 2.6, mix(q, '#141218', 0.5)); if (trouser) flat(smooth([[-34, 20], [0, 12], [34, 20], [35, 46], [0, 40], [-35, 46]]), mix(hex6(trouser), '#1d2731', 0.25));
    });
    c.restore();
  }
  const mary = { head: maryHead, dress: maryDress, collar: maryCollar, arm: maryArm, cols: maryCols };
  return { mary, person, headOf, armOver, child, toyHorse, rockerArc, hand, boot };
})();
const { person, headOf, armOver, child, toyHorse, rockerArc, hand, boot } = PEOPLE;

// John walking, side on, carrying a light in front of him. what: 'match', 'lamp' or ''. Returns where the flame is.
function johnCarry(c, x, y, h, f, ph, moving, what, o = {}) {
  const s = h / 170, me = { id: 'lamp' + (o.id || ''), x, y, h, f, ph, moving, ground: o.ground, col: johnCol(tune.johnGrey), face: true, moustache: true, stoop: tune.johnStoop + (o.stoop || 0) }; let hd = [x + f * 41 * s, y - 108 * s + (moving ? Math.sin(ph * 2) * 2 * s : 0)], fl = flicker(state.t, 2);
  me.reach = hd; person(c, me); if (tune.rig) hd = RIG.spot(me, 'near'); if (tune.rig && JOHN_ART.who()) hd = [hd[0] - f * 4 * s, hd[1]]; // the light is where his hand is, and close in it
  if (what === 'match') { const m = [hd[0] + f * 8 * s, hd[1] - 14 * s]; PAINT.on(c, 1, () => { PAINT.line([[hd[0] + f * 4 * s, hd[1]], m], 1.6 * s, '#d9bd8c'); PAINT.flat(PAINT.smooth([[m[0], m[1] - 11 * s * fl], [m[0] - 3 * s, m[1] - 2 * s], [m[0], m[1] + 2 * s], [m[0] + 3 * s, m[1] - 2 * s]]), '#ffc45e'); }); return m; }
  if (what === 'lamp') { const lx = hd[0] + f * 9 * s, ly = hd[1] + 3 * s; PAINT.on(c, 1, () => PAINT.lamp(lx, ly, 0.42 * s, fl)); return [lx, ly - 14 * s]; }
  return null;
}
// John sitting on the edge of something, side on: his body above the seat, his legs over its edge.
function johnSit(c, x, seatY, floorY, h, f, o = {}) {
  const s = h / 170, col = johnCol(tune.johnGrey), kx = x + f * 46 * s, L6 = hex6(col.legs), art = tune.rig && !!JOHN_ART.who();
  c.save(); c.beginPath(); c.rect(x - 220 * s, seatY - 320 * s, 440 * s, 320 * s + 10 * s); c.clip();
  person(c, { id: 'sit', x, y: seatY + 80 * s, h, f, ph: 0, col, face: true, moustache: true, stoop: tune.johnStoop + (o.stoop || 0), bend: o.bend || 0, t: o.t || 0, reach: o.reach, open: true, noArm: art });
  c.restore();
  if (art) { const me = { id: 'sit', x, y: seatY + 80 * s, h, f, col }; JOHN_ART.sitLegs(c, x, seatY, floorY, s, f); JOHN_ART.arm(c, { ...me, sh: RIG.shoulder(me) }, RIG.spot(me, 'near')); return; } // his hand in front of his knees
  PAINT.on(c, 1, () => [PAINT.mix(L6, '#14121a', 0.35), L6].forEach((q, i) => { const d = f * i * 7 * s, e = i * 3 * s, X = kx + d;
    PAINT.flat(PAINT.limb([[x - f * 6 * s, seatY + 4 * s + e, 11 * s], [X, seatY + 6 * s + e, 8 * s]], 1), q); PAINT.flat(PAINT.ell(X, seatY + 6 * s + e, 8 * s, 8 * s), q); PAINT.flat(PAINT.limb([[X, seatY + 6 * s + e, 8 * s], [X - f * 2 * s, floorY - 6 * s, 4.4 * s]]), q);
    PAINT.flat(PAINT.smooth([[X - f * 8 * s, floorY - 10 * s, 1], [X + f * 3 * s, floorY - 10 * s], [X + f * 15 * s, floorY - 3 * s], [X + f * 15 * s, floorY, 1], [X - f * 8 * s, floorY, 1]]), '#231c20'); }));
}
// John's head and shoulders facing us, in the scenes that are not yet repainted. glad: 0..1, a smile; pain: eyes screwed shut
function johnFront(c, cx, hy, bottom, shut, glad = 0, pain = 0, o = {}) { PAINT.on(c, 1, () => PAINT.bust(cx, hy, 54, bottom, { shut: Math.max(shut, pain), glad, ...o })); }
function johnCough(c, cx, hy, bottom, pose, o = {}) { const me = { pose, amp: o.amp, tremble: o.tremble }; PAINT.on(c, 1, () => { PAINT.bust(cx, hy, 54, bottom, { ...me, shut: o.shut }); PAINT.arm(cx, hy, 54, 1, me); PAINT.arm(cx, hy, 54, -1, me); }); }
