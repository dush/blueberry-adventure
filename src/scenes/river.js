import { ending, papAtRiver } from '../story/river-events.js';
import { undone } from '../story/plan.js';

const esc = f => f.phase === 'escape';
const swim = async g => {
  const h = g.actors.huck; await g.walk('huck', 176, 112, 'r'); await g.huck('I just expect there’ll be somebody laying down in it, because people often done that to fool folks. But I’ll chance it.');
  h.hidden = true; g.sfx('splash'); g.burst(182, 98, ['#fdf6da', '#a3c0a8', '#6b9690'], 34, 70); await g.pause(700); g.sfx('splash', .5); g.burst(172, 86, ['#fdf6da', '#a3c0a8'], 16, 40); await g.fade(1);
  g.f.canoe = 'near'; h.hidden = false; Object.assign(h, { x: 206, y: 114, dir: 'r' }); await g.fade(0);
  await g.huck('It’s a drift-canoe, sure enough. She’s worth ten dollars! The old man will be glad when he sees this.', 'Only, Pap ain’t in sight yet. And that little creek’s all hung over with vines and willows…');
};
const hide = async g => {
  if (g.f.canoe !== 'near') return 'It’s in there already.';
  g.pose('huck', 'reachlow'); g.f.parted = true; g.sfx('rustle'); await g.pause(400); await g.fade(1); g.f.canoe = 'hid'; g.f.parted = false; g.sfx('oar'); Object.assign(g.actors.huck, { x: 236, y: 116, dir: 'l' }); await g.pause(400); await g.fade(0);
  await g.huck('Now ’stead of taking to the woods when I run off, I’ll go down the river, and not have such a rough time tramping on foot.', 'But here comes the old man, down the path a piece! I got to look like I’ve been working.');
};
const load = id => async g => {
  const f = g.f; if (!esc(f)) return 'Not while Pap’s around.';
  if (id === 'gun' && !f.pigShot) return 'I might want that yet. It’s still got its load in.';
  if (id === 'gun' && f.pigShot || id !== 'gun') { f.parted = true; g.sfx('rustle'); await g.act(['reachlow']); g.drop(id); (f.load ||= {})[id] = true; await g.pause(200); f.parted = false; }
  return { meal: 'I shoved the vines and branches apart and put it in.', bacon: 'The bacon’s aboard. A dead boy’s got to eat.', jug: 'It’s good for snake-bite. And for trading.', gun: 'There’s the gun. Now I’m fixed for hunting.', skillet: 'The skillet’s aboard. Now it looks like the place was cleaned out proper.' }[id];
};
const leave = async g => {
  const f = g.f, left = undone(f, g);
  if (left.length) return g.huck('Not yet. I ain’t properly murdered.', left[0].nudge);
  return ending(g);
};
const canoeUse = g => (esc(g.f) ? leave(g) : 'Not while Pap’s about. He’d want his ten dollars.');

// Moon disc and its broken path on the water. The title screen uses it too.
export const MOON = [[84, 16, 34, .8], [92, 76, 84, .5]];
export function moonlight(c, t, x = 84, boat = null) {
  c.fillStyle = '#fdf6da'; c.beginPath(); c.arc(x, 16, 7, 0, 7); c.fill(); c.fillStyle = '#dcd3b0'; c.fillRect(x - 3, 13, 2, 2); c.fillRect(x + 1, 17, 3, 2);
  for (let i = 0; i < 26; i++) if (Math.sin(t * (1 + i % 4 * .4) + i * 3) > -.2) { const gx = (x + Math.sin(i * 9.1) * (3 + i * .6)) | 0, gy = 52 + i * 1.7 | 0; if (boat !== null && gx > boat - 6 && gx < boat + 46 && gy < 92) continue; c.fillStyle = i % 3 ? 'rgba(253,246,218,.75)' : '#fdf6da'; c.fillRect(gx, gy, 3 + i % 5, 1); }
}

