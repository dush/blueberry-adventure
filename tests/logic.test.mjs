// Fast checks without a browser: scene data is sound, and fixed bugs stay fixed. Random play is in random-*.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bot, settle, rooms, atlas, items, combine, islandStart } from './bot.mjs';
const { inside } = await import('../src/engine/path.js'); const { cabin, yard } = rooms;

test('every sprite exists, every hotspot can be looked at and stood beside', () => {
  for (const s of Object.values(rooms)) {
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

test('the dress goes on Huck even when he stands in front of something', async () => {
  const g = bot(5); g.store({ ...islandStart(), scene: 'cavern', inv: ['dress_short', 'saw'], huck: { x: 90, y: 112, dir: 'f' } }); g.s = null; g.begin(true); g.f.phase = 'i_dress';
  g.select('use', 'dress_short'); assert.equal(g.pick(90, 69).id, 'huck'); g.select('use', 'saw'); assert.equal(g.pick(90, 69).id, 'rock');
});

test('a stick at the point fetches only the one loaf', async () => {
  const g = bot(6); g.store({ ...islandStart(), inv: ['limb'] }); g.begin(true); await settle(g); Object.assign(g.f, { phase: 'i_decoy', miss: true, loafDone: true });
  g.interact(rooms.shore.hotspots.find(h => h.id === 'point'), 'use', 'limb'); await settle(g); assert.deepEqual(g.s.inv, ['limb']);
});
