// The adventure engine: scenes, actors, scripts, verbs, inventory and saves.
// It knows nothing about the story. Scenes are plain data plus small async scripts.
import { findPath, inside } from './path.js';
import { sfx, ambience } from './audio.js';

export const W = 320, H = 140;
export const VERBS = [['look', 'Look at'], ['take', 'Pick up'], ['use', 'Use'], ['open', 'Open'], ['close', 'Close'], ['push', 'Move'], ['talk', 'Talk to'], ['give', 'Give'], ['think', 'Think']];
const SAVE = 'huck-save-1';
const wait = ms => new Promise(r => setTimeout(r, ms));
const val = (v, ...a) => (typeof v === 'function' ? v(...a) : v);

export class Game {
  constructor({ scenes, items, generic, combine, hint, start, atlas, images, ui, canvas, skin }) {
    Object.assign(this, { scenes, items, generic, combine, hintFor: hint, start, atlas, images, ui, skin });
    this.cx = canvas.getContext('2d'); this.cx.imageSmoothingEnabled = false;
    this.dark = Object.assign(document.createElement('canvas'), { width: W, height: H });
    this.speed = 1; this.verb = null; this.item = null; this.busy = 0; this.t = 0; this.tint = 0;
    this.actors = {}; this.fxs = []; this.running = false;
    this.last = performance.now(); requestAnimationFrame(t => this.frame(t));
  }

  // ---- state -------------------------------------------------------------
  fresh() { return { v: 1, scene: this.start.scene, inv: [], f: {}, huck: { ...this.start.huck } }; }
  get f() { return this.s.f; }
  hasSave() { try { return !!JSON.parse(localStorage.getItem(SAVE)); } catch { return false; } }
  save() { try { const h = this.actors.huck; this.s.huck = { x: h.x, y: h.y, dir: h.dir }; localStorage.setItem(SAVE, JSON.stringify(this.s)); } catch { /* private mode: play on without saving */ } }
  store(s) { try { localStorage.setItem(SAVE, JSON.stringify(s)); } catch { /* ignored */ } }   // e.g. the start of a later act
  clearSave() { try { localStorage.removeItem(SAVE); } catch { /* ignored */ } }
  begin(load) {
    let s; if (load) try { s = JSON.parse(localStorage.getItem(SAVE)); } catch { /* fall through to a fresh game */ }
    this.s = s && s.v === 1 && this.scenes[s.scene] ? s : this.fresh();
    this.epoch = (this.epoch || 0) + 1; this.actors = {}; this.fxs = []; this.busy = 0; this.tint = 0; this.running = true; this.select(null);
    const h = this.s.huck; this.place('huck', h.x, h.y, h.dir); this.ui.inventory(this); this.mood();
    if (!s || s !== this.s) this.run(() => this.scene.first?.(this)); else { this.scene.cast?.(this); this.scene.restore?.(this); }
  }
  get scene() { return this.scenes[this.s.scene]; }
  mood() { ambience(val(this.scene.ambience, this.s)); }

  has(i) { return this.s.inv.includes(i); }
  gain(i) { if (!this.has(i)) { this.s.inv.push(i); sfx('take'); this.ui.inventory(this, i); } }
  drop(i) { this.s.inv = this.s.inv.filter(x => x !== i); this.ui.inventory(this); }
  swap(a, b) { const k = this.s.inv.indexOf(a); if (k < 0) return this.gain(b); this.s.inv[k] = b; sfx('take'); this.ui.inventory(this, b); }

  // ---- actors ------------------------------------------------------------
  place(who, x, y, dir = 'f') { return this.actors[who] = { who, x, y, dir, pose: null, path: null, talk: false }; }
  remove(who) { delete this.actors[who]; }
  pose(who, p, z) { const a = this.actors[who]; if (a) { a.pose = p; a.z = z; } }
  async act(poses, ms = 260, who = 'huck') { for (const p of poses) { this.pose(who, p); await this.pause(ms); } this.pose(who, null); }
  pause(ms) { return this.guard(wait(ms / this.speed)); }
  // A restarted game must never be driven by an old script.
  async guard(p) { const e = this.epoch, r = await p; if (e !== this.epoch) await new Promise(() => {}); return r; }

