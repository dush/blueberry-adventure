// Fast checks without a browser: scene data is sound, and random play never gets stuck.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const store = {}; const ctx = new Proxy({}, { get: () => () => {}, set: () => true });
globalThis.requestAnimationFrame = () => 0; globalThis.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } };
globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
const { Game } = await import('../src/engine/game.js'); const { inside } = await import('../src/engine/path.js');
const { items, combine, generic, self } = await import('../src/story/items.js'); const { hint, undone } = await import('../src/story/plan.js');
const cabin = (await import('../src/scenes/cabin.js')).default, yard = (await import('../src/scenes/yard.js')).default, river = (await import('../src/scenes/river.js')).default;
const scenes = { cabin, yard, river, self }; const atlas = JSON.parse(readFileSync('src/assets/atlas.json', 'utf8'));

function rng(a) { return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; }; }   // mulberry32
class Bot extends Game {           // the real engine with time, pictures and the player removed
  async walk(who, x, y, dir) { const a = this.actors[who]; if (a) { a.x = x; a.y = y; if (dir) a.dir = dir; } return true; }
  async pause() {} async fade(t) { this.tint = t; } async caption() {}
  async say(_, ...l) { for (const t of l) { assert.equal(typeof t, 'string'); assert.ok(t.length && !/undefined|\[object/.test(t), t); this.lines.add(t); } }
}
function bot(seed) {
  const r = rng(seed); const ui = new Proxy({ choose: async o => (r() * o.length) | 0 }, { get: (t, k) => t[k] ?? (() => {}) });
  const g = new Bot({ scenes, items, generic, combine, hint, atlas, images: {}, ui, canvas: { getContext: () => ctx }, start: { scene: 'cabin', huck: { x: 150, y: 124, dir: 'f' } } }); g.lines = new Set(); g.r = r; return g;
}
const settle = async g => { for (let i = 0; i < 4000 && g.busy && !g.over; i++) await (i % 50 === 49 ? new Promise(r => setImmediate(r)) : null); };

test('every sprite exists, every hotspot can be looked at and stood beside', () => {
  for (const s of [cabin, yard, river]) {
    for (const p of s.sprites) assert.ok(atlas[s.id][p.img], `${s.id}/${p.img}`);
    for (const h of s.hotspots) {
      assert.ok(h.on.look, `${s.id}/${h.id} has no look line`);
      for (const f of [{}, { chair: 'b' }]) { const at = typeof h.at === 'function' ? h.at(f) : h.at; assert.ok(at, `${s.id}/${h.id} has no standing place`); assert.ok(inside(s.walk, at[0], at[1]), `${s.id}/${h.id} stands outside the floor at ${at}`); }
      for (const k of Object.keys(h.on)) { const m = k.match(/^\w+:(.+)$/); if (m) assert.ok(items[m[1]], `${s.id}/${h.id}: unknown item ${m[1]}`); }
    }
  }
  for (const id in items) assert.ok(atlas.icons[id], `no icon for ${id}`);
  for (const k in combine) { assert.equal(k, k.split('+').sort().join('+')); for (const i of k.split('+')) assert.ok(items[i], i); }
});

test('the pig and the rocks only fit through the door, so the axe cannot be left too early', async () => {
  for (const load of ['pig', 'sack_rocks']) {
    const g = bot(7); g.begin(false); await settle(g); Object.assign(g.s, { scene: 'yard', inv: [load] }); Object.assign(g.f, { phase: 'escape', hole: true, scuff: true, outOnce: true });
    g.interact(yard.hotspots.find(h => h.id === 'hole'), 'use', null); await settle(g); assert.equal(g.s.scene, 'yard');
  }
});

test('the meal sack can be ripped in every place, with or without the axe in the corner', async () => {
  for (const scene of ['cabin', 'yard', 'river']) for (const axeCorner of [false, true]) for (const pair of [['saw_greased', 'meal'], ['meal', 'saw_greased']]) {
    const g = bot(3); g.begin(false); await settle(g); Object.assign(g.s, { scene, inv: ['saw_greased', 'meal'] }); Object.assign(g.f, { phase: 'escape', axeCorner });
    g.select('use', pair[0]); g.onItem(pair[1]); await settle(g); assert.deepEqual(g.s.inv, ['saw_greased', 'meal_ripped'], `${scene}, axe in corner: ${axeCorner}`);
  }
  const g = bot(3); g.begin(false); await settle(g); g.s.inv = ['saw_greased']; Object.assign(g.f, { phase: 'escape', supplies: true, axeCorner: true });
  g.interact(cabin.hotspots.find(h => h.id === 'meal'), 'use', 'saw_greased'); await settle(g); assert.deepEqual(g.s.inv, ['saw_greased', 'meal_ripped']); assert.ok(g.f.mealTaken);
});

test('200 random players all finish; hints and reloads never break them', async () => {
  const counts = [], lines = new Set(), verbs = ['look', 'take', 'use', 'open', 'close', 'push', 'talk', 'give'];
  for (let seed = 1; seed <= 200; seed++) {
    const g = bot(seed); g.onEnd = () => { g.over = true; }; g.begin(false); await settle(g); let n = 0;
    while (!g.over) {
      assert.ok(++n < 40000, `seed ${seed} is stuck, missing ${undone(g.f, g).map(s => s.id)}: ${JSON.stringify(g.s)}`);
      const hs = g.hotspots(), h = g.r() < .06 ? g.self() : hs[(g.r() * hs.length) | 0], inv = g.s.inv, it = inv[(g.r() * inv.length) | 0], k = g.r();
      if (k < .02) g.think(); else if (it && k < .1) { g.select('use', it); g.onItem(inv[(g.r() * inv.length) | 0]); } else if (it && k < .5) g.interact(h, 'use', it); else if (k < .56) { const out = hs.filter(h => /^(door|toriver|tocabin)$/.test(h.id)); if (out.length) g.interact(out[(g.r() * out.length) | 0], 'use', null); }   // keep moving between rooms
      else g.interact(h, verbs[(g.r() * verbs.length) | 0], null);
      await settle(g); assert.ok(g.over || !g.busy, 'a script never ended'); if (g.over) break;
      assert.equal(new Set(g.s.inv).size, g.s.inv.length); for (const i of g.s.inv) assert.ok(items[i], i);
      if (g.f.phase === 'night') assert.ok(g.actors.pap, 'Pap is missing at night');
      if (g.r() < .004) g.begin(true);
    }
    counts.push(n); g.lines.forEach(l => lines.add(l));
  }
  counts.sort((a, b) => a - b); console.log(`random players needed ${counts[0]} to ${counts.at(-1)} actions, median ${counts[100]}; ${lines.size} different lines heard`);
  for (const l of lines) assert.ok(l.length < 215, `too long for one bubble: ${l}`);
});
