import { flames, smoke } from '../engine/fx.js';
import { scare, meetJim } from '../story/island-events.js';
const night = f => f.phase === 'i_night';
const stranger = async g => {
  if (!g.f.twigs) { await g.walk('huck', 112, 124, 'r'); g.sfx('snap'); await g.pause(500); await g.walk('huck', 24, 128, 'r'); return 'SNAP! I trod on a stick, and it made me feel like a person had cut one of my breaths in two, and I only got half. And the short half, too. He stirred, but he never woke.'; }
  return 'I ain’t walking up to a man till I’ve seen his face. If he’d only look round!';
};
const clear = async g => { if (!night(g.f)) return 'They’re only twigs.'; await g.act(['reachlow', 'crouch', 'reachlow'], 380); g.f.twigs = true; return 'I picked them out of the way, one at a time, and never made a sound.'; };
export default {
  id: 'woods', name: 'The deep woods', walk: [[4, 118], [60, 112], [140, 106], [300, 108], [316, 112], [316, 134], [4, 134]],
  blocks: [{ poly: [[52, 110], [104, 110], [104, 125], [52, 125]] }, { poly: [[160, 106], [280, 106], [280, 123], [160, 123]] }],
  ambience: s => (night(s.f) ? 'night' : 'day'),
  sprites: [{ img: 'ash', z: 2 }, { img: 'twigs', z: 3, if: f => !f.twigs }, { img: 'cone', z: 3, if: f => !f.coneTaken }, { img: 'sleeper', z: 121, if: f => night(f) && !f.met }, { img: 'bush', z: 129 }],
  hotspots: [
    { id: 'trees', name: 'deep woods', rect: [0, 14, 320, 92], at: [150, 128, 'b'], on: { look: g => (night(g.f) ? 'If I see a stump, I take it for a man.' : 'There’s freckled places on the ground where the light sifts down through the leaves. And a couple of squirrels jabbering at me, very friendly.') } },
    { id: 'berries', name: 'strawberries', rect: [220, 96, 258, 112], if: f => !night(f), at: [290, 116, 'l'], on: { look: 'Strawberries, ripe and prime. Somebody’s been at them.', take: 'I et a hatful. They don’t stay by you, though.', use: 'I et a hatful. They don’t stay by you, though.' } },
    { id: 'ash', name: f => (night(f) ? 'camp fire' : 'ashes'), rect: [162, 100, 201, 122], at: f => (night(f) ? [146, 127, 'r'] : [150, 126, 'r']), top: true, on: {
      look: g => (night(g.f) ? 'It’s burned down low. His head’s nearly in it.' : scare(g)), use: g => (night(g.f) ? stranger(g) : scare(g)), take: g => (night(g.f) ? stranger(g) : scare(g)), push: g => (night(g.f) ? stranger(g) : scare(g)),
      'use:cone': async g => {
        if (!g.f.twigs) return 'I can’t pitch it that far from here, and I can’t get no closer with them twigs in the way.';
        if (!g.f.inBush) return 'If he looks round, he’ll look right at me. I want to be behind something first.';
        return meetJim(g); }, 'use:limb': 'I ain’t here to cook.' } },
    { id: 'man', name: 'man in a blanket', rect: [200, 98, 278, 122], if: f => night(f) && !f.met, at: [150, 127, 'r'], on: { look: 'There’s a man on the ground, with a blanket around his head. It most gives me the fantods.', use: stranger, take: stranger, talk: stranger, push: stranger, 'use:cone': 'If I hit him, he’d know somebody throwed it. A noise in the fire’s only a noise in the fire.' } },
    { id: 'twigs', name: 'dry twigs', rect: [108, 114, 148, 130], if: f => !f.twigs, at: [104, 129, 'r'], def: f => (night(f) ? 'take' : 'look'), on: { look: g => (night(g.f) ? 'Dry twigs, all over the way in. They’d go off like a gun.' : 'Dry twigs.'), take: clear, push: clear, use: clear } },
    { id: 'cone', name: 'pine cone', rect: [32, 116, 50, 132], if: f => !f.coneTaken, at: [28, 130, 'r'], def: 'take', on: { look: 'A fat pine cone, all over pitch. They pop like anything in a fire.', take: async g => { await g.act(['reachlow']); g.f.coneTaken = true; g.gain('cone'); return 'You never know when you’ll want to pitch something.'; } } },
    { id: 'bush', name: 'clump of bushes', rect: [54, 100, 104, 131], at: [80, 126, 'r'], def: f => (night(f) ? 'use' : 'look'), on: { look: 'A clump of bushes. A body could set behind there and not be seen.', open: 'Nobody in there but me, if I was in there.', use: async g => { if (!night(g.f)) return 'There’s nobody to hide from.'; if (!g.f.twigs) return 'I can’t get round behind it for them dry twigs.'; g.f.inBush = true; return 'I’m set. He couldn’t see me here if he looked right at me.'; } } },
    { id: 'toshore', name: 'path to the shore', rect: [0, 84, 18, 140], exit: true, top: true, at: [8, 126, 'l'], on: { look: 'It goes back to my camp.', use: g => (night(g.f) ? 'No. I’m a-going to find out who it is that’s here on the island with me. I’ll find it out or bust.' : g.goto('shore', 308, 113, 'l')) } },
  ],
  over(c, t, g) { if (night(g.f)) flames(c, t, 182, 115, .6); else smoke(c, t, 182, 112); },
  light: f => (night(f) ? { color: 'rgba(5,9,24,.86)', pools: [[184, 108, 86, 1.1], [60, 118, 46, .35]] } : null),
};
