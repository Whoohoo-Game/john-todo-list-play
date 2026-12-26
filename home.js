// PROTOTYPE - NOT FOR PRODUCTION
// Question: If the player carves and every figure comes out identical, and the only gesture offered is brushing Paul's hand away, do they feel John's emptiness and coldness rather than a limited game?
// Date: 2026-12-26
// The end of the chapter (design/levels/chapter-01-flow.md, D3.8a to D3.9d), in the same tables as day1.js:
// her armchair, its dust → the scarf she finished → her hospital bed → the tulips all in flower → the diary opens →
// he makes the list out of her words → her last letter → Mary, far off, and not yet.
// The pictures are in homeart.js.
'use strict';

// Her diary, in her own prose. What stands in braces is a wish: touched, John writes it down in his own words (WISHES, the same order).
const DIARY = [
  'We were married in the spring, and already I want a great deal. I want {a little house, snug and warm, for John and me}. I want {a sewing table of my own}, so that I may make everything we wear. And when we are three, I shall sew {the very first clothes our baby puts on}.',
  'John laughs that I make plans for a child who is not here yet. We shall make {a cradle and small toys with our own hands}. One evening we will go to the quiet valley and {watch the sun go down together}. And we must have {a photograph of all of us}, so that the happy days stay.',
  'Cyan has such cold little feet. He shall have {new socks from me every Christmas}. I think of the orphanage, too. I should like to make {toys enough for every child there}. And once, only once, I should like to {stand in the middle of a field of tulips}.'];
const WISHES = ['A little house for the two of us', 'A sewing table of her own', 'The first clothes for our baby', 'A cradle and toys, made by hand', 'The sunset in the quiet valley', 'A photograph of the family', 'New socks for Cyan every Christmas', 'Toys for the orphanage children', 'A field of tulips'], WISHES_DONE = 4; // the first four came true
const LAST_LETTER = [['My Dearest John,', 'I feel that my life has been truly beautiful and blessed, for in this lifetime, I had the fortune of meeting you and falling in love with you. I once believed we would have all the time in the world. Time to grow old together in our little home, to watch the tulips bloom each spring, and to spend our quiet days side by side.', 'But perhaps, life was never meant to grant me so much time.'],
  ['Do not hurry to find me, John. Live a long and happy life. Continue to do the things that bring you happiness. Find joy in the little things, cherish each passing day, and never stop living.', 'And if, one day, we are reunited, I hope you will tell me of all the beautiful things you have seen, and all the wonderful moments you have lived.', 'I shall be waiting for you.', 'Forever yours,', 'Mary']]; // the novel's own words

// The room, side on: her chair at x (where whoever sits has the hips), the ground, where he stands to sit, and where he stands at the window.
const PARLOUR = { x: 440, y: 634, h: 300, stand: 524, pane: 664 };
const LEAF = { x: 640, y: 82, w: 470, h: 556 }; // an open book: its spine, and the size of one page
const SHEET = { x: 668, y: 104, w: 418, h: 510, top: 104, gap: 44 }; // his own paper, laid on the right-hand page
const boxAt = i => [SHEET.x + 34, SHEET.y + SHEET.top + i * SHEET.gap];
const SEW_AT = [[-92, 96], [-92, 10], [-54, -128], [54, -128], [92, 10], [92, 96]]; // where the soldier is still to be sewn down
const flows = new Map();
// Words set in lines: [text, x, y, wish or -1, width]. Text in braces belongs to the next wish.
function flow(c, key, str, font, width, lead) {
  if (flows.has(key)) return flows.get(key); c.font = font; const out = [], sp = c.measureText(' ').width; let x = 0, y = 0, n = -1, on = false;
  str.split(' ').forEach(w => { if (w[0] === '{') { on = true; n++; } const end = w.includes('}'), t = w.replace(/[{}]/g, ''), m = c.measureText(t).width; if (x + m > width) { x = 0; y += lead; } out.push([t, x, y, on ? n : -1, m]); x += m + sp; if (end) on = false; });
  out.lines = y / lead + 1; flows.set(key, out); return out;
}
const PROSE = { x: 212, y: 150, w: 376, lead: 38 }, proseFont = () => `italic 25px ${FONT}`;
const wishWords = p => flow(ctx, 'd' + p, DIARY[p], proseFont(), PROSE.w, PROSE.lead);

