import { tidy, goOut } from '../story/cabin-events.js';

const CHAIR = { a: [96, 72], b: [152, 60] };
const chairAt = f => CHAIR[f.chair || 'a'];
const night = f => f.phase === 'night';
const home = f => f.supplies;                       // Pap's shopping is in the cabin
const free = f => f.phase === 'escape';

// Anything Huck does up high goes through here.
async function climb(g, x, hop, fn) {
  const h = g.actors.huck;
  await g.walk('huck', x, 107, 'b'); h.y = 85; h.z = 105.5; g.pose('huck', 'back', 105.5); g.sfx('creak', .6); await g.pause(300);
  g.pose('huck', 'backreach', 105.5); if (hop) { h.y = 72; await g.pause(160); h.y = 85; }
  await g.pause(260); await fn(); h.y = 107; g.pose('huck', null); g.sfx('thud', .4);
}

const lift = async (g, up) => { await g.walk('huck', 236, 118, 'b'); await g.act(['backreach']); g.sfx('rustle'); g.f.blanket = up; };

const sawLog = async g => {
  const f = g.f;
  if (night(f)) return g.huck('With Pap a-laying right there against the door? One squeak and I’m a goner.');
  if (f.phase === 'evidence') return g.huck('Not now! He’s right outside!');
  if (!g.has('saw_greased')) {
    await g.walk('huck', 222, 118, 'r'); g.pose('huck', 'saw'); g.sfx('shriek'); await g.pause(1200); g.pose('huck', null);
    return g.huck('SKREEEK! They heard that clear over in Illinois.', 'She’s all over rust. She’d go quieter with some grease on her.');
  }
  await g.walk('huck', 222, 118, 'r'); g.pose('huck', 'saw');
  for (let i = 0; i < 3; i++) { g.sfx('saw'); g.burst(238, 96, ['#f1dba2', '#d8b56f'], 12, 26); if (i === 1) { f.cut = f.dust = true; } await g.pause(900); }
  if (free(f)) {
    g.sfx('thud'); f.hole = true; f.cut = false; g.pose('huck', null);
    return g.huck('She’s through! Before he was t’other side of the river, I was out of the hole.', 'Well — I will be, directly I crawl through it.');
  }
  g.sfx('farshot'); g.pose('huck', 'crouch'); await g.pause(900);
  f.phase = 'evidence';
  await g.huck('That’s Pap’s gun, in the woods! He’s coming!', 'I got to get rid of the signs: the sawdust, the blanket, and this saw.');
};

const hideSaw = place => async g => {
  if (g.f.phase !== 'evidence') return g.huck(place === 'barrel' ? 'No sense planting it. It won’t grow.' : 'I just got hold of it. I ain’t putting it back.');
  const id = g.has('saw_greased') ? 'saw_greased' : 'saw';
  if (place === 'rafter') { if (g.f.chair !== 'b') return g.huck('I can’t reach without something to stand on.'); await climb(g, 175, true, async () => g.drop(id)); } else { await g.act(['reachlow']); g.drop(id); }
  g.f.hid = place; g.sfx('rustle');
  await g.huck({ barrel: 'Down amongst the turnips. Pap ain’t never looked a turnip in the eye.', bed: 'Under Pap’s own pillow. He’ll sleep on it like a lamb.', rafter: 'Back up where I found it. It’s kept a secret this long.' }[place]);
  await tidy(g);
};
const findSaw = place => async g => { g.gain('saw_greased'); g.f.hid = null; await g.huck({ barrel: 'My saw. It smells of turnip now.', bed: 'He slept on it all night and never felt a tooth.', rafter: 'There you are, old friend.' }[place]); };

const takeGun = async g => {
  const f = g.f;
  if (f.phase === 'evidence') return g.huck('There ain’t no gun. Pap’s got it, and he’s outside with it.');
  if (f.chair !== 'b') return g.huck('It’s up on the pegs, higher than I can reach. I’d have to stand on something.');
  await climb(g, 175, false, async () => { f.gunTaken = true; g.gain('gun'); });
  if (night(f)) await g.huck('Got it. I slipped the ramrod down to make sure. She’s loaded.', 'Now for something steady to lay it across. My hands ain’t steady.');
  else await g.huck('He clean forgot it. That lets me out nicely.');
};

