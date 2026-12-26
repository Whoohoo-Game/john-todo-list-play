// PROTOTYPE - NOT FOR PRODUCTION
// Plays the skeleton of rigdata.js. Every bone keeps its length. A foot that stands is fixed to the ground and the body travels over
// it; the hips ride as high as the standing legs let them; arms, coat, head and can follow a little late. One body in a pose is j
// (make, then step once a frame); draw only reads what step has left in j.p, so drawing twice in one frame changes nothing.
// person() and child() (people.js) come here: body(o) finds the body that goes with o.id, moves it on by the time since it was last
// drawn, and works out the walk from how far he really went. Without an id he has no memory: a pose, held. tune.rig 0: the old drawings.
'use strict';
const RIG = (() => {
  const { flat, light, smooth, poly, ell, line, limb, mix } = PAINT, L = PAINT.lin;
  const BONES = Object.fromEntries(Object.entries(RIG_DATA.skeletons).map(([n, k]) => { const l = Object.fromEntries(k.bones.map(b => [b[0], b[2]])); return [n, { size: k.size, TH: l['thigh.near'], SHIN: l['shin.near'], UP: l['upperArm.near'], FORE: l['foreArm.near'], BALL: l['foot.near'], AN: k.ankle, HEEL: k.heel, TOE: k.toe, spine: l.spine, chest: l.chest, neck: l.neck, head: l.head }]; }));
  const add = (p, a, l) => [p[0] + Math.sin(a) * l, p[1] - Math.cos(a) * l], mixp = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; // up along a bone; between two points
  function make(who, x, y, h, dir) { const d = RIG_DATA.people[who], b = BONES[d.skeleton], s = h / b.size; return { d, b, s, x, y, turn: dir, sp: {}, ph: 0, walking: false, t: 0, landed: 0, feet: d.rest.map(r => ({ x: x + dir * r * s, lift: 0, pitch: 0, sw: false, su: 1, from: 0 })) }; }
  function follow(j, k, goal, w, dt) { const q = j.sp[k]; if (!q) { j.sp[k] = [goal, 0]; return goal; } q[1] += (w * w * (goal - q[0]) - 2 * w * q[1]) * dt; q[0] += q[1] * dt; return q[0]; }
  // Two bones from a to b; side 1 bends to the front (a knee), -1 to the back (an elbow). A goal out of reach is brought nearer.
  function two(a, b, l1, l2, side) {
    let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 0.001; const D = clamp(d, Math.abs(l1 - l2) + 2, (l1 + l2) * 0.995); dx /= d; dy /= d;
    const m = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - m * m)); return [[a[0] + dx * m + dy * h * side, a[1] + dy * m - dx * h * side], [a[0] + dx * D, a[1] + dy * D]];
  }
  function ankleOf(b, X, f) { // the boot rolls over its ball as the heel comes up, and over its heel as it lands
    const pv = f.pitch >= 0 ? b.BALL : -b.HEEL, C = Math.cos(f.pitch), S = Math.sin(f.pitch); return [X + pv - pv * C + b.AN * S, -f.lift - pv * S - b.AN * C];
  }
  // g: { x, turn 1..-1, pose, hip [x, y] on the page and seat 0..1, near/far { at [x, y] on the page, k 0..1 }, tilt, load, y, s, v: his speed if it is not all sideways, kneel 0..1, work 0..1, drop: a child sitting down 0..1 }
  function step(j, dt, g) {
    const { d, b } = j, w = d.w, { TH, SHIN, UP, FORE } = b; if (g.s) j.s = g.s; if (g.y != null) j.y = g.y;
    const s = j.s, sg = g.turn < 0 ? -1 : 1, dx = g.x - j.x, went = dt > 0 ? dx * sg / dt / s : 0, v = Math.max(0, g.v ?? went); if (g.v != null) j.feet.forEach(f => { f.x += dx - sg * v * dt * s; f.from += dx - sg * v * dt * s; }); j.x = g.x; j.turn = g.turn; j.t += dt; j.landed = 0;
    const dir = g.turn < 0 ? -1 : 1, m = follow(j, 'go', clamp(v / d.full, 0, 1), 7, dt), stride = 2 * d.step * (0.62 + 0.38 * m) * clamp(Math.sqrt(v / d.pace), 1, 1.26), swg = j.swg = follow(j, 'swg', lerp(d.swing, 0.5, clamp(v / d.pace - 1, 0, 1)), 5, dt), loc = q => (q - j.x) * dir / s, on = v > 3;
    if (on && !j.walking) { j.walking = true; j.ph = loc(j.feet[0].x) <= loc(j.feet[1].x) ? 0 : 0.5; j.feet.forEach(f => { f.su = 1; f.sw = false; }); }
    if (!on && j.walking) { j.walking = false; j.feet.forEach(f => { if (f.sw) { f.from = f.x; f.l0 = f.lift; f.su = 0; f.sw = false; f.g0 = f.up || 0; } }); }
    const pitch = [0, 0];
    if (j.walking) {
      j.ph = (j.ph + v * dt / stride) % 1;
      j.feet.forEach((f, i) => { const p = (j.ph + i * 0.5) % 1;
        if (p < swg) { if (!f.sw) { f.sw = true; f.from = f.x; f.p0 = f.pitch; f.g0 = f.up || 0; } const u = p / swg, land = j.x + dir * s * ((swg - p) + (1 - swg) * 0.5) * stride; f.x = lerp(f.from, land, ease(u)); f.to = land; f.u = u; f.lift = Math.sin(Math.PI * u) * d.lift * (0.5 + 0.5 * m); pitch[i] = lerp(f.p0, d.strike, ease(u)); }
        else { if (f.sw) { f.sw = false; f.lift = 0; j.landed++; } const q = (p - swg) / (1 - swg); pitch[i] = q < 0.14 ? d.strike * (1 - q / 0.14) : q > 0.58 ? d.toeOff * ease((q - 0.58) / 0.42) * m : 0; } });
    } else { // he has stopped: the foot in the air comes down, then the one left behind is brought up
      const rest = i => j.x + dir * s * d.rest[i], busy = j.feet.find(f => f.su < 1);
      if (!busy) { const i = j.feet.map((f, n) => [Math.abs(f.x - rest(n)), n]).sort((a, b) => b[0] - a[0])[0]; if (i[0] > 0.035 * b.size * s) { const f = j.feet[i[1]]; f.from = f.x; f.l0 = 0; f.su = 0; f.g0 = f.up || 0; } }
      j.feet.forEach((f, i) => { if (f.su < 1) { f.su = Math.min(1, f.su + dt / d.settle); f.x = lerp(f.from, rest(i), ease(f.su)); f.to = rest(i); f.u = f.su; f.lift = lerp(f.l0, 0, f.su) + Math.sin(Math.PI * f.su) * d.lift * 0.8; if (f.su >= 1) { f.lift = 0; j.landed++; } } });
    }
    j.feet.forEach((f, i) => { f.pitch = follow(j, 'pitch' + i, pitch[i], 34, dt); });
    // the hips: between the feet, as high as the standing legs reach
    const P = k => follow(j, k, g.pose[k], w.body, dt), lean = P('lean') , curl = P('curl'), crouch = P('crouch'), F = Math.cos(2 * Math.PI * (j.ph - swg)) * m, seat = g.seat || 0;
    const hx0 = d.sway * Math.sin(4 * Math.PI * j.ph) * m * 0.5 - Math.max(0, lean - 0.35) * 14 * (1 - (g.kneel || 0)), K = g.kneel || 0, dr = g.drop || 0, an = j.feet.map(f => ankleOf(b, loc(f.x), f)), leg = (TH + SHIN) * 0.98;
    if (g.ground) j.feet.forEach((f, i) => { // stairs: a foot stands on its own tread, and is lifted over the edge of the next
const up = x => (j.y - g.ground(x)) / s; f.up = f.sw || f.su < 1 ? lerp(f.g0 || 0, up(f.to), ease(Math.min(1, f.u * 1.7))) : up(f.to ?? f.x); an[i][1] -= f.up; });
    an.forEach((a, i) => { const k = K && near01(K, i ? 0 : 0.35, i ? 0.65 : 1); if (k) an[i] = mixp(a, [-33 - i * 3, -5], k); if (dr) an[i] = mixp(a, [(g.out ?? 22) + i * 2, g.out ? -6 : -4], dr); }); // kneeling, the toes go back; a child sits down with its legs out
    let top = d.hip - crouch - d.dip * m * (0.5 + 0.5 * Math.cos(4 * Math.PI * (j.ph - swg))); j.feet.forEach((f, i) => { if (!f.sw) top = Math.min(top, Math.sqrt(Math.max(leg * leg * 0.07, leg * leg - (an[i][0] - hx0) ** 2)) - an[i][1]); });
    top = lerp(lerp(top, 43, K), g.out ? 12 : 7, dr); const hy = follow(j, 'hip', top, w.hip, dt); if (hy > top + 1.2 && dt > 0) j.sp.hip[0] = top + 1.2; let hip = [hx0 - dr * 3, -Math.min(hy, top + 1.2)]; if (seat > 0) hip = mixp(hip, [loc(g.hip[0]), (g.hip[1] - j.y) / s], seat);
    const breath = Math.sin(j.t * 1.5) * 0.012 * (1 - m), a1 = lean * 0.75, a2 = lean + curl + breath, mid = add(hip, a1, b.spine), sh = add(mid, a2, b.chest);
    const hd = follow(j, 'head', g.pose.head + a2 * 0.3 + Math.sin(4 * Math.PI * j.ph) * 0.03 * m, w.head, dt), neck = add(sh, a2 * 0.8 + 0.12, b.neck), head = add(neck, hd * 0.7 + 0.1, b.head);
    const legs = an.map((a, i) => { const h = [hip[0] + (i ? -1 : 1) * 1.2 * F, hip[1]], [kn, end] = two(h, a, TH, SHIN, 1); return { h, kn, an: end, pitch: j.feet[i].pitch + 1.25 * (K && near01(K, i ? 0 : 0.35, i ? 0.65 : 1)) - 0.9 * dr, th: Math.atan2(kn[0] - h[0], kn[1] - h[1]) }; });
    // the arms hang and swing against the legs, the forearm later than the upper arm; a hand with something to do leaves the swing for it
    const wk = g.work || 0, arm = (n, sg, o, amp) => { const wag = Math.sin(j.t * 7 + sg) * 0.16 * wk, Q = d.side && d.side[n === 'N' ? 'near' : 'far'], S = Q ? [sh[0] - sg * d.shoulders * F * 0.5 + Math.cos(a2) * Q[0] - Math.sin(a2) * Q[1], sh[1] + Math.sin(a2) * Q[0] + Math.cos(a2) * Q[1]] : [sh[0] - sg * d.shoulders * F, sh[1] + 1.5], A = follow(j, 'up' + n, -sg * F * amp + lean * 0.25 + wk * 0.9 + wag, w.arm, dt), B = follow(j, 'fo' + n, -sg * F * amp * 1.25 + lean * 0.25 + wk * 1.7 + wag * 1.6 + d.elbow * (amp < d.armSwing ? 0.4 : 1), w.fore, dt);
      let to = [S[0] + Math.sin(A) * UP + Math.sin(B) * FORE, S[1] + Math.cos(A) * UP + Math.cos(B) * FORE]; const k = follow(j, 'k' + n, o ? o.k : 0, 11, dt); if (o) { const q = [loc(o.at[0]), (o.at[1] - j.y) / s]; if (k < 0.05) { j.sp['ax' + n] = [q[0], 0]; j.sp['ay' + n] = [q[1], 0]; } j['at' + n] = [follow(j, 'ax' + n, q[0], 24, dt), follow(j, 'ay' + n, q[1], 24, dt)]; } if (k > 0.002 && j['at' + n]) to = mixp(to, j['at' + n], clamp(k, 0, 1)); const [el, hand] = two(S, to, UP, FORE, -1); return { S, el, hand }; };
    const near = arm('N', 1, g.near, g.load ? d.armLoaded : d.armSwing), far = arm('F', -1, g.far, d.armSwing);
    const ths = legs.map(l => l.th), hemF = follow(j, 'hemF', Math.max(...ths) + 0.05, w.coat, dt), hemB = follow(j, 'hemB', Math.min(...ths) - 0.05, w.coat, dt);
    const can = follow(j, 'can', (g.tilt || 0) + (g.tilt ? 0 : -F * 0.07), w.can * (g.tilt ? 2 : 1), dt);
    const fx = j.feet.map(f => loc(f.x)), skF = follow(j, 'skF', Math.max(17, Math.max(...fx) + 9), w.coat * 1.6, dt), skB = follow(j, 'skB', Math.min(-17, Math.min(...fx) - 7), w.coat * 1.6, dt);
    j.p = { drop: g.out ? dr : 0, dir, wide: 0.6 + 0.4 * Math.abs(g.turn), tilt: g.lie || 0, F, skF, skB, hip, mid, sh, a1, a2, neck, head, hd, legs, near, far, hemF, hemB, can };
  }
  const page = (j, q) => { const X = q[0] * j.p.dir * j.p.wide * j.s, Y = q[1] * j.s, C = Math.cos(j.p.tilt), S = Math.sin(j.p.tilt); return [j.x + X * C - Y * S, j.y + X * S + Y * C]; };
  function wear(c, j, fn) { c.save(); c.translate(j.x, j.y); c.rotate(j.p.tilt); c.scale(j.p.dir * j.p.wide * j.s, j.s); PAINT.on(c, 1, fn); c.restore(); }
  // o: { col, h, moustache, face, ... } as for person(); held(hand on the page, tilt) draws what is in his near hand
  function draw(c, j, o, held) {
    const p = j.p, k = o.col, coat = hex6(k.coat), legs = hex6(k.legs), skin = hex6(k.skin), hair = hex6(k.hair), cold = !!k.john, chill = cold || k.cool, hat = o.hat ?? (cold ? 'cap' : ''), hc = hex6(k.hat || k.coat), { BALL, AN, HEEL, TOE } = j.b, H = p.hip;
    const ash = !!k.ash, dark = ash ? mix(coat, '#22262d', 0.3) : mix(coat, cold ? '#1d2731' : '#2a1a26', 0.42), lit = ash ? mix(coat, '#e6ebef', 0.15) : chill ? mix(coat, '#a9c6d5', cold ? 0.55 : 0.38) : mix(coat, '#ffd08a', 0.36), skD = ash ? mix(skin, '#4a515b', 0.24) : chill ? mix(skin, '#6d8290', 0.5) : mix(skin, '#a04a34', 0.3), shirt = k.shirt ? hex6(k.shirt) : cold ? '#b9c2c6' : mix(skin, '#f4f1ea', 0.6);
    const her = o.lady && o.young ? PEOPLE.mary.cols(k, o.ill) : null, on = fn => wear(c, j, fn), fx = (p.legs[0].an[0] + p.legs[1].an[0]) / 2, W3 = o.skirt ? [5.4, 4.6, 3.4] : [6.2, 5.1, 3.9];
    const boot = (l, col) => { c.save(); c.translate(l.an[0], l.an[1]); c.save(); c.rotate(l.pitch); flat(smooth([[-HEEL, -4, 1], [4, -4], [BALL + 1, 1], [BALL + 1, AN + 2, 1], [-HEEL, AN + 2, 1]]), col); c.restore(); const C = Math.cos(l.pitch), S = Math.sin(l.pitch), b = [BALL * C - AN * S, BALL * S + AN * C]; c.translate(b[0], b[1]); c.rotate(l.pitch > 0.9 ? l.pitch - 0.9 : Math.min(0, l.pitch)); flat(smooth([[-2.5, -5.4], [2, -5], [TOE - BALL + 1, -1.4], [TOE - BALL + 1, 2, 1], [-2.5, 2, 1]]), col); c.restore(); };
    const leg = (l, q, b) => { boot(l, b); if (o.skirt) return; flat(limb([[...l.kn, 6.1], [...mixp(l.kn, l.an, 0.45), 5.6], [...l.an, 4]], 1), q); flat(limb([[...l.an, 4], [l.an[0], l.an[1] + 1, 4]]), q); flat(limb([[...l.h, 8.8], [...mixp(l.h, l.kn, 0.5), 7.6], [...l.kn, 6.1]]), q); flat(ell(l.kn[0], l.kn[1], 6.1, 6.1), q); flat(ell(l.h[0], l.h[1], 8.6, 8.6), q); };
    const arm = (a, q, sk, shade) => { if (her) { PEOPLE.mary.arm(a.S, a.el, a.hand, her, !shade); return; } const parts = PAINT.armParts(a.S, a.el, a.hand, W3); parts.forEach(t => flat(t, q)); if (shade) [parts[1], parts[3]].forEach(t => light(t, lit, L(a.S[0] - 6, 0, a.S[0] + 19, 0, [0, 0], [0.5, 0.45], [1, 1]), 3, 0.7)); const an = Math.atan2(a.hand[1] - a.el[1], a.hand[0] - a.el[0]), r = W3[2]; flat(ell(a.hand[0] + Math.cos(an) * r * 0.8, a.hand[1] + Math.sin(an) * r * 0.8, r * 1.35, r * 1.05, an), sk); };
    on(() => {
      if (!o.lying && !o.ground) blob(c, (fx + H[0]) / 2, 0, 31, 6, 0.24); if (!o.noArm) arm(p.far, dark, skD, false); leg(p.legs[1], mix(legs, '#14121a', ash ? 0.2 : 0.35), ash ? '#2c3036' : '#1e1719'); leg(p.legs[0], legs, ash ? '#33383f' : '#2a1f20');
      let T = null; if (her) T = PEOPLE.mary.dress({ hip: H, a: Math.atan2(p.sh[0] - H[0], H[1] - p.sh[1]), front: p.skF, back: p.skB }, her, o.belly || 0); // Mary has a dress of her own (people.js)
      else if (o.skirt) { // the skirt hangs from the waist and is pushed out by whichever foot is in front
        const X = H[0], Y = H[1] - 17, q = smooth([[X - 8, Y], [X + 9, Y], [X + 14.5, Y + 44], [p.skF + 3, -5, 1], [p.skB - 3, -5, 1], [X - 13.5, Y + 44]]); flat(q, coat); light(q, dark, L(X - 20, 0, X + 14, 0, [0, 1], [0.5, 0.5], [1, 0]), 3); light(q, lit, L(X, 0, X + 22, 0, [0, 0], [0.5, 0.3], [1, 1]), 3, 0.8);
        if (k.apron) { const a = smooth([[X + 3, Y + 2], [X + 9.5, Y + 2], [X + 15, Y + 44], [p.skF + 2.5, -15, 1], [p.skF - 13, -13, 1], [X + 3, Y + 44]]); flat(a, k.apron); }
        c.save(); inChest(c, p); const b = smooth([[-3, -64], [-11, -54], [-10, -34], [-8, -15, 1], [9, -15, 1], [11, -36], [10, -54], [5, -64]]); flat(b, coat); light(b, dark, L(-17, 0, 9, 0, [0, 1], [0.5, 0.55], [1, 0]), 3.5); light(b, lit, L(-2, 0, 17, 0, [0, 0], [0.55, 0.3], [1, 1]), 4, 0.8);
        const v = smooth([[-4, -66], [-14, -52], [-15, -34, 1], [-1, -27], [12, -40, 1], [12, -55], [6, -65]]); flat(v, mix(coat, '#2a1a26', 0.18)); light(v, lit, L(-4, 0, 14, 0, [0, 0], [0.6, 0.4], [1, 1]), 6, 0.5); c.restore(); // a shawl
      } else { // coat: one shape, from the collar over the bent back to two hems that follow the thighs
        const n = a => [Math.cos(a), Math.sin(a)], off = (q, a, d) => [q[0] + n(a)[0] * d, q[1] + n(a)[1] * d], am = (p.a1 + p.a2) / 2, HM = 34, hem = (a, sg) => [H[0] + Math.sin(a) * HM + sg * Math.cos(a) * 13, H[1] + Math.cos(a) * HM - sg * Math.sin(a) * 13, 1], top = add(p.sh, p.a2, 9);
        const body = smooth([off(top, p.a2, -4), off(p.sh, p.a2, -11.5), off(p.mid, am, -14), off(H, p.a1, -12.5), hem(p.hemB, -1), hem(p.hemF, 1), off(H, p.a1, 12), off(p.mid, am, 12.5), off(p.sh, p.a2, 10.5), off(top, p.a2, 5)]), x0 = Math.min(H[0], p.sh[0]);
        flat(body, coat); light(body, dark, L(x0 - 16, 0, x0 + 10, 0, [0, 1], [0.5, 0.55], [1, 0]), 3.5); const hf = hem(p.hemF, 1), ff = off(p.sh, p.a2, 10), af = Math.atan2(ff[0] - hf[0], hf[1] - ff[1]); // the light keeps to the front edge, however he bends
        light(body, lit, L(...off(hf, af, -15), ...off(hf, af, 7), [0, 0], [0.55, 0.3], [1, 1]), 4, 0.8);
        const e = hem(p.hemF, 1), e0 = off(p.sh, p.a2, 9); line([[e0[0], e0[1] + 8], off(p.mid, am, 10), off(H, p.a1, 10), [e[0] - 3 * Math.cos(p.hemF), e[1] + 3 * Math.sin(p.hemF)]], 0.8, dark);
      }
      flat(limb(her ? [[...add(p.sh, p.a2, 2), 4.6], [...p.neck, 3.9], [...mixp(p.neck, p.head, 0.7), 4.2]] : [[...add(p.sh, p.a2, 2), 5.4], [...p.neck, 5], [...mixp(p.neck, p.head, 0.6), 5]]), her ? mix(skin, '#b3603f', 0.26) : skD); if (T) PEOPLE.mary.collar(T); if (!o.skirt) { c.save(); c.translate(p.sh[0], p.sh[1]); c.rotate(p.a2); flat(poly([[1, -11], [8, -8], [6, 8]]), shirt); c.restore(); }
      if (k.muffler) { c.save(); c.translate(p.sh[0], p.sh[1]); c.rotate(p.a2); flat(smooth([[-7, -7], [0, -13], [8, -11], [10, -5], [2, -1], [-7, -1]]), k.muffler); flat(smooth([[3, -5, 1], [9, -6, 1], [10, 17, 1], [4, 18, 1]]), mix(k.muffler, '#22262d', 0.14)); c.restore(); } // wound round the neck, one end down the front
      if (k.scarf) PAINT.scarfSide(p.sh[0], p.sh[1], p.a2, p.F * 0.09 - Math.min(0.2, Math.max(0, p.can)) * 0.1);
      c.save(); c.translate(p.head[0], p.head[1]); c.rotate(p.hd); headOf(c, o, { k, cold, skin, skD, hair, hat, hc }); c.restore();
      if (o.basket && !o.noArm) { const q = hex6(o.basket), w = p.near.hand; line([[w[0] - 11, w[1] + 13], [w[0] - 7, w[1] + 1], [w[0], w[1] - 2], [w[0] + 7, w[1] + 1], [w[0] + 11, w[1] + 13]], 1.8, q); flat(smooth([[w[0] - 11, w[1] + 13], [w[0] - 4, w[1] + 8], [w[0] + 6, w[1] + 8], [w[0] + 11, w[1] + 13]]), mix(q, '#ffffff', 0.45)); flat(smooth([[w[0] - 13, w[1] + 12, 1], [w[0] + 13, w[1] + 12, 1], [w[0] + 10, w[1] + 24], [w[0] - 10, w[1] + 24]]), q); }
      else if (o.bag && !o.noArm) { const q = hex6(o.bag), w = p.near.hand; line([[w[0] - 3, w[1] + 5], [w[0] + 1, w[1] - 1], [w[0] + 5, w[1] + 5]], 1.6, mix(q, '#1c1416', 0.4)); flat(poly([[w[0] - 11, w[1] + 5], [w[0] + 11, w[1] + 5], [w[0] + 13, w[1] + 20], [w[0] - 12, w[1] + 20]]), q); }
    });
    if (held) held(page(j, p.near.hand), p.can, p.dir); if (!o.noArm) on(() => arm(p.near, mix(coat, dark, 0.25), skin, true)); if (RIG.bones) on(() => bones(p));
  }
  const bones = p => [[p.hip, p.mid, p.sh, p.neck, p.head], ...p.legs.map(l => [l.h, l.kn, l.an]), ...[p.near, p.far].map(a => [a.S, a.el, a.hand])].forEach((q, i) => { q.slice(1).forEach((v, n) => line([q[n], v], 1.6, ['#ffd24a', '#5ad1ff', '#2f7fae', '#ff8a6a', '#a84f3a'][i])); q.forEach(v => flat(ell(v[0], v[1], 2, 2), '#ffffff')); });
  const inChest = (c, p) => { c.translate(p.hip[0], p.hip[1]); c.rotate(Math.atan2(p.sh[0] - p.hip[0], p.hip[1] - p.sh[1])); }; // the hips at 0, the shoulder at (1, -54), whatever he does

  // ---- Anybody: from what a scene says about a person to a body that remembers how it stood a moment ago ---------------------
  const bodies = new Map(), GAP = 0.25, blend = (a, b, k) => Object.fromEntries(Object.keys(a).map(q => [q, lerp(a[q], b[q], k)]));
  const whoIs = o => o.who || (o.col.john ? JOHN_ART.who() || 'john' : o.young && o.lady ? 'wife' : o.young ? 'young' : o.skirt ? 'woman' : 'man');
  function body(o) {
    const now = state.t, who = whoIs(o), d = RIG_DATA.people[who], f = o.f || 1, s = o.h / BONES[d.skeleton].size; let j = o.id && bodies.get(o.id);
    if (j && (j.who !== who || now < j.at || now - j.at > GAP || Math.abs(o.x - j.x) > s * (12 + 420 * (now - j.at)))) j = null; // not seen for a while, or somewhere else: he starts afresh
    const fresh = !j; if (fresh) { j = make(who, o.x, o.y, o.h, f); j.who = who; j.at = now; j.u = 1; j.f = f; j.t = now + o.x * 0.01; if (o.id) { bodies.set(o.id, j); if (bodies.size > 80) bodies.forEach((v, k) => { if (now - v.at > 2 || now < v.at) bodies.delete(k); }); } }
    const el = now - j.at; if (!fresh && el <= 0) return j; j.at = now; if (f !== j.f) { j.f = f; j.u = 0; }
    const st = (o.stoop || 0) - (o.col.john ? tune.johnStoop : 0), bd = o.bend || 0, kn = o.kneel || 0, x0 = j.x, y0 = j.y, n = fresh ? 1 : Math.max(1, Math.ceil(el * 60 - 0.01)), dt = fresh ? 0 : el / n;
    const pose = (m, k) => { let q = blend(d.poses.stand, d.poses.walk, m); q = { lean: q.lean + bd * 0.9 + st * 0.45, curl: q.curl + bd * 0.25 + st * 0.6, head: q.head + st * 0.5 - bd * 0.2, crouch: q.crouch + bd * 14 + (o.crouch || 0) }; return k && d.poses.kneel ? blend(q, d.poses.kneel, k) : q; };
    const go = (x, y, dt) => { j.u = Math.min(1, j.u + dt / 0.36); const dx = (x - j.x) * f, dy = y - j.y, up = o.moving && Math.abs(dy) > Math.abs(dx) * 0.5 && dt > 0 ? Math.hypot(dx, dy) / dt / s : null, m = clamp(j.sp.go ? j.sp.go[0] : 0, 0, 1);
      step(j, dt, { x, y, s, v: up, turn: j.u < 1 ? -f * Math.cos(Math.PI * j.u) : f, pose: pose(m, kn), kneel: kn, work: o.reach ? 0 : bd, drop: Number(o.sit || 0), ground: o.ground, lie: o.tilt || 0, near: o.reach ? { at: isArt(j) ? wristFor(j, o.reach) : o.reach, k: 1 } : null, far: o.reach2 ? { at: o.reach2, k: 1 } : null }); };
    if (fresh && o.v) { const T = 1 + (o.ph || 0) % 1.4; j.x -= o.v * T; j.feet.forEach(q => { q.x -= o.v * T; q.from = q.x; }); for (let i = 1, N = Math.ceil(T * 60), a = j.x; i <= N; i++) go(lerp(a, o.x, i / N), o.y, T / N); } // already on his way when the picture opens
    for (let i = 1; i <= n; i++) go(lerp(x0, o.x, i / n), lerp(y0, o.y, i / n), dt); return j;
  }
  const isArt = j => j.d.skeleton === 'johnArt', paint = (c, j, o, held) => (isArt(j) ? JOHN_ART : { draw }).draw(c, j, o, held); // whoever he is, by the hand that paints him
  // What the painted John holds is in his closed hand, a little beyond the wrist the bones end at
  const wristFor = (j, at) => { const S = j.p ? page(j, j.p.near.el) : [j.x, j.y - 125 * j.s], dx = at[0] - S[0], dy = at[1] - S[1], l = Math.hypot(dx, dy) || 1, k = JOHN_ART.GRIP * j.s / l; return [at[0] - dx * k, at[1] - dy * k]; };
  const person = (c, o) => paint(c, body(o), o), shoulder = (o, back) => { const j = body(o); return page(j, back ? j.p.far.S : j.p.near.S); }, spot = (o, part, q = [0, 0]) => { const j = body(o), a = j.p.hd, C = Math.cos(a), S = Math.sin(a); return part === 'head' ? page(j, [j.p.head[0] + q[0] * C - q[1] * S, j.p.head[1] + q[0] * S + q[1] * C]) : page(j, isArt(j) ? JOHN_ART.palm(j.p[part]) : j.p[part].hand); };
  // Things worn over a body, in the coordinates of people.js: legs (feet at 0), chest (hips at 0), head (its own middle at 0)
  const worn = (c, o, part, fn) => { const j = body(o), p = j.p; wear(c, j, () => { c.save(); if (part === 'legs') c.translate(p.hip[0], p.hip[1] + 80); else if (part === 'chest') inChest(c, p); else { c.translate(p.head[0], p.head[1]); c.rotate(p.hd); } fn(); c.restore(); }); };

  // ---- John in the garden: what the scene asks of him, frame by frame -----------------------------------------------------
  const CAN = 1.09;
  const canAt = () => [GARDEN.bedX + 60, GARDEN.gy + 2 - 63 * CAN]; // the can on the ground, by its handle
  function garden(G, dt) {
    const q = RIG_DATA.people.john.poses, Y = GARDEN.gy, m = G.mode, t = G.mt, sat = ['look', 'toher', 'end'].includes(m), pour = ease(G.pour || 0), g = { x: G.x, turn: 1, pose: G.moving ? q.walk : q.stand, load: !G.can, hip: [GARDEN.his + 3, Y - GARDEN.seat * 1.14 - 13] };
    if (sat && G.x > GARDEN.his - GARDEN.stand) g.x = G.x = GARDEN.his - GARDEN.stand; const art = !!JOHN_ART.who(); if (!G.j || !!G.j.art !== art) { G.j = make(art ? 'johnArt' : 'john', g.x, Y, 250, sat ? -1 : 1); G.j.art = art; }
    if (m === 'tend') { g.pose = blend(q.stand, q.pour, pour); g.tilt = 0.6 * pour; g.near = { at: [G.x + 68, Y - 152], k: pour }; g.far = { at: [G.x + 26, Y - 127], k: pour }; }
    if (m === 'rise') { const k = near01(t, 0, 0.8) * (1 - near01(t, 0.95, 1.7)); g.pose = blend(q.stand, q.putDown, k); const at = canAt(); if (art) at[1] -= JOHN_ART.GRIP * G.j.s; g.near = { at, k: G.can ? 0 : k }; } // the closed hand on the handle, so the wrist above it
    if (m === 'sit' || sat) { const k = sat ? 1 : near01(t, 0.95, 2.05); g.turn = sat ? -1 : Math.cos(Math.PI * near01(t, 0.4, 0.8)); g.seat = k; g.load = false;
      g.pose = blend(blend(q.stand, q.lower, Math.sin(Math.PI * near01(t, 0.8, 2.25)) * (sat ? 0 : 1)), blend(q.sit, q.bow, G.bow || 0), k); const kn = p => [g.hip[0] - p, g.hip[1] - 14]; if (art) { g.near = { at: [g.hip[0] - 27, g.hip[1] - 9], k }; g.far = { at: [g.hip[0] - 35, g.hip[1] - 10], k }; } else { g.near = { at: kn(44), k }; g.far = { at: kn(50), k }; } }
    step(G.j, dt, g); return G.j;
  }
  // ---- John in the infirmary (hospital.js) ----------------------------------------------------------------------------------
  // Up from the edge of the bed by S.k, and at the last (mode seat) round and down into the wheelchair behind him.
  function infirm(S, dt) {
    const q = RIG_DATA.people.john.poses, I = INFIRM, k = ease(S.k), st = S.m === 'seat', u = st ? near01(S.mt, 1.1, 2.3) : 0, weak = S.m === 'shake' ? 1 : S.k > 0.4 && !st ? 0.5 : 0, t = state.t;
    if (!S.j) S.j = make(JOHN_ART.who() || 'john', I.feet, I.y, I.h, 1); const g = { x: I.feet, turn: st ? Math.cos(Math.PI * near01(S.mt, 0.25, 1.05)) : 1, seat: st ? u : 1 - k, hip: st ? [I.chair, I.y - 78] : I.hip };
    const bow = S.m === 'fall' || S.m === 'fetch' && !S.back ? 0.9 : S.m === 'help' ? 0.7 * (1 - near01(S.mt, 0.6, 2)) : 0;
    g.pose = st ? blend(blend(q.stand, q.lower, Math.sin(Math.PI * near01(S.mt, 0.9, 2.4))), q.sit, u) : blend(blend(q.stand, q.lower, Math.sin(Math.PI * Math.min(1, k * 0.9)) * 0.9), blend(q.sit, q.bow, bow), 1 - k);
    if (weak) g.pose = { ...g.pose, crouch: g.pose.crouch + weak * (5 + Math.sin(t * 31) * 2.4) };
    if (st) { g.near = { at: [I.chair - 34, I.y - 101], k: u }; g.far = { at: [I.chair - 30, I.y - 103], k: u }; } else { const bed = 1 - near01(k, 0.25, 0.7); g.near = { at: [I.hip[0] - 14, I.hip[1] + 2], k: bed }; g.far = { at: [I.hip[0] + 34, I.hip[1] - 2], k: bed }; }
    step(S.j, dt, g); return S.j;
  }
  // Sitting in the chair as it is pushed: o { x, y: the ground under the seat, h, up 0..1: from bowed to looking up }
  function ride(S, dt, o) {
    const q = RIG_DATA.people.john.poses, s = o.h / 296, X = o.x + 62 * s; if (!S.j) S.j = make(JOHN_ART.who() || 'john', X, o.y - 15 * s, o.h, 1);
    S.j.feet.forEach((f, i) => { f.x = f.from = X + (i ? 4 : -3) * s; f.lift = 0; f.su = 1; f.sw = false; }); S.j.x = X; S.j.walking = false;
    step(S.j, dt, { x: X, v: 0, turn: 1, pose: blend(q.bow, q.sit, o.up), seat: 1, hip: [o.x + 2 * s, o.y - 80 * s], near: { at: [o.x + 40 * s, o.y - 92 * s], k: 1 }, far: { at: [o.x + 46 * s, o.y - 95 * s], k: 1 } }); return S.j;
  }
  // ---- The end of the chapter (home.js) -------------------------------------------------------------------------------------
  // John falls (D3.6): his hand on the bench, his knees give, he comes down sitting, and his back goes to the floor. at: seconds of it; bench: where his hand is.
  function fall(S, dt, u, x, y, h, bench) {
    if (!S.j) S.j = make('johnArt', x, y, h, 1); const q = RIG_DATA.people.john.poses, s = h / 170, give = near01(u, 0.5, 1.35), k = give * give, back = ease(near01(u, 1.45, 2.35)), hold = 1 - near01(u, 0.75, 1), hx = x - 26 * s * k - 6 * s * back;
    const pose = blend(blend(blend(q.stand, { lean: 0.3, curl: 0.34, head: 0.3, crouch: 3 }, 1 - k), { lean: 0.16, curl: 0.5, head: 0.55, crouch: 12 }, k), { lean: -1.47, curl: -0.04, head: -1.25, crouch: 0 }, back);
    const sway = Math.sin(u * 5) * 2 * (1 - k), floor = d => [hx + d * s, y - 5 * s];
    step(S.j, dt, { x: hx + sway, turn: 1, pose, drop: k, out: lerp(48, 71, back), near: { at: hold > 0.01 ? [bench[0], bench[1]] : floor(lerp(14, 12, back)), k: Math.max(hold, near01(u, 1.1, 1.6)) }, far: { at: floor(lerp(24, 17, back)), k: near01(u, 1.1, 1.6) } }); return S.j;
  }
  // John in her room, the diary always in his far hand: in to her chair, down into it; later up again, and to the window.
  function parlour(S, dt) {
    const q = RIG_DATA.people.john.poses, Q = PARLOUR, late = S.r != null, m = S.m, t = S.mt, hip = [Q.x + 2, Q.y - 90]; if (!S.j) S.j = make(JOHN_ART.who() || 'john', S.x, Q.y, Q.h, 1);
    const k = late ? m === 'sit' ? 1 : m === 'rise' ? 1 - near01(t, 0.3, 1.4) : 0 : m === 'sit' ? near01(t, 0.9, 2.1) : 0, turn = late ? 1 : m === 'sit' ? -Math.cos(Math.PI * near01(t, 0.2, 0.8)) : S.moving ? 1 : Math.cos(Math.PI * near01(t, 0.3, 0.9)), dir = turn < 0 ? -1 : 1, bow = late ? S.bow : 0.8 * (1 - (S.up || 0)), r = S.r || 0;
    const low = m === 'sit' && !late ? Math.sin(Math.PI * near01(t, 0.7, 2.3)) : m === 'rise' ? Math.sin(Math.PI * near01(t, 0, 1.6)) : 0, up = blend(S.moving ? q.walk : q.stand, q.lower, low); if (!k) { up.head += bow * 0.55 * (late ? 1 : 0.5); up.curl += bow * 0.16; up.lean += r * 0.12; }
    const g = { x: S.x, turn, pose: blend(up, blend(q.sit, q.bow, bow), k), seat: k, hip }, bx = lerp(S.x + dir * 36, hip[0] + 46, k), by = lerp(Q.y - 180, hip[1] - 50, k);
    g.far = { at: [bx, by], k: 1 }; const hold = late && !['sit', 'rise'].includes(m) ? near01(bow, 0.1, 0.9) : k; g.near = r > 0.02 ? { at: [S.x + 78 + 62 * r, Q.y - 200 - 54 * r], k: near01(r, 0, 0.25) } : { at: [bx + dir * 8, by + 12], k: hold };
    step(S.j, dt, g); S.j.seated = k; return S.j;
  }
  // John when he was young, on his knees before her chair
  function beside(S, dt) {
    const Q = PARLOUR, x = 566; if (!S.j) S.j = make(JOHN_ART.as('youngArt') || 'young', x, Q.y, Q.h, -1); const u = S.m === 'wrap' ? S.mt : 0, up = near01(u, 0.2, 1.2), touch = near01(u, 4.2, 5), nk = S.j.p ? page(S.j, S.j.p.neck) : [552, 466];
    step(S.j, dt, { x, turn: -1, kneel: 1, pose: { lean: 0.1 + 0.08 * up, curl: 0.06, head: 0.2 - 0.16 * up, crouch: 0 }, near: { at: isArt(S.j) ? [lerp(530, nk[0] - 12, touch), lerp(520, nk[1] + 41, touch)] : [lerp(530, 536, touch), lerp(520, 470, touch)], k: 1 }, far: { at: [512, 520], k: 1 } }); return S.j;
  }
  // ---- John facing us, from the table up (RIG_DATA.front) -----------------------------------------------------------------
  // The arms are worked out in depth and drawn flat, so a forearm coming towards us looks shorter without its bone changing.
  const FJ = RIG_DATA.front.john, REST = FJ.poses.rest, deep = (a, b, k) => typeof a === 'number' ? lerp(a, b, k) : Array.isArray(a) ? a.map((v, i) => deep(v, b[i], k)) : Object.fromEntries(Object.keys(a).map(q => [q, deep(a[q], b[q], k)]));
  const FP = Object.fromEntries(Object.entries(FJ.poses).map(([n, p]) => [n, { ...REST, ...p, L: { ...REST.L, ...p.L }, R: { ...REST.R, ...p.R } }]));
  const play = (keys, t) => { let i = 0; while (i < keys.length - 1 && t >= keys[i + 1][0]) i++; if (t <= keys[0][0] || i === keys.length - 1) return FP[keys[i][1]]; const [a, b] = [keys[i], keys[i + 1]]; return deep(FP[a[1]], FP[b[1]], ease((t - a[0]) / (b[0] - a[0]))); };
  const onChest = (p, x, y) => { const k = 1 + p.fwd * 0.07, C = Math.cos(p.roll), S = Math.sin(p.roll), X = x * k, Y = (y - FJ.waist) * k; return [p.x + X * C - Y * S, FJ.waist + p.y + p.fwd * 0.35 + X * S + Y * C]; };
  function limb3(a, b, l1, l2, pole) { // two bones in depth; the elbow lies on the side the pole points to
    let n = b.map((v, i) => v - a[i]); const d = Math.hypot(...n) || 0.001, D = clamp(d, Math.abs(l1 - l2) + 0.05, (l1 + l2) * 0.998); n = n.map(v => v / d);
    const m = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - m * m)), pn = pole[0] * n[0] + pole[1] * n[1] + pole[2] * n[2], q = pole.map((v, i) => v - pn * n[i]), l = Math.hypot(...q) || 0.001;
    return { el: a.map((v, i) => v + n[i] * m + q[i] / l * h), end: a.map((v, i) => v + n[i] * D), short: Math.max(0, d - D) };
  }
  // g: the pose he is making for; hit, late, gasp: a cough in his chest, a moment later in his head, and the breath before it; sway: how drunk he is
  function frontStep(j, dt, g) {
    const w = FJ.w, F = (k, v, s) => follow(j, k, v, s, dt), { hit = 0, late = 0, gasp = 0, sway = 0 } = g, P = g.pose, H = FJ.hit, G = FJ.breathIn; j.t += dt;
    const air = Math.sin(j.t * 1.5), sw = Math.sin(j.t * 0.62) * sway, p = { x: F('cx', P.chest[0], w.chest) + sw, y: F('cy', P.chest[1], w.chest) - air * 0.03 + hit * H.chest + gasp * G.chest, roll: F('cr', P.chest[2], w.chest) + sw * 0.12 + hit * H.roll, fwd: F('cf', P.chest[3], w.chest) + hit * 0.25 };
    if (g.shiver) p.x += Math.sin(j.t * 43) * 0.012 * g.shiver; p.sh = P.sh.map((v, i) => F('sh' + i, v, w.sh) - air * 0.02 + hit * H.sh + gasp * G.sh); p.head = [F('hx', P.head[0] - sw * 0.5, w.head), F('hy', P.head[1], w.head) + late * H.head, F('hr', P.head[2] - sw * 0.1, w.head) + late * H.roll]; p.nod = F('nod', P.nod, w.nod) + late * H.nod + gasp * G.nod;
    p.gaze = P.gaze.map((v, i) => F('gz' + i, v, 14)); p.shut = P.shut; p.pain = F('pain', P.pain, 12); p.open = F('open', P.open, 9); p.tip = F('tip', P.tip, w.tip);
    const my = FJ.mouth - FJ.neck + p.nod * 0.3, C = Math.cos(p.head[2]), S = Math.sin(p.head[2]); p.mouth = onChest(p, p.head[0] - my * S, FJ.neck + p.head[1] + my * C);
    [['L', -1], ['R', 1]].forEach(([n, q]) => { const o = P[n], f = F(n + 'f', o.face, w.face), a = F(n + 'a', o.a, w.turn), at = o.at.map((v, i) => (o.snap ? (j.sp[n + i] = [v, 0])[0] : F(n + i, v, w.hand)) + (i < 2 ? f * (p.mouth[i] - (i ? FJ.mouth : 0)) : 0)), pole = o.pole.map((v, i) => F(n + 'p' + i, v, w.pole));
      const s = [...onChest(p, q * FJ.shoulder[0], FJ.shoulder[1] + p.sh[q < 0 ? 0 : 1]), p.fwd * 0.9], wr = [at[0] - Math.cos(a) * FJ.hand, at[1] - Math.sin(a) * FJ.hand, at[2]], r = limb3(s, wr, FJ.upperArm, FJ.foreArm, pole);
      p[n] = { q, s, el: r.el, wr: r.end, at: [r.end[0] + Math.cos(a) * FJ.hand, r.end[1] + Math.sin(a) * FJ.hand, at[2]], a, k: F(n + 'k', o.k, w.turn), short: r.short }; });
    p.cloth = [0, 1].map(i => p.L.at[i] - F('cl' + i, p.L.at[i], w.cloth)); j.p = p; return j;
  }
  // The hand as fingers: k 0 flat and spread .. 1 a fist. under(): what he holds, between the thumb and the fingers.
  function fingers(c, x, y, r, a, k, f, C, under) {
    const put = fn => { c.save(); c.translate(x, y); c.rotate(a); c.scale(1, f); fn(); c.restore(); }, th = limb([[-0.45 * r, -0.4 * r, 0.32 * r], [lerp(0.1, 0.1, k) * r, lerp(-1.0, -0.8, k) * r, 0.29 * r], [lerp(0.75, 0.62, k) * r, lerp(-1.25, -0.66, k) * r, 0.2 * r]], 1), sh = L(0, -0.9 * r, 0, 0.95 * r, [0, 0], [0.55, 0.4], [1, 1]);
    put(() => { flat(th, C.handSh); }); if (under) under();
    put(() => { const palm = smooth([[-1.0 * r, -0.56 * r], [0.05 * r, -0.86 * r], [0.62 * r, -0.72 * r], [0.7 * r, 0.62 * r], [0, 0.84 * r], [-1.0 * r, 0.56 * r]]);
      [3, 2, 1, 0].forEach(i => { const b = [0.4 * r, (-0.55 + i * 0.37) * r], u = (i - 1.4) * 0.13 * (1 - k), len = [1.12, 1.32, 1.22, 0.92][i] * lerp(1, 0.42, k) * r, t = [b[0] + Math.cos(u) * len, b[1] + Math.sin(u) * len], q = limb([[...b, 0.23 * r], [lerp(b[0], t[0], 0.55), lerp(b[1], t[1], 0.55), 0.22 * r], [...t, 0.17 * r]], 1); flat(q, i > 1 ? mix(C.hand, C.handSh, 0.45) : C.hand); if (i) line([[b[0] + 0.1 * r, b[1] - 0.19 * r], [lerp(b[0], t[0], 0.95), lerp(b[1], t[1], 0.95) - 0.18 * r]], 0.05 * r, C.deep); });
      flat(palm, C.hand); light(palm, C.handSh, sh, 6); });
  }
  const frontAt = (o, q) => [o.x + q[0] * o.r, o.y + q[1] * o.r];
  // o: { x, y: the middle of his face at rest, r: half its width, bottom }. The body, then each arm over whatever it reaches across.
  function frontBody(c, j, o) {
    const p = j.p, { x, y, r } = o; c.save(); c.translate(x + p.x * r, y + (FJ.waist + p.y + p.fwd * 0.35) * r); c.rotate(p.roll); c.scale(1 + p.fwd * 0.07, 1 + p.fwd * 0.07); c.translate(-x, -y - FJ.waist * r);
    PAINT.bust(x, y, r, o.bottom, { body: p, inset: 0.16, look: o.look, shut: Math.max(p.shut, o.shut || 0), pose: { cup: Math.min(1, p.pain), ct: 0, after: -1 } }); c.restore();
  }
  function frontArm(c, j, n, o, held) {
    const a = j.p[n], C = PAINT.J, r = o.r, d = 1, near = z => 1 + z * 0.03, [s, el, wr, at] = [a.s, a.el, a.wr, a.at].map(q => frontAt(o, q)), w = [0.43 * r * near(a.s[2]), 0.35 * r * near(a.el[2]), 0.26 * r * near(a.wr[2])];
    // his neck and the slope of his shoulder go with the body; from there it is one sleeve to the wrist
    const p = j.p, ca = Math.cos(p.roll), sa = Math.sin(p.roll), nx = a.q * 0.62, ny = 1.42 - FJ.waist + p.sh[a.q < 0 ? 0 : 1] * 0.7, nk = frontAt(o, [p.x + nx * ca - ny * sa, FJ.waist + p.y + p.fwd * 0.35 + nx * sa + ny * ca]);
    PAINT.sleeve([[...nk, 0.2 * r], [...s, w[0] * 1.04], [...el, w[1] * 1.06], [...wr, w[2]]], { paint: q => PAINT.coatOn(q, C, o.x + p.x * r, r, d, 0.4), lit: mix(C.coat, C.rim, a.q === d ? 0.6 : 0.36), dark: mix(C.dark, '#10161b', 0.35), d, mid: o.x + p.x * r, edge: 1.45 * r });
    PAINT.cuff(wr, at, w[2], mix(C.coat, C.rim, 0.5), C.handSh);
    fingers(c, ...at, 0.42 * r * near(a.at[2] * 0.5), a.a, a.k, a.q < 0 ? 1 : -1, C, held && (() => held(...at)));
    if (o.blood > 0 && a.q < 0) { const q = o.blood * r; flat(ell(at[0] + 0.04 * r, at[1] - 0.06 * r, 0.22 * q, 0.16 * q, -0.6), '#a3262a'); flat(ell(at[0] + 0.26 * r, at[1] - 0.3 * r, 0.07 * q, 0.05 * q), '#a3262a'); } // what the cough left in his palm
    if (RIG.bones) { [[s, el], [el, wr], [wr, at]].forEach(q => line(q, 3, '#ffd24a')); [s, el, wr].forEach(q => flat(ell(...q, 5, 5), '#ffffff')); }
  }
  // A cough's push on his body at v seconds into it, and the breath before each one
  const hitAt = (list, v) => list.reduce((n, [at, q]) => { const x = v - at; return x > 0 ? n + q * 1.7 * (1 - Math.exp(-x / 0.045)) * Math.exp(-x / 0.14) : n; }, 0);
  const gaspAt = (list, v) => list.reduce((n, [at, q]) => { const x = (v - at) / FJ.breathIn.time + 1; return at > 0 && x > 0 && x < 1 ? n + q * Math.sin(Math.PI * x) : n; }, 0);
  const coughHit = () => { const g = state.cough; return g ? hitAt(g.heavy ? FJ.hits : FJ.lightHits, g.t / g.dur * (g.heavy ? 3 : 1.5)) : 0; };
  // John sitting in a scene, facing us: name finds the body he had a moment ago; base is his pose there (from sitting()). If he is
  // coughing (state.cough, state.coughAfter) the cough takes his body and his left hand; the right one stays where base has it.
  function sit(name, base, extra = {}) {
    const all = state.fronts || (state.fronts = {}), now = state.t; let j = all[name]; if (!j || now < j.at || now - j.at > 0.25) j = all[name] = { sp: {}, t: now, at: now, p: null };
    const el = now - j.at; if (j.p && el <= 0) return j; const n = j.p ? Math.max(1, Math.ceil(el * 60 - 0.01)) : 1, dt = j.p ? el / n : 0, g = { ...extra, pose: base }, cg = state.cough, af = state.coughAfter; j.at = now; j.blood = 0;
    const dry = state.coughDry, own = keys => t => { let i = 0; while (i < keys.length - 1 && t >= keys[i + 1][0]) i++; const P = q => q === 'base' ? { ...base, L: { ...base.L, snap: undefined } } : { ...FP[q], R: base.R }, a = keys[i], b = keys[i + 1]; return b ? mixPose(P(a[1]), P(b[1]), ease((t - a[0]) / (b[0] - a[0]))) : P(a[1]); };
    if (cg) { const list = cg.heavy ? FJ.hits : FJ.lightHits, v = cg.t / cg.dur * (cg.heavy ? 3 : 1.5); g.pose = own(FJ.clips_(cg.heavy))(v); g.hit = hitAt(list, v); g.late = hitAt(list, v - FJ.hit.lag); g.gasp = gaspAt(list, v); }
    else if (af != null && af < 1) { g.pose = own(dry ? FJ.coughs.afterDry : FJ.coughs.after)(af); j.blood = near01(af, 0.02, 0.1) * (1 - near01(af, 0.53, 0.62)); }
    if (dry && g.pose !== base) { j.blood = 0; g.pose = { ...g.pose, L: base.L, open: cg ? clamp(0.3 + g.hit * 0.7, 0, 1) : g.pose.open }; } // a dry cough: down over the work, his hands where they were
    for (let i = 0; i < n; i++) frontStep(j, dt, g); return j;
  }
  const mixPose = (a, b, k) => ({ ...deep({ ...a, L: 0, R: 0 }, { ...b, L: 0, R: 0 }, k), L: mixHand(a.L, b.L, k), R: a.R }), mixHand = (a, b, k) => ({ at: deep(a.at, b.at, k), a: lerp(a.a, b.a, k), k: lerp(a.k, b.k, k), face: lerp(a.face, b.face, k), pole: deep(a.pole, b.pole, k) });
  FJ.clips_ = heavy => heavy ? FJ.coughs.heavy : FJ.coughs.light;
  // His pose with the hands where a scene puts them. L, R: { at: [x, y] on the page, z, a, k, pole, snap: exactly there, now }
  const sitting = (o, name, L1, R1, more = {}) => { const h = (b, q) => q ? { ...b, ...q, at: [(q.at[0] - o.x) / o.r, (q.at[1] - o.y) / o.r, q.z ?? 2] } : b, p = FP[name]; return { ...p, ...more, L: h(p.L, L1), R: h(p.R, R1) }; };
  // Carving: tip is the point of the knife on the page, len how far the hand is behind it, side the side of the block it cuts (-1, 1).
  // The point stays exactly where the game has it; the wrist, the shoulder, the chest and the eyes go with it.
  function carving(name, o, tip, len, side, working, L1, extra = {}) {
    const G = FJ.carving, all = state.fronts || (state.fronts = {}), j = all[name], q = j && j.knife || { th: -0.61, eff: 0, x: tip[0], y: tip[1], at: state.t, sp: {} }, dt = clamp(state.t - q.at, 0, 0.1), X = (tip[0] - o.x) / o.r, Y = (tip[1] - o.y) / o.r;
    const speed = dt > 0 ? Math.hypot(tip[0] - q.x, tip[1] - q.y) / dt / o.r : 0, vy = dt > 0 ? (tip[1] - q.y) / dt / o.r : 0, many = Math.max(1, Math.ceil(dt * 60 - 0.01)), F = (k, v, w) => { let r; for (let i = 0; i < many; i++) r = follow(q, k, v, w, dt / many); return r; }; // small steps, or a slow machine shakes the springs apart
    const eff = F('eff', working ? 0.35 + 0.65 * clamp(speed / 9, 0, 1) : 0, 14), toElbow = Math.atan2(4.6 - Y, 2.7 - X), th = F('th', clamp(lerp(-0.61, toElbow, 0.45), -1.15, 0.05) - G.turn * clamp(vy / 8, -1, 1) + (side < 0 ? 0.12 : 0), 12); Object.assign(q, { x: tip[0], y: tip[1], at: state.t, eff });
    const at = [tip[0] + Math.cos(th) * len, tip[1] + Math.sin(th) * len], cx = F('cx', X, 7), low = F('low', clamp((Y - 4.6) / 2, -1, 1), 7);
    const p = FP.carve, base = sitting(o, 'carve', L1, { at, z: 2.1 - 0.25 * eff, a: th + Math.PI, k: 0.9, snap: true, pole: [0.6, 1, -0.15] }, {
      chest: [cx * G.follow, p.chest[1] + eff * G.effort * 0.5 + low * 0.05, cx * G.roll + eff * 0.012, p.chest[3] + eff * G.effort * 1.6], sh: [p.sh[0] - eff * 0.05, p.sh[1] + eff * G.shoulder * (0.4 + low) - (1 - eff) * 0.02],
      head: [p.head[0] + cx * G.head, p.head[1] + eff * 0.05, cx * 0.03], nod: p.nod + low * 0.12 + eff * 0.06, gaze: [clamp(X * 0.9, -1.2, 1.2), clamp(1 + low * 0.5, 0.4, 1.6)], ...extra.pose });
    const r = sit(name, base, extra); r.knife = q; r.th = th; r.rock = side * eff * G.rock; return r;
  }
  // The tavern: what the scene asks of him (S: the scene's own state in day1.js)
  function tavern(S, dt) {
    const m = S.m, t = S.mt, K = FJ.clips, j = S.j || (S.j = { sp: {}, t: 0, p: null }), g = { sway: 0.015 * S.drinks };
    if (m === 'sip') g.pose = play(K.sip, t / tune.drinkTime);
    else if (m === 'reach') g.pose = play(K.reach, t / tune.clothOutTime);
    else if (m === 'choke') { const z = tune.heavyCoughTime / 3, u = t / z; g.pose = play(K.choke, u); g.sway = 0;
      const v = t - 0.25; g.hit = hitAt(FJ.hits, v); g.late = hitAt(FJ.hits, v - FJ.hit.lag); g.gasp = gaspAt(FJ.hits, v); }
    else if (m === 'after') g.pose = deep(FP.breath, FP.slump, near01(t, 0.2, 2)); else if (m === 'lift') g.pose = deep(FP.bowed, REST_P, near01(t, tune.liftTime * 0.4, tune.liftTime));
    else g.pose = S.drank ? deep(FP.breath, REST_P, near01(t, 0.1, 1.3)) : REST_P;
    return frontStep(j, dt, g);
  }
  const REST_P = FP.rest, under = S => S.m === 'reach' && S.mt > FJ.under[0] * tune.clothOutTime && S.mt < FJ.under[1] * tune.clothOutTime, clothOut = S => S.m === 'choke' || (S.m === 'reach' && S.mt > 0.54 * tune.clothOutTime);
  return { fingers, sit, sitting, carving, coughHit, tavern, under, clothOut, frontBody, frontArm, frontAt, bodies, make, step, draw, paint, two, body, person, shoulder, spot, worn, garden, infirm, ride, parlour, beside, fall, canAt, CAN, bones: false };
})();
window.RIG = RIG; // rig-compare.html turns the bones on from outside
