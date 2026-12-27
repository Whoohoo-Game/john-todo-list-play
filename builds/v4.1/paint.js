// PROTOTYPE - NOT FOR PRODUCTION
// The painted look of the demo (rules: design/art/demo-art-style.md): clean flat shapes, smooth light, no grain, no
// outlines. Everything is drawn live from paths, so it stays sharp at any zoom and every hand and head can move.
'use strict';
const PAINT = (() => {
  let c; // the context being painted on; set by on()
  // ---- Tools ---------------------------------------------------------------------------
  const smooth = pts => { // a closed soft shape through pts; a third value of 1 makes that point a corner
    const p = new Path2D(), n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = pts[n - 1][2] ? pts[n - 1] : mid(pts[n - 1], pts[0]);
    p.moveTo(s[0], s[1]);
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; if (a[2]) { p.lineTo(a[0], a[1]); if (!b[2]) p.lineTo(...mid(a, b)); } else { const e = b[2] ? b : mid(a, b); p.quadraticCurveTo(a[0], a[1], e[0], e[1]); } }
    p.closePath(); return p;
  };
  const poly = pts => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); return p; };
  const ell = (x, y, a, b, r = 0) => { const p = new Path2D(); p.ellipse(x, y, Math.max(0, a), Math.max(0, b), r, 0, 7); return p; };
  const box = (x, y, w, h) => { const p = new Path2D(); p.rect(x, y, w, h); return p; };
  const flat = (p, col) => { c.fillStyle = col; c.fill(p); };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const line = (pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(...pts[0]); if (pts.length === 3) c.quadraticCurveTo(...pts[1], ...pts[2]); else c.lineTo(...pts[1]); c.stroke(); };
  const limb = (pts, round) => { // a tapering limb through points [x, y, half width]
    const L = [], R = [];
    pts.forEach((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; L.push([q[0] - dy / l * q[2], q[1] + dx / l * q[2]]); R.unshift([q[0] + dy / l * q[2], q[1] - dx / l * q[2]]); });
    if (!round) { L[0][2] = 1; L[L.length - 1][2] = 1; R[0][2] = 1; R[R.length - 1][2] = 1; }
    return smooth([...L, ...R]);
  };
  // Light is a gradient of strength: rad and lin say where it is strong, light() gives it a colour and an edge.
  const rad = (x, y, r0, r1, ...s) => ({ r: [x, y, r0, r1], s }), lin = (x0, y0, x1, y1, ...s) => ({ l: [x0, y0, x1, y1], s });
  const STOPS = new Map();
  function stopsFor(s, col, hard, max) {
    const key = `${s}|${col}|${hard}|${max}`; let out = STOPS.get(key); if (out) return out;
    const e = hard >= 6 ? 26 : Math.min(1.9, hard * 0.4), q = rgb(col).join(','), at = [];
    const curve = a => { let v = (a - 0.5) * e + 0.5 - (1 - a) * 0.5 * (e < 1 ? 1 - e : 0); v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v) * Math.min(1, a * 4) * max; };
    const marks = []; for (let i = 0; i <= 8; i++) marks.push(i / 8, 0.5 + (i / 8 - 0.5) / Math.max(1, e));
    s.forEach(([o, a], i) => {
      at.push([o, a]); if (i === s.length - 1) return; const [o1, a1] = s[i + 1]; if (a1 === a) return;
      const seg = marks.map(m => [(m - a) / (a1 - a), m]).filter(m => m[0] > 0.001 && m[0] < 0.999).sort((x, y) => x[0] - y[0]); seg.forEach(([t, m]) => at.push([o + (o1 - o) * t, m]));
    });
    out = at.map(([o, a]) => [Math.min(1, Math.max(0, o)), `rgba(${q},${curve(a).toFixed(3)})`]);
    if (STOPS.size > 3000) STOPS.clear(); STOPS.set(key, out); return out;
  }
  // hard: 6 and up cuts a clean edge (faces, caps, toys, tools); below that it fades softly (cloth, walls, lamplight)
  function light(p, col, g, hard = 3, max = 1, op = 'source-over') {
    const f = g.r ? c.createRadialGradient(g.r[0], g.r[1], g.r[2], g.r[0], g.r[1], g.r[3]) : c.createLinearGradient(...g.l);
    for (const [o, v] of stopsFor(g.s, col, hard, max)) f.addColorStop(o, v);
    c.fillStyle = f; if (op !== 'source-over') { c.save(); c.globalCompositeOperation = op; } c.fill(p); if (op !== 'source-over') c.restore();
  }
  const clipTo = (p, fn) => { c.save(); c.clip(p); fn(); c.restore(); };
  const near = (v, a, b) => ease(clamp((v - a) / (b - a), 0, 1));

  // ---- Things --------------------------------------------------------------------------
  const INK = '#3a2820', LEG = '#33272b', WOOD = '#7d5233', DK = '#2b1f1d', FRAME = '#4a3226', ICE = '#cfe0ea', COLD = '#8fb0c4';
  // A tall square-headed window on the snow and the mill town. q: left, top, right, bottom, lean; v picks the view.
  function win(q, v, t, bars) {
    const [a, b, d, e, k] = q, w = d - a, S = m => poly([[a - m, e + m], [a + k * 0.6 - m, b - m], [d + k * 0.6 + m, b - m * 1.1], [d + m, e + m]]), p = S(0), n = bars || (w > 300 ? 4 : 3);
    flat(S(Math.max(8, w * 0.045)), FRAME); flat(p, '#86aec6');
    clipTo(p, () => {
      const all = box(a - 40, b - 60, w + 100, e - b + 80), Y = e - w * 0.02, V = [0, 0.12, -0.1, 0.05][v];
      light(all, '#b4d0de', lin(0, b, 0, e, [0, 0.25], [0.55, 0.62], [1, 0.95]), 5); light(all, ICE, rad(a + w * 0.55, e, 10, w, [0, 0.95], [1, 0]), 5);
      if (v !== 2) { const X = a + w * [0.12, 0.62, 0, 0.68][v], h = [0.8, 1.15, 0, 1.05][v]; flat(poly([[X, Y], [X + w * 0.02, e - w * h], [X + w * 0.12, e - w * h], [X + w * 0.16, Y]]), '#66869a'); }
      flat(poly([[a - 20, Y], [a - 20, e - w * (0.42 + V)], [a + w * (0.2 + V), e - w * (0.58 + V)], [a + w * (0.38 + V), e - w * (0.4 + V)], [a + w * (0.38 + V), Y]]), '#5f7f93');
      flat(poly([[a + w * 0.45, Y], [a + w * 0.45, e - w * 0.3], [a + w * 0.68, e - w * 0.44], [a + w * 1.1, e - w * 0.26], [a + w * 1.1, Y]]), '#7492a4');
      flat(poly([[a - 20, e - w * (0.42 + V)], [a + w * (0.2 + V), e - w * (0.58 + V)], [a + w * (0.4 + V), e - w * (0.38 + V)], [a + w * (0.36 + V), e - w * (0.37 + V)], [a + w * (0.2 + V), e - w * (0.52 + V)], [a - 20, e - w * (0.36 + V)]]), ICE);
      if (v !== 1) flat(poly([[a + w * 0.5, Y - w * 0.12], [a + w * 0.56, Y - w * 0.12], [a + w * 0.56, Y - w * 0.05], [a + w * 0.5, Y - w * 0.05]]), '#e8a55a');
      c.fillStyle = '#eef5f8'; c.beginPath(); // snow, falling
      for (let i = 0; i < w * 0.34; i++) { const s = 1.2 + hash(i, v + 90) * w * 0.014, H1 = e - b + 20, x = a + hash(i, v + 91) * (w + 20) + Math.sin(t * 0.8 + i) * 5, y = b - 10 + (hash(i, v + 92) * H1 + t * (16 + s * 7)) % H1; c.moveTo(x + s * 0.75, y); c.ellipse(x, y, s * 0.75, s, 0, 0, 7); }
      c.fill();
      for (let i = 1; i < n; i++) line([[a + w * i / n + k, b - 30], [a + w * i / n, e + 5]], w * 0.032, FRAME);
      for (let y = b + w * 0.34, i = 0; y < e - w * 0.1; y += w * 0.36, i++) line([[a - 10, y + (i % 2 ? 4 : -3)], [d + 30, y + (i % 2 ? -4 : 5)]], w * 0.026, FRAME);
    });
    const f = w / 222 > 1.3 ? 1.3 : w / 222; flat(poly([[a - 26 * f, e + 12 * f], [d + 26 * f, e + 8 * f], [d + 34 * f, e + 30 * f], [a - 34 * f, e + 32 * f]]), FRAME); flat(poly([[a - 26 * f, e + 12 * f], [d + 26 * f, e + 8 * f], [d + 30 * f, e + 17 * f], [a - 30 * f, e + 20 * f]]), '#e6eef2');
  }
  function lamp(x, y, s, lit = 1) { // an oil lamp; lit: 0 out, else how bright
    flat(smooth([[x - 15 * s, y + 4 * s, 1], [x - 17 * s, y - 8 * s], [x - 7 * s, y - 17 * s], [x + 7 * s, y - 17 * s], [x + 17 * s, y - 8 * s], [x + 15 * s, y + 4 * s, 1]]), '#7a5226');
    const gl = smooth([[x - 7 * s, y - 17 * s, 1], [x - 14 * s, y - 36 * s], [x - 5 * s, y - 56 * s], [x - 5 * s, y - 78 * s, 1], [x + 5 * s, y - 78 * s, 1], [x + 5 * s, y - 56 * s], [x + 14 * s, y - 36 * s], [x + 7 * s, y - 17 * s, 1]]);
    if (!lit) { flat(gl, '#6f8794'); c.save(); c.globalAlpha *= 0.9; flat(limb([[x + 7 * s, y - 24 * s, s], [x + 10 * s, y - 38 * s, 2 * s], [x + 3.5 * s, y - 58 * s, s], [x + 3.5 * s, y - 76 * s, s]]), COLD); c.restore(); return; }
    flat(gl, '#ffb04a'); light(gl, '#ffc96b', rad(x, y - 34 * s, 2, 40 * s * lit, [0, 1], [1, 0.2]), 6); const h = 56 * s * (0.8 + 0.2 * lit);
    flat(smooth([[x, y - h], [x - 6 * s, y - 36 * s], [x, y - 23 * s], [x + 6 * s, y - 36 * s]]), '#fff3cf');
  }
  const halo = (x, y, s, k = 1) => light(ell(x, y, 195 * s, 195 * s), '#ff9a3c', rad(x, y, 4, 190 * s, [0, 0.5], [0.35, 0.28], [1, 0]), 1.6, 0.3 * k, 'lighter');
  const peg = (x, y, s, a, b, d = 1) => { // a painted soldier, as the others make them
    const f = q => [x + q[0] * s, y + q[1] * s], g = lin(x - d * 10 * s, 0, x + d * 10 * s, 0, [0, 0.05], [0.5, 0.45], [1, 1]);
    [[[-9, 0], [-10, -23], [10, -23], [9, 0]], [[-6, -23], [-6, -33], [6, -33], [6, -23]], [[-8, -33], [-7, -49], [7, -49], [8, -33]]].forEach((q, i) => { const p = poly(q.map(f)); flat(p, i === 2 ? DK : b); light(p, a, g, 6, i === 2 ? 0.45 : 1); });
    flat(poly([[-1.2, 0], [-1.2, -11], [1.2, -11], [1.2, 0]].map(f)), DK);
  };
  // The one figure John makes: the shape every block comes out as (the mini game's own profile). h: its height
  function figure(x, y, h, a = '#d5e2e8', b = '#71858f') {
    const s = h / 270, p = smooth(profilePts(x, y, h, templR, s, 30)); flat(p, b); light(p, a, lin(x - 40 * s, 0, x + 40 * s, 0, [0, 0.1], [0.5, 0.48], [1, 1]), 6);
    light(p, mix(b, '#2a2430', 0.55), lin(0, y - 0.79 * h, 0, y - 0.805 * h, [0, 0], [1, 1]), 6, 0.5); if (h > 40) [-9, 9].forEach(q => flat(ell(x + q * s, y - 0.745 * h, 3.2 * s, 4.2 * s), mix(b, '#2a2430', 0.7))); // the tall hat; two dots of eyes
    [[0.5, 35]].forEach(([t, r]) => line([[x - r * s, y - t * h], [x, y - t * h + 7 * s], [x + r * s, y - t * h]], Math.max(0.8, 3.2 * s), mix(b, '#2a2430', 0.35)));
  }
  const block = (x, y, s, d, cold) => { const p = poly([[x - 21 * s, y], [x - 19 * s, y - 34 * s], [x - 9 * s, y - 36 * s], [x - 8 * s, y - 54 * s], [x + 9 * s, y - 53 * s], [x + 10 * s, y - 35 * s], [x + 20 * s, y - 33 * s], [x + 21 * s, y]]); flat(p, cold ? '#a98c70' : '#b06f3a'); light(p, cold ? '#d9c6ab' : '#ffd08a', lin(x - d * 20 * s, 0, x + d * 20 * s, 0, [0, 0.1], [0.5, 0.49], [1, 1]), 6); };
  const knife = (x, y, s, d, cold) => { flat(poly([[x, y], [x - d * 30 * s, y - 17 * s], [x - d * 32 * s, y - 11 * s]]), cold ? '#dfe9ee' : '#ffe2ae'); flat(poly([[x - d * 2 * s, y - 4 * s], [x + d * 20 * s, y + 8 * s], [x + d * 17 * s, y + 14 * s], [x - d * 5 * s, y + 2 * s]]), '#4a2d20'); };
  function horse(x, y, s, d = 1, rock = 0) {
    c.save(); c.translate(x, y + 14 * s); c.rotate(rock * 0.12); c.translate(-x, -y - 14 * s);
    const f = q => [x + d * q[0] * s, y + q[1] * s, q[2]], g = lin(x - d * 30 * s, 0, x + d * 40 * s, 0, [0, 0.15], [0.5, 0.5], [1, 1]), k = smooth([[-50, -10], [0, 14], [50, -10], [52, -3], [0, 23], [-52, -3]].map(f)), p = poly([[-27, 4], [-22, -22], [-30, -44], [4, -45], [17, -74], [21, -84], [25, -75], [45, -63], [42, -53], [27, -56], [20, -24], [27, 3], [19, 4], [10, -19], [-12, -19], [-19, 4]].map(f));
    flat(smooth([[-28, -42], [-44, -38], [-42, -12], [-34, -20], [-29, -32]].map(f)), DK); flat(k, '#a8402c'); light(k, '#e8862e', g, 6); flat(p, '#b8733d'); light(p, '#ffd08a', g, 6); flat(poly([[-8, -46], [8, -46], [6, -33], [-6, -33]].map(f)), '#a8321f'); flat(ell(...f([29, -66]).slice(0, 2), 2 * s, 2.4 * s), DK); c.restore();
  }
  function ship(x, y, s, wave = 0) {
    c.save(); c.translate(x, y - 6 * s); c.rotate(wave * 0.06); const p = (q, col) => flat(poly(q.map(([a, b]) => [a * s, b * s])), col);
    p([[-36, 6], [-48, -22], [50, -26], [36, 6]], '#8d4f2b'); p([[2, 6], [2, -24], [50, -26], [36, 6]], '#b56c3a'); p([[-4, -22], [-4, -112], [1, -112], [1, -22]], FRAME); p([[5, -106], [40, -34], [5, -31]], '#f4ead2'); p([[-9, -98], [-38, -34], [-9, -31]], '#dccfb4'); p([[-2, -112], [20, -118], [-2, -124]], '#c94f38'); c.restore();
  }
  function peacock(x, y, s, fan = 0) {
    c.save(); c.translate(x, y); c.scale(s, s); const n = 9, sp = 0.7 + fan * 1.2;
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 - sp / 2 + sp * i / (n - 1) - 0.3, L = 82 + (i % 2) * 7, ex = -12 + Math.cos(a) * L, ey = -28 + Math.sin(a) * L; flat(limb([[-12, -28, 2], [(ex - 12) / 2, (ey - 28) / 2, 6], [ex, ey, 9]], 1), i % 2 ? '#3f8a86' : '#357672'); flat(ell(ex, ey, 6, 6), '#e0a545'); flat(ell(ex, ey, 3, 3), '#2b4f63'); }
    flat(poly([[-34, 0], [-28, -10], [26, -10], [32, 0]]), '#7d5233'); const b = smooth([[-26, -14], [-22, -40], [-2, -48], [6, -62], [4, -84], [14, -92], [22, -82], [18, -52], [14, -22], [0, -8]]); flat(b, '#2f6b78'); light(b, '#4fa3a5', lin(-20, 0, 26, 0, [0, 0], [0.5, 0.4], [1, 1]), 6);
    flat(poly([[20, -86], [32, -81], [20, -78]]), '#e0a545'); flat(ell(15, -84, 2, 2.2), DK); [-4, 1, 6].forEach(q => { line([[13, -91], [13 + q, -103]], 1.6, '#4fa3a5'); flat(ell(13 + q, -104, 2.4, 2.4), '#e0a545'); }); c.restore();
  }
  function soldier(x, y, s, o = {}) { // a tin soldier; o.faded: the old one, with the bent key in his back
    const F = o.faded, red = F ? '#9c6a60' : '#c94f38', blue = F ? '#6d7f8f' : '#3b5f86', st = (o.step || 0) * 5; c.save(); c.translate(x, y); c.scale(s, s);
    if (o.key) { line([[-12, -60], [-24, -56]], 3, '#8a6a3c'); c.strokeStyle = '#8a6a3c'; c.lineWidth = 3; c.beginPath(); c.arc(-30, -53, 6, 0, 7); c.stroke(); }
    flat(poly([[-10, -42], [-1, -42], [-2 - st, 0], [-11 - st, 0]]), mix(blue, '#1c1416', 0.2)); flat(poly([[1, -42], [10, -42], [11 + st, 0], [2 + st, 0]]), blue); flat(poly([[-14 - st, 0], [-1 - st, 0], [-1 - st, -5], [-11 - st, -5]]), DK); flat(poly([[1 + st, 0], [14 + st, 0], [11 + st, -5], [1 + st, -5]]), DK);
    const b = poly([[-14, -40], [-13, -76], [13, -76], [14, -40]]); flat(b, mix(red, '#3a1c1c', 0.3)); light(b, red, lin(-14, 0, 14, 0, [0, 0], [0.42, 0.45], [1, 1]), 6); [-68, -58, -48].forEach(q => flat(ell(0, q, 1.8, 1.8), '#e6cf90')); flat(poly([[-19, -74], [-12, -75], [-13, -44], [-19, -45]]), mix(red, '#3a1c1c', 0.4)); flat(poly([[12, -75], [19, -74], [19, -45], [13, -44]]), red);
    flat(ell(0, -85, 8.5, 10), F ? '#bfae9f' : '#f3bd92'); flat(ell(-3, -85, 1.2, 1.5), DK); flat(ell(3, -85, 1.2, 1.5), DK); flat(poly([[-9, -91], [-8, -115], [8, -115], [9, -91]]), F ? '#4b4a50' : DK); flat(poly([[-11, -94], [11, -94], [11, -90], [-11, -90]]), F ? '#8a8577' : '#e6cf90'); flat(ell(0, -118, 3.4, 4.4), red); c.restore();
  }
  function bench(x0, x1, y, s, cold, lx, fl = 1) {
    const top = poly([[x0 + 14 * s, y - 9 * s], [x1 - 14 * s, y - 9 * s], [x1, y + 16 * s], [x0, y + 16 * s]]), front = poly([[x0, y + 14 * s], [x1, y + 14 * s], [x1 - 2 * s, y + 44 * s], [x0 + 3 * s, y + 42 * s]]);
    [x0 + 40 * s, x1 - 40 * s].forEach((q, i) => flat(poly([[q - 13 * s, y + 20 * s], [q + 13 * s, y + 20 * s], [q + (i ? 16 : -2) * s, y + 215 * s], [q + (i ? 8 : -12) * s, y + 215 * s]]), '#5a3b28'));
    flat(front, '#6b4529'); flat(top, '#b98450');
    if (cold) { flat(top, '#8f8a84'); light(top, '#cfdee5', lin(x0, 0, x1, 0, [0, 0.2], [0.5, 0.45], [1, 0.9]), 5, 0.8); return; }
    light(top, '#dba05e', rad(lx, y, 5, 260 * s, [0, 1], [0.5, 0.6], [1, 0]), 5); light(top, '#ffc673', rad(lx, y, 4, 150 * s * fl, [0, 1], [0.55, 0.65], [1, 0]), 6); light(top, '#ffe9b8', rad(lx, y, 2, 66 * s * fl, [0, 1], [1, 0]), 6); light(front, '#a86c3c', rad(lx, y + 10 * s, 4, 150 * s * fl, [0, 0.7], [1, 0]), 6);
  }

  // ---- Arms: two bones of fixed length, so an arm bends at the elbow and never grows ---------
  // sh the shoulder, hand the wrist, a and b the upper arm and forearm, q the side (-1 left of the picture, 1 right).
  // A hand held close folds the arm towards us, so the bones look shorter; the elbow hangs down, or out to his side.
  function elbow(sh, hand, a, b, q) {
    const dx = hand[0] - sh[0], dy = hand[1] - sh[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, m = d * a / (a + b);
    const bend = Math.min(a * 0.48, Math.sqrt(Math.max(0, a * a - m * m))), px = -uy, py = ux, way = clamp((py + px * q * 0.6) * 3, -1, 1);
    return [sh[0] + ux * m + px * bend * way, sh[1] + uy * m + py * bend * way];
  }
  // The sleeve over those bones: broad at the shoulder, narrower at the elbow, narrowest at the wrist. w: half widths
  const armParts = (sh, el, hand, w) => { const mid = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; return [ell(sh[0], sh[1], w[0] * 0.96, w[0] * 0.96), limb([[...sh, w[0]], [...mid(sh, el, 0.5), (w[0] + w[1]) / 2 * 1.04], [...el, w[1]]]), ell(el[0], el[1], w[1], w[1]), limb([[...el, w[1]], [...mid(el, hand, 0.35), w[1] * 1.03], [...hand, w[2]]])]; };

  // A sleeved arm built like a person's: two straight bones that bend at one point. The shoulder is round and broad, the upper
  // arm tapers to the elbow, the elbow is a corner on the outside and a crease on the inside, and the forearm is fullest just
  // below it and narrows to the wrist. It is all one filled shape, so no joint shows.
  // pts: [x, y, half width] neck, shoulder, elbow, wrist. o: { paint(path): the coat's own colour and light, lit, dark: colours,
  // d: the side the light is on, soft: how strong, mid: x of his chest, edge: half the width of his chest }
  function sleeve(pts, o) {
    const [N, S, E, W] = pts, [wn, ws, we, ww] = pts.map(q => q[2]), soft = o.soft ?? 1, q = Math.sign(S[0] - o.mid) || 1;
    const dir = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; }, at = (p, n, k) => [p[0] + n[0] * k, p[1] + n[1] * k], on = (a, b, k, n, w) => [lerp(a[0], b[0], k) + n[0] * w, lerp(a[1], b[1], k) + n[1] * w];
    const u1 = dir(S, E), u2 = dir(E, W), n1 = [-u1[1], u1[0]], n2 = [-u2[1], u2[0]], bend = Math.atan2(u1[0] * u2[1] - u1[1] * u2[0], u1[0] * u2[0] + u1[1] * u2[1]), I = Math.sign(bend) || 1, ab = Math.abs(bend); // I: the side of the crook of the arm
    const k = clamp((ab - 0.25) / 1, 0, 1), fold = near(ab, 1.35, 2), out = ab > 0.05 ? dir([u2[0], u2[1]], [u1[0], u1[1]]) : at([0, 0], n1, -I), tip = at(E, out, we * (1 + 0.2 * k * (1 - 0.6 * fold)));
    const top = n1[0] * q - n1[1] * 0.7 > 0 ? 1 : -1, up = (() => { const u = dir(N, S), n = [-u[1], u[0]]; return n[1] < 0 ? n : [-n[0], -n[1]]; })(); // the outer side of the upper arm, and the slope of the shoulder
    const turn = p => { let z = 0; p.forEach((v, i) => { const w = p[(i + 1) % p.length]; z += v[0] * w[1] - w[0] * v[1]; }); return z < 0 ? p.slice().reverse() : p; }, corner = p => [p[0], p[1], 1];
    const upper = turn([corner(at(N, up, wn)), at([lerp(N[0], S[0], 0.6), lerp(N[1], S[1], 0.6)], up, ws * 0.86), at(at(S, up, ws * 0.72), n1, top * ws * 0.5), on(S, E, 0.1, n1, top * ws * 1.08), on(S, E, 0.5, n1, top * lerp(ws, we, 0.5) * 1.02), corner(at(E, n1, top * we)), corner(at(E, n1, -top * we)), on(S, E, 0.45, n1, -top * lerp(ws, we, 0.5)), on(S, E, 0.08, n1, -top * ws * 0.9), corner(at(N, up, -wn))]);
    const fore = turn([corner(at(E, n2, -I * we)), on(E, W, 0.2, n2, -I * we * 1.05), on(E, W, 0.55, n2, -I * lerp(we, ww, 0.5)), corner(at(W, n2, -I * ww)), corner(at(W, n2, I * ww)), on(E, W, 0.55, n2, I * lerp(we, ww, 0.42)), on(E, W, 0.24, n2, I * we * 1.08), corner(at(E, n2, I * we * 0.94))]);
    const point = turn([corner(at(E, n1, I * we * 0.1)), corner(at(E, n1, -I * we)), at(tip, u1, we * 0.02), corner(at(E, n2, -I * we)), corner(at(E, n2, I * we * 0.1))]);
    const A = smooth(upper), B = smooth(fore), P = new Path2D(); [A, B, smooth(point)].forEach(p => P.addPath(p));
    c.save(); if (o.edge) { c.beginPath(); c.rect(o.mid - o.edge, -4000, o.edge * 2, 9000); c.clip(); } c.globalAlpha *= 0.11; [0.26, 0.13].forEach(z => { c.save(); c.translate(-q * ws * z, ws * z * 0.8); flat(P, o.dark); c.restore(); }); c.restore(); // its shadow on his chest
    flat(P, o.dark); o.paint(P);
    // Cloth over a bone has a side to the light and a side away from it: two planes with straight edges, which meet at the elbow
    const dot = n => n[0] * o.d * 0.86 - n[1] * 0.5, was = c.globalAlpha, joint = v => { const z = 1 + n1[0] * n2[0] + n1[1] * n2[1]; return z > 0.75 ? [E[0] + (n1[0] + n2[0]) / z * v, E[1] + (n1[1] + n2[1]) / z * v] : null; };
    const plane = (hi, sgn, bone) => { // hi: how far from the edge the plane reaches (1 the edge, -1 the other one)
      const n = bone ? n2 : n1, m = joint(sgn * we) && joint(sgn * we * hi), e1 = m ? joint(sgn * we) : at(E, n, sgn * we), e0 = m ? joint(sgn * we * hi) : at(E, n, sgn * we * hi);
      return bone ? poly([e1, on(E, W, 0.22, n, sgn * we * 1.03), at(W, n, sgn * ww), at(W, n, sgn * ww * hi), on(E, W, 0.22, n, sgn * we * hi), e0]) : poly([on(S, E, 0.02, n, sgn * ws * 0.98), on(S, E, 0.5, n, sgn * lerp(ws, we, 0.5)), e1, e0, on(S, E, 0.62, n, sgn * lerp(ws, we, 0.6) * lerp(hi, 1, 0.12))]);
    };
    const shade = bone => { const v = dot(bone ? n2 : n1), g = clamp(Math.abs(v) * 2.4, 0, 1) * soft, sgn = v > 0 ? 1 : -1; c.globalAlpha = was * 0.2 * g; [0.12, 0.2, 0.28].forEach(z => flat(plane(z, -sgn, bone), o.dark)); c.globalAlpha = was * 0.13 * g; [0.36, 0.44, 0.52].forEach(z => flat(plane(z, sgn, bone), o.lit)); c.globalAlpha = was; };
    shade(0);
    if (fold > 0.01) { // the forearm comes across the upper arm: it is drawn over it, and leaves a little shadow
      clipTo(A, () => { c.globalAlpha *= 0.17 * fold; [0.45, 0.3, 0.15].forEach(z => flat(poly([at(E, n2, I * we * 0.6), on(E, W, 0.24, n2, I * we * (1.05 + z)), on(E, W, 0.7, n2, I * lerp(we, ww, 0.6) * (1.05 + z)), at(W, n2, I * ww), at(E, n2, 0)]), o.dark)); });
      c.globalAlpha = was * fold; o.paint(B); c.globalAlpha = was;
    }
    shade(1);
    if (k) { // the crook of the arm: cloth creases there, fanning towards the point of the elbow
      const pit = joint(I * we * 0.96) || at(E, n2, I * we * 0.9), len = Math.min(we * 1.15, Math.hypot(tip[0] - pit[0], tip[1] - pit[1]) * 0.6), a0 = Math.atan2(tip[1] - pit[1], tip[0] - pit[0]); c.globalAlpha = was * 0.42 * k * (1 - 0.9 * fold);
      [[-0.42, 0.72], [0.06, 1], [0.5, 0.62]].forEach(([r, l]) => { const g = a0 + r, e = [pit[0] + Math.cos(g) * len * l, pit[1] + Math.sin(g) * len * l]; flat(poly([at(pit, [-Math.sin(g), Math.cos(g)], we * 0.07), e, at(pit, [-Math.sin(g), Math.cos(g)], -we * 0.07)]), o.dark); }); c.globalAlpha = was;
    }
    return P;
  }
  // The end of a sleeve and the wrist that comes out of it. e: the sleeve's end, h: the hand, w: the sleeve's half width there
  function cuff(e, h, w, col, skin) {
    const a = Math.atan2(h[1] - e[1], h[0] - e[0]); flat(limb([[e[0], e[1], w * 0.66], [h[0], h[1], w * 0.62]], 1), skin);
    c.save(); c.translate(e[0], e[1]); c.rotate(a); flat(smooth([[-w * 0.5, -w * 1.06], [w * 0.05, -w * 1.1], [w * 0.2, -w * 0.9], [w * 0.3, 0], [w * 0.2, w * 0.9], [w * 0.05, w * 1.1], [-w * 0.5, w * 1.06], [-w * 0.36, 0]]), col); c.restore();
  }

  // ---- People, whole -------------------------------------------------------------------
  // o: kind, side (the lamp's), coat, hair, w, h, lean, mo, cold (John). Pose: o.br breath -1..1, o.tilt, o.look -1..1,
  // o.brow 0..1 raised in worry, o.hands [[dx, dy], [dx, dy]] left and right, o.pose the cough (coughPose()).
  const C2 = coat => ({ coat, dark: mix(coat, '#2a1a1e', 0.42), rim: mix(coat, '#ffc97e', 0.45) }); // a coat of any colour, in the light of the lamps
  function person1(x, y, s, o) {
    const w = (o.w || 1) * 59 * s, h = (o.h || 1) * 208 * s + (o.br || 0) * 1.6 * s, d = o.side, lean = (o.lean || 0) * s, lx = x + d * (o.lx || 112) * s, ly = y - 34 * s, hx = x + lean, hy = y - h - (o.cold ? 16 : 8) * s, coat = o.coat, q96 = 96 * s;
    const cw = w * 1.12 + 8 * s, ct = y - h * 0.6, cb = y + 70 * s, cd = '#5f3c27', cl = o.cold ? '#6b5a52' : WOOD;
    if (!o.pic) { // his chair; the picture of the workshop has its own stools
    [-1, 1].forEach(q => flat(poly([[x + q * cw - 6 * s, ct - 16 * s], [x + q * cw + 6 * s, ct - 16 * s], [x + q * (cw - 3 * s) + 6 * s, cb], [x + q * (cw - 3 * s) - 6 * s, cb]]), cl));
    [0, 0.42].forEach(k => { const yy = ct + k * h * 0.6; flat(smooth([[x - cw, yy - 4 * s, 1], [x, yy - 11 * s], [x + cw, yy - 4 * s, 1], [x + cw, yy + 13 * s, 1], [x, yy + 7 * s], [x - cw, yy + 13 * s, 1]]), cl); });
    [-1, 1].forEach(q => flat(poly([[x + q * cw - 6 * s, cb], [x + q * cw + 6 * s, cb], [x + q * (cw + 7 * s) + 4 * s, y + 204 * s], [x + q * (cw + 7 * s) - 4 * s, y + 204 * s]]), cd));
    flat(poly([[x - cw, y + 138 * s], [x + cw, y + 138 * s], [x + cw, y + 146 * s], [x - cw, y + 146 * s]]), cd); flat(poly([[x - cw - 7 * s, cb], [x + cw + 7 * s, cb], [x + cw + 3 * s, cb + 15 * s], [x - cw - 3 * s, cb + 15 * s]]), cl);
    }
    const G = o.leg || 1;
    if (o.kind === 'woman' && o.crew) { // her skirt to the ankles, the apron over it, and the toes of her boots
      const hem = y + 192 * s * G, top = y - 10 * s, hw = w * 0.72, bw = w * 1.02, X = x + lean * 0.5; [-1, 1].forEach(q => flat(smooth([[X + q * w * 0.12, hem - 6 * s, 1], [X + q * w * 0.62, hem - 6 * s, 1], [X + q * w * 0.72, hem + 13 * s], [X + q * w * 0.66, hem + 16 * s, 1], [X + q * w * 0.14, hem + 16 * s, 1]]), '#2a1c1b'));
      const sk = smooth([[X - hw, top, 1], [X + hw, top, 1], [X + bw * 0.93, y + 90 * s], [X + bw, hem, 1], [X, hem + 5 * s], [X - bw, hem, 1], [X - bw * 0.93, y + 90 * s]]), dk = mix(coat, '#2a1a1e', 0.5); flat(sk, mix(coat, '#2a1a1e', 0.22));
      clipTo(sk, () => { flat(poly([[X - d * bw * 1.1, top], [X - d * hw * 0.5, top], [X - d * bw * 0.62, hem + 9 * s], [X - d * bw * 1.1, hem + 9 * s]]), dk); [0.76, 0.9].forEach(u => flat(poly([[X + d * hw * u, y + 40 * s], [X + d * bw * u, hem + 9 * s], [X + d * bw * (u - 0.07), hem + 9 * s]]), dk)); });
      const ap = smooth([[X - hw * 0.7, top, 1], [X + hw * 0.7, top, 1], [X + bw * 0.6, hem - 34 * s, 1], [X, hem - 29 * s], [X - bw * 0.6, hem - 34 * s, 1]]); flat(ap, '#c9b795'); clipTo(ap, () => { flat(poly([[X - d * bw, top], [X - d * hw * 0.2, top], [X - d * bw * 0.26, hem], [X - d * bw, hem]]), '#a89878'); flat(poly([[X + d * hw * 0.34, y + 50 * s], [X + d * bw * 0.42, hem], [X + d * bw * 0.34, hem]]), '#a89878'); });
    } else [-1, 1].forEach(q => { const kx = x + q * w * 0.56; flat(limb([[kx - q * 2 * s, y + 84 * s * G, 11.5 * s], [kx + q * s, y + 140 * s * G, 9 * s], [kx, y + 190 * s * G, 6 * s]]), mix(LEG, '#1c1416', 0.25)); flat(smooth([[x + q * w * 0.12, y + 38 * s], [x + q * w * 0.92, y + 38 * s], [kx + q * 17 * s, y + 78 * s], [kx + q * 9 * s, y + 97 * s], [kx - q * 13 * s, y + 95 * s], [kx - q * 17 * s, y + 72 * s]]), LEG); flat(smooth([[kx - q * 8 * s, y + 190 * s * G, 1], [kx + q * 7 * s, y + 188 * s * G], [kx + q * 25 * s, y + 202 * s * G], [kx + q * 24 * s, y + 208 * s * G, 1], [kx - q * 8 * s, y + 208 * s * G, 1]]), '#2a1c1b'); });
    if (o.cold && JOHN_FRONT.ready()) { // John as on the approved sheet, small: his head bent over the work. No taller than he was
      const r = 30 * s, ps = o.pose || { cup: 0, after: -1 }; bust(hx, hy, r, y + 40 * s, { pose: ps, amp: 0, shut: o.shut, body: { sh: [0, 0], head: [0, 0, o.tilt || 0], nod: 0.25 + 0.35 * ps.cup, gaze: [0.15, 0.7], open: 0 } });
      return { lx, ly, w, h, hx, hy, r, paint: q => coatOn(q, J, hx, r, 1, 0.4), john: true };
    }
    if (o.who === 'paul' && JOHN_FRONT.ready()) { // Paul the same, turned to where his lamp is
      const r = 30 * s; bust(hx, hy, r, y + 40 * s, { paul: true, look: o.look, tilt: o.tilt, shut: (state.t % 3.7) < 0.13 ? 1 : 0, flip: d < 0 }); return { lx, ly, w: w * 0.86, h, hx, hy, r, paint: q => coatOn(q, Q, hx, r, d, 0.4), john: false, paul: true };
    }
    if (o.crew && JOHN_FRONT.crewReady()) { // the others, each from the approved picture of them
      const r = 30 * s; JOHN_FRONT.crew(c, hx, hy, r, y + (o.kind === 'woman' ? 12 : 40) * s, { who: o.crew, look: o.look || d * 0.4, tilt: o.tilt, shut: ((state.t + hx * 0.013) % 4.3) < 0.13, flip: d < 0 }); return { lx, ly, w: w * 0.86, h, hx, hy, r, paint: q => coatOn(q, C2(coat), hx, r, d, 0.4), john: false, paul: true };
    }
    const P = o.kind === 'woman' ? [[0.86, 0], [0.7, 0.34], [0.24, 0.82]] : tune.rig ? [[0.82, 0], [0.92, 0.3], [0.9, 0.76], [0.3, 1.0]] : [[0.86, 0], [1.0, 0.32], [0.84, 0.86], [0.2, 1.03]], side = q => P.map(([u, v], i) => i ? [x + q * w * u + lean * Math.min(1, v), y - h * v] : [x + q * w * u, y + 40 * s, 1]);
    const body = smooth([...side(-1), ...(o.kind === 'woman' ? [[x + lean, y - h]] : []), ...side(1).reverse()]);
    const paint = body => { if (o.cold) { flat(body, '#33424e'); light(body, '#222d37', lin(x - w * 1.1, 0, x + w, 0, [0, 1], [0.55, 0.62], [1, 0]), 3.5); light(body, '#7d9cae', lin(x - w * 1.1, 0, x + w * 1.1, 0, [0, 0], [0.74, 0], [0.92, 0.7], [1, 1]), 5); light(body, '#a9c6d5', rad(x + w * 0.75, y - h * 1.2, h * 0.15, h * 0.5, [0, 0.95], [0.7, 0.4], [1, 0]), 5); }
    else { flat(body, coat); light(body, mix(coat, '#2a1a1e', 0.5), lin(x + d * w * 0.35, 0, x - d * w * 1.15, 0, [0, 0], [0.5, 0.5], [1, 0.95]), 3.5); light(body, mix(coat, '#ffb35c', 0.45), rad(lx, ly, 10, q96 * 1.7, [0, 1], [0.5, 0.6], [1, 0]), 4); light(body, mix(coat, '#ffd68a', 0.74), rad(lx, ly, 8, q96 * 0.9, [0, 1], [0.5, 0.6], [1, 0]), 4.5); } }; paint(body);
    if (tune.rig && o.kind !== 'woman') { const dk = o.cold ? '#1a232b' : mix(coat, '#2a1a1e', 0.55), X = v => x + lean * v; c.save(); c.globalAlpha *= 0.55; line([[X(1), y - h * 0.86], [X(0.5), y - h * 0.4], [x, y + 30 * s]], 1.6 * s, dk); c.restore(); [-1, 1].forEach(q => flat(poly([[hx + q * w * 0.05, y - h * 0.78], [hx + q * w * 0.4, y - h * 0.99], [hx + q * w * 0.52, y - h * 0.86], [hx + q * w * 0.3, y - h * 0.8]]), mix(o.cold ? '#33424e' : coat, q === (o.cold ? 1 : d) ? (o.cold ? '#a9c6d5' : '#ffd68a') : '#1c1416', 0.28))); } // the front of his coat, and its collar
    if (o.cold) scarfEnd(hx - w * 0.2, hy + 44 * s, w * 0.13, h * 0.5, 0.04, true); const sf = o.scarf || o.cold && SCARF.c; if (sf) flat(smooth([[hx - w * 0.36, hy + 28 * s], [hx, hy + 36 * s], [hx + w * 0.36, hy + 28 * s], [hx + w * 0.3, hy + 42 * s], [hx, hy + 52 * s], [hx - w * 0.3, hy + 42 * s]]), sf);
    const r = 30 * s * (o.head || 1); c.save(); c.translate(hx, hy + r); c.rotate(o.tilt || 0); c.translate(-hx, -hy - r); head1(hx, hy, r, o); c.restore();
    return { lx, ly, w, h, hx, hy, r, paint };
  }
  function head1(hx, hy, r, o) {
    const d = o.side, cold = o.cold, f = (o.look || 0) * r * 0.24, cup = o.pose ? o.pose.cup : 0, hair = o.hair || '#5a3020', coat = o.coat || '#33424e', nd = cold ? 1 : o.look ? Math.sign(o.look) : d;
    const head = smooth([[hx - r * 0.8, hy + r * 0.7], [hx - r * 0.95, hy - r * 0.7], [hx, hy - r * 1.35], [hx + r * 0.95, hy - r * 0.7], [hx + r * 0.8, hy + r * 0.7], [hx, hy + r * 1.35]]);
    flat(head, cold ? '#8fa3ae' : '#d79468'); if (cold) light(head, '#c9dae2', lin(hx - r, 0, hx + r, 0, [0, 0], [1, 1]), 6); else light(head, '#f3bd92', lin(hx - d * r, 0, hx + d * r, 0, [0, 0.2], [0.42, 0.5], [1, 1]), 6);
    if (o.kind === 'woman') { flat(ell(hx - d * r * 0.07, hy - r * 1.5, r * 0.62, r * 0.5), hair); flat(smooth([[hx - r * 1.08, hy + r * 0.35], [hx - r * 1.1, hy - r * 0.9], [hx, hy - r * 1.62], [hx + r * 1.1, hy - r * 0.9], [hx + r * 1.08, hy + r * 0.35], [hx + r * 0.72, hy - r * 0.45], [hx, hy - r * 0.8], [hx - r * 0.72, hy - r * 0.45]]), hair); light(ell(hx + d * r * 0.2, hy - r * 1.5, r * 0.6, r * 0.5), '#a86238', lin(hx - r, 0, hx + d * r, 0, [0, 0], [1, 0.8]), 6, d > 0 ? 1 : 0); }
    else {
      const bx = d * r * 0.25 + f, cc = cold ? '#2a353f' : mix(coat, '#3a2620', 0.45), cap = smooth([[hx - r * 1.32 + bx, hy - r * 0.38, 1], [hx - r * 1.35, hy - r * 1.35], [hx - r * 0.3, hy - r * 2], [hx + r * 0.9, hy - r * 1.8], [hx + r * 1.4, hy - r], [hx + r * 1.32 + bx, hy - r * 0.38, 1]]);
      light(head, cold ? '#7d8fa0' : '#a9623d', lin(0, hy - r * 0.6, 0, hy + r * 0.35, [0, 1], [0.62, 0.55], [1, 0]), 7, cold ? 0.45 : 0.75); flat(cap, cc); // the cap's shadow: on John it stays close to his skin, since a darker one matches the houses in the window and his brow looks see-through
      light(cap, cold ? '#8fb0c4' : mix(cc, '#ffc97e', 0.6), cold ? lin(hx, hy, hx + r * 1.5, hy - r * 2, [0, 0], [0.5, 0.1], [1, 0.95]) : lin(hx - d * r * 0.4, 0, hx + d * r * 1.5, 0, [0, 0], [0.5, 0.3], [1, 0.85]), 7);
      flat(smooth([[hx - r * 1.5 + bx * 1.6, hy - r * 0.45], [hx + bx * 2, hy - r * 0.75], [hx + r * 1.5 + bx * 1.6, hy - r * 0.45], [hx + bx * 2, hy - r * 0.1]]), mix(cc, '#1a1214', 0.45));
    }
    const nx = hx + f * 1.3; flat(poly([[nx - r * 0.1, hy - r * 0.12], [nx + nd * r * 0.42, hy + r * 0.52], [nx - nd * r * 0.2, hy + r * 0.55]]), cold ? '#dbe8ee' : '#ffd29a'); flat(poly([[nx - r * 0.1, hy - r * 0.12], [nx - nd * r * 0.2, hy + r * 0.55], [nx - nd * r * 0.42, hy + r * 0.42]]), cold ? '#6d8290' : '#b8683f');
    const shut = o.shut || cup > 0.3, br = o.brow || 0;
    [-1, 1].forEach(q => { const ex = hx + f + q * r * 0.42, by = hy - r * 0.16; if (shut) line([[ex - r * 0.13, hy + r * 0.12], [ex + r * 0.13, hy + r * 0.12]], r * 0.07, '#2b1d1c'); else flat(ell(ex, hy + r * 0.1, r * 0.085, r * 0.12), '#2b1d1c'); const inn = cold ? r * (0.1 - 0.16 * cup) : r * 0.16 * br; line([[hx + f + q * r * 0.24, by - inn], [hx + f + q * r * 0.62, by + (cold ? r * 0.1 : r * 0.02)]], r * 0.1, cold ? '#e9f0f3' : hair); if (o.kind === 'woman') flat(ell(hx + f + q * r * 0.55, hy + r * 0.52, r * 0.17, r * 0.11), '#e0795a'); });
    if (o.mo) flat(smooth([[hx + f - r * 0.72, hy + r * 1.02], [hx + f - r * 0.3, hy + r * 0.55], [hx + f, hy + r * 0.62], [hx + f + r * 0.3, hy + r * 0.55], [hx + f + r * 0.72, hy + r * 1.02], [hx + f + r * 0.2, hy + r * 0.92], [hx + f - r * 0.2, hy + r * 0.92]]), cold ? '#f3f7f8' : hair);
  }
  // The arms of someone at a bench. The upper arm hangs from the shoulder and the forearm comes towards us, over the work.
  function arms2(x, y, s, o, g) {
    const d = o.side, cold = o.cold, coat = o.coat || '#33424e', H2 = o.hands || [[0, 0], [0, 0]], ps = o.pose, cup = ps ? ease(ps.cup) : 0, af = ps ? ps.fall ? 1 : ps.after >= 0 ? 1 - near(ps.after, 0.85, 1) : 0 : 0, her = o.kind === 'woman' && g.paul, W = o.kind === 'woman' && !her, lean = (o.lean || 0) * s, hr = 10.6 * s;
    const C = g.john ? J : cold ? { hand: '#c9d6dc', handSh: '#93a7b3', deep: '#6d8290' } : null;
    [1, -1].forEach(q => {
      const near1 = q === d, hold = near1 && o.work !== 'doll' && o.work !== 'horse', off = H2[q < 0 ? 0 : 1], sh = [x + q * g.w * (W ? 0.5 : 0.8) + lean * 0.8, y - g.h * (W ? 0.72 : 0.78)], nk = [x + q * g.w * (W ? 0.12 : 0.36) + lean, y - g.h * (W ? 0.86 : g.john || g.paul ? 0.865 : 0.93)];
      if (g.paul) { const wide = o.crew === 'stout' ? 1.13 : 1, P = her ? [1.02, 2.38, 0.92, 2.2] : [0.98 * wide, 2.32, 0.6, 2.04]; sh[0] = g.hx + q * P[0] * g.r; sh[1] = g.hy + P[1] * g.r; nk[0] = g.hx + q * P[2] * g.r; nk[1] = g.hy + P[3] * g.r; } // where the shoulders are in the picture of them
      let h = [x + q * (hold ? 46 : 25) * s + off[0] * s, y - (hold ? 36 : 18) * s + off[1] * s], el = [sh[0] + q * g.w * (W ? 0.34 : 0.27) + off[0] * s * 0.35, sh[1] + g.h * 0.42 + off[1] * s * 0.3], a = q < 0 ? 0.12 : Math.PI - 0.12, k = hold ? 0.95 : 0.6, open = 0;
      if (q < 0 && cold && !(ps && ps.dry)) { // to his mouth, then down where he can look into it, then back to the work
        const low = [lerp(h[0], x - 16 * s, af), lerp(h[1], y - 92 * s, af)], le = [lerp(el[0], sh[0] - g.w * 0.16, af), lerp(el[1], sh[1] + g.h * 0.36, af)]; open = af * (1 - cup) * (ps.after >= 0 ? 1 - near(ps.after, 0.5, 0.8) : 1);
        h = [lerp(low[0], g.hx - g.r * 0.1, cup), lerp(low[1], g.hy + g.r * 1.02, cup)]; el = [lerp(le[0], sh[0] + g.w * 0.02, cup), lerp(le[1], sh[1] + g.h * 0.3, cup)]; a = lerp(lerp(a, -0.95, af), -0.8, cup); k = lerp(lerp(k, 0.05 + 0.9 * (ps.after >= 0 ? near(ps.after, 0.5, 0.8) : 0), af), 0.85, cup);
      }
      const dx = h[0] - el[0], dy = h[1] - el[1], l = Math.hypot(dx, dy) || 1, e = [h[0] - dx / l * hr * 1.5, h[1] - dy / l * hr * 1.5], z = W || her ? 0.82 : 1, bright = cold ? q > 0 : near1;
      const lit = g.john ? mix(J.coat, J.rim, bright ? 0.6 : 0.36) : cold ? (bright ? '#a9c6d5' : '#5f7a8a') : mix(coat, '#ffc97e', bright ? 0.6 : 0.34), dark = g.john ? mix(J.dark, '#10161b', 0.35) : cold ? '#1b252d' : mix(coat, '#24161a', 0.6);
      sleeve([[...nk, 9 * s * z], [...sh, 15 * s * z], [...el, 12.4 * s * z], [...e, 8.4 * s * z]], { lit, dark, d: cold ? 1 : d, mid: x + lean, edge: g.w * (W ? 0.6 : 0.88), soft: bright ? 1 : 0.8, paint: p => { g.paint(p); if (!cold) light(p, mix(coat, '#ffc97e', bright ? 0.6 : 0.4), rad(h[0], h[1], 2, 60 * s, [0, 0.9], [0.5, 0.45], [1, 0]), 4); } });
      const S = C || (bright ? { hand: '#ffcf97', handSh: '#dd9a66', deep: '#a8623c' } : { hand: '#eab183', handSh: '#c98757', deep: '#99583a' }); cuff(e, h, 8.4 * s * z, mix(cold ? '#33424e' : coat, lit, 0.7), S.handSh);
      RIG.fingers(c, h[0], h[1], hr * (W || her ? 0.86 : 1), a, k, q < 0 ? 1 : -1, S, hold && (() => knife(h[0] - q * 5 * s, h[1] - 2 * s, s, q, cold)));
      if (q < 0 && open > 0.3) { const b = ps.after < 0 ? 0 : near(ps.after, 0, 0.06) * open; if (b > 0) flat(ell(h[0], h[1] - s, 6 * s * b, 4.6 * s * b, -0.6), '#a3262a'); } // what he sees in his palm
    });
  }
  function arms1(x, y, s, o, g) {
    if (tune.rig) return arms2(x, y, s, o, g);
    const d = o.side, cold = o.cold, coat = o.coat || '#33424e', H2 = o.hands || [[0, 0], [0, 0]], ps = o.pose, cup = ps ? ease(ps.cup) : 0, af = ps ? ps.fall ? 1 : ps.after >= 0 ? 1 - near(ps.after, 0.85, 1) : 0 : 0;
    [1, -1].forEach(q => {
      const hold = q === d && o.work !== 'doll' && o.work !== 'horse', off = H2[q < 0 ? 0 : 1], L1 = g.h * 0.4, L2 = g.h * 0.36, sh = [x + q * g.w * (o.kind === 'woman' ? 0.42 : 0.74) + (o.lean || 0) * s * 0.7, y - g.h * 0.76];
      let hx = x + q * (hold ? 46 : 27) * s + off[0] * s, hy = y - (hold ? 36 : 20) * s + off[1] * s, el = elbow(sh, [hx, hy], L1, L2, q);
      if (q < 0 && cold && !(ps && ps.dry)) { // to his mouth, then down where he can look into it, then back to the work
        const lx = lerp(hx, x - 14 * s, af), ly = lerp(hy, y - 84 * s, af), le = elbow(sh, [lx, ly], L1, L2, q); hx = lerp(lx, g.hx - g.r * 0.12, cup); hy = lerp(ly, g.hy + g.r * 0.98, cup); el = [lerp(le[0], sh[0] - g.w * 0.5, cup), lerp(le[1], sh[1] + g.h * 0.19, cup)];
      }
      const parts = armParts(sh, el, [hx + (el[0] - hx) * 0.12, hy + (el[1] - hy) * 0.12], [10.5 * s, 9 * s, 6.6 * s]);
      parts.forEach(p => {
      if (cold) { flat(p, '#3d4f5c'); light(p, '#8dabbb', lin(0, y - g.h * 0.36, 0, y, [0, q > 0 ? 0.7 : 0.2], [0.45, q > 0 ? 0.62 : 0.34], [0.8, 0.12], [1, 0]), 5, 0.9); light(p, '#8dabbb', rad(hx, hy - 6 * s, 2, g.w * 0.6, [0, 0.85], [0.5, 0.5], [1, 0]), 5); }
      else { flat(p, mix(coat, '#2a1a1e', 0.3)); light(p, mix(coat, '#ffc97e', q === d ? 0.6 : 0.3), rad(g.lx, g.ly, 5, 118 * s * (q === d ? 1 : 1.9), [0, 0.95], [0.5, 0.55], [1, 0]), 5); light(p, mix(coat, '#ffc070', q === d ? 0.5 : 0.25), rad(hx, hy - 6 * s, 2, g.w * (q === d ? 0.62 : 0.8), [0, 0.92], [0.5, 0.6], [1, 0]), 5); }
      });
      if (hold) knife(hx - q * 4 * s, hy - 2 * s, s, q, cold);
      flat(smooth([[hx + q * 13 * s, hy - 10 * s], [hx - q * 8 * s, hy - 11 * s], [hx - q * 13 * s, hy - s], [hx - q * 7 * s, hy + 10 * s], [hx + q * 13 * s, hy + 9 * s]]), cold ? '#c9dae2' : q === d ? '#ffcf97' : '#e2a074');
      if (q < 0 && af > 0.5 && !ps.dry) { const b = ps.after < 0 ? 0 : near(ps.after, 0, 0.06) * (1 - near(ps.after, 0.5, 0.8)); if (b > 0) flat(ell(hx - s, hy - s, 7 * s * b, 5.5 * s * b), '#a3262a'); } // what he sees in his palm
    });
  }
  // One bench and whoever sits at it, working. ph: where they are in their own rhythm.
  function station(x, y, s, half, o, t, ph) {
    const fl = o.cold ? 1 : flicker(t, ph), rest = Math.sin(t * 0.31 + ph * 2.1) > 0.72 || o.still ? 0 : 1, u = (t * (0.75 + 0.07 * (ph % 3)) + ph * 0.37) % 1, cut = u < 0.35 ? ease(u / 0.35) : 1 - ease((u - 0.35) / 0.65), sway = Math.sin(t * 1.3 + ph * 1.7);
    const P = { br: Math.sin(t * 1.5 + ph), tilt: sway * 0.02, hands: o.work === 'peg' ? (o.side > 0 ? [[0, 0], [-7 * cut * rest, (-14 + 19 * cut) * rest]] : [[7 * cut * rest, (-14 + 19 * cut) * rest], [0, 0]]) : [[sway * 2, 0], [Math.sin(t * 2.6 + ph) * 3 * rest, Math.cos(t * 2.6 + ph) * 3 * rest]], ...o };
    if (o.tremble) { const h = P.hands[1]; P.hands = [P.hands[0], [h[0] + Math.sin(t * 47) * 2 * o.tremble, h[1] + Math.cos(t * 41) * 2 * o.tremble]]; }
    const ps = o.pose, jolt = !ps ? 0 : ps.hit != null ? ps.hit * 0.9 : ps.cup * Math.max(0, Math.sin(ps.ct * 13)), up = fn => { if (!jolt) return fn(); c.save(); c.translate(x + (ps.hit != null ? 0 : Math.sin(ps.ct * 31) * 1.5 * s * ps.cup), y + 60 * s + jolt * 7 * s); c.rotate(-0.03 * jolt); c.translate(-x, -y - 60 * s); const r = fn(); c.restore(); return r; };
    const g = up(() => person1(x, y, s, P)); if (o.pic) o.pic(); else bench(x - half[0], x + half[1], y, s, o.cold, g.lx, fl);
    if (o.cold && !o.pic) for (let i = 0; i < 5; i++) { const j = jolt ? (hash(i, Math.floor(t * 20)) - 0.5) * 3 * s : 0; figure(x - (176 - i * 25) * s + j, y + 5 * s, 54 * s); }
    for (let i = 0; i < (o.pegs || 0); i++) peg(x - o.side * (74 + i * 21) * s, y + 3 * s, s * 0.86, '#ffc27a', '#a8683a', o.side);
    if (o.cold || o.work === 'peg') block(x, y + 2 * s, s, o.side, o.cold); else if (o.work === 'horse') horse(x, y - 13 * s, s, o.side, sway * 0.25); else if (o.work) { flat(smooth([[x - 15 * s, y + 2 * s], [x - 8 * s, y - 22 * s], [x + 8 * s, y - 22 * s], [x + 15 * s, y + 2 * s]]), '#c94f38'); flat(ell(x, y - 30 * s, 10 * s, 10 * s), '#ffd9a8'); }
    up(() => arms1(x, y, s, P, g)); if (!o.pic) lamp(g.lx, y + 2 * s, s, o.cold ? 0 : fl); if (!o.cold && !o.pic) halo(g.lx, y - 32 * s, s, fl);
    if (ps && ps.cup > 0.5) for (let i = 0; i < 3; i++) { const v = (ps.ct * 2.1 + i / 3) % 1; flat(ell(g.hx - g.r * (0.5 + v * 2.4), g.hy + g.r * (0.9 + (i - 1) * 0.3), g.r * (0.15 + v * 0.4), g.r * (0.12 + v * 0.3)), `rgba(238,245,248,${((1 - v) * 0.5 * ps.cup).toFixed(3)})`); } // each cough, a breath of cold air
    return g;
  }

  // ---- The workshop, front on (1920 x 1080) ----------------------------------------------
  const PAUL = { who: 'paul', coat: '#98703a', hair: '#5a3a26', scarf: '#b5452f' };
  // What stands in front of the people in the picture (assets/scenes/workshop-full.webp, 1280 x 720): the back benches, the near one with its toys, and his
  const FRONT = { back: [[[165, 418], [530, 418], [530, 442], [165, 442]], [[562, 418], [920, 418], [920, 443], [562, 443]], [[448, 442], [464, 442], [462, 520], [452, 520]], [[667, 442], [676, 442], [682, 512], [672, 512]], [[782, 442], [794, 442], [804, 524], [792, 524]]],
    near: [[[174, 524], [672, 524], [672, 565], [174, 565]], [[376, 565], [396, 565], [404, 690], [388, 690]], [[422, 565], [448, 565], [434, 694], [418, 694]], [[338, 529], [340, 526], [344.5, 526], [345.5, 513.6], [348.6, 513.6], [349, 523], [355.6, 523], [355.6, 516.4], [354.4, 515.6], [365, 513.4], [368.4, 514.4], [368.6, 510], [367.6, 508.8], [375.6, 507.2], [376, 509], [377, 525.5], [380, 526], [383, 540], [338, 540]], [[392, 509], [413, 509], [413, 530], [392, 530]], [[454, 519.2], [478, 517.6], [482, 518.6], [483.8, 522], [484, 538], [454, 538]], [[488.4, 514.8], [508, 513], [513, 514], [516, 516], [516, 534], [488.4, 534]], [[529, 502], [547, 502], [547, 534], [529, 534]], [[556, 506], [597, 506], [597, 536], [556, 536]]],
    toys: [[[246, 481], [250, 476], [255.6, 470], [255, 465], [258, 466.4], [261.5, 464.8], [264, 466], [268, 471], [272.6, 477], [277.6, 488.6], [290, 488.4], [293, 489.6], [300, 490.8], [304, 491.2], [308, 494], [309.6, 500], [311, 508], [308.6, 509.4], [303.6, 506.6], [306.4, 514], [307.4, 521], [312.6, 517.6], [316.4, 522], [300, 532], [284, 535.6], [262, 532.6], [243.6, 523], [245, 517.4], [252, 520.4], [260, 504], [259.6, 497], [261.4, 490], [260, 483.6], [254, 484.4], [250, 484.8]], // the rocking horse on the near bench, but for what is seen between its legs
      [[614.2, 475], [623.2, 475], [625, 494], [628.8, 508], [625, 519.6], [624, 524], [631.6, 530], [631.6, 535], [606.6, 535], [606.6, 530], [612.6, 523], [612.6, 519.6], [609, 508], [612.4, 494]], // its lamp
      [[554.4, 507.6], [564, 506.2], [572.6, 508], [572.6, 516.8], [580, 516.6], [581, 506.6], [587.8, 506.2], [588.8, 517.8], [592, 519], [597.6, 534], [592, 537], [556, 537], [555.6, 511]]], // the engine
    his: [[[884, 471.6], [980, 471.8], [1248, 473.6], [1250, 535], [920, 538], [884, 530]], [[1104, 474], [1104, 460], [1118, 458], [1174, 458], [1174, 474]], [[1166, 535], [1212, 535], [1216, 690], [1170, 690]]] };
  function tools(x, y, s = 1) { // a saw, a mallet and a chisel on their pegs
    c.save(); c.translate(x, y); c.scale(s, s); c.translate(-448, -262); const p = (q, col) => flat(poly(q), col);
    p([[404, 262], [492, 258], [492, 268], [404, 272]], '#5a3b28'); [418, 448, 478].forEach(q => p([[q - 2, 264], [q + 2, 264], [q + 2, 284], [q - 2, 284]], INK)); p([[411, 282], [425, 282], [427, 308], [409, 308]], '#c08a5a'); p([[408, 308], [428, 308], [431, 392], [424, 398]], '#aebcc4'); p([[445, 282], [451, 282], [452, 372], [444, 372]], '#c08a5a'); p([[434, 362], [464, 362], [464, 384], [434, 384]], '#6b4a36'); p([[474, 282], [482, 282], [482, 326], [474, 326]], '#c0563f'); p([[475, 326], [481, 326], [482, 376], [474, 376]], '#aebcc4'); c.restore();
  }
  // v: { pose, tremble, shut, paul: 0..1 how far Paul has looked up from his work }
  function workshop(t, v) {
    const K = DAY3ART.kit, u = 1.5, P = v.paul; c.save(); c.scale(u, u); K.yard(c, 'shop', '#a3937c'); c.restore();
    const cut = part => clipTo(new Path2D(part.map(q => 'M' + q.map(a => a.join(' ')).join('L') + 'Z').join('')), () => K.yardPart(c, 'shop', 0, 380, W, 340));
    const at = (x, y, s, o, ph, part) => station(x * u, y * u, s, [0, 0], { ...o, pic: () => { c.save(); c.scale(u, u); c.beginPath(); c.rect(x - 75 * s, 0, 150 * s, H); c.clip(); cut(part); c.restore(); } }, t, ph), B = FRONT.back, N = FRONT.near;
    at(284, 426, 0.66, { crew: 'tall', coat: '#6d6f57', hair: '#5a3020', kind: 'tall', side: 1, work: 'peg', w: 0.9, h: 1.06, lx: 90, leg: 1.12, lean: -4 }, 1, B);
    at(368, 426, 0.66, { crew: 'ginger', coat: '#9f5736', hair: '#8a4a28', kind: 'woman', side: -1, work: 'doll', w: 0.95, h: 1, lx: 100, leg: 1.12, lean: 4 }, 2, B);
    at(482, 426, 0.66, { crew: 'lad', coat: '#7b6e3c', hair: '#5a3020', kind: 'tall', side: -1, work: 'peg', w: 0.88, h: 1.0, lx: 150, leg: 1.12, lean: -4 }, 4, B);
    at(600, 426, 0.66, { crew: 'beard', coat: '#726456', hair: '#4a2f22', kind: 'tall', side: 1, work: 'peg', w: 0.92, h: 1.05, lx: 150, leg: 1.12, lean: 6 }, 6, B);
    at(745, 426, 0.66, { crew: 'grey', coat: '#83575d', hair: '#3f2a24', kind: 'woman', side: -1, work: 'doll', w: 0.95, h: 0.98, lx: 110, leg: 1.12, lean: -4 }, 7, B);
    at(850, 426, 0.66, { ...PAUL, kind: 'ball', side: -1, work: 'peg', w: 0.98, h: 1, lx: 112, leg: 1.12, lean: lerp(-4, 6, P), look: P * 1.3, brow: P, still: P > 0.1, ...(P > 0.1 ? { tilt: 0.1 * P } : {}) }, 3, B); // Paul: the only one who turns
    at(1064, 488, 0.92, { cold: 1, side: 1, lx: 172, kind: 'tall', work: 'peg', w: 0.98, h: 1.12, mo: 1, head: 1.16, leg: 1.2, lean: -10, pose: v.pose, tremble: v.tremble, shut: v.shut, still: v.pose.cup > 0 || v.pose.after >= 0 }, 0, FRONT.his);
    c.save(); c.scale(u, u); cut([N[0], ...FRONT.toys]); c.restore(); // the near bench and what stands on it, in front of the legs of those behind
    at(350, 532, 1.0, { crew: 'stout', coat: '#885831', hair: '#8a4a28', kind: 'wide', side: -1, mo: 1, w: 1.02, h: 0.94, lx: 200, leg: 0.68, lean: -8 }, 5, [...N, FRONT.toys[0]]);
    at(512, 532, 1.0, { crew: 'stubble', coat: '#91503a', hair: '#5a3020', kind: 'tall', side: 1, w: 0.94, h: 0.98, lx: 160, leg: 0.68, lean: 8 }, 8, N);
    [[107, 380, 1], [215, 410, 0.7], [246, 410, 0.7], [323, 410, 0.7], [688, 408, 0.8], [799, 410, 0.7], [199, 498, 1], [619, 498, 1]].forEach(([x, y, s], i) => halo(x * u, y * u, s, 0.7 * flicker(t, i))); // their lamps
  }

  // ---- People, close ---------------------------------------------------------------------
  const J = { coat: '#3a4a57', dark: '#26323c', rim: '#86a5b6', skin: '#dcd3ca', shade: '#9fa5a8', deep: '#7d878d', white: '#f3f6f6', cap: '#2e3a45', capLt: '#7f9fb2', hand: '#d6cfc8', handSh: '#a3a7a9' };
  const Q = { coat: PAUL.coat, dark: '#6b4c2e', rim: '#dcae68', skin: '#f3bd92', shade: '#d79468', deep: '#b8683f', white: PAUL.hair, cap: '#5d452e', capLt: '#a87f4c', hand: '#f0b88b', handSh: '#d08e62' };
  // A mitten of a hand at (x, y): r its size, a the way the fingers point, k: 0 open .. 1 a fist, f: which side the thumb is
  function mitt(x, y, r, a, k, f, C) {
    c.save(); c.translate(x, y); c.rotate(a); c.scale(1, f); const L = lerp(1.75, 0.95, k), p = smooth([[-1.0 * r, -0.62 * r], [0.2 * r, -0.95 * r], [L * r, -0.7 * r], [(L + 0.12) * r, 0.15 * r], [L * 0.86 * r, 0.72 * r], [0, 0.85 * r], [-1.0 * r, 0.6 * r]]), th = limb([[-0.35 * r, -0.55 * r, 0.3 * r], [lerp(0.35, 0.2, k) * r, lerp(-1.25, -0.72, k) * r, 0.3 * r], [lerp(0.8, 0.72, k) * r, lerp(-1.35, -0.42, k) * r, 0.22 * r]], 1);
    if (k < 0.5) flat(th, C.handSh); flat(p, C.hand); light(p, C.handSh, lin(0, -0.9 * r, 0, 0.9 * r, [0, 0], [0.55, 0.42], [1, 1]), 6); if (k >= 0.5) { flat(th, C.hand); line([[0.0, 0.05 * r], [0.5 * r, 0.12 * r], [0.85 * r, 0.0]], r * 0.07, C.deep); } c.restore();
  }
  function sway(cx, hy, r, o) { // how a cough throws his whole upper body, arms included
    if (o.body) return; const { cup, ct } = o.pose || { cup: 0, ct: 0 }, amp = o.amp || 1, shk = cup * Math.max(0, Math.sin(ct * 13));
    c.translate(cx + (Math.sin(ct * 31) * 0.04 * cup * amp + (o.tremble || 0) * Math.sin(state.t * 43) * 0.02) * r, hy + 5 * r + shk * 0.13 * amp * r); c.rotate(Math.sin(ct * 13) * 0.02 * cup * amp); c.translate(-cx, -hy - 5 * r);
  }
  // One arm of a bust, drawn after whatever it reaches over. q: -1 the left of the picture, 1 the right. o: as bust, and
  // to: where the hand is [x, y] (it hangs if not given), k: 0 open .. 1 a fist, a: the way the fingers point, tool(x, y): drawn under the hand.
  // His left hand is the one he coughs into: from wherever it is, to his mouth, down to where he sees the blood, and back.
  function arm(cx, hy, r, q, o = {}) {
    const C = o.paul ? Q : J, ps = o.pose || { cup: 0, ct: 0, after: -1 }, W2 = o.wide || 1, sh = [cx + q * (1.34 * W2 - (o.inset || 0)) * r, hy + (2.02 + (o.inset || 0)) * r], A = 2.5 * r, B = 2.25 * r, rest = o.to || [cx + q * 1.5 * r, hy + 6.2 * r];
    let to = rest, k = o.k ?? 0.6, el, a = o.a, blood = 0; c.save();
    if (q < 0 && !o.paul && !ps.dry && (ps.cup > 0 || ps.after >= 0)) {
      sway(cx, hy, r, o); const palm = [cx - 0.3 * r, hy + 2.9 * r], e = ease(ps.cup), w = ps.after >= 0 ? near(ps.after, 0.82, 1) : ps.fall ? 0 : 1, low = [lerp(palm[0], rest[0], w), lerp(palm[1], rest[1], w)], le = elbow(sh, low, A, B, q), shut = ps.after >= 0 ? near(ps.after, 0.5, 0.8) : 0;
      to = [lerp(low[0], cx - 0.06 * r, e), lerp(low[1], hy + 1.04 * r, e)]; el = [lerp(le[0], sh[0] - 0.5 * r, e), lerp(le[1], sh[1] + 1.55 * r, e)];
      const a0 = o.a ?? -1.2, ka = lerp(-0.95, a0, w); a = lerp(ka, -0.75, e); k = lerp(lerp(lerp(0.05, 1, shut), k, w), 0.9, e); blood = ps.after >= 0 ? near(ps.after, 0, 0.06) * (1 - shut) : 0;
    } else { const d = Math.hypot(to[0] - sh[0], to[1] - sh[1]), far = (A + B) * 0.99; if (d > far) to = [sh[0] + (to[0] - sh[0]) * far / d, sh[1] + (to[1] - sh[1]) * far / d]; el = elbow(sh, to, A, B, q); }
    const dx = to[0] - el[0], dy = to[1] - el[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, wr = [to[0] - ux * 0.34 * r, to[1] - uy * 0.34 * r], w = [0.43 * r, 0.35 * r, 0.25 * r], d = o.side || 1;
    const base = mix(mix(C.coat, C.dark, q === d ? 0.12 : 0.55), C.rim, 0.3 * (o.lift || 0)), lit = mix(C.coat, C.rim, q === d ? 0.42 : 0.08);
    const parts = armParts(sh, el, wr, w), whole = tune.rig; if (whole) sleeve([[cx + q * 0.62 * W2 * r, hy + 1.42 * r, 0.2 * r], [...sh, w[0]], [...el, w[1] * 1.06], [...wr, w[2]]], { paint: p => { coatOn(p, C, cx, r, o.side || 1, 0.4); if (o.lift) { c.save(); c.globalAlpha *= 0.3 * o.lift; flat(p, C.rim); c.restore(); } }, lit: mix(C.coat, C.rim, q === d ? 0.6 : 0.36), dark: mix(C.dark, '#10161b', 0.35), d, mid: cx, edge: 1.6 * W2 * r }); else parts.forEach(p => flat(p, base)); // one sleeve: a flat colour, and one soft light down its length
    if (!whole) [[parts[1], sh, el, w[0]], [parts[3], el, wr, w[1]]].forEach(([p, m, n, h]) => light(p, lit, lin(...cross(m, n, h, d)), 3, 0.75));
    const cw = w[2] * 1.16; if (whole) cuff(wr, to, w[2], mix(C.coat, C.rim, 0.5), C.handSh); else flat(poly([[wr[0] - uy * cw + ux * 0.06 * r, wr[1] + ux * cw + uy * 0.06 * r], [wr[0] + uy * cw + ux * 0.06 * r, wr[1] - ux * cw + uy * 0.06 * r], [wr[0] + uy * cw - ux * 0.16 * r, wr[1] - ux * cw - uy * 0.16 * r], [wr[0] - uy * cw - ux * 0.16 * r, wr[1] + ux * cw - uy * 0.16 * r]]), mix(C.coat, C.rim, 0.5));
    if (o.tool) o.tool(to[0], to[1]); const f = o.f || (q < 0 ? 1 : -1), ang = a ?? Math.atan2(uy, ux); if (whole) RIG.fingers(c, to[0], to[1], 0.42 * r, ang, k, f, C); else mitt(to[0], to[1], 0.44 * r, ang, k, f, C);
    if (blood > 0) { flat(ell(to[0] + 0.1 * r, to[1] - 0.1 * r, 0.24 * r * blood, 0.18 * r * blood, -0.6), '#a3262a'); flat(ell(to[0] + 0.31 * r, to[1] - 0.36 * r, 0.08 * r * blood, 0.06 * r * blood), '#a3262a'); }
    if (q < 0 && ps.cup > 0.5 && !o.paul && !o.quiet) for (let i = 0; i < 3; i++) { const v = (ps.ct * 2.1 + i / 3) % 1; flat(ell(cx - (0.9 + v * 1.3) * r, hy + (0.9 + (i - 1) * 0.3 - v * 0.4) * r, r * (0.12 + v * 0.34), r * (0.09 + v * 0.24)), `rgba(238,245,248,${((1 - v) * 0.5 * ps.cup).toFixed(3)})`); }
    c.restore();
  }
  const cross = (a, b, w, d) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, s = (-dy / l) * d + (dx / l) * -0.5 >= 0 ? 1 : -1, nx = -dy / l * s * w, ny = dx / l * s * w, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; return [m[0] - nx, m[1] - ny, m[0] + nx, m[1] + ny, [0, 0], [0.4, 0.2], [1, 1]]; }; // light across a sleeve, on the side that faces it
  const coatOn = (p, C, cx, r, d, rim = 0.8) => { flat(p, C.coat); light(p, C.dark, lin(cx - d * 2.2 * r, 0, cx + d * 1.4 * r, 0, [0, 1], [0.5, 0.6], [1, 0]), 3); light(p, C.rim, lin(cx, 0, cx + d * 2.1 * r, 0, [0, 0], [0.62, 0.05], [0.86, 0.55], [1, 0.95]), 4, rim); }; // the light on a coat, seen close
  // ---- The blue scarf: the last thing Mary made him, a tin soldier sewn at one end. He always wears it. ----
  const SCARF = { c: '#3f7f9f', d: '#28566f', lt: '#79b2c9' };
  function patch(x, y, u, a = 0) { c.save(); c.translate(x, y); c.rotate(a); flat(box(-1.05 * u, -5 * u, 2.1 * u, 1.9 * u), '#1f272e'); flat(box(-0.8 * u, -3.1 * u, 1.6 * u, 1.1 * u), '#e6d2c0'); flat(box(-1.4 * u, -2 * u, 2.8 * u, 2.4 * u), '#c4574a'); flat(box(-1.1 * u, 0.4 * u, 2.2 * u, 2.3 * u), '#dfe6ea'); c.restore(); }
  // An end of it hanging from (x, y): w half its width, len its length, a the way it hangs (0 straight down)
  function scarfEnd(x, y, w, len, a, soldier) {
    c.save(); c.translate(x, y); c.rotate(-a); const p = smooth([[-w * 0.8, -w, 1], [w * 0.8, -w, 1], [w * 1.02, len * 0.5], [w * 1.1, len, 1], [-w * 1.1, len, 1], [-w * 0.98, len * 0.5]]);
    for (let i = 0; i < 5; i++) line([[(-0.9 + i * 0.45) * w, len - 0.1 * w], [(-0.94 + i * 0.47) * w, len + 0.62 * w]], w * 0.2, i % 2 ? SCARF.c : SCARF.d);
    flat(p, SCARF.c); light(p, SCARF.d, lin(-w, 0, w, 0, [0, 1], [0.55, 0.5], [1, 0]), 3, 0.7); line([[-w * 0.98, len * 0.94], [w * 0.98, len * 0.94]], w * 0.16, SCARF.lt); if (soldier) patch(0, len * 0.94 - 3.5 * w * 0.36, w * 0.36); c.restore();
  }
  // From the side, in the units of a body 170 high: (x, y) his shoulder, a the lean of his chest, sway how the end swings
  function scarfSide(x, y, a, sway) {
    c.save(); c.translate(x, y); c.rotate(a); c.save(); c.translate(6.5, -5); c.rotate(-a); scarfEnd(0, 0, 4.6, 34, sway, true); c.restore();
    const p = smooth([[-8.5, -5], [-7.5, -13], [1, -14.5], [10, -11.5], [11.5, -5.5], [7, -1], [-3, 0.5]]); flat(p, SCARF.c); light(p, SCARF.lt, lin(-8, 0, 12, 0, [0, 0], [0.55, 0.4], [1, 1]), 4, 0.7); line([[-7.6, -8], [1, -6.6], [10.6, -8.4]], 1, SCARF.d); c.restore();
  }
  // Head and shoulders. (cx, hy) the middle of the face, r half its width, bottom where the body is cut off.
  // o: paul, pose (the cough), amp, tremble, shut 0..1, look -1..1, worry 0..1, side (where the light is)
  // o.body, from the skeleton (RIG.front): { sh: [left, right] shoulders, down is positive, head: [x, y, tilt], nod: 1 down .. -1 back, gaze: [x, y], open 0..1 }
  function bust(cx, hy, r, bottom, o = {}) {
    const C = o.paul ? Q : o.gown ? { ...J, coat: '#b4c0cd', dark: '#8392a4', rim: '#e8eef3' } : J, ps = o.pose || { cup: 0, ct: 0, after: -1 }, { cup, after } = ps, d = o.side || 1, W2 = o.wide || 1, gl = o.paul ? 0 : o.glad || 0;
    const f = q => [cx + q[0] * r, hy + q[1] * r, q[2]], S = pts => smooth(pts.map(f)), P = pts => poly(pts.map(f)), B = (bottom - hy) / r, Z = o.body, [dl, dr] = Z ? Z.sh : [0, 0], ny = Z ? Z.nod * 0.3 : 0;
    c.save(); sway(cx, hy, r, o);
    const wrap = () => { if (o.paul) return; scarfEnd(cx - 0.5 * r, hy + 1.7 * r, 0.27 * r, 2.2 * r, 0.05, true); const q = S([[-0.86, 1.3], [-0.6, 0.92], [0, 1.12], [0.6, 0.92], [0.86, 1.3], [0.66, 1.72], [0, 1.96], [-0.66, 1.72]]); flat(q, SCARF.c); light(q, SCARF.lt, lin(cx - d * 0.9 * r, 0, cx + d * 0.9 * r, 0, [0, 0], [0.55, 0.35], [1, 1]), 4, 0.65); [[1.34, 0], [1.58, 0.05]].forEach(([y, k]) => line([f([-0.8 + k, y]), f([0, y + 0.2]), f([0.8 - k, y])], r * 0.035, SCARF.d)); flat(S([[-0.7, 1.5], [-0.4, 1.42], [-0.24, 1.72], [-0.42, 1.98], [-0.72, 1.86]]), mix(SCARF.c, SCARF.d, 0.35)); };
    if (o.paul && JOHN_FRONT.ready()) { JOHN_FRONT.paul(c, cx, hy, r, bottom, o); c.restore(); return; }
    if (!o.paul && JOHN_FRONT.ready()) { JOHN_FRONT.draw(c, cx, hy, r, bottom, o, wrap); c.restore(); return; } // John as on the approved sheet; below, the old drawing, and Paul
    // the coat: one long sloping shape
    const body = S([[-1.62 * W2, B, 1], [-1.66 * W2, 3.4], [-1.68 * W2, 2.1 + dl], [-0.95, 1.32 + dl * 0.75], [-0.4, 1.0], [0.4, 1.0], [0.95, 1.32 + dr * 0.75], [1.68 * W2, 2.1 + dr], [1.66 * W2, 3.4], [1.62 * W2, B, 1]]);
    coatOn(body, C, cx, r, d);
    flat(P([[-0.42, 1.05], [0.42, 1.05], [0, 2.5]]), o.paul ? '#eadfca' : '#b9c2c6'); if (o.paul) { flat(S([[-0.62, 1.08], [0, 1.42], [0.62, 1.08], [0.52, 1.5], [0, 1.78], [-0.52, 1.5]]), PAUL.scarf); flat(P([[-0.06, 1.6], [0.2, 1.62], [0.3, 2.2], [0.02, 2.1]]), mix(PAUL.scarf, '#3a1c1c', 0.25)); }
    flat(P([[-0.5, 0.98], [-0.98, 1.36], [-0.72, 2.0], [-0.86, 2.12], [0, 3.0], [-0.06, 2.5]]), mix(C.coat, C.dark, d > 0 ? 0.6 : 0.1)); flat(P([[0.5, 0.98], [0.98, 1.36], [0.72, 2.0], [0.86, 2.12], [0, 3.0], [0.06, 2.5]]), mix(C.coat, C.rim, d > 0 ? 0.3 : 0.05)); line([f([0, 3.0]), f([0, B])], r * 0.04, C.dark);
    if (!o.paul && !o.gown) { flat(P([[0.66, 2.5], [0.92, 2.5], [0.92, 2.78], [0.66, 2.78]]), '#a8645a'); flat(P([[0.66, 2.78], [0.92, 2.78], [0.90, 3.0], [0.68, 3.0]]), '#7f95ab'); flat(P([[0.68, 2.24], [0.90, 2.24], [0.90, 2.42], [0.68, 2.42]]), '#1f272e'); flat(P([[0.72, 2.42], [0.86, 2.42], [0.86, 2.5], [0.72, 2.5]]), C.skin); } // the tin soldier embroidered on his coat
    // the head
    if (!Z) wrap();
    if (Z) { flat(limb([[cx, hy + 1.75 * r, 0.44 * r], [cx + Z.head[0] * 0.6 * r, hy + (0.9 + Z.head[1]) * r, 0.5 * r]]), C.deep); wrap(); c.save(); c.translate(cx + Z.head[0] * r, hy + (1.3 + Z.head[1]) * r); c.rotate(Z.head[2]); c.translate(-cx, -hy - 1.3 * r); } // it turns on the neck
    const lk = (o.look || 0) * 0.2, wr = o.worry || 0, g = q => f([q[0] + lk, q[1] + ny]), PS = pts => poly(pts.map(g)), SS = pts => smooth(pts.map(q => { const v = g(q); v[2] = q[2]; return v; }));
    [-1, 1].forEach(q => { flat(ell(...f([q * 0.97 - lk * 0.3, 0.12 - ny * 0.5]).slice(0, 2), r * 0.17, r * 0.27), q === d ? C.skin : C.shade); });
    const head = S([[-0.84, 0.72], [-0.98, -0.5], [-0.8, -1.2], [0, -1.4], [0.8, -1.2], [0.98, -0.5], [0.84, 0.72], [0.36, 1.4 + Math.max(0, ny) * 0.6], [-0.36, 1.4 + Math.max(0, ny) * 0.6]]); flat(head, C.shade);
    clipTo(head, () => {
      flat(PS([[0, -1.6], [d * 1.4, -1.6], [d * 1.4, 1.6], [d * 0.06, 1.6], [d * 0.12, 0.6], [-d * 0.04, -0.1]]), C.skin); // one plane of light, broken along the nose
      if (!o.bare) light(head, C.deep, lin(0, hy - 0.72 * r, 0, hy + 0.12 * r, [0, 1], [0.5, 0.5], [1, 0]), 5, 0.6); // under the cap
      if (!o.paul) { flat(PS([[d * 1.05, 0.12], [d * 0.6, 0.55], [d * 0.72, 0.98], [d * 1.05, 0.7]]), mix(C.skin, C.shade, 0.55)); flat(PS([[-d * 1.05, 0.12], [-d * 0.58, 0.55], [-d * 0.7, 0.98], [-d * 1.05, 0.7]]), mix(C.shade, C.deep, 0.5)); } // hollow cheeks
      if (ny < 0) flat(PS([[-1.2, 0.86], [-0.42, 1.3], [0.42, 1.3], [1.2, 0.86], [1.2, 2.2], [-1.2, 2.2]]), C.deep); // his head back: the underside of the jaw
      [-1, 1].forEach(q => flat(ell(...g([q * 0.42, 0.06]).slice(0, 2), r * 0.27, r * 0.21), mix(q === d ? C.skin : C.shade, C.deep, o.paul ? 0.14 : 0.42)));
      if (o.paul) [-1, 1].forEach(q => flat(ell(...g([q * 0.56, 0.52]).slice(0, 2), r * 0.17, r * 0.1), 'rgba(224,121,90,.5)'));
    });
    const shut = Math.max(o.shut || 0, cup > 0.3 ? 1 : 0, after >= 0 ? 0.4 : 0), ink = '#2b2224';
    [-1, 1].forEach(q => {
      const ex = q * 0.42, L = (a, b, w, col) => line([g(a), g([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.05]), g(b)].map(v => v.slice(0, 2)), w * r, col);
      if (shut > 0.6) { if (gl > 0.3) line([g([ex - 0.18, 0.12]), g([ex, 0.02]), g([ex + 0.18, 0.12])].map(v => v.slice(0, 2)), r * 0.055, ink); else L([ex - 0.17, 0.09], [ex + 0.17, 0.09], 0.055, ink); if (gl > 0.3) [-0.05, 0.07].forEach(y => L([ex + q * 0.25, 0.08 + y * 0.5], [ex + q * 0.4, 0.08 + y * 2], 0.025, C.deep)); if (cup > 0.3) L([ex + q * 0.2, 0.0], [ex + q * 0.34, -0.08], 0.035, C.deep); }
      else { const y = (after >= 0 ? 0.14 : 0.08) + (Z ? Z.gaze[1] * 0.09 : 0), lk = Z ? Z.gaze[0] * 0.18 : (o.look || 0) * 0.2; flat(ell(...g([ex + lk * 0.4, y]).slice(0, 2), r * 0.078, r * 0.1), ink); flat(ell(...g([ex + lk * 0.4 + 0.025, y - 0.035]).slice(0, 2), r * 0.02, r * 0.024), '#eef2f2'); if (!o.paul) { const s = q === d ? mix(C.skin, C.deep, 0.5) : C.deep; flat(SS([[ex - 0.2, 0.05, 1], [ex, -0.13], [ex + 0.2, 0.05 + q * 0.03, 1], [ex, 0.02 + (after >= 0 ? 0.08 : 0) + (Z ? Math.max(0, Z.gaze[1]) * 0.13 : 0)]]), s); L([ex - 0.19, 0.045], [ex + 0.19, 0.045 + q * 0.03], 0.03, '#5d666c'); } }
      if (!o.paul) { L([ex - 0.17, 0.24], [ex + 0.17, 0.24], 0.032, C.deep); L([ex - 0.1, 0.34], [ex + 0.16, 0.33], 0.022, q === d ? C.shade : C.deep); line([g([q * 0.22, 0.62]).slice(0, 2), g([q * 0.5, 0.7]).slice(0, 2), g([q * 0.62, 1.02]).slice(0, 2)], r * 0.03, C.deep); } // tired skin
      const inn = o.paul ? -0.17 - 0.13 * wr : lerp(-0.3, -0.1, cup) - 0.05 * gl, out = o.paul ? -0.13 + 0.04 * wr : lerp(-0.05, -0.16, cup) - 0.13 * gl; // brows: his droop outwards; in a cough they knot
      flat(limb([[...g([q * 0.17, inn]).slice(0, 2), r * 0.055], [...g([q * 0.46, (inn + out) / 2 - 0.07]).slice(0, 2), r * 0.085], [...g([q * 0.76, out]).slice(0, 2), r * 0.035]], 1), q === d ? C.white : mix(C.white, C.shade, o.paul ? 0 : 0.4));
      if (!o.paul) flat(S([[q * 1.0, -0.55], [q * 1.06, 0.05 + ny * 0.4], [q * 0.9, 0.42 + ny * 0.7], [q * 0.8, -0.1 + ny * 0.5]]), q === d ? C.white : mix(C.white, C.shade, 0.5)); else flat(S([[q * 0.99, -0.55], [q * 1.02, -0.05], [q * 0.88, 0.16], [q * 0.8, -0.3]]), C.white); // hair under the cap
    });
    flat(PS([[-0.05 * d, -0.1], [d * 0.2, 0.56], [-d * 0.12, 0.6]]), mix(C.skin, '#ffffff', 0.25)); flat(PS([[-0.05 * d, -0.1], [-d * 0.12, 0.6], [-d * 0.26, 0.5]]), C.deep); flat(SS([[-0.22, 0.52], [0, 0.46], [0.24, 0.52], [0.14, 0.66], [-0.12, 0.66]]), mix(C.skin, o.paul ? '#d9775a' : '#b98f88', 0.45));
    if (o.paul) line([g([-0.2, 0.98 + 0.04 * wr]), g([0, 0.98 - 0.09 * wr]), g([0.2, 0.98 + 0.04 * wr])].map(v => v.slice(0, 2)), r * 0.055, '#8a4a34');
    else { const e = 1.08 - 0.24 * gl, mw = 0.16 + 0.24 * gl; if (gl) [-1, 1].forEach(q => flat(ell(...g([q * 0.56, 0.5]).slice(0, 2), r * 0.19, r * 0.12), `rgba(224,140,116,${0.4 * gl})`)); line([g([-mw, 1.1 - 0.08 * gl]), g([0, 1.06 + 0.12 * gl]), g([mw, 1.1 - 0.08 * gl])].map(v => v.slice(0, 2)), r * (0.04 + 0.025 * gl), C.deep); const m = SS([[-0.74, e], [-0.5, 0.78 - 0.04 * gl], [-0.14, 0.62], [0, 0.68], [0.14, 0.62], [0.5, 0.78 - 0.04 * gl], [0.74, e], [0.34, 1.02 - 0.06 * gl], [0, 0.92], [-0.34, 1.02 - 0.06 * gl]]); if (Z && Z.open > 0.05) flat(ell(...g([0, 1.06]).slice(0, 2), r * 0.17, r * 0.13 * Z.open), '#4a3034'); flat(m, mix(C.white, C.shade, 0.55)); light(m, C.white, lin(cx + lk * r - d * r * 0.7, 0, cx + lk * r + d * r * 0.7, 0, [0, 0], [0.5, 0.49], [1, 1]), 6); }
    if (o.bare) { const hr = S([[-1.0, 0.0], [-1.1, -0.7], [-0.7, -1.36], [0, -1.56], [0.7, -1.36], [1.1, -0.7], [1.0, 0.0], [0.86, -0.62], [0.4, -0.98], [-0.3, -1.02], [-0.86, -0.62]]); flat(hr, mix(C.white, C.shade, 0.45)); light(hr, C.white, lin(cx - r, 0, cx + d * r, 0, [0, 0], [0.5, 0.45], [1, 1]), 5); if (Z) c.restore(); c.restore(); return; } // thin white hair
    const bx = lk + d * 0.08, by = ny * 1.15, cap = S([[-1.18 + bx, -0.42 + by, 1], [-1.24, -1.2 + by * 0.6], [-0.4, -1.92 + by * 0.2], [0.78, -1.78 + by * 0.2], [1.3, -1.02 + by * 0.6], [1.18 + bx, -0.42 + by, 1]]); flat(cap, C.cap); light(cap, C.capLt, lin(cx, hy, cx + d * 1.4 * r, hy - 1.7 * r, [0, 0], [0.5, 0.3], [1, 1]), 7, 0.8); flat(S([[-1.3 + bx, -0.5 + by], [bx, -0.86 + by], [1.3 + bx, -0.5 + by], [1.0 + bx, -0.3 + by], [bx, -0.2 + by * 1.15], [-1.0 + bx, -0.3 + by]]), mix(C.cap, '#141a20', 0.45));
    if (Z) c.restore(); c.restore();
  }
  // The wall behind a close view of him: the plaster of the workshop, his window, and far off to the left the others' lamps. q: where the window starts and how high it is
  function hisWall(t, q) {
    const all = box(-40, -40, W + 80, H + 80); flat(all, '#a9a69c'); light(all, '#c39a6c', lin(W * 0.05, 0, W * 0.62, 0, [0, 1], [0.55, 0.5], [1, 0]), 3, 0.8); if (!q) return;
    const [x, y, , y1] = q, k = (y1 - y) / 330; c.save(); c.translate(x, y); c.scale(k, k); c.translate(-31, -18); DAY3ART.kit.yardPart(c, 'corner', 20, 12, 473, 347); c.restore();
  }
  const glow = (x, y, r, k) => { light(ell(x, y, r, r), '#ffb95e', rad(x, y, r * 0.1, r, [0, 0.9], [0.6, 0.5], [1, 0]), 2, k); };

  const on = (ctx2, k, fn) => { const was = c; c = ctx2; c.save(); if (k !== 1) c.scale(k, k); try { return fn(); } finally { c.restore(); c = was; } };
  return { on, smooth, poly, ell, box, flat, line, limb, light, rad, lin, mix, clipTo, near, win, lamp, halo, peg, figure, horse, ship, peacock, soldier, tools, station, workshop, elbow, armParts, sleeve, cuff, coatOn, cross, SCARF, scarfEnd, scarfSide, bust, arm, mitt, hisWall, glow, J, Q, PAUL };
})();