Object.assign(SUB, {
  home: () => ({ m: 'enter', x: -70, ph: 0, dust: 1, up: 0, j: null, bow: 0 }),
  dust: () => ({ m: 'wipe', hx: 640, hy: 420, way: 0, left: 1, cells: null, mask: null, fresh: [], puffs: [] }),
  scarf: () => ({ m: 'watch', j: null }),
  sew: () => ({ m: 'in', n: 0, pull: 0 }),
  farewell: () => ({ m: 'give', k: 0, i: 0, nt: 1 }),
  tulips: () => ({ k: 0 }),
  pages: () => ({ m: 'still', n: 0, k: 0, calm: 0 }),
  wishes: () => ({ m: 'read', page: 0, turn: 0, got: [], w: 0, tick: [0, 0, 0, 0], view: 0 }),
  lastpage: () => ({ m: 'read', blur: 0, shut: 0, tears: [] }),
  faraway: () => ({ m: 'sit', x: PARLOUR.stand, r: 0, sum: 0, see: 0, j: null, bow: 1 }),
});
['home', 'dust', 'scarf', 'sew', 'farewell', 'tulips', 'pages', 'wishes', 'lastpage', 'faraway'].forEach(n => { DAY1_FRAME[n] = FRAME_BIG; });
Object.assign(DAY1_SOUND, { home: quiet(0.2), dust: quiet(0.12), scarf: quiet(0.06), sew: quiet(0.04), farewell: quiet(0.05), tulips: quiet(0.06), pages: quiet(0.08), wishes: quiet(0.06), lastpage: quiet(0.04), faraway: quiet(0.12) });

