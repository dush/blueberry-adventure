import { flames, rain, lightning } from '../engine/fx.js';
import { sfx } from '../engine/audio.js';
import { jimSpot, sleepOut, foundMoney, deadSnake, helped, wakeJim, shoveOff } from '../story/island-events.js';
const P = f => f.phase, dark = f => ['i_bite', 'i_run'].includes(P(f)), burning = f => !f.fireOut;
const douse = async g => { if (P(g.f) !== 'i_run') return 'We want that fire.'; if (!g.f.awake) return 'Jim first!'; if (g.f.fireOut) return 'It’s out.'; await g.act(['tug0', 'tug1', 'tug0']); g.sfx('rustle'); g.f.fireOut = true; return 'I kicked dirt over it till there warn’t a spark. We didn’t show a candle after that.'; };
const kill = which => async g => { g.pose('huck', 'axe1'); g.sfx('thud'); g.sfx('rattle', .5); await g.pause(500); g.pose('huck', null); if (which === 1) { g.f.snake = 2; return 'I laid him out. He’s as long as I am. Was.'; } g.f.mate = 2; g.drop('limb'); await g.huck('I laid him out in a second.'); await g.say('jim', 'The jug, Huck! Give me that jug! And then you skin that snake, and roast me a piece of him. It’ll help cure me.', 'And save the rattles! I want them round my wrist.'); };
const out = async g => ({ i_storm: 'It’s raining like all fury out there. I wouldn’t want to be nowhere else but here.', i_truck: 'We only just got home.', i_snake: 'Not with a rattlesnake in the parlor.', i_bite: 'I ain’t leaving Jim!', i_dress: 'I can’t go over to town like this. I’m dead. Everybody knows my face.' }[P(g.f)] || shoveOff(g));

