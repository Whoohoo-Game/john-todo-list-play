// PROTOTYPE - NOT FOR PRODUCTION
// Question: If the player carves and every figure comes out identical, and the only gesture offered is brushing Paul's hand away, do they feel John's emptiness and coldness rather than a limited game?
// Date: 2026-12-16
// Day 3 (design/levels/chapter-01-flow.md, D3.1 to D3.6), in the same tables as day1.js: the same
// morning, quicker (day.js with day.n = 3) → his chair in the garden, and this time she is there → the first bulbs →
// the clouds → the sign comes down, nail by nail → the cleared workshop, where two men packing are for a while the two of them →
// the letter → John slumps by his bench. The hospital (D3.7) is in hospital.js.
'use strict';

const YOUNG_COL = { coat: '#885631', legs: '#5f4a3c', skin: '#f1bc94', hair: '#604331', shirt: '#fbf6ea' };
const WIFE_COL = { coat: '#5e8a90', legs: '#4f777e', skin: '#f5c5a1', hair: '#ae5f3a', shirt: '#fffaf0' };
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
  bulbs: () => ({ m: 'arrive', n: 0, bend: 0, hole: 0, fill: 0, bulb: 0, x: 250, from: 460, push: 0, ph: 0 }),
  clouds: () => ({ m: 'gather', cover: 0, p: 0, round: 0, ill: 0, nt: 0.4, i: 0 }),
  sign: () => ({ m: 'look', n: 0, x: 210, ph: 0, drop: 0 }),
  young: () => ({ m: 'come', n: 0, run: 0, ang: 0, whole: 0, pops: [-9, -9, -9, -9, -9, -9] }),
  cleared: () => ({ m: 'walk', sn: 0, wd: 0, x: 90, ph: 0, beat: 0, hit: 0, tw: 0, cam: 0, gold: 0, yo: 0, lift: 0, n: 0, w: [0, 0, 0], pops: [-9, -9, -9, -9, -9, -9], fan: 0.1, face: 1, drain: 0 }),
  letter: () => ({ m: 'lie', top: -1, bot: -1, take: 0, read: 0, slam: 0, crush: 0, fly: 0, fall: 0, blood: 0, blur: 0 }),
  slump: () => ({ k: 0 }),
});
Object.assign(DAY1_FRAME, { bulbs: FRAME_BIG, clouds: FRAME_BIG, sign: FRAME_BIG, young: FRAME_BIG, cleared: FRAME_BIG, letter: FRAME_BIG, slump: FRAME_BIG });
Object.assign(DAY1_SOUND, { bulbs: quiet(0.06), clouds: () => ({ lvl: 0.06 + 0.3 * sub('clouds').ill, mur: 0, mus: 1 }), sign: quiet(0.45, 0.5), young: quiet(0.12, 0.9), cleared: quiet(0.5, 0.4), letter: quiet(0.3), slump: quiet(0.12) });

const BULB_X = [580, 712, 844], BULB_Y = 604, // his three bulbs, in the front row of the bed
  NAILS = [[-196, -34], [196, -34], [-196, 34], [196, 34]];
const CLOUD_AT = [[700, 190, 1.15, -1], [860, 150, 1.3, -1], [1000, 200, 1.35, 1], [1110, 150, 1.1, 1], [930, 250, 1, 1]];

