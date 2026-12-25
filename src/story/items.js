const rip = async g => { if (g.f.trail) return 'It’s mended, and it’s going to stay mended.'; if (g.f.phase !== 'escape') return 'Pap would skin me.'; if (g.s.scene === 'cabin') await g.huck('I’ll carry it outside first, then I’ll nick it.'); if (g.s.scene === 'cabin') return; g.sfx('saw', .6); g.swap('meal', 'meal_ripped'); return 'I ripped a hole in the bottom of it with the saw. It’s sifting out already.'; };
const grease = async g => { g.drop('rind'); g.swap('saw', 'saw_greased'); g.sfx('rustle', .5); return 'I greased her up. She’ll go sweet as anything now.'; };
const hairOn = async g => { g.drop('hair'); g.swap('axe_blood', 'axe_done'); return 'I stuck the hair on the back side of the axe. That’s real artistic.'; };

export const items = {
  saw: { name: 'rusty saw', look: 'An old rusty wood-saw without any handle. She’d squeal like a pig.' },
  saw_greased: { name: 'greased saw', look: 'My saw, greased and ready.' },
  rind: { name: 'bacon rind', look: 'Mostly grease.', with: 'That don’t need greasing.' },
  gun: { name: 'gun', look: 'Pap’s gun. I slipped the ramrod down it. She’s loaded.', with: 'I ain’t going to shoot that.' },
  bacon: { name: 'side of bacon', look: 'It’ll keep me a good while.' },
  meal: { name: 'sack of corn meal', look: 'Fifty pounds of corn meal, in a good tight sack.' },
  meal_ripped: { name: 'leaking meal sack', look: 'It’s sifting out a little at a time. I better take it where I want a track.', with: 'I don’t want to leave a track there.' },
  jug: { name: 'whisky jug', look: 'What’s left of four gallons. It ain’t much.' },
  whetstone: { name: 'whetstone', look: 'Pap’s whetstone. Anybody would know it.' },
  skillet: { name: 'skillet', look: 'A skillet. You can taste every supper it ever cooked.' },
  axe: { name: 'axe', look: 'Pap’s axe. There ain’t another.', with: 'I ain’t got a quarrel with that.' },
  axe_blood: { name: 'bloody axe', look: 'It’s blooded good. But it could be anybody’s blood. It wants something of mine on it.' },
  axe_done: { name: 'murderous axe', look: 'Blood on it, and my own hair stuck to the back side. I give myself the fantods.' },
  sack: { name: 'old sack', look: 'It’s empty. It wants something heavy in it.' },
  sack_rocks: { name: 'sack of rocks', look: 'About as heavy as one boy. If I was to drag this, it’d leave a track.', with: 'It wants dragging from the blood in the cabin, down to the river.' },
  pig: { name: 'pig', look: g => (g.f.pigSpent ? 'He’s done his part. The river’s the place for him now.' : 'He’s got to go in the cabin, on the floor.'), with: 'That ain’t the place for a pig.' },
  hair: { name: 'some of my hair', look: 'I pulled it out myself. It smarted.' },
};
export const combine = { 'rind+saw': grease, 'bacon+saw': grease, 'meal+saw_greased': rip, 'axe_blood+hair': hairOn, 'axe+hair': 'It’d blow right off. There’s got to be something on the axe to stick it.' , 'axe+pig': 'I want him laid on the cabin floor first.', 'gun+pig': 'He’s as shot as he needs to be.' };

export const generic = {
  look: ['It ain’t much to look at.', 'I seen it.', 'Nothing to it but what you see.'],
  take: ['I don’t need it. I travel light.', 'I’ll leave that be.', 'It wouldn’t be no use to me.'],
  use: ['I couldn’t think of nothing to do with it.', 'It don’t do nothing.', 'That ain’t any use.'],
  open: ['It don’t open.', 'There ain’t no opening it.'], close: ['It don’t close.', 'It’s as shut as it gets.'],
  push: ['It’s all right where it is.', 'I give it a shove. It give me one back.'], talk: ['It ain’t the talking kind.', 'I’ve been lonesome, but I ain’t that lonesome.'],
  give: ['It’s got no use for that.', 'There’s nobody there to give it to.'], use_item: ['That don’t go together no way I can see.', 'I tried it in my head first. It didn’t work there, neither.', 'Tom Sawyer might see how to do that. I don’t.'],
  combine: ['Them two don’t belong together.', 'That wouldn’t make nothing but a mess.'],
  item: { take: 'I’ve got it already.', open: 'It don’t open.', close: 'It don’t close.', push: 'I’d only have to pick it up again.', talk: 'It don’t answer.' },
};

export const self = { on: {
  look: 'That’s me. Huck Finn. I been worse dressed, but only at the widow’s, where I was dressed better.', talk: 'I talk to myself plenty. I’m the only one here with any sense.',
  take: pull, push: pull, use: pull, open: 'I’ll keep my mouth shut. It’s safer.', close: 'I ain’t sleepy.', give: 'I got it already.',
  'use:jug': 'I seen what it done to Pap.', 'use:axe': 'It only wants to LOOK like that.', 'use:axe_blood': 'It only wants to LOOK like that.', 'use:gun': 'No, sir!', 'use:saw_greased': 'That’s carrying it too far.', 'use:bacon': 'I’ll save it.', 'use:sack': 'I ain’t hiding in it.', 'use:hair': 'It won’t go back in.' } };
async function pull(g) {
  if (g.f.phase !== 'escape' || !g.f.blood) return 'I’m all here. I don’t need nothing off of me just now.';
  if (g.has('hair') || g.f.hair || g.has('axe_done')) return 'One handful’s plenty. I want some left.'; if (g.f.axeCorner) return 'I’ve left the axe already. It’ll have to do.';
  g.sfx('rustle'); g.gain('hair'); return 'OW! I pulled out some of my hair. It’s a thing only a murdered person would leave behind.';
}
