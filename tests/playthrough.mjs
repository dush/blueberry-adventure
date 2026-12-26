// Each chapter twice, in different orders. All runs go at the same time.
// Usage: node tests/playthrough.mjs [screenshot-folder]
import { open, actOne, island, bookTalk } from './driver.mjs';
const shots = process.argv[2];

async function thorough() {
  const d = await open({ shots });
  await actOne(d, 'barrel');
  await d.do('take', 'barrel'); await d.do('open', 'blanket'); await d.use('saw_greased', 'log'); await d.expect('f.hole');
  for (const i of ['gun', 'meal', 'bacon', 'jug', 'skillet', 'whetstone']) await d.do('take', i);
  await d.shot('06-packed'); await d.do('use', 'log'); await d.expect('scene', 'yard'); await d.shot('07-yard');
  await d.do('take', 'axe'); await d.do('take', 'sack'); await d.use('axe', 'door'); await d.expect('f.smashed'); await d.shot('08-smashed');
  await d.use('gun', 'pig'); await d.do('take', 'deadpig'); await d.do('use', 'door'); await d.expect('scene', 'cabin');
  await d.use('pig', 'floor'); await d.use('axe', 'pig'); await d.expect('f.blood'); await d.do('push', 'huck'); await d.mix('hair', 'axe_blood'); await d.use('axe_done', 'corner'); await d.expect('f.hair'); await d.shot('09-murder');
  await d.do('take', 'pig'); await d.do('use', 'door'); await d.do(null, 'toriver');
  await d.use('pig', 'river'); await d.do('take', 'rocks'); for (const i of ['bacon', 'jug', 'gun', 'skillet', 'meal']) await d.use(i, 'canoe3');
  await d.use('sack_rocks', 'river'); await d.expect('f.dragged', null); await d.do('use', 'canoe3'); await d.expect('f.phase', 'escape');
  await d.do(null, 'tocabin'); await d.do('use', 'door'); await d.use('sack_rocks', 'blood'); await d.expect('f.dragged'); await d.expect('scene', 'river'); await d.shot('10-dragged');
  await d.do('take', 'canoe3'); await d.do(null, 'tocabin'); await d.do('use', 'door'); await d.expect('scene', 'cabin'); await d.expect('f.axeCorner');
  await d.mix('saw_greased', 'meal'); await d.do('use', 'door'); await d.use('meal_ripped', 'lakepath'); await d.expect('f.trail'); await d.use('whetstone', 'lakepath');
  await d.do('push', 'piece'); await d.do('push', 'scuff'); await d.expect('f.swept'); await d.shot('11-yard-done');
  await d.do(null, 'toriver'); await d.use('meal', 'canoe3'); await d.verb('use'); await d.click('canoe3');
  await d.page.waitForSelector('#onward', { timeout: 60000 }); await d.shot('13-end'); const t = await d.page.textContent('#card'); if (!t.includes('3 of 3')) throw new Error(t);
  await d.page.click('#book'); await bookTalk(d, 'cabin', false, '14-book'); if (!(await d.page.textContent('#card')).includes('3 of 3')) throw new Error('the talk lost the end card');
  await d.start('#onward'); await d.idle(); await d.expect('scene', 'shore'); await d.expect('inv', []); await d.expect('f.touches1', 3); await d.do('take', 'limb'); await d.expect('inv', ['limb']);
  if (d.errors.length) throw new Error(d.errors.join('\n')); await d.browser.close(); console.log('thorough run: finished, 3 of 3 touches, leads on to the island');
}

async function careless() {   // bare minimum, odd order, a reload in the middle, hints pressed throughout
  const d = await open();
  await actOne(d, 'bed');
  await d.page.reload(); await d.page.waitForSelector('#continue'); await d.start('#continue'); await d.idle(); await d.expect('f.phase', 'escape');
  await d.do('take', 'bed'); await d.do('open', 'blanket'); await d.use('saw_greased', 'log'); await d.do('use', 'log');
  await d.do('push', 'piece'); await d.expect('f.logBack', null); await d.do('take', 'axe'); await d.use('axe', 'door'); await d.do('push', 'piece'); await d.do('push', 'scuff');
  await d.do('take', 'sack'); await d.do(null, 'toriver'); await d.use('sack', 'rocks'); await d.do(null, 'tocabin'); await d.do('use', 'door');
  await d.do('take', 'meal'); await d.do('take', 'gun'); await d.do('use', 'door'); await d.mix('meal', 'saw_greased'); await d.use('meal_ripped', 'sky'); await d.use('gun', 'pig'); await d.do('take', 'deadpig'); await d.do('use', 'door');
  await d.use('pig', 'table'); await d.use('axe', 'pig'); await d.use('axe_blood', 'corner'); await d.use('sack_rocks', 'pig'); await d.do(null, 'tocabin'); await d.do('use', 'door');
  for (const i of ['pig', 'bacon', 'jug']) await d.do('take', i); await d.verb('think'); await d.idle(); await d.do('use', 'door'); await d.do(null, 'toriver'); await d.use('pig', 'river');
  for (const i of ['meal', 'bacon', 'jug', 'gun']) await d.use(i, 'canoe3'); await d.do('use', 'canoe3');
  await d.page.waitForSelector('#onward', { timeout: 60000 }); if (!(await d.page.textContent('#card')).includes('0 of 3')) throw new Error('tally');
  await d.browser.close(); console.log('careless run: finished after a reload, 0 of 3 touches');
}

async function islandRun(best) {
  const d = await open({ shots: best && shots }); await island(d, best);
  await d.page.waitForSelector('#again', { timeout: 60000 }); await d.shot('39-end'); const t = await d.page.textContent('#card'); if (!t.includes(best ? '3 of 3' : '0 of 3')) throw new Error(t);
  if (await d.page.evaluate(() => __adv.game.hasSave())) throw new Error('finished game left a save behind');
  await d.page.click('#book'); await bookTalk(d, 'island', !best, '40-book');
  if (best) {   // the result outlives the page
    await d.page.reload(); await d.page.waitForSelector('#book'); await d.shot('41-title'); await d.page.click('#book'); const l = await d.page.textContent('#card'); if (!l.includes(`best: five of five`)) throw new Error('book talk result lost: ' + l);
    await d.shot('42-list'); await d.page.click('#b-cabin'); await d.page.click('#b-back'); await d.page.click('#b-back');
  }
  await d.start(best ? '#act2' : '#again'); await d.idle(); await d.expect('f.phase', 'i_wake'); await d.expect('inv', []);
  if (d.errors.length) throw new Error(d.errors.join('\n')); await d.browser.close(); console.log(`island, ${best ? 'best' : 'careless'} run: finished, ${best ? 3 : 0} of 3, replay starts clean`);
}
const results = await Promise.allSettled([thorough(), careless(), islandRun(true), islandRun(false)]);
for (const r of results) if (r.status === 'rejected') console.error(r.reason);
process.exit(results.some(r => r.status === 'rejected') ? 1 : 0);
