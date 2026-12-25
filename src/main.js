import './style.css';
import { Game } from './engine/game.js';
import { UI } from './engine/ui.js';
import { initAudio, setVolume, setMusic, ambience } from './engine/audio.js';
import { items, combine, generic, self } from './story/items.js';
import { hint } from './story/plan.js';
import cabin from './scenes/cabin.js';
import yard from './scenes/yard.js';
import river, { moonlight } from './scenes/river.js';
import atlas from './assets/atlas.json';
import cabin_bg from './assets/cabin_bg.png'; import cabin_sheet from './assets/cabin_sheet.png';
import yard_bg from './assets/yard_bg.png'; import yard_sheet from './assets/yard_sheet.png';
import river_bg from './assets/river_bg.png'; import river_sheet from './assets/river_sheet.png';
import huck_sheet from './assets/huck_sheet.png'; import pap_sheet from './assets/pap_sheet.png'; import icons_sheet from './assets/icons_sheet.png';

const $ = s => document.querySelector(s);
const src = { cabin_bg, cabin_sheet, yard_bg, yard_sheet, river_bg, river_sheet, huck_sheet, pap_sheet, icons_sheet };
const images = Object.fromEntries(await_all(src));
function await_all(o) { return Object.entries(o).map(([k, u]) => { const i = new Image(); i.src = u; return [k, i]; }); }

Promise.all([...Object.values(images).map(i => i.decode()), document.fonts.load('16px Pixelify')]).then(() => {
  const ui = new UI();
  const game = new Game({ scenes: { cabin, yard, river, self }, items, generic, combine, hint, atlas, images, ui, canvas: $('#view'), start: { scene: 'cabin', huck: { x: 150, y: 124, dir: 'f' } } });
  ui.attach(game);
  const opts = { sound: true, music: true, text: 'normal' };
  try { Object.assign(opts, JSON.parse(localStorage.getItem('huck-options'))); } catch { /* defaults */ }
  const apply = () => { setVolume(opts.sound ? .8 : 0); setMusic(opts.music); ui.textMode = opts.text; try { localStorage.setItem('huck-options', JSON.stringify(opts)); } catch { /* ignored */ } };
  apply();

  const card = (html, buttons, solid) => {
    const c = $('#card'); c.innerHTML = html; $('#overlay').hidden = false; $('#overlay').classList.toggle('solid', !!solid);
    for (const [id, label, fn] of buttons) { const b = document.createElement('button'); b.className = 'go'; b.id = id; b.textContent = label; b.onclick = fn; c.append(b); }
    c.querySelector('.go')?.focus({ preventScroll: true });
  };
  const start = load => { document.body.classList.remove('titled'); initAudio(); ui.reset(); $('#overlay').hidden = true; document.activeElement?.blur(); game.begin(load); };
  const options = back => [
    ['o-sound', `Sound: ${opts.sound ? 'on' : 'off'}`, () => { opts.sound = !opts.sound; apply(); back('o-sound'); }],
    ['o-music', `Music: ${opts.music ? 'on' : 'off'}`, () => { opts.music = !opts.music; apply(); back('o-music'); }],
    ['o-text', `Text: ${{ normal: 'normal', slow: 'slow', click: 'wait for a click' }[opts.text]}`, () => { opts.text = { normal: 'slow', slow: 'click', click: 'normal' }[opts.text]; apply(); back('o-text'); }],
  ];
  const title = focus => {
    game.running = false; document.body.classList.add('titled'); const saved = game.hasSave();
    card('<h1>The Adventures of Huckleberry Finn</h1>', [...(saved ? [['continue', 'Continue', () => start(true)]] : []), ['new', saved ? 'Start over' : 'Start', () => start(false)], ...options(title)]);
    if (typeof focus === 'string') $('#' + focus).focus();
  };
  const menu = focus => {
    if (!game.running) return;
    card('<h2>Menu</h2><p>Click a thing to look at it, and again to do the likely thing. Or pick a verb first. To use an item, click it, then its target. Space shows every spot. Stuck? Try Think.</p>', [['resume', 'Back to the game', () => { $('#overlay').hidden = true; }], ...options(menu), ['quit', 'Title screen', () => { ui.reset(); game.epoch++; ambience('none'); title(); }]], true);
    if (typeof focus === 'string') $('#' + focus).focus();
  };
  ui.onMenu = menu;
  game.onEnd = (n, f) => {
    const li = (ok, yes, no) => `<br>${ok ? '★' : '☆'} ${ok ? yes : no}`;
    ui.reset(); ambience('none');
    card(`<h2>Huck Finn is dead, to all appearances.</h2><p>Fancy touches: ${n} of 3${li(f.hair, 'His own hair on the axe', 'Something of his own on the axe')}${li(f.whetLake, 'Pap’s whetstone, dropped by the lake', 'A clue dropped on the robbers’ trail')}${li(f.load?.skillet, 'The cabin cleaned out, down to the skillet', 'The cabin cleaned out of everything worth a cent')}</p><p>Next: Jackson’s Island.</p>`, [['again', 'Play again', () => start(false)], ['quit', 'Title screen', () => title()]], true);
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