Object.assign(DAY1, {
  // D3.2: the same window, years ago. The garden is in flower; he plants three more bulbs while she watches.
  bulbs(dt, D) {
    const S = sub('bulbs'); S.mt += dt; const d = dragged(dt), low = ['dig', 'drop', 'cover'].includes(S.m) || (S.m === 'go' && S.mt > (tune.rig ? tune.bulbWalk : 0.5));
    S.bend = tune.rig ? clamp(S.bend + (low ? dt : -dt) / 0.7, 0, 1) : S.bend + ((low ? 1 : 0) - S.bend) * Math.min(1, dt * 5);
    if (S.m === 'arrive') { // out of her empty chair: the sun, the garden already in flower, she comes to her chair, and he comes in young
      const w = near01(S.mt, tune.bulbsArrive - 3, tune.bulbsArrive - 0.2); S.x = lerp(250, 460, w); if (w > 0 && w < 1) { S.ph += dt * 9; if (state.t - (S.st || 0) > 0.5) { S.st = state.t; sfx('step'); } }
      if (S.mt > tune.bulbsArrive) mode(S, 'wait');
    }
    else if (S.m === 'wait') { if (act() && S.mt > 0.3) { S.from = S.x; S.hole = 0; S.fill = 0; S.bulb = 0; mode(S, 'go'); } }
    else if (S.m === 'go') { const go = tune.rig ? tune.bulbWalk : 0.55, walk = clamp(S.mt / go, 0, 1); S.x = lerp(S.from, BULB_X[S.n] - (JOHN_ART.who() ? 88 : 62), ease(walk)); S.ph += dt * 9 * (walk < 1 ? 1 : 0); if (S.mt > (tune.rig ? go + 0.7 : 0.9)) mode(S, 'dig'); }
    else if (S.m === 'dig') { S.hole = Math.min(1, S.hole + d / tune.digDrag); if (d > 4 && state.t - (S.scr || 0) > 0.3) { S.scr = state.t; sfx('pat'); } if (S.hole >= 1) mode(S, 'drop'); } // drag: the hole
    else if (S.m === 'drop') { if (!S.bulb && act() && S.mt > 0.25) { S.bulb = 0.001; sfx('pluck'); } if (S.bulb) { S.bulb = Math.min(1, S.bulb + dt / 0.4); if (S.bulb >= 1) mode(S, 'cover'); } } // tap: the bulb goes in
    else if (S.m === 'cover') { // drag: the soil over it. Nothing shows yet: a bulb takes a season
      if (S.mt > 0.2) S.fill = Math.min(1, S.fill + d / tune.digDrag); if (d > 4 && state.t - (S.scr || 0) > 0.3) { S.scr = state.t; sfx('pat'); }
      if (S.fill >= 1) { [0, 1, 2].forEach(i => { const [m, b] = WALTZ[(S.n * 3 + i) % WALTZ.length]; setTimeoutStep(0.02 + i * 0.34, () => music('boxNote', m, b * 0.4, tune.musicVol)); }); S.n++; S.planted = true; events.push({ type: 'bulb', n: S.n }); mode(S, S.n >= BULB_X.length ? 'glow' : 'wait'); }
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
    } else if (S.mt > tune.cloudEnd) { const G = D.garden; Object.assign(G, { mode: 'end', mt: 0, x: GARDEN.his, look: 1, grow: 1, can: true, wet: true, bow: 0, pour: 0, cam: { ...GARDEN.sat }, j: null }); startTrans('garden', 'fade'); } // her chair, as it is now
  },
  // D3.4: from across the street. He watches the four nails come out.
  sign(dt, D) {
    const S = sub('sign'); S.mt += dt;
    const tx = 210 + S.n * 48; if (S.x < tx - 0.5 && S.m !== 'strike') { S.x = Math.min(tx, S.x + dt * 34); S.ph += dt * 4; S.mv = true; } else S.mv = false;
    S.tap = (S.tap || 0) + dt; if (S.m === 'look' && S.tap > 0.8) { S.tap = 0; sfx('hammer'); }
    if (S.m === 'look') { if (S.mt > tune.signLook) mode(S, 'wait'); }
    else if (S.m === 'wait') { if (S.mt > tune.nailGap) { mode(S, 'strike'); sfx('hammer'); } } // the men do it; he only watches
    else if (S.m === 'strike') { if (S.mt > 0.26 && !S.out) { S.out = true; S.n++; sfx('nail'); events.push({ type: 'nail', n: S.n }); } if (S.mt > 0.6) { S.out = false; mode(S, 'frag'); } }
    else if (S.m === 'frag') { if (S.n >= 4) { S.drop = near01(S.mt, 0.2, 2); if (S.mt > 2 && !S.down) { S.down = true; sfx('thudSoft'); } if (S.mt > 2.5) startTrans('cleared', 'match'); } else mode(S, 'wait'); }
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
    S.cam += (['freeze', 'make', 'stitch', 'windup', 'done', 'drain'].includes(S.m) ? 1 - S.cam : -S.cam) * Math.min(1, dt * 1.6);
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
        sfx('ratchet'); music('warmNote', i * 2); events.push({ type: 'piece', n: S.n });
        if (S.n >= 3) mode(S, 'stitch');
      }
    } else if (S.m === 'stitch') { // her work, and the player's now: an eye, an eye, a smile
      if (S.sn < 3 && act() && S.mt > 0.35) { S.pops[S.sn * 2] = state.t; S.sn++; S.mt = 0; sfx('stitch'); music('warmNote', 5 + S.sn); events.push({ type: 'stitch', n: S.sn }); }
      if (S.sn >= 3 && S.mt > 0.8) mode(S, 'windup');
    } else if (S.m === 'windup') { // the key: the tail opens as it is wound
      const d = S.mt > 0.3 ? dragged(dt) : 0, was = Math.floor(S.wd * 14); S.wd = Math.min(1, S.wd + d / tune.peacockWind); if (Math.floor(S.wd * 14) !== was) sfx('ratchet'); S.fan = 0.1 + 0.8 * ease(S.wd);
      if (S.wd >= 1) { mode(S, 'done'); sfx('giggle'); }
    } else if (S.m === 'done') { if (S.mt > tune.memDone) mode(S, 'drain'); }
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
    const S = sub('slump'); S.k = near01(D.t, 0.7, 2.6); if (JOHN_ART.who()) RIG.fall(S, dt, Math.max(0, D.t - 0.5), 862, 654, 262, [934, 514]); if (S.k > 0.8 && !S.th) { S.th = true; sfx('thudSoft'); }
    if (D.t > tune.slumpTime) startTrans('ward', 'fade');
  },
});

// ---- Things --------------------------------------------------------------------------------------
function gear(c, x, y, r, n, ang, col) { c.save(); c.translate(x, y); c.rotate(ang); inked(() => { const p = []; for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * Math.PI * 2, q = i % 4 < 2 ? r : r * 0.82; p.push([Math.cos(a) * q, Math.sin(a) * q]); } pg(c, p, col, { round: 2 }); fe(c, 0, 0, r * 0.56, r * 0.56, shadeC(col, 0.82)); }); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; ln(c, 0, 0, Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6, r * 0.14, col); } fe(c, 0, 0, r * 0.18, r * 0.18, '#5a3c22'); c.restore(); }
const WHEEL_FROM = [[470, 652], [502, 660], [534, 652]], WHEEL_AT = [-26, -4, 18]; // the peacock's wheels: on the floor, and where they go
Object.assign(DAY_DRAW, {
  fragment(c, t) { // glimpses of D3.5
    const i = state.day.frag, view = [[640, 250, 1.9], [330, 512, 2.3], [900, 540, 2.3], [610, 560, 1.15]][i - 1] || [640, 360, 1]; const k = 0;
    c.save(); c.translate(W / 2, H / 2); const z = lerp(view[2] * 0.62, 1, k); c.scale(z, z); c.translate(-lerp(view[0], 640, k), -lerp(view[1], 360, k)); drawYoung(c, 1, true); c.restore();
  },
  young(c, t) { drawYoung(c, sub('young').whole, false); softVignette(c, 0.18); },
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