export default {
  id: 'river', name: 'The riverbank',
  walk: [[0, 111], [236, 110], [244, 118], [320, 122], [320, 136], [0, 136]],
  blocks: [{ poly: [[32, 114], [72, 114], [72, 130], [32, 130]] }],
  ambience: s => (s.f.phase === 'moon' ? 'night' : 'river'),
  sprites: [
    { img: 'canoe_drift', if: f => f.canoe === 'drift', pos: f => [Math.sin(performance.now() / 2100) * 3, Math.sin(performance.now() / 900) * .8] },
    { img: 'canoe_near', if: f => f.canoe === 'near' }, { img: 'canoe_hid', if: f => f.canoe === 'hid', z: 1 }, { img: 'cargo', if: f => f.canoe === 'hid' && f.load && Object.keys(f.load).length, z: 2 },
    { img: 'vines', if: f => !f.parted, z: 3 }, { img: 'vines_open', if: f => f.parted, z: 3 },
    { img: 'skiff', if: f => f.phase === 'river' && !f.papGone, z: 1 }, { img: 'raft', if: f => f.raft, z: 1 }, { img: 'drag', if: f => f.dragged, z: 1 }, { img: 'fg', z: 200 },
  ],
  hotspots: [
    { id: 'river', name: 'river', rect: [18, 50, 240, 98], at: [176, 112, 'b'], on: { look: 'The Mississippi, a mile wide and coming up. That’s Missouri over yonder, and Jackson’s Island is down stream.', use: 'I been in it once today. That’s more washing than I hold with.', take: 'There’s a good deal of it.',
      'use:sack_rocks': 'If I chuck it in now, there won’t be no track to lead them here. It’s got to be dragged. All the way from the house, from where the murder was.', 'use:sack': 'It’d only float. It wants something heavy in it.',
      'use:pig': async g => { if (!g.f.pigSpent) return 'I went to some trouble for this pig. I ain’t used him yet.'; await g.act(['reachlow']); g.drop('pig'); g.f.pigGone = true; g.sfx('splash'); g.burst(186, 97, ['#fdf6da', '#a3c0a8', '#6b9690'], 30, 60); return 'So long, pig. If they find you, you’re only a pig.'; },
      'use:axe': 'No, I want the axe found.', 'use:axe_blood': 'No, I want the axe found.', 'use:axe_done': 'No, I want the axe found.', 'use:whetstone': 'It’d sink, and nobody’d ever see it. A clue’s got to be somewhere dry.' } },
    { id: 'drift', name: 'driftwood', rect: [212, 64, 238, 74], at: [200, 113, 'b'], on: { look: 'The rise always brings something. Cordwood, and pieces of rafts, and once a whole chicken coop with the chicken on it.', take: 'It ain’t worth getting wet for.' } },
    { id: 'canoe', name: 'canoe', rect: [146, 66, 202, 86], if: f => f.canoe === 'drift', at: [176, 112, 'b'], def: 'take', on: { look: 'Thirteen or fourteen foot long, and drifting loose.', take: swim, use: swim, open: swim, push: swim } },
    { id: 'canoe2', name: 'canoe', rect: [190, 88, 246, 106], if: f => f.canoe === 'near', at: [214, 114, 'r'], top: true, def: 'push', on: { look: 'She’s a beauty. If Pap sees her, he’ll sell her. If he don’t, I got a way down the river.', push: hide, use: hide, take: hide } },
    { id: 'willows', name: 'willows', rect: [240, 18, 320, 114], at: [246, 119, 'r'], on: { look: g => (g.f.canoe === 'hid' ? 'You could stand right here and not see a canoe. I am, and I can’t hardly.' : 'A little creek like a gully, all hung over with vines and willows. You could hide a church in there.'), open: g => (g.f.canoe === 'near' ? hide(g) : 'Just willow, and more willow.'), push: g => (g.f.canoe === 'near' ? hide(g) : 'Just willow, and more willow.'), use: g => (g.f.canoe === 'near' ? hide(g) : 'Just willow, and more willow.') } },
    { id: 'canoe3', name: 'hidden canoe', rect: [250, 90, 306, 112], if: f => f.canoe === 'hid', at: [262, 121, 'r'], top: true, def: f => (esc(f) ? 'use' : 'look'), on: {
      look: g => { const l = g.f.load || {}, n = Object.keys(l); return n.length ? `She’s hid good. I got ${n.map(x => ({ meal: 'the meal', bacon: 'the bacon', jug: 'the jug', gun: 'the gun', skillet: 'the skillet' })[x]).join(', ')} aboard.` : 'She’s hid good. There ain’t nothing in her yet, though.'; },
      use: canoeUse, push: canoeUse, open: canoeUse, talk: 'Not long now, I says.',
      take: async g => { const l = g.f.load; if (!l?.meal || g.f.trail) return 'Everything in there’s stopping in there.'; await g.act(['reachlow']); delete l.meal; g.gain('meal'); return 'I fetched the meal out again. I got one more use for it.'; },
      'use:meal': load('meal'), 'use:meal_ripped': 'It’d leak all over the canoe. And I want it to leak someplace better.', 'use:bacon': load('bacon'), 'use:jug': load('jug'), 'use:gun': load('gun'), 'use:skillet': load('skillet'), 'use:whetstone': 'I’d sooner somebody found it.', 'use:saw_greased': 'I’ll keep it by me till the last. A saw’s a handy thing for a murder.', 'use:axe': 'I want an axe, but there’s only the one, and I know why I’m going to leave that.', 'use:pig': 'He ain’t coming.' } },
    { id: 'skiff', name: 'skiff', rect: [156, 86, 206, 106], if: f => f.phase === 'river' && !f.papGone && f.canoe !== 'near', at: [180, 113, 'b'], on: { look: 'Pap’s skiff. He’d miss it in a minute, and shoot me in two.', use: 'He’d be after me before I’d got the oars wet.' } },
    { id: 'stake', name: f => (esc(f) ? 'stake' : 'trot-line'), rect: [92, 86, 142, 116], at: [146, 116, 'l'], def: f => (esc(f) ? 'look' : 'use'), on: { look: g => (esc(g.f) ? 'That’s where the lines is tied.' : 'The trot-line, that Pap sent me to see to.'), use: lines, take: lines, push: lines } },
    { id: 'rocks', name: 'rocks', rect: [28, 108, 74, 130], at: [80, 122, 'l'], on: { look: 'River rocks. They don’t weigh much apiece, but a parcel of them would weigh as much as a boy.', take: g => (g.has('sack') ? fill(g) : g.f.dragged ? 'I’m done with rocks.' : 'I’d want something to put them in.'), use: g => (g.has('sack') ? fill(g) : 'I set on one a while. It was a rock.'), 'use:sack': fill, push: 'They’re comfortable where they are.' } },
    { id: 'tocabin', name: 'path to the cabin', rect: [0, 86, 26, 140], exit: true, top: true, at: [8, 120, 'l'], on: { look: 'The path back to the cabin.', use: g => (esc(g.f) ? g.goto('yard', 306, 118, 'l') : 'Back to Pap, with no fish? He’d fry me instead.') } },
  ],
  under(c, t, g) {
    if (g.f.phase === 'moon') return g.skiffDraw?.(c, t);
    for (let i = 0; i < 40; i++) { const k = Math.sin(t * (.8 + i % 5 * .23) + i * 4.7); if (k > .55) { const y = 53 + (i * 37 % 42), x = (i * 67 + t * (3 + y * .06)) % 236; c.fillStyle = k > .85 ? '#fffbe2' : 'rgba(233,236,208,.75)'; c.fillRect(x | 0, y, 2 + (y / 22 | 0), 1); } }
    const b = (t * 7) % 420 - 40; c.fillStyle = '#3d4a4e'; for (const [dx, dy] of [[0, 0], [9, 3], [-10, 4]]) { const w = Math.sin(t * 6 + dx) > 0 ? -1 : 1; c.fillRect((b + dx) | 0, 24 + dy, 1, 1); c.fillRect(((b + dx) | 0) - 1, 24 + dy + w, 1, 1); c.fillRect(((b + dx) | 0) + 1, 24 + dy + w, 1, 1); }
  },
  light: f => (f.phase === 'moon' ? { color: 'rgba(8,16,48,.76)', pools: MOON } : null),
  top(c, t, g) { if (g.f.phase === 'moon') moonlight(c, t, 84, g.boatX); },
};

async function fill(g) { if (g.has('sack')) { await g.act(['reachlow', 'crouch', 'reachlow']); g.sfx('thud'); g.swap('sack', 'sack_rocks'); return 'All I can drag. It’s about as heavy as one boy, dead.'; } }
async function lines(g) {
  const f = g.f; if (esc(f)) return 'We’ve had the fish off it already.';
  if (f.canoe === 'drift') return 'The fish’ll wait. That canoe won’t!';
  if (f.canoe === 'near') return 'With that canoe in plain sight? Pap’ll be along any minute. I got to hide her first.';
  await g.act(['reachlow', 'tug0', 'tug1', 'reachlow'], 320); g.sfx('splash', .5); return papAtRiver(g);
}
