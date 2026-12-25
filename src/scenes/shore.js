import { flames, smoke } from '../engine/fx.js';
import { jimSpot, eatLoaf, hideFromFerry, storm, toCavern, arrive, FERRY } from '../story/island-events.js';

const P = f => f.phase;
const dark = f => ['i_decoy', 'i_last'].includes(P(f));
const day = f => !dark(f);
const near = async g => { if (!g.has('limb')) return 'I can’t reach it. It’s too far out, and I’m tired of swimming.'; return fish(g); };
const fish = async g => {
  const f = g.f;
  if (!f.miss) {
    await g.walk('huck', 160, 108, 'b'); g.pose('huck', 'reach'); await g.pause(500); g.sfx('splash', .6); g.burst(158, 84, ['#fdf6da', '#a3c0a8'], 16, 40); f.miss = true;
    return g.huck('I most got it! But my foot slipped, and she floated out further.', 'There’ll be another. But I better pick my place better than that.');
  }
  return 'It’s too far out from here. The current don’t set in close enough. There must be a better place to stand.';
};
const fromPoint = async g => {
  const f = g.f; if (P(f) !== 'i_wake' || f.loafDone) return 'There’s nothing floating by that I want.'; if (!f.miss) return fish(g);
  await g.walk('huck', 214, 100, 'b'); g.actors.huck.dir = 'l'; f.glide = g.t; await g.pause(1500); g.pose('huck', 'reach'); await g.pause(500); g.sfx('splash', .5); f.loafDone = true; f.glide = 0; g.drop('limb'); g.gain('loaf'); g.pose('huck', null);
  return g.huck('This time I won! The current fetched it right in to the point.', 'It’s baker’s bread, what the quality eat. None of your low-down corn-pone.');
};
const cover = async g => {
  if (P(g.f) !== 'i_ferry') return P(g.f) === 'i_wake' ? 'Nobody’s looking for a canoe. Yet.' : 'It’s hid well enough.';
  if (g.f.covered) return 'You couldn’t find it with a lantern.';
  await g.act(['reachlow', 'backreach']); g.sfx('rustle'); g.f.covered = true; return 'I pulled the willow down over the canoe. Now it’s just more willow.';
};
const camp = async g => {
  const f = g.f;
  if (P(f) !== 'i_decoy') return P(f) === 'i_signs' ? 'Jim’s got it going good.' : 'It warn’t going to do for me to start a fire. They might see the smoke.';
  return f.wood ? 'It wants a light.' : 'There’s nothing but old ashes. It wants wood.';
};
const sign = (id, line, jim) => async g => {
  const f = g.f; if (P(f) !== 'i_signs') return null;
  (f.signs ||= {})[id] = 1; await g.huck(line); await g.say('jim', jim);
  if (Object.keys(f.signs).length === 3 && !f.allSigns) { f.allSigns = true; await g.say('jim', 'That’s three, Huck. One’s a maybe. Three’s a promise. You come talk to me about it.'); }
};
const pick = (fn, other) => async g => (P(g.f) === 'i_signs' ? fn(g) : typeof other === 'function' ? other(g) : other);
const leave = async g => {
  const f = g.f;
  if (P(f) === 'i_wake') return 'I ain’t exploring on an empty stomach.'; if (P(f) === 'i_ferry') return 'If I run now, they’ll see the bushes shake. I better hide right here.';
  if (P(f) === 'i_signs') return 'I’ve explored enough by myself. I’ll stick by Jim.'; if (P(f) === 'i_decoy') return 'There ain’t time to go by the woods. It’s the canoe, and quick.';
  await g.goto('woods', 20, 126, 'r');
};

