const F = f => f.phase === 'escape';
const enterCabin = async g => {
  if (g.f.smashed) return g.goto('cabin', 38, 105, 'f');
  return 'Padlocked. Pap’s got the key, half way to town.';
};
const crawl = async g => {
  if (g.has('pig')) return 'This hog won’t go through there. He’s wider than me, and he ain’t helping any. He’ll have to go in by the door, like the robbers.';
  if (g.has('sack_rocks')) return 'Not with a sack of rocks. It’ll have to go in by the door.';
  g.pose('huck', 'crouch'); await g.pause(250); await g.goto('cabin', 226, 120, 'l'); };

const smash = async (g, h, item) => {
  if (item !== 'axe') return 'I ain’t knocking the evidence off of it.';
  if (g.f.smashed) return 'It’s as smashed as it’s going to get.';
  await g.walk('huck', 40, 106, 'r');
  for (let i = 0; i < 4; i++) { g.pose('huck', 'axe0'); await g.pause(330); g.pose('huck', 'axe1'); g.sfx('chop'); g.burst(58, 82, ['#d9b87c', '#6e4a30', '#b98f58'], 14, 60); await g.pause(230); }
  g.sfx('crash'); g.f.smashed = true; g.pose('huck', null); g.burst(60, 80, ['#d9b87c', '#6e4a30'], 30, 80);
  return 'There! I beat it and hacked it considerable. Anybody would say robbers done it.';
};
const shoot = async g => {
  await g.walk('huck', 176, 116, 'r'); g.pose('huck', 'gun'); await g.pause(700);
  g.sfx('shot'); g.burst(203, 80, ['#fff2c4', '#ff9a3a', '#c9c4b8'], 20, 40, { g: -.2 }); g.f.pigShot = true; await g.pause(200); g.sfx('pig'); await g.pause(700);
  return 'Got him. I’m sorry, hog, but it’s you or me, and it’s got to look like me.';
};
const trail = async g => {
  const h = g.actors.huck; await g.walk('huck', 100, 113, 'r'); h.prop = ['meal_ripped', -8, -36];
  const w = g.walk('huck', 212, 112, 'r', { speed: 60 }); const iv = setInterval(() => g.burst(h.x - 8, h.y - 14, ['#fbf0c8', '#ecd99a'], 3, 10), 90); await w; g.f.trail = true; await g.walk('huck', 224, 92, 'b', { straight: true }); clearInterval(iv);
  h.prop = null; g.drop('meal_ripped'); g.gain('meal'); await g.walk('huck', 214, 112, 'f');
  return g.huck('It sifted out and made a little track, all the way to the lake. They’ll go browsing off after robbers that way for a week.', 'Then I tied up the rip with a string, so it wouldn’t leak no more. I got to eat, dead or not.');
};
const lakeItem = { 'use:meal_ripped': trail, 'use:meal': g => (g.f.trail ? 'One track’s a clue. Two’s a road.' : 'If this was to leak, it’d leave a track to the lake. But it’s a good tight sack. It’d want a hole ripping in it.'),
  'use:whetstone': async g => { await g.act(['reachlow']); g.drop('whetstone'); g.f.whetLake = true; await g.huck('I dropped Pap’s whetstone there, so as to look like it had been done by accident.', 'Now that’s a Tom Sawyer touch.'); },
  'use:pig': 'No, the lake’s where the robbers went. The river’s for things that ain’t to be found.', 'use:sack_rocks': 'The river’s where I want them dragging for me, not here.' };

