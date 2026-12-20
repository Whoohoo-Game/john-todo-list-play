// PROTOTYPE - NOT FOR PRODUCTION
// Question: If the player carves and every figure comes out identical, and the only gesture offered is brushing Paul's hand away, do they feel John's emptiness and coldness rather than a limited game?
// Date: 2026-12-16
// Day 3 (design/levels/chapter-01-flow.md, D3.1 to D3.6), in the same tables as day1.js: the same
// morning, quicker (day.js with day.n = 3) → the chair, and this time she is there → the first bulbs →
// the clouds → the sign comes down, nail by nail → the cleared workshop, where two men packing are for a while the two of them →
// the letter → John slumps by his bench. The hospital (D3.7) is in hospital.js.
'use strict';

const YOUNG_COL = { coat: '#8a623c', legs: '#4d4034', skin: '#f2c9ac', hair: '#6b4a2e', shirt: '#fbf6ea' };
const WIFE_COL = { coat: '#7fa9ad', legs: '#5d7f84', skin: '#f6d0b4', hair: '#b5703a', shirt: '#fffaf0' };
const LETTER = [['Dear John,'], ['We would like to express our sincere gratitude for your lifelong dedication and service to the Toy Factory.'],
  ['However, due to the prevailing economic conditions and changing times, we regret to inform you that the workshop will cease operations. The premises will soon be cleared to make way for a new industrial factory.'],
  ['Thank you for your many years of service.']].map(p => p[0]); // the novel's own words
const isDay3 = () => state.day.n === 3;
const eyesAt = () => isDay3() ? tune.eyesDay3 : tune.eyesOpenAt;
let LETTER_LINES = null;

function startDay3() { // the same morning again
  const D = state.day, G = dayInit().garden;
  D.n = 3; D.done = {}; D.garden = G; D.street = null; D.bedPush = 0; D.hush = 0; D.sleepHorse = false;
  const still = D.sub.drawer; D.sub = {}; if (still) D.sub.drawer = still; // his hands stay on the silent box while it fades
  startTrans('dawn', 'fade');
}

Object.assign(SUB, {
  bulbs: () => ({ m: 'arrive', n: 0, dig: 0, x: 400, from: 400, push: 0, grow: new Float32Array(9), ph: 0 }),
  clouds: () => ({ m: 'gather', cover: 0, p: 0, round: 0, ill: 0, nt: 0.4, i: 0 }),
  sign: () => ({ m: 'look', n: 0, x: 210, ph: 0, drop: 0 }),
  young: () => ({ m: 'come', n: 0, run: 0, ang: 0, whole: 0, pops: [-9, -9, -9, -9, -9, -9] }),
  cleared: () => ({ m: 'walk', x: 90, ph: 0, beat: 0, hit: 0, tw: 0, cam: 0, gold: 0, yo: 0, lift: 0, n: 0, w: [0, 0, 0], pops: [-9, -9, -9, -9, -9, -9], fan: 0.1, face: 1, drain: 0 }),
  letter: () => ({ m: 'lie', top: -1, bot: -1, take: 0, read: 0, slam: 0, crush: 0, fly: 0, fall: 0, blood: 0, blur: 0 }),
  slump: () => ({ k: 0 }),
});
Object.assign(DAY1_FRAME, { bulbs: FRAME_BIG, clouds: FRAME_BIG, sign: FRAME_BIG, young: FRAME_BIG, cleared: FRAME_BIG, letter: FRAME_BIG, slump: FRAME_BIG });
Object.assign(DAY1_SOUND, { bulbs: quiet(0.06), clouds: () => ({ lvl: 0.06 + 0.3 * sub('clouds').ill, mur: 0, mus: 1 }), sign: quiet(0.45, 0.5), young: quiet(0.12, 0.9), cleared: quiet(0.5, 0.4), letter: quiet(0.3), slump: quiet(0.12) });

const BULB_X = [330, 470, 610, 750, 890], NAILS = [[-196, -34], [196, -34], [-196, 34], [196, 34]];
const CLOUD_AT = [[700, 190, 1.15, -1], [860, 150, 1.3, -1], [1000, 200, 1.35, 1], [1110, 150, 1.1, 1], [930, 250, 1, 1]];

