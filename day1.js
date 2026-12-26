// PROTOTYPE - NOT FOR PRODUCTION
// Question: If the player carves and every figure comes out identical, and the only gesture offered is brushing Paul's hand away, do they feel John's emptiness and coldness rather than a limited game?
// Date: 2026-12-16
// Day 1 (design/levels/chapter-01-flow.md, D1.1 to D1.10), in the same framed scenes as day.js:
// his face at the bench → carving and Paul (index.html) → the cigarette → walking, head down →
// his mother leaves → waiting at the window → the tavern → the house by lamplight →
// the diary → the wooden horse and Mary → sleep, then Day 2's dawn.
'use strict';

// ---- Who and what -------------------------------------------------------------------------
const MOTHER_COL = { cool: true, coat: '#4f5870', legs: '#3a3440', skin: '#b8a8a4', hair: '#3a3440', hat: '#5d6780', shirt: '#7f8ca6' };
const BOY_COL = { cool: true, coat: '#7487a0', legs: '#54607a', skin: '#efc0a4', hair: '#8a5c3c' };
const BOY_WARM = { coat: '#6d93b8', legs: '#5a6b86', skin: '#f7cba6', hair: '#94623c' };
const MARY_COL = { coat: '#f0bd3e', legs: '#94684a', skin: '#f9d2b0', hair: '#c0703a' };
const HAND = '#d6cfc8', CUFF = '#86a5b6';
const SLEEVE = '#3a4a57'; // John's coat, as in PAINT.J

