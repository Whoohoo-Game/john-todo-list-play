// PROTOTYPE - NOT FOR PRODUCTION
// Question: If the player carves and every figure comes out identical, and the only gesture offered is brushing Paul's hand away, do they feel John's emptiness and coldness rather than a limited game?
// Date: 2026-12-13
// All sound is synthesized with Web Audio: no files.
'use strict';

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
  warmNote(a, n) { this.note(a, this.midi([62, 66, 69, 74, 71, 69, 66, 69, 74, 78][n % 10]), 0.01, 0.8, 0.12, 'box'); },
  // ---- Day 2 ----
  mutter(a) { [[118, 0], [104, 0.2], [132, 0.46], [98, 0.7]].forEach(([f, at]) => this.voice(a, f, at, 0.17, 0.016)); }, // men talking behind glass
  scrapeChair(a) { this.burst(a, 'bandpass', 520, 0.3, 0.14, 0, 3); this.thump(a, 150, 0.12, 0.08); },
  ratchet(a) { this.thump(a, 1900, 0.025, 0.09); this.burst(a, 'highpass', 3800, 0.03, 0.06, 0.01); },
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
  door(a) { this.thump(a, 70, 0.5, 0.35); this.burst(a, 'bandpass', 300, 0.4, 0.08, 0.05, 4); },
};