  walk(who, x, y, dir, { straight = false, speed = 66 } = {}) {
    const a = this.actors[who]; if (!a) return Promise.resolve();
    const sc = this.scene, blocks = (sc.blocks || []).filter(b => !b.if || b.if(this.f)).map(b => b.poly);
    const p = straight ? [] : findPath(sc.walk, blocks, [a.x, a.y], [x, y]);
    const e = p.at(-1); if (straight || dir && (!e || Math.hypot(e[0] - x, e[1] - y) < 26)) if (!e || e[0] !== x || e[1] !== y) p.push([x, y]);
    a.done?.(false);
    return this.guard(new Promise(done => { a.path = p; a.v = speed; a.stepT = 0; a.done = ok => { a.path = null; a.done = null; if (ok && dir) a.dir = dir; done(ok); }; if (!p.length) a.done(true); }));
  }
  move(a, dt) {
    if (!a.path) return;
    let d = a.v * dt * this.speed;
    while (d > 0 && a.path?.length) {
      const [x, y] = a.path[0], dx = x - a.x, dy = y - a.y, l = Math.hypot(dx, dy * 1.7);
      if (Math.abs(dx) > .6) a.dir = dx < 0 ? 'l' : 'r';
      if (l <= d) { a.x = x; a.y = y; a.path.shift(); d -= l; } else { a.x += dx * d / l; a.y += dy * d / l; a.dist = (a.dist || 0) + d; d = 0; }
    }
    a.stepT += dt * this.speed; if (a.stepT > .3) { a.stepT = 0; sfx('step', .35, .9 + Math.random() * .3); }
    if (!a.path?.length) a.done?.(true);
  }

  // ---- script verbs ------------------------------------------------------
  async say(who, ...lines) {
    const a = this.actors[who];
    for (const text of lines) {
      if (a) a.talk = true;
      await this.guard(this.ui.speech(this, a, who, text));
      if (a) a.talk = false;
    }
  }
  huck(...l) { return this.say('huck', ...l); }
  choose(options) { return this.guard(this.ui.choose(options)); }
  async fade(to, ms = 450) { const from = this.tint, t0 = performance.now(), T = ms / this.speed; while (this.tint !== to) { await this.guard(wait(16)); const k = Math.min(1, (performance.now() - t0) / T); this.tint = k === 1 ? to : from + (to - from) * k; } }
  async goto(scene, x, y, dir, during) {
    await this.fade(1); this.actors = { huck: this.actors.huck }; this.fxs = []; const h = this.actors.huck; Object.assign(h, { x, y, dir, pose: null, z: undefined });
    this.s.scene = scene; await during?.(); this.scene.cast?.(this); this.mood(); this.ui.hover(null); await this.fade(0);
    await this.scene.enter?.(this);
  }
  async caption(text, ms) { await this.guard(this.ui.caption(this, text, ms)); }
  sfx(...a) { sfx(...a); }

  async run(fn) {
    if (this.busy) return; const e = this.epoch; this.busy = 1; this.ui.lock(true);
    try { await fn(); } finally { if (e === this.epoch) { this.busy = 0; this.pose('huck', null); this.ui.lock(false); this.ui.inventory(this); this.save(); } }
  }