Object.assign(DAY1, {
  // D3.2: the same window, years ago. He plants the first bulbs while she watches.
  bulbs(dt, D) {
    const S = sub('bulbs'); S.mt += dt;
    for (let i = 0; i < S.n; i++) S.grow[i] = Math.min(1, S.grow[i] + dt / 1.6);
    if (S.m === 'arrive') { // out of his cold window: the tulips go back into the ground, the sun comes, she comes to her chair, and he comes into the garden young
      const C = sub('chair'); C.sink = near01(S.mt, 0.3, 2.2); C.johnA = 1 - near01(S.mt, 0.6, 2.2);
      const w = near01(S.mt, 2.6, tune.bulbsArrive - 0.2); S.x = lerp(-90, 400, w); if (w > 0 && w < 1) { S.ph += dt * 9; if (state.t - (S.st || 0) > 0.5) { S.st = state.t; sfx('step'); } }
      if (S.mt > tune.bulbsArrive) mode(S, 'wait');
    }
    else if (S.m === 'wait') { if (act()) { S.from = S.x; mode(S, 'plant'); } }
    else if (S.m === 'plant') {
      const tx = BULB_X[S.n] - 62, walk = clamp(S.mt / 0.55, 0, 1); S.x = lerp(S.from, tx, ease(walk)); S.ph += dt * 9 * (walk < 1 ? 1 : 0);
      S.dig = Math.sin(clamp((S.mt - 0.5) / tune.plantTime, 0, 1) * Math.PI);
      if (S.mt > 0.5 + tune.plantTime * 0.5 && !S.put) { S.put = true; sfx('pat'); [0, 1, 2].forEach(i => { const [m, b] = WALTZ[(S.n * 3 + i) % WALTZ.length]; setTimeoutStep(0.02 + i * 0.34, () => music('boxNote', m, b * 0.4, tune.musicVol)); }); S.n++; S.planted = true; }
      if (S.mt > 0.5 + tune.plantTime) { S.put = false; S.dig = 0; mode(S, S.n >= BULB_X.length ? 'glow' : 'wait'); }
    } else { S.push = near01(S.mt, 0.4, 3.2); if (S.mt > 1.2) S.sung = true; if (S.mt > tune.bulbsGlow) startTrans('clouds', 'fade'); }
  },
  // D3.3: the clouds give way to a hand, a little less each time, and come back.
  clouds(dt, D) {
    const S = sub('clouds'); S.mt += dt;
    const give = [1, 0.62, 0.3][Math.min(2, S.round)];
    S.nt -= dt; if (S.nt <= 0 && S.m !== 'end') { const [m, b] = WALTZ[S.i++ % WALTZ.length], slow = 0.5 + S.ill * 0.7; S.nt += b * slow; music('boxNote', m - 12, b * slow, tune.musicVol * (0.8 - 0.4 * S.ill)); }
    if (S.m === 'gather') { S.cover = near01(S.mt, 1.6, 1.6 + tune.cloudTime); if (S.mt > 1.6 && !S.th) { S.th = true; sfx('thunder'); } if (S.mt > 1.8 + tune.cloudTime) { S.p = 0; mode(S, 'push'); } }
    else if (S.m === 'push') {
      // only once they have fully closed in can they be pushed; every drag counts and nothing is taken back
      const d = dragged(dt); S.p = clamp(S.p + d / tune.cloudDrag, 0, 1); if (d > 6 && state.t - (S.scr || 0) > 0.45) { S.scr = state.t; sfx('wind'); }
      S.cover = 1 - ease(S.p) * give; if (S.p >= 1) mode(S, 'clear');
    } else if (S.m === 'clear') { if (S.mt > tune.cloudClear) mode(S, 'back'); }
    else if (S.m === 'back') {
      if (S.from == null) { S.from = S.cover; S.ill0 = S.ill; sfx('thunder'); }
      const q = near01(S.mt, 0, tune.cloudTime * 0.8); S.cover = lerp(S.from, 1, q); S.ill = lerp(S.ill0, Math.min(1, (S.round + 1) / 3), q);
      if (S.mt > tune.cloudTime * 0.8 + 0.2) { S.from = null; S.p = 0; S.round++; mode(S, S.round >= 3 ? 'end' : 'push'); }
    } else if (S.mt > tune.cloudEnd) { const C = sub('chair'); C.k = 1; C.look = 1; C.z = 0.7; C.sink = 0; C.johnA = 1; mode(C, 'end'); startTrans('chair', 'fade'); } // her chair, as it is now
  },
  // D3.4: from across the street. Every nail that comes out lets a little of the past out with it.
  sign(dt, D) {
    const S = sub('sign'); S.mt += dt;
    const tx = 210 + S.n * 48; if (S.x < tx - 0.5 && S.m !== 'strike') { S.x = Math.min(tx, S.x + dt * 34); S.ph += dt * 4; S.mv = true; } else S.mv = false;
    S.tap = (S.tap || 0) + dt; if (S.m === 'look' && S.tap > 0.8) { S.tap = 0; sfx('hammer'); }
    if (S.m === 'look') { if (S.mt > tune.signLook) mode(S, 'wait'); }
    else if (S.m === 'wait') { if (act() && S.mt > 0.15) { mode(S, 'strike'); sfx('hammer'); } }
    else if (S.m === 'strike') { if (S.mt > 0.26 && !S.out) { S.out = true; S.n++; sfx('nail'); events.push({ type: 'nail', n: S.n }); } if (S.mt > 0.6) { S.out = false; mode(S, 'frag'); music('warmNote', S.n * 2); if (S.n === 1) sfx('laugh', 0.35); } }
    else if (S.m === 'frag') { if (S.n >= 4) { S.drop = near01(S.mt, 0.2, 2); if (S.mt > 2 && !S.down) { S.down = true; sfx('thudSoft'); } if (S.mt > 2.5) startTrans('cleared', 'match'); } else if (S.mt > tune.fragTime) mode(S, 'wait'); }
  },
  // D3.5: two pairs of hands, and every piece fits at once.
  young(dt, D) {
    const S = sub('young'); S.mt += dt; S.ang += dt * (S.run * 1.6);
    const gears = Math.floor(S.n / 2); S.run += ((gears ? gears / 3 : 0) - S.run) * Math.min(1, dt * 3);
    if (S.m === 'come') { if (S.mt > 1.6) mode(S, 'make'); }
    else if (S.m === 'make') {
      if (act() && S.mt > 0.25) { S.pops[S.n] = state.t; sfx(S.n % 2 ? 'ratchet' : 'stitch'); music('warmNote', S.n); S.n++; events.push({ type: 'piece', n: S.n }); S.mt = 0; if (S.n >= 6) { mode(S, 'done'); sfx('giggle'); } }
    } else { S.whole = near01(S.mt, 1, 3); if (S.mt > 0.8 && !S.sung) { S.sung = true; music('warm', 2, tune.musicVol); } if (S.mt > tune.youngGlow - 1 && !S.ham) { S.ham = true; sfx('hammer'); setTimeoutStep(0.5, () => sfx('hammer')); } if (S.mt > tune.youngGlow) startTrans('cleared', 'fade'); }
  },
  // D3.6: step by step, into a room that is being emptied.
  // D3.5 lives inside it now: he walks past two men packing, and for a while they are the two of them.
  cleared(dt, D) {
    const S = sub('cleared'); S.mt += dt;
    S.cam += (['freeze', 'make', 'done', 'drain'].includes(S.m) ? 1 - S.cam : -S.cam) * Math.min(1, dt * 1.6);
    if (S.m === 'walk' || S.m === 'walk2') {
      const lim = S.m === 'walk' ? tune.memAt : 800, w = held() && S.x < lim; S.mv = w; S.tw += dt;
      if (S.m === 'walk2' && S.mt > 0.6) S.face = 1;
      S.hit += dt; if (S.hit > 1.5) { S.hit = 0; sfx('hammer'); }
      if (w) { S.x = Math.min(lim, S.x + dt * (710 / tune.clearedWalk)); S.ph += dt * 4.2; bop(S, dt, 0.75, 0.6); }
      if (S.m === 'walk' && S.x >= lim) { S.mv = false; mode(S, 'freeze'); }
      if (S.m === 'walk2' && S.x >= 800) { S.stop = (S.stop || 0) + dt; if (S.stop > 1.6) cut('letter'); }
    } else if (S.m === 'freeze') { // everything stops; he looks back; the two men are the two of them
      if (S.mt > 0.5) S.face = -1;
      S.gold = near01(S.mt, 0.6, tune.memTurn); S.yo = near01(S.mt, 0.9, tune.memTurn); S.lift = near01(S.mt, 1.2, tune.memTurn);
      if (S.mt > tune.memTurn + 0.3) { mode(S, 'make'); S.lock = ptr.down || down.has('Space'); }
    } else if (S.m === 'make') { // his wheels onto the peacock; her stitches into the doll, one for each
      const i = S.n, [lx, ly] = WHEEL_FROM[i], tx = 520 + WHEEL_AT[i], ty = tune.memPeacockY + 8, dx = tx - lx, dy = ty - ly, d = Math.hypot(dx, dy), key = down.has('Space');
      if (S.lock) { if (!ptr.down && !key) S.lock = false; }
      else if (ptr.down) S.w[i] = clamp(((ptr.x - ptr.sx) * dx + (ptr.y - ptr.sy) * dy) / d / tune.wheelPull, 0, 1);
      else if (key) S.w[i] = Math.min(1, S.w[i] + dt / tune.wheelKey);
      else if (S.w[i] < 0.8) S.w[i] = Math.max(0, S.w[i] - dt * 3);
      if (!S.lock && (S.w[i] >= 1 || (!ptr.down && !key && S.w[i] >= 0.8))) {
        S.w[i] = 1; S.n++; S.pops[i * 2] = state.t; S.pops[i * 2 + 1] = state.t; S.lock = true;
        sfx('ratchet'); sfx('stitch'); music('warmNote', i * 2); events.push({ type: 'piece', n: S.n });
        if (S.n >= 3) { mode(S, 'done'); sfx('giggle'); }
      }
    } else if (S.m === 'done') { S.fan = 0.1 + 0.8 * near01(S.mt, 0.2, 1.6); if (S.mt > tune.memDone) mode(S, 'drain'); }
    else if (S.m === 'drain') { // the gold goes, from the edges in; they are two men again, and the peacock goes into its box
      const T = tune.memDrain; S.drain = near01(S.mt, 0, T); S.yo = 1 - near01(S.mt, T * 0.35, T * 0.85); S.lift = 1 - near01(S.mt, T * 0.45, T); S.fan = lerp(0.1, 0.9, S.lift); S.gold = 1 - near01(S.mt, T * 0.7, T);
      if (S.mt > T + 0.4) { S.drain = 0; S.gold = 0; mode(S, 'walk2'); }
    }
  },
  letter(dt, D) {
    const S = sub('letter'); S.mt += dt; const d = dragged(dt);
    if (S.m === 'lie') { if (act() && S.mt > 0.8) { mode(S, 'take'); sfx('paper'); } }
    else if (S.m === 'take') { S.take = near01(S.mt, 0, 0.9); if (S.mt > 1) mode(S, 'top'); }
    else if (S.m === 'top' || S.m === 'bot') { // fold by fold
      const k = S.m; S[k] = Math.min(1, S[k] + 2 * d / tune.foldOpenDrag); if (d > 4 && state.t - (S.scr || 0) > 0.4) { S.scr = state.t; sfx('paper'); }
      if (S[k] >= 1) mode(S, k === 'top' ? 'bot' : 'read');
    } else if (S.m === 'read') { S.read = Math.min(1, S.mt / tune.readTime); if (S.mt > tune.readTime && act()) { mode(S, 'slam'); } }
    else if (S.m === 'slam') { S.slam = S.mt < 0.35 ? S.mt / 0.35 : 1 - near01(S.mt, 0.35, 0.45); if (S.mt > 0.43 && !S.hit) { S.hit = true; sfx('slam'); S.jolt = 1; } if (S.mt > 1.1) mode(S, 'crush'); }
    else if (S.m === 'crush') { S.crush = Math.min(1, S.crush + d / tune.crushDrag); if (d > 4 && state.t - (S.scr || 0) > 0.22) { S.scr = state.t; sfx('crumple'); } if (S.crush >= 1) { mode(S, 'throw'); sfx('swish'); } }
    else if (S.m === 'throw') { S.fly = clamp(S.mt / 0.6, 0, 1); if (S.mt > 0.6 && !S.lnd) { S.lnd = true; sfx('pat'); } if (S.mt > 1.3) { mode(S, 'cough'); startCough(true); } }
    else if (S.m === 'cough') {
      S.blood = near01(S.mt, 0.8, 3); if (S.mt > tune.heavyCoughTime + 0.1 && !S.c2) { S.c2 = true; startCough(true); }
      S.blur = near01(S.mt, 1.5, 6.5) * tune.faintBlur; S.fall = clamp((S.mt - 3.8) / 1.1, 0, 1); if (S.fall >= 1 && !S.cl) { S.cl = true; sfx('tin'); } if (S.mt > 6.4) cut('slump');
    }
    S.jolt = Math.max(0, (S.jolt || 0) - dt * 3);
  },
  slump(dt, D) {
    const S = sub('slump'); S.k = near01(D.t, 0.7, 2.6); if (S.k > 0.8 && !S.th) { S.th = true; sfx('thudSoft'); }
    if (D.t > tune.slumpTime) startTrans('ward', 'fade');
  },
});
DAY1_INSERT.sign = (c, D, r) => { // a piece of the past, as long as the blow rings
  const S = sub('sign'); if (S.m !== 'frag') return; const last = S.n >= 4, a = Math.min(near01(S.mt, 0, 0.35), 1 - (last ? near01(S.mt, 1.4, 2.2) : near01(S.mt, tune.fragTime - 0.4, tune.fragTime))); if (a <= 0) return;
  const at = [[r.x + 40, r.y + 34], [r.x + 60, r.y + 60], [r.x + 34, r.y + 40], [r.x + 50, r.y + 46]][S.n - 1], box0 = { x: at[0], y: at[1], w: 400, h: 270 };
  c.save(); c.globalAlpha = a; D.frag = S.n; drawFramed(c, 'fragment', S.mt, box0); // the last one too: it never grows to fill the frame D.frag = 0; c.restore();
};

