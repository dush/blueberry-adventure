import { jimSpot, deadMan, leaveHouse } from '../story/island-events.js';
const grab = (id, flag, line) => async g => { if (!g.f.rags) return 'Not till we know about him in the corner.'; await g.act(['backreach']); g.f[flag] = true; g.gain(id); return line; };
const hello = async g => { if (g.f.rags) return g.say('jim', 'Leave him be, Huck.'); await g.say('huck', 'Hello, you!'); return 'He didn’t budge.'; };
export default {
  id: 'float', name: 'The floating house', walk: [[24, 110], [84, 112], [88, 118], [244, 124], [262, 130], [262, 137], [24, 137]], blocks: [],
  ambience: () => 'river',
  cast(g) { g.place('jim', 74, 124, 'r'); if (g.f.jimHid) g.pose('jim', 'sit'); },
  sprites: [
    { img: 'table', z: 110 }, { img: 'body', z: 2, if: f => !f.rags }, { img: 'rags', z: 3, if: f => f.rags },
    ...[['dress', 'dressTaken'], ['bonnet', 'bonnetTaken'], ['coat', 'coatTaken'], ['quilt', 'quiltTaken']].map(([img, k]) => ({ img, z: 4, if: f => !f[k] })),
    { img: 'lantern', z: 111, if: f => !f.lanternTaken }, { img: 'knife', z: 111, if: f => !f.knifeTaken }, { img: 'leg', z: 5, if: f => !f.legTaken }, { img: 'bow', z: 5, if: f => !f.bowTaken },
  ],
  hotspots: [
    { id: 'walls', name: 'charcoal scrawls', rect: [100, 8, 316, 44], at: [140, 125, 'b'], on: { look: 'All over the walls is the ignorantest kind of words and pictures, made with charcoal. I’ll copy down some of the words for Tom Sawyer.' } },
    { id: 'floor', name: 'greasy cards and bottles', rect: [96, 112, 240, 137], at: [150, 126, 'f'], on: { look: 'Heaps of old greasy cards, and old whisky bottles, and a couple of masks made out of black cloth. These warn’t Sunday-school people.', take: 'They’re too greasy to shuffle, and the bottles is empty. Pap’s kind of company.' } },
    { id: 'window', name: 'window', rect: [24, 22, 88, 82], at: [56, 113, 'b'], def: f => (f.rags ? 'use' : 'look'), on: { look: 'We clumb in here. The house is drifting right along, and it’s getting to be broad day.', use: leaveHouse, open: leaveHouse } },
    { id: 'bed', name: 'bed', rect: [126, 64, 218, 114], at: [170, 125, 'b'], on: { look: 'Whoever slept in it left in a hurry.' } },
    { id: 'quilt', name: 'ratty old bedquilt', rect: [134, 82, 214, 106], if: f => !f.quiltTaken, at: [170, 125, 'b'], def: 'take', on: { look: 'A ratty old bedquilt. It’s big enough to cover a man.', take: grab('quilt', 'quiltTaken', 'It’s got more holes than quilt. But it’ll cover a good deal.') } },
    { id: 'dress', name: 'calico dress', rect: [150, 44, 180, 84], if: f => !f.dressTaken, at: [160, 125, 'b'], top: true, def: 'take', on: { look: 'An old dirty calico dress.', take: grab('dress', 'dressTaken', 'It might come good.') } },
    { id: 'bonnet', name: 'sun-bonnet', rect: [181, 44, 204, 72], if: f => !f.bonnetTaken, at: [190, 125, 'b'], top: true, def: 'take', on: { look: 'A sun-bonnet. Looking at a face in there would be like looking down a joint of stove-pipe.', take: grab('bonnet', 'bonnetTaken', 'I’ll take that, too.') } },
    { id: 'coat', name: 'old overcoat', rect: [205, 44, 233, 86], if: f => !f.coatTaken, at: [216, 125, 'b'], top: true, def: 'take', on: { look: 'An old blanket overcoat, hanging kind of crooked. One side’s heavier than it ought to be.', take: grab('coat', 'coatTaken', 'It’s heavy, for an old rag of a coat.') } },
    { id: 'table', name: 'table', rect: [84, 72, 130, 112], at: [106, 125, 'b'], on: { look: 'A table, tilted over considerable. So’s everything.' } },
    { id: 'lantern', name: 'tin lantern', rect: [92, 50, 110, 77], if: f => !f.lanternTaken, at: [100, 125, 'b'], top: true, def: 'take', on: { look: 'An old tin lantern, and there’s candle in it yet.', take: grab('lantern', 'lanternTaken', 'That’ll be handy, nights.') } },
    { id: 'knife', name: 'Barlow knife', rect: [109, 70, 130, 82], if: f => !f.knifeTaken, at: [116, 125, 'b'], top: true, def: 'take', on: { look: 'A bran-new Barlow knife! It’s worth two bits in any store.', take: grab('knife', 'knifeTaken', 'I’ve wanted one of these all my life.') } },
    { id: 'trunk', name: 'old hair trunk', rect: [220, 78, 262, 118], at: [226, 126, 'r'], on: { look: 'A hair trunk with the hinges broke. There ain’t nothing left in it that’s any account.', open: 'It’s open. There’s nothing in it but the smell.' } },
    { id: 'leg', name: 'wooden leg', rect: [240, 118, 272, 139], if: f => !f.legTaken, at: [232, 131, 'r'], top: true, def: 'take', on: { look: 'A wooden leg! It’s a good enough leg, barring the straps is broke.', take: grab('leg', 'legTaken', 'It’s too long for me, and not long enough for Jim. And we couldn’t find the other one, though we hunted all around.') } },
    { id: 'bow', name: 'fiddle-bow', rect: [172, 114, 212, 127], if: f => !f.bowTaken, at: [170, 130, 'r'], top: true, def: 'take', on: { look: 'A ratty old fiddle-bow.', take: grab('bow', 'bowTaken', 'Now we only want a fiddle, and somebody that can play it.') } },
    { id: 'corner', name: f => (f.rags ? 'old rags' : 'something in the far corner'), rect: [266, 94, 320, 121], at: [246, 130, 'r'], on: { look: g => (g.f.rags ? 'Jim throwed some old rags over him. He needn’t have done it. I didn’t want to see him.' : 'There’s something laying on the floor in the far corner, that looks like a man.'), talk: hello, use: hello, push: hello, take: hello, open: hello } },
    jimSpot,
  ], deadMan,
};
