// The two random-play chapters. Each is split into halves (random-*-a/b) so that they run side by side.
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomPlayers, islandStart } from './bot.mjs';
export const cabin = from => test(`chapter one: random players ${from} to ${from + 99} all finish; hints and reloads never break them`, async () => {
  const ends = await randomPlayers({ players: 100, from, begin: g => g.begin(false), check: g => { if (g.f.phase === 'night') assert.ok(g.actors.pap, 'Pap is missing at night'); } });
  assert.equal(ends.length, 100); for (const e of ends) assert.equal(e.act, 1); const next = JSON.parse(localStorage.getItem('huck-save-1')); assert.equal(next.scene, 'shore'); assert.equal(next.f.phase, 'i_wake');
});
const ORDER = ['i_wake', 'i_ferry', 'i_explore', 'i_night', 'i_signs', 'i_storm', 'i_house', 'i_truck', 'i_snake', 'i_bite', 'i_dress', 'town', 'i_decoy', 'i_run'];
export const island = from => test(`Jackson’s Island: random players ${from} to ${from + 99} all finish; the story never runs backwards`, async () => {
  const jimHere = /^i_(signs|storm|house|truck|bite|dress|run)$/, last = new WeakMap();
  const ends = await randomPlayers({ players: 100, from, begin: g => { g.store(islandStart()); g.begin(true); }, check: g => {
    const k = ORDER.indexOf(g.f.phase); assert.ok(k >= (last.get(g) ?? 0), `went back to ${g.f.phase}`); last.set(g, k);
    if (jimHere.test(g.f.phase)) assert.ok(g.actors.jim, `Jim is missing: ${g.f.phase}`); assert.equal(!!g.f.girl, g.f.phase === 'town'); } });
  assert.equal(ends.length, 100); for (const e of ends) assert.equal(e.act, 2); assert.equal(localStorage.getItem('huck-save-1'), null);
  for (const k of ['prank', 'owned']) { const n = ends.filter(e => e.f[k]).length; assert.ok(n > 5 && n < 95, `${k}: ${n} of 100`); }
});
