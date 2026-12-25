import { islandHint } from './island-plan.js';
// What still has to be done before Huck can leave, in a sensible order.
// The same list drives the Think button and the canoe's "not yet" answer.
const L = f => f.load || {};
export const STEPS = [
  { id: 'supplies', ok: (f, g) => ['meal', 'bacon', 'jug'].every(i => L(f)[i] || g.has(i) || (i === 'meal' && g.has('meal_ripped'))),
    nudge: 'Robbers would clean the cabin out, and I got to live on something.', clear: 'I want the corn meal, the bacon and the jug out of the cabin, to put in the canoe.' },
  { id: 'door', ok: f => f.smashed, nudge: 'It ought to look like somebody broke in.', clear: 'I could take the axe off the chopping block and smash the cabin door from outside.' },
  { id: 'gun', ok: (f, g) => f.pigShot || g.has('gun'), nudge: 'Pap left his gun behind, up on the pegs.', clear: 'I can stand on the chair and take the gun down.' },
  { id: 'shoot', ok: f => f.pigShot, nudge: 'You can’t have a murder without blood. And I’d sooner it warn’t mine.', clear: 'There’s a wild pig in the yard, and I got a loaded gun.' },
  { id: 'bleed', ok: f => f.blood, nudge: 'The murder’s got to have happened indoors.', clear: 'I should carry the pig into the cabin, lay him on the dirt floor, and use the axe on him.' },
  { id: 'drag', ok: f => f.dragged, nudge: 'They’ll want to know where the body went. Something heavy, dragged to the river, would tell them.', clear: 'I could put river rocks in the old sack off the woodpile, and drag it from the blood in the cabin.' },
  { id: 'axe', ok: f => f.axeCorner, nudge: 'That axe has blood on it. It ought to be left where they’ll find it.', clear: 'I should sling the axe in the back corner of the cabin. It would look even better with some of my hair on it.' },
  { id: 'pig', ok: f => f.pigGone, nudge: 'If they find a dead pig, they’ll figure it out.', clear: 'I got to pick the pig up out of the cabin and dump him in the river.' },
  { id: 'trail', ok: f => f.trail, nudge: 'I want them hunting robbers in the wrong direction. The lake’s good and wrong.', clear: 'If I rip the meal sack with the saw and use it on the lake path, it’ll leave a track. If it’s in the canoe, I can pick it up again.' },
  { id: 'log', ok: f => f.logBack, nudge: 'A murdered boy don’t leave a hole in the wall behind him.', clear: 'I got to put the sawed-out log back, round the side of the cabin.' },
  { id: 'sweep', ok: f => f.swept, nudge: 'The ground’s all wore down where I crawled out.', clear: 'I should cover up the wore-down ground by the mended log.' },
  { id: 'load', ok: f => ['meal', 'bacon', 'jug', 'gun'].every(i => L(f)[i]), nudge: 'The canoe ain’t loaded yet.', clear: 'The meal, the bacon, the jug and the gun all got to go in the hidden canoe.' },
];
export const undone = (f, g) => STEPS.filter(s => !s.ok(f, g));
export const touches = f => [f.hair, f.whetLake, f.load?.skillet].filter(Boolean).length;

export function hint(g) {
  const f = g.f, h = (id, ...lines) => ({ id, lines });
  if (/^(i_|town)/.test(f.phase)) return islandHint(g, h);
  if (f.phase === 'locked') {
    if (!f.sawFound) return h('saw', 'I’ve hunted this place over a hundred times. Low down, that is. I never looked high up.', 'There’s something in the rafters. I’d need to stand on something to get it.', 'I can move the chair, and then pick up that thing in the rafters.');
    if (!f.blanket) return h('blanket', 'If I’m to saw, it better be someplace that don’t show.', 'There’s that horse-blanket behind the table. I could open it up and look at the logs.');
    return g.has('saw') ? h('grease', 'This saw’s so rusty it’ll holler.', 'Something fat would quiet it. Pap’s got a side of bacon.', 'I can use the saw with the bacon.') : h('cut', 'The saw’s greased, and the blanket’s up. Now for that bottom log.');
  }
  if (f.phase === 'evidence') return h('evid', 'It’s got to look like I never done nothing. There’s sawdust, there’s the blanket, and there’s the saw.', 'I can move the sawdust, close the blanket, and use the saw with the turnip barrel, or Pap’s bed, or the rafters.');
  if (f.phase === 'night') return g.has('gun') ? h('rest', 'I want something to lay the gun across. Something about as high as my chin.', 'The turnip barrel would do.') : f.chair === 'b' ? h('gun2', 'I can reach the gun now, off the chair.') : h('gun', 'The gun’s up on the pegs, and I’m down here.', 'I got to move the chair again. Quiet.');
  if (f.phase === 'river') return f.canoe === 'drift' ? h('canoe', 'That canoe’s going right by! I better pick it up.') : f.canoe === 'near' ? h('hide', 'I don’t want Pap to see her. That creek’s all hung with willows.', 'I can move the canoe in under the willows.') : h('line', 'I better be hard at work on the trot-line when Pap comes.');
  if (!f.hole) return !(g.has('saw_greased')) ? h('getsaw', 'First I want my saw back.', `I hid it in ${{ barrel: 'the turnip barrel', bed: 'Pap’s blankets', rafter: 'the rafters' }[f.hid]}.`) : !f.blanket ? h('up', 'Now to get that blanket up again.') : h('finish', 'I got that log most sawed through. Now to finish it.');
  if (!f.outOnce) return h('out', 'The hole’s big enough. I can use it to get out.');
  const u = undone(f, g)[0];
  return u ? h(u.id, u.nudge, u.clear) : h('go', touches(f) < 3 ? 'I’m murdered enough to go. Tom Sawyer would add a fancy touch or two first, though.' : 'I’m as murdered as a boy can be. It’s time for the canoe.', touches(f) < 3 ? 'The hidden canoe’s ready whenever I am.' : 'The hidden canoe’s ready.');
}