// ---- Things --------------------------------------------------------------------------------------
// His wife in her armchair, facing us. k: her hand, from the paper to her belly. ill: 0..1.
function wifeSeated(c, x, y, s, k, look) {
  c.save(); c.translate(x, y); c.scale(s, s); const W1 = WIFE_COL, skin = W1.skin, nod = look * -3 + (1 - look) * 5;
  inked(() => {
    pg(c, [[-50, 4], [-46, -60], [-26, -86], [26, -86], [46, -60], [50, 4]], W1.coat, { round: 16 });
    pg(c, [[-24, -134], [24, -134], [30, -76], [-30, -76]], W1.coat, { round: 10 }); fe(c, 0, -80, 31, 26, liftC(W1.coat, 0.06));
    pg(c, [[-12, -134], [12, -134], [0, -116]], '#fffaf0', { round: 4 }); rr(c, -6, -146, 12, 16, 5, shadeC(skin, 0.94));
    fe(c, 0, -166 + nod, 25, 26, W1.hair); fe(c, 0, -192 + nod, 10, 9, W1.hair); fe(c, 0, -161 + nod, 20, 22, skin);
    pg(c, [[-21, -160 + nod], [-20, -178 + nod], [0, -187 + nod], [20, -178 + nod], [21, -160 + nod], [13, -174 + nod], [0, -178 + nod], [-13, -174 + nod]], W1.hair);
  });
  const ey = -160 + nod; if (look > 0.5) { fe(c, -7, ey, 1.9, 2.2, '#2a211c'); fe(c, 7, ey, 1.9, 2.2, '#2a211c'); } else { ln(c, -10, ey + 1, -5, ey + 2, 1.4, '#4a3a32'); ln(c, 5, ey + 2, 10, ey + 1, 1.4, '#4a3a32'); }
  fe(c, -12, ey + 8, 4.6, 3.2, 'rgba(230,104,84,0.45)'); fe(c, 12, ey + 8, 4.6, 3.2, 'rgba(230,104,84,0.45)'); c.strokeStyle = '#a0604c'; c.lineWidth = 1.4; c.lineCap = 'round'; c.beginPath(); c.arc(0, ey + 8, 5.5, 0.35, Math.PI - 0.35); c.stroke();
  inked(() => { // the sheet of paper on its board, on her knees
    pg(c, [[-4, -46], [40, -50], [44, -18], [-2, -14]], '#8a5f3c', { round: 2 }); pg(c, [[0, -44], [36, -47], [39, -21], [2, -18]], '#fffdf4', { round: 2 }); for (let i = 0; i < 4; i++) ln(c, 6, -39 + i * 5, 30 - (i === 3 ? 10 : 0), -41 + i * 5, 1, '#8b93a4');
    const hx = lerp(22, 6, k), hy = lerp(-36, -78, k); band(c, [[-25, -126], [-38, -96], [-18, -76]], [15, 14, 10], W1.coat); fe(c, -14, -74, 7, 6, skin); band(c, [[25, -126], [40, -92], [hx + 8, hy + 1]], [15, 14, 10], W1.coat); fe(c, hx, hy, 7, 6, skin);
    if (k < 0.4) { ln(c, hx - 2, hy + 3, hx + 4, hy - 16, 1.8, '#5a4030'); }
    pg(c, [[-101, -118], [-73, -118], [-58, -100], [-65, -91], [-74, -98], [-62, -40], [-112, -40], [-100, -98], [-109, -91], [-116, -100]], '#fffdf6', { round: 5 }); fe(c, -87, -117, 7, 4, '#e6d9c4'); ln(c, -108, -50, -66, -50, 2, '#e8b7ae'); ln(c, -98, -96, -76, -96, 2, '#e8b7ae'); // the baby's gown, finished, over the arm of the chair
  });
  c.restore();
}
function cloud(c, x, y, s, col) { const lit = liftC(col, 0.1); [[-74, 16, 60, 30], [78, 18, 64, 30], [-30, -8, 62, 46], [34, -14, 66, 50], [0, 18, 110, 32]].forEach(([a, b, rx, ry], i) => fe(c, x + a * s, y + b * s, rx * s, ry * s, i === 3 ? lit : col)); }
function gear(c, x, y, r, n, ang, col) { c.save(); c.translate(x, y); c.rotate(ang); inked(() => { const p = []; for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * Math.PI * 2, q = i % 4 < 2 ? r : r * 0.82; p.push([Math.cos(a) * q, Math.sin(a) * q]); } pg(c, p, col, { round: 2 }); fe(c, 0, 0, r * 0.56, r * 0.56, shadeC(col, 0.82)); }); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; ln(c, 0, 0, Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6, r * 0.14, col); } fe(c, 0, 0, r * 0.18, r * 0.18, '#5a3c22'); c.restore(); }
function ragDoll(c, x, y, s, n, pop) { // n stitched: an eye, an eye, a smile
  c.save(); c.translate(x, y); c.scale(s, s);
  inked(() => {
    band(c, [[-20, 30], [-44, 58], [-52, 84]], [16, 14, 12], '#f3dcc0'); band(c, [[20, 30], [44, 58], [52, 84]], [16, 14, 12], '#f3dcc0'); band(c, [[-12, 100], [-14, 140]], [16, 14], '#f3dcc0'); band(c, [[12, 100], [14, 140]], [16, 14], '#f3dcc0');
    pg(c, [[-20, 22], [20, 22], [44, 112], [-44, 112]], '#d2604e', { round: 8 }); pg(c, [[-16, 34], [16, 34], [24, 100], [-24, 100]], '#fbf1dc', { round: 5 });
    fe(c, 0, -14, 47, 46, '#d98f3f'); fe(c, -46, 14, 13, 24, '#d98f3f'); fe(c, 46, 14, 13, 24, '#d98f3f'); fe(c, 0, -8, 39, 38, '#f7e0c4');
    pg(c, [[-38, -14], [-30, -44], [0, -54], [30, -44], [38, -14], [18, -32], [0, -35], [-18, -32]], '#d98f3f');
  });
  const z = i => 1 + 0.8 * Math.max(0, 1 - (state.t - pop[i * 2]) * 3);
  if (n > 0) fe(c, -14, -6, 4.6 * z(0), 5.4 * z(0), '#3a2a22'); if (n > 1) fe(c, 14, -6, 4.6 * z(1), 5.4 * z(1), '#3a2a22');
  if (n > 2) { c.strokeStyle = '#b5473a'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.arc(0, 4, 13 * z(2), 0.35, Math.PI - 0.35); c.stroke(); fe(c, -23, 8, 6, 4, 'rgba(226,110,86,0.5)'); fe(c, 23, 8, 6, 4, 'rgba(226,110,86,0.5)'); }
  c.restore();
}
function faceless(c, x, y, h, f, i, t, o = {}) { person(c, { x, y, h, f, ph: o.ph || 0, moving: o.moving, bend: o.bend || 0, t, face: false, hat: i % 2 ? 'cap' : 'bowler', noArm: o.noArm, col: { coat: ['#5c5f68', '#6b6660', '#545a64'][i % 3], legs: '#3b3c43', skin: '#a39b96', hair: '#3a3a3e', hat: '#36373d' } }); }
// The workshop being emptied. The marvels from the shelf lie in crates.
const WHEEL_FROM = [[470, 652], [502, 660], [534, 652]], WHEEL_AT = [-26, -4, 18]; // the peacock's wheels: on the floor, and where they go
function wheel(c, x, y, r, i) { inked(() => { fe(c, x, y, r, r, '#c99b48'); fe(c, x, y, r * 0.45, r * 0.45, '#8a6a2c'); }); for (let q = 0; q < 3; q++) { const a = q * 2.1 + i; ln(c, x, y, x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, 1.4, '#7a5a24'); } }
function shopRoom(c, t, o = {}) {
  const GY = 590; c.fillStyle = lin(c, 0, 0, 0, GY, null, '#6b5140', '#4d392c'); c.fillRect(-40, -40, W + 80, H + 80);
  for (let x = -20; x < W + 40; x += 62) ln(c, x, 0, x, GY, 1.5, 'rgba(20,12,8,0.3)');
  [[330, 250], [640, 250]].forEach(([x, w]) => { rr(c, x - 10, 110, w + 20, 250, 3, '#3a2a20'); rr(c, x, 120, w, 230, 2, '#c3cad4'); for (let q = 1; q < 4; q++) ln(c, x + w * q / 4, 122, x + w * q / 4, 348, 5, '#3a2a20'); for (let q = 1; q < 3; q++) ln(c, x, 120 + q * 77, x + w, 120 + q * 77, 5, '#3a2a20'); });
  rr(c, 940, 200, 300, 12, 2, '#7a5636'); [[960, 150, 60], [1060, 130, 50], [1150, 160, 60]].forEach(([x, y, w]) => rr(c, x, y, w, 200 - y, 2, '#5b4536')); // pale shapes where the toys stood
  rr(c, 930, 290, 170, 11, 2, '#7a5636'); ln(c, 1120, 296, 1230, 360, 11, '#7a5636'); // a shelf half down
  pg(c, [[-40, GY - 10], [W + 40, GY - 10], [W + 40, H + 40], [-40, H + 40]], '#6a4e38'); for (let i = -8; i <= 8; i++) ln(c, 640 + i * 80, GY - 8, 640 + i * 190, H + 30, 1.5, 'rgba(20,12,8,0.3)');
  const crate = (x, y, w, h) => { inked(() => { rr(c, x, y - h, w, h, 2, '#8a6a48'); }); for (let q = 1; q < 3; q++) ln(c, x + 2, y - h + h * q / 3, x + w - 2, y - h + h * q / 3, 2, '#5d452e'); ln(c, x + 8, y - h, x + 8, y, 5, '#75583a'); ln(c, x + w - 8, y - h, x + w - 8, y, 5, '#75583a'); };
  const cold = 1 - (o.warm || 0);
  lonely(c, tune.lonelyCleared * cold);
  if (o.props) o.props(crate); else { drawPeacock(c, 345, 566, 0.9, 0.1); crate(280, 612, 130, 76); drawShip(c, 520, 560, 0.8, 0.2); crate(450, 606, 140, 70); } drawTinSoldier(c, 662, 560, 0.7, {}); drawTinSoldier(c, 694, 562, 0.7, {}); crate(630, 602, 100, 60); // what still has a colour is on its way out
  lonely(c, 0.35 * cold);
  if (!o.empty && !o.props) { const a = Math.sin(t * 5); faceless(c, 230, 618, 226, 1, 0, t, { bend: 0.5 + 0.08 * Math.sin(t * 2) }); faceless(c, 1180, 600, 220, -1, 1, t, { bend: 0.1 + 0.06 * a }); const wx = 560 + (t * 46) % 900; faceless(c, 1340 - wx, 606, 222, -1, 2, t, { ph: t * 5, moving: 1 }); crate(1340 - wx - 62, 530, 66, 46); }
  // his bench, wiped clean
  inked(() => { [880, 1130].forEach(x => rr(c, x, 500, 22, 130, 2, '#5d432e')); rr(c, 856, 478, 320, 26, 3, '#8a6340'); rr(c, 872, 504, 288, 18, 2, '#6b4b32'); });
  lonely(c, tune.lonelyCleared * 0.8 * cold, { pocket: [1016, 540, 260, 140] });
}