const walkSteps = S => { if (state.t - (S.st || 0) > 0.62) { S.st = state.t; sfx('step'); } };
Object.assign(DAY1, {
  // D3.8a: home at the end of the day, the diary under his hand. He goes to her chair, and nobody has sat in it since.
  home(dt, D) {
    const S = sub('home'); S.mt += dt; S.moving = false;
    if (S.m === 'enter') { S.x = Math.min(PARLOUR.stand, S.x + dt * tune.homePace); S.moving = S.x < PARLOUR.stand; if (S.moving) { S.mt = 0; walkSteps(S); } else if (S.mt > 1.9) cut('dust'); } // he stops, and turns to it
    else if (S.m === 'sit') { if (S.mt > 1.9 && !S.cr) { S.cr = true; sfx('creak'); } S.up = near01(S.mt, 3.4, 5); if (S.mt > tune.chairLook) startTrans('scarf', 'fade'); }
    RIG.parlour(S, dt);
  },
  // The dust: it goes where the hand goes, and nowhere else.
  dust(dt, D) {
    const S = sub('dust'); S.mt += dt; const G = S.cells || (S.cells = Array.from({ length: 112 }, () => 1)), rub = (x, y) => { S.hx = clamp(x, 330, 950); S.hy = clamp(y, 150, 640); S.fresh.push([S.hx, S.hy]);
      G.forEach((q, i) => { if (q && dist(S.hx, S.hy, 385 + (i % 14) * 39, 180 + Math.floor(i / 14) * 58) < tune.dustBrush) G[i] = 0; });
      if (state.t - (S.sw || 0) > 0.3) { S.sw = state.t; sfx('wipe'); for (let i = 0; i < 5; i++) S.puffs.push([S.hx + rng() * 80 - 40, S.hy + rng() * 30 - 20, rng() * 40 - 10, -20 - rng() * 40, 1]); } };
    S.puffs.forEach(p => { p[0] += p[2] * dt; p[1] += p[3] * dt; p[4] -= dt * 0.45; }); S.puffs = S.puffs.filter(p => p[4] > 0);
    if (S.m === 'wipe') {
      if (S.mt > 0.5) { for (const [a, b, x, y] of ptr.segs) { const n = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / 24)); for (let i = 1; i <= n; i++) rub(lerp(a, x, i / n), lerp(b, y, i / n)); }
        if (down.has('Space')) { S.way += dt * tune.keyDrag / 560; const row = Math.floor(S.way), u = S.way - row; rub(lerp(370, 910, row % 2 ? 1 - u : u), 190 + (row % 6) * 82); } }
      S.left = G.reduce((a, b) => a + b, 0) / G.length; if (S.left < 0.16) mode(S, 'clean');
    } else if (S.mt > 1.8) { const H = sub('home'); H.dust = 0; mode(H, 'sit'); cut('home'); }
  },
  // D3.8b: the same chair, years ago. She is ill, and the scarf is nearly done.
  scarf(dt, D) {
    const S = sub('scarf'); S.mt += dt; RIG.beside(S, dt);
    if (S.m === 'watch') { if (S.mt > tune.scarfLook) cut('sew'); }
    else if (S.m === 'wrap') { if (S.mt > 0.4 && !S.sw) { S.sw = true; sfx('swish'); } if (S.mt > 2.6 && !S.sung) { S.sung = true; music('warm', 1, tune.musicVol); } if (S.mt > tune.scarfWrap) startTrans('farewell', 'fade'); }
  },
  sew(dt, D) { // each stitch: the needle goes in by itself, and a drag draws the thread through
    const S = sub('sew'); S.mt += dt;
    if (S.m === 'in') { if (S.mt > 0.45) mode(S, 'pull'); }
    else if (S.m === 'pull') { S.pull = Math.min(1, S.pull + dragged(dt) / tune.sewDrag); if (S.pull >= 1) { S.n++; S.pull = 0; sfx('stitch'); music('warmNote', S.n); events.push({ type: 'stitch', n: S.n }); mode(S, S.n >= SEW_AT.length ? 'done' : 'in'); } }
    else if (S.mt > 1.7) { mode(sub('scarf'), 'wrap'); cut('scarf'); }
  },
  // D3.8c: she gives him the diary. Then only her hand, for as long as he holds it, until hers lets go.
  farewell(dt, D) {
    const S = sub('farewell'); S.mt += dt; S.nt -= dt;
    if (S.nt <= 0 && S.m !== 'gone') { const [m, b] = WALTZ[S.i++ % WALTZ.length], slow = 0.55 + S.k * 1.3; S.nt += b * slow; music('boxNote', m - 12, b * slow, tune.musicVol * (0.8 - 0.55 * S.k)); } // the waltz runs down with her
    if (S.m === 'give') { if (S.mt > 1.6 && !S.pp) { S.pp = true; sfx('pat'); } if (S.mt > tune.farewellLook) { mode(S, 'hold'); cutFlash(); } }
    else if (S.m === 'hold') { S.grip = clamp((S.grip || 0) + (held() ? dt / 0.5 : -dt / 0.8), 0, 1); if (held() && S.mt > 0.4) S.k = Math.min(1, S.k + dt / tune.handHold); if (S.k >= 1) mode(S, 'gone'); }
    else if (S.mt > tune.handStill) startTrans('tulips', 'fade');
  },
  tulips(dt, D) {
    const S = sub('tulips'); S.k = near01(D.t, 0.8, 0.8 + tune.tulipsOpen); if (D.t > 1 && !S.sung) { S.sung = true; music('warm', 0, tune.musicVol * 0.8); }
    if (D.t > tune.tulipsOpen + 3.4) startTrans('pages', 'fade');
  },
  // D3.9a: the gesture that failed on two nights. His hands shake as before, and this time the cover turns.
  pages(dt, D) {
    const S = sub('pages'); S.mt += dt;
    if (S.m === 'still') { if (S.mt > 1.4) mode(S, 'turn'); }
    else if (S.m === 'turn') { // pulled to the left it follows; let go too soon it falls shut again
      let d = 0; for (const [a, , x] of ptr.segs) d += a - x; if (down.has('Space') || down.has('ArrowLeft')) d += tune.keyDrag * dt; d = clamp(d, -90, 90);
      const need = S.n ? tune.leafDrag : tune.coverDrag, was = S.k; if (held() || down.has('ArrowLeft')) S.k = clamp(S.k + d / need, 0, 1); else S.k = clamp(S.k + (S.k > 0.5 ? dt * 1.6 : -dt * 0.9), 0, 1);
      if (S.k > 0.04 && was <= 0.04) sfx(S.n ? 'paper' : 'creak'); if (S.n === 0) S.calm = Math.max(S.calm, S.k);
      if (S.k >= 1) { S.n++; S.k = 0; sfx('pat'); events.push({ type: 'leaf', n: S.n }); if (S.n > 2) { music('warmNote', 0); mode(S, 'found'); } else mode(S, 'turn'); }
    } else if (S.mt > tune.tulipLook) cut('wishes');
  },
  // D3.9b: her pages on the left, his paper on the right. A wish touched is a line in his own hand; then he ticks what came true.
  wishes(dt, D) {
    const S = sub('wishes'); S.mt += dt; const key = pressed('Space') || pressed('Enter');
    if (S.m === 'read') {
      if (S.got.length && S.w < 1) { const was = S.w; S.w = Math.min(1, S.w + dt / tune.wishWrite); if (Math.floor(was * 5) !== Math.floor(S.w * 5)) sfx('pen'); }
      else if (S.got.length === (S.page + 1) * 3) { if (S.page < 2) { mode(S, 'leaf'); sfx('paper'); } else mode(S, 'sheet'); }
      else if (S.mt > 0.5) {
        const free = [0, 1, 2].map(i => S.page * 3 + i).filter(i => !S.got.includes(i)); let hit = key ? free[0] : -1;
        if (ptr.tapped) for (const [, x, y, n, w] of wishWords(S.page)) if (n >= 0 && free.includes(S.page * 3 + n) && ptr.x > PROSE.x + x - 14 && ptr.x < PROSE.x + x + w + 14 && Math.abs(ptr.y - PROSE.y - y) < PROSE.lead * 0.62) hit = S.page * 3 + n;
        if (hit >= 0) { S.got.push(hit); S.w = 0; music('warmNote', S.got.length); events.push({ type: 'wish', i: hit }); }
      }
    } else if (S.m === 'leaf') { S.turn = near01(S.mt, 0.3, 1.3); if (S.mt > 1.4) { S.page++; S.turn = 0; mode(S, 'read'); } }
    else if (S.m === 'sheet') { S.view = near01(S.mt, 0.4, 1.9); if (S.mt > 2.2) mode(S, 'tick'); }
    else if (S.m === 'tick') {
      S.tick.forEach((q, i) => { if (q) S.tick[i] = Math.min(1, q + dt / 0.35); });
      const free = [0, 1, 2, 3].filter(i => !S.tick[i]); let hit = key && S.mt > 0.3 ? free[0] : -1; if (ptr.tapped) { const [px, py] = sheetPoint(ptr.x, ptr.y); free.forEach(i => { const [bx, by] = boxAt(S.got.indexOf(i)); if (Math.abs(py - by) < SHEET.gap / 2 && px > bx - 40 && px < SHEET.x + SHEET.w) hit = i; }); }
      if (hit >= 0) { S.tick[hit] = 0.01; S.mt = 0; sfx('pen'); music('warmNote', 4 + hit); events.push({ type: 'tick', i: hit }); }
      if (!free.length && S.mt > tune.listLook) startTrans('lastpage', 'fade'); // five are left open
    }
  },
  // D3.9c: the last page answers the paper he signed.
  lastpage(dt, D) {
    const S = sub('lastpage'); S.mt += dt;
    if (S.m === 'read') { if (S.mt > tune.lastRead && act()) mode(S, 'tears'); } // nothing hurries whoever reads it; the words blur only when they are done
    else if (S.m === 'tears') { S.blur = near01(S.mt, 0.4, 3.4); const n = S.tears.length; if (n < 4 && S.mt > 0.5 + n * 0.8) { S.tears.push([[395, 430], [868, 250], [500, 560], [780, 470]][n].concat(state.t)); sfx('pat'); } if (S.mt > tune.tearTime) { mode(S, 'close'); sfx('paper'); } }
    else { S.shut = near01(S.mt, 0.1, 1.5); if (S.mt > 1.45 && !S.th) { S.th = true; sfx('thudSoft'); } if (S.mt > 2.2) startTrans('faraway', 'fade'); }
  },
  // D3.9d: she is there, and she is far. However long he reaches, the hand gets nearer and never arrives.
  faraway(dt, D) {
    const S = sub('faraway'); S.mt += dt; S.moving = false; S.see = near01(D.t, 2.6, 6);
    if (S.m === 'sit') { S.bow = 1 - near01(S.mt, 1.4, 3); if (S.mt > tune.maryLook) { mode(S, 'rise'); sfx('creak'); } }
    else if (S.m === 'rise') { if (S.mt > 1.7) mode(S, 'go'); }
    else if (S.m === 'go') { S.x = Math.min(PARLOUR.pane, S.x + dt * tune.homePace * 1.15); S.moving = S.x < PARLOUR.pane; if (S.moving) walkSteps(S); else if (S.mt > 0.8) mode(S, 'reach'); }
    else if (S.m === 'reach') { S.sum += dragged(dt); const to = held() ? 1 - Math.exp(-S.sum / tune.reachDrag) : S.r * 0.6; S.r += (to - S.r) * Math.min(1, dt * 2); if (!held()) S.sum *= 1 - dt * 0.5; S.time = (S.time || 0) + (held() ? dt : 0); if (S.time > tune.reachTime && S.r > 0.7) mode(S, 'notyet'); }
    else { S.r *= 1 - Math.min(1, dt * 1.4); S.bow = near01(S.mt, 1.6, 2.8) * (1 - near01(S.mt, 5.4, 6.8)); if (S.mt > 5.6 && !S.mus) { S.mus = true; music('release', tune.musicVol); } if (S.mt > tune.notYet) { scene = 'results'; state.t = 0; events.push({ type: 'end' }); } } // he looks down at the diary, and up again
    RIG.parlour(S, dt);
  },
});
const sheetView = () => { const v = sub('wishes').view; return { z: lerp(1, 1.12, v), x: lerp(640, SHEET.x + SHEET.w / 2, v), y: lerp(360, SHEET.y + SHEET.h / 2, v) }; };
const sheetPoint = (x, y) => { const v = sheetView(); return [(x - W / 2) / v.z + v.x, (y - H / 2) / v.z + v.y]; }; // from the page to the paper
