// The real engine with time, pictures and the player removed. Shared by the logic tests.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const store = {}; const ctx = new Proxy({}, { get: () => () => {}, set: () => true });
globalThis.requestAnimationFrame = () => 0; globalThis.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } };
globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
const { Game } = await import('../src/engine/game.js');
export const { items, combine, generic, self } = await import('../src/story/items.js'); export const { hint, undone } = await import('../src/story/plan.js');
export const { islandStart } = await import('../src/story/island-events.js');
export const rooms = Object.fromEntries(await Promise.all(['cabin', 'yard', 'river', 'shore', 'woods', 'cavern', 'float', 'loftus'].map(async n => [n, (await import(`../src/scenes/${n}.js`)).default])));
export const atlas = JSON.parse(readFileSync('src/assets/atlas.json', 'utf8'));

function rng(a) { return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; }; }   // mulberry32
class Bot extends Game {
  async walk(who, x, y, dir) { const a = this.actors[who]; if (a) { a.x = x; a.y = y; if (dir) a.dir = dir; } return true; }
  async pause(ms) { this.t += ms / 20; } async fade(t) { this.tint = t; } async caption() {}
  async say(_, ...l) { for (const t of l) { assert.equal(typeof t, 'string'); assert.ok(t.length && !/undefined|\[object/.test(t), t); this.lines.add(t); } }
}
export function bot(seed) {
  const r = rng(seed); const ui = new Proxy({ choose: async o => (r() * o.length) | 0 }, { get: (t, k) => t[k] ?? (() => {}) });
  const g = new Bot({ scenes: { ...rooms, self }, items, generic, combine, hint, atlas, images: {}, ui, canvas: { getContext: () => ctx }, start: { scene: 'cabin', huck: { x: 150, y: 124, dir: 'f' } } }); g.lines = new Set(); g.r = r; return g;
}
export const settle = async g => { for (let i = 0; i < 8000 && g.busy && !g.over; i++) await (i % 50 === 49 ? new Promise(r => setImmediate(r)) : null); };

const VERBS = ['look', 'take', 'use', 'open', 'close', 'push', 'talk', 'give'], EXITS = /^(door|toriver|tocabin|towoods|toshore)$/;
export async function randomPlayers({ players, from = 1, begin, check }) {
  const counts = [], lines = new Set(), ends = [];
  for (let seed = from; seed < from + players; seed++) {
    const g = bot(seed); g.onEnd = e => { g.over = true; ends.push(structuredClone(e)); }; begin(g); await settle(g); let n = 0;
    while (!g.over) {
      assert.ok(++n < 40000, `seed ${seed} is stuck, missing ${undone(g.f, g).map(s => s.id)}: ${JSON.stringify(g.s)}`);
      const hs = g.hotspots(), h = g.r() < .06 ? g.self() : hs[(g.r() * hs.length) | 0], inv = g.s.inv, it = inv[(g.r() * inv.length) | 0], k = g.r();
      if (k < .02) g.think(); else if (it && k < .1) { g.select('use', it); g.onItem(inv[(g.r() * inv.length) | 0]); } else if (it && k < .14) { g.select(VERBS[(g.r() * VERBS.length) | 0]); g.onItem(it); } else if (it && k < .5) g.interact(h, 'use', it);
      else if (k < .56) { const out = hs.filter(h => EXITS.test(h.id)); if (out.length) g.interact(out[(g.r() * out.length) | 0], 'use', null); }   // keep moving between rooms
      else g.interact(h, VERBS[(g.r() * VERBS.length) | 0], null);
      await settle(g); assert.ok(g.over || !g.busy, 'a script never ended'); if (g.over) break;
      assert.equal(new Set(g.s.inv).size, g.s.inv.length); for (const i of g.s.inv) assert.ok(items[i], i);
      check?.(g); if (g.r() < .004) { g.begin(true); await settle(g); }
    }
    counts.push(n); g.lines.forEach(l => lines.add(l));
  }
  counts.sort((a, b) => a - b); console.log(`${players} random players needed ${counts[0]} to ${counts.at(-1)} actions, median ${counts[players >> 1]}; ${lines.size} different lines heard`);
  for (const l of lines) assert.ok(l.length < 215, `too long for one bubble: ${l}`);
  return ends;
}
