// PROTOTYPE - NOT FOR PRODUCTION
// Question: If the player carves and every figure comes out identical, and the only gesture offered is brushing Paul's hand away, do they feel John's emptiness and coldness rather than a limited game?
// Date: 2026-12-16
// Day 1 (design/levels/chapter-01-flow.md, D1.1 to D1.10), in the same framed scenes as day.js:
// his face at the bench → carving and Paul (index.html) → the cigarette → walking, head down →
// his mother leaves → waiting at the window → the tavern → the house by lamplight →
// the diary → the wooden horse and Mary → sleep, then Day 2's dawn.
'use strict';

// ---- Who and what -------------------------------------------------------------------------
const MOTHER_COL = { coat: '#3a3f4b', legs: '#23262e', skin: '#8f8a88', hair: '#23262e', hat: '#343844', shirt: '#4a4f5c' };
const BOY_COL = { coat: '#6d7686', legs: '#4a4f5a', skin: '#dcb7a3', hair: '#7a5a3f' };
const BOY_WARM = { coat: '#7288a4', legs: '#55606f', skin: '#efc7ac', hair: '#8a6340' };
const MARY_COL = { coat: '#e3b23c', legs: '#7a5a3a', skin: '#f3ceb2', hair: '#b5703a' };
const HAND = '#d3ab96', CUFF = '#8d8577', SLEEVE = '#5a4b3f';

function inked(fn) { const was = LOOK.ink; LOOK.ink = true; fn(); LOOK.ink = was; }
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

