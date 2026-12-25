import { loftusTalk, thread, throwLead, goodbye } from '../story/loftus-events.js';
export default {
  id: 'loftus', name: 'A shanty in St. Petersburg', walk: [[20, 104], [220, 104], [300, 108], [310, 136], [20, 136]],
  blocks: [{ poly: [[152, 90], [222, 90], [222, 116], [152, 116]] }, { poly: [[232, 112], [292, 112], [292, 132], [232, 132]] }],
  ambience: () => 'night',
  cast(g) { g.place('loftus_p', 262, 128, 'l').z = 131; },
  sprites: [{ img: 'chair', z: 127 }, { img: 'table', z: 116 }, { img: 'needle', z: 117, if: f => !f.threaded }, { img: 'lead', z: 117, if: f => !f.leadTaken }, { img: 'rat', z: 3, if: f => f.threaded && !f.ratDone && Math.sin(performance.now() / 900) > -.4 }],
  hotspots: [
    { id: 'door', name: 'door', rect: [18, 20, 62, 95], at: [40, 105, 'b'], def: f => (f.caught === 2 ? 'use' : 'look'), on: { look: 'It’s the way out, and I wisht I was on the other side of it.', use: goodbye, open: goodbye } },
    { id: 'window', name: 'window', rect: [82, 24, 126, 68], at: [104, 105, 'b'], on: { look: 'I peeped in there before I knocked. I didn’t know her face. She’s a stranger, and that’s lucky, for you couldn’t start a face in this town that I don’t know.' } },
    { id: 'dresser', name: 'dresser', rect: [256, 28, 312, 97], at: [290, 109, 'b'], on: { look: 'Plates. The widow has them, too. They make you eat off of them.', take: 'I got enough to explain already.', open: 'She’s looking right at me.' } },
    { id: 'stool', name: 'stool', rect: [98, 102, 126, 125], at: [108, 127, 'f'], on: { look: '“Take a cheer,” she says. So I done it.', use: 'I set down, and minded how I done it.' } },
    { id: 'rug', name: 'rag rug', rect: [130, 118, 216, 138], at: [140, 130, 'f'], on: { look: 'It’s so clean I’m scared to stand on it.' } },
    { id: 'table', name: 'pine table', rect: [156, 72, 218, 114], at: [180, 119, 'b'], on: { look: 'There’s a candle, and some yarn, and a needle and thread.' } },
    { id: 'candle', name: 'candle', rect: [182, 56, 196, 78], at: [180, 119, 'b'], top: true, on: { look: 'I’m keeping my bonnet between me and it.', take: 'She’s looking right at me.', close: 'She’d wonder at that.' } },
    { id: 'needle', name: 'needle and thread', rect: [196, 70, 208, 82], if: f => !f.threaded, at: [200, 119, 'b'], top: true, def: f => (f.news >= 4 ? 'use' : 'look'), on: { look: 'A needle and thread. Girls is always doing something with them.', use: thread, take: thread } },
    { id: 'lead', name: 'lump of lead', rect: [206, 70, 220, 82], if: f => !f.leadTaken, at: [206, 119, 'b'], top: true, def: f => (f.threaded ? 'take' : 'look'), on: { look: 'A bar of lead, twisted up into a knot. It’s for the rats.', take: async g => { if (!g.f.threaded) return 'I better not touch things till I’m asked.'; await g.act(['reach']); g.f.leadTaken = true; g.gain('lead'); return null; }, use: g => g.scene.hotspots.find(h => h.id === 'lead').on.take(g) } },
    { id: 'hole', name: f => (f.threaded && !f.ratDone ? 'rat' : 'rat hole'), rect: [214, 82, 246, 104], at: [168, 122, 'r'], top: true, on: { look: g => (g.f.threaded && !g.f.ratDone ? 'There’s one now, with his nose stuck out, as free as if he owned the place.' : 'A rat hole. It’s seen a good deal of use.'), take: 'I’ve carried rats in my pocket, but I don’t reckon Sarah Williams has.', use: 'I’d want something to throw.', 'use:lead': throwLead, talk: 'He’s got no news.' } },
    { id: 'woman', name: 'the woman', rect: [238, 78, 286, 130], at: [222, 126, 'r'], top: true, def: 'talk', on: { look: 'She’s about forty year old, with little shiny eyes. She don’t miss much.', talk: loftusTalk, use: loftusTalk, push: 'That ain’t manners.', take: 'She’s twice my heft.', 'use:lead': 'I ain’t got nothing against her!' } },
  ],
  light: () => ({ color: 'rgba(12,8,22,.5)', pools: [[190, 72, 150, .8]] }),
};
