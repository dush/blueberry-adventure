// All sound is synthesised here; there are no audio files.
let ac, master, amb, musicOn = true, timer, volume = .8;
const buf = {};
const SR = 22050;

function make(sec, f) {
  const b = ac.createBuffer(1, SR * sec, SR), d = b.getChannelData(0); const st = {};
  for (let i = 0; i < d.length; i++) d[i] = f(i / SR, st);
  return b;
}
const N = () => Math.random() * 2 - 1;
const lp = (st, k, v, a) => (st[k] = (st[k] || 0) + ((v - (st[k] || 0)) * a));
const saw = (t, s, grit) => { const c = (t % .42) / .42, e = Math.sin(Math.min(1, c * 1.15) * Math.PI); return (N() * .5 + Math.sin(t * 900 * grit + 5 * Math.sin(t * 60)) * (grit > 1 ? .8 : .12)) * e * (.6 + .4 * Math.sin(t * 500)) * .35; };
const DEF = {
  step: [.09, (t, s) => lp(s, 'a', N(), .12) * Math.exp(-t * 55) * .9],
  thud: [.35, (t, s) => (Math.sin(t * 380 * Math.exp(-t * 9)) + lp(s, 'a', N(), .2)) * Math.exp(-t * 14) * .8],
  chop: [.4, (t, s) => (N() * Math.exp(-t * 90) + Math.sin(t * 700 * Math.exp(-t * 6)) * Math.exp(-t * 22) + lp(s, 'a', N(), .3) * Math.exp(-t * 16)) * .8],
  crash: [.9, (t, s) => (lp(s, 'a', N(), .5) * Math.exp(-t * 6) + (Math.random() < .02 * Math.exp(-t * 3) ? N() : 0)) * .9],
  shot: [1.3, (t, s) => (N() * Math.exp(-t * 28) + lp(s, 'a', N(), .06) * 3 * Math.exp(-t * 4)) * .8],
  farshot: [1.6, (t, s) => lp(s, 'a', N(), .05) * 3 * (Math.exp(-t * 9) + .4 * Math.exp(-Math.abs(t - .45) * 7)) * .5],
  saw: [1.7, (t, s) => lp(s, 'a', saw(t, s, 1), .5)],
  shriek: [1.3, (t, s) => saw(t, s, 3.4)],
  splash: [1, (t, s) => lp(s, 'a', N(), .35 * Math.exp(-t * 2) + .02) * Math.min(1, t * 40) * Math.exp(-t * 4) * 1.6],
  oar: [.7, (t, s) => (lp(s, 'a', N(), .1) * Math.exp(-Math.abs(t - .3) * 9) + Math.sin(t * 1500 + 9 * Math.sin(t * 90)) * .1 * Math.exp(-t * 20)) * .9],
  creak: [.8, (t) => Math.sin(t * 900 + 14 * Math.sin(t * 34)) * (Math.sin(t * 210) > .3 ? 1 : 0) * Math.sin(t / .8 * Math.PI) * .16],
  take: [.14, (t) => Math.sin(t * (2400 + t * 9000)) * Math.exp(-t * 30) * .22],
  pig: [.6, (t) => ((t * (420 + 260 * Math.sin(t * 9)) % 1) - .5) * Math.sin(t / .6 * Math.PI) * .4],
  boom: [2.2, (t, s) => lp(s, 'a', N(), .03) * 5 * Math.exp(-t * 2.4) + Math.sin(t * 260 * Math.exp(-t * 5)) * Math.exp(-t * 7) * .6],
  thunder: [3, (t, s) => lp(s, 'a', N(), .035) * 5 * (Math.exp(-t * 5) + .6 * Math.exp(-Math.abs(t - .9) * 3) + .4 * Math.exp(-Math.abs(t - 1.8) * 3)) * .7],
  rattle: [1.1, (t) => N() * .28 * (Math.sin(t * 330) > .2 ? 1 : 0) * Math.sin(t / 1.1 * Math.PI)],
  snap: [.12, (t) => N() * Math.exp(-t * 60) * .8],
  squeak: [.25, (t) => Math.sin(t * (9000 + 3000 * Math.sin(t * 60))) * Math.sin(t / .25 * Math.PI) * .12],
  rustle: [.5, (t, s) => (N() - lp(s, 'a', N(), .4)) * .25 * Math.sin(t / .5 * Math.PI) * (.5 + .5 * Math.sin(t * 60))],
};