  // ---- input -------------------------------------------------------------
  hotspots() { return this.scene.hotspots.filter(h => !h.if || h.if(this.f, this)); }
  label(h) { return val(h.name, this.f, this); }
  shape(h) { const r = val(h.rect, this.f, this); return r ? [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]] : h.poly; }
  self() { const a = this.actors.huck; return { id: 'huck', name: 'Huck', rect: [a.x - 8, a.y - 52, a.x + 8, a.y - 34], on: this.scenes.self.on, self: true }; }
  pick(x, y, pad = 0) {
    const list = [...this.hotspots()].reverse();
    const hit = list.find(h => inside(this.shape(h), x, y)); const me = this.self(), k = 'use:' + this.item, wear = this.item && me.on[k] && !hit?.on[k];   // clothes and food go to Huck himself
    if (hit?.top) return hit;
    if (inside(this.shape(me), x, y) && this.verb && (wear || !(this.item && hit))) return me;   // Huck never blocks what he stands in front of
    if (hit || !pad) return hit || null;
    let best = null, bd = pad; for (const h of list) for (const [px, py] of [[x - pad, y], [x + pad, y], [x, y - pad], [x, y + pad]]) if (inside(this.shape(h), px, py) && bd >= pad) { best = h; bd = 0; }
    return best;
  }
  select(verb, item = null) { this.verb = verb; this.item = item; this.ui.sentence(this); }
  // What a plain click does: the first one looks, later ones do the likely thing.
  defaultVerb(h) { return h.exit ? 'use' : !this.f.seen?.[`${this.s.scene}.${h.id}`] ? 'look' : val(h.def, this.f) || 'look'; }

  async think() { this.select(null); await this.run(async () => { const h = this.hintFor(this); this.hints = this.hints?.id === h.id ? { id: h.id, n: this.hints.n + 1 } : { id: h.id, n: 0 }; await this.huck(h.lines[Math.min(this.hints.n, h.lines.length - 1)]); }); }

  async onItem(id, alt) {
    if (this.busy) return;
    const verb = alt ? 'look' : this.verb;
    if (this.item && this.item !== id && (verb === 'use' || verb === 'give')) {
      const a = this.item; this.select(null);
      const c = this.combine[[a, id].sort().join('+')];
      return this.run(async () => { await (c ? this.exec(c) : this.exec(this.generic.combine)); });
    }
    if (verb === 'look') { this.select(null); return this.run(() => this.exec(this.items[id].look)); }
    if (verb && verb !== 'use' && verb !== 'give') { this.select(null); return this.run(() => this.exec(this.items[id].on?.[verb] ?? this.generic.item[verb] ?? this.items[id].look)); }
    this.select(verb || 'use', id);
  }

  async onScene(x, y, alt, pad = 0) {
    if (this.busy) return;
    const h = this.pick(x, y, pad);
    if (!h) { if (this.verb) this.select(null); this.actors.huck.talk = false; this.walk('huck', x, Math.max(y, 100)).then(ok => ok && this.save()); return; }
    return this.interact(h, alt ? 'look' : this.verb || this.defaultVerb(h), alt ? null : this.item);
  }

  async interact(h, verb, item) {
    if (this.busy) return;
    this.select(null);
    await this.run(async () => {
      if (verb === 'look' && !h.self) (this.f.seen ||= {})[`${this.s.scene}.${h.id}`] = 1;
      const at = val(h.at, this.f, this); if (at && !(verb === 'look' && !h.near)) await this.walk('huck', ...at);
      const on = h.on || {}; let r = item ? on[`${verb}:${item}`] ?? on['use:' + item] ?? on['item'] : on[verb];
      if (item && r === undefined) r = this.items[item].with ?? this.generic.use_item;
      if (r === undefined) r = this.generic[verb];
      await this.exec(r, h, item);
    });
  }
  async exec(r, h, item) {
    if (typeof r === 'function') r = await r(this, h, item);
    if (typeof r === 'string') await this.huck(r);
    else if (Array.isArray(r)) { this.cyc ||= new Map(); const n = this.cyc.get(r) || 0; this.cyc.set(r, n + 1); await this.huck(r[n % r.length]); }
  }

  // ---- drawing -----------------------------------------------------------
  blit(sheet, key, x = 0, y = 0, flip) {
    const r = this.atlas[sheet][key]; if (!r) throw new Error(`no sprite ${sheet}/${key}`);
    const [sx, sy, w, h, dx, dy] = r, c = this.cx, im = this.images[sheet + '_sheet'];
    if (flip) { c.save(); c.translate(Math.round(x), 0); c.scale(-1, 1); c.drawImage(im, sx, sy, w, h, dx, Math.round(y) + dy, w, h); c.restore(); }
    else c.drawImage(im, sx, sy, w, h, Math.round(x) + dx, Math.round(y) + dy, w, h);
  }
  sheet(a) { return this.skin?.(a, this.f) || a.who; }   // costumes
  frameOf(a) {
    const fr = this.atlas[this.sheet(a)];
    const n = a.pose && fr[a.pose + '0'] ? (fr[a.pose + '7'] ? 8 : 2) : 0;   // looping pose: saw, tug, chase
    if (n) return a.pose + ((a.path ? (a.dist || 0) / 6 : this.t * 5 * this.speed) | 0) % n;
    if (a.path && !a.pose) return 'walk' + (((a.dist || 0) / 5.4 | 0) % 8);
    let k = a.pose || { l: 'side', r: 'side', f: 'front', b: 'back' }[a.dir];
    if (a.talk && (this.t * 7 | 0) % 2 && fr[k + '_t']) k += '_t';
    else if (!a.talk && fr[k + '_b'] && (this.t + a.x * .1) % 3.7 < .13) k += '_b';
    return fr[k] ? k : 'side';
  }
  frame(now) {
    const dt = Math.min(.05, (now - this.last) / 1000); this.last = now; this.t += dt; requestAnimationFrame(t => this.frame(t));
    if (!this.running) return;
    for (const k in this.actors) this.move(this.actors[k], dt);
    this.draw(dt);
  }
  draw(dt) {
    const c = this.cx, sc = this.scene; if (!sc) return;
    c.globalAlpha = 1; c.drawImage(this.images[sc.id + '_bg'], 0, 0); sc.under?.(c, this.t, this);
    const list = sc.sprites.filter(s => !s.if || s.if(this.f, this)).map(s => ({ z: val(s.z, this.f) || 0, d: () => { const [x, y] = val(s.pos, this.f) || [0, 0]; this.blit(sc.id, s.img, x, y); } }));
    for (const k in this.actors) { const a = this.actors[k]; if (a.hidden) continue; list.push({ z: a.z ?? a.y, d: () => { if (!a.noShadow && !a.pose?.match(/lying|slump/)) { c.fillStyle = 'rgba(10,8,16,.32)'; c.beginPath(); c.ellipse(Math.round(a.x), Math.round(a.y), 9, 2.4, 0, 0, 7); c.fill(); } const m = a.dir === 'l' ? -1 : 1; if (a.prop) this.blit('icons', a.prop[0], a.x + a.prop[1] * m - 14, a.y + a.prop[2]); this.blit(this.sheet(a), this.frameOf(a), a.x, a.y, m < 0); } }); }
    list.sort((a, b) => a.z - b.z).forEach(s => s.d());
    sc.over?.(c, this.t, this);
    const L = sc.light?.(this.f, this); if (L) this.lights(L);
    sc.top?.(c, this.t, this);
    this.fxs = this.fxs.filter(p => { p.t += dt; if (p.t < 0) return true; const k = p.t / p.life; if (k >= 1) return false; c.fillStyle = p.c; c.fillRect(Math.round(p.x + p.vx * p.t), Math.round(p.y + p.vy * p.t + 60 * (p.g ?? 1) * p.t * p.t), p.s || 1, p.s || 1); return true; });
    if (this.tint) { c.fillStyle = `rgba(6,5,10,${this.tint})`; c.fillRect(0, 0, W, H); }
  }
  burst(x, y, cols, n = 14, sp = 40, o = {}) { for (let i = 0; i < n; i++) this.fxs.push({ x, y, vx: (Math.random() - .5) * sp, vy: -Math.random() * sp, t: 0, life: .4 + Math.random() * .5, c: cols[i % cols.length], ...o }); }
  // Night: a dark wash with finely stepped pools of light, so the falloff stays pixel-like.
  lights({ color, pools = [] }) {
    const d = this.dark.getContext('2d'); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, W, H); d.fillStyle = color; d.fillRect(0, 0, W, H);
    d.globalCompositeOperation = 'destination-out';
    for (const [x, y, r, k = 1] of pools) { const q = r + Math.sin(this.t * 9 + x) * 1.2 + Math.sin(this.t * 23) * .6; for (let i = 0; i < 16; i++) { d.fillStyle = `rgba(0,0,0,${.1 * k})`; d.beginPath(); d.ellipse(x, y, q * (1 - i * .058), q * .72 * (1 - i * .058), 0, 0, 7); d.fill(); } }
    this.cx.drawImage(this.dark, 0, 0);
  }
}
