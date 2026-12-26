// PROTOTYPE - NOT FOR PRODUCTION
// Hands seen close, from the approved pictures (design/art/approved-2026-12-26/hands-john.png and hands-others.png). cut-hands.py cuts them and prints PARTS.
// PEOPLE.hand (people.js) draws one of them wherever it is given o.art, a name from PARTS, and falls back to the old drawing until they have loaded.
'use strict';
const HAND_ART = (() => {
  // x, y, width, height; the cut end of the sleeve: its top, where light meets dark, its bottom; the two colours there. The wrist is at -35, the middle of the palm at 10
  const PARTS = {"john_flat": [-183.9, -67.0, 303.5, 114.8, [-45.6, 16.4, 47.3], '#2b3848', '#222c37'], "john_hold": [-183.7, -54.2, 291.6, 102.0, [-45.6, 16.4, 47.3], '#2b3747', '#232d37'], "john_pinch": [-183.5, -46.0, 288.2, 99.9, [-45.6, 16.4, 47.3], '#2b3848', '#232b37'], "john_fist": [-183.9, -45.6, 254.4, 95.8, [-43.2, 19.2, 50.2], '#2c3a47', '#232d37'], "john_pen": [-183.7, -43.6, 284.9, 94.6, [-43.2, 19.2, 50.2], '#2b3946', '#232d37'], "gown_pen": [-183.7, -43.6, 284.9, 94.6, [-43.2, 19.2, 50.2], '#b4c0cd', '#96a3b4'], "john_palm": [-183.5, -43.6, 305.2, 119.3, [-43.2, 19.2, 50.2], '#2c3a47', '#232d37'], "mother_hold": [-155.4, -52.2, 263.5, 99.2, [-44.0, 16.2, 46.6], '#414056', '#322e40'], "mother_flat": [-155.4, -67.1, 274.6, 114.7, [-44.0, 16.2, 47.0], '#424058', '#313145'], "boy_hold": [-163.0, -52.0, 269.8, 101.9, [-44.5, 18.5, 50.0], '#637993', '#4e5e78'], "boy_flat": [-163.1, -65.5, 281.8, 115.4, [-44.5, 18.5, 50.0], '#647996', '#4e5f78'], "mary_hold": [-163.2, -47.3, 271.8, 98.4, [-41.3, 21.0, 50.6], '#b8c6d3', '#9aabbb'], "mary_flat": [-163.8, -62.1, 283.3, 113.2, [-41.3, 21.0, 50.6], '#b8c7d3', '#9aabbb'], "mary_pinch": [-163.3, -41.8, 267.4, 98.4, [-41.3, 21.0, 50.6], '#b8c7d4', '#9cadbc'], "young_hold": [-155.9, -49.9, 264.5, 100.7, [-42.2, 20.5, 49.9], '#7b4e2d', '#5c3d28']};
  const img = {}; let left = Object.keys(PARTS).length;
  for (const n of Object.keys(PARTS)) { const i = new Image(); i.onload = () => left--; i.src = `assets/hands/${n}.webp`; img[n] = i; }
  const K = 0.9, OX = 10; // units of the old drawing to one of these
  // In the frame of the old drawing: the palm at 0, 0, the fingers along x
  function one(c, n, bare) {
    const [x, y, w, h, [t, m, b], light, dark] = PARTS[n], { flat, poly } = PAINT; c.save(); c.scale(K, K); c.translate(-OX, 0); c.imageSmoothingQuality = 'medium';
    if (bare) { c.beginPath(); c.rect(-36, -200, 400, 400); c.clip(); }
    else { const X = -900, g = 0.055 * (x - X); flat(poly([[X, t - g], [x + 4, t], [x + 4, m + 0.5], [X, m + 0.5]]), light); flat(poly([[X, m], [x + 4, m], [x + 4, b], [X, b + g]]), dark); } // the rest of the sleeve
    c.drawImage(img[n], x, y, w, h); c.restore();
  }
  // The thumb of a hand that holds something, by itself: the fingers are drawn, then the thing, then this over its edge
  function thumb(c, n) { const { poly } = PAINT; c.save(); c.clip(poly([[-24, -34], [14, -78], [100, -78], [100, -31], [40, -27], [26, -17], [12, -20], [-6, -26]].map(([x, y]) => [(x - OX) * K, y * K]))); one(c, n, true); c.restore(); }
  // The writing hand, by the point of its pen: the pen lies behind the fingers and comes out above the knuckles
  const NIB = [104, 46];
  function write(c, x, y, s, ang, n) {
    const { flat, line, poly } = PAINT; c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, -s); c.translate(-NIB[0], -NIB[1]);
    const a = Math.atan2(-34 - 10, 4 - 80); c.save(); c.translate(NIB[0], NIB[1]); c.rotate(a); flat(poly([[0, 0], [16, -4.6], [30, -3.4], [30, 3.4], [16, 4.6]]), '#aebcc4'); flat(poly([[26, -4.4], [60, -5.4], [210, -2.4], [210, 2.4], [60, 5.4], [26, 4.4]]), '#8a4a34'); flat(poly([[28, 0.4], [60, 1], [208, 0.4], [208, 2], [60, 4.6], [28, 3.6]]), '#c07a56'); c.restore();
    one(c, n); c.restore();
  }
  // n: a name, or [from, to, k]: one hand turning into another, quickly, around the middle of k
  function draw(c, n, bare) {
    if (!Array.isArray(n)) return one(c, n, bare);
    const k = clamp((n[2] - 0.4) / 0.2, 0, 1); if (k < 1) one(c, n[0], bare); if (k > 0) { c.save(); c.globalAlpha *= k; one(c, n[1], bare); c.restore(); }
  }
  return { draw, thumb, write, ready: () => tune.johnArt && left === 0 };
})();
