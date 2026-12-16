// PROTOTYPE - NOT FOR PRODUCTION
// Question: If the player carves and every figure comes out identical, and the only gesture offered is brushing Paul's hand away, do they feel John's emptiness and coldness rather than a limited game?
// Date: 2026-12-13
// All sound is synthesized with Web Audio: no files.
'use strict';

// ---- The scores of the three pieces ------------------------------------------------------
// Each bar: [chord, melody]. A chord is [bass, [three tones]] in midi; a melody note is
// [beat in the bar, midi, beats long]. All three are in 3/4. 'style' says how the chord is played.
const CH = { // the chords, voiced low and close
  Dm: [38, [50, 53, 57]], DmC: [36, [50, 53, 57]], Bb: [34, [50, 53, 58]], Gm: [43, [50, 55, 58]], A: [45, [49, 52, 57]], A7: [45, [49, 55, 57]], F: [41, [48, 53, 57]],
  Am: [45, [57, 60, 64]], Fo: [41, [57, 60, 65]], C: [48, [55, 60, 64]], E: [40, [56, 59, 64]], Dmo: [38, [57, 62, 65]],
  D: [38, [54, 57, 62]], G: [43, [55, 59, 62]], A7m: [45, [52, 55, 61]], Bm: [47, [54, 59, 62]], Em: [40, [55, 59, 64]],
};
const MUSIC = {
  present: { beat: 'pianoBeat', vol: 'pianoVol', style: 'nocturne', voice: 'piano', bars: [ // a slow nocturne: the left hand never stops, the right hand sings long notes
    ['Dm', [[0, 69, 2], [2, 67, 1]]], ['DmC', [[0, 65, 3]]], ['Bb', [[0, 65, 1.5], [1.5, 67, 0.5], [2, 69, 1]]], ['Gm', [[0, 70, 2], [2, 69, 1]]],
    ['Dm', [[0, 69, 1], [1, 65, 1], [2, 62, 1]]], ['A', [[0, 64, 3]]], ['Dm', [[0, 62, 1.5], [1.5, 64, 0.5], [2, 65, 1]]], ['A7', [[0, 64, 2], [2, 61, 1]]],
    ['Bb', [[0, 62, 1], [1, 65, 1], [2, 70, 1]]], ['F', [[0, 69, 3]]], ['Gm', [[0, 70, 1.5], [1.5, 69, 0.5], [2, 67, 1]]], ['Dm', [[0, 65, 2], [2, 62, 1]]],
    ['Bb', [[0, 65, 1], [1, 67, 1], [2, 69, 1]]], ['Gm', [[0, 67, 2], [2, 65, 1]]], ['A', [[0, 64, 1.5], [1.5, 61, 0.5], [2, 64, 1]]], ['A', [[0, 62, 3]]],
  ] },
  orphan: { beat: 'orphanBeat', vol: 'orphanVol', style: 'pad', voice: 'violin', shift: -12, bars: [ // a violin over a soft piano, in A minor
    ['Am', [[0, 76, 2], [2, 74, 1]]], ['Fo', [[0, 72, 3]]], ['C', [[0, 67, 1.5], [1.5, 69, 0.5], [2, 72, 1]]], ['E', [[0, 71, 3]]],
    ['Am', [[0, 72, 2], [2, 71, 1]]], ['Dmo', [[0, 69, 2], [2, 65, 1]]], ['E', [[0, 68, 1.5], [1.5, 69, 0.5], [2, 71, 1]]], ['Am', [[0, 69, 3]]],
    ['Fo', [[0, 77, 2], [2, 76, 1]]], ['C', [[0, 76, 1.5], [1.5, 74, 0.5], [2, 72, 1]]], ['Dmo', [[0, 74, 2], [2, 72, 1]]], ['Am', [[0, 72, 1], [1, 71, 1], [2, 69, 1]]],
    ['Fo', [[0, 69, 2], [2, 72, 1]]], ['Dmo', [[0, 74, 2], [2, 77, 1]]], ['E', [[0, 76, 2], [2, 74, 1]]], ['E', [[0, 71, 3]]],
  ] },
  mary: { beat: 'maryBeat', vol: 'maryVol', style: 'waltz', voice: 'guitar', shift: -12, bars: [ // a bright waltz in D major, her key
    ['D', [[0, 74, 1], [1, 78, 1], [2, 81, 1]]], ['G', [[0, 83, 2], [2, 81, 1]]], ['A7m', [[0, 79, 1], [1, 78, 1], [2, 76, 1]]], ['D', [[0, 78, 3]]],
    ['Bm', [[0, 78, 1], [1, 79, 1], [2, 81, 1]]], ['G', [[0, 83, 1.5], [1.5, 81, 0.5], [2, 79, 1]]], ['A7m', [[0, 76, 1], [1, 78, 1], [2, 79, 1]]], ['D', [[0, 78, 2], [2, 74, 1]]],
    ['G', [[0, 79, 1], [1, 83, 1], [2, 86, 1]]], ['D', [[0, 86, 2], [2, 81, 1]]], ['Em', [[0, 83, 1], [1, 79, 1], [2, 76, 1]]], ['A7m', [[0, 81, 3]]],
    ['G', [[0, 83, 1.5], [1.5, 81, 0.5], [2, 79, 1]]], ['A7m', [[0, 78, 1], [1, 76, 1], [2, 73, 1]]], ['D', [[0, 74, 1], [1, 78, 1], [2, 81, 1]]], ['D', [[0, 86, 3]]],
  ] },
};
const SCORES = {};
function scoreOf(name) { // the piece as a flat list of notes: { t beat, m, d beats, v loudness, voice }
  if (SCORES[name]) return SCORES[name];
  const T = MUSIC[name], ev = [];
  T.bars.forEach(([ch, mel], b) => {
    const [bass, [x, y, z]] = CH[ch], t0 = b * 3;
    if (T.style === 'nocturne') { // the left hand: bass, then the chord rolled up and back in quavers
      ev.push({ t: t0, m: bass, d: 3, v: 0.6 });
      [bass + 12, x, y, z, y].forEach((m, i) => ev.push({ t: t0 + 0.5 * (i + 1), m, d: 1.4, v: 0.36 }));
    } else if (T.style === 'pad') { // a low bass, and a cold, faint chord high above the violin
      ev.push({ t: t0, m: bass, d: 3, v: 0.45 }); [x, y, z].forEach((m, i) => ev.push({ t: t0 + 1 + i * 0.08, m: m + 12, d: 1.5, v: 0.13 }));
    } else { // a waltz on the guitar: the bass on one, the chord brushed on two and three
      ev.push({ t: t0, m: bass, d: 2, v: 0.6, voice: 'guitar' });
      [1, 2].forEach(q => [x, y, z].forEach((m, i) => ev.push({ t: t0 + q + i * 0.025, m, d: 0.8, v: q === 1 ? 0.3 : 0.24, voice: 'guitar' })));
    }
    mel.forEach(([bt, m, d]) => {
      const vio = T.voice === 'violin';
      ev.push({ t: t0 + bt, m: m + (T.shift || 0), d: vio ? d * 0.78 : d, v: vio ? 0.85 : 0.75, voice: T.voice, mel: true }); // the violin lets go before the next note
    });
  });
  ev.sort((p, q) => p.t - q.t); return (SCORES[name] = ev);
}