Object.assign(DAY_DRAW, {
  bulbs(c, t) { // the same window as D2.4, in sunlight, with her in it
    const S = sub('bulbs'), GY = 560, C = sub('chair').z, am = S.m === 'arrive' ? S.mt : 99, back = near01(am, 3, tune.bulbsArrive), z0 = lerp(1.22, 1.8, ease(C)), y0 = lerp(380, 330, ease(C));
    c.save(); camApply(c, lerp(lerp(640 + tune.chairJohnX * 0.25, 640, back), 690, S.push), lerp(lerp(y0, 372, back), 350, S.push), lerp(lerp(z0, 1.06, back), 1.5, S.push), W);
    c.fillStyle = '#c17f5f'; c.fillRect(-20, -20, W + 40, GY + 20); for (let y = 4; y < GY; y += 20) { ln(c, -20, y, W + 20, y, 1.2, 'rgba(120,60,40,0.22)'); for (let x = (y / 20 % 2) * 24; x < W; x += 48) ln(c, x, y, x, y + 20, 1, 'rgba(120,60,40,0.14)'); }
    const WX = 488, WY = 168, WW = 304, WH = 262, ix = WX + 14, iy = WY + 14, iw = WW - 28, ih = WH - 28, sc = 0.72; // the same window as D2.4
    rr(c, WX, WY, WW, WH, 4, '#fdf4e0'); c.save(); c.beginPath(); c.rect(ix, iy, iw, ih); c.clip();
    c.fillStyle = lin(c, 0, iy, 0, iy + ih, null, '#e9c48c', '#d9a86c'); c.fillRect(ix, iy, iw, ih); rr(c, ix + iw * 0.64, iy + 22, 54, 66, 3, '#b98650'); rr(c, ix + iw * 0.64 + 5, iy + 27, 44, 56, 2, '#f1dcae'); rr(c, ix, iy + ih - 20, iw, 30, 0, '#a8713f');
    armchair(c, 640, iy + ih + 2, sc); const look = S.m === 'plant' || S.m === 'glow' ? 1 : S.m === 'wait' && S.n ? (S.mt < 1.2 ? 1 : 0) : 0;
    const ma = near01(am, 1.4, 3.4); // she walks in from the left of the room and sits down
    if (ma < 1) { if (ma > 0) person(c, { x: lerp(ix - 40, 640, ma), y: iy + ih + 2, h: 176, f: 1, ph: ma * 14, moving: 1, skirt: true, lady: true, face: true, smile: true, young: true, col: WIFE_COL }); }
    else wifeSeated(c, 640, iy + ih + 2, sc, S.m === 'glow' ? near01(S.mt, 0.8, 2) : 0, look);
    [[ix, 1], [ix + iw, -1]].forEach(([x, d]) => pg(c, [[x, iy - 4], [x + d * 62, iy - 4], [x + d * 46, iy + ih * 0.5], [x + d * 30, iy + ih], [x, iy + ih]], '#fff2d4', { round: 4 })); c.restore();
    ln(c, ix, iy + ih * 0.3, ix + 92, iy + ih * 0.3, 6, '#fdf4e0'); ln(c, ix + iw - 92, iy + ih * 0.3, ix + iw, iy + ih * 0.3, 6, '#fdf4e0'); rr(c, WX - 14, WY + WH - 2, WW + 28, 14, 3, '#f2e3c4'); // the casement stands open
    rr(c, 1010, 150, 150, 410, 4, '#5f8a7a'); rr(c, 1030, 172, 110, 150, 3, '#6f9b8a'); rr(c, 1030, 346, 110, 180, 3, '#6f9b8a'); fe(c, 1138, 356, 6, 6, '#e0b54a');
    pg(c, [[-20, GY - 4], [W + 20, GY - 4], [W + 20, H + 20], [-20, H + 20]], '#a9b867'); pg(c, [[190, 596], [1010, 596], [1060, 690], [140, 690]], '#8a5f3f', { round: 18 }); for (let i = 0; i < 5; i++) ln(c, 190 - i * 8, 610 + i * 18, 1010 + i * 8, 610 + i * 18, 2, 'rgba(70,40,22,0.35)');
    [60, 100, 1120, 1170, 1220].forEach((x, i) => tulip(c, x, 640 + (i % 2) * 16, 70 + (i % 3) * 10, 1, Math.sin(state.t * 0.8 + i) * 0.12)); // the first few clumps
    BULB_X.forEach((x, i) => { const g = ease(S.grow[i]); fe(c, x, 640, 24, 9, g > 0.1 ? '#75492c' : '#5d3a24'); if (i < S.n) { pg(c, [[x - 2, 640], [x - 14 * g, 640 - 26 * g], [x, 640 - 10 * g]], '#6f9a4a'); pg(c, [[x + 2, 640], [x + 13 * g, 640 - 30 * g], [x + 3, 640 - 8 * g]], '#7fac55'); } });
    if (S.m === 'wait') invite(c, BULB_X[S.n], 636, 90);
    person(c, { x: S.x, y: 668, h: 250, f: S.m === 'glow' && S.mt > 0.5 ? -1 : 1, ph: S.ph, moving: (S.m === 'plant' && S.mt < 0.55) || (S.m === 'arrive' && S.x > -80 && S.x < 399), bend: S.dig * 0.95, t: 0, face: true, smile: true, young: true, col: YOUNG_COL, stoop: 0.03 });
    if (S.m === 'plant' && S.dig > 0.2 && !S.put) inked(() => { const x = BULB_X[Math.min(S.n, 4)]; pg(c, [[x - 8, 634], [x - 7, 624], [x, 612], [x + 7, 624], [x + 8, 634]], '#b98245', { round: 5 }); });
    c.save(); c.globalCompositeOperation = 'lighter'; pg(c, [[880, -20], [1180, -20], [640, H + 20], [140, H + 20]], 'rgba(255,220,140,0.12)'); c.restore();
    c.restore(); c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255,205,120,0.28)'; c.fillRect(0, 0, W, H); c.restore(); softVignette(c, 0.2);
    const cold = 1 - near01(am, 0.8, 3.2); if (cold > 0) overDraw(c, g => DAY_DRAW.chair(g, t), cold); // the cold present, thinning away over it
  },
  clouds(c, t) { // from inside, beside her: the window, the sky, and him out there
    const S = sub('clouds'), lit = 1 - S.cover, ill = S.ill, T = state.t;
    c.save(); camApply(c, lerp(640, 560, near01(S.m === 'end' ? S.mt : 0, 0.3, 4)), 360, 1.04 + 0.2 * near01(S.m === 'end' ? S.mt : 0, 0.3, 4), W);
    c.fillStyle = lin(c, 0, 0, 0, H, null, '#e8c48e', '#c99a66'); c.fillRect(-20, -20, W + 40, H + 40); for (let x = 10; x < W; x += 54) ln(c, x, 0, x, 590, 8, 'rgba(255,240,205,0.16)'); rr(c, -20, 590, W + 40, 160, 0, '#9a6a40');
    rr(c, 540, 50, 700, 500, 4, '#fbf1dc'); c.save(); c.beginPath(); c.rect(562, 72, 656, 456); c.clip();
    c.fillStyle = lin(c, 0, 72, 0, 420, null, mixc('#8fc4e0', '#7f8797', S.cover * (0.5 + ill * 0.5)), mixc('#fff0cc', '#a9adb6', S.cover * (0.5 + ill * 0.5))); c.fillRect(562, 72, 656, 456);
    fe(c, 920, 180, 44, 44, '#fff3c0'); warmLight(c, 920, 180, 260, 0.6 * (0.25 + 0.75 * lit), '255,220,130');
    [[560, 120], [700, 90], [1130, 110]].forEach(([x, h]) => { rr(c, x, 400 - h, 100, h, 2, '#c99a78'); pg(c, [[x - 8, 402 - h], [x + 50, 360 - h], [x + 108, 402 - h]], '#a8624c'); });
    rr(c, 540, 392, 700, 150, 0, '#a3b368'); pg(c, [[600, 452], [1190, 452], [1230, 530], [560, 530]], '#8a5f3f', { round: 8 });
    for (let i = 0; i < 12; i++) tulip(c, 620 + i * 50, 486 + (i % 2) * 22, 44 + (i % 3) * 6, 0.62, Math.sin(T + i) * 0.1);
    person(c, { x: 880, y: 520, h: 150, f: -1, ph: 0, bend: 0.5 + 0.2 * Math.sin(T * 1.3), t: T, face: true, smile: ill < 0.5, young: true, col: YOUNG_COL });
    const off = (1 - S.cover) * 640; CLOUD_AT.forEach(([x, y, s, d], i) => cloud(c, x + d * off + Math.sin(T * 0.3 + i * 2) * 10, y + Math.sin(T * 0.4 + i) * 5, s * (1 + ill * 0.22), mixc('#a4a9b8', '#4d5366', 0.25 + ill * 0.75)));
    if (S.cover > 0.3) { c.fillStyle = `rgba(60,68,92,${0.22 * S.cover * (0.5 + ill)})`; c.fillRect(562, 72, 656, 456); }
    c.restore(); ln(c, 890, 72, 890, 528, 9, '#fbf1dc'); ln(c, 562, 300, 1218, 300, 7, '#fbf1dc'); rr(c, 526, 546, 728, 18, 3, '#f3e3c4');
    c.save(); c.globalCompositeOperation = 'lighter'; pg(c, [[562, 90], [562, 528], [60, H + 20], [-40, 330]], `rgba(255,216,140,${0.04 + 0.2 * lit})`); c.restore(); // the light that reaches her
    // she, in her armchair, turned to the window
    inked(() => { pg(c, [[70, 720], [52, 330], [86, 250], [190, 250], [214, 330], [220, 720]], '#9a5c68', { round: 34 }); });
    const pale = ill, col = { coat: mixc(WIFE_COL.coat, '#8d9a9c', pale * 0.6), legs: WIFE_COL.legs, skin: mixc(WIFE_COL.skin, '#e9e2dc', pale), hair: mixc(WIFE_COL.hair, '#94705a', pale), shirt: '#fffaf0' };
    const thin = 1 - 0.14 * ill; c.save(); c.translate(262, 930); c.scale(thin, 1); person(c, { x: 0, y: 0, h: 640, f: 1, ph: 0, skirt: true, noArm: true, face: true, smile: true, lady: true, ill, col, stoop: 0.03 + ill * 0.12 });
    inked(() => { fe(c, 66, -322, 64, 62, col.coat); band(c, [[16, -540], [-4, -430], [76, -352]], [62, 54, 38], shadeC(col.coat, 0.94)); fe(c, 92, -346, 25, 20, col.skin, 0.4); }); c.restore();
    inked(() => { rr(c, 90, 596, 330, 64, 24, '#8c505d'); rr(c, 96, 640, 300, 120, 10, '#7d4653'); });
    lonely(c, ill * tune.lonelyClouds * (0.72 + 0.28 * S.cover));
    if (S.m === 'push' && S.p < 0.15) invite(c, 920, 190, 210, '225,230,245');
    c.restore(); softVignette(c, 0.25 + 0.3 * ill);
  },
  sign(c, t) { // the whole street grey; the board they are taking down was the last warm thing in it
    const S = sub('sign'), GY = 560, T = state.t, n = S.n, near = near01(S.m === 'look' ? S.mt : 9, 1, tune.signLook), bx = 860, by = 236;
    c.save(); camApply(c, lerp(640, 700, near), lerp(360, 330, near), lerp(1, 1.16, near), W);
    c.fillStyle = lin(c, 0, 0, 0, GY, null, '#7d8798', '#aab0ba'); c.fillRect(-20, -20, W + 40, H + 40);
    [[-40, 300, 240], [240, 250, 200]].forEach(([x, w, y]) => { rr(c, x, y, w, GY - y, 2, '#5d626e'); rr(c, x - 6, y - 12, w + 12, 14, 2, '#474b56'); for (let q = 0; q < 2; q++) rr(c, x + 40 + q * 100, y + 50, 56, 76, 2, '#3d414c'); rr(c, x + 40, GY - 130, w - 90, 110, 2, '#4a4e59'); });
    rr(c, 520, 130, 700, GY - 130, 2, '#7a4b3c'); rr(c, 508, 116, 724, 18, 2, '#4d3028'); pg(c, [[508, 116], [1232, 116], [1226, 104], [514, 104]], '#e3e8ef');
    [[560, 320, 210], [980, 320, 210]].forEach(([x, y, w]) => { rr(c, x, y, w, 170, 3, '#2f3542'); for (let q = 1; q < 4; q++) ln(c, x + w * q / 4, y, x + w * q / 4, y + 170, 4, '#4d3028'); ln(c, x, y + 85, x + w, y + 85, 4, '#4d3028'); }); // no lamp behind the panes
    rr(c, 806, 330, 130, GY - 330, 2, '#1f1c20'); rr(c, 936, 330, 34, GY - 330, 2, '#3c2a24'); // the door stands open
    rr(c, bx - 206, by - 46, 412, 92, 3, '#8d6353'); // the paler brick under the board
    pg(c, [[-20, GY - 4], [W + 20, GY - 4], [W + 20, H + 20], [-20, H + 20]], '#b5bbc6'); for (let i = 0; i < 12; i++) fe(c, i * 120 + 20, GY + 26 + (i % 3) * 36, 90, 10, 'rgba(225,231,240,0.45)');
    lonely(c, tune.lonelySign);
    const ladder = (x, sgn, i) => { ln(c, x - 18, GY + 8, x - 6, 190, 6, '#4a4038'); ln(c, x + 24, GY + 8, x + 32, 190, 6, '#4a4038'); for (let y = 216; y < GY; y += 34) ln(c, x - 12, y, x + 28, y, 4, '#4a4038'); const hit = S.m === 'strike' && ((n - (S.out ? 1 : 0)) % 2 === i) ? Math.sin(clamp(S.mt / 0.5, 0, 1) * Math.PI) : 0.12 + 0.1 * Math.sin(T * 6 + i * 2);
      faceless(c, x + 6, 408, 196, sgn, i, T, { noArm: true }); inked(() => { const hx = x + sgn * lerp(38, 64, hit), hy = lerp(246, 272, hit); band(c, [[x + 6, 344], [x + sgn * 30, 318], [hx, hy]], [16, 14, 11], '#5c5f68'); fe(c, hx, hy, 7, 6, '#a39b96'); ln(c, hx, hy, hx + sgn * 14, hy - 30, 4, '#6b4a30'); rr(c, hx + sgn * 14 - 13, hy - 40, 26, 12, 2, '#3c4048'); }); };
    // the board: nail by nail it hangs by less
    const rot = [0, 0.012, 0.035, 0.34, 0.1][n], r0 = S.m === 'strike' && S.out ? lerp([0, 0, 0.012, 0.035, 0.34][n], rot, near01(S.mt, 0.26, 0.6)) : rot, sway = n === 3 ? Math.sin(T * 1.6) * 0.025 : 0;
    c.save(); if (n >= 3) { const k = S.drop; c.translate(bx + 196, by + 34 + k * 300); c.rotate(lerp(-r0 - sway, -0.06, k)); c.translate(-196, -34); } else { c.translate(bx, by); c.rotate(r0); }
    inked(() => { rr(c, -206, -46, 412, 92, 6, '#b9a67e'); rr(c, -192, -34, 384, 68, 4, '#a08c66'); }); [[-120, 12, 60], [30, -18, 90], [90, 20, 50]].forEach(([x, y, w]) => ln(c, x, y, x + w, y, 1.5, 'rgba(90,72,44,0.4)')); toyHorse(c, 0, 34, 0.56, 0, 0.35); drawTinSoldier(c, -112, 32, 0.42, {}); drawTinSoldier(c, 112, 32, 0.42, {});
    NAILS.forEach(([x, y], i) => { if (i < n) { fe(c, x, y, 5, 5, '#2a1d12'); ln(c, x + 2, y + 4, x + 9, y + 12, 1.6, '#4a3622'); } else { fe(c, x, y, 5.5, 5.5, '#6d7078'); fe(c, x - 1.5, y - 1.5, 2, 2, '#d5d9e0'); } });
    if (S.m === 'wait') invite(c, NAILS[n][0], NAILS[n][1], 74); c.restore();
    ladder(bx - 262, 1, 0); ladder(bx + 232, -1, 1);
    if ((S.m === 'strike' && S.out) || (S.m === 'frag' && S.mt < 0.5)) { const q = S.m === 'strike' ? S.mt - 0.26 : S.mt + 0.34, [nx, ny] = NAILS[n - 1]; c.save(); c.translate(bx + nx + q * 40 * Math.sign(nx), by + ny - q * 60 + q * q * 520); c.rotate(q * 9); ln(c, -8, 0, 8, 0, 3, '#565a63'); fe(c, -8, 0, 3, 5, '#565a63'); c.restore(); }
    person(c, { x: S.x, y: 690, h: 300, f: 1, ph: S.ph, moving: S.mv, col: johnCol(tune.johnGrey), face: true, moustache: true, stoop: lerp(tune.johnStoop, 0.02, near) }); // for once he looks up
    c.restore(); coolGrade(c, 0.3); snowfall(c, 50, 30, 0.6); softVignette(c, 0.35);
  },
  fragment(c, t) { // glimpses of D3.5
    const i = state.day.frag, view = [[640, 250, 1.9], [330, 512, 2.3], [900, 540, 2.3], [610, 560, 1.15]][i - 1] || [640, 360, 1]; const k = 0;
    c.save(); c.translate(W / 2, H / 2); const z = lerp(view[2] * 0.62, 1, k); c.scale(z, z); c.translate(-lerp(view[0], 640, k), -lerp(view[1], 360, k)); drawYoung(c, 1, true); c.restore();
  },
  young(c, t) { drawYoung(c, sub('young').whole, false); softVignette(c, 0.18); },
  cleared(c, t) {
    const S = sub('cleared'), stop = near01(S.stop || 0, 0.2, 1.5), g = S.gold, cm = ease(S.cam), tw = S.tw, T = state.t, mem = S.m !== 'walk' && S.m !== 'walk2';
    c.save(); camApply(c, lerp(lerp(S.x + 190, 960, stop), tune.memX, cm), lerp(lerp(420, 470, stop), 520, cm), lerp(lerp(1.3, 1.6, stop), tune.memZoom, cm), W);
    const py = lerp(572, tune.memPeacockY, ease(S.lift)), done = S.m === 'walk' || S.m === 'walk2' ? 3 : S.n;
    shopRoom(c, tw, { warm: g, props: crate => { // box one, the doll; box two, the peacock
      ragDoll(c, 295, lerp(552, tune.memDollY, ease(S.lift)), 0.5, S.m === 'walk' || (S.m === 'freeze' && S.lift < 0.5) ? 3 : S.n, S.pops); crate(230, 612, 130, 76);
      const bird = () => { drawPeacock(c, 520, py, 1, S.fan); for (let i = 0; i < done; i++) wheel(c, 520 + WHEEL_AT[i], py + 8, 9, i); }, up = py < 530;
      if (!up) bird(); // still in its box
      crate(450, 606, 140, 70);
      if (up) { inked(() => { rr(c, 476, py + 16, 88, 536 - py - 14, 3, '#9a7148'); rr(c, 470, py + 12, 100, 8, 2, '#b08456'); }); bird(); } // up on a block on the lid, to work on it
      if (S.m === 'make') for (let i = S.n; i < 3; i++) { c.save(); c.setLineDash([3, 3]); c.strokeStyle = 'rgba(255,240,200,0.85)'; c.lineWidth = 1.6; c.beginPath(); c.arc(520 + WHEEL_AT[i], py + 8, 9, 0, 7); c.stroke(); c.restore(); } // where each wheel goes
    } });
    if (g > 0) { // the windows full of the old afternoon
      c.save(); c.globalAlpha = g; [[330, 250], [640, 250]].forEach(([x, w]) => { c.fillStyle = 'rgba(255,238,196,0.85)'; c.fillRect(x, 120, w, 230); for (let q = 1; q < 4; q++) ln(c, x + w * q / 4, 122, x + w * q / 4, 348, 5, '#8a5a34'); for (let q = 1; q < 3; q++) ln(c, x, 120 + q * 77, x + w, 120 + q * 77, 5, '#8a5a34'); }); c.restore();
    }
    const yo = S.yo; // the two men, and who they were
    if (yo < 1) { c.save(); c.globalAlpha = 1 - yo; faceless(c, 180, 618, 226, 1, 0, tw, { bend: 0.45 + 0.08 * Math.sin(tw * 2) }); faceless(c, 640, 612, 222, -1, 1, tw, { bend: 0.4 + 0.06 * Math.sin(tw * 5) }); c.restore(); }
    if (yo > 0) {
      c.save(); c.globalAlpha = yo; const live = S.m === 'make';
      person(c, { x: 180, y: 618, h: 230, f: 1, ph: 0, bend: 0.32 + (live ? 0.04 * Math.sin(T * 5) : 0), t: T, skirt: true, lady: true, face: true, smile: true, young: true, col: WIFE_COL });
      person(c, { x: 640, y: 612, h: 236, f: -1, ph: 0, bend: 0.36, t: T, face: true, smile: true, young: true, col: YOUNG_COL });
      if (live) ln(c, 262 + Math.sin(T * 5) * 4, 506, 242 + Math.sin(T * 5) * 4, 494, 2, '#8a94a4'); // her needle
      c.restore();
    }
    if (S.m === 'make' || (S.m === 'done' && S.mt < 0.1)) for (let i = S.n; i < 3; i++) { // the loose wheels, and the one on its way
      const [lx, ly] = WHEEL_FROM[i], k = ease(S.w[i]), x = lerp(lx, 520 + WHEEL_AT[i], k), y = lerp(ly, py + 8, k) - Math.sin(k * Math.PI) * 26;
      wheel(c, x, y, 9, i); if (i === S.n && S.w[i] < 0.05 && !S.lock) { invite(c, lx, ly, 46); invite(c, 520 + WHEEL_AT[i], py + 8, 22); }
    }
    if (g > 0) {
      c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = `rgba(255,205,120,${0.4 * g})`; c.fillRect(-W, -H, W * 3, H * 3); c.globalCompositeOperation = 'lighter';
      [[330, 250], [640, 250]].forEach(([x, w]) => pg(c, [[x, 120], [x + w, 120], [x + w + 200, 700], [x + 120, 700]], `rgba(255,214,130,${0.1 * g})`)); c.restore();
      for (let i = 0; i < 18; i++) fe(c, 80 + (hash(i, 31) * 760 + T * 9 * (0.4 + hash(i, 32))) % 760, 330 + hash(i, 33) * 300 + Math.sin(T * 0.6 + i) * 8, 1.6, 1.6, `rgba(255,250,220,${0.7 * g})`);
    }
    if (S.m === 'drain') lonely(c, tune.lonelyCleared * g, { hole: [tune.memX, 520, Math.max(2, lerp(560, 0, ease(S.drain)))] }); // from the edges in
    inked(() => { pg(c, [[984, 474], [1040, 474], [1046, 480], [980, 480]], '#f6f1e6', { round: 1 }); }); drawTinSoldier(c, 1086, 479, 0.55, { faded: true, key: true }); warmLight(c, 1014, 474, 90, 0.16, '235,235,245');
    person(c, { x: S.x, y: 640, h: 262, f: S.face, ph: S.ph, moving: S.mv, col: johnCol(tune.johnGrey), face: true, moustache: true, stoop: tune.johnStoop }); // he stays as he is
    if (!S.mv && S.x < 92 && S.m === 'walk') invite(c, S.x, 560, 130, '235,240,250');
    c.restore(); coolGrade(c, 0.25 * (1 - g)); softVignette(c, 0.45 - 0.2 * g);
  },
  letter(c, t) {
    const S = sub('letter'); layer(c, c => drawLetter(c, S), S.blur); softVignette(c, 0.4 + S.blur * 0.04);
  },
  slump(c, t) {
    const S = sub('slump'), k = S.k, out = near01(t, tune.slumpTime - 2.6, tune.slumpTime - 0.3);
    layer(c, c => {
      c.save(); camApply(c, lerp(900, 860, k), lerp(460, 540, k), lerp(1.35, 1.75, near01(t, 0, 5)), W); shopRoom(c, t, { empty: true });
      // the soldier on the floor, and the letter he threw
      c.save(); c.translate(650, 676); c.rotate(-1.5); drawTinSoldier(c, 0, 12, 0.55, { faded: true, key: true }); c.restore(); inked(() => pg(c, [[1136, 668], [1150, 652], [1168, 656], [1176, 670], [1164, 682], [1144, 680]], '#ece7dc', { round: 3 }));
      if (k > 0.5) blob(c, 850, 678, 150 * k, 16, 0.4 * k); c.save(); c.translate(lerp(850, 972, k), lerp(652, 664, k)); c.rotate(lerp(Math.sin(t * 5) * 0.03, -1.55, k)); person(c, { x: 0, y: 0, h: 262, f: 1, ph: 0, bend: lerp(0.28, 0.08, k), col: johnCol(tune.johnGrey), face: true, moustache: true, stoop: lerp(0.3, 0.12, k), t: 0 }); c.restore();
      c.restore();
    }, lerp(tune.faintBlur * 0.45, 0.4, near01(t, 0, 1.4)) + out * tune.faintBlur);
    coolGrade(c, 0.25); softVignette(c, 0.55); if (out > 0) { c.fillStyle = `rgba(8,9,13,${out})`; c.fillRect(0, 0, W, H); }
  },
});
// Two halves of one sunlit room. whole: the line between them fades.
function drawYoung(c, whole, glimpse) {
  const S = sub('young'), T = state.t, TY = 452, n = glimpse ? 6 : S.n, live = !glimpse && S.m === 'make', sd = Math.ceil(n / 2), gr = Math.floor(n / 2), meet = glimpse ? 0.6 : S.m === 'done' ? near01(S.mt, 0.6, 2) : 0, A = glimpse ? T * 1.2 : S.ang;
  c.fillStyle = lin(c, 0, 0, 0, TY, null, '#f2c98a', '#e6b274'); c.fillRect(-40, -40, W + 80, H + 80); for (let x = 0; x < W; x += 80) ln(c, x, 0, x, TY, 1.5, 'rgba(150,90,40,0.22)');
  [[60, 240], [700, 240], [340, 200], [980, 200]].forEach(([x, w]) => { rr(c, x - 8, 66, w + 16, 236, 3, '#a9703c'); rr(c, x, 74, w, 220, 2, '#fff6d8'); for (let q = 1; q < 4; q++) ln(c, x + w * q / 4, 74, x + w * q / 4, 294, 4, '#a9703c'); for (let q = 1; q < 3; q++) ln(c, x, 74 + q * 73, x + w, 74 + q * 73, 4, '#a9703c'); warmLight(c, x + w / 2, 180, 220, 0.16, '255,225,150'); });
  [[610, 0.2], [90, 1.6], [1210, 2.6]].forEach(([x, q], i) => person(c, { x, y: 560, h: 270, f: i === 1 ? 1 : -1, ph: 0, bend: 0.14 + 0.06 * Math.sin(T * 2 + q), t: T, face: false, hat: i ? 'cap' : '', col: { coat: ['#b5834f', '#a86b4a', '#8c8a52'][i], legs: '#6d5138', skin: '#eec09c', hair: '#6b4628', hat: '#8a5a34' } })); // the others at work behind them
  const bob = Math.sin(T * 2.2) * 2;
  person(c, { x: 212 + meet * 12, y: 760 + bob, h: 480, lady: true, f: 1, ph: 0, skirt: true, noArm: true, face: true, smile: true, col: WIFE_COL, stoop: 0.12 - meet * 0.12 });
  person(c, { x: 1082 - meet * 12, y: 768 - bob, h: 492, f: -1, ph: 0, noArm: true, face: true, smile: true, young: true, col: YOUNG_COL, stoop: 0.14 - meet * 0.14 });
  rr(c, -40, TY, W + 80, 320, 0, '#c98f52'); rr(c, -40, TY, W + 80, 14, 2, '#dba867'); for (let i = 0; i < 5; i++) ln(c, -40, TY + 50 + i * 50, W + 40, TY + 50 + i * 50, 1.5, 'rgba(130,78,34,0.25)');
  // her side: cloth, thread, the rag doll's face
  rr(c, 60, 560, 120, 70, 3, '#7fa9c4'); rr(c, 90, 586, 110, 60, 3, '#e9b9a6'); [[86, 520, '#d2604e'], [116, 528, '#5f8a7a'], [60, 530, '#f7c024']].forEach(([x, y, q]) => { rr(c, x - 9, y - 14, 18, 26, 3, '#b88a5a'); rr(c, x - 11, y - 9, 22, 16, 3, q); });
  ragDoll(c, 340, 522, 1.05, sd, glimpse ? [-9, -9, -9, -9, -9, -9] : S.pops);
  inked(() => { const sw = live && n % 2 === 0 ? Math.sin(T * 5) * 5 : 0, nx = 402 + sw, ny = 506; band(c, [[222, 392], [232, 490], [296, 566]], [46, 42, 28], shadeC(WIFE_COL.coat, 0.94)); fe(c, 300, 568, 17, 14, WIFE_COL.skin); band(c, [[236, 388], [300, 462], [nx, ny]], [44, 38, 26], WIFE_COL.coat); fe(c, nx + 4, ny + 2, 17, 14, WIFE_COL.skin); ln(c, nx - 4, ny - 4, nx - 30, ny - 14, 2.4, '#8a94a4'); });
  // his side: the works of the peacock, and the peacock itself
  const fan = glimpse ? 0.8 : S.m === 'done' ? near01(S.mt, 0.3, 1.8) : 0.05 + gr * 0.08; drawPeacock(c, 880, 506, 1.35, fan);
  inked(() => { rr(c, 780, 504, 200, 132, 6, '#8d5430'); rr(c, 794, 518, 172, 104, 4, '#e9cf9c'); }); const G = [[838, 568, 34, 10, 1, '#d6a23c'], [893, 582, 25, 8, -1.36, '#c47a3a'], [933, 553, 22, 7, 1.55, '#dcb45a']];
  G.forEach(([x, y, r, q, v, col], i) => { if (i < gr) gear(c, x, y, r * (1 + 0.25 * Math.max(0, 1 - (glimpse ? 9 : T - S.pops[i * 2 + 1]) * 3.4)), q, A * v, col); else { fe(c, x, y, 5, 5, '#8d5430'); gear(c, 820 + i * 62, 668 - (i % 2) * 8, r * 0.9, q, i, col); } });
  inked(() => { const sw = live && n % 2 ? Math.sin(T * 5) * 5 : 0; band(c, [[1062, 396], [1052, 500], [980, 548 + sw]], [46, 40, 28], YOUNG_COL.coat); fe(c, 974, 548 + sw, 18, 15, YOUNG_COL.skin); band(c, [[1088, 400], [1098, 530], [1012, 604]], [46, 42, 28], shadeC(YOUNG_COL.coat, 0.94)); fe(c, 1004, 606, 18, 15, YOUNG_COL.skin); });
  c.save(); c.globalCompositeOperation = 'lighter'; [[60, 300], [700, 300]].forEach(([x, w]) => pg(c, [[x, 60], [x + w, 60], [x + w + 250, H], [x + 160, H]], 'rgba(255,214,130,0.1)')); c.restore();
  for (let i = 0; i < 22; i++) fe(c, (hash(i, 31) * W + T * 9 * (0.4 + hash(i, 32))) % W, 80 + hash(i, 33) * 420 + Math.sin(T * 0.6 + i) * 10, 1.8, 1.8, 'rgba(255,250,220,0.7)');
  if (live) { const left = n % 2 === 0; c.fillStyle = 'rgba(70,40,20,0.2)'; c.fillRect(left ? 640 : -40, -40, 680, H + 80); if (left) invite(c, [325, 355, 340][n / 2], [516, 516, 534][n / 2], 100); else { const g = G[(n - 1) / 2]; invite(c, g[0], g[1], 90); } }
  if (whole < 1) { c.save(); c.globalAlpha = 1 - whole; c.fillStyle = PAGE; c.fillRect(631, -40, 18, H + 80); c.fillStyle = BORDER; c.fillRect(627, -40, 5, H + 80); c.fillRect(648, -40, 5, H + 80); c.restore(); }
}
function letterLines(c) { // the novel's words, wrapped once
  if (LETTER_LINES) return LETTER_LINES; const out = []; c.font = `italic 25px ${FONT}`; let y = 0;
  LETTER.forEach(p => { let l = ''; p.split(' ').forEach(w => { if (c.measureText(l + w).width > 690) { out.push([l, y]); y += 36; l = ''; } l += w + ' '; }); out.push([l, y]); y += 64; }); return (LETTER_LINES = out);
}
function drawLetter(c, S) {
  const T = state.t, cx = 640, PW = 780, TH = 190, open = !['lie', 'take'].includes(S.m), tr = S.m === 'read' ? S.read * 2.4 : S.m === 'slam' || S.m === 'crush' ? 3 : 0, sx = Math.sin(T * 43) * tr, sy = Math.cos(T * 37) * tr, J = (S.jolt || 0) * 14;
  c.save(); c.translate(Math.sin(T * 70) * J, Math.cos(T * 61) * J);
  c.fillStyle = lin(c, 0, 0, 0, H, null, '#8a6340', '#6a4a30'); c.fillRect(-60, -60, W + 120, H + 120); for (let i = -7; i <= 7; i++) ln(c, 640 + i * 110, -20, 640 + i * 150, H + 30, 1.6, 'rgba(40,22,10,0.4)');
  for (let i = 0; i < 16; i++) { const x = hash(i, 81) * W, y = hash(i, 82) * H; ln(c, x, y, x + 30 + hash(i, 83) * 50, y + 6 - hash(i, 84) * 12, 1.5, 'rgba(40,22,10,0.35)'); } // a lifetime of knife marks
  lonely(c, tune.lonelyLetter);
  const sold = (k, jig) => { c.save(); c.translate(1150 + k * k * 130, 330 + k * k * 520); c.rotate(jig + k * 2.1); drawTinSoldier(c, 0, 0, 1.35, { faded: true, key: true }); c.restore(); };
  const tot = S.m === 'cough' ? Math.sin(S.mt * 6) * 0.05 * Math.min(5, S.mt) : Math.sin(T * 40) * (S.jolt || 0) * 0.12;
  fe(c, 1150, 332, 44, 10, `rgba(20,12,8,${0.3 * (1 - S.fall)})`); sold(S.fall, tot);
  if (S.m === 'lie') { inked(() => { rr(c, 450, 250, 380, 230, 3, '#f4eee0'); pg(c, [[450, 250], [830, 250], [640, 384]], '#e8dfca', { round: 3 }); fe(c, 640, 376, 17, 17, '#8f3a30'); }); if (S.mt > 0.8) invite(c, 640, 370, 190, '240,240,250'); }
  else if (S.m === 'throw' || S.m === 'cough') { const k = S.fly; if (k < 1) paperBall(c, lerp(640, 1420, k), 380 - Math.sin(k * Math.PI) * 190 + k * 330, 70, 1, k * 7); }
  else if (S.crush > 0) paperBall(c, cx + sx, 365 + sy, 70, S.crush, 0);
  else {
    const rise = open ? 0 : (1 - S.take) * 420, up = S.m === 'slam' ? S.slam * 26 : 0; c.save(); c.translate(cx + sx, 360 + rise + sy - up);
    const part = (y, h, f) => { if (Math.abs(f) < 0.02) return; inked(() => rr(c, -PW / 2, Math.min(y, y + h * f), PW, Math.abs(h * f), 2, f > 0 ? '#fbf7ec' : '#e4dcc8')); };
    const words = (y0, y1, piv, f) => { if (f <= 0.04) return; c.save(); c.translate(0, piv); c.scale(1, f); c.translate(0, -piv); c.beginPath(); c.rect(-PW / 2, y0, PW, y1 - y0); c.clip(); c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = `italic 25px ${FONT}`; c.fillStyle = '#2c2a33'; letterLines(c).forEach(([s, y]) => c.fillText(s, -PW / 2 + 46, -226 + y)); c.restore(); };
    const f1 = Math.min(1, S.top), f2 = Math.min(1, S.bot); c.fillStyle = 'rgba(20,12,8,0.25)'; c.fillRect(-PW / 2 + 8, -TH / 2 + 10 - Math.max(0, f1) * TH, PW, TH * (1 + Math.max(0, f1) + Math.max(0, f2)));
    part(-TH / 2, TH, 1); words(-TH / 2, TH / 2, 0, 1);
    part(TH / 2, TH, f2); words(TH / 2, TH * 1.5, TH / 2, f2); part(-TH / 2, -TH, f1); words(-TH * 1.5, -TH / 2, -TH / 2, f1);
    ln(c, -PW / 2, -TH / 2, PW / 2, -TH / 2, 1.4, 'rgba(120,110,90,0.35)'); ln(c, -PW / 2, TH / 2, PW / 2, TH / 2, 1.4, 'rgba(120,110,90,0.35)');
    if (S.m === 'top' && S.top < -0.9) invite(c, 0, -30, 200, '200,170,110'); if (S.m === 'bot' && S.bot < -0.9) invite(c, 0, 40, 200, '200,170,110'); c.restore();
  }
  // his hands
  const H1 = greyOf('#d3ab96', 0.45), SL = '#4f4d50', C1 = '#8b8a8a';
  if (S.m === 'cough') { const b = near01(S.mt, 0.3, 1.1), gone = near01(S.mt, 5, 6.3), gx = 470 + gone * 40, gy = 560 + (1 - b) * 260 + gone * 240; // one hand back from his mouth, the other on the edge of the bench
    [[700, 420, 34], [770, 470, 20], [640, 486, 14], [820, 400, 11], [730, 520, 9], [590, 430, 8]].forEach(([x, y, r], i) => { const q = near01(S.blood, i * 0.1, 0.5 + i * 0.1); fe(c, x, y, r * q, r * 0.78 * q, '#8f231c'); fe(c, x + 3, y + 2, r * 0.6 * q, r * 0.45 * q, '#6f1712'); });
    hand(c, gx, gy, 1.7, -0.75, H1, SL, { cuff: C1, curl: 0.1 }); [[6, -8, 17], [34, 6, 11], [-12, 12, 9], [52, -22, 8]].forEach(([x, y, r]) => fe(c, gx + x, gy + y, r * S.blood, r * 0.8 * S.blood, '#9b2a22')); hand(c, 960 + gone * 60, 640 + gone * 220, 1.6, -2, H1, SL, { cuff: C1, curl: 0.5, flip: true });
  } else if (S.m === 'throw') { const k = near01(S.mt, 0, 0.35); hand(c, 820 + k * 150, 470 - k * 40 + near01(S.mt, 0.5, 1.2) * 300, 1.6, -0.6, H1, SL, { cuff: C1, curl: 0.2 }); }
  else if (S.m !== 'lie') { const q = open ? 1 : S.take, cr = S.crush, sl = S.m === 'slam' ? S.slam * 120 : 0, in1 = cr * 250, lift = (1 - q) * 360; const a = S.m === 'slam' || cr > 0 ? 0.8 : 0.35;
    hand(c, 226 + in1 + sx, 566 - cr * 90 + lift - sl - cr * 70 + sy, 1.55, -0.35, H1, SL, { cuff: C1, curl: a }); hand(c, 1054 - in1 + sx, 566 - cr * 90 + lift - sl - cr * 70 - sy, 1.55, Math.PI + 0.35, H1, SL, { cuff: C1, curl: a, flip: true }); }
  if (S.m === 'read' && S.read >= 1) { invite(c, 226, 566, 130, '220,225,240'); invite(c, 1054, 566, 130, '220,225,240'); } if (S.m === 'crush' && S.crush < 0.05) invite(c, 640, 365, 260, '190,150,120');
  c.restore();
}
function paperBall(c, x, y, r, k, rot) { // k: 0 the open sheet, 1 a tight ball
  c.save(); c.translate(x, y); c.rotate(rot); const n = 22, e = Math.pow(k, 0.7), P = [];
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + 0.07, cs = Math.cos(a), sn = Math.sin(a), q = 1 / Math.max(Math.abs(cs) / 390, Math.abs(sn) / 285), b = r * (0.86 + 0.28 * hash(i, 51)), j = 1 - 0.3 * Math.sin(e * Math.PI) * hash(i, 52); P.push([cs * lerp(q, b, e) * j, sn * lerp(q, b, e) * j]); }
  fe(c, 8, 14, lerp(380, r, e), lerp(280, r, e), 'rgba(20,12,8,0.18)'); inked(() => pg(c, P, '#f3eddf', { round: 4 })); c.save(); tracePath(c, P, true, false); c.clip();
  if (e < 0.6) { c.globalAlpha = 1 - e / 0.6; c.scale(1 - e * 0.5, 1 - e * 0.5); c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = `italic 25px ${FONT}`; c.fillStyle = '#2c2a33'; letterLines(c).forEach(([s, yy]) => c.fillText(s, -344, -226 + yy)); c.globalAlpha = 1; c.scale(1 / (1 - e * 0.5), 1 / (1 - e * 0.5)); }
  for (let i = 0; i < 12; i++) { const a = P[(i * 5) % n], b = P[(i * 7 + 4) % n], m = [(a[0] + b[0]) * 0.3 * hash(i, 53), (a[1] + b[1]) * 0.4 * hash(i, 54)]; c.globalAlpha = Math.min(1, k * 3); pg(c, [a, m, b], i % 2 ? 'rgba(120,105,85,0.16)' : 'rgba(255,255,250,0.35)', { round: 0 }); ln(c, a[0], a[1], m[0], m[1], 1.3, 'rgba(110,95,75,0.5)'); }
  c.restore(); c.restore();
}
