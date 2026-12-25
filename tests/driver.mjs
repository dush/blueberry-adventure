// Plays the built game through real mouse input. It reads game state but never writes it
// (except the clock speed, so a run takes a minute and not twenty).
import { chromium } from 'playwright';
import { existsSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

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