const SFX = {
  noise: null, amb: null, scrape: null,
  buf(ac) {
    if (this.noise) return this.noise;
    const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0);
    let s = 7; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; }
    return (this.noise = b);
  },
  src(a, filt, freq, q = 1) {
    const n = a.ac.createBufferSource(); n.buffer = this.buf(a.ac); n.loop = true;
    const f = a.ac.createBiquadFilter(); f.type = filt; f.frequency.value = freq; f.Q.value = q;
    n.connect(f); return { n, f };
  },
  // The room: a low drone, workshop murmur, lamp hiss. Gains are eased by setAmbience.
  ambience(a) {
    if (this.amb || !a) return;
    const ac = a.ac, out = ac.createGain(); out.gain.value = 0; out.connect(a.out);
    const drone = ac.createGain(); drone.gain.value = 0.05; drone.connect(out);
    [55, 82.4, 110.3].forEach((fq, i) => { const o = ac.createOscillator(); o.type = i === 2 ? 'triangle' : 'sine'; o.frequency.value = fq; o.detune.value = i * 4; o.connect(drone); o.start(); });
    const mur = this.src(a, 'bandpass', 380, 0.7), mg = ac.createGain(); mg.gain.value = 0.05; mur.f.connect(mg).connect(out); mur.n.start();
    const hiss = this.src(a, 'highpass', 5200, 0.5), hg = ac.createGain(); hg.gain.value = 0.012; hiss.f.connect(hg).connect(out); hiss.n.start();
    const sc = this.src(a, 'bandpass', 2600, 2.2), sg = ac.createGain(); sg.gain.value = 0; sc.f.connect(sg).connect(a.out); sc.n.start();
    this.amb = { out, mg }; this.scrape = { g: sg, f: sc.f };
  },
  setAmbience(a, level, murmur) {
    if (!this.amb) return;
    const t = a.ac.currentTime;
    this.amb.out.gain.setTargetAtTime(level, t, 0.6);
    this.amb.mg.gain.setTargetAtTime(0.05 * murmur, t, 0.8);
  },
  // Knife on wood: louder with a faster stroke.
  setScrape(a, speed) {
    if (!this.scrape) return;
    const t = a.ac.currentTime, v = Math.min(0.22, speed / 2600);
    this.scrape.g.gain.setTargetAtTime(v, t, 0.03);
    this.scrape.f.frequency.setTargetAtTime(1900 + Math.min(1800, speed * 0.8), t, 0.05);
  },
  burst(a, filt, freq, dur, vol, at = 0, q = 1) {
    const ac = a.ac, t = ac.currentTime + at, s = this.src(a, filt, freq, q), g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.f.connect(g).connect(a.out); this.k = ((this.k || 0) + 0.37) % 1.5; s.n.start(t, this.k); s.n.stop(t + dur + 0.05);
  },
  thump(a, freq, dur, vol, at = 0) {
    const ac = a.ac, t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * 0.5, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.out); o.start(t); o.stop(t + dur + 0.02);
  },
  cough(a, heavy) {
    const n = heavy ? 6 : 3;
    for (let i = 0; i < n; i++) {
      const at = i * (heavy ? 0.42 : 0.36) + (i % 2) * 0.05;
      this.burst(a, 'lowpass', 900 - i * 40, 0.24, heavy ? 0.5 : 0.36, at, 0.8);
      this.burst(a, 'bandpass', 420, 0.16, 0.2, at + 0.02, 2);
      this.thump(a, 120, 0.12, 0.25, at);
    }
    for (let i = 0; i < (heavy ? 4 : 2); i++) this.thump(a, 300 + i * 40, 0.05, 0.08, i * 0.4 + 0.1); // the bench rattles
  },
  tick(a) { for (let i = 0; i < 3; i++) { this.thump(a, 2600 - i * 300, 0.03, 0.07, i * 0.11); } },
  knock(a) { this.thump(a, 190, 0.18, 0.4); this.burst(a, 'bandpass', 900, 0.08, 0.15, 0, 3); },
  pat(a) { this.burst(a, 'lowpass', 500, 0.12, 0.18); },
  swish(a) { this.burst(a, 'bandpass', 1400, 0.3, 0.3, 0, 0.6); this.thump(a, 90, 0.2, 0.2); },
  puff(a) { this.burst(a, 'lowpass', 700, 0.4, 0.12); },
  rooster(a) {
    const ac = a.ac, notes = [[520, 0.16], [700, 0.14], [820, 0.18], [640, 0.6]];
    let at = ac.currentTime + 0.05;
    notes.forEach(([f, d]) => {
      const o = ac.createOscillator(), g = ac.createGain(), bp = ac.createBiquadFilter();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.9, at); o.frequency.linearRampToValueAtTime(f, at + d * 0.4); o.frequency.linearRampToValueAtTime(f * 0.8, at + d);
      bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 1.5;
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.09, at + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, at + d);
      o.connect(bp).connect(g).connect(a.out); o.start(at); o.stop(at + d + 0.02); at += d * 0.9;
    });
  },
  bell(a) {
    const ac = a.ac, t = ac.currentTime;
    [[196, 0.18, 4], [392, 0.08, 3], [470, 0.05, 2.4], [588, 0.04, 2]].forEach(([f, v, d]) => {
      const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(a.out); o.start(t); o.stop(t + d);
    });
  },
  snip(a) { this.burst(a, 'highpass', 3000, 0.06, 0.3); this.thump(a, 1800, 0.04, 0.1, 0.02); },
  pluck(a) { this.burst(a, 'bandpass', 1200, 0.08, 0.2, 0, 2); },
  water(a) { this.burst(a, 'bandpass', 3000 + (this.k || 0) * 400, 0.12, 0.05, 0, 0.8); this.k = ((this.k || 0) + 0.37) % 1.5; },
  step(a) { this.burst(a, 'lowpass', 600, 0.1, 0.2); this.thump(a, 80, 0.08, 0.15); },
  creak(a) { this.thump(a, 140, 0.2, 0.12); this.burst(a, 'bandpass', 700, 0.18, 0.06, 0.02, 6); },
  chime(a, f) {
    const ac = a.ac, t = ac.currentTime;
    [[f, 0.1], [f * 2, 0.03]].forEach(([q, v]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = q;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4); o.connect(g).connect(a.out); o.start(t); o.stop(t + 1.5); });
  },
  // ---- Music: a sparse piano theme for John, and the music box of the wedding waltz ----
  midi(n) { return 440 * Math.pow(2, (n - 69) / 12); },
  music(a) { // all music runs through one gain, so a hard silence can cut it
    if (!this.mus) { this.mus = a.ac.createGain(); this.mus.gain.value = 1; this.mus.connect(a.out); }
    return this.mus;
  },
  cutMusic(a) { const m = this.mus; if (!m) return; this.mus = null; m.gain.setTargetAtTime(0, a.ac.currentTime, 0.02); setTimeout(() => m.disconnect(), 300); }, // stop every note already scheduled
  setMusic(a, v, tau = 0.4) { if (this.mus) this.mus.gain.setTargetAtTime(v, a.ac.currentTime, tau); },
  note(a, f, at, dur, vol, kind) {
    const ac = a.ac, t = ac.currentTime + at, g = ac.createGain(), lp = ac.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = kind === 'box' ? 9000 : 2400;
    const parts = kind === 'box' ? [[1, 1, 'sine'], [4, 0.22, 'sine'], [6.3, 0.06, 'sine']] : [[1, 1, 'triangle'], [2, 0.35, 'sine'], [3, 0.12, 'sine']];
    const ring = kind === 'box' ? Math.min(1.6, dur + 0.9) : dur + 1.6;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (kind === 'box' ? 0.004 : 0.012)); g.gain.exponentialRampToValueAtTime(0.0001, t + ring);
    g.connect(lp).connect(this.music(a));
    parts.forEach(([m, v, type]) => { const o = ac.createOscillator(), og = ac.createGain(); o.type = type; o.frequency.value = f * m; og.gain.value = v; o.connect(og).connect(g); o.start(t); o.stop(t + ring + 0.05); });
  },
  // notes: [midi or null for a rest, beats]; returns the phrase's length in seconds
  phrase(a, notes, beat, vol, kind) {
    let at = 0.02;
    notes.forEach(([n, b]) => { if (n != null) [].concat(n).forEach(m => this.note(a, this.midi(m), at, b * beat, vol, kind)); at += b * beat; });
    return at;
  },
  theme(a, vol) { // John's theme: D minor, slow, with long silences between the notes
    return this.phrase(a, [[[50, 57], 1], [62, 1.5], [65, 1], [64, 0.5], [62, 2], [null, 1], [[48, 60], 1], [57, 1], [[50, 62], 3]], 0.78, vol, 'piano');
  },
  waltz(a, part, vol) { // the wedding waltz on a music box, heard in three pieces as the tulips turn yellow
    const P = [
      [[74, 1], [78, 1], [81, 1], [79, 2], [78, 1]],
      [[76, 1], [78, 1], [79, 1], [78, 2], [76, 1]],
      [[74, 1], [78, 1], [81, 1], [86, 2], [85, 0.5], [83, 0.5], [81, 3]],
    ];
    return this.phrase(a, P[part], 0.36, vol, 'box');
  },
  carve(a) { this.burst(a, 'bandpass', 2300 + (this.k || 0) * 300, 0.32, 0.14, 0, 2.2); this.thump(a, 900, 0.03, 0.05, 0.02); },
  tock(a, hi) { this.thump(a, hi ? 1500 : 1150, 0.05, 0.12); this.burst(a, 'highpass', 4000, 0.03, 0.05); },
  // ---- Day 1 ----
  bop(a, v = 1) { // "bộp bộp": a heavy step on stone, and its echo
    [[0, 1], [0.17, 0.3], [0.34, 0.12]].forEach(([at, k]) => { this.thump(a, 118, 0.13, 0.5 * v * k, at); this.burst(a, 'bandpass', 760, 0.07, 0.26 * v * k + 0.0002, at, 1.6); });
  },
  scratch(a) { this.burst(a, 'highpass', 3600, 0.14, 0.13); },
  match(a) { this.burst(a, 'highpass', 2600, 0.5, 0.3); this.burst(a, 'lowpass', 600, 0.9, 0.16, 0.12); },
  hammer(a) { this.thump(a, 420, 0.07, 0.09); this.burst(a, 'bandpass', 1500, 0.05, 0.05, 0, 4); },
  wipe(a) { this.burst(a, 'bandpass', 1900, 0.2, 0.07, 0, 5); },
  glass(a) { this.chime(a, 1750); },
  thudSoft(a) { this.thump(a, 95, 0.22, 0.4); this.burst(a, 'lowpass', 420, 0.16, 0.2); },
  voice(a, f, at, dur, vol) { // a wordless "ha"
    const ac = a.ac, t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(), bp = ac.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 1.12, t); o.frequency.linearRampToValueAtTime(f * 0.9, t + dur); bp.type = 'bandpass'; bp.frequency.value = f * 4; bp.Q.value = 1.4;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(bp).connect(g).connect(a.out); o.start(t); o.stop(t + dur + 0.02);
  },
  laugh(a, v = 1) { [[150, 0], [190, 0.22], [128, 0.4]].forEach(([f, at]) => { for (let i = 0; i < 5; i++) this.voice(a, f * (1 - i * 0.03), at + i * 0.19, 0.13, 0.055 * v * (1 - i * 0.12)); }); },
  giggle(a) { [[430, 0], [520, 0.12]].forEach(([f, at]) => { for (let i = 0; i < 4; i++) this.voice(a, f * (1 + (i % 2) * 0.1), at + i * 0.13, 0.09, 0.035); }); },
  warm(a, part, vol) { // Mary's theme: D major, the same key as the waltz it will become
    const P = [[[62, 1], [66, 1], [69, 2]], [[[50, 62], 1], [66, 1], [69, 1.5], [71, 0.5], [[55, 69], 2], [66, 1], [67, 1], [[57, 66], 2], [64, 2]], [[[50, 66], 1], [69, 1], [74, 2], [[55, 71], 1], [69, 1], [[50, 66], 4]]];
    return this.phrase(a, P[part], 0.52, vol, 'piano');
  },
  warmNote(a, n) { this.guitarNote(a, [62, 66, 69, 74, 71, 69, 66, 69, 74, 78][n % 10], 0, tune.maryVol * 0.9, 1, a.out); },
  // ---- Day 2 ----
  mutter(a) { [[118, 0], [104, 0.2], [132, 0.46], [98, 0.7]].forEach(([f, at]) => this.voice(a, f, at, 0.17, 0.016)); }, // men talking behind glass
  scrapeChair(a) { this.burst(a, 'bandpass', 520, 0.3, 0.14, 0, 3); this.thump(a, 150, 0.12, 0.08); },
  ratchet(a) { this.thump(a, 1900, 0.025, 0.09); this.burst(a, 'highpass', 3800, 0.03, 0.06, 0.01); },
  weddingBar(a, bar, sec, vol) { // at the wedding a bright piano joins the music box, in its time: bass on one, the chord on two and three, a run up on three
    if (!this.wedBus) { const g = a.ac.createGain(); g.connect(a.out); g.connect(this.verbIn(a)); this.wedBus = g; }
    const [bass, [x, y, z]] = CH[['D', 'G', 'A7m', 'D', 'D', 'G', 'A7m'][bar % 7]], bus = this.wedBus;
    this.pianoNote(a, bass, 0, vol * 0.75, sec * 2, bus); this.pianoNote(a, bass + 12, sec * 0.02, vol * 0.35, sec * 2, bus);
    [1, 2].forEach(q => [x + 12, y + 12, z + 12].forEach((m, i) => this.pianoNote(a, m, sec * q + i * 0.012, vol * (q === 1 ? 0.42 : 0.34), sec * 0.9, bus)));
    if (bar % 2 === 1) [y, z, x + 12].forEach((m, i) => this.pianoNote(a, m, sec * (2.5 + i / 6), vol * 0.25, sec * 0.5, bus)); // a little lift into the next bar
  },
  boxNote(a, m, dur, vol) { this.note(a, this.midi(m), 0.01, dur, vol, 'box'); },
  // ---- Day 3 ----
  thunder(a) { this.burst(a, 'lowpass', 150, 2.6, 0.3); this.thump(a, 46, 1.8, 0.2, 0.1); },
  wind(a) { this.burst(a, 'bandpass', 480, 0.8, 0.09, 0, 0.8); },
  nail(a) { this.burst(a, 'bandpass', 1300, 0.28, 0.12, 0, 9); this.thump(a, 240, 0.12, 0.2, 0.05); [0.34, 0.46].forEach((at, i) => this.thump(a, 2900 - i * 300, 0.05, 0.07, at)); }, // it shrieks out of the wood and drops
  stitch(a) { this.burst(a, 'highpass', 2400, 0.16, 0.06); this.thump(a, 1300, 0.03, 0.05); },
  paper(a) { [0, 0.07, 0.16].forEach(at => this.burst(a, 'highpass', 2800, 0.09, 0.1, at)); },
  crumple(a) { [0, 0.04, 0.09, 0.13].forEach((at, i) => this.burst(a, 'bandpass', 2200 + i * 500, 0.06, 0.2, at, 1.4)); },
  slam(a) { this.thump(a, 85, 0.35, 0.7); this.burst(a, 'lowpass', 700, 0.18, 0.5); this.thump(a, 320, 0.08, 0.14, 0.12); },
  tin(a) { [[0, 1], [0.18, 0.6], [0.3, 0.35], [0.38, 0.2]].forEach(([at, k]) => { this.thump(a, 1500, 0.09, 0.2 * k, at); this.burst(a, 'bandpass', 3100, 0.08, 0.14 * k, at, 8); }); },
  pen(a) { this.burst(a, 'highpass', 4200, 0.2, 0.045); },
  release(a, vol) { // John's own theme, its one minor third turned major
    return this.phrase(a, [[[50, 57], 1], [62, 1.5], [66, 1], [64, 0.5], [62, 2], [[55, 59], 1], [67, 1], [66, 1], [[50, 57, 62, 66], 4]], 0.82, vol, 'piano');
  },
  // ---- The three pieces of music that run under the scenes -------------------------------
  // present: a slow nocturne in D minor under John's present; orphan: a sad violin over piano for
  // the orphanage; mary: a bright waltz in D major for the memories of Mary. One plays at a time,
  // each crossfades in and out, and each carries on from where it was when it comes back.
  verbIn(a) { // a little room for all of them: two soft echoes, darkened
    if (!this.verb) {
      const ac = a.ac, inp = ac.createGain(), wet = ac.createGain(); wet.gain.value = 0.3; wet.connect(a.out);
      [[0.29, 0.34], [0.43, 0.28]].forEach(([d, f]) => { const dl = ac.createDelay(1), fb = ac.createGain(), lp = ac.createBiquadFilter(); dl.delayTime.value = d; fb.gain.value = f; lp.type = 'lowpass'; lp.frequency.value = 1500; inp.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(wet); });
      this.verb = inp;
    }
    return this.verb;
  },
  trackBus(a, name) {
    this.tb = this.tb || {};
    if (!this.tb[name]) { const g = a.ac.createGain(); g.gain.value = 0; g.connect(a.out); g.connect(this.verbIn(a)); this.tb[name] = g; }
    return this.tb[name];
  },
  pianoNote(a, m, at, vol, dur, bus) { // a soft felt piano: a quick knock, then a fall that lasts as long as the pedal holds
    const ac = a.ac, t = ac.currentTime + at, f = this.midi(m), g = ac.createGain(), lp = ac.createBiquadFilter();
    const ring = clamp(dur + 1.6 - clamp((m - 60) / 24, 0, 1), 1.1, 5.5);
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(5000, f * 7), t); lp.frequency.exponentialRampToValueAtTime(Math.max(300, f * 1.8), t + Math.min(2.4, ring));
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(vol * 0.38, t + 0.45); g.gain.exponentialRampToValueAtTime(0.0001, t + ring);
    g.connect(lp); lp.connect(bus);
    [[1, 1, 0], [1, 0.45, 4], [2, 0.24, -3], [3, 0.07, 2], [4.02, 0.025, 0]].forEach(([k, v, det]) => { const o = ac.createOscillator(), og = ac.createGain(); o.type = 'sine'; o.frequency.value = f * k; o.detune.value = det; og.gain.value = v; o.connect(og); og.connect(g); o.start(t); o.stop(t + ring + 0.05); });
  },
  violinNote(a, m, at, dur, vol, bus) { // a bowed string: it swells in, sings with a vibrato that comes late, and lets go
    const ac = a.ac, t = ac.currentTime + at, f = this.midi(m), end = t + dur, g = ac.createGain(), lp = ac.createBiquadFilter(), body = ac.createBiquadFilter(), lfo = ac.createOscillator(), lg = ac.createGain();
    lp.type = 'lowpass'; lp.frequency.value = 1700; lp.Q.value = 0.4; body.type = 'peaking'; body.frequency.value = 480; body.gain.value = 5; body.Q.value = 1.2;
    lfo.frequency.value = 5.3; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(0, t + 0.3); lg.gain.linearRampToValueAtTime(9, t + 1); lfo.connect(lg);
    const att = Math.min(0.45, dur * 0.35);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * 0.8, t + att); g.gain.linearRampToValueAtTime(vol, t + Math.max(att, dur * 0.5)); g.gain.linearRampToValueAtTime(vol * 0.6, end); g.gain.exponentialRampToValueAtTime(0.0001, end + 0.22);
    g.connect(body); body.connect(lp); lp.connect(bus);
    [[0, 1], [7, 0.6], [-6, 0.5]].forEach(([det, v]) => { const o = ac.createOscillator(), og = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det; lg.connect(o.detune); og.gain.value = v * 0.33; o.connect(og); og.connect(g); o.start(t); o.stop(end + 0.5); });
    lfo.start(t); lfo.stop(end + 0.5);
  },

  guitarNote(a, m, at, vol, dur, bus) { // a nylon string, plucked (Karplus-Strong, worked out once per note and kept)
    const ac = a.ac, sr = ac.sampleRate, key = sr + ':' + m; this.gtr = this.gtr || {};
    if (!this.gtr[key]) {
      const f = this.midi(m), N = Math.max(2, Math.round(sr / f)), len = Math.floor(sr * 3), buf = ac.createBuffer(1, len, sr), y = buf.getChannelData(0);
      const keep = Math.pow(0.001, 1 / (f * clamp(4.2 - (m - 40) / 18, 1.4, 4.2))); // low strings ring longer
      let r = 12345; for (let n = 0; n < N; n++) { r = (r * 1103515245 + 12345) & 0x7fffffff; y[n] = r / 0x3fffffff - 1; }
      for (let n = 1; n < N; n++) y[n] = 0.5 * (y[n] + y[n - 1]); // a soft thumb, not a pick
      for (let n = N + 1; n < len; n++) y[n] = keep * 0.5 * (y[n - N] + y[n - N - 1]);
      this.gtr[key] = buf;
    }
    const t = ac.currentTime + at, src = ac.createBufferSource(), g = ac.createGain(), lp = ac.createBiquadFilter(), end = t + Math.max(0.5, dur) + 0.9;
    src.buffer = this.gtr[key]; lp.type = 'lowpass'; lp.frequency.value = 2600;
    g.gain.setValueAtTime(vol * 4.5, t); g.gain.setValueAtTime(vol * 4.5, end - 0.5); g.gain.linearRampToValueAtTime(0.0001, end);
    src.connect(lp); lp.connect(g); g.connect(bus); src.start(t); src.stop(end + 0.05);
  },
  playEvent(a, e, at, vol, beat, bus) {
    const v = vol * e.v;
    if (e.voice === 'violin') this.violinNote(a, e.m, at, e.d * beat, v, bus);
    else if (e.voice === 'guitar') this.guitarNote(a, e.m, at, v, e.d * beat, bus);
    else this.pianoNote(a, e.m, at, v, e.d * beat, bus);
  },
  seek(name, beats) { this.pos = this.pos || {}; this.pos[name] = beats; if (this.run && this.run.name === name) this.run = null; },
  tracks(a, dt, want) { // every frame: crossfade to the piece wanted, and schedule its notes a little ahead on the audio clock, so the beat stays even
    const now = a.ac.currentTime; this.pos = this.pos || {};
    for (const name in MUSIC) this.trackBus(a, name).gain.setTargetAtTime(name === want ? 1 : 0, now, name === want ? (name === 'orphan' ? 0.45 : 0.9) : 0.6);
    const R = this.run;
    if (R && R.name !== want) { this.pos[R.name] = Math.max(0, (now - R.origin) / R.beat); this.run = null; } // remember where it was
    if (!want) return;
    const T = MUSIC[want], beat = tune[T.beat];
    if (!this.run) { const p = this.pos[want] || 0; this.run = { name: want, beat, origin: now + 0.06 - p * beat, upTo: p }; }
    const run = this.run, L = T.bars.length * 3, until = (now + 0.25 - run.origin) / beat, vol = tune[T.vol], bus = this.trackBus(a, want);
    if (until <= run.upTo) return;
    for (const e of scoreOf(want)) for (let k = Math.floor(run.upTo / L); k <= Math.floor(until / L); k++) {
      const b = k * L + e.t; if (b < run.upTo || b >= until) continue;
      this.playEvent(a, e, Math.max(0, run.origin + b * beat - now), vol, beat, bus);
    }
    run.upTo = until;
  },
  marySwing(a, n) { // the horse's rocking plays Mary's tune note by note, on the guitar
    const mel = scoreOf('mary').filter(e => e.mel), e = mel[n % mel.length], bar = Math.floor(e.t / 3);
    this.guitarNote(a, e.m, 0, tune.maryVol * 1.1, 1.2, a.out);
    if (e.t % 3 === 0) { const [bass] = CH[MUSIC.mary.bars[bar][0]]; this.guitarNote(a, bass, 0.02, tune.maryVol * 0.7, 2, a.out); }
    const next = mel.find((x, i) => i > n % mel.length && x.t % 3 === 0); this.seek('mary', next ? next.t : 0); // the waltz picks up at the next bar
  },

  door(a) { this.thump(a, 70, 0.5, 0.35); this.burst(a, 'bandpass', 300, 0.4, 0.08, 0.05, 4); },
};