export default {
  id: 'shore', name: 'Jackson’s Island',
  walk: [[40, 114], [80, 110], [180, 107], [204, 98], [230, 98], [250, 107], [318, 109], [318, 118], [208, 118], [204, 135], [40, 135]], blocks: [],
  ambience: s => (dark(s.f) ? 'night' : 'river'),
  cast(g) { FERRY.on = false; FERRY.raft = -240; if (P(g.f) === 'i_signs') g.place('jim', 128, 122, 'r'); },
  restore(g) { if (P(g.f) === 'i_wake' && !g.f.woke) g.run(() => arrive(g)); },
  sprites: [
    { img: 'canoe', z: 1, if: f => P(f) !== 'i_last' }, { img: 'willow', z: 2, if: f => !f.covered }, { img: 'willow_drawn', z: 2, if: f => f.covered },
    { img: 'loaf', z: 1, if: f => P(f) === 'i_wake' && !f.loafDone, pos: f => { const t = performance.now(); return f.miss ? [-52 + Math.sin(t / 2600) * 4, -14 + Math.sin(t / 800)] : [Math.sin(t / 2300) * 3, Math.sin(t / 800)]; } },
    { img: 'ferry', z: 1, if: f => FERRY.on, pos: () => [FERRY.x - 34, Math.sin(performance.now() / 700)] },
    { img: 'ash', z: 3, if: f => f.camped }, { img: 'firewood', z: 4, if: f => P(f) === 'i_signs' || f.wood },
    { img: 'limb', z: 5, if: f => !f.limbTaken }, { img: 'log', z: 130 }, { img: 'fg', z: 200 },
  ],
  hotspots: [
    { id: 'river', name: 'river', rect: [90, 46, 290, 96], at: [160, 108, 'b'], on: {
      look: g => ({ i_wake: g.f.miss ? 'All the driftwood comes along straight, and then it swings in close, right by that sandy point.' : 'The river’s a mile wide here. It always looks pretty on a summer morning.', i_ferry: 'There’s the ferry-boat, a long ways up, with smoke squirting out of her side. They’re firing cannon over the water, trying to make my carcass come to the top.', i_decoy: 'Stars and shadows ain’t good to see by. If there’s a boat around, I can’t see it.' }[P(g.f)] || 'It just goes swashing along.'), use: 'I’ve been drownded once this week. That’s a plenty.' } },
    { id: 'loaf', name: 'loaf of bread', rect: f => (f.miss ? [90, 56, 122, 76] : [142, 68, 176, 90]), if: f => P(f) === 'i_wake' && !f.loafDone, at: [160, 108, 'b'], def: 'take', on: {
      look: 'They always put quicksilver in loaves of bread and float them off, because they always go right to the drownded carcass and stop there. Well, I’ll give them a show.', take: near, use: near, push: near, 'use:limb': fish } },
    { id: 'point', name: 'sandy point', rect: [176, 88, 252, 110], at: [214, 101, 'b'], on: { look: 'The bank sticks out here, and the current sets in the closest to the shore.', use: g => (g.has('limb') && P(g.f) === 'i_wake' ? fromPoint(g) : 'It’s a good place to stand. A body could reach things from here.'), 'use:limb': g => fromPoint(g) } },
    { id: 'limb', name: f => (dark(f) ? 'dry wood' : 'long stick'), rect: [96, 113, 148, 127], if: f => !f.limbTaken, at: [120, 128, 'b'], def: 'take', on: { look: 'A good long limb, come down in the wind. It’s dry, too.', take: async g => { if (P(g.f) === 'i_signs') return 'We got wood enough.'; await g.act(['reachlow']); g.f.limbTaken = true; g.gain('limb'); return dark(g.f) ? 'That’ll burn.' : 'It’s long enough to reach a good ways.'; } } },
    { id: 'willow', name: 'willows', rect: [6, 12, 88, 94], at: [70, 113, 'l'], on: { look: async g => (P(g.f) === 'i_signs' ? sign('leaves', 'The wind’s got under the leaves, and turned up the pale side of them.', 'When a tree shows you the back of her leaves, she’s getting ready to hold them out for water.')(g) : 'Willows. They’re the best friend a runaway’s got.'), close: cover, push: cover, use: cover, open: 'It’s open enough. That’s the trouble with it.' } },
    { id: 'canoe', name: 'canoe', rect: [24, 88, 80, 108], at: [74, 113, 'l'], top: true, if: f => !f.covered, def: f => (dark(f) ? 'use' : 'look'), on: {
      look: g => (P(g.f) === 'i_ferry' ? 'She’s sticking out as plain as a church. Anybody on that boat would see her.' : 'My canoe, with all my traps in her.'), close: cover, push: g => (dark(g.f) ? toCavern(g) : cover(g)), open: 'She’s all open as it is.',
      use: g => (dark(g.f) ? toCavern(g) : 'I ain’t going anywheres. I only just come.'), take: g => (dark(g.f) ? toCavern(g) : 'I’ll leave my traps in her till I know the place.') } },
    { id: 'camp', name: f => (P(f) === 'i_signs' ? 'camp fire' : f.camped ? 'old camp' : 'dry spot'), rect: [140, 110, 190, 128], at: [146, 129, 'r'], on: {
      look: async g => (P(g.f) === 'i_signs' ? sign('smoke', 'The smoke don’t go up. It just lays down flat and crawls off along the ground.', 'Smoke’s like folks. When there’s a weight coming down on it, it keeps low.')(g) : P(g.f) === 'i_decoy' ? (g.f.wood ? 'The wood’s laid. It only wants a light.' : 'My old camp, high and dry. Anybody coming for Jim would see a fire here first, a mile and a half from the cavern.') : 'A high and dry spot. It’d make a nice camp.'),
      use: camp, open: camp, 'use:limb': async g => { if (P(g.f) !== 'i_decoy') return 'No fires! They’d see the smoke.'; await g.act(['reachlow']); g.drop('limb'); g.f.wood = true; return 'I broke it up and laid it. Now for a light.'; },
      'use:lantern': async g => { if (P(g.f) !== 'i_decoy') return 'Not now.'; if (!g.f.wood) return 'Ashes won’t burn twice. It wants wood.'; await g.act(['reachlow']); g.f.decoy = true; g.drop('lantern'); g.sfx('rustle'); return 'There! That’s a fire you could read by. While they’re sneaking up on it, we’ll be gone.'; } } },
    { id: 'log', name: 'forked log', rect: [208, 104, 304, 130], at: [262, 116, 'l'], def: 'use', on: { look: 'A log laying right on the bank. Where it forks, a body could lay behind it and peep through.', use: hideFromFerry, take: 'It’d take six of me.', push: 'It’d take six of me.', open: 'It ain’t hollow.' } },
    { id: 'birds', name: 'young birds', rect: [92, 96, 132, 111], if: f => P(f) === 'i_signs', at: [84, 118, 'r'], top: true, on: {
      look: sign('birds', 'Some young birds, flying a yard or two at a time, and lighting.', 'Young chickens fly that way when it’s going to rain. I reckon it’s the same when young birds do it.'), take: async g => { await g.say('jim', 'Don’t you do it, Huck! It’s death. My father laid mighty sick once, and somebody caught a bird, and my granny said he’d die. And he did.'); }, talk: 'They ain’t stopping to chat.' } },
    jimSpot,
    { id: 'towoods', name: 'path to the deep woods', rect: [304, 84, 320, 132], exit: true, top: true, at: [314, 113, 'r'], on: { look: 'It’s big trees all about, and gloomy in there amongst them.', use: leave } },
  ],
  under(c, t, g) {
    if (P(g.f) === 'i_last') { const x = FERRY.raft, y = Math.sin(t) - 14; g.blit('shore', 'raft', x, y); g.blit('jim', 'sit', x + 134, y + 90); g.blit('huck', 'crouch', x + 160, y + 92); }
    if (day(g.f)) for (let i = 0; i < 40; i++) { const k = Math.sin(t * (.8 + i % 5 * .23) + i * 4.7); if (k > .5) { const y = 53 + (i * 37 % 40); c.fillStyle = k > .85 ? '#fffbe2' : 'rgba(233,236,208,.75)'; c.fillRect((86 + (i * 67 + t * (3 + y * .06)) % 200) | 0, y, 2 + (y / 22 | 0), 1); } }
    if (P(g.f) === 'i_ferry' && !FERRY.on) { c.fillStyle = '#f2efe0'; c.fillRect(196, 44, 16, 4); c.fillStyle = '#a83c30'; c.fillRect(194, 48, 20, 2); c.fillStyle = '#2c2a32'; c.fillRect(200, 40, 1, 4); c.fillRect(203, 40, 1, 4); const k = (t % 5) / 5; c.fillStyle = `rgba(250,248,240,${.9 * (1 - k)})`; c.beginPath(); c.arc(192 - k * 12, 47 - k * 3, 1 + k * 7, 0, 7); c.fill(); }
  },
  over(c, t, g) {
    if (P(g.f) === 'i_signs') { flames(c, t, 164, 119, .5); smoke(c, t, 164, 110, true); for (let i = 0; i < 4; i++) { const k = (t * .5 + i * .27) % 1, n = Math.floor(t * .5 + i * .27), hop = k < .4 ? Math.sin(k / .4 * Math.PI) * 5 : 0, x = 96 + ((n * 7 + i * 11) % 30) + Math.min(1, k / .4) * 6; c.fillStyle = '#4a3a2c'; c.fillRect(x | 0, (106 - hop) | 0, 3, 2); c.fillStyle = '#c8a878'; c.fillRect((x + 2) | 0, (105 - hop) | 0, 1, 1); } }
    if (g.f.decoy) flames(c, t, 164, 120, 1.5);
  },
  light: f => (dark(f) ? { color: 'rgba(6,11,36,.88)', pools: [...(f.decoy ? [[164, 114, 92, 1.2]] : []), [190, 70, 100, .16]] } : null),
  storm,
};
export { eatLoaf };