function inked(fn) { fn(); } // the painted look has no outlines
const act = () => ptr.tapped || pressed('Space') || pressed('Enter');
const held = () => ptr.down || down.has('Space');
function dragged(dt) { // px dragged this step; a held Space counts as a steady drag
  let d = 0; for (const [a, b, x, y] of ptr.segs) d += Math.hypot(x - a, y - b);
  return Math.min(90, d) + (down.has('Space') ? tune.keyDrag * dt : 0);
}
function invite(c, x, y, r, col = '255,232,180') { // the one thing that can be touched glows softly
  const a = 0.3 + 0.22 * Math.sin(state.t * 3);
  c.save(); c.globalCompositeOperation = 'lighter';
  c.fillStyle = rad(c, x, y, r * 0.2, r, [[0, `rgba(${col},${a * 0.75})`], [1, `rgba(${col},0)`]]); c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
const SUB = {}; // each scene's own state, made the first time it is drawn or stepped
function sub(name) { const D = state.day; return D.sub[name] || (D.sub[name] = { m: '', mt: 0, ...SUB[name]() }); }
function mode(S, m) { S.m = m; S.mt = 0; events.push({ type: 'beat', name: m }); }
function cut(to) { const D = state.day; D.scene = to; D.t = 0; cutFlash(); events.push({ type: 'scene', name: to }); }
const near01 = (t, a, b) => ease(clamp((t - a) / (b - a), 0, 1));

function nightGrade(c, a) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(92,104,140,${a})`; c.fillRect(0, 0, W, H); c.restore(); }
function smokeAt(S, x, y, n) { for (let i = 0; i < n; i++) S.smoke.push({ x: x + rng() * 8, y: y - rng() * 6, vx: 10 + rng() * 20, vy: -18 - rng() * 22, r: 5 + rng() * 5, life: 1 }); }

const HOUSE = { big: { x: 71, y: 40, w: 1138, h: 640 }, living: { x: 218, y: 366, w: 533, h: 300 }, stairs: { x: 763, y: 366, w: 300, h: 300 }, hall: { x: 763, y: 54, w: 300, h: 300 }, bedroom: { x: 218, y: 54, w: 533, h: 300 } };
const STAIR = { n: 9, x0: 360, y0: 650, w: 66, h: 54 };
// Where things are in the two painted rooms (assets/scenes): his walking line and height, what he passes, the lamps, his seat on the bed
const LIVING = { y: 704, h: 400, from: 56, stop: 838, out: 1420, lamp: [998, 438], lampS: 1.15 };
const BEDROOM = { from: 1440, to: 330, near: 690, far: 612, drawer: [372, 398, 84, 24], knob: [414, 410], lamp: [386, 379], lampS: 0.8, horse: [440, 380], horseS: 0.4, seat: [548, 452, 600], sitH: 350, lap: [470, 440],
rails: [[455, 430, 12.6, 220], [462, 444.8, 190, 8.8], [462, 473.2, 190, 8.2], [515.4, 478, 7, 122], [573.6, 478, 7.4, 122], [632, 478, 7.4, 122]], knobs: [[460.6, 424.6, 10.4], [460.6, 443, 8.6], [460.6, 452, 8.6], [518.8, 477, 7.4], [577.4, 477, 7.4], [635.4, 477, 7.4]] };
const BEDSIDE = { fx: 440, fy: 420, z: 2.1 }, bedsideAt = (x, y) => [(x - BEDSIDE.fx) * BEDSIDE.z + W / 2, (y - BEDSIDE.fy) * BEDSIDE.z + H / 2]; // the close view of the cabinet, and where a point of the room falls in it
const FIX_AT = [640, 470], FIX_PEGS = [[575, 458], [717, 458]];
// What lies over the keepsakes in the drawer: kind, where it lies, where a tap moves it to, how near a tap must be.
const CLUTTER = [['cloth', 430, 520, 385, 396, 100], ['letters', 482, 590, 548, 398, 70], ['specs', 650, 522, 700, 394, 70], ['blanket', 862, 560, 905, 402, 100]];
const COVERS = { diary: [0, 1], box: [2], horse: [3] }, KEEPSAKE = { diary: [430, 530, 170], box: [650, 530, 150], horse: [862, 540, 170] };
// The finding: a tap moves one thing aside. True when the tap fell on the keepsake looked for, and it lies bare.
function clutterTap(S, need) {
  const todo = COVERS[need].filter(i => !S.clm[i]), key = pressed('Space') || pressed('Enter'); let hit = -1;
  if (ptr.tapped) { for (let i = CLUTTER.length - 1; i >= 0; i--) if (!S.clm[i] && dist(ptr.x, ptr.y, CLUTTER[i][1], CLUTTER[i][2]) < CLUTTER[i][5]) { hit = i; break; } }
  else if (key && todo.length) hit = todo[todo.length - 1];
  if (hit >= 0) { S.clm[hit] = true; S.mt = 0; sfx('swish'); events.push({ type: 'aside', i: hit }); return false; }
  const K = KEEPSAKE[need]; return !todo.length && (key || (ptr.tapped && dist(ptr.x, ptr.y, K[0], K[1]) < K[2]));
}
// Where a cough stands: cup 0..1 his hand at his mouth, ct seconds into it, after 0..1 while he looks into his palm (-1: not now); dry: no hand, no blood.
function coughPose() {
  const s = state, g = s.cough, u = g ? g.t / g.dur : 0;
  return { cup: g ? Math.min(clamp(u / 0.16, 0, 1), clamp((1 - u) / 0.14, 0, 1)) : 0, ct: g ? g.t : 0, dry: !!s.coughDry, fall: u > 0.5, hit: tune.rig ? RIG.coughHit() : null, after: !g && s.coughAfter != null && s.coughAfter < 1 ? s.coughAfter : -1 };
}
// ---- Frames ---------------------------------------------------------------------------------
const FRAME_SQ = { x: 370, y: 90, w: 540, h: 540 }, FRAME_ROOM = { x: 220, y: 54, w: 840, h: 612 };
const DAY1_FRAME = {
  opening: { x: 0, y: 0, w: 1280, h: 720 }, workshop: FRAME_BIG, johnside: FRAME_SQ, paulside: FRAME_SQ, atbench: FRAME_SQ, bench: FRAME_BIG, leave: FRAME_BIG, walk: FRAME_MID,
  yard: FRAME_BIG, hands: FRAME_MID, window: FRAME_ROOM, tavern: FRAME_BIG, house: FRAME_BIG,
  room: { x: 0, y: 0, w: 1280, h: 720 }, nightbed: FRAME_BIG, drawer: FRAME_ROOM, horse: FRAME_ROOM, memwin: FRAME_ROOM, memory: FRAME_BIG, sleep: FRAME_BIG,
};
const quiet = (lvl, mur = 0) => () => ({ lvl, mur, mus: 1 });
const DAY1_SOUND = {
  opening: quiet(0.3, 0.2), workshop: quiet(1, 1.2), atbench: quiet(1, 1), bench: quiet(0.8, 0.6), leave: quiet(0.45, 0.25), walk: quiet(0.35), yard: quiet(0.25), hands: quiet(0.15), window: quiet(0.3),
  tavern: D => { const S = sub('tavern'); return { lvl: 0.5, mur: S.m === 'lift' ? 1.2 : S.m === 'after' ? 0.5 : 2 + S.drinks * 0.8, mus: 1 }; },
  house: quiet(0.4), room: quiet(0.3), nightbed: quiet(0.25), drawer: quiet(0.22), horse: quiet(0.2), memwin: quiet(0.15), memory: quiet(0.08), sleep: quiet(0.2),
};

// ---- What happens ---------------------------------------------------------------------------
Object.assign(SUB, {
  leave: () => ({ m: 'look', strike: 0, puffs: 0, pull: 0, ember: 0, cig: 1, grind: 0, smoke: [], sign: 0, gx: 0, knock: 0 }),
  walk: () => ({ m: 'grind', d: 0, ph: 0, beat: 0, lift: 0, strain: 0, way: 0, grind: 0, gx: 0, shift: 0, snowT: 0, snow: 0 }),
  yard: () => ({ m: 'come', way: 0, gone: 0, ph: 0, beat: 0, far: 0 }),
  hands: () => ({ slip: 0 }),
  window: () => ({ m: 'fogged', round: 0, fog: new Float32Array(FOG_W * FOG_H).fill(1), cleared: 0, sound: 0 }),
  tavern: () => ({ m: 'lift', mt: isDay2() ? tune.liftTime * 0.4 : 0, drinks: isDay2() ? tune.drinks : 0, sip: 0, fold: 0, dim: 0, laugh: 0 }),
  house: () => ({ beat: 0, way: 0, end: 0 }),
  room: () => ({ m: 'dark', strike: 0, x: LIVING.from, ph: 0, beat: 0, lit: 0, lamp: 0, seen: {}, n: 0, join: 0, climb: 0, up: 0, hall: 0, bedj: 0, bed: 0, sit: 0 }),
  drawer: () => ({ m: 'sit', open: 0, press: 0, lift: 0, hug: 0, wind: 0, cl: [0, 0, 0, 0], clm: [false, false, false, false], g: null, gk: 0, mended: false }),
  horse: () => ({ m: 'set', rock: 0, vr: 0, swings: 0, side: 0, rx: 700, ry: 630, grab: false, on: 0, pegs: [0, 0], hit: null, warm: 0 }),
  memory: () => ({ m: 'offer', rock: 0, vr: 0, swings: 0, side: 0, give: 0, warm: 0, n: 0 }),
});
function bop(S, dt, every, vol = 1) { S.beat += dt; if (S.beat >= every) { S.beat = 0; sfx('bop', vol); } }

const DAY1 = {
  // The title over black; the knife and the cough are heard before he is seen.
  opening(dt, D, once) {
    [0.6, 1.3, 2.1, 3.2].forEach((at, i) => { if (D.t > at) once('carve' + i, () => sfx('carve')); });
    if (D.t > 3.9) once('cough0', () => sfx('cough', false));
    if (D.t >= tune.openingTime) startTrans('workshop', 'fade');
  },
  // D1.1, wide: the whole workshop at work. He carves; his hand shakes; he coughs; only Paul looks.
  workshop(dt, D, once) {
    const T = tune.workshopTime;
    [0.5, 1.3, 2.1].forEach((at, i) => { if (D.t > at) once('wcarve' + i, () => sfx('carve')); });
    if (D.t > T * 0.45) once('wcough', () => startCough(false, true));
    if (D.t >= T) startTrans('atbench', 'fade');
  },
  // D1.1: his face over the bench, then his hands.
  atbench(dt, D, once) {
    D.deskT += dt;
    if (D.t > tune.faceTime * 0.5) once('cough1', () => startCough(false, true));
    if (D.t >= tune.faceTime) { D.deskT = 0; state.phase = 'carve'; state.pt = 0; state.figT = 0; state.knife = [...KNIFE_REST]; cut('bench'); }
  },
  bench() {}, // played by the carve and paul phases in index.html
  // D1.3: a match, a cigarette, the butt ground out. Next door the signs come down; he does not look.
  leave(dt, D, once) {
    const S = sub('leave'); S.mt += dt;
    if (isDay2()) { S.sign = 1; if (D.t > tune.lampOutAt && !S.out) { S.out = true; sfx('puff'); } } // the signs are gone; tonight the workshop's lamp goes out too
    S.sign = Math.min(1, S.sign + dt / tune.signTime); S.knock += dt; if (S.knock > 0.9 && S.sign < 0.95) { S.knock = 0; sfx('hammer'); }
    for (const p of S.smoke) { p.x += p.vx * dt; p.y += p.vy * dt; p.r += 13 * dt; p.life -= dt * 0.42; } S.smoke = S.smoke.filter(p => p.life > 0);
    if (S.m === 'look') { // out of the door, a few steps, then he stops
      const w = 0.3 + tune.leaveWalk; if (S.mt > 0.3 && S.mt < w && state.t - (S.step || 0) > 0.55) { S.step = state.t; sfx('step'); }
      if (S.mt > 0.15) once('leaveDoor', () => sfx('creak'));
      if (S.mt > w + tune.leaveLook * (isDay2() ? 0.6 : 1)) mode(S, 'match');
    }
    else if (S.m === 'match') {
      const d = dragged(dt); S.strike = clamp(S.strike + d / tune.strikeDrag, 0, 1);
      if (d > 6 && state.t - (S.scr || 0) > 0.22) { S.scr = state.t; sfx('scratch'); }
      if (S.strike >= 1) { mode(S, 'light'); sfx('match'); }
    } else if (S.m === 'light') { S.ember = near01(S.mt, 0.5, 1.2); if (S.mt > 1.6) mode(S, 'smoke'); }
    else if (S.m === 'smoke') {
      if (held() && S.pull < 1) { S.pull = Math.min(1, S.pull + dt / tune.puffTime); S.cig = Math.max(0.25, S.cig - dt * 0.2); }
      else if (S.pull > 0.25) { smokeAt(S, SMOKE_AT[0] + 14, SMOKE_AT[1], 12); S.pull = 0; S.puffs++; sfx('puff'); S.mt = 0; }
      else S.pull = Math.max(0, S.pull - dt);
      if (state.t % 0.5 < dt) smokeAt(S, SMOKE_AT[0] + 18, SMOKE_AT[1] - 4, 1);
      if (S.puffs >= (isDay2() ? tune.day2Puffs : tune.puffs) && S.mt > 1.2) mode(S, isDay2() ? 'done' : 'drop');
    } else if (S.m === 'drop') { // the butt falls from his fingers to his feet; the view goes down after it
      S.fall = near01(S.mt, 0.2, 0.9); if (S.fall >= 1 && !S.landed) { S.landed = true; sfx('pat', 0.4); }
      if (S.mt > tune.dropTime) startTrans('walk', 'rise');
    } else if (S.mt > 1.3) startTrans('tavern', 'fade');
  },
  // D1.4 and D1.5: grind the butt out, then hold to walk. The view will not lift from the cobbles.
  // Then his steps become a child's, his mother's come up beside them, and the cobbles turn to snow.
  walk(dt, D) {
    const S = sub('walk'); S.mt += dt;
    const step = (vol) => { S.ph += dt * Math.PI / tune.stepTime; S.d += dt * 150; bop(S, dt, tune.stepTime, vol); };
    if (S.m === 'grind') {
      const d = S.mt > 0.5 ? dragged(dt) : 0; S.grind = Math.min(1, S.grind + d / tune.grindDrag); S.gx += d * 0.02;
      if (d > 4 && state.t - (S.scr || 0) > 0.25) { S.scr = state.t; sfx('pat'); }
      if (S.grind >= 1 && !held()) mode(S, 'walk');
      return;
    }
    if (S.m === 'walk') {
      const w = held();
      if (w) { S.way += dt; step(0.7 + 0.3 * Math.min(1, S.way / tune.walkTime)); }
      const pull = ptr.down ? Math.abs(ptr.y - ptr.sy) : down.has('ArrowUp') ? 160 : 0;
      S.strain = pull > 20 ? Math.min(2.2, S.strain + dt) : Math.max(0, S.strain - dt * 2);
      const want = 150 * (1 - Math.exp(-pull / 160)) * clamp(1.5 - S.strain, 0, 1); // it gives a little, then sinks back
      S.lift += (want - S.lift) * Math.min(1, dt * 2.4);
      if (S.way >= tune.walkTime) mode(S, 'shift');
      return;
    }
    S.lift += (0 - S.lift) * Math.min(1, dt * 3);
    if (S.m === 'shift') { // no hand needed: the memory walks by itself
      S.shift = ease(clamp(S.mt / tune.shiftTime, 0, 1)); step(0.6);
      if (S.mt >= tune.shiftTime) mode(S, 'mother');
    } else if (S.m === 'mother') {
      if (held()) { S.snowT += dt; step(0.5); }
      S.snow = ease(clamp(S.snowT / tune.snowTime, 0, 1));
      if (S.snowT >= tune.snowTime + 0.6) startTrans('yard', 'fade');
    }
  },
  yard(dt, D) {
    const S = sub('yard'); S.mt += dt;
    if (S.m === 'come') { if (S.mt > 2.2) mode(S, 'bread'); }
    else if (S.m === 'bread') { if (S.mt > 4.2) { mode(S, 'wait'); cut('hands'); } }
    else if (S.m === 'go') {
      S.ph += dt * 5; S.way = Math.min(1, S.way + tune.motherSpeed * dt / 354); S.far = near01(S.mt, 1.5, 6); bop(S, dt, 0.62, Math.max(0.06, 1 - S.mt / 9));
      if (S.way >= 1) S.gone += dt / 2.4; // through the gate, and into the snow
      if (S.gone >= 1) mode(S, 'alone');
    } else if (S.m === 'alone') { S.far = 1; if (S.mt > tune.aloneTime) startTrans('window', 'fade'); }
  },
  // Holding on slows it. Nothing stops it.
  hands(dt, D) {
    const S = sub('hands');
    if (D.t > 1.2) S.slip = Math.min(1, S.slip + dt / (held() ? tune.holdSlip : tune.letSlip));
    if (S.slip >= 1) { S.mt += dt; if (S.mt > 0.9) { mode(sub('yard'), 'go'); cut('yard'); } }
  },
  // D1.6: wipe the pane, see the gate. Three times, three seasons.
  window(dt, D) {
    const S = sub('window'); S.mt += dt;
    if (S.m === 'fogged') {
      const wipe = (x, y) => { let hit = false;
        for (let j = 0; j < FOG_H; j++) for (let i = 0; i < FOG_W; i++) {
          const px = PANE.x + (i + 0.5) / FOG_W * PANE.w, py = PANE.y + (j + 0.5) / FOG_H * PANE.h, q = Math.hypot(px - x, py - y);
          if (q < tune.wipeRadius) { const k = i + j * FOG_W, v = Math.min(S.fog[k], clamp((q - tune.wipeRadius * 0.55) / (tune.wipeRadius * 0.45), 0, 1)); if (v < S.fog[k]) hit = true; S.fog[k] = v; }
        }
        if (hit && state.t - S.sound > 0.3) { S.sound = state.t; sfx('wipe'); } };
      const wz = tune.windowZoom, wx = x => 640 + (x - 640) / wz, wy = y => 330 + (y - 360) / wz; // the pointer, back through the close view
      for (const [a, b, x, y] of ptr.segs) for (let q = 0; q <= 1; q += 0.34) wipe(wx(lerp(a, x, q)), wy(lerp(b, y, q)));
      if (down.has('Space')) { const q = S.mt * 2.1; wipe(PANE.x + PANE.w * (0.5 + 0.45 * Math.sin(q)), PANE.y + PANE.h * ((S.mt * 0.22) % 1)); }
      let sum = 0; for (const v of S.fog) sum += v; S.cleared = 1 - sum / S.fog.length;
      if (S.cleared >= tune.wipeNeed) mode(S, 'see');
    } else if (S.m === 'see') {
      for (let i = 0; i < S.fog.length; i++) S.fog[i] = Math.max(0, S.fog[i] - dt * 1.3); // the rest melts away
      if (S.round === 1 && S.mt > 0.6) { if (!S.g1) { S.g1 = true; sfx('giggle'); } }
      if (S.mt > (S.round === 1 ? tune.seeTime * 1.7 : tune.seeTime)) { if (S.round >= 2) mode(S, 'bow'); else mode(S, 'refog'); }
    } else if (S.m === 'refog') {
      for (let i = 0; i < S.fog.length; i++) S.fog[i] = Math.min(1, S.fog[i] + dt / 1.3);
      if (S.mt > 1.4) { S.round++; mode(S, 'fogged'); S.cleared = 0; }
    } else if (S.mt > 2.4) startTrans('tavern', 'fade'); // the boy lowers his head; the old man lifts his
  },
  // D1.7: the view lifts by itself. Drink; cough; fold the blood away; drink again.
  tavern(dt, D) {
    const S = sub('tavern'), rig = tune.rig; S.mt += dt; S.laugh += dt;
    if (S.laugh > 2.6 - S.drinks * 0.45 && S.m !== 'after' && S.m !== 'cloth') { S.laugh = 0; sfx('laugh', 0.5 + S.drinks * 0.18); }
    if (S.m === 'lift') { if (S.mt > tune.liftTime) mode(S, 'glass'); }
    else if (S.m === 'glass') { if (act() && S.mt > 0.3) mode(S, 'sip'); }
    else if (S.m === 'sip') {
      const T = rig ? tune.drinkTime : tune.sipTime; if (!rig) S.sip = Math.sin(clamp(S.mt / T, 0, 1) * Math.PI); else if (S.mt > T * 0.93 && !S.set) { S.set = true; sfx('knock'); } // heard as the glass meets the table
      if (S.mt >= T) { S.sip = 0; S.set = false; S.drank = true; S.drinks++; if (!rig) sfx('knock'); if (S.drinks === tune.drinks) mode(S, 'reach'); else if (S.drinks > tune.drinks) mode(S, 'after'); else mode(S, 'glass'); }
    } else if (S.m === 'reach') { if (S.mt > 0.3 && !S.rs) { S.rs = true; sfx('swish'); } if (S.mt > tune.clothOutTime) mode(S, 'choke'); } // the handkerchief out of his pocket and up to his mouth: only then the cough
    else if (S.m === 'choke') { if (S.mt > 0.25 && !S.c) { S.c = true; startCough(true); } if (S.mt > 0.5 + tune.heavyCoughTime + (rig ? tune.afterCoughTime : 0)) { mode(S, 'cloth'); S.j = null; S.drank = false; } }
    else if (S.m === 'cloth') { if (S.mt > 1.4) { const d = dragged(dt); if (d > 4 && state.t - (S.scr || 0) > 0.3) { S.scr = state.t; sfx('pat'); } S.fold = Math.min(1, S.fold + d / tune.foldDrag); } if (S.fold >= 1) { S.f2 = (S.f2 || 0) + dt; if (S.f2 > 0.9) mode(S, 'glass'); } }
    else { S.dim = near01(S.mt, 0.4, 2.2); if (S.mt > 2.4) startTrans(isDay2() ? 'door' : 'house', 'fade'); }
    if (rig && S.m !== 'cloth') RIG.tavern(S, dt);
  },
  // D1.8: the house, then one lamp in the dark.
  house(dt, D) { // hold: he drags himself along the street to his gate
    const S = sub('house');
    if (S.way < 1) { if (held() && D.t > 0.6) { S.way = Math.min(1, S.way + dt / tune.houseWalk); bop(S, dt, 0.95, 0.45); } return; }
    S.end += dt; if (!S.gate) { S.gate = true; sfx('creak'); }
    if (S.end >= tune.houseTime) startTrans('room', 'fade');
  },
  // D1.8: a match, the living room by its light, the lamp; then the stairs, the landing and the bedroom, each frame joining the last.
  room(dt, D) {
    const S = sub('room'); S.mt += dt; const w = held(), v = tune.roomWalkSpeed * dt, step = () => { S.ph += dt * 3.4; bop(S, dt, 0.8, 0.45); };
    if (S.m === 'dark') {
      const d = dragged(dt); if (S.mt > 0.5) S.strike = clamp(S.strike + d / tune.strikeDrag, 0, 1);
      if (d > 6 && state.t - (S.scr || 0) > 0.22) { S.scr = state.t; sfx('scratch'); }
      if (S.strike >= 1) { mode(S, 'walk'); sfx('match'); }
    } else if (S.m === 'walk') {
      S.lit = Math.min(1, S.lit + dt / 1.2);
      if (w && S.mt > 0.6) { S.x = Math.min(LIVING.stop, S.x + v); step(); }
      ROOM_THINGS.forEach(([k, x]) => { if (!S.seen[k] && Math.abs(x - S.x - 60) < 110) { S.seen[k] = true; S.n++; events.push({ type: 'seen', name: k }); if (k === 'photo') sfx('chime', 293.7); } });
      if (S.x >= LIVING.stop) { mode(S, 'lampOn'); sfx('match'); events.push({ type: 'tableLamp' }); }
    } else if (S.m === 'lampOn') { S.lamp = near01(S.mt, 0.3, 1.3); if (S.mt > 2.1) mode(S, 'exit'); } // he lights the lamp on the sideboard and takes it with him
    else if (S.m === 'exit') { if (w) { S.x += v; step(); } if (S.x >= LIVING.out) mode(S, 'join1'); }
    else if (S.m === 'join1') { S.join = Math.min(1, S.mt / tune.joinTime); if (S.join >= 1) mode(S, 'climb'); }
    else if (S.m === 'climb') { if (w) { S.climb = Math.min(1, S.climb + dt / tune.stairTime); S.ph += dt * 2.6; bop(S, dt, 0.95, 0.5); } if (S.climb >= 1) mode(S, 'join2'); } // slowly: he feels for each step
    else if (S.m === 'join2') { S.up = Math.min(1, S.mt / tune.joinTime); if (S.up >= 1) mode(S, 'hall'); }
    else if (S.m === 'hall') { if (w) { S.hall = Math.min(1, S.hall + dt / tune.hallTime); step(); } if (S.hall >= 1) mode(S, 'join3'); }
    else if (S.m === 'join3') { S.bedj = Math.min(1, S.mt / tune.joinTime); if (S.bedj >= 1) mode(S, 'bedroom'); }
    else if (S.m === 'bedroom') { if (w) { S.bed = Math.min(1, S.bed + dt / tune.bedWalkTime); step(); } if (S.bed >= 1) { mode(S, 'sit'); sfx('creak'); } }
    else if (S.m === 'sit') { S.sit = 1; if (S.mt > 2.2) startTrans('drawer', 'fade'); }
  },
  nightbed(dt, D) { if (D.t > 0.5 && !D.done.sigh) { D.done.sigh = true; sfx('creak'); } if (D.t >= tune.nightbedTime) startTrans('sleep', 'match'); }, // to bed, after the drawer and the memory
  // D1.9 and D1.10: the diary that will not open, the horse that can be held.
  drawer(dt, D, once) {
    const S = sub('drawer'); S.mt += dt;
    S.cl.forEach((q, i) => { if (S.clm[i] && q < 1) S.cl[i] = Math.min(1, q + dt / 0.5); });
    if (S.m === 'sit') { if (S.mt > 1) once('drawerOpen', () => sfx('creak')); if (S.mt > tune.sitTime) mode(S, 'diary'); } // sitting on the bed, he pulls the drawer out
    else if (S.m === 'diary') { if (clutterTap(S, 'diary')) mode(S, 'lift'); }
    else if (S.m === 'lift') { S.lift = near01(S.mt, 0, 1); if (S.mt > 1.5) mode(S, 'open'); }
    else if (S.m === 'open') { if (act()) mode(S, 'try'); } // a tap: he tries
    else if (S.m === 'try') { // his hands lift the cover a little, shaking, and it falls shut again
      const T = tune.diaryTryTime, u = S.mt / T; S.press = near01(S.mt, 0, 0.5) * 0.6; S.open = 0.24 * Math.min(near01(u, 0.15, 0.45), 1 - near01(u, 0.74, 0.8));
      if (u > 0.78 && !S.th) { S.th = true; sfx('thudSoft'); }
      if (S.mt > T + 0.6) { S.th = false; mode(S, 'back'); sfx('pat'); }
    }
    else if (S.m === 'back') { S.press *= 0.9; S.lift = 1 - near01(S.mt, 0.1, 1.3); if (S.mt > 1.6) mode(S, isDay2() ? 'box' : 'horse'); }
    else if (S.m === 'box') { if (clutterTap(S, 'box')) { mode(S, 'takebox'); sfx('pluck'); } }
    else if (S.m === 'takebox') { S.lift = near01(S.mt, 0, 1.1); if (S.mt > 1.3) mode(S, S.mended ? 'wind' : 'wind0'); }
    else if (S.m === 'wind0') { // the key turns a little, catches, and springs back: the box is broken
      const d = dragged(dt), was = Math.floor(S.wind * 22); S.turning = d > 1; S.wind = Math.min(0.2, S.wind + d / tune.windDrag); if (Math.floor(S.wind * 22) !== was) sfx('ratchet');
      if (S.wind >= 0.2) { mode(S, 'jam'); S.turning = false; sfx('thudSoft'); events.push({ type: 'jam' }); }
    } else if (S.m === 'jam') { S.wind = 0.2 * (1 - near01(S.mt, 0.1, 0.5)); if (S.mt > 1.7) { S.g = gearsInit(); mode(S, 'gearsin'); } }
    else if (S.m === 'gearsin') { S.gk = near01(S.mt, 0, 0.7); if (S.mt > 0.7) mode(S, 'gears'); }
    else if (S.m === 'gears') { S.gk = 1; updateGears(S, dt); if (S.g.done > tune.gearsAfter) mode(S, 'gearsout'); } // the mending: two wheels back on their pins
    else if (S.m === 'gearsout') { S.gk = 1 - near01(S.mt, 0, 0.7); if (S.mt > 0.7) { S.mended = true; S.wind = 0; mode(S, 'wind'); } }
    else if (S.m === 'wind') { // the key clicks round; nothing else is asked
      const d = dragged(dt), was = Math.floor(S.wind * 22); S.turning = d > 1; S.wind = Math.min(1, S.wind + d / tune.windDrag); if (Math.floor(S.wind * 22) !== was) sfx('ratchet');
      if (S.wind >= 1) { mode(S, 'play'); sfx('creak'); S.wi = 0; S.wnt = 0.25; }
    } else if (S.m === 'play') { // the tune plays here first; the light comes up; the wedding carries the same tune on
      S.wnt -= dt; if (S.wnt <= 0) { const [m, b] = WALTZ[S.wi % WALTZ.length]; S.wi++; S.wnt += b * 0.4; music('boxNote', m, b * 0.4, tune.musicVol * 1.1); }
      if (S.mt > tune.boxLead + tune.boxBloom) startTrans('wedding', 'match');
    }
    else if (S.m === 'still') { S.lift = 1; if (D.t > tune.stillTime) startDay3(); }
    else if (S.m === 'horse') { if (clutterTap(S, 'horse')) { mode(S, 'take'); sfx('pluck'); } }
    else if (S.m === 'take') { S.lift = near01(S.mt, 0, 1.1); if (S.mt > 1.5) startTrans('horse', 'fade'); }
  },
  // D1.10: the horse on the cabinet top. It only shudders; he mends it; then it rocks, and the rocking opens the memory.
  horse(dt, D, once) {
    const S = sub('horse'); S.mt += dt; if (S.hit) S.hit.t += dt;
    if (S.m === 'set') { if (S.mt > 1.7) mode(S, 'tap1'); }
    else if (S.m === 'tap1') { if (act() && S.mt > 0.3) { mode(S, 'shake'); sfx('knock'); setTimeoutStep(0.16, () => sfx('knock')); setTimeoutStep(0.3, () => sfx('knock')); } }
    else if (S.m === 'shake') { if (S.mt > 1.5) mode(S, 'fixin'); }
    else if (S.m === 'fixin') { if (S.mt > 0.7) mode(S, 'fix'); }
    else if (S.m === 'fix') {
      if (!S.on) { // drag the rocker back under its legs
        if (ptr.tapped && dist(ptr.x, ptr.y, S.rx, S.ry - 20) < 140) { S.grab = true; S.gx = S.rx - ptr.x; S.gy = S.ry - ptr.y; }
        if (!ptr.down) S.grab = false;
        if (S.grab) { S.rx = ptr.x + S.gx; S.ry = ptr.y + S.gy; }
        if (down.has('Space')) { const q = Math.min(1, dt * 3); S.rx = lerp(S.rx, FIX_AT[0], q); S.ry = lerp(S.ry, FIX_AT[1], q); }
        if (dist(S.rx, S.ry, FIX_AT[0], FIX_AT[1]) < tune.fixSnap) { S.on = 1; S.grab = false; S.rx = FIX_AT[0]; S.ry = FIX_AT[1]; sfx('knock'); events.push({ type: 'rocker' }); }
      } else if (!(S.pegs[0] && S.pegs[1])) { // tap the two pegs home
        const next = S.pegs.indexOf(0);
        FIX_PEGS.forEach(([px, py], i) => { if (!S.pegs[i] && ((ptr.tapped && dist(ptr.x, ptr.y, px, py) < 64) || (pressed('Space') && i === next))) { S.pegs[i] = 1; S.hit = { i, t: 0 }; sfx('knock'); events.push({ type: 'peg', i }); } });
        if (S.pegs[0] && S.pegs[1]) S.mt = 0;
      } else if (S.mt > 1) mode(S, 'fixout');
    } else if (S.m === 'fixout') { if (S.mt > 0.7) mode(S, 'tap2'); }
    else if (S.m === 'tap2') { // a tap sets it rocking; each swing is a note of her waltz
      if (act() && S.mt > 0.2) S.vr += S.rock > 0 ? -5 : 5;
      S.vr += (-S.rock * 26 - S.vr * 0.55) * dt; S.rock = clamp(S.rock + S.vr * dt, -1, 1);
      const side = S.rock > 0.3 ? 1 : S.rock < -0.3 ? -1 : 0;
      if (side && side !== S.side) { S.side = side; S.swings++; music('marySwing', S.swings - 1); }
      S.warm += (clamp(S.swings / tune.horseSwings, 0, 1) - S.warm) * Math.min(1, dt * 1.5);
      if (S.swings >= tune.horseSwings) { S.end = (S.end || 0) + dt; if (S.end > 1.4) startTrans('memwin', 'match'); }
    }
  },
  // The orphanage window again; this time Mary comes, with the horse, and the sun comes in with her.
  memwin(dt, D, once) {
    if (D.t > 2.4) once('maryIn', () => sfx('giggle'));
    if (D.t > 3.6) once('warmIn', () => music('warm', 0, tune.musicVol * 0.7));
    if (D.t >= tune.memwinTime) startTrans('memory', 'fade');
  },
  memory(dt, D, once) {
    const S = sub('memory'); S.mt += dt; S.warm = Math.min(1, S.warm + dt * 0.3);
    if (S.m === 'come') { if (S.mt > 3.4) mode(S, 'offer'); }
    else if (S.m === 'offer') { if (act() && S.mt > 1.6) { mode(S, 'give'); sfx('giggle'); } }
    else if (S.m === 'give') { S.give = near01(S.mt, 0, 1.1); if (S.mt > 2.2) mode(S, 'play'); }
    else if (S.m === 'play' || S.m === 'glow') {
      const pull = ptr.down && S.m === 'play' ? clamp((ptr.x - HORSE_AT[0]) / 140, -1, 1) : 0;
      if (S.m === 'play' && pressed('Space')) S.vr += S.rock >= 0 ? -5 : 5;
      S.vr += ((pull ? (pull - S.rock) * 60 : -S.rock * 26) - S.vr * (pull ? 7 : 0.55)) * dt; S.rock = clamp(S.rock + S.vr * dt, -1, 1);
      const side = S.rock > 0.3 ? 1 : S.rock < -0.3 ? -1 : 0;
      if (side && side !== S.side) { S.side = side; if (S.m === 'play') { S.swings++; music('marySwing', S.swings - 1); if (S.swings % 4 === 2) sfx('giggle'); } }
      if (S.m === 'play' && S.swings >= tune.swings) { mode(S, 'glow'); sfx('giggle'); }
      if (S.m === 'glow' && S.mt > tune.glowTime) startTrans('nightbed', 'fade');
    }
  },
  sleep(dt, D, once) { if (D.t > tune.sleepTime * 0.6) once('lampOut', () => sfx('puff')); if (D.t >= tune.sleepTime) startTrans('dawn', 'fade'); },
};

// ---- Small panels laid over a frame ------------------------------------------------------------
const DAY1_INSERT = {
  leave(c, D, r) {
    const S = sub('leave');
    const show = (name, a) => { if (a <= 0) return; c.save(); c.globalAlpha = a; drawFramed(c, name, S.mt, { x: r.x + r.w - 462, y: r.y + r.h - 322 + (1 - a) * 18, w: 430, h: 290 }); c.restore(); };
    if (S.m === 'match') show('matchbox', near01(S.mt, 0, 0.4));
    else if (S.m === 'light') show('matchbox', 1 - near01(S.mt, 1.1, 1.5));
  },
  tavern(c, D, r) {
    const S = sub('tavern'); if (S.m !== 'cloth') return;
    const a = Math.min(near01(S.mt, 0, 0.5), 1 - near01(S.f2 || 0, 0.5, 0.9));
    c.save(); c.globalAlpha = a; drawFramed(c, 'cloth', S.mt, { x: 365, y: 130, w: 550, h: 460 }); c.restore();
  },
};

// ---- Drawing --------------------------------------------------------------------------------------
const SMOKE_AT = [676, 448], HORSE_AT = [671, 596], HORSE_S = 0.5; // a toy to hold in two hands, the size it has on his bedside cabinet
const FOG_W = 30, FOG_H = 18, PANE = { x: 350, y: 110, w: 580, h: 350 };
const ROOM_THINGS = [['photo', 370, 420], ['chair', 466, 440], ['hearth', 640, 420]]; // where he is when each comes into the light: the photograph once he has stepped past it
let FOGC = null;

Object.assign(DAY_DRAW, {
  opening(c, t) {
    c.fillStyle = PAGE; c.fillRect(0, 0, W, H);
    const a = clamp(Math.min((t - 0.5) / 1.4, (tune.openingTime - t) / 1), 0, 1), g = 0.1 + 0.05 * Math.sin(state.t * 9);
    c.fillStyle = rad(c, W / 2, H / 2, 10, 460, [[0, `rgba(255,180,100,${g * a})`], [1, 'rgba(255,180,100,0)']]); c.fillRect(0, 0, W, H);
    c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.fillStyle = '#f0e4cc'; c.font = `italic 66px ${FONT}`; c.fillText(TITLE, W / 2, H / 2 + (1 - a) * 8); c.restore();
  },
  bench(c) { drawCarve(c); },
});
