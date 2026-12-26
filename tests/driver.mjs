// Plays the built game through real mouse input. It reads game state but never writes it
// (except the clock speed, so a run takes a minute and not twenty).
import { chromium } from 'playwright';
import { existsSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { TALKS, covers, tally } from '../src/story/book-talk.js';

export async function open({ viewport = { width: 1280, height: 800 }, speed = 40, touch = false, shots, dpr = 1 } = {}) {
  const chrome = '/usr/bin/google-chrome';
  const browser = await chromium.launch(existsSync(chrome) ? { executablePath: chrome } : {});
  const ctx = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch, deviceScaleFactor: dpr, offline: true });
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', e => errors.push(e.stack || String(e))); page.on('console', m => m.type() === 'error' && errors.push(m.text())); page.on('request', r => /^https?:/.test(r.url()) && errors.push('network: ' + r.url()));
  await page.goto(pathToFileURL('dist/index.html').href); await page.waitForSelector('#new');
  if (shots) mkdirSync(shots, { recursive: true });
  const d = {
    page, errors, browser, log: [],
    shot: n => shots && page.screenshot({ path: `${shots}/${n}.png` }),
    speed: s => page.evaluate(s => { __adv.game.speed = s; }, s),
    state: () => page.evaluate(() => JSON.parse(JSON.stringify(__adv.game.s))),
    async start(id = '#new') { await page.click(id); await d.speed(speed); },
    async idle(ms = 60000) { await page.waitForFunction(() => !__adv.game.busy || !document.querySelector('#choices').hidden || !document.querySelector('#overlay').hidden, null, { timeout: ms }); if (errors.length) throw new Error(errors.join('\n')); },
    async verb(v) { await page.click(`[data-verb=${v}]`); },
    async item(id) { for (let i = 0; i < 3 && !(await page.$(`.item[data-id=${id}]`)); i++) await page.click((await page.isVisible('#next')) ? '#next' : '#prev'); await page.click(`.item[data-id=${id}]`); },
    point: id => page.evaluate(id => { const g = __adv.game, h = g.hotspots().find(h => h.id === id); if (!h) return null; const p = g.shape(h), xs = p.map(q => q[0]), ys = p.map(q => q[1]); const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); let best = null, bd = 1e9; for (let y = Math.max(1, y0 + 1); y < Math.min(139, y1); y += 2) for (let x = Math.max(1, x0 + 1); x < Math.min(319, x1); x += 2) if (g.pick(x, y)?.id === id) { const q = Math.hypot(x - (x0 + x1) / 2, y - (y0 + y1) / 2); if (q < bd) { bd = q; best = [x, y]; } } return best; }, id),
    async click(id, button = 'left') { const p = id === 'huck' ? await page.evaluate(() => { const a = __adv.game.actors.huck; return [a.x, a.y - 43]; }) : await d.point(id); if (!p) throw new Error(`hotspot not clickable: ${id} in ${(await d.state()).scene}`); const b = await page.locator('#view').boundingBox(); await page.mouse.click(b.x + p[0] / 320 * b.width, b.y + p[1] / 140 * b.height, { button }); },
    async do(verb, id) { if (verb) await d.verb(verb); await d.click(id); await d.idle(); },
    async use(item, id) { await d.verb('use'); await d.item(item); await d.click(id); await d.idle(); },
    async mix(a, b) { await d.verb('use'); await d.item(a); await d.item(b); await d.idle(); },
    async pick(text) { await d.idle(); await page.locator('.choice', { hasText: text }).click(); await page.waitForTimeout(30); await d.idle(); },
    async expect(flag, want = true) { const s = await d.state(); const got = flag.split('.').reduce((o, k) => o?.[k], s) ?? null; if (JSON.stringify(got) !== JSON.stringify(want)) throw new Error(`expected ${flag}=${JSON.stringify(want)}, got ${JSON.stringify(got)}\n${JSON.stringify(s)}`); },
  };
  return d;
}

