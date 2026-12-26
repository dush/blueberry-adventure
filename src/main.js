import './style.css';
import { Game } from './engine/game.js';
import { UI } from './engine/ui.js';
import { initAudio, setVolume, setMusic, ambience } from './engine/audio.js';
import { items, combine, generic, self } from './story/items.js';
import { hint } from './story/plan.js';
import cabin from './scenes/cabin.js'; import yard from './scenes/yard.js'; import river, { moonlight } from './scenes/river.js';
import shore from './scenes/shore.js'; import woods from './scenes/woods.js'; import cavern from './scenes/cavern.js'; import float from './scenes/float.js'; import loftus from './scenes/loftus.js';
import { islandStart } from './story/island-events.js'; import { touches2 } from './story/island-plan.js';
import { bookCards } from './book-cards.js'; import { TALKS, covers } from './story/book-talk.js';
import atlas from './assets/atlas.json';
import pictures from './assets/*.png';     // every painted sheet, by file name (see tools/build.mjs)

const $ = s => document.querySelector(s);
const src = pictures;
const images = Object.fromEntries(await_all(src));
function await_all(o) { return Object.entries(o).map(([k, u]) => { const i = new Image(); i.src = u; return [k, i]; }); }

Promise.all([...Object.values(images).map(i => i.decode()), document.fonts.load('16px Pixelify')]).then(() => {
  const ui = new UI();
  const game = new Game({ skin: (a, f) => (a.who === 'huck' && f.girl ? 'girl' : a.who), scenes: { cabin, yard, river, shore, woods, cavern, float, loftus, self }, items, generic, combine, hint, atlas, images, ui, canvas: $('#view'), start: { scene: 'cabin', huck: { x: 150, y: 124, dir: 'f' } } });
  ui.attach(game);
  const opts = { sound: true, music: true, text: 'normal' };
  try { Object.assign(opts, JSON.parse(localStorage.getItem('huck-options'))); } catch { /* defaults */ }
  const apply = () => { setVolume(opts.sound ? .8 : 0); setMusic(opts.music); ui.textMode = opts.text; try { localStorage.setItem('huck-options', JSON.stringify(opts)); } catch { /* ignored */ } };
  apply();

  const card = (html, buttons, solid) => {
    const c = $('#card'); c.innerHTML = html; $('#overlay').hidden = false; $('#overlay').classList.toggle('solid', !!solid);
    for (const [id, label, fn, off] of buttons) { const b = document.createElement('button'); b.className = 'go'; b.id = id; b.textContent = label; b.onclick = fn; b.disabled = !!off; c.append(b); }
    c.querySelector('.go')?.focus({ preventScroll: true });
  };
  const book = bookCards(card);
  const start = load => { document.body.classList.remove('titled'); initAudio(); ui.reset(); $('#overlay').hidden = true; document.activeElement?.blur(); game.begin(load); };
  const options = back => [
    ['o-sound', `Sound: ${opts.sound ? 'on' : 'off'}`, () => { opts.sound = !opts.sound; apply(); back('o-sound'); }],
    ['o-music', `Music: ${opts.music ? 'on' : 'off'}`, () => { opts.music = !opts.music; apply(); back('o-music'); }],
    ['o-text', `Text: ${{ normal: 'normal', slow: 'slow', click: 'wait for a click' }[opts.text]}`, () => { opts.text = { normal: 'slow', slow: 'click', click: 'normal' }[opts.text]; apply(); back('o-text'); }],
  ];
  const title = focus => {
    game.running = false; document.body.classList.add('titled'); const saved = game.hasSave(); let asked = null;
    const sure = (id, go) => { if (!saved || asked === id) return go(); asked = id; $('#' + id).textContent = 'Lose the saved game? Click again'; };
    card('<h1>The Adventures of Huckleberry Finn</h1>', [...(saved ? [['continue', 'Continue', () => start(true)]] : []), ['new', saved ? 'Start over' : 'Start', () => sure('new', () => start(false))], ['act2', 'Start at Jackson’s Island', () => sure('act2', () => { game.store(islandStart()); start(true); })], ['book', 'Talk about the book', () => book.list(title)], ...options(title)]);
    if (typeof focus === 'string') $('#' + focus).focus();
  };
  const menu = focus => {
    if (!game.running) return;
    card('<h2>Menu</h2><p>Click a thing to look at it, and again to do the likely thing. Or pick a verb first. To use an item, click it, then its target. Space shows every spot. Stuck? Try Think.</p>', [['resume', 'Back to the game', () => { $('#overlay').hidden = true; }], ...options(menu), ['quit', 'Title screen', () => { ui.reset(); game.epoch++; ambience('none'); title(); }]], true);
    if (typeof focus === 'string') $('#' + focus).focus();
  };
  ui.onMenu = menu;
  game.onEnd = e => { ui.reset(); ambience('none'); endCard(e); };
  const endCard = e => {
    const { act, n, f } = e, talk = id => ['book', `Talk it over with Huck (${covers(TALKS[id])})`, () => book.open(id, () => endCard(e))];
    const li = (ok, yes, no) => `<br>${ok ? '★' : '☆'} ${ok ? yes : no}`;
    if (act === 1) card(`<h2>Huck Finn is dead, to all appearances.</h2><p>Fancy touches: ${n} of 3${li(f.hair, 'His own hair on the axe', 'Something of his own on the axe')}${li(f.whetLake, 'Pap’s whetstone, dropped by the lake', 'A clue dropped on the robbers’ trail')}${li(f.load?.skillet, 'The cabin cleaned out, down to the skillet', 'The cabin cleaned out of everything worth a cent')}</p>`, [['onward', 'On to Jackson’s Island', () => start(true)], talk('cabin'), ['quit', 'Title screen', () => title()]], true);
    else card(`<h2>Gone down the river, both of them.</h2><p>Worth doing: ${touches2(f)} of 3${li(f.fortune, 'Heard how Jim made and lost his fortune', 'A story of Jim’s, some rainy night')}${li(f.owned, 'Owned up to Jim about the snake', 'The truth about the snake')}${li(f.girlish === 3, 'Threaded, threw and caught like a girl', 'Three things a girl does differently')}</p><p>Next: the wreck of the Walter Scott.</p>`, [['again', 'Play the island again', () => { game.store(islandStart()); start(true); }], talk('island'), ['quit', 'Title screen', () => title()]], true);
  };

  // Behind the title: the river by moonlight.
  const c = $('#view').getContext('2d');
  (function moon() {
    if (!game.running) {
      const t = performance.now() / 1000; c.globalAlpha = 1; c.drawImage(images.river_bg, 0, 0); game.blit('river', 'canoe_drift', 54 + Math.sin(t * .3) * 5, Math.sin(t) * .8); game.blit('river', 'vines'); game.blit('river', 'fg');
      game.lights({ color: 'rgba(8,16,48,.7)', pools: [[232, 16, 34, .8], [226, 76, 90, .55]] });
      moonlight(c, t, 232);
    }
    requestAnimationFrame(moon);
  })();
  title();
  window.__adv = { game, ui };     // read by the automated playthrough
});