export default {
  id: 'yard', name: 'Outside the cabin',
  walk: [[40, 102], [80, 102], [118, 109], [172, 104], [212, 104], [219, 88], [231, 88], [234, 104], [320, 109], [320, 136], [78, 136], [40, 120]],
  blocks: [{ poly: [[42, 113], [74, 113], [74, 130], [42, 130]] }],
  ambience: () => 'day',
  sprites: [
    { img: 'door', if: f => !f.smashed }, { img: 'door_smashed', if: f => f.smashed }, { img: 'hole', if: f => f.hole && !f.logBack },
    { img: 'scuff', z: 1, if: f => f.scuff && !f.swept }, { img: 'mealtrail', z: 2, if: f => f.trail }, { img: 'drag', z: 2, if: f => f.dragged },
    { img: 'sack', z: 3, if: f => !f.sackTaken }, { img: 'axe', z: 128, if: f => !f.axeTaken },
    { img: 'pig', z: 100, if: f => !f.pigShot }, { img: 'pigdead', z: 104, if: f => f.pigShot && !f.pigTaken }, { img: 'fg', z: 200 },
  ],
  hotspots: [
    { id: 'sky', name: 'lake', rect: [196, 60, 268, 84], at: [224, 92, 'b'], on: { look: 'A shallow lake, five mile wide and full of rushes. And ducks too, you might say, in the season. There’s a creek leads out of it miles away, but not to the river.', use: 'It’s mostly mud. I’ll wash some other year.', ...lakeItem } },
    { id: 'roof', name: 'roof', rect: [20, 12, 140, 48], on: { look: 'More moss than shingle.' }, at: [90, 112, 'b'] },
    { id: 'wall', name: 'cabin', rect: [20, 48, 168, 98], at: [104, 112, 'b'], on: { look: 'Pap’s hut. It’s hid in the timber so thick you couldn’t find it if you didn’t know where it was.' } },
    { id: 'door', name: f => (f.smashed ? 'smashed door' : 'cabin door'), rect: [40, 50, 77, 101], at: [58, 104, 'b'], def: f => (f.smashed ? 'use' : 'look'), on: {
      look: g => (g.f.smashed ? 'Broke in from outside, plain as day.' : 'Oak, and padlocked. If robbers was to come for me, that’s how they’d have to come in.'), open: enterCabin, use: enterCabin, push: enterCabin,
      'use:axe': smash, 'use:axe_blood': smash, 'use:axe_done': smash, 'use:gun': 'It’s got one load in it, and the door ain’t what I’m after.', 'use:saw_greased': 'Robbers don’t saw. They ain’t got the patience.', 'use:pig': enterCabin, 'use:sack_rocks': enterCabin } },
    { id: 'hole', name: 'hole in the wall', rect: [122, 83, 152, 99], if: f => f.hole && !f.logBack, at: [138, 109, 'b'], def: 'use', on: {
      look: 'My way out. But if anybody was to see it, they’d know I warn’t murdered. I got to shut it up again before I go.', use: crawl, open: crawl,
      close: g => logBack(g), push: g => logBack(g), 'use:pig': 'He won’t go through. He’s wider than me, and he ain’t helping any.', 'use:sack_rocks': 'It’s no good dragging it in here. It wants a wide, plain track.' } },
    { id: 'piece', name: 'sawed-out log', rect: [120, 98, 156, 108], top: true, if: f => f.hole && !f.logBack, at: [138, 112, 'b'], def: 'push', on: { look: 'The piece I sawed out. It ought to fit back in.', push: g => logBack(g), take: g => logBack(g), use: g => logBack(g), close: g => logBack(g) } },
    { id: 'mended', name: 'mended log', rect: [122, 83, 152, 99], if: f => f.logBack, at: [138, 109, 'b'], on: { look: 'If you stood four or five foot away and didn’t know it was sawed, you wouldn’t never notice it.', open: 'I’m done with it.', push: 'Two rocks under it and one against it. It’ll hold.' } },
    { id: 'scuff', name: 'wore-down ground', rect: [116, 101, 168, 115], if: f => f.scuff && !f.swept, at: [128, 116, 'r'], def: 'push', on: {
      look: 'I’ve wore the ground a good deal, crawling out. It’s all smooth, and there’s sawdust on it.', use: g => sweep(g), push: g => sweep(g), take: g => sweep(g), close: g => sweep(g) } },
    { id: 'woodpile', name: 'woodpile', rect: [0, 104, 40, 130], at: [44, 108, 'l'], on: { look: 'Cordwood. Chopping it is my job. Laying on it is Pap’s.', take: 'I’ve toted enough of that to float a steamboat.' } },
    { id: 'sack', name: 'old sack', rect: [13, 100, 40, 112], if: f => !f.sackTaken, at: [44, 107, 'l'], top: true, def: 'take', on: { look: 'An old empty sack. It’s stout enough yet.', take: async g => { await g.act(['reachlow']); g.f.sackTaken = true; g.gain('sack'); return 'It’d hold something about as heavy as me.'; } } },
    { id: 'block', name: 'chopping block', rect: [46, 108, 70, 128], at: [80, 124, 'l'], on: { look: 'I’ve spent more time bent over that than over my prayers.' } },
    { id: 'axe', name: 'axe', rect: [52, 94, 77, 115], top: true, if: f => !f.axeTaken, at: [80, 120, 'l'], def: 'take', on: { look: 'The axe. It’s the only one there is, and everybody knows it’s Pap’s.', take: async g => { await g.act(['reachlow']); g.f.axeTaken = true; g.gain('axe'); return 'This’ll do some damage.'; } } },
    { id: 'pig', name: 'wild pig', rect: [234, 86, 277, 110], if: f => !f.pigShot, at: [212, 114, 'r'], on: { look: 'Hogs soon went wild in these bottoms, after they got away from the prairie farms. He’s about my heft.', take: async g => { g.sfx('pig'); return 'He took one look at me and took himself off a yard. Then he come back. He’s laughing.'; }, talk: ['He’s better company than Pap, but he don’t say much.', 'Oink, I says. He warn’t fooled.'], use: 'He don’t hold still for it.', push: 'You don’t push a hog. You make suggestions.', 'use:gun': shoot, 'use:axe': 'He’d be in Arkansas before I’d swung it. It wants doing from further off.', 'use:rind': 'That’d be like feeding him his uncle.', 'use:meal': 'I ain’t wasting good meal on him.' } },
    { id: 'deadpig', name: 'dead pig', rect: [234, 92, 277, 112], if: f => f.pigShot && !f.pigTaken, at: [228, 116, 'r'], def: 'take', on: { look: 'There’s a good deal of blood in a pig. About as much as in a boy, I should think.', take: async g => { await g.act(['reachlow']); g.f.pigTaken = true; g.gain('pig'); return 'Now I’ll fetch him in to the house.'; }, 'use:axe': 'Not out here! The murder’s got to be indoors.' } },
    { id: 'lakepath', name: 'path to the lake', rect: [213, 85, 235, 106], at: [222, 104, 'b'], on: { look: 'It goes through the grass and the willows to the lake. It’s the wrong way from the river, and that’s what’s so nice about it.', use: 'I got no business at the lake. But robbers might.', ...lakeItem } },
    { id: 'toriver', name: 'path to the river', rect: [292, 98, 320, 140], exit: true, top: true, at: [312, 118, 'r'], on: { look: 'The path to the river.', use: g => g.goto('river', 14, 120, 'r') } },
  ],
  over(c, t) {   // a butterfly, and motes in the sun
    const x = 236 + 30 * Math.sin(t * .31) + 5 * Math.sin(t * 2.3), y = 90 + 8 * Math.sin(t * .7) + 3 * Math.sin(t * 3.1); c.fillStyle = '#f4e27a'; const o = Math.sin(t * 16) > 0; c.fillRect(x | 0, y | 0, 1, 2); if (o) { c.fillRect((x | 0) - 1, (y | 0) - 1, 1, 2); c.fillRect((x | 0) + 1, (y | 0) - 1, 1, 2); }
    c.fillStyle = 'rgba(230,226,216,.16)'; for (let i = 0; i < 7; i++) { const k = (t * .16 + i / 7) % 1; c.beginPath(); c.arc((105 + k * 26 + Math.sin(k * 9 + i) * 2) | 0, (-2 - k * 8 + 6) | 0, 2 + k * 4, 0, 7); c.fill(); }
  },
};

async function logBack(g) {
  const f = g.f;
  if (!f.smashed) return 'Not yet. It’s the only way in, till that door’s open.';
  f.blanket = false; await g.act(['reachlow', 'crouch']); f.logBack = true; g.sfx('thud');
  return 'I let the blanket down and fixed the piece of log back into its place, with two rocks under it and one against it.';
}
async function sweep(g) {
  if (!g.f.logBack) return 'I’ll only wear it down again. I want that hole shut up first.';
  await g.act(['reachlow', 'crouch', 'reachlow']); g.sfx('rustle'); g.f.swept = true; g.f.dust = false; return 'I scattered dust on the place. That covered up the smoothness and the sawdust.';
}