// The three days to the moment Pap leaves for town.
export async function actOne(d, hide = 'barrel') {
  await d.start(); await d.idle(); await d.shot('01-cabin');
  await d.do('take', 'rafter'); await d.do('push', 'chair'); await d.do('take', 'rafter'); await d.expect('inv', ['saw']);
  await d.do('open', 'blanket'); await d.use('saw', 'log'); await d.expect('f.cut', null);
  await d.do('take', 'bacon'); await d.mix('rind', 'saw'); await d.use('saw_greased', 'log'); await d.expect('f.phase', 'evidence'); await d.shot('02-evidence');
  await d.do('push', 'dust'); await d.use('saw_greased', hide); await d.do('close', 'blanket');
  await d.pick('go back there'); await d.pick('same govment'); await d.shot('03-delirium'); await d.pick('Snakes!'); await d.pick('dodge under'); await d.pick('Holler'); await d.pick('Slide out');
  await d.expect('f.phase', 'night'); await d.shot('04-night');
  await d.do('take', 'gun'); await d.do('push', 'chair'); await d.do('take', 'gun'); await d.use('gun', 'barrel');
  await d.pick('minding the turnips'); await d.pick('tried to get in'); await d.expect('scene', 'river'); await d.shot('05-river');
  await d.do('take', 'canoe'); await d.do('push', 'canoe2'); await d.expect('f.canoe', 'hid'); await d.do('use', 'stake'); await d.pick('having a wash'); await d.pick('fell in'); await d.expect('f.phase', 'escape');
}