export default {
  id: 'cavern', name: 'The cavern', walk: [[6, 112], [140, 104], [240, 112], [306, 112], [314, 118], [314, 136], [6, 136]], blocks: [],
  ambience: s => (P(s.f) === 'i_storm' ? 'rain' : dark(s.f) ? 'night' : 'cabin'),
  cast(g) {
    const f = g.f, p = P(f); if (p === 'i_snake') return;
    const [x, y, d, pose] = { i_storm: [206, 122, 'r', 'sit'], i_truck: [176, 122, 'l', null], i_bite: [46, 126, 'r', 'sit'], i_dress: [176, 122, 'l', null], i_run: f.awake ? [150, 120, 'r', null] : [62, 126, 'r', 'lying'] }[p] || [176, 122, 'l', null];
    g.place('jim', x, y, d); g.pose('jim', pose);
  },
  sprites: [
    { img: 'traps', z: 2, if: f => !f.awake }, { img: 'jug', z: 3, if: f => !f.jugUsed && !f.jugOut && !f.awake }, { img: 'stick', z: 3, if: f => !f.stickTaken && !f.awake }, { img: 'jimbed', z: 4 }, { img: 'huckbed', z: 4, if: f => !f.awake },
    { img: 'ash', z: 3 }, { img: 'snake', z: 5, if: f => P(f) === 'i_snake' && f.snake === 1 }, { img: 'snake_dead', z: 5, if: f => P(f) === 'i_snake' && f.snake === 2 }, { img: 'snake_bed', z: 6, if: f => f.prank && P(f) === 'i_snake' },
    { img: 'mate', z: 127, if: f => f.mate === 1 }, { img: 'mate_dead', z: 6, if: f => f.mate === 2 },
  ],
  hotspots: [
    { id: 'rock', name: 'rock wall', rect: [0, 10, 140, 88], at: [90, 112, 'b'], on: { look: 'The cavern’s as big as two or three rooms bunched together, and Jim can stand up straight in it.' } },
    { id: 'mouth', name: f => (P(f) === 'i_run' ? 'way down to the raft' : 'mouth of the cavern'), rect: [152, 16, 292, 94], at: [236, 114, 'b'], def: f => (P(f) === 'i_run' ? 'use' : 'look'), on: {
      look: g => (P(g.f) === 'i_storm' ? 'It’s blue-black outside, and lovely. The rain thrashes along so thick that the trees off a little ways look dim and spider-webby.' : dark(g.f) ? 'It’s dark as sin out there.' : 'You can see clear across to Illinois. And nobody down there can see us.'), use: out, open: out,
      'use:snake': g => deadSnake(g, false), 'use:meat': 'Jim wants that inside of him, not outside of the cavern.' } },
    { id: 'fire', name: f => (f.fireOut ? 'dead fire' : 'fire'), rect: [246, 82, 304, 110], at: [252, 116, 'r'], top: true, on: {
      look: g => (g.f.fireOut ? 'There ain’t a spark.' : 'The floor sticks out flat by the door. It’s a good place to build a fire on.'), use: douse, close: douse, push: douse, take: 'I ain’t that quick.',
      'use:meat': async g => { await g.act(['reachlow'], 700); g.swap('meat', 'meat_done'); return 'Roasted rattlesnake. It smells better than it’s got any right to.'; }, 'use:snake': 'I got a better notion than that. Or a worse one.' } },
    { id: 'traps', name: 'our traps', rect: [4, 84, 74, 110], if: f => !f.awake, at: [48, 113, 'b'], on: { look: 'Everything we got in the world. Meal, bacon, coffee, and a wooden leg.', take: 'I’ve got what I need for now.', open: 'It’s all there.' } },
    { id: 'jug', name: 'whisky jug', rect: [76, 88, 94, 112], if: f => !f.jugUsed && !f.jugOut && !f.awake, at: [88, 114, 'b'], top: true, def: f => (P(f) === 'i_bite' ? 'take' : 'look'), on: { look: 'Pap’s jug. It’s for snake-bite, if anybody was to be so unlucky.', take: async g => { if (P(g.f) !== 'i_bite') return 'I’ll leave it. Nobody’s been bit.'; await g.act(['reachlow']); g.f.jugOut = true; g.gain('jug'); return null; } } },
    { id: 'stick', name: 'stout stick', rect: [106, 70, 128, 100], if: f => !f.stickTaken && !f.awake, at: [118, 112, 'b'], def: 'take', on: { look: 'A good stout stick, for the climb up.', take: async g => { await g.act(['reachlow']); g.f.stickTaken = true; g.gain('limb'); return 'It’d do for walking, or for whacking.'; } } },
    { id: 'huckbed', name: 'my blanket', rect: [104, 120, 172, 140], if: f => !f.awake, at: [140, 124, 'f'], def: f => (P(f) === 'i_storm' ? 'use' : 'look'), on: { look: 'A blanket for a carpet. We’re living high.', use: sleepOut, 'use:snake': 'I ain’t sleeping with him.', 'use:quilt': 'It’s warm enough.' } },
    { id: 'jimbed', name: 'Jim’s blanket', rect: [28, 113, 96, 133], at: [104, 122, 'l'], if: f => P(f) !== 'i_bite', on: { look: g => (g.f.prank ? 'He looks ever so natural.' : 'Jim’s blanket. He keeps it a sight neater than mine.'), use: 'That’s Jim’s.', 'use:snake': g => deadSnake(g, true) } },
    { id: 'snake', name: f => (f.snake === 2 ? 'dead rattlesnake' : 'rattlesnake'), rect: [182, 98, 212, 120], top: true, if: f => P(f) === 'i_snake' && (f.snake === 1 || f.snake === 2), at: [168, 118, 'r'], def: f => (f.snake === 2 ? 'take' : 'look'), on: {
      look: g => { if (g.f.snake === 1) g.sfx('rattle'); return g.f.snake === 2 ? 'He’s dead. He looks a good deal more friendly.' : 'A rattlesnake! He’s all curled up, and he’s telling me so.'; }, take: async g => { if (g.f.snake === 1) { g.sfx('rattle'); return 'I ain’t taking a-holt of the end that bites. Nor the other one.'; } await g.act(['reachlow']); g.f.snake = 3; g.gain('snake'); return 'I bet there’d be some fun, if Jim was to find him somewheres. Or I could pitch him out.'; },
      use: 'With my hands? No, sir.', push: 'With my hands? No, sir.', talk: 'He’s doing all the talking.', 'use:limb': g => (g.f.snake === 1 ? kill(1)(g) : 'He’s as dead as he’ll get.'), 'use:knife': g => (g.f.snake === 1 ? 'I’d have to get closer than I care to.' : 'I got a better notion. Or a worse one.') } },
    { id: 'mate', name: f => (f.mate === 2 ? 'dead snake' : 'the snake’s mate'), rect: f => (f.mate === 2 ? [94, 121, 122, 136] : [95, 110, 121, 130]), top: true, if: f => f.mate === 1 || f.mate === 2, at: [142, 126, 'l'], def: 'look', on: {
      look: g => (g.f.mate === 2 ? 'Wherever you leave a dead snake, its mate always comes there and curls around it. I knowed that. I just never thought.' : 'He’s curled up and ready for another spring!'), take: 'I’ve learnt my lesson about that.', use: 'I’ve learnt my lesson about that.', 'use:limb': g => (g.f.mate === 1 ? kill(2)(g) : 'He’s done.'),
      'use:knife': async g => { if (g.f.mate === 1) return 'I’d have to get closer than I care to.'; await g.act(['reachlow', 'crouch', 'reachlow']); g.f.mate = 3; g.gain('meat'); g.gain('rattles'); return 'I chopped off his head and skinned him, and cut off the rattles.'; } } },
    jimSpot,
  ],
  under(c, t, g) {
    const storm = P(g.f) === 'i_storm'; if (!storm && !dark(g.f)) return;
    c.save(); c.beginPath(); c.moveTo(150, 92); for (const [x, y] of [[146, 64], [156, 38], [178, 20], [208, 12], [244, 14], [272, 28], [290, 54], [294, 92]]) c.lineTo(x, y); c.clip();
    if (dark(g.f)) { c.fillStyle = 'rgba(8,14,44,.86)'; c.fillRect(140, 8, 160, 90); for (let i = 0; i < 16; i++) { c.fillStyle = Math.sin(t * 1.3 + i * 2) > -.6 ? '#dfe6f0' : '#7d88a8'; c.fillRect(160 + (i * 47) % 122, 18 + (i * 29) % 28, 1, 1); } c.restore(); return; }
    const l = lightning(t); c.fillStyle = l > .5 ? 'rgba(236,240,255,.62)' : `rgba(14,20,48,${.74 - l * .4})`; c.fillRect(140, 8, 160, 90); rain(c, t, 130); c.restore(); if (l === 1 && !this.lit) sfx('thunder', .7, .8 + Math.random() * .4); this.lit = l === 1;
  },
  over(c, t, g) { if (burning(g.f)) flames(c, t, 274, 103, .8); },
  light: f => (P(f) === 'i_storm' ? { color: 'rgba(10,12,32,.5)', pools: [[270, 98, 120, .9]] } : dark(f) ? { color: 'rgba(8,8,24,.8)', pools: f.fireOut ? [[220, 60, 60, .25]] : [[270, 98, 130, 1], [80, 120, 70, .5]] } : null),
  helped, wakeJim, foundMoney,
};