const standGuard = async g => {
  if (!night(g.f)) return g.huck('I ain’t laying for nobody now.');
  g.drop('gun'); g.f.gunBarrel = true; await goOut.watch(g);
};

const take = (id, flag, line) => async g => {
  const f = g.f;
  if (!free(f)) return g.huck(night(f) ? 'He’d hear me. Let him sleep.' : 'Pap would miss it, and then I’d miss a good deal of my hide.');
  await g.act(['reachlow']); f[flag] = true; g.gain(id); await g.huck(line);
};

const layPig = async g => {
  await g.walk('huck', 150, 120, 'r'); await g.act(['reachlow']); g.drop('pig'); g.f.pigFloor = true; g.sfx('thud');
  await g.huck('I laid him down on the ground, back nearly to the table. I say ground because it is ground. No boards.', 'He’s got to bleed some for this. The axe will do it.');
};
const bleed = async (g, item) => {
  if (g.f.blood) return g.huck('He’s give all he’s got.');
  await g.walk('huck', 146, 121, 'r'); g.pose('huck', 'axe0'); await g.pause(350);
  await g.fade(1, 200); g.sfx('chop'); await g.pause(500); g.f.blood = true; g.swap(item, 'axe_blood'); g.pose('huck', null); await g.fade(0, 400);
  await g.huck('It looks like the awfulest murder that ever was. And it’s only pork.');
};
const drag = async g => {
  const f = g.f, h = g.actors.huck;
  if (!f.blood) return g.huck('A track’s got to start from something. Something with blood on it.');
  if (!f.smashed) return g.huck('I can’t drag it through a shut door.');
  g.drop('sack_rocks');
  await g.walk('huck', 160, 122, 'l'); h.pose = 'tug'; h.prop = ['sack_rocks', -20, -19];
  g.sfx('rustle'); const w = g.walk('huck', 38, 108, 'l', { speed: 46 }); await w;
  f.dragged = true;
  await g.goto('yard', 60, 106, 'r', () => { h.pose = 'tug'; }); h.pose = 'tug'; g.sfx('rustle'); await g.walk('huck', 312, 118, 'r', { speed: 90 });
  await g.goto('river', 8, 120, 'r', () => { h.pose = 'tug'; }); h.pose = 'tug'; await g.walk('huck', 176, 112, 'r', { speed: 70 });
  h.prop = null; g.pose('huck', 'reachlow'); g.sfx('splash'); g.burst(190, 97, ['#fdf6da', '#a3c0a8', '#6b9690'], 34, 60); await g.pause(700); g.pose('huck', null);
  await g.huck('Down it sunk, out of sight. You can easy see that something’s been dragged over the ground.', 'I do wish Tom Sawyer was here. He’d take an interest in this kind of business, and throw in the fancy touches.');
};

