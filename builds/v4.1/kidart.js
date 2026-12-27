// PROTOTYPE - NOT FOR PRODUCTION
// John's mother, and John and Mary as children, from their approved pictures (cut-kids.py). Paper figures: each part turns about its own joint, and at rest
// they stand together exactly as painted. people.js asks for them in child() (o.art: 'boy' or 'girl') and in motherly(); tune.johnArt 0: the old drawings.
'use strict';
const KID_ART = (() => {
  // where each part lies on its sheet: x, y, w, h (printed by cut-kids.py)
  const PARTS = {
    boy_arm_up: [180, 754, 92, 214],
    boy_arm_low: [180, 903, 85, 227],
    boy_head: [190, 419, 277, 300],
    boy_body: [213, 637, 217, 603],
    boy_leg_near: [225, 1188, 96, 309],
    boy_leg_far: [329, 1187, 121, 308],
    girl_arm_up: [636, 743, 90, 227],
    girl_arm_low: [631, 901, 83, 227],
    girl_head: [598, 419, 319, 500],
    girl_body: [623, 647, 306, 690],
    girl_leg_near: [678, 1287, 86, 211],
    girl_leg_far: [783, 1287, 122, 208],
    boy_sithead: [1091, 881, 213, 231],
    boy_sitarm_up: [1111, 1137, 92, 208],
    boy_sitarm_low: [1127, 1280, 187, 127],
    boy_sitbody: [1100, 1047, 449, 463],
    girl_sithead: [1665, 881, 240, 375],
    girl_sitarm_up: [1714, 1136, 92, 209],
    girl_sitarm_low: [1730, 1280, 190, 127],
    girl_sitbody: [1695, 1047, 457, 468],
    boy_nape: [1054, 12, 389, 524],
    mother_head: [625, 193, 246, 292],
    mother_cape: [544, 434, 320, 419],
    mother_arm_up: [557, 543, 99, 292],
    mother_arm_low: [543, 766, 86, 356],
    mother_body: [570, 467, 304, 929],
    mother_boot_near: [624, 1338, 87, 196],
    mother_boot_far: [743, 1338, 148, 181],
    mother_back: [1515, 189, 348, 1338],
  };
  // foot: the middle of the ground under them; tall: their height; S, E, H: shoulder, elbow and hand of the near arm; far: the far shoulder; neck: the head turns here; hip: of the two legs
  const FIG = {
    boy: { foot: [325, 1492], tall: 1072, S: [238, 790], E: [214, 935], H: [212, 1088], far: [386, 794], neck: [318, 700], hip: [[272, 1200], [370, 1200]], legs: ['boy_leg_near', 'boy_leg_far'], body: 'boy_body', head: 'boy_head', arm: 'boy_arm' },
    girl: { foot: [785, 1492], tall: 1070, S: [694, 792], E: [672, 935], H: [668, 1086], far: [842, 794], neck: [770, 700], hip: [[726, 1220], [818, 1220]], legs: ['girl_leg_near', 'girl_leg_far'], body: 'girl_body', head: 'girl_head', arm: 'girl_arm' },
    boySit: { foot: [1190, 1506], tall: 825, S: [1147, 1172], E: [1158, 1312], H: [1286, 1376], far: [1232, 1172], neck: [1190, 1090], body: 'boy_sitbody', head: 'boy_sithead', arm: 'boy_sitarm' },
    girlSit: { foot: [1793, 1506], tall: 825, S: [1750, 1172], E: [1761, 1312], H: [1889, 1376], far: [1835, 1172], neck: [1793, 1090], body: 'girl_sitbody', head: 'girl_sithead', arm: 'girl_sitarm' },
    mother: { foot: [735, 1520], tall: 1330, S: [622, 565], E: [593, 800], H: [580, 1050], far: [800, 580], neck: [745, 460], hip: [[667, 1300], [790, 1300]], legs: ['mother_boot_near', 'mother_boot_far'], body: 'mother_body', cape: 'mother_cape', head: 'mother_head', arm: 'mother_arm' },
  };
  const img = {}, dark = {}; let left = Object.keys(PARTS).length;
  for (const n of Object.keys(PARTS)) { const i = new Image(); i.onload = () => { const k = document.createElement('canvas'); k.width = i.width; k.height = i.height; const q = k.getContext('2d'); q.drawImage(i, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(30,30,52,.2)'; q.fillRect(0, 0, k.width, k.height); img[n] = i; dark[n] = k; left--; }; i.src = `assets/kids/${n}.webp`; }
  // A part with the point `from` of its sheet put on `to`, turned by a
  function part(c, n, from, to, a = 0, set = img) { const m = PARTS[n]; c.save(); c.translate(to[0], to[1]); if (a) c.rotate(a); c.drawImage(set[n], m[0] - from[0], m[1] - from[1], m[2], m[3]); c.restore(); }
  const page = (F, o, s, f, p) => { const Y = (p[1] - F.foot[1]) * s; return [o.x + f * ((p[0] - F.foot[0]) * s - Y * (o.lean || 0)), o.y + Y]; }; // to lean is to slant: the feet stay flat on the floor
  const ang = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]), was = {};
  // An arm from its shoulder at s0 to a hand at `to` (both on the sheet), k: how far it has left its place at the side
  function arm(c, F, s0, to, k, set, swing) {
    const rest = [s0[0] + F.H[0] - F.S[0], s0[1] + F.H[1] - F.S[1]], up = Math.hypot(F.E[0] - F.S[0], F.E[1] - F.S[1]), lo = Math.hypot(F.H[0] - F.E[0], F.H[1] - F.E[1]);
    let a, b, el; if (k < 0.01) { const w = swing || 0; a = w; b = w * 1.25 + (w ? -0.12 : 0); el = [s0[0] + (F.E[0] - F.S[0]) * Math.cos(a) - (F.E[1] - F.S[1]) * Math.sin(a), s0[1] + (F.E[0] - F.S[0]) * Math.sin(a) + (F.E[1] - F.S[1]) * Math.cos(a)]; }
    else { const h = [lerp(rest[0], to[0], k), lerp(rest[1], to[1], k)], r = RIG.two(s0, h, up, lo, -1); el = r[0]; a = ang(s0, el) - ang(F.S, F.E); b = ang(el, r[1]) - ang(F.E, F.H); }
    part(c, F.arm + '_low', F.E, el, b, set); part(c, F.arm + '_up', F.S, s0, a, set);
    const d = [F.H[0] - F.E[0], F.H[1] - F.E[1]]; return [el[0] + d[0] * Math.cos(b) - d[1] * Math.sin(b), el[1] + d[0] * Math.sin(b) + d[1] * Math.cos(b)];
  }
  // o: x, y: under the feet; h: height; f: 1 facing right; ph, moving: walking; nod; lean; near, far: hands on the page, or null; reach 0..1: the near hand held out; bend: from the waist, crouch: her knees giving under her skirt (his mother); sad: the boy sitting, before he smiles. It gives back where the near hand is on the page
  function draw(c, name, o) {
    const F = FIG[name], s = o.h / F.tall, f = o.f || 1, w = o.moving ? 1 : 0, sn = Math.sin(o.ph || 0), id = o.id || name;
    if (o.reach && !o.near) { const r = o.reach; o = { ...o, near: page(F, o, s, f, [lerp(F.H[0], F.S[0] + 268, r), lerp(F.H[1], F.S[1] + 60, r)]), far: r > 0.3 ? page(F, o, s, f, [lerp(F.H[0], F.S[0] + 290, r), lerp(F.H[1], F.S[1] + 84, r)]) : null }; }
    // hands do not jump: they go on from where they were, in a time of their own
    const m = was[id] && Math.abs(state.t - was[id].t) < 0.3 && was[id].name === name ? was[id] : (was[id] = { t: state.t, name, near: null, far: null, kn: o.near ? 1 : 0, kf: o.far ? 1 : 0, w }), dt = Math.max(0, state.t - m.t), e = 1 - Math.exp(-dt * 9); m.t = state.t; m.w += (w - m.w) * e;
    const sheet = p => [F.foot[0] + ((p[0] - o.x) * f + (p[1] - o.y) * (o.lean || 0)) / s, F.foot[1] + (p[1] - o.y) / s];
    for (const [q, k] of [['near', 'kn'], ['far', 'kf']]) { if (o[q]) { const p = sheet(o[q]); if (m[k] < 0.05 || !m[q]) m[q] = p; else m[q] = [m[q][0] + (p[0] - m[q][0]) * e, m[q][1] + (p[1] - m[q][1]) * e]; } m[k] += ((o[q] ? 1 : 0) - m[k]) * e; }
    c.save(); c.translate(o.x, o.y); if (!o.noShade) blob(c, F.hip ? 0 : f * 60 * s, 0, (F.hip ? 170 : 260) * s, 30 * s, 0.24); c.scale(f * s, s); c.transform(1, 0, -(o.lean || 0), 1, 0, 0); c.translate(-F.foot[0], -F.foot[1]); c.imageSmoothingQuality = 'medium';
    const bob = m.w * Math.abs(Math.cos(o.ph || 0)) * 12 - (o.crouch || 0), up = q => [q[0], q[1] - bob], nod = o.nod || 0, sway = m.w * sn * 0.4;
    if (F.hip) [1, 0].forEach(i => { const d = (i ? -1 : 1) * sn * m.w; if (name === 'mother') part(c, F.legs[i], F.hip[i], [F.hip[i][0] + d * 62, F.hip[i][1] - Math.max(0, (i ? -1 : 1) * Math.cos(o.ph || 0)) * 22 * m.w], d * -0.12, i ? dark : img); else part(c, F.legs[i], F.hip[i], up(F.hip[i]), -d * 0.34, i ? dark : img); });
    const B = o.bend || 0, wa = [735, 830], turn = q => [wa[0] + (q[0] - wa[0]) * Math.cos(B) - (q[1] - wa[1]) * Math.sin(B), wa[1] + (q[0] - wa[0]) * Math.sin(B) + (q[1] - wa[1]) * Math.cos(B)], top = fn => { c.save(); c.translate(...wa); c.rotate(B); c.translate(-wa[0], -wa[1]); fn(); c.restore(); }; // she bends from the waist, which her cape hides
    arm(c, F, turn(up(F.far)), m.far, m.kf, dark, sway);
    c.save(); c.translate(0, -bob); if (m.w > 0.02 && F.hip) { const y0 = F.S[1] + 200; c.transform(1, 0, sn * m.w * 0.03, 1, -sn * m.w * 0.03 * y0, 0); } if (!B) part(c, F.body, [0, 0], [0, 0]); else { const cut = (y, h) => { c.beginPath(); c.rect(0, y, 2400, h); c.clip(); part(c, F.body, [0, 0], [0, 0]); }; c.save(); cut(wa[1] - 40, 900); c.restore(); top(() => cut(0, wa[1])); } c.restore(); // the hem goes with the step
    const at = arm(c, F, turn(up(F.S)), m.near, m.kn, img, -sway);
    if (F.cape) top(() => part(c, F.cape, [0, 0], [0, -bob]));
    const na = nod * 0.24 + m.w * Math.cos((o.ph || 0) * 2) * 0.015, np = up([F.neck[0] + nod * 14, F.neck[1] + nod * 10]);
    top(() => { if (o.sad && name === 'boySit') { c.translate(...np); c.rotate(na); c.scale(0.77, 0.77); part(c, 'boy_head', FIG.boy.neck, [0, 0]); } else part(c, F.head, F.neck, np, na); });
    c.restore(); return page(F, o, s, f, at);
  }
  // child() of people.js comes here with what it was given. sit 0..1: Mary sinks into her skirt, and then she sits
  function child(c, o) {
    const n = o.girl ? 'girl' : 'boy', sit = Number(o.sit || 0), q = { ...o, sad: !o.smile }; let at;
    if (sit > 0 && sit < 0.5) { c.save(); c.beginPath(); c.rect(o.x - o.h, o.y - o.h * 1.5, o.h * 2, o.h * 1.5 + 4); c.clip(); at = draw(c, n, { ...q, y: o.y + o.h * 0.27 * ease(sit * 2), noShade: true }); c.restore(); } else at = draw(c, sit ? n + 'Sit' : n, q);
    if (o.hold) { c.save(); c.translate(...at); o.hold(0, 0, o.h / 100); c.restore(); }
  }
  // Seen from behind: his mother going away, and the boy at the window (x, y: the middle of his head; k: pixels of the page to one of the sheet)
  function back(c, x, y, h, ph) { const s = h / 1330, m = PARTS.mother_back; c.save(); c.translate(x, y); blob(c, 0, 0, 170 * s, 30 * s, 0.24); c.rotate(Math.sin(ph) * 0.018); c.scale(s, s); c.imageSmoothingQuality = 'medium'; const cut = (x0, y0, w, h, dy) => { c.save(); c.beginPath(); c.rect(x0, y0 + dy, w, h); c.clip(); c.drawImage(img.mother_back, m[0] - 1690, m[1] - 1523 + dy, m[2], m[3]); c.restore(); }; [-1, 1].forEach(d => cut(d < 0 ? -200 : 0, -122, 200, 130, -Math.max(0, d * Math.sin(ph)) * 30)); cut(-200, -1400, 400, 1290, -Math.abs(Math.cos(ph)) * 8); c.restore(); }
  function nape(c, x, y, k, tilt = 0) { const m = PARTS.boy_nape; c.save(); c.translate(x, y); c.rotate(tilt); c.scale(k, k); c.imageSmoothingQuality = 'medium'; c.drawImage(img.boy_nape, m[0] - 1249, m[1] - 170, m[2], m[3]); const i = img.boy_nape; c.drawImage(i, 0, i.height - 9, i.width, 4, m[0] - 1249, m[1] + m[3] - 178, m[2], 420); c.restore(); } // the smock goes on down, below the sill
  return { draw, child, back, nape, ready: () => tune.johnArt && left === 0 };
})();
