// PROTOTYPE - NOT FOR PRODUCTION
// John facing us, from the approved pictures (design/art/approved-2026-12-26/john-front.png and john-front-smile.png), in layers.
// cut-front.py cuts the layers and prints PARTS. paint.js (bust) calls draw() for him whenever tune.johnArt is on and every layer has
// loaded; rig.js still decides how he moves, and his arms, hands and scarf are still paths. His eyes and eyelids are drawn here.
'use strict';
const JOHN_FRONT = (() => {
  const PARTS = {front_browL: [541, 407, 130, 65], front_browR: [728, 405, 131, 66], front_head: [466, 165, 468, 588], front_body: [340, 708, 720, 692], bare_browL: [546, 397, 119, 73], bare_browR: [735, 398, 119, 72], bare_moustache: [531, 593, 339, 98], bare_head: [466, 238, 468, 515], bare_body: [326, 708, 748, 692], paul_browL: [559, 402, 109, 54], paul_browR: [732, 402, 108, 53], paul_head: [484, 173, 432, 573], paul_body: [340, 710, 720, 690]};
  const K = 1400 / 1000 * 140, OX = 700, OY = 504; // pixels to one unit (half the width of his face); the middle of his face
  const img = {}; let left = Object.keys(PARTS).length;
  for (const n of Object.keys(PARTS)) { const i = new Image(); i.onload = () => left--; i.src = `assets/${n.startsWith('paul') ? 'paul' : 'john'}/${n}.webp`; img[n] = i; }
  // Everything below is in units: 0, 0 is the middle of his face, x to our right, y down
  const part = (c, n) => { const [x, y, w, h] = PARTS[n]; c.drawImage(img[n], (x - OX) / K, (y - OY) / K, w / K, h / K); };
  const EYE = [0.42, -0.137], BROW = [0.42, -0.35], INK = '#232a33', LINE = '#6d5049';
  // g: how much he smiles, 0..1. The moustache hangs, and lifts from the middle out to its tips
  function moustache(c, g) {
    const [x, y, w, h] = PARTS.bare_moustache, st = 3; for (let i = 0; i < w; i += st) { const u = Math.abs((x + i + st / 2 - OX) / K) / 0.86, dy = (1 - g) * 0.36 * Math.pow(u, 1.5) - g * 0.07 * u, q = Math.min(st + 0.8, w - i); c.drawImage(img.bare_moustache, i, 0, q, h, (x + i - OX) / K, (y - OY) / K + dy, q / K, h / K * (1 + (1 - g) * 0.12)); }
  }
  // Paul, who has no skeleton. He is slight: narrower than John. o.look -1..1, o.shut, o.tilt, o.flip: his light comes from the left
  const SLIM = 0.9;
  function paul(c, cx, hy, r, bottom, o) {
    const { flat, ell, line } = PAINT, f = o.flip ? -1 : 1, look = clamp((o.look || 0) * f, -1.3, 1.3); c.save(); c.beginPath(); c.rect(cx - 9 * r, hy - 9 * r, 18 * r, bottom - hy + 9 * r); c.clip(); c.imageSmoothingQuality = 'medium'; c.translate(cx, hy); c.scale(r * f, r);
    c.save(); c.scale(SLIM, 1); part(c, 'paul_body'); { const [x, y, w, h] = PARTS.paul_body; c.drawImage(img.paul_body, 0, h - 3, w, 2, (x - OX) / K, (y + h - OY) / K - 0.02, w / K, 6); } c.restore();
    c.translate(0, 1.2); c.rotate((o.tilt || 0) * f + look * 0.05); c.translate(look * 0.05, -1.2); part(c, 'paul_head');
    [-1, 1].forEach((q, i) => { const x = q * 0.42, y = -0.105; if (o.shut > 0.6) line([[x - 0.13, y + 0.02], [x, y + 0.1], [x + 0.13, y + 0.02]], 0.034, '#7a4a38'); else flat(ell(x + look * 0.06, y, 0.082, 0.104), '#2b1d1c'); part(c, 'paul_brow' + 'LR'[i]); });
    c.restore();
  }
  // The others at the benches of the workshop, from their own approved picture (workshop-crew.png); cut-crew.py cuts them and prints CREW
  const CREW = {tall_head: [217, 75, 196, 261], tall_body: [154, 320, 322, 310], ginger_head: [212, 59, 205, 277], ginger_body: [148, 320, 334, 308], lad_head: [217, 74, 196, 262], lad_body: [153, 320, 323, 309], beard_head: [216, 75, 197, 275], beard_body: [153, 320, 323, 310], grey_head: [213, 62, 203, 274], grey_body: [148, 320, 334, 310], stout_head: [211, 76, 208, 270], stout_body: [132, 320, 366, 310], stubble_head: [217, 77, 196, 259], stubble_body: [153, 320, 324, 310]};
  const KC = 88.2, CX = 315, CY = 226.8, people = {}; let missing = Object.keys(CREW).length;
  for (const n of Object.keys(CREW)) { const i = new Image(); i.onload = () => missing--; i.src = `assets/crew/${n}.webp`; people[n] = i; }
  // o.who: which of them. They look down at the work in their hands: o.look -1..1 along the bench, o.down 0..1, o.shut, o.tilt, o.flip as for Paul
  function crew(c, cx, hy, r, bottom, o) {
    const { flat, ell, line, box, clipTo } = PAINT, f = o.flip ? -1 : 1, look = (o.look || 0) * f, down = o.down == null ? 1 : o.down, put = n => { const [x, y, w, h] = CREW[n]; c.drawImage(people[n], (x - CX) / KC, (y - CY) / KC, w / KC, h / KC); };
    c.save(); c.beginPath(); c.rect(cx - 9 * r, hy - 9 * r, 18 * r, bottom - hy + 9 * r); c.clip(); c.imageSmoothingQuality = 'medium'; c.translate(cx, hy); c.scale(r * f, r);
    const b = o.who + '_body', [x, y, w, h] = CREW[b]; c.save(); c.scale(SLIM, 1); put(b); c.drawImage(people[b], 0, h - 3, w, 2, (x - CX) / KC, (y + h - CY) / KC - 0.02, w / KC, 6); c.restore();
    c.translate(0, 1.2 + down * 0.05); c.rotate((o.tilt || 0) * f); c.scale(1, 1 - down * 0.03); c.translate(0, -1.2); put(o.who + '_head');
    [-1, 1].forEach(q => { const x = q * 0.42, y = -0.105, top = y - 0.104 + down * 0.07; if (o.shut) line([[x - 0.13, y + 0.02], [x, y + 0.09], [x + 0.13, y + 0.02]], 0.034, '#7a4a38'); else { clipTo(box(x - 0.3, top, 0.6, 0.5), () => flat(ell(x + look * 0.05, y + down * 0.035, 0.08, 0.1), '#2b1d1c')); if (down > 0.2) line([[x - 0.14, top + 0.035], [x, top - 0.006], [x + 0.14, top + 0.035]], 0.026, '#7a4a38'); } });
    c.restore();
  }
  // o: as PAINT.bust. Z: the body from rig.js, or none
  function draw(c, cx, hy, r, bottom, o, wrap) {
    const Z = o.body, bare = !!o.bare, set = bare ? 'bare' : 'front', gl = o.glad || 0, ps = o.pose || {}, pain = clamp(ps.cup || 0, 0, 1), after = ps.after >= 0, [dl, dr] = Z ? Z.sh : [0, 0], { flat, ell, line, clipTo, box } = PAINT;
    c.save(); c.beginPath(); c.rect(cx - 9 * r, hy - 9 * r, 18 * r, bottom - hy + 9 * r); c.clip(); c.imageSmoothingQuality = 'medium'; c.translate(cx, hy); c.scale(r, r);
    // his body: the shoulders lift and drop together, or one more than the other
    c.save(); c.translate(0, 1.6 + (dl + dr) * 0.4); c.rotate((dr - dl) * 0.22); c.translate(0, -1.6); part(c, set + '_body'); { const [x, y, w, h] = PARTS[set + '_body']; c.drawImage(img[set + '_body'], 0, h - 3, w, 2, (x - OX) / K, (y + h - OY) / K - 0.02, w / K, 6); } // and on down, below the edge of the picture
    if (!bare) [[0.66, 2.5, 0.26, 0.28, '#a8645a'], [0.67, 2.78, 0.24, 0.22, '#7f95ab'], [0.68, 2.24, 0.22, 0.18, '#1f272e'], [0.72, 2.42, 0.14, 0.08, '#dcd3ca']].forEach(([x, y, w, h, col]) => flat(box(x, y, w, h), col)); // the tin soldier embroidered on his coat
    c.restore(); c.save(); c.scale(1 / r, 1 / r); c.translate(-cx, -hy); wrap(); c.restore();
    // his head turns on the neck, and sinks or lifts with the nod
    const nod = Z ? Z.nod * 0.14 : 0; if (Z) { c.translate(Z.head[0], 1.3 + Z.head[1] + nod); c.rotate(Z.head[2]); c.scale(1, 1 - Math.abs(nod) * 0.35); c.translate(0, -1.3); }
    part(c, set + '_head'); if (Z && Z.open > 0.05) bare ? flat(ell(0, 0.92, 0.15, 0.1 * Z.open), '#4a3034') : clipTo(PAINT.poly([[0, 0.95], [0.2, 1.1], [0.2, 1.3], [-0.2, 1.3], [-0.2, 1.1]]), () => flat(ell(0, 1.04, 0.15, 0.1 * Z.open), '#4a3034')); // under the notch of his moustache
    const shut = Math.max(o.shut || 0, pain > 0.3 ? 1 : 0, after ? 0.4 : 0), gz = Z ? Z.gaze : [(o.look || 0) * 1.1, 0], lx = clamp(gz[0], -1.4, 1.4) * 0.055 + (Z ? (o.look || 0) * 0.05 : 0), ly = clamp(gz[1], -1, 1.6) * 0.035;
    [-1, 1].forEach((q, i) => {
      const x = q * EYE[0], y = EYE[1];
      if (shut > 0.6) { // closed: a soft line; a happy one curves up, a painful one is pressed tight
        const k = gl > 0.3 ? -0.1 * gl : 0.055 * (1 - pain); line([[x - 0.15, y + 0.035], [x, y + 0.035 + k * 2], [x + 0.15, y + 0.035]], 0.034, LINE);
        if (pain > 0.3) [-0.04, 0.05].forEach(v => line([[x + q * 0.2, y + 0.03 + v * 0.4], [x + q * 0.32, y + 0.03 + v * 1.8]], 0.02, LINE));
      } else {
        const low = Math.max(0, gz[1]) * 0.05 + (after ? 0.07 : 0), top = y - 0.105 + low; clipTo(box(x - 0.3, top, 0.6, 0.5), () => flat(ell(x + lx, y + ly, 0.083, 0.102), INK)); // looking down, the lid comes with the eye
        if (low > 0.012) line([[x - 0.15, top + 0.03], [x, top - 0.008], [x + 0.15, top + 0.03]], 0.024, LINE);
      }
      // brows: his droop outwards. In pain they press down and knot, in a smile they level and lift
      c.save(); c.translate(q * BROW[0] - q * 0.05 * pain, BROW[1] + 0.05 * pain - 0.07 * gl); c.rotate(-q * (0.3 * pain + 0.3 * gl)); c.translate(-q * BROW[0], -BROW[1]); part(c, set + '_brow' + 'LR'[i]); c.restore();
    });
    if (bare) { moustache(c, gl); if (gl > 0) { c.globalAlpha *= gl; flat(PAINT.smooth([[-0.3, 0.88], [-0.15, 0.965], [0, 0.99], [0.15, 0.965], [0.3, 0.88], [0.17, 1.035], [0, 1.075], [-0.17, 1.035]]), '#9c5f55'); [-1, 1].forEach(q => line([[q * 0.33, 0.83], [q * 0.37, 0.9], [q * 0.34, 0.97]], 0.022, '#a88579')); } } // the smile itself
    c.restore();
  }
  return { draw, paul, crew, crewReady: () => tune.johnArt && missing === 0, SLIM, ready: () => tune.johnArt && left === 0 };
})();