export default {
  id: 'cabin', name: 'Pap’s cabin',
  walk: [[10, 101], [306, 101], [318, 136], [10, 136]],
  blocks: [
    { poly: [[134, 90], [170, 90], [170, 113], [134, 113]] }, { poly: [[266, 98], [312, 98], [312, 126], [266, 126]] }, { poly: [[200, 90], [274, 90], [274, 114], [200, 114]] },
    { if: f => (f.chair || 'a') === 'a', poly: [[103, 104], [134, 104], [134, 121], [103, 121]] },
    { if: f => home(f) && !f.mealTaken, poly: [[50, 100], [82, 100], [82, 118], [50, 118]] },
    { if: f => home(f) && !f.jugTaken, poly: [[188, 112], [208, 112], [208, 124], [188, 124]] },
  ],
  ambience: s => (s.f.phase === 'night' ? 'night' : 'cabin'),
  sprites: [
    { img: 'door', if: f => !f.smashed }, { img: 'door_smashed', if: f => f.smashed },
    { img: 'bacon', if: f => !f.baconTaken }, { img: 'whetstone', if: f => !f.whetTaken }, { img: 'skillet', if: f => !f.skilletTaken },
    { img: 'saw', if: f => (!f.sawFound && f.phase === 'locked') || f.hid === 'rafter' },
    { img: 'gun', if: f => home(f) && !f.gunTaken },
    { img: 'cut', if: f => f.cut }, { img: 'hole', if: f => f.hole && !f.logBack }, { img: 'sawdust', if: f => f.dust },
    { img: 'blanket', if: f => !f.blanket, z: 1 }, { img: 'blanket_up', if: f => f.blanket, z: 1 },
    { img: 'pallet', z: 2 }, { img: 'blood', z: 2, if: f => f.blood }, { img: 'pig', z: 3, if: f => f.pigFloor },
    { img: 'axe', z: 90, pos: () => [0, -14], if: f => f.axeCorner },
    { img: 'chair', z: f => (f.chair === 'b' ? 105 : 118), pos: chairAt },
    { img: 'table', z: 110 }, { img: 'barrel', z: 121 }, { img: 'gun_barrel', z: 122, if: f => f.gunBarrel },
    { img: 'meal', z: 117, pos: () => [-118, 6], if: f => home(f) && !f.mealTaken }, { img: 'jug', z: 121, if: f => home(f) && !f.jugTaken && !f.jugHeld },
  ],
  hotspots: [
    { id: 'floor', name: 'dirt floor', rect: [146, 112, 262, 136], if: (f, g) => g.has('pig'), at: [150, 120, 'r'], def: 'look', on: { look: 'Hard-packed dirt. A good place for a body to be murdered on.', 'use:pig': layPig, 'use:sack_rocks': drag } },
    { id: 'window', name: 'window hole', rect: [124, 37, 146, 55], at: [128, 104, 'b'], on: { look: 'There warn’t a window to it big enough for a dog to get through. I know. I tried it with me, and I ain’t much bigger.', use: 'I got my head in once. It was getting it back out that learnt me.', open: 'It ain’t got nothing on it to open.' } },
    { id: 'chimney', name: 'fireplace', rect: [62, 56, 114, 102], at: [88, 106, 'b'], on: { look: 'I tried the chimbly already. It’s too narrow, and I come out blacker than I went in.', use: 'Too narrow. I left some skin up there last time.', take: 'The coals is lit.', 'use:saw': 'That’s rock. The saw wouldn’t thank me.', 'use:rind': 'It’d be a waste of good grease.' } },
    { id: 'skillet', name: 'skillet', rect: [96, 94, 123, 104], if: f => !f.skilletTaken, at: [112, 107, 'b'], def: 'look', on: { look: 'Pap’s skillet. It’s had one washing, and that was rain.', take: take('skillet', 'skilletTaken', 'Robbers would clean the place out of everything that’s worth a cent. So I better, too.') } },
    { id: 'door', name: f => (f.smashed ? 'smashed door' : 'door'), rect: [15, 28, 55, 97], at: [36, 103, 'b'], def: f => (f.smashed ? 'use' : 'look'), on: {
      look: g => (g.f.smashed ? 'I beat it and hacked it considerable a-doing it. It looks real wicked.' : night(g.f) ? 'He’s got his back against it, and the key and the knife both under him.' : 'Solid oak slabs, and thick. Pap padlocks it from outside. He’s mighty careful that way.'),
      open: g => (g.f.smashed ? goOut.door(g) : 'Locked. It’s always locked, whenever he’s gone.'), use: g => (g.f.smashed ? goOut.door(g) : 'Locked. It’s always locked, whenever he’s gone.'),
      push: ['I put my shoulder to it. The door didn’t notice.', 'Oak’s oak. My shoulder’s only shoulder.'],
      'use:saw': 'It’s oak, thick as a Bible. And he’d see it first thing when he come up the path.', 'use:saw_greased': 'He’d see it first thing when he come up the path. I want someplace that don’t show.',
      'use:gun': 'I only got the one load, and I want it.', 'use:axe': 'It ought to look broke in from outside. Robbers don’t start from the inside.' } },
    { id: 'bacon', name: 'side of bacon', rect: [107, 18, 127, 50], if: f => !f.baconTaken, at: [117, 103, 'b'], def: 'take', on: {
      look: 'A side of bacon, hung up away from the rats. It’s so fat it sweats.',
      take: async g => { if (free(g.f)) return take('bacon', 'baconTaken', 'That’ll keep me a good while.')(g); if (night(g.f)) return 'I ain’t hungry. I’m scared.'; if (g.has('rind') || g.has('saw_greased')) return 'I took a slice of rind. Any more and he’d count it.'; await g.act(['backreach']); g.gain('rind'); return 'Pap knows how much bacon he’s got, but he don’t know how much rind. It’s good and greasy.'; },
      use: 'Raw? I’m wild, but I ain’t that wild.', 'use:saw': async g => { await g.act(['backreach']); g.swap('saw', 'saw_greased'); return 'I greased her up on the fat side. She’ll go sweet as anything now.'; } } },
    { id: 'whetstone', name: 'whetstone', rect: [125, 59, 144, 68], if: f => !f.whetTaken, at: [130, 104, 'b'], on: { look: 'Pap’s whetstone. He whets that clasp-knife evenings, and looks at me.', take: take('whetstone', 'whetTaken', 'Everybody around here knows Pap’s whetstone. That might be handy to leave laying somewhere.'), 'use:saw': 'It wants grease, not grinding.' } },
    { id: 'rafter', name: f => ((!f.sawFound && f.phase === 'locked') || f.hid === 'rafter' ? 'something in the rafters' : 'rafters'), rect: [148, 6, 196, 21], at: f => (f.chair === 'b' ? [175, 107, 'b'] : [178, 104, 'b']), on: {
      look: g => (g.f.hid === 'rafter' ? 'My saw’s laying up there, quiet as anything.' : g.f.sawFound ? 'Nothing up there now but spiders.' : 'I’ve hunted this place over a hundred times, but I never looked up there. Something’s laid in between the rafter and the roof boards. Something rusty.'),
      take: async g => { const f = g.f; if (night(f)) return 'It’s the gun I want.'; if (f.sawFound && f.hid !== 'rafter') return 'I ain’t collecting spiders.'; if (f.chair !== 'b') return 'I can’t reach it, not even jumping. I’d want something to stand on.';
        await climb(g, 175, true, async () => { if (!f.sawFound) { f.sawFound = true; g.gain('saw'); } else { g.gain('saw_greased'); f.hid = null; } });
        return f.phase === 'locked' ? 'It’s an old rusty wood-saw without any handle! Pap never knowed it was there.' : 'There you are, old friend.'; },
      use: g => g.scene.hotspots.find(h => h.id === 'rafter').on.take(g), 'use:saw': hideSaw('rafter'), 'use:saw_greased': hideSaw('rafter') } },
    { id: 'gun', name: 'gun', rect: [148, 28, 212, 41], if: f => home(f) && !f.gunTaken, at: f => (f.chair === 'b' ? [175, 107, 'b'] : [182, 104, 'b']), def: 'take', on: { look: 'Pap’s gun, up on the pegs. He keeps it loaded.', take: takeGun, use: takeGun } },
    { id: 'pegs', name: 'gun pegs', rect: [154, 28, 204, 41], if: f => !home(f) || f.gunTaken, at: [182, 104, 'b'], on: { look: 'Two pegs for the gun. When Pap goes, it goes along.' } },
    { id: 'tub', name: 'tub of salt pork', rect: [138, 87, 165, 110], at: [130, 116, 'r'], on: { look: 'Salt pork. It’s mostly salt. The pork’s in there somewheres.', take: 'My hand come out pickled last time.', open: 'It is open. You can smell it is.', push: 'It weighs more than Pap and me together.', 'use:saw': 'There’s brine all over it. That’d only rust her worse.' } },
    { id: 'chair', name: 'split-bottom chair', rect: f => { const [x, y] = chairAt(f); return [x + 10, y + 1, x + 36, y + 45]; }, if: f => f.chair !== 'gone', at: f => (f.chair === 'b' ? [175, 108, 'b'] : [98, 114, 'r']), def: f => (f.chair === 'b' ? 'look' : 'push'), on: {
      look: g => (g.f.chair === 'b' ? 'It’s right under the pegs and the rafter. If it holds, I can reach.' : 'The old split-bottom chair. It’ll hold me if I don’t breathe heavy.'),
      push: async g => { const f = g.f; if (f.chair === 'b') return 'It’s where I want it.'; f.chair = 'b'; g.sfx('creak'); await g.walk('huck', 150, 119, 'r'); await g.walk('huck', 175, 108, 'b'); g.sfx('thud', .5); return night(f) ? 'Easy… easy. Pap give a snort, but he never woke.' : 'I set it over by the wall, under the pegs and the rafter.'; },
      take: g => g.scene.hotspots.find(h => h.id === 'chair').on.push(g),
      use: g => (g.f.chair === 'b' ? 'I can climb up on it. I just got to go after something up there.' : 'I’ve done three days’ sitting. I’d sooner move it someplace useful.') } },
    { id: 'blanket', name: 'horse-blanket', rect: f => (f.blanket ? [212, 45, 264, 71] : [213, 45, 264, 71]), at: [236, 118, 'b'], def: f => (f.blanket ? 'close' : 'open'), on: {
      look: 'An old horse-blanket, nailed up against the logs to keep the wind from blowing the candle out.',
      open: async g => { const f = g.f; if (night(f)) return 'Not with him laying there.'; if (f.blanket) return 'It’s up already.'; if (f.phase === 'evidence') return 'It’s down, and it had better stay down.'; await lift(g, true); return f.logBack ? 'All shut up tight behind there.' : 'Nobody ever looks behind here. That big bottom log would do. It’s back of the table, and it don’t show.'; },
      close: async g => { const f = g.f; if (!f.blanket) return 'It’s hanging down now.'; await lift(g, false); if (f.phase === 'evidence') { await g.huck('There. Just a blanket.'); return tidy(g); } },
      push: g => g.scene.hotspots.find(h => h.id === 'blanket').on[g.f.blanket ? 'close' : 'open'](g), use: g => g.scene.hotspots.find(h => h.id === 'blanket').on[g.f.blanket ? 'close' : 'open'](g),
      take: 'It’s nailed up along the top. But the bottom swings loose.', 'use:saw': 'It ain’t the blanket that’s keeping me in.', 'use:saw_greased': 'It ain’t the blanket that’s keeping me in.' } },
    { id: 'table', name: 'pine table', rect: [201, 70, 273, 110], at: [236, 118, 'b'], on: { look: 'The old pine table. There’s a candle, a tin cup, and Pap’s whole share of the housekeeping on it.', push: 'I’ll leave it be. It hides what’s behind it.', take: 'What would I do with a table?', 'use:pig': layPig } },
    { id: 'log', name: f => (f.hole ? 'hole in the wall' : f.cut ? 'half-sawed log' : 'big bottom log'), rect: [214, 84, 262, 98], if: f => f.blanket && !f.logBack, at: [222, 118, 'r'], near: true, def: f => (f.hole ? 'use' : 'look'), on: {
      look: g => (g.f.hole ? 'Just big enough to let me through.' : g.f.cut ? 'I’m getting towards the end of it.' : 'The big bottom log. Saw a section out of that, and there’d be room enough for me.'),
      use: g => (g.f.hole ? goOut.hole(g) : 'I can’t claw through it. I’d want a tool.'), open: g => (g.f.hole ? goOut.hole(g) : 'Logs don’t open. That’s what folks like about them.'), push: g => (g.f.hole ? goOut.hole(g) : 'It’s been there longer than me.'),
      'use:saw': sawLog, 'use:saw_greased': sawLog, 'use:rind': 'It ain’t the log that squeaks.', 'use:pig': 'He won’t go through. He’s wider than me, and he ain’t helping any.' } },
    { id: 'dust', name: 'sawdust', rect: [212, 95, 264, 105], top: true, if: f => f.dust && f.phase === 'evidence', at: [236, 118, 'b'], def: 'push', on: {
      look: 'A blind man could read that.', take: g => g.scene.hotspots.find(h => h.id === 'dust').on.push(g), use: g => g.scene.hotspots.find(h => h.id === 'dust').on.push(g),
      push: async g => { await g.act(['reachlow', 'crouch', 'reachlow']); g.sfx('rustle'); g.f.dust = false; await g.huck('Scuffed into the dirt. Now it’s just floor.'); return tidy(g); } } },
    { id: 'barrel', name: 'turnip barrel', rect: [270, 77, 306, 122], at: [262, 126, 'r'], on: {
      look: g => (g.f.hid === 'barrel' ? 'Turnips on top. Saw underneath.' : 'Turnips. When Pap’s flush we have them with bacon. When he ain’t, we have them with turnips.'),
      take: g => (g.f.hid === 'barrel' ? (free(g.f) ? findSaw('barrel')(g) : 'It’s hid. Let it stay hid.') : 'I’ve et enough turnip to last me to the grave.'), open: g => (g.f.hid === 'barrel' && free(g.f) ? findSaw('barrel')(g) : 'It ain’t got a lid.'), use: g => (g.f.hid === 'barrel' && free(g.f) ? findSaw('barrel')(g) : 'It’d make a good rest for something. An elbow, say.'),
      push: 'It’s chock full. It won’t budge.', 'use:saw': hideSaw('barrel'), 'use:saw_greased': hideSaw('barrel'), 'use:gun': standGuard } },
    { id: 'corner', name: 'back corner', rect: [276, 48, 314, 76], at: [262, 126, 'r'], if: f => free(f), on: { look: g => (g.f.axeCorner ? 'If that axe don’t raise a holler in this town, nothing will.' : 'Just a corner. The kind of place a murderer might sling something as he left.'),
      'use:axe': 'It don’t tell no story yet. It’s only a clean axe.', 'use:axe_blood': g => placeAxe(g, 'axe_blood'), 'use:axe_done': g => placeAxe(g, 'axe_done') } },
    { id: 'meal', name: 'sack of corn meal', rect: [52, 90, 78, 117], if: f => home(f) && !f.mealTaken, at: [84, 122, 'l'], def: f => (free(f) ? 'take' : 'look'), on: { look: 'Fifty pounds of corn meal.', take: take('meal', 'mealTaken', 'Fifty pounds. I toted it in, so I can tote it out.'), 'use:saw_greased': async g => {
      if (!free(g.f)) return 'Pap would skin me.';
      await g.act(['reachlow']); g.sfx('saw', .6); g.f.mealTaken = true; g.gain('meal_ripped');
      return 'I ripped a hole in the bottom of it with the saw, right where it used to stand. It’s sifting out already.';
    } } },
    { id: 'jug', name: 'whisky jug', rect: [189, 97, 207, 122], if: f => home(f) && !f.jugTaken && !f.jugHeld, at: [184, 126, 'r'], def: f => (free(f) ? 'take' : 'look'), on: { look: 'Four gallons. Pap says it’s enough for two drunks and one delirium tremens.', take: take('jug', 'jugTaken', 'He left some! He must be sicker than I thought.'), use: 'I seen what it done to Pap.' } },
    { id: 'bed', name: 'Pap’s blankets', rect: [2, 121, 76, 140], at: [80, 124, 'l'], if: f => !night(f), on: { look: g => (g.f.hid === 'bed' ? 'You’d never guess what’s under there.' : 'Pap’s bed. There’s things living in it that was here before us.'), take: g => (g.f.hid === 'bed' && free(g.f) ? findSaw('bed')(g) : 'No sir. They might take hold back.'), push: g => (g.f.hid === 'bed' && free(g.f) ? findSaw('bed')(g) : 'I’d sooner not stir it up.'), open: g => (g.f.hid === 'bed' && free(g.f) ? findSaw('bed')(g) : 'I’d sooner not stir it up.'), use: 'I ain’t sleepy, and I ain’t that brave.', 'use:saw': hideSaw('bed'), 'use:saw_greased': hideSaw('bed') } },
    { id: 'blood', name: 'blood', rect: [152, 113, 206, 128], if: f => f.blood && !f.pigFloor, at: [146, 121, 'r'], on: { look: 'It’s soaking into the dirt fine.', 'use:sack_rocks': drag, 'use:axe': 'It’s had plenty.' } },
    { id: 'pig', name: 'pig', rect: [150, 104, 192, 124], if: f => f.pigFloor, at: [146, 121, 'r'], def: 'look', on: {
      look: g => (g.f.blood ? 'He’s done his part. Only he can’t be found laying here, or the joke’s spoiled.' : 'He ain’t bled a drop. That won’t fool nobody.'),
      take: async g => { if (!g.f.blood) return 'Not till he’s bled some.'; await g.act(['reachlow']); g.f.pigFloor = false; g.gain('pig'); g.f.pigSpent = true; return 'I’ll hold him to my breast with my jacket, so he can’t drip.'; },
      'use:axe': (g, h, i) => bleed(g, i), 'use:axe_blood': 'Once was enough for both of us.', 'use:sack_rocks': drag } },
    { id: 'pap', name: 'Pap', rect: [22, 66, 58, 106], top: true, if: f => night(f), at: [92, 124, 'l'], on: { look: 'He’s dozing, with his back against the door and the knife under him. He said he’d rest a minute and then kill me.', talk: 'I ain’t starting that up again.', use: 'I ain’t going a step closer.', take: 'The key’s in his pocket, and his pocket’s under Pap.', push: 'I’d as soon push a wildcat.', 'use:gun': 'I couldn’t. But if he comes for me again I got to have it ready, and steady.', 'use:saw_greased': 'No!' } },
  ],
  under(c, t) {   // coals breathing in the hearth
    for (let i = 0; i < 9; i++) { const k = Math.sin(t * (2 + i * .37) + i * 2.1); if (k > .1) { c.fillStyle = k > .75 ? '#ffd27a' : k > .4 ? '#ff8a32' : '#c23c16'; c.fillRect(78 + ((i * 7) % 20), 90 + (i * 5) % 4, 2, 1); } }
    c.fillStyle = `rgba(255,120,40,${.05 + .03 * Math.sin(t * 7) + .02 * Math.sin(t * 17)})`; c.fillRect(68, 68, 40, 30);
  },
  over(c, t, g) { if (night(g.f)) return; c.fillStyle = 'rgba(255,236,180,.5)'; for (let i = 0; i < 12; i++) { const x = 136 + ((i * 23 + t * (2 + i % 3)) % 66), y = 48 + ((i * 31 + t * 3 * (1 + i % 2)) % 62); if (Math.abs(x - 136 - (y - 46) * .8) < 15) c.fillRect(x | 0, y | 0, 1, 1); } },
  light: f => (night(f) ? { color: 'rgba(9,10,34,.84)', pools: [[223, 66, 118], [88, 92, 62, .8], [235, 100, 70, .5]] } : null),
  restore: g => { if (night(g.f)) { g.place('pap', 30, 105, 'r'); g.pose('pap', 'slump'); } },
  first: async g => {
    g.f.phase = 'locked'; g.tint = 1;
    await g.caption('Pap has took Huck off to an old log hut, three mile up the river, on the Illinois shore.\nHe keeps the key.');
    await g.fade(0);
    await g.huck('He’s locked me in and been gone three days. It’s dreadful lonesome.', 'I’ve made up my mind. I’m going to fix up some way to leave here.');
  },

};

async function placeAxe(g, id) { await g.act(['reachlow']); g.drop(id); g.f.axeCorner = true; if (id === 'axe_done') g.f.hair = true; g.sfx('chop', .7); await g.huck(id === 'axe_done' ? 'Slung in the corner with my own hair on it. If that ain’t murder, I don’t know what is.' : 'Slung in the corner. There’s blood on it, but it could be anybody’s.'); }