export function initAudio() {
  if (ac) { ac.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  ac = new C(); master = ac.createGain(); master.gain.value = volume; master.connect(ac.destination);
  for (const k in DEF) buf[k] = make(...DEF[k]);
  buf.noise = make(4, (t, s) => lp(s, 'a', N(), .04) * 4);
  music();
}
export function setVolume(v) { volume = v; if (master) master.gain.setTargetAtTime(v, ac.currentTime, .05); }
export function sfx(k, gain = 1, rate = 1) {
  if (!ac || !buf[k]) return;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; s.playbackRate.value = rate; g.gain.value = gain; s.connect(g).connect(master); s.start();
}

// Ambience: 'day' | 'night' | 'river' | 'cabin'
let kind;
export function ambience(k) {
  kind = k; if (!ac) return;
  if (amb) { const o = amb; o.g.gain.setTargetAtTime(0, ac.currentTime, .4); setTimeout(() => o.s.stop(), 2500); }
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = buf.noise; s.loop = true; f.type = 'lowpass'; f.frequency.value = { river: 700, rain: 2600 }[k] || 260; g.gain.value = 0;
  g.gain.setTargetAtTime({ river: .13, rain: .3 }[k] || .05, ac.currentTime, 1); s.connect(f).connect(g).connect(master); s.start(); amb = { s, g };
}
function chirp() {
  const t = ac.currentTime + .05, o = ac.createOscillator(), g = ac.createGain(); g.gain.value = 0; o.connect(g).connect(master);
  if (kind === 'night') { o.frequency.value = 4300; for (let i = 0; i < 6; i++) { g.gain.setValueAtTime(.018, t + i * .06); g.gain.setValueAtTime(0, t + i * .06 + .03); } }
  else { const b = 2300 + Math.random() * 900; for (let i = 0; i < 3; i++) { o.frequency.setValueAtTime(b, t + i * .13); o.frequency.linearRampToValueAtTime(b * 1.3, t + i * .13 + .07); g.gain.setValueAtTime(.016, t + i * .13); g.gain.linearRampToValueAtTime(0, t + i * .13 + .09); } }
  o.start(t); o.stop(t + .6);
}
function pluck(freq, when, gain) {     // Karplus-Strong string
  const n = Math.round(SR / freq), len = SR * 1.6 | 0, b = ac.createBuffer(1, len, SR), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = i < n ? N() * .6 : (d[i - n] + d[i - n + (i > n ? -1 : 0)]) * .4965;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = gain; s.connect(g).connect(master); s.start(when);
}
export function setMusic(on) { musicOn = on; }
function music() {   // an unhurried pentatonic pickin' that wanders, then rests
  const G = [0, 2, 4, 7, 9, 12, 14, 16]; let bar = 0, at = 3;
  timer = setInterval(() => {
    if (document.hidden || ac.state !== 'running') return;
    if (kind && kind !== 'rain' && Math.random() < (kind === 'night' ? .35 : .13)) chirp();
    if (!musicOn || kind === 'none') return;
    bar++; if (bar % 16 > 9) return;
    const t = ac.currentTime + .05, root = kind === 'night' ? 146.8 : 196, beat = .24;
    if (bar % 2) pluck(root / 2, t, .13);
    for (let i = 0; i < 4; i++) {
      if (Math.random() < .28) continue;
      at = Math.max(0, Math.min(7, at + ((Math.random() * 5) | 0) - 2));
      pluck(root * 2 ** ((G[at] - (kind === 'night' && G[at] % 12 === 4 ? 1 : 0)) / 12), t + i * beat, .07);
    }
  }, 960);
}