// A child, side view: a big head and a smock. sit: on the floor, legs out. reach: arm held out, 0..1.
function child(c, o) {
  const s = o.h / 100, k = o.col, sw = o.moving ? Math.sin(o.ph) : 0, down0 = o.sit ? 24 * s : 0;
  c.save(); c.translate(o.x, o.y); blob(c, 0, 0, 24 * s, 5 * s, 0.28); c.scale(o.f || 1, 1); c.rotate(o.lean || 0);
  inked(() => {
    if (o.sit) { band(c, [[-4 * s, -7 * s], [14 * s, -9 * s], [30 * s, -5 * s]], [13 * s, 11 * s, 8 * s], k.legs); pg(c, [[28 * s, -14 * s], [35 * s, -13 * s], [35 * s, 0], [27 * s, 0]], '#2c2522'); }
    else [-1, 1].forEach(i => { const a = sw * 7 * i * s; band(c, [[i * 3 * s, -28 * s], [i * 3 * s + a, -4 * s]], [9 * s, 7 * s], i < 0 ? shadeC(k.legs) : k.legs); pg(c, [[i * 3 * s + a - 4 * s, -6 * s], [i * 3 * s + a + 4 * s, -6 * s], [i * 3 * s + a + 9 * s, 0], [i * 3 * s + a - 4 * s, 0]], '#2c2522'); });
    c.save(); c.translate(0, down0);
    const r = o.reach || 0, hem = o.girl ? 20 : 14;
    const ax = lerp(8, 30, r) * s, ay = lerp(-32, -47, r) * s;
    band(c, [[0, -54 * s], [lerp(-7, 12, r) * s, -44 * s], [lerp(-8, 27, r) * s, ay - 2 * s]], [9 * s, 8 * s, 6 * s], shadeC(k.coat)); // far arm
    pg(c, [[-9 * s, -62 * s], [9 * s, -62 * s], [hem * s, -24 * s], [-hem * s, -24 * s]], k.coat);
    pg(c, [[-9 * s, -62 * s], [-3 * s, -62 * s], [-(hem - 8) * s, -24 * s], [-hem * s, -24 * s]], shadeC(k.coat, 0.88));
    if (o.girl) pg(c, [[-8 * s, -58 * s], [8 * s, -58 * s], [4 * s, -50 * s], [-4 * s, -50 * s]], '#f7efe0'); // a collar
    const hy = -78 * s, n = (o.nod || 0) * 5 * s;
    fe(c, 1 * s + n, hy + n, 17 * s, 17.5 * s, k.skin);
    if (o.red) { fe(c, 8 * s + n, hy + 6 * s + n, 4.5 * s, 3.4 * s, 'rgba(206,88,72,0.6)'); }
    fe(c, 17.5 * s + n, hy + 3 * s + n, 2.4 * s, 2 * s, k.skin);
    fe(c, 10 * s + n, hy + n, 1.7 * s, 2 * s, '#2a211c');
    if (o.smile) { c.strokeStyle = '#a0604c'; c.lineWidth = 1.5 * s; c.beginPath(); c.arc(10 * s + n, hy + 6 * s + n, 4 * s, 0.2, 2.4); c.stroke(); }
    else ln(c, 9 * s + n, hy + 9.5 * s + n, 13 * s + n, hy + 9.5 * s + n, 1.3 * s, '#9a6a58');
    pg(c, [[-16 * s + n, hy + 8 * s + n], [-18 * s + n, hy - 8 * s + n], [-8 * s + n, hy - 20 * s + n], [6 * s + n, hy - 20 * s + n], [16 * s + n, hy - 8 * s + n], [4 * s + n, hy - 9 * s + n], [-5 * s + n, hy - 4 * s + n], [-7 * s + n, hy + 8 * s + n]], k.hair);
    if (o.girl) { band(c, [[-13 * s + n, hy + n], [-20 * s + n, hy + 14 * s + n], [-17 * s + n, hy + 28 * s + n]], [9 * s, 8 * s, 4 * s], k.hair); pg(c, [[-22 * s + n, hy + 22 * s + n], [-13 * s + n, hy + 22 * s + n], [-15 * s + n, hy + 28 * s + n], [-21 * s + n, hy + 28 * s + n]], '#c8452f'); } // a plait and its ribbon
    band(c, [[1 * s, -54 * s], [lerp(6, 16, r) * s, lerp(-42, -50, r) * s], [ax, ay]], [10 * s, 9 * s, 7 * s], k.coat);
    fe(c, ax + 2 * s, ay, 4 * s, 4 * s, k.skin);
    if (o.hold) o.hold(ax + 6 * s, ay + 4 * s, s);
    c.restore();
  });
  c.restore();
}
// The wooden horse on its rockers. worn: 0 bright, 1 faded.
function toyHorse(c, x, y, s, rock = 0, worn = 0) {
  const body = mixc('#c98a4b', '#8f7a66', worn), dark = shadeC(body, 0.72), mane = mixc('#7a3f2a', '#5b4a41', worn), red = mixc('#c8452f', '#8a6a60', worn);
  c.save(); c.translate(x, y); c.rotate(rock * 0.3); c.scale(s, s);
  inked(() => {
    c.strokeStyle = red; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.arc(0, -92, 92, Math.PI * 0.5 - 0.62, Math.PI * 0.5 + 0.62); c.stroke();
    [[-24, -2], [22, 2]].forEach(([lx, d]) => { band(c, [[lx, -40], [lx + d * 3, -6]], [10, 7], dark); band(c, [[lx + 7, -40], [lx + 8 + d * 3, -7]], [10, 7], body); });
    band(c, [[-32, -50], [-46, -40], [-46, -22]], [8, 9, 3], mane);
    fe(c, -2, -48, 34, 17, body);
    band(c, [[20, -52], [32, -78], [36, -90]], [24, 17, 15], body);
    pg(c, [[28, -100], [40, -100], [60, -84], [56, -76], [34, -80]], body);
    pg(c, [[28, -98], [30, -110], [36, -99]], body);
    pg(c, [[34, -104], [24, -98], [10, -62], [16, -56], [28, -78]], mane);
    fe(c, 42, -91, 2.2, 2.4, '#2a211c');
    pg(c, [[-14, -66], [12, -66], [14, -50], [-16, -50]], red);
  });
  c.restore();
}
// A hand: the palm and four short fingers, reaching along ang from (x, y).
function hand(c, x, y, s, ang, col, sleeve, o = {}) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s * (o.flip ? -1 : 1));
  inked(() => {
    if (sleeve) { band(c, [[-260, 0], [-34, 0]], [92, 62], sleeve); if (o.cuff) band(c, [[-52, 0], [-30, 0]], [60, 56], o.cuff); }
    const curl = o.curl || 0;
    for (let i = 0; i < 4; i++) { const L = [38, 44, 42, 32][i] * (1 - curl * 0.55); band(c, [[18, -21 + i * 13], [18 + L * 0.6, -22 + i * 13.5], [18 + L, -20 + i * 13 + curl * 8]], [14, 13, 10], i % 2 ? shadeC(col, 0.97) : col); }
    fe(c, 0, 0, 34, 29, col);
    band(c, [[-12, -20], [8, -34], [26, -34 + curl * 10]], [17, 14, 10], col); // thumb
  });
  c.restore();
}
// Cobbles seen from above, sliding under a lowered head. snow: 0..1.
function cobbles(c, scroll, tint, snow) {
  c.fillStyle = shadeC(tint, 0.55); c.fillRect(0, -260, W, H + 320);
  const rh = 58, first = Math.floor((-260 - scroll) / rh);
  for (let r = first; r < first + 20; r++) {
    const y = r * rh + scroll, off = (((r % 2) + 2) % 2) * 46;
    for (let i = -1; i < 15; i++) {
      const g = 0.84 + hash(i, r * 3.1) * 0.3, x = i * 92 + off + (hash(r, i) - 0.5) * 10;
      rr(c, x, y + 3, 84, rh - 7, 15, shadeC(tint, Math.min(1.12, g)));
      if (hash(i * 5.3, r) < snow) fe(c, x + 40, y + 12 + hash(r, i * 2) * 16, 34 + hash(i, r) * 22, 10 + hash(i, r * 2) * 8, 'rgba(232,237,243,0.8)');
    }
  }
}
// One boot from above, toe up the frame.
function boot(c, x, y, s, col, trouser) {
  inked(() => {
    fe(c, x + 5, y + 8, 33 * s, 70 * s, 'rgba(8,10,16,0.35)');
    pg(c, [[x - 25 * s, y + 46 * s], [x - 30 * s, y - 22 * s], [x - 19 * s, y - 62 * s], [x + 2 * s, y - 72 * s], [x + 22 * s, y - 60 * s], [x + 29 * s, y - 22 * s], [x + 24 * s, y + 46 * s]], col, { round: 22 * s });
    for (let i = 0; i < 3; i++) ln(c, x - 12 * s, y - 14 * s + i * 13 * s, x + 12 * s, y - 14 * s + i * 13 * s, 2.5 * s, liftC(col, 0.25));
    if (trouser) pg(c, [[x - 34 * s, y + 22 * s], [x + 34 * s, y + 22 * s], [x + 44 * s, y + 190 * s], [x - 44 * s, y + 190 * s]], trouser);
  });
}
function nightGrade(c, a) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(92,104,140,${a})`; c.fillRect(0, 0, W, H); c.restore(); }
function smokeAt(S, x, y, n) { for (let i = 0; i < n; i++) S.smoke.push({ x: x + rng() * 8, y: y - rng() * 6, vx: 10 + rng() * 20, vy: -18 - rng() * 22, r: 5 + rng() * 5, life: 1 }); }

// ---- Frames ---------------------------------------------------------------------------------
const FRAME_SQ = { x: 370, y: 90, w: 540, h: 540 }, FRAME_ROOM = { x: 220, y: 54, w: 840, h: 612 };
const DAY1_FRAME = {
  opening: { x: 0, y: 0, w: 1280, h: 720 }, atbench: FRAME_SQ, bench: FRAME_BIG, leave: FRAME_BIG, walk: FRAME_MID,
  feet: FRAME_MID, yard: FRAME_BIG, hands: FRAME_MID, window: FRAME_ROOM, tavern: FRAME_BIG, house: FRAME_BIG,
  room: FRAME_BIG, nightbed: { x: 250, y: 70, w: 780, h: 580 }, drawer: FRAME_ROOM, memory: FRAME_BIG, sleep: { x: 250, y: 70, w: 780, h: 580 },
};
const quiet = (lvl, mur = 0) => () => ({ lvl, mur, mus: 1 });
const DAY1_SOUND = {
  opening: quiet(0.3, 0.2), atbench: quiet(1, 1), bench: quiet(0.8, 0.6), leave: quiet(0.45, 0.25), walk: quiet(0.35), feet: quiet(0.2), yard: quiet(0.25), hands: quiet(0.15), window: quiet(0.3),
  tavern: D => { const S = sub('tavern'); return { lvl: 0.5, mur: S.m === 'lift' ? 1.2 : S.m === 'after' ? 0.5 : 2 + S.drinks * 0.8, mus: 1 }; },
  house: quiet(0.4), room: quiet(0.3), nightbed: quiet(0.25), drawer: quiet(0.22), memory: quiet(0.08), sleep: quiet(0.2),
};

// ---- What happens ---------------------------------------------------------------------------
Object.assign(SUB, {
  leave: () => ({ m: 'look', strike: 0, puffs: 0, pull: 0, ember: 0, cig: 1, grind: 0, smoke: [], sign: 0, gx: 0, knock: 0 }),
  walk: () => ({ d: 0, ph: 0, beat: 0, lift: 0, strain: 0, way: 0 }),
  feet: () => ({ d: 0, ph: 0, beat: 0 }),
  yard: () => ({ m: 'come', way: 0, gone: 0, ph: 0, beat: 0, far: 0 }),
  hands: () => ({ slip: 0 }),
  window: () => ({ m: 'fogged', round: 0, fog: new Float32Array(FOG_W * FOG_H).fill(1), cleared: 0, sound: 0 }),
  tavern: () => ({ m: 'lift', mt: isDay2() ? tune.liftTime * 0.4 : 0, drinks: isDay2() ? tune.drinks : 0, sip: 0, fold: 0, dim: 0, laugh: 0 }),
  house: () => ({ beat: 0 }),
  room: () => ({ m: 'dark', strike: 0, lx: 250, ly: 500, seen: {}, n: 0, walk: 0, lit: 0 }),
  drawer: () => ({ m: 'diary', open: 0, press: 0, tries: 0, over: 0, lift: 0, hug: 0, back: 0, wind: 0 }),
  memory: () => ({ m: 'come', rock: 0, vr: 0, swings: 0, side: 0, give: 0, warm: 0, n: 0 }),
});
function bop(S, dt, every, vol = 1) { S.beat += dt; if (S.beat >= every) { S.beat = 0; sfx('bop', vol); } }

const DAY1 = {
  // The title over black; the knife and the cough are heard before he is seen.
  opening(dt, D, once) {
    [0.6, 1.3, 2.1, 3.2].forEach((at, i) => { if (D.t > at) once('carve' + i, () => sfx('carve')); });
    if (D.t > 3.9) once('cough0', () => sfx('cough', false));
    if (D.t >= tune.openingTime) startTrans('atbench', 'fade');
  },
  // D1.1: his face over the bench, then his hands.
  atbench(dt, D, once) {
    D.deskT += dt;
    if (D.t > 0.8) once('themeOpen', () => music('theme', tune.musicVol * 0.9));
    if (D.t > tune.faceTime * 0.5) once('cough1', () => startCough(false));
    if (D.t >= tune.faceTime) { D.deskT = 0; state.phase = 'carve'; state.pt = 0; state.figT = 0; state.knife = [...KNIFE_REST]; cut('bench'); }
  },
  bench() {}, // played by the carve and paul phases in index.html
  // D1.3: a match, a cigarette, the butt ground out. Next door the signs come down; he does not look.
  leave(dt, D) {
    const S = sub('leave'); S.mt += dt;
    if (isDay2()) { S.sign = 1; if (D.t > tune.lampOutAt && !S.out) { S.out = true; sfx('puff'); } } // the signs are gone; tonight the workshop's lamp goes out too
    S.sign = Math.min(1, S.sign + dt / tune.signTime); S.knock += dt; if (S.knock > 0.9 && S.sign < 0.95) { S.knock = 0; sfx('hammer'); }
    for (const p of S.smoke) { p.x += p.vx * dt; p.y += p.vy * dt; p.r += 13 * dt; p.life -= dt * 0.42; } S.smoke = S.smoke.filter(p => p.life > 0);
    if (S.m === 'look') { if (S.mt > tune.leaveLook * (isDay2() ? 0.6 : 1)) mode(S, 'match'); }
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
      if (S.puffs >= (isDay2() ? tune.day2Puffs : tune.puffs) && S.mt > 1.2) mode(S, isDay2() ? 'done' : 'grind');
    } else if (S.m === 'grind') {
      const d = S.mt > 0.6 ? dragged(dt) : 0; S.grind = Math.min(1, S.grind + d / tune.grindDrag); S.gx += d * 0.02; if (d > 4 && state.t - (S.scr || 0) > 0.25) { S.scr = state.t; sfx('pat'); }
      if (S.grind >= 1) mode(S, 'done');
    } else if (S.mt > 1.3) startTrans(isDay2() ? 'tavern' : 'walk', isDay2() ? 'fade' : 'slide');
  },
  // D1.4: hold to walk. The view will not lift from the cobbles.
  walk(dt, D) {
    const S = sub('walk'), w = held();
    if (w) { S.way += dt; S.ph += dt * Math.PI / tune.stepTime; S.d += dt * 150; bop(S, dt, tune.stepTime, 0.7 + 0.3 * Math.min(1, S.way / tune.walkTime)); }
    const pull = ptr.down ? Math.abs(ptr.y - ptr.sy) : down.has('ArrowUp') ? 160 : 0;
    S.strain = pull > 20 ? Math.min(2.2, S.strain + dt) : Math.max(0, S.strain - dt * 2);
    const want = 150 * (1 - Math.exp(-pull / 160)) * clamp(1.5 - S.strain, 0, 1); // it gives a little, then sinks back
    S.lift += (want - S.lift) * Math.min(1, dt * 2.4);
    if (S.way >= tune.walkTime) { const F = sub('feet'); F.d = S.d; F.ph = S.ph; startTrans('feet', 'match'); }
  },
  // D1.5: his steps become hers.
  feet(dt, D) {
    const S = sub('feet'); S.ph += dt * Math.PI / tune.stepTime; S.d += dt * 150; bop(S, dt, tune.stepTime);
    if (D.t >= tune.feetTime) startTrans('yard', 'fade');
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
      for (const [a, b, x, y] of ptr.segs) for (let q = 0; q <= 1; q += 0.34) wipe(lerp(a, x, q), lerp(b, y, q));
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
    const S = sub('tavern'); S.mt += dt; S.laugh += dt;
    if (S.laugh > 2.6 - S.drinks * 0.45 && S.m !== 'after' && S.m !== 'cloth') { S.laugh = 0; sfx('laugh', 0.5 + S.drinks * 0.18); }
    if (S.m === 'lift') { if (S.mt > tune.liftTime) mode(S, 'glass'); }
    else if (S.m === 'glass') { if (act() && S.mt > 0.3) { mode(S, 'sip'); sfx('glass'); } }
    else if (S.m === 'sip') {
      S.sip = Math.sin(clamp(S.mt / tune.sipTime, 0, 1) * Math.PI);
      if (S.mt >= tune.sipTime) { S.sip = 0; S.drinks++; sfx('knock'); if (S.drinks === tune.drinks) mode(S, 'choke'); else if (S.drinks > tune.drinks) mode(S, 'after'); else mode(S, 'glass'); }
    } else if (S.m === 'choke') { if (S.mt > 0.7 && !S.c) { S.c = true; startCough(true); } if (S.mt > 0.8 + tune.heavyCoughTime) mode(S, 'cloth'); }
    else if (S.m === 'cloth') { if (S.mt > 1.4) { const d = dragged(dt); if (d > 4 && state.t - (S.scr || 0) > 0.3) { S.scr = state.t; sfx('pat'); } S.fold = Math.min(1, S.fold + d / tune.foldDrag); } if (S.fold >= 1) { S.f2 = (S.f2 || 0) + dt; if (S.f2 > 0.9) mode(S, 'glass'); } }
    else { S.dim = near01(S.mt, 0.4, 2.2); if (S.mt > 2.4) startTrans(isDay2() ? 'door' : 'house', 'fade'); }
  },
  // D1.8: the house, then one lamp in the dark.
  house(dt, D) { const S = sub('house'); if (D.t < tune.houseTime - 1) bop(S, dt, 0.85, 0.45); if (D.t > tune.houseTime - 0.6 && !S.gate) { S.gate = true; sfx('creak'); } if (D.t >= tune.houseTime) startTrans('room', 'fade'); },
  room(dt, D) {
    const S = sub('room'); S.mt += dt;
    if (S.m === 'dark') {
      const d = dragged(dt); if (S.mt > 0.5) S.strike = clamp(S.strike + d / tune.strikeDrag, 0, 1);
      if (d > 6 && state.t - (S.scr || 0) > 0.22) { S.scr = state.t; sfx('scratch'); }
      if (S.strike >= 1) { mode(S, 'lamp'); sfx('match'); }
    } else if (S.m === 'lamp') {
      S.lit = Math.min(1, S.lit + dt / 1.2);
      let tx = S.lx, ty = S.ly;
      if (ptr.down) { tx = ptr.x; ty = ptr.y; } else if (down.has('Space')) { tx = S.lx + 160; ty = 430; }
      const v = tune.lampSpeed * dt, d = dist(tx, ty, S.lx, S.ly); if (d > 1) { const q = Math.min(1, v / d); S.lx = clamp(lerp(S.lx, tx, q), 110, 1170); S.ly = clamp(lerp(S.ly, ty, q), 250, 560); S.walk += dt; if (S.walk > 0.75 && d > 40) { S.walk = 0; sfx('step'); } }
      ROOM_THINGS.forEach(([k, x, y]) => { if (!S.seen[k] && dist(x, y, S.lx, S.ly) < 150) { S.seen[k] = true; S.n++; events.push({ type: 'seen', name: k }); if (k === 'photo') sfx('chime', 293.7); } });
      if ((S.n >= ROOM_THINGS.length && S.mt > 5) || S.mt > tune.roomTime) { S.end = (S.end || 0) + dt; if (S.end > 2) startTrans('nightbed', 'fade'); }
    }
  },
  nightbed(dt, D) { if (D.t > 0.5 && !D.done.sigh) { D.done.sigh = true; sfx('creak'); } if (D.t >= tune.nightbedTime) startTrans('drawer', 'slide'); },
  // D1.9 and D1.10: the diary that will not open, the horse that can be held.
  drawer(dt, D, once) {
    const S = sub('drawer'); S.mt += dt;
    if (D.t > 0.2) once('drawerOpen', () => sfx('creak'));
    const pull = ptr.down ? dist(ptr.x, ptr.y, ptr.sx, ptr.sy) : down.has('Space') ? Math.min(300, (S.kp = (S.kp || 0) + dt * 260)) : (S.kp = 0);
    if (S.m === 'diary') { if (act() && D.t > 0.6) mode(S, 'lift'); }
    else if (S.m === 'lift') { S.lift = near01(S.mt, 0, 1); if (S.mt > 1.5) mode(S, 'open'); }
    else if (S.m === 'open') { // it opens a little, and his other hand comes down on it
      S.over = pull > 60 ? S.over + dt : Math.max(0, S.over - dt);
      const push = clamp(S.over / tune.diaryGive, 0, 1);
      S.press += (push - S.press) * Math.min(1, dt * 5);
      const want = (1 - Math.exp(-pull / 170)) * (1 - near01(push, 0.55, 1));
      S.open += (want - S.open) * Math.min(1, dt * 5);
      if (push >= 1 && S.open < 0.05) { S.tries++; S.over = 0; sfx('thudSoft'); mode(S, S.tries >= (isDay2() ? tune.day2Tries : tune.diaryTries) ? 'rest' : 'shut'); }
    } else if (S.m === 'shut') { S.open *= 0.8; S.press += ((ptr.down || down.has('Space') ? 1 : 0) - S.press) * Math.min(1, dt * 3); if (!held() && S.mt > 0.7) { S.kp = 0; mode(S, 'open'); } }
    else if (S.m === 'rest') { S.open = 0; S.press += (1 - S.press) * Math.min(1, dt * 4); if (S.mt > 1 && act()) { mode(S, 'back'); sfx('pat'); } }
    else if (S.m === 'back') { S.press *= 0.9; S.lift = 1 - near01(S.mt, 0.1, 1.3); if (S.mt > 1.6) mode(S, isDay2() ? 'box' : 'horse'); }
    else if (S.m === 'box') { if (act()) { mode(S, 'takebox'); sfx('pluck'); } }
    else if (S.m === 'takebox') { S.lift = near01(S.mt, 0, 1.1); if (S.mt > 1.3) mode(S, 'wind'); }
    else if (S.m === 'wind') { // the key clicks round; nothing else is asked
      const d = dragged(dt), was = Math.floor(S.wind * 22); S.turning = d > 1; S.wind = Math.min(1, S.wind + d / tune.windDrag); if (Math.floor(S.wind * 22) !== was) sfx('ratchet');
      if (S.wind >= 1) { mode(S, 'play'); sfx('creak'); music('boxNote', 74, 1, tune.musicVol); }
    } else if (S.m === 'play') { if (S.mt > 1.5) startTrans('wedding', 'match'); }
    else if (S.m === 'still') { S.lift = 1; if (D.t > tune.stillTime) startDay3(); }
    else if (S.m === 'horse') { if (act()) { mode(S, 'take'); sfx('pluck'); } }
    else if (S.m === 'take') { S.lift = near01(S.mt, 0, 1.1); if (S.mt > 1.3) mode(S, 'hug'); }
    else if (S.m === 'hug') {
      S.hug = clamp(S.hug + (held() ? dt / tune.hugTime : -dt * 0.4), 0, 1);
      if (S.hug > 0.35) once('warmIn', () => music('warm', 0, tune.musicVol * 0.7));
      if (S.hug >= 1) startTrans('memory', 'match');
    }
  },
  memory(dt, D, once) {
    const S = sub('memory'); S.mt += dt; S.warm = Math.min(1, S.warm + dt * 0.3);
    if (D.t > 1) once('warm1', () => music('warm', 1, tune.musicVol));
    if (S.m === 'come') { if (S.mt > 3.4) mode(S, 'offer'); }
    else if (S.m === 'offer') { if (act() && S.mt > 0.2) { mode(S, 'give'); sfx('giggle'); } }
    else if (S.m === 'give') { S.give = near01(S.mt, 0, 1.1); if (S.mt > 2.2) mode(S, 'play'); }
    else if (S.m === 'play' || S.m === 'glow') {
      const pull = ptr.down && S.m === 'play' ? clamp((ptr.x - HORSE_AT[0]) / 140, -1, 1) : 0;
      if (S.m === 'play' && pressed('Space')) S.vr += S.rock >= 0 ? -5 : 5;
      S.vr += ((pull ? (pull - S.rock) * 60 : -S.rock * 26) - S.vr * (pull ? 7 : 0.55)) * dt; S.rock = clamp(S.rock + S.vr * dt, -1, 1);
      const side = S.rock > 0.3 ? 1 : S.rock < -0.3 ? -1 : 0;
      if (side && side !== S.side) { S.side = side; if (S.m === 'play') { S.swings++; music('warmNote', S.swings); if (S.swings % 4 === 2) sfx('giggle'); } }
      if (S.m === 'play' && S.swings >= tune.swings) { mode(S, 'glow'); music('warm', 2, tune.musicVol); }
      if (S.m === 'glow' && S.mt > tune.glowTime) startTrans('sleep', 'fade');
    }
  },
  sleep(dt, D, once) { if (D.t > 0.6) once('themeSleep', () => music('theme', tune.musicVol * 0.5)); if (D.t > tune.sleepTime * 0.6) once('lampOut', () => sfx('puff')); if (D.t >= tune.sleepTime) startTrans('dawn', 'fade'); },
};

// ---- Small panels laid over a frame ------------------------------------------------------------
const DAY1_INSERT = {
  leave(c, D, r) {
    const S = sub('leave');
    const show = (name, a) => { if (a <= 0) return; c.save(); c.globalAlpha = a; drawFramed(c, name, S.mt, { x: r.x + r.w - 462, y: r.y + r.h - 322 + (1 - a) * 18, w: 430, h: 290 }); c.restore(); };
    if (S.m === 'match') show('matchbox', near01(S.mt, 0, 0.4));
    else if (S.m === 'light') show('matchbox', 1 - near01(S.mt, 1.1, 1.5));
    else if (S.m === 'grind') show('butt', near01(S.mt, 0, 0.4));
    else if (S.m === 'done' && !isDay2()) show('butt', 1 - near01(S.mt, 0.7, 1.1));
  },
  tavern(c, D, r) {
    const S = sub('tavern'); if (S.m !== 'cloth') return;
    const a = Math.min(near01(S.mt, 0, 0.5), 1 - near01(S.f2 || 0, 0.5, 0.9));
    c.save(); c.globalAlpha = a; drawFramed(c, 'cloth', S.mt, { x: 365, y: 130, w: 550, h: 460 }); c.restore();
  },
};

// ---- Drawing --------------------------------------------------------------------------------------
const SMOKE_AT = [676, 448], HORSE_AT = [676, 596];
const FOG_W = 30, FOG_H = 18, PANE = { x: 350, y: 110, w: 580, h: 350 };
const ROOM_THINGS = [['photo', 330, 420], ['hearth', 610, 440], ['chair', 930, 440]];
let FOGC = null;

Object.assign(DAY_DRAW, {
  opening(c, t) {
    c.fillStyle = PAGE; c.fillRect(0, 0, W, H);
    const a = clamp(Math.min((t - 0.5) / 1.4, (tune.openingTime - t) / 1), 0, 1), g = 0.1 + 0.05 * Math.sin(state.t * 9);
    c.fillStyle = rad(c, W / 2, H / 2, 10, 460, [[0, `rgba(255,180,100,${g * a})`], [1, 'rgba(255,180,100,0)']]); c.fillRect(0, 0, W, H);
    c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.fillStyle = '#f0e4cc'; c.font = `italic 66px ${FONT}`; c.fillText(TITLE, W / 2, H / 2 + (1 - a) * 8); c.restore();
  },
  atbench(c, t) { DAY_DRAW.desk(c, t, tune.lonelyFace); },
  bench(c) { drawCarve(c); },
  leave(c, t) {
    const S = sub('leave'), GY = 610, drop = ease(S.sign), d2 = isDay2(), lamp = d2 ? 1 - near01(t, tune.lampOutAt, tune.lampOutAt + 1.2) : 1;
    const close = S.m === 'look' ? near01(S.mt, 0.4, tune.leaveLook) : 1;
    c.save(); camApply(c, lerp(640, 700, close), lerp(360, 440, close), lerp(1, 1.3, close), W);
    layer(c, c => {
      c.fillStyle = lin(c, 0, 0, 0, GY, null, '#39435a', '#8a8496'); c.fillRect(0, 0, W, H);
      for (let i = 0; i < 7; i++) pg(c, [[i * 200 - 60, 240], [i * 200 + 50, 120 + (i % 3) * 24], [i * 200 + 160, 240], [i * 200 + 160, 400], [i * 200 - 60, 400]], '#4a4e60');
      const shop = (x, w, col, name) => { // a closed shop: shutters, a bare patch where the sign was
        rr(c, x, 170, w, GY - 170, 2, col); rr(c, x - 6, 158, w + 12, 16, 2, shadeC(col, 0.7)); pg(c, [[x - 6, 158], [x + w + 6, 158], [x + w + 2, 148], [x - 2, 148]], '#dfe4ec');
        for (let k = 0; k < 2; k++) rr(c, x + 30 + k * (w - 130), 200, 70, 60, 3, '#2f3340');
        rr(c, x + 30, 372, w - 150, 150, 3, shadeC(col, 0.6)); for (let q = 1; q < 6; q++) ln(c, x + 30 + q * (w - 150) / 6, 376, x + 30 + q * (w - 150) / 6, 518, 3, shadeC(col, 0.5));
        rr(c, x + w - 100, 380, 70, GY - 380, 3, shadeC(col, 0.5));
        rr(c, x + 40, 286, w - 80, 44, 3, liftC(col, 0.12)); // the pale patch
        void name;
      };
      shop(20, 360, '#565a68', 'tailor'); shop(900, 370, '#4f5462', 'smith');
      // the toy workshop between them, lamps still lit
      rr(c, 392, 130, 496, GY - 130, 2, '#7a4b3c'); rr(c, 384, 118, 512, 16, 2, '#4d3028'); pg(c, [[384, 118], [896, 118], [890, 106], [390, 106]], '#e3e8ef');
      rr(c, 500, 160, 280, 56, 6, '#b9a67e'); rr(c, 508, 168, 264, 40, 4, '#a08c66'); toyHorse(c, 640, 206, 0.34, 0, 0.5);
      lonely(c, tune.lonelyLeave); // the window is the one warm thing left in the street, and it is behind him
      rr(c, 420, 290, 250, 200, 4, mixc('#2c3342', '#efb65e', lamp)); warmLight(c, 545, 390, 260, 0.35 * lamp); c.strokeStyle = '#4d3028'; c.lineWidth = 6; c.strokeRect(420, 290, 250, 200);
      for (let q = 1; q < 5; q++) ln(c, 420 + q * 50, 292, 420 + q * 50, 488, 4, '#4d3028'); for (let q = 1; q < 4; q++) ln(c, 422, 290 + q * 50, 668, 290 + q * 50, 4, '#4d3028');
      fe(c, 545, 488, 130, 9, '#e8edf4');
      rr(c, 720, 300, 120, GY - 300, 4, '#262a38'); rr(c, 734, 316, 92, 110, 4, '#2f3444'); fe(c, 826, 470, 5, 5, '#c9a24c');
    }, close * tune.dofBlur * 0.7);
    pg(c, [[-20, GY - 6], [W + 20, GY - 6], [W + 20, H + 20], [-20, H + 20]], '#9aa3b4'); for (let i = 0; i < 12; i++) fe(c, i * 120 + 30, GY + 20 + (i % 3) * 30, 90, 12, 'rgba(225,231,240,0.5)');
    c.fillStyle = rad(c, 560, GY + 10, 20, 240, [[0, `rgba(255,196,110,${0.4 * lamp})`], [1, 'rgba(255,196,110,0)']]); c.fillRect(300, GY - 6, 520, 120); // window light on the snow
    const ladder = (x, sgn, seed) => { // neighbours, working side by side in their own lantern light
      warmLight(c, x, 400, 190, 0.22);
      ln(c, x - 16, GY + 6, x - 2, 250, 5, '#3b3029'); ln(c, x + 22, GY + 6, x + 30, 250, 5, '#3b3029'); for (let y = 280; y < GY; y += 34) ln(c, x - 12, y, x + 28, y, 4, '#3b3029');
      const arm = Math.sin(state.t * 7 + seed);
      person(c, { x, y: 470, h: 180, f: sgn, ph: 0, bend: 0.12 + 0.05 * arm, t: state.t, face: false, hat: 'cap', col: { coat: '#7a4f38', legs: '#3d3230', skin: '#d3a284', hair: '#3a2a24', hat: '#4a3328' } });
      c.save(); c.translate(x + sgn * 92, 304 + drop * 190); c.rotate(sgn * (0.06 + drop * 0.34)); rr(c, -82, -20, 164, 40, 4, '#8b8577'); rr(c, -74, -13, 148, 26, 3, '#777263');
      if (sgn > 0) { fe(c, 0, 0, 16, 9, '#5b574c'); ln(c, -30, 6, 30, -6, 3, '#5b574c'); } else { pg(c, [[-24, -6], [20, -8], [28, 0], [10, 4], [8, 10], [-10, 10], [-10, 4]], '#5b574c'); }
      c.restore(); ln(c, x + sgn * 40, 250, x + sgn * 70, 290 + drop * 180, 2, '#2a2623'); // the rope
    };
    if (!d2) { ladder(130, 1, 0); ladder(1120, -1, 2); }
    else [[0, '#a8663c', 'cap'], [74, '#7f6a3f', ''], [170, '#9a4f3c', 'bowler']].forEach(([lag, coat, hat], i) => { // the others go home together
      const x = 760 + t * 92 - lag; if (x > W + 120 || x < 730) return; if (i === 0) warmLight(c, x + 20, 540, 230, 0.4);
      person(c, { x, y: 636, h: 222, f: 1, ph: t * 5.4 + i, moving: 1, face: false, hat, t, col: { coat, legs: '#4a382c', skin: '#e2ad88', hair: '#3f2a1e', hat: '#4a3020' } });
    });
    // John, at the door, his back to all of it
    const jx = 640, jy = 664; person(c, { x: jx, y: jy, h: 262, f: 1, ph: 0, col: johnCol(tune.lonelyLeave), face: true, moustache: true, stoop: tune.johnStoop + (S.m === 'grind' ? 0.1 : 0) });
    if (S.ember > 0 && S.m !== 'grind' && S.m !== 'done') {
      const [x, y] = SMOKE_AT; ln(c, x - 6, y, x - 6 + 24 * S.cig, y + 2, 4, '#efe9dc'); const e = 0.5 + S.pull * 0.5; fe(c, x - 5 + 24 * S.cig, y + 2, 3.4, 3.4, `rgb(255,${120 + S.pull * 90 | 0},60)`);
      c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rad(c, x + 14, y, 2, 60 * e, [[0, `rgba(255,140,60,${0.5 * e})`], [1, 'rgba(255,140,60,0)']]); c.fillRect(x - 60, y - 70, 150, 140); c.restore();
    }
    for (const p of S.smoke) fe(c, p.x, p.y, p.r, p.r * 0.8, `rgba(214,219,228,${0.28 * p.life})`);
    if (S.m === 'smoke' && S.pull === 0) invite(c, SMOKE_AT[0] + 10, SMOKE_AT[1], 70, '255,170,100');
    c.restore();
    coolGrade(c, 0.35); snowfall(c, 60, 30, 0.7); softVignette(c, 0.4);
  },
  matchbox(c, t) {
    const S = sub('leave'), lit = S.m === 'light', k = S.strike, x = lerp(560, 712, k), y = lerp(392, 352, k);
    c.fillStyle = '#2b303d'; c.fillRect(0, 0, W, H); if (lit) { c.fillStyle = rad(c, x, y - 30, 10, 300, [[0, 'rgba(255,190,90,0.75)'], [1, 'rgba(255,150,60,0)']]); c.fillRect(0, 0, W, H); }
    hand(c, 770, 420, 1.15, Math.PI * 0.93, HAND, SLEEVE, { cuff: CUFF, curl: 0.4 });
    inked(() => { c.save(); c.translate(650, 396); c.rotate(-0.2); rr(c, -92, -8, 184, 66, 5, '#8a5a3a'); rr(c, -92, -8, 184, 15, 3, '#4b3a32'); rr(c, -60, 18, 120, 28, 3, '#d7c39a'); c.restore(); });
    ln(c, x - 74, y + 44, x, y - 4, 6, '#d9bd8c'); fe(c, x + 1, y - 5, 7, 7, '#8c2f22');
    hand(c, x - 96, y + 60, 1.05, -0.45, HAND, SLEEVE, { cuff: CUFF, curl: 0.8 });
    if (lit) { const f = flicker(state.t) * Math.min(1, t * 4); pg(c, [[x - 12 * f, y - 6], [x - 7, y - 34 * f], [x + 1, y - 66 * f], [x + 9, y - 32 * f], [x + 13 * f, y - 6]], '#ffc45e'); fe(c, x + 1, y - 14, 6, 12 * f, '#fff0c0'); }
    else invite(c, x, y, 90);
    softVignette(c, 0.3);
  },
  butt(c, t) {
    const S = sub('leave'), off = Math.sin(S.gx) * 26 * (S.grind < 1 ? 1 : 0), dn = near01(S.mt, 0, 0.5);
    cobbles(c, 20, '#7c8494', 0.5); lonely(c, tune.lonelyWalk * 0.6);
    ln(c, 634, 384, 662, 378, 9, '#e9e2d4'); const a = 1 - S.grind; fe(c, 665, 377, 5, 5, mixc('#3a3433', '#ff7a34', a)); if (a > 0) invite(c, 665, 377, 80 * a + 10, '255,130,60');
    for (let i = 0; i < 8; i++) if (S.grind > i / 8) fe(c, 625 + hash(i, 9) * 60, 372 + hash(i, 8) * 26, 3, 2, '#3c3836');
    const sunk = S.m === 'done' ? -near01(S.mt, 0.2, 0.9) * 120 : 0;
    c.save(); c.translate(650 + off, lerp(560, 452, dn) - sunk); c.rotate(Math.sin(S.gx) * 0.22); boot(c, 0, 0, 1.15, '#352c27', '#3e3a37'); c.restore();
    coolGrade(c, 0.4); softVignette(c, 0.35);
  },
  walk(c, t) {
    const S = sub('walk'), k = ease(clamp(S.way / tune.walkTime, 0, 1));
    c.save(); c.translate(0, S.lift);
    cobbles(c, S.d, mixc('#6f7684', '#626c80', k), 0.34); lonely(c, tune.lonelyWalk);
    // the world he does not look at: lit doorways, other people's legs, just above the frame
    rr(c, -20, -300, W + 40, 262, 0, '#4a4440'); rr(c, -20, -44, W + 40, 16, 2, '#8e95a3');
    [[190, 1], [560, 0], [980, 1]].forEach(([x, w]) => { rr(c, x, -210, 120, 170, 3, w ? '#f0bd6e' : '#2e2b2b'); c.fillStyle = rad(c, x + 60, -30, 10, 170, [[0, `rgba(255,200,120,${w * 0.35})`], [1, 'rgba(255,200,120,0)']]); c.fillRect(x - 120, -40, 360, 190); });
    for (let i = 0; i < 4; i++) { const v = i % 2 ? 70 : -56, x = ((i * 370 + state.t * v) % 1600 + 1600) % 1600 - 160, sw = Math.sin(state.t * 5 + i) * 18; const q = ['#8c4a3a', '#a8703c', '#6f5a3c', '#9a5a46'][i]; band(c, [[x, -230], [x + sw, -20]], [30, 22], q); band(c, [[x + 30, -230], [x + 30 - sw, -16]], [30, 22], shadeC(q)); }
    c.restore();
    const b = i => 470 + Math.sin(S.ph + i * Math.PI) * 92;
    boot(c, 590, b(0), 1.1, '#3a2f29', '#4b4642'); boot(c, 694, b(1), 1.1, '#3a2f29', '#4b4642');
    if (!S.way) invite(c, 642, 440, 190);
    warmLight(c, 640, -60 + S.lift, 420, 0.4); // what he would see if he looked up
    coolGrade(c, 0.4); nightGrade(c, 0.35); snowfall(c, 50, 60, 0.6); softVignette(c, 0.55);
  },
  feet(c, t) {
    const S = sub('feet'), sw = Math.sin(S.ph) * 92;
    cobbles(c, S.d, '#626c80', 0.62);
    boot(c, 566, 448 + sw, 0.92, '#23252d', null); boot(c, 646, 448 - sw, 0.92, '#23252d', null);
    inked(() => pg(c, [[480, 800], [500, 560 + sw * 0.16], [560, 520 + sw * 0.1], [650, 524 - sw * 0.1], [716, 566 - sw * 0.16], [740, 800]], '#3a3f4b', { round: 26 })); // her hem
    const q = Math.sin(S.ph * 2) * 46; boot(c, 806, 566 + q, 0.52, '#4d4038', '#59606e'); boot(c, 852, 566 - q, 0.52, '#4d4038', '#59606e');
    coolGrade(c, 0.5); nightGrade(c, 0.3); snowfall(c, 110, 70, 0.85); softVignette(c, 0.6);
  },
  yard(c, t) {
    const S = sub('yard'), GY = 640, f = S.far;
    c.save(); camApply(c, lerp(640, 640, f), lerp(500, 360, f), lerp(1.75, 1, f), W);
    c.fillStyle = lin(c, 0, 0, 0, GY, null, '#6f7b90', '#aeb6c4'); c.fillRect(-10, -10, W + 20, H + 20);
    [[120, 1], [300, 0.8]].forEach(([x, k]) => { band(c, [[x, 480], [x - 4, 340], [x + 8, 170 * k]], [20 * k, 11, 3], '#6a7384'); [[-1, 0.5], [1, 0.65], [-1, 0.8]].forEach(([d, h]) => { const y = 480 - 300 * h; band(c, [[x, y], [x + d * 50, y - 50], [x + d * 74, y - 84]], [8, 4, 1.5], '#6a7384'); }); });
    rr(c, -20, 400, 780, 170, 2, '#7b8394'); pg(c, [[-20, 400], [760, 400], [756, 388], [-16, 388]], '#e6ebf2'); // the yard wall
    rr(c, 70, 330, 42, 240, 3, '#5d6575'); rr(c, 300, 330, 42, 240, 3, '#5d6575'); pg(c, [[62, 330], [120, 330], [91, 304]], '#e6ebf2'); pg(c, [[292, 330], [350, 330], [321, 304]], '#e6ebf2');
    c.fillStyle = '#c4cbd6'; c.fillRect(112, 372, 188, 198); // the road beyond the open gate
    [[112, 1], [300, -1]].forEach(([x, d]) => { for (let i = 0; i < 6; i++) ln(c, x + d * i * 7, 352, x + d * i * 7, 570, 3, '#2f3542'); ln(c, x, 372, x + d * 36, 372, 4, '#2f3542'); ln(c, x, 540, x + d * 36, 540, 4, '#2f3542'); });
    rr(c, 760, 90, 560, GY - 90, 2, '#5a6170'); pg(c, [[740, 96], [1000, -40], [1320, 96]], '#414856'); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { rr(c, 810 + i * 150, 150 + j * 150, 74, 96, 4, '#343a47'); ln(c, 847 + i * 150, 152 + j * 150, 847 + i * 150, 244 + j * 150, 3, '#5a6170'); rr(c, 804 + i * 150, 246 + j * 150, 86, 9, 2, '#dfe5ed'); }
    rr(c, 980, 440, 110, GY - 440, 4, '#2c313c'); rr(c, 962, GY - 16, 146, 18, 3, '#8a92a2'); c.fillStyle = rad(c, 1035, 420, 4, 90, [[0, 'rgba(255,208,130,0.55)'], [1, 'rgba(255,208,130,0)']]); c.fillRect(940, 330, 190, 190); fe(c, 1035, 422, 8, 10, '#f3cc80');
    pg(c, [[-20, 566], [W + 20, 566], [W + 20, H + 20], [-20, H + 20]], '#d3dae4'); for (let i = 0; i < 9; i++) fe(c, i * 160 + 40, 610 + (i % 3) * 34, 120, 12, 'rgba(176,187,204,0.5)');
    if (S.m === 'go' || S.m === 'alone') for (let i = 0; i < S.way * 14 - 0.5; i++) fe(c, lerp(556, 206, i / 14), lerp(658, 574, i / 14) + (i % 2) * 8, 8, 3.5, '#a9b4c6'); // her prints, all one way
    const giving = S.m === 'bread' ? near01(S.mt, 0.4, 1.4) : 0, given = (S.m === 'bread' && S.mt > 1.9) || S.m === 'go' || S.m === 'alone' || S.m === 'wait';
    const loaf = (x, y, s) => inked(() => { fe(c, x, y, 13 * s, 8 * s, '#b07a45'); ln(c, x - 5 * s, y - 4 * s, x - 2 * s, y + 3 * s, 1.5, '#8a5c32'); ln(c, x + 2 * s, y - 4 * s, x + 5 * s, y + 3 * s, 1.5, '#8a5c32'); });
    const walking = S.m === 'go';
    if (S.m !== 'alone') { c.save(); c.globalAlpha = 1 - ease(clamp(S.gone, 0, 1)); person(c, { x: lerp(560, 206, S.way), y: lerp(GY + 16, 572, S.way) - S.gone * 8, h: lerp(270, 196, S.way) - S.gone * 46, f: walking ? -1 : 1, ph: S.ph, moving: walking, skirt: true, hat: 'hood', face: false, bend: giving * 0.2 * (S.m === 'bread' ? 1 - near01(S.mt, 2.8, 3.8) : 0), t: 0, col: MOTHER_COL }); c.restore(); }
    if (!given && giving > 0.3) loaf(lerp(590, 600, giving), GY - 108, 1);
    child(c, { x: 680, y: GY + 18, h: 118, f: -1, col: BOY_COL, red: true, reach: given ? 0.35 : S.m === 'bread' ? giving * 0.8 : 0.2, nod: S.m === 'alone' ? near01(S.mt, 1.5, 3) : 0, hold: given ? (x, y) => loaf(x, y, 0.9) : null });
    lonely(c, S.m === 'go' || S.m === 'alone' ? lerp(tune.lonelyYardA, tune.lonelyYardB, Math.max(S.way * 0.7, S.gone, S.m === 'alone' ? 1 : 0)) : tune.lonelyYardA); // the colour goes out of the gate with her
    warmLight(c, 1035, 420, 110, 0.5); // the lamp at the door is lit, and it is not for him
    c.restore();
    coolGrade(c, 0.5); snowfall(c, 120, 46, 0.85); softVignette(c, 0.45);
  },
  hands(c, t) { // her gloved hand, his small one
    const S = sub('hands'), p = ease(S.slip), tr = held() ? Math.sin(state.t * 34) * 1.6 : 0;
    c.fillStyle = lin(c, 0, 0, 0, H, null, '#8d98ab', '#cfd6e1'); c.fillRect(0, 0, W, H);
    [[240, 320, 90], [980, 260, 120], [620, 560, 160]].forEach(([x, y, r]) => { c.fillStyle = rad(c, x, y, 5, r, [[0, 'rgba(240,244,250,0.5)'], [1, 'rgba(240,244,250,0)']]); c.fillRect(x - r, y - r, r * 2, r * 2); });
    const hx = 600 - p * 190, hy = 330 - p * 150, cx = 704 + p * 18, cy = 398 + p * 34;
    hand(c, cx + tr, cy + tr, 0.92, -2.5 - p * 0.15, '#e0b5a2', '#6d7686', { cuff: '#59606e', curl: p > 0.85 ? 0.1 : 0.45 }); // his: small, red with cold
    hand(c, hx, hy, 1.75, 0.72 - p * 0.1, '#4b505d', '#3a3f4b', { curl: 0.75 - p * 0.6 }); // hers
    if (p < 0.8) hand(c, cx - 26 + tr, cy - 34 + tr, 0.72, -2.2, '#e0b5a2', null, { curl: 0.6 }); // his fingers over her glove
    fe(c, cx + 26, cy + 6, 14, 9, 'rgba(206,88,72,0.3)'); warmLight(c, 670, 380, 360, 0.34 * (1 - p), '255,190,140'); lonely(c, p * tune.lonelyYardB); // warm only while they touch
    if (t > 1.2 && S.slip < 0.35 && !held()) invite(c, 680, 390, 130);
    coolGrade(c, 0.45); snowfall(c, 70, 50, 0.8); softVignette(c, 0.5);
  },
  window(c, t) {
    const S = sub('window'), q = S.round, P = PANE, spring = q === 1, late = q === 2;
    c.fillStyle = lin(c, 0, 0, 0, H, null, '#3b4352', '#2a303c'); c.fillRect(0, 0, W, H);
    for (let y = 60; y < H; y += 44) ln(c, 200, y, 1080, y, 1.5, 'rgba(20,24,32,0.3)');
    lonely(c, tune.lonelyWindow);
    c.save(); c.beginPath(); c.rect(P.x, P.y, P.w, P.h); c.clip();
    c.fillStyle = lin(c, 0, P.y, 0, P.y + P.h, null, spring ? '#a9c4d8' : late ? '#6b6f86' : '#8b97ab', spring ? '#e8e6d2' : late ? '#b79a98' : '#ccd4df'); c.fillRect(P.x, P.y, P.w, P.h);
    const gy = P.y + P.h * 0.62, snow = spring ? '#8fae74' : late ? '#a58f74' : '#dbe2ec';
    [[430, 0.8], [840, 1]].forEach(([x, k], i) => { band(c, [[x, gy + 10], [x + 3, gy - 80 * k], [x - 5, gy - 170 * k]], [13 * k, 8 * k, 2], '#59606e'); if (spring) [[0, -170], [-30, -130], [28, -140]].forEach(([dx, dy]) => fe(c, x + dx, gy + dy * k, 36 * k, 30 * k, '#9dbb7c')); if (late) [[0, -165], [-24, -130]].forEach(([dx, dy]) => fe(c, x + dx, gy + dy * k, 26 * k, 20 * k, 'rgba(176,112,62,0.7)')); });
    rr(c, P.x, gy - 46, P.w, 60, 0, spring ? '#9a9488' : '#7b8394'); c.fillStyle = spring ? '#d9d8c8' : '#c4cbd6'; c.fillRect(594, gy - 60, 92, 76);
    c.fillStyle = snow; c.fillRect(P.x, gy + 8, P.w, P.h); pg(c, [[610, gy + 6], [670, gy + 6], [760, P.y + P.h + 20], [520, P.y + P.h + 20]], spring ? '#c9bd9e' : late ? '#b9a88f' : '#c3ccd9');
    [[578, 1], [702, -1]].forEach(([x, d]) => { rr(c, x - 12, gy - 92, 24, 108, 3, '#59606e'); for (let i = 1; i < 5; i++) ln(c, x + d * (8 + i * 5), gy - 70, x + d * (8 + i * 5), gy + 12, 2, '#2f3542'); });
    if (spring && S.m !== 'fogged') { // another child goes home
      const k = clamp(S.mt / (tune.seeTime * 1.7), 0, 1), x = lerp(690, 640, k), y = lerp(P.y + P.h - 6, gy + 18, k), s = lerp(1, 0.4, k);
      const mv = { moving: 1, face: false, f: -1 };
      person(c, { ...mv, x: x - 46 * s, y, h: 190 * s, ph: state.t * 6, hat: 'bowler', col: { coat: '#8a6a4c', legs: '#4a3d34', skin: '#e8c4aa', hair: '#4a3428', hat: '#4a3d34' } });
      child(c, { x: x + 2 * s, y, h: 104 * s, f: -1, moving: true, ph: state.t * 8, col: { coat: '#c8663f', legs: '#4a3d34', skin: '#efc7ac', hair: '#5b4030' } });
      person(c, { ...mv, x: x + 46 * s, y, h: 180 * s, ph: state.t * 6 + 2, skirt: true, col: { coat: '#a9546a', legs: '#4a3d34', skin: '#e8c4aa', hair: '#6a4630', hat: '' } });
    }
    if (!spring) lonely(c, tune.lonelyWindow * 0.8); else warmLight(c, 640, gy, 330, 0.08, '255,214,130'); // the one season with colour in it is another child's
    if (late || q === 0) snowfall(c, 46, 26, late ? 0.35 : 0.75);
    // the fog, melted where he wiped
    if (!FOGC) { FOGC = document.createElement('canvas'); FOGC.width = FOG_W; FOGC.height = FOG_H; }
    const fg = FOGC.getContext('2d'), im = fg.createImageData(FOG_W, FOG_H);
    for (let i = 0; i < S.fog.length; i++) { im.data[i * 4] = 196; im.data[i * 4 + 1] = 206; im.data[i * 4 + 2] = 220; im.data[i * 4 + 3] = S.fog[i] * 238; }
    fg.putImageData(im, 0, 0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(FOGC, P.x, P.y, P.w, P.h);
    c.restore();
    c.strokeStyle = '#1f242e'; c.lineWidth = 14; c.strokeRect(P.x, P.y, P.w, P.h); ln(c, P.x + P.w / 2, P.y, P.x + P.w / 2, P.y + P.h, 9, '#1f242e'); ln(c, P.x, P.y + P.h * 0.42, P.x + P.w, P.y + P.h * 0.42, 9, '#1f242e');
    rr(c, P.x - 26, P.y + P.h + 6, P.w + 52, 20, 4, '#4b5464');
    if (S.m === 'fogged' && S.cleared < 0.06) invite(c, 640, 290, 150, '235,240,250');
    // the boy, from behind, at the sill; a little taller each time
    const bow = S.m === 'bow' ? near01(S.mt, 0.4, 1.8) : 0, by = 566 - q * 14 + bow * 20;
    const wiping = S.m === 'fogged' && ptr.down && ptr.x > P.x && ptr.x < P.x + P.w && ptr.y > P.y && ptr.y < P.y + P.h;
    inked(() => {
      if (wiping) { band(c, [[700, by + 90], [lerp(700, ptr.x, 0.5) + 50, lerp(by + 70, ptr.y, 0.5) + 30], [ptr.x + 8, ptr.y + 26]], [44, 36, 24], '#5d6676'); fe(c, ptr.x, ptr.y + 10, 17, 18, '#cfa794'); }
      pg(c, [[556, 760], [570, by + 64], [616, by + 48], [664, by + 48], [710, by + 64], [724, 760]], '#5d6676');
      rr(c, 618, by + 40, 44, 34, 10, '#c9a08c'); fe(c, 640, by, 58, 60, '#6b4f39'); fe(c, 584, by + 12, 8, 13, '#c9a08c'); fe(c, 696, by + 12, 8, 13, '#c9a08c');
    });
    lonely(c, tune.lonelyWindow, { pocket: [640, by + 60, 210, 210] });
    coolGrade(c, spring ? 0.15 : 0.35); softVignette(c, 0.5);
  },
  tavern(c, t) {
    const S = sub('tavern'), up = S.m === 'lift' ? ease(clamp(S.mt / tune.liftTime, 0, 1)) : 1, jy = 268 + Math.sin(state.t * 1.4) * 2 + S.sip * -6;
    c.save(); c.translate(0, -(1 - up) * 330); // he looks at the table, then the view comes up by itself
    layer(c, c => {
      c.fillStyle = lin(c, 0, 0, 0, 560, null, '#7a4526', '#c47a32'); c.fillRect(0, -20, W, 620);
      for (let x = 40; x < W; x += 150) rr(c, x, -20, 14, 560, 2, '#56321f'); rr(c, -20, 60, W + 40, 18, 2, '#56321f');
      [[180, 150], [470, 120], [820, 124], [1110, 150]].forEach(([x, y], i) => { ln(c, x, 60, x, y - 20, 3, '#3a2418'); fe(c, x, y, 18, 22, '#ffe2a0'); const r = 210 * flicker(state.t, i); c.fillStyle = rad(c, x, y, 8, r, [[0, 'rgba(255,200,110,0.6)'], [1, 'rgba(255,180,90,0)']]); c.fillRect(x - r, y - r, r * 2, r * 2); });
      // everyone else: warm, loud, together
      for (let i = 0; i < 11; i++) {
        const x = 60 + i * 116, side = i < 5 ? 1 : -1, b = Math.abs(Math.sin(state.t * (2.4 + (i % 3) * 0.5) + i * 1.7)) * (7 + S.drinks * 4), y = 500 - b + (i % 2) * 22, woman = i % 3 === 1;
        if (Math.abs(x - 640) < 120) continue;
        const coat = ['#b5653a', '#a0522e', '#cf8f45', '#94602f', '#b8703a'][i % 5];
        person(c, { x, y: y + 60, h: 300, f: (i % 2 ? 1 : -1) * side, ph: i, skirt: woman, hat: woman ? '' : ['cap', 'bowler', ''][i % 3], face: false, bend: 0, t: state.t, stoop: Math.sin(state.t * 2 + i) * 0.07, col: { coat, legs: '#4a3024', skin: '#f0bf98', hair: '#4a2c1c', hat: '#4a2c1a' } });
        if (i % 2 === 0) { const mx = x + side * 44, my = y - 120 - b * 1.6; band(c, [[x + side * 4, y - 78], [x + side * 34, y - 66], [mx + 10, my + 18]], [22, 19, 15], coat); fe(c, mx + 11, my + 16, 10, 9, '#f0bf98'); rr(c, mx, my, 24, 30, 4, '#e6b552'); rr(c, mx, my - 6, 24, 10, 5, '#fff3d6'); }
      }
    }, tune.dofBlur * 1.1);
    // The room is one warm colour, all of them in it together. John sits in a cold he brought himself, and every
    // drink pushes the warmth further off.
    const far = clamp((S.drinks + S.sip * 0.5) / (tune.drinks + 1), 0, 1), reach = lerp(tune.tavernPocketA, tune.tavernPocketB, ease(far));
    const cold = mixc(HAND, '#98a2ba', tune.lonelyTavern * 0.8), sleeve = mixc('#5a4b3f', '#3d4660', tune.lonelyTavern);
    lonely(c, tune.lonelyTavern * 0.2 * far);
    const g = c.createRadialGradient(640, 420, 60, 640, 420, reach); g.addColorStop(0, 'rgba(22,28,44,0.8)'); g.addColorStop(0.55, 'rgba(22,28,44,0.5)'); g.addColorStop(1, 'rgba(22,28,44,0)'); c.fillStyle = g; c.fillRect(0, 0, W, 720); // the dark he carries with him
    c.save(); inked(() => johnFront(c, 640, jy, 640, S.sip > 0.3 || S.m === 'choke' && S.mt > 0.7 || (state.t % 4.4) < 0.14 ? 1 : 0)); c.restore();
    pg(c, [[-40, 530], [W + 40, 530], [W + 40, 1100], [-40, 1100]], '#4a3022'); rr(c, -40, 526, W + 80, 14, 3, '#6b4630'); for (let i = 0; i < 6; i++) ln(c, i * 260 - 40, 548, i * 270 - 90, 1100, 2, 'rgba(25,14,8,0.4)');
    const bottle = (x, y, r, col) => { c.save(); c.translate(x, y); c.rotate(r); inked(() => { rr(c, -17, -78, 34, 80, 9, col); rr(c, -7, -118, 14, 46, 4, col); rr(c, -14, -52, 28, 26, 2, '#cdbb95'); }); fe(c, -9, -60, 3, 14, 'rgba(255,255,255,0.25)'); c.restore(); };
    bottle(300, 590, 0, '#4d5b45'); bottle(364, 572, 0, '#5a4632'); bottle(430, 640, -1.42, '#4d5b45'); bottle(900, 586, 0, '#3f4f52'); bottle(966, 606, 0, '#4d5b45'); bottle(1010, 666, 1.5, '#5a4632');
    // his hands and the glass
    const gx = lerp(716, 654, S.sip), gy = lerp(606, jy + 62, S.sip);
    inked(() => { band(c, [[536, 470], [500, 560], [566, 604]], [52, 46, 36], SLEEVE); fe(c, 584, 608, 22, 16, HAND); });
    lonely(c, tune.lonelyTavern, { pocket: [640, 430, reach, reach * 0.85] });
    const glass = () => inked(() => { pg(c, [[gx - 17, gy - 34], [gx + 17, gy - 34], [gx + 13, gy + 8], [gx - 13, gy + 8]], 'rgba(214,224,232,0.5)'); pg(c, [[gx - 15, gy - 20 + S.sip * 6], [gx + 15, gy - 20 + S.sip * 6], [gx + 12, gy + 6], [gx - 12, gy + 6]], '#b5722e'); });
    if (S.m !== 'after') warmLight(c, gx, gy - 8, 90, 0.35, '255,160,70'); // the drink is the only warm thing within his reach
    glass(); inked(() => { const ex = lerp(792, 806, S.sip), ey = lerp(562, 520, S.sip); band(c, [[738, 440], [ex, ey]], [54, 46], sleeve); band(c, [[ex + 4, ey + 6], [gx + 30, gy - 2]], [46, 34], sleeve); LOOK.ink = false; fe(c, ex, ey, 24, 24, sleeve); LOOK.ink = true; fe(c, gx + 16, gy - 8, 20, 17, cold); for (let i = 0; i < 3; i++) fe(c, gx - 2, gy - 18 + i * 11, 12, 5.5, cold); });
    if (S.m === 'glass') invite(c, gx, gy - 14, 80);
    if (!isDay2() && S.drinks > tune.drinks - 1 && (S.m === 'glass' || S.m === 'sip' || S.m === 'after')) inked(() => { rr(c, 440, 596, 70, 34, 6, '#e4e0d8'); ln(c, 446, 613, 504, 613, 1.5, '#b9b3a8'); }); // the handkerchief, folded, clean side up
    c.restore();
    softVignette(c, 0.45); if (S.dim) { c.fillStyle = `rgba(8,9,14,${S.dim * 0.8})`; c.fillRect(0, 0, W, H); }
  },
  cloth(c, t) { // the handkerchief: her tulip in the corner, his blood beside it
    const S = sub('tavern'), k = ease(S.fold);
    c.fillStyle = lin(c, 0, 0, 0, H, null, '#4a3022', '#3a2419'); c.fillRect(0, 0, W, H);
    hand(c, 452, 474, 1.15, -0.5, HAND, SLEEVE, { cuff: CUFF, curl: 0.2 }); hand(c, 828, 474, 1.15, Math.PI + 0.5, HAND, SLEEVE, { cuff: CUFF, curl: 0.2, flip: true });
    inked(() => pg(c, [[480, 190], [802, 182], [812, 500], [470, 508]], '#eeebe4', { round: 10 }));
    ln(c, 640, 192, 640, 498, 1.5, 'rgba(150,145,135,0.35)'); ln(c, 482, 346, 806, 342, 1.5, 'rgba(150,145,135,0.35)');
    lonely(c, tune.lonelyTavern); // all grey but her yellow and his red
    ln(c, 762, 478, 762, 448, 3, '#6f8a5c'); pg(c, [[749, 446], [747, 424], [756, 432], [762, 420], [768, 432], [777, 424], [775, 446], [762, 454]], '#e7c24a', { round: 4 });
    const s = near01(t, 0.2, 1.4); [[600, 300, 46], [652, 338, 34], [560, 356, 20], [690, 392, 13], [622, 398, 9], [710, 350, 7]].forEach(([x, y, r], i) => { fe(c, x, y, r * s, r * 0.86 * s, '#9b2a22'); fe(c, x + 3, y + 2, r * 0.6 * s, r * 0.5 * s, '#7c1f1a'); void i; });
    if (k > 0) { // folded over, from the top down
      const y1 = lerp(186, 504, k), lift = Math.sin(k * Math.PI) * 26;
      c.fillStyle = 'rgba(40,24,16,0.25)'; c.fillRect(474, 190, 336, (y1 - 190));
      inked(() => pg(c, [[476 - lift * 0.3, 186 + k * 150], [806 + lift * 0.3, 180 + k * 150], [812 + lift, y1 + 2], [470 - lift, y1 + 6]], '#f7f5ef', { round: 8 }));
    } else if (t > 1.4) invite(c, 640, 210, 130);
    softVignette(c, 0.4);
  },
  house(c, t) {
    const GY = 600, k = clamp(t / tune.houseTime, 0, 1);
    c.save(); camApply(c, 640, 380, 1 + 0.06 * k, W);
    c.fillStyle = lin(c, 0, 0, 0, GY, null, '#161c2c', '#36405a'); c.fillRect(0, 0, W, H); for (let i = 0; i < 30; i++) fe(c, hash(i, 21) * W, hash(i, 22) * 260, 1.4, 1.4, 'rgba(230,236,250,0.6)');
    const homes = [[40, 230], [1010, 250]];
    homes.forEach(([x, w]) => { rr(c, x, 330, w, 280, 2, '#252c3e'); pg(c, [[x - 14, 334], [x + w / 2, 250], [x + w + 14, 334]], '#c3cbdc'); }); // the neighbours
    rr(c, 440, 200, 400, GY - 200, 2, '#4a2f30'); for (let y = 214; y < GY; y += 18) ln(c, 442, y, 838, y, 1, 'rgba(20,12,14,0.35)');
    pg(c, [[410, 214], [520, 78], [770, 92], [872, 206]], '#2b2430'); pg(c, [[508, 92], [520, 76], [770, 90], [784, 104], [700, 112], [600, 100]], '#cfd6e4'); rr(c, 700, 40, 44, 78, 2, '#3a2629'); rr(c, 694, 32, 56, 14, 4, '#dfe5f0');
    [[478, 250], [616, 250], [752, 250], [478, 410], [752, 410]].forEach(([x, y]) => { rr(c, x, y, 62, 84, 3, '#1c1b26'); pg(c, [[x + 4, y + 4], [x + 30, y + 4], [x + 22, y + 80], [x + 4, y + 80]], '#37323f'); pg(c, [[x + 58, y + 4], [x + 32, y + 4], [x + 40, y + 80], [x + 58, y + 80]], '#37323f'); rr(c, x - 4, y + 84, 70, 8, 2, '#c3cbdc'); });
    rr(c, 606, 420, 82, GY - 420, 4, '#1d1517'); fe(c, 674, 520, 4, 4, '#8d7a4a');
    pg(c, [[-20, GY - 8], [W + 20, GY - 8], [W + 20, H + 20], [-20, H + 20]], '#7f8aa5'); pg(c, [[612, GY - 6], [682, GY - 6], [770, H + 20], [520, H + 20]], '#626c86');
    lonely(c, tune.lonelyHouse); // his house gives no light; theirs do
    homes.forEach(([x]) => [0, 1].forEach(i => { const wx = x + 40 + i * 96; rr(c, wx, 400, 46, 56, 3, '#ffc56a'); ln(c, wx + 23, 402, wx + 23, 454, 3, '#7a4f2c'); warmLight(c, wx + 23, 428, 130, 0.5); }));
    homes.forEach(([x, w]) => { c.save(); c.globalCompositeOperation = 'lighter'; pg(c, [[x + 30, GY - 4], [x + w - 40, GY - 4], [x + w, GY + 70], [x - 10, GY + 70]], 'rgba(255,176,90,0.2)'); c.restore(); }); // their light on the snow, stopping short of his gate
    // weeds at the gate, and behind it the tulips, cared for
    for (let i = 0; i < 16; i++) { const side = i < 8, x = side ? 250 + i * 40 : 400 + i * 40 + 20, y = GY + 14 + (i % 3) * 9; ln(c, x, y, x + (i % 2 ? 3 : -3), y - 36, 3, '#51684f'); pg(c, [[x - 9, y - 36], [x - 10, y - 54], [x - 3, y - 47], [x, y - 58], [x + 4, y - 47], [x + 10, y - 54], [x + 9, y - 36]], '#b7a35c', { round: 3 }); }
    const gx = 440; [gx, 842].forEach(x => rr(c, x - 12, 520, 24, 160, 3, '#3a3a44')); for (let x = 60; x < W; x += 26) if (x < gx || x > 850) { ln(c, x, 548, x, 690, 4, '#4a3a36'); fe(c, x, 544, 4, 6, '#5b443c'); } ln(c, 40, 570, gx, 570, 4, '#4a3a36'); ln(c, 842, 570, W, 570, 4, '#4a3a36');
    for (let i = 0; i < 18; i++) { const x = i < 9 ? 70 + i * 40 : 860 + (i - 9) * 44; band(c, [[x, 704], [x + 6 * (i % 2 ? 1 : -1), 670], [x + 18 * (i % 2 ? 1 : -1), 640 + (i % 3) * 8]], [6, 4, 1], '#2d3438'); }
    person(c, { x: lerp(560, 632, k), y: lerp(704, 640, k), h: lerp(190, 160, k), f: 1, ph: t * 3.7, moving: k < 0.9, col: johnCol(0.8), face: true, moustache: true, stoop: tune.johnStoop + 0.1 });
    c.restore(); coolGrade(c, 0.4); snowfall(c, 60, 30, 0.6); softVignette(c, 0.5);
  },
  room(c, t) {
    const S = sub('room'), lit = ease(S.lit), L = S.m === 'lamp';
    c.fillStyle = lin(c, 0, 0, 0, 580, null, '#6d5d57', '#5a4a44'); c.fillRect(0, 0, W, 600); for (let x = 30; x < W; x += 64) { ln(c, x, 0, x, 570, 1.5, 'rgba(40,30,28,0.25)'); for (let y = 60; y < 560; y += 90) fe(c, x + 32, y + (x / 64 % 2) * 40, 5, 7, 'rgba(120,98,88,0.45)'); } // faded paper on the walls
    rr(c, -20, 566, W + 40, 12, 2, '#3a2a24'); pg(c, [[-20, 576], [W + 20, 576], [W + 20, H + 20], [-20, H + 20]], '#4d382c'); for (let i = 0; i < 5; i++) ln(c, -20, 600 + i * 28, W + 20, 600 + i * 28, 1.5, 'rgba(24,14,10,0.4)');
    // the table and the photograph
    rr(c, 200, 470, 260, 16, 3, '#6b4a34'); rr(c, 218, 486, 14, 130, 2, '#573a28'); rr(c, 428, 486, 14, 130, 2, '#573a28'); fe(c, 330, 471, 120, 5, 'rgba(196,186,172,0.5)');
    inked(() => { rr(c, 282, 358, 96, 112, 4, '#a5793f'); rr(c, 292, 368, 76, 92, 2, '#d9cdb2'); });
    fe(c, 315, 404, 11, 13, '#a7967c'); pg(c, [[297, 458], [302, 424], [329, 424], [333, 458]], '#54493f'); fe(c, 344, 408, 10.5, 12, '#b5a58b'); pg(c, [[328, 458], [334, 426], [354, 426], [361, 458]], '#f0e8d4');
    c.fillStyle = rad(c, 330, 406, 4, 34, [[0, 'rgba(226,216,194,0.85)'], [1, 'rgba(226,216,194,0)']]); c.fillRect(294, 372, 72, 66); // the light on the glass hides both faces
    // the cold hearth
    rr(c, 510, 300, 200, 280, 4, '#6a5550'); rr(c, 494, 290, 232, 20, 4, '#4a3630'); rr(c, 546, 400, 128, 178, 8, '#1a1413'); fe(c, 610, 574, 52, 10, '#57504d'); ln(c, 572, 566, 650, 556, 9, '#2e2420'); rr(c, 560, 250, 14, 40, 3, '#8a7a68'); rr(c, 646, 250, 14, 40, 3, '#8a7a68');
    c.strokeStyle = 'rgba(190,190,196,0.35)'; c.lineWidth = 1; [[546, 400, 34], [674, 400, -34]].forEach(([x, y, d]) => { for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x + d * i / 3, y); c.quadraticCurveTo(x + d * i / 8, y + Math.abs(d) * i / 8, x, y + Math.abs(d) * i / 3); c.stroke(); } });
    // the window behind its curtains, her chair, the sewing basket on its arm
    rr(c, 850, 130, 190, 230, 3, '#39445c'); pg(c, [[836, 118], [944, 118], [930, 372], [836, 372]], '#57505a'); pg(c, [[1054, 118], [948, 118], [960, 372], [1054, 372]], '#57505a'); rr(c, 826, 108, 238, 12, 4, '#3a2a24');
    inked(() => { pg(c, [[850, 560], [846, 400], [870, 356], [990, 356], [1014, 400], [1010, 560]], '#7d5a63', { round: 26 }); rr(c, 872, 470, 116, 44, 14, '#8f6a72'); rr(c, 834, 448, 40, 130, 16, '#73525b'); rr(c, 986, 448, 40, 130, 16, '#73525b');
      pg(c, [[980, 446], [1034, 446], [1028, 414], [986, 414]], '#a88452'); pg(c, [[980, 412], [1032, 400], [1034, 410], [984, 420]], '#c09a63'); });
    ln(c, 1000, 408, 1012, 392, 2, '#c8c3b8'); fe(c, 1022, 414, 8, 6, '#d8b64a'); [[890, 366], [930, 362], [960, 366]].forEach(([x, y]) => fe(c, x, y + 6, 26, 5, 'rgba(206,198,190,0.28)')); // dust
    rr(c, 1120, 250, 130, 328, 4, '#3d2a22'); rr(c, 1136, 268, 98, 130, 3, '#48332a'); rr(c, 1136, 416, 98, 140, 3, '#48332a'); fe(c, 1136, 420, 5, 5, '#b08a3a');
    // the lamp in his hand, and how little it lights
    const fl = flicker(state.t), x = S.lx, y = S.ly, R = lerp(50, tune.lampRadius, lit) * (0.96 + 0.05 * fl);
    lonely(c, tune.lonelyRoom, lit > 0 ? { hole: [x, y, R * 0.8] } : {}); // colour only as far as the lamp reaches
    if (L) { hand(c, x + 10, y + 74, 0.8, -1.35, HAND, SLEEVE, { cuff: CUFF, curl: 0.9 }); inked(() => { rr(c, x - 20, y + 22, 40, 22, 6, '#8a6a34'); rr(c, x - 14, y - 30, 28, 54, 12, 'rgba(255,226,160,0.6)'); }); fe(c, x, y, 6, 15 * fl, '#fff0b8'); }
    c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = rad(c, x, y, 10, R, [[0, `rgba(255,190,100,${0.9 * lit})`], [1, 'rgba(255,190,100,0)']]); c.fillRect(0, 0, W, H); c.restore();
    const dk = 0.965, hole = lit > 0 ? rad(c, x, y, R * 0.18, R, [[0, 'rgba(10,12,22,0)'], [0.55, `rgba(10,12,22,${dk * 0.45})`], [1, `rgba(10,12,22,${dk})`]]) : `rgba(10,12,22,${dk})`;
    c.fillStyle = hole; c.fillRect(0, 0, W, H);
    if (!L) { const k = S.strike; ln(c, 228 + k * 40, 530 - k * 26, 256 + k * 40, 508 - k * 26, 4, '#8f7d60'); fe(c, 258 + k * 40, 506 - k * 26, 4, 4, '#a0402c'); inked(() => { rr(c, 232, 520, 34, 22, 5, '#4a3c24'); rr(c, 238, 474, 22, 48, 10, 'rgba(120,130,150,0.35)'); }); invite(c, 250, 505, 110); }
    softVignette(c, 0.3);
    if (S.end) { c.fillStyle = `rgba(10,12,22,${near01(S.end, 0.6, 2) * 0.7})`; c.fillRect(0, 0, W, H); }
  },
  nightbed(c, t) { // the same bed as the morning's, by lamplight
    DAY_DRAW.bed(c, tune.bedRevealTime + tune.eyesOpenAt + t * 0.4);
    lonely(c, tune.lonelyBed, { hole: [826, 300, 240] }); nightGrade(c, 0.35); // her pillow and its tulip keep their colour; his side has none
    warmLight(c, 240, 130, 330 * flicker(state.t), 0.3); softVignette(c, 0.45);
  },
  drawer(c, t) {
    const S = sub('drawer'), L = S.lift, horse = ['horse', 'take', 'hug'].includes(S.m), boxy = ['box', 'takebox', 'wind', 'play', 'still'].includes(S.m), fl = flicker(state.t);
    c.fillStyle = lin(c, 0, 0, 0, H, null, '#4b3527', '#37261c'); c.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) ln(c, 200, 70 + i * 34, 1080, 74 + i * 34, 1.5, 'rgba(20,12,8,0.3)');
    rr(c, 270, 300, 740, 400, 8, '#6f4f38'); rr(c, 292, 320, 696, 400, 6, '#2c1e17'); rr(c, 296, 336, 688, 400, 4, '#5f5348'); // the drawer, lined with old paper
    for (let i = 0; i < 9; i++) ln(c, 300, 360 + i * 40, 980, 356 + i * 40, 1, 'rgba(40,30,26,0.2)');
    const gone = (x, w) => fe(c, x, 520, w, 60, 'rgba(38,28,24,0.28)');
    const diary = (x, y, s, open) => { // brown leather, a dried tulip for a bookmark
      c.save(); c.translate(x, y); c.scale(s, s); fe(c, 8, 12, 100, 122, 'rgba(10,6,4,0.35)');
      inked(() => {
        rr(c, -84, -110, 168, 220, 8, '#54301f'); rr(c, -74, -104, 154, 208, 3, '#e6d7b4');
        for (let i = 0; i < 11; i++) { const w = 60 + hash(i, 3) * 60; c.strokeStyle = 'rgba(82,64,52,0.6)'; c.lineWidth = 1.6; c.beginPath(); for (let q = 0; q <= w; q += 5) { const yy = -82 + i * 16 + Math.sin(q * 0.9 + i) * 2; q ? c.lineTo(-60 + q, yy) : c.moveTo(-60, yy); } c.stroke(); }
        ln(c, 58, 106, 50, 40, 2.5, '#8d8757'); pg(c, [[40, 42], [38, 22], [46, 29], [51, 18], [56, 29], [63, 23], [61, 42], [50, 48]], '#c79f4c', { round: 3 });
        const a = open * 0.95, ww = 168 * Math.cos(a), sk = 40 * Math.sin(a); // the cover, hinged on the left
        pg(c, [[-84, -110], [-84 + ww, -110 - sk], [-84 + ww, 110 + sk * 0.6], [-84, 110]], '#6e4029', { round: 7 });
        pg(c, [[-66, -94], [-84 + ww * 0.9, -94 - sk * 0.9], [-84 + ww * 0.9, 94 + sk * 0.5], [-66, 94]], '#7b4a31', { round: 5 });
        rr(c, -84, -110, 16, 220, 4, '#4a2a1b'); if (open < 0.06) { ln(c, 50, 108, 52, 132, 2.5, '#8d8757'); }
      });
      c.restore();
    };
    const box = (x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); inked(() => { rr(c, -72, -48, 144, 96, 8, '#7a3d2c'); rr(c, -60, -37, 120, 74, 5, '#8d4c37'); fe(c, 0, 0, 24, 24, '#c99b48'); ln(c, 0, 12, 0, -4, 2.5, '#7a3d2c'); fe(c, 0, -7, 6, 7, '#7a3d2c'); rr(c, 70, -7, 20, 14, 3, '#b08a3a'); fe(c, 97, 0, 8, 12, '#b08a3a'); }); c.restore(); };
    if (boxy && L > 0.1) gone(650, 70); else box(650, 530, 1);
    if (horse && L > 0.1) gone(860, 70); else toyHorse(c, 862, 590, 1.05, 0, 0.75);
    if (!horse && !boxy && L > 0.1) gone(430, 80); else diary(430, 530, 0.86, 0);
    if (S.m === 'diary' && t > 0.5) invite(c, 430, 530, 170); if (S.m === 'horse') invite(c, 862, 540, 170); if (S.m === 'box') invite(c, 650, 530, 150);
    if (L > 0.02) {
      c.fillStyle = `rgba(14,9,7,${0.5 * L})`; c.fillRect(0, 0, W, H);
      if (boxy) drawBoxInHands(c, S, L);
      else if (!horse) {
        const x = lerp(430, 640, L), y = lerp(530, 370, L), s = lerp(0.86, 1.6, L), shk = S.m === 'open' && S.over > 0.2 ? Math.sin(state.t * 38) * 1.4 : 0;
        hand(c, x - 160 * L, y + 120 + (1 - L) * 300, 1.35, -0.7, HAND, SLEEVE, { cuff: CUFF, curl: 0.15 });
        diary(x + shk, y, s, S.open);
        const hx = lerp(x + 260, x + 66, S.press), hy = lerp(y + 250, y + 18, S.press); // the hand that will not let it
        hand(c, hx + (1 - L) * 300, hy + (1 - L) * 200 + shk, 1.4, Math.PI + 0.75 - S.press * 0.35, HAND, SLEEVE, { cuff: CUFF, curl: 0.05, flip: true });
        if (S.m === 'open' && S.tries === 0 && S.over === 0) invite(c, x + 100, y, 130); if (S.m === 'rest' && S.mt > 1) invite(c, 430, 560, 150);
      } else {
        const h = ease(S.hug), x = lerp(862, 640, L), y = lerp(590, 450, L) + h * 20, s = lerp(1.05, 2.4, L) * (1 + h * 0.12);
        const w = 40 + h * 60; hand(c, x - 210 + w, y + 10 + (1 - L) * 300, 1.5, -0.35, HAND, SLEEVE, { cuff: CUFF, curl: 0.3 });
        toyHorse(c, x, y, s, 0, 0.75 * (1 - h * 0.7));
        hand(c, x + 220 - w, y + 10 + (1 - L) * 300, 1.5, Math.PI + 0.35, HAND, SLEEVE, { cuff: CUFF, curl: 0.3, flip: true });
        if (S.m === 'hug') invite(c, x, y - 100, 240 * (1 - h) + 60);
        if (h > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rad(c, 640, 360, 10, 200 + h * 620, [[0, `rgba(255,214,140,${h * 0.95})`], [1, 'rgba(255,190,100,0)']]); c.fillRect(0, 0, W, H); c.restore(); }
      }
    }
    if (S.hug < 1) lonely(c, tune.lonelyDrawer * (1 - ease(S.hug)) * (S.m === 'play' ? 1 - near01(S.mt, 0, 1) : 1), ['takebox', 'wind'].includes(S.m) ? { hole: [640, 390, 220 + 380 * S.wind] } : horse ? { hole: [lerp(862, 640, L), lerp(560, 400, L), 260 + 700 * S.hug] } : {}); // the horse still has its colour; held close, it gives it to the room
    c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = rad(c, 300, 120, 20, 800 * fl, [[0, 'rgba(255,190,100,0.35)'], [1, 'rgba(20,24,50,0.55)']]); c.fillRect(0, 0, W, H); c.restore(); softVignette(c, 0.5);
  },
  memory(c, t) { // the same window he waited at, full of sun
    const S = sub('memory'), GY = 600, gl = S.m === 'glow' ? near01(S.mt, 0.5, tune.glowTime) : 0, k = S.warm;
    const come = S.m === 'come' ? near01(S.mt, 0.6, 3.2) : 1, sat = S.m === 'play' || S.m === 'glow' ? 1 : S.m === 'give' ? near01(S.mt, 1.2, 1.9) : 0;
    c.save(); camApply(c, 640, lerp(440, 400, gl), lerp(1.3, 1.12, gl), W);
    c.fillStyle = lin(c, 0, 0, 0, GY, null, '#f0cf93', '#f7e2b8'); c.fillRect(0, 0, W, H); rr(c, -20, 430, W + 40, 150, 0, '#dfae72'); rr(c, -20, 424, W + 40, 12, 2, '#c08a52'); for (let x = 0; x < W; x += 60) ln(c, x, 438, x, 576, 1.5, 'rgba(150,96,50,0.3)');
    const P = { x: 420, y: 110, w: 440, h: 270 }; c.fillStyle = lin(c, 0, P.y, 0, P.y + P.h, null, '#bfe0ea', '#fff6d8'); c.fillRect(P.x, P.y, P.w, P.h); c.save(); c.beginPath(); c.rect(P.x, P.y, P.w, P.h); c.clip(); fe(c, 500, 372, 130, 40, '#a9c97f'); fe(c, 740, 376, 170, 46, '#98bd72'); fe(c, 780, 170, 34, 34, '#fff3c0'); c.restore();
    c.strokeStyle = '#fbf3e0'; c.lineWidth = 14; c.strokeRect(P.x, P.y, P.w, P.h); ln(c, 640, P.y, 640, P.y + P.h, 9, '#fbf3e0'); ln(c, P.x, P.y + 112, P.x + P.w, P.y + 112, 9, '#fbf3e0'); rr(c, P.x - 22, P.y + P.h + 6, P.w + 44, 18, 4, '#fbf3e0');
    rr(c, 120, 300, 190, 14, 3, '#b87f48'); [['#c8452f', 140], ['#4f86a8', 178], ['#e3b23c', 216]].forEach(([q, x]) => rr(c, x, 268, 30, 32, 4, q)); fe(c, 280, 284, 16, 16, '#7ba35c'); rr(c, 980, 290, 190, 14, 3, '#b87f48'); for (let i = 0; i < 6; i++) rr(c, 994 + i * 22, 246 + (i % 2) * 8, 18, 44 - (i % 2) * 8, 2, ['#8c4a3a', '#4f7a6a', '#c98a45'][i % 3]);
    pg(c, [[-20, 578], [W + 20, 578], [W + 20, H + 20], [-20, H + 20]], '#c99258'); for (let i = 0; i < 6; i++) ln(c, -20, 596 + i * 24, W + 20, 596 + i * 24, 1.5, 'rgba(120,74,36,0.35)');
    fe(c, 640, 640, 330, 46, '#b5524a'); fe(c, 640, 640, 290, 37, '#d8905a'); // a round rug
    c.save(); c.globalCompositeOperation = 'lighter'; [[430, 640, 120], [650, 850, 330]].forEach(([a, b, d]) => pg(c, [[a, 120], [b, 120], [b + d, H], [a + d - 60, H]], `rgba(255,214,130,${0.07 + 0.06 * k})`)); c.restore();
    for (let i = 0; i < 26; i++) { const x = 380 + hash(i, 31) * 620 + Math.sin(state.t * 0.4 + i) * 20, y = 150 + (hash(i, 32) * 480 + state.t * 7 * (0.4 + hash(i, 33))) % 480; fe(c, x, y, 1.8, 1.8, 'rgba(255,248,220,0.7)'); }
    const mx = lerp(1120, lerp(752, 850, sat), come), jx = 520, hop = sat && Math.abs(S.rock) > 0.2 ? Math.abs(S.rock) * 5 : 0;
    // the boy, small against the wall, until something is held out to him
    child(c, { x: jx, y: GY + 22 - hop * 0.6, h: 190, f: 1, sit: true, col: BOY_WARM, nod: come < 0.8 ? 1 : Math.max(0, 1 - near01(t, 3, 4)), smile: S.m !== 'come' && S.m !== 'offer', reach: S.m === 'give' ? 0.8 * (1 - sat) : sat * 0.7, lean: sat * S.rock * 0.07 });
    const thaw = S.m === 'come' || S.m === 'offer' ? 0 : near01(S.mt, 0.5, 2) * (S.m === 'give' ? 1 : 0) + (S.m === 'give' ? 0 : 1); // his corner is cold until the horse is in his hands
    lonely(c, tune.lonelyBoy * (1 - thaw), { pocket: [jx - 40, GY - 20, 230, 210] });
    const held0 = S.m === 'come' || S.m === 'offer' || (S.m === 'give' && S.give < 0.02);
    child(c, { x: mx, y: GY + 24 - hop, h: 200, f: -1, girl: true, sit: sat > 0.5, moving: come < 1, ph: t * 8, col: MARY_COL, smile: true, reach: S.m === 'come' ? come * 0.5 : sat ? 0.7 : 1, lean: -sat * S.rock * 0.07 });
    const ox = mx - 96, oy = GY - 16; // held out to him
    const hx = held0 ? ox : lerp(ox, HORSE_AT[0], S.give), hy = held0 ? oy : lerp(oy, HORSE_AT[1] + 26, S.give) - Math.sin(S.give * Math.PI) * 24;
    toyHorse(c, hx, hy, 1.05, S.m === 'play' || S.m === 'glow' ? S.rock : 0, 0);
    if (S.m === 'offer' || (S.m === 'play' && S.swings < 1)) invite(c, hx, hy - 46, 110, '120,96,50');
    c.restore();
    c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = `rgba(255,205,120,${0.25 + gl * 0.4})`; c.fillRect(0, 0, W, H); c.restore();
    const wh = Math.max(1 - near01(t, 0, 2), gl * 0.55); if (wh > 0) { c.fillStyle = `rgba(255,240,205,${wh})`; c.fillRect(0, 0, W, H); }
  },
  sleep(c, t) { // asleep at last, the horse in his arms
    const out = near01(t, tune.sleepTime * 0.6, tune.sleepTime * 0.75);
    state.day.sleepHorse = true; DAY_DRAW.bed(c, tune.bedRevealTime * 0.98); state.day.sleepHorse = false;
    lonely(c, tune.lonelyBed * (0.6 + out * 0.4), { hole: [640, 470, 420] }); nightGrade(c, 0.4 + out * 0.3); warmLight(c, 640, 470, 380, 0.22 * (1 - out * 0.4)); // the warmth is where the horse is
    c.save(); c.globalCompositeOperation = 'lighter'; const fl = flicker(state.t) * (1 - out); c.fillStyle = rad(c, 250, 250, 20, 560, [[0, `rgba(255,170,80,${0.14 * fl})`], [1, 'rgba(255,180,90,0)']]); c.fillRect(0, 0, W, H); c.restore(); if (out) { c.fillStyle = `rgba(8,10,20,${out * 0.45})`; c.fillRect(0, 0, W, H); } softVignette(c, 0.45);
  },
});