// Jackson's Island from waking up to slipping away. best: everything worth doing; otherwise wrong turns, a reload, bare minimum.
export async function island(d, best) {
  const act = async (verb, item) => { await d.verb(verb); await d.item(item); await d.idle(); };
  await d.start('#act2'); await d.idle(); await d.shot('20-shore');
  await d.do('take', 'limb'); if (!best) { await d.do('use', 'log'); await d.expect('f.phase', 'i_wake'); }
  await d.use('limb', 'loaf'); await d.expect('f.miss'); await d.use('limb', 'point'); await d.expect('inv', ['loaf']); await act('open', 'loaf'); await d.expect('f.phase', 'i_ferry');
  if (!best) { await d.do('use', 'log'); await d.expect('f.phase', 'i_ferry'); }
  await d.do('close', 'willow'); await d.do('use', 'log'); await d.expect('f.phase', 'i_explore');
  await d.do(null, 'towoods'); await d.do('look', 'ash'); await d.expect('f.phase', 'i_night'); await d.shot('21-woods');
  await d.do('take', 'twigs'); await d.do('take', 'cone'); if (!best) { await d.use('cone', 'ash'); await d.expect('inv', ['cone']); }
  await d.do('use', 'bush'); await d.use('cone', 'ash'); await d.shot('22-jim'); if (!best) await d.pick('Boo'); await d.pick('Feel of my hand'); await d.pick('wouldn’t tell'); await d.expect('f.phase', 'i_signs'); await d.shot('23-signs');
  for (const h of ['birds', 'willow', 'camp']) await d.do('look', h);
  await d.do('talk', 'jim'); await d.pick('big cavern'); await d.expect('f.phase', 'i_storm'); await d.shot('24-storm');
  if (best) { await d.do('talk', 'jim'); await d.pick('What kind'); await d.expect('f.fortune'); }
  await d.do('use', 'huckbed'); await d.expect('scene', 'float'); if (!best) { await d.do('take', 'dress'); await d.expect('inv', []); await d.do('use', 'window'); await d.expect('scene', 'float'); }
  await d.do('talk', 'jim'); await d.expect('f.rags'); await d.shot('25-float'); for (const h of ['quilt', 'dress', 'bonnet', 'coat', 'lantern', 'knife', ...(best ? ['leg', 'bow'] : [])]) await d.do('take', h);
  await d.do('use', 'window'); await d.expect('scene', 'float'); await d.use('quilt', 'jim'); await d.do('use', 'window'); await d.expect('f.phase', 'i_truck'); await d.shot('26-truck');
  await d.mix('knife', 'coat'); await d.expect('f.phase', 'i_snake'); await d.shot('27-snake'); await d.do('take', 'snake'); await d.expect('f.snake', 1); await d.do('take', 'stick'); await d.use('limb', 'snake'); await d.do('take', 'snake'); await d.use('snake', best ? 'mouth' : 'jimbed'); await d.expect('f.phase', 'i_bite'); await d.shot('28-bite');
  if (!best) { await d.page.reload(); await d.page.waitForSelector('#continue'); await d.start('#continue'); await d.idle(); await d.expect('f.phase', 'i_bite'); }
  await d.use('limb', 'mate'); await d.do('take', 'jug'); await d.use('jug', 'jim'); await d.use('knife', 'mate'); await d.use('meat', 'fire'); await d.use('rattles', 'jim'); await d.use('meat_done', 'jim');
  await d.pick(best ? 'Tell him' : 'Never let on'); await d.expect('f.phase', 'i_dress'); if (!best) { await d.use('dress', 'huck'); await d.expect('f.dressOn', null); }
  await d.mix('knife', 'dress'); await d.use('dress_short', 'huck'); await d.use('bonnet', 'huck'); await d.shot('29-knock'); await d.pick('Sarah'); await d.pick('Hookerville'); await d.expect('scene', 'loftus');
  if (!best) { await d.do('use', 'door'); await d.expect('scene', 'loftus'); }
  for (let i = 0; i < 4; i++) await d.do('talk', 'woman'); await d.shot('30-loftus'); await d.do('use', 'needle'); await d.pick(best ? 'Hold the needle' : 'Hold the thread'); await d.pick(best ? 'Sarah' : 'Mary');
  await d.do('take', 'lead'); await d.use('lead', 'hole'); await d.pick(best ? 'tiptoe' : 'hive him'); await d.pick(best ? 'knees apart' : 'Clap'); if (!best) await d.pick('governor'); await d.pick('runaway');
  if (!best) await d.pick('for’rard'); await d.pick('hind end'); await d.pick('for’rard'); await d.pick('north side'); await d.pick('whole fifteen'); await d.do('use', 'door'); await d.pick('George'); await d.expect('f.phase', 'i_decoy'); await d.shot('31-decoy');
  if (!best) { await d.do('use', 'canoe'); await d.expect('scene', 'shore'); }
  await d.do('take', 'limb'); await d.use('limb', 'camp'); await d.use('lantern', 'camp'); await d.expect('f.decoy'); await d.shot('32-fire'); await d.do('use', 'canoe'); await d.expect('f.phase', 'i_run'); await d.shot('33-run');
  await d.do('use', 'jim'); if (!best) await d.pick('after you'); await d.pick('after us'); await d.do('close', 'fire'); await d.expect('f.fireOut'); await d.verb('use'); await d.click('mouth');
}

// A whole book talk from its first card. miss: get every question wrong once before getting it right.
export async function bookTalk(d, id, miss, shot) {
  const { page } = d, t = TALKS[id], go = text => page.locator('#card .go', { hasText: text }).first().click();
  if (!(await page.textContent('#card')).includes(covers(t))) throw new Error('the talk does not name its chapters');
  await page.click('#b-start');
  for (const [i, q] of t.questions.entries()) {
    if (!(await page.textContent('#card')).includes(q.ask)) throw new Error(`expected question ${i + 1}: ${q.ask}`);
    if (miss) { await go(q.answers[1]); if (!(await page.textContent('#card')).includes(`Look in chapter ${q.ch}`)) throw new Error('no chapter named'); if (!i) await d.shot(shot + '-wrong'); }
    await go(q.answers[0]); if (!(await page.textContent('#card')).includes(q.quote)) throw new Error('no quote'); if (!i) await d.shot(shot + '-right');
    await page.click('#b-next');
  }
  if (!(await page.textContent('#card')).includes(tally(miss ? 0 : t.questions.length, id).slice(1) + ' right first')) throw new Error('book talk score'); await d.shot(shot + '-last');
  await page.click('#b-back');
}
