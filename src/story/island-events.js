// Jackson's Island: what happens between the puzzles. Jim's lines keep his sense and his
// humour and leave out Twain's heavy phonetic spelling.
import { knock } from './loftus-events.js';

export const FERRY = { on: false, x: 0, raft: 0 };       // moving pieces of the picture; never saved
const slide = async (g, key, from, to, sec) => { const t0 = g.t; for (;;) { const k = Math.min(1, (g.t - t0) * g.speed / sec); FERRY[key] = from + (to - from) * k; if (k === 1) return; await g.pause(30); } };

export const islandStart = f => ({ v: 1, scene: 'shore', inv: [], f: { phase: 'i_wake', load: f?.load || { meal: 1, bacon: 1, jug: 1, gun: 1, skillet: 1 }, touches1: f ? [f.hair, f.whetLake, f.load?.skillet].filter(Boolean).length : 3 }, huck: { x: 112, y: 122, dir: 'f' } });

export async function arrive(g) {
  g.tint = 1; await g.caption('Jackson’s Island');
  await g.fade(0, 900); g.pose('huck', 'crouch');
  await g.huck('The sun was up so high when I waked, that I judged it was after eight o’clock.', 'I’m rested, and dead, and nobody can make me wash. I’d be perfectly satisfied, if I only had a bite to eat.');
  g.sfx('boom', .6); await g.pause(900); g.pose('huck', null); g.f.woke = true;
  await g.huck('What’s that? Sounds like a cannon, away up the river.', 'And there’s a loaf of bread, floating by!');
}

export async function eatLoaf(g) {
  if (g.has('loaf')) g.swap('loaf', 'loaf_open'); g.sfx('take');
  await g.huck('I took out the plug, and shook out the little dab of quicksilver, and set my teeth in.', 'I reckon the widow or the parson prayed that this bread would find me, and here it’s gone and done it. So there’s something in that thing. But it don’t work for me.');
  g.drop('loaf_open'); g.f.phase = 'i_ferry'; g.sfx('boom', .8); await g.pause(700);
  await g.huck('BOOM! It’s the ferry-boat. She’s full of people, and she’s coming down this way, hunting for my remainders.', 'She’ll come in close, where the bread did. I got to be out of sight. And so has everything else.');
}

export async function hideFromFerry(g) {
  const f = g.f;
  if (f.phase === 'i_wake') return 'It’s a good log to hide behind. But there’s nobody to hide from, and I’m hungry.';
  if (f.phase !== 'i_ferry') return 'I’ve done my hiding there.';
  if (!f.covered) return 'I could lay down behind it. But they’d see that canoe the first thing, sticking out of the willows.';
  const h = g.actors.huck; await g.walk('huck', 262, 116, 'l'); Object.assign(h, { x: 262, y: 127, dir: 'l' }); g.pose('huck', 'crouch', 115); h.noShadow = true; await g.pause(400);
  FERRY.x = -230; FERRY.on = true; const pass = slide(g, 'x', -230, -10, 9);
  await g.huck('Here she comes. Most everybody’s on her.', 'There’s Pap, and Judge Thatcher, and Jo Harper, and Tom Sawyer, and his old Aunt Polly, and plenty more.');
  await pass; await g.say('captain', 'Look sharp, now! The current sets in the closest here. Maybe he’s washed ashore and got tangled amongst the brush. I hope so, anyway.');
  await g.huck('I didn’t hope so.'); await g.say('captain', 'Stand away!'); g.sfx('boom'); g.sfx('shot', .6); g.burst(204, 72, ['#ffffff', '#e6e4dc', '#c9c4b8'], 90, 90, { g: -.15, life: 1.6, s: 3 }); await g.pause(1300);
  await g.huck('It made me deef with the noise, and pretty near blind with the smoke. If they’d had some bullets in, I reckon they’d have got the corpse they was after.');
  await slide(g, 'x', -10, 260, 7); FERRY.on = false;
  await g.fade(1, 900); h.noShadow = false; Object.assign(h, { x: 150, y: 129, dir: 'f', z: undefined, pose: null }); f.phase = 'i_explore'; f.camped = true; f.covered = false;
  await g.caption('I knowed I was all right now. Nobody else would come a-hunting after me.\nAnd so for three days and nights. No difference, just the same thing.'); await g.fade(0);
  await g.huck('I’m boss of this island. It all belongs to me, so to say. But by-and-by it gets sort of lonesome.', 'I reckon I’ll go exploring down through the deep woods, mainly to put in the time.');
}

export async function scare(g) {
  const f = g.f; if (f.phase !== 'i_explore') return 'Ashes.';
  await g.walk('huck', 150, 126, 'r'); g.pose('huck', 'reachlow'); await g.pause(500);
  await g.huck('It’s the ashes of a camp fire. And it’s still smoking!'); g.pose('huck', null); g.sfx('snap');
  await g.huck('My heart jumped up amongst my lungs. There’s somebody else on my island!'); await g.walk('huck', 16, 126, 'l', { speed: 130 });
  await g.fade(1); f.phase = 'i_night'; Object.assign(g.actors.huck, { x: 22, y: 128, dir: 'r' }); g.mood();
  await g.caption('I didn’t sleep much. Every time I waked up, I thought somebody had me by the neck.\nBy-and-by I says to myself, I can’t live this way. I’ll find out who it is, or bust.'); await g.fade(0, 900);
  await g.huck('There’s his fire, away through the trees. And there’s a man, laying on the ground.', 'Cautious and slow, now. I want to see his face before he sees mine.');
}

export async function meetJim(g) {
  const f = g.f, h = g.actors.huck; g.drop('cone'); await g.walk('huck', 112, 129, 'r'); g.pose('huck', 'reach'); await g.pause(300); g.pose('huck', null);
  await g.pause(700); g.sfx('snap'); g.burst(182, 112, ['#ffcf6b', '#ff9a3a', '#fff2c4'], 40, 90); await g.pause(500);
  await g.huck('He’s gapping and stretching. He’s hove off the blanket, and…'); f.met = true; g.place('jim', 226, 124, 'l'); await g.pause(500);
  await g.huck('It’s Miss Watson’s Jim! I bet I was glad to see him.'); await g.walk('huck', 150, 128, 'r'); await g.say('huck', 'Hello, Jim!');
  g.pose('jim', 'hail'); await g.say('jim', 'Don’t hurt me! Don’t! I never did no harm to a ghost!', 'I always liked dead people, and done all I could for them. You go and get in the river again, where you belong!');
  for (;;) {
    const c = await g.choose(['“Boo.”', '“I ain’t dead. I only look it, on purpose.”', '“Feel of my hand, Jim. Did you ever know a ghost to be this dirty?”']);
    if (c === 0) { await g.say('huck', 'Boo.'); await g.say('jim', 'That’s just what I was afraid you’d say!'); await g.huck('That was a mean thing to do, and I was sorry right off.'); }
    if (c === 1) { await g.say('huck', 'I ain’t dead. I only look it, on purpose.'); await g.say('jim', 'That’s what they all think, poor things. It’s hard on them, finding out.'); }
    if (c === 2) { await g.say('huck', 'Feel of my hand, Jim. Did you ever know a ghost to be this dirty?'); break; }
  }
  g.pose('jim', null); await g.walk('jim', 176, 128, 'l'); g.pose('jim', 'reach'); await g.pause(700); await g.say('jim', 'That’s river mud. And bacon grease. Huck! You’re alive all over!'); g.pose('jim', null);
  await g.say('jim', 'I been here since the night you was killed, and nothing to eat but strawberries and such truck. I reckon I could eat a horse.');
  await g.fade(1); await g.caption('I fetched meal and bacon and coffee from the canoe, and catched a good big catfish.\nJim laid it in with all his might, for he was most about starved.');
  Object.assign(h, { x: 142, y: 129, dir: 'r' }); Object.assign(g.actors.jim, { x: 176, y: 129, dir: 'l' }); f.phase = 'i_explore'; g.mood(); await g.fade(0);
  await g.say('jim', 'But looky here, Huck. Who was it that was killed in that shanty, if it warn’t you?');
  await g.huck('Then I told him the whole thing, and he said it was smart.'); await g.say('jim', f.touches1 === 3 ? 'With your own hair on the axe! Tom Sawyer couldn’t get up no better plan than that.' : 'Tom Sawyer might have fancied it up some. But Tom Sawyer would have got caught.');
  await g.say('huck', 'How do you come to be here, Jim?'); await g.say('jim', '…Maybe I better not tell.');
  for (;;) {
    const c = await g.choose(['“You never went and run off?!”', '“Was you looking for me?”', '“I wouldn’t tell on you, Jim. Blamed if I would.”']);
    if (c === 0) { await g.say('huck', 'You never went and run off?!'); await g.say('jim', 'There. I knowed by your face I’d better not.'); }
    if (c === 1) { await g.say('huck', 'Was you looking for me?'); await g.say('jim', 'I was powerful sorry you was killed, Huck. But no. I had business of my own.'); }
    if (c === 2) { await g.say('huck', 'I wouldn’t tell on you, Jim. Blamed if I would.'); break; }
  }
  await g.say('jim', 'Well, I believe you, Huck. I… I run off.'); await g.say('huck', 'Jim!'); await g.say('jim', 'You said you wouldn’t tell. You know you said it.');
  await g.say('huck', 'I said I wouldn’t, and I’ll stick to it.'); await g.huck('People would call me a low-down Abolitionist, and despise me for keeping mum. But that don’t make no difference. I ain’t a-going to tell.');
  await g.say('jim', 'I crept to the door one night, and I heard Miss Watson tell the widow she was going to sell me down to Orleans. She could get eight hundred dollars for me.', 'Such a big stack of money, she said, she couldn’t resist it. The widow tried to talk her out of it. I never waited to hear the rest.', 'If I went afoot, the dogs would track me. If I stole a skiff, they’d miss it. So I swum out and caught hold of a raft. A raft don’t make no track.');
  await g.huck('He’d thought it all out, careful, with everything there was to be afraid of. I don’t know as I’d have thought of the half of it.');
  await g.say('jim', 'I’m rich now, come to look at it. I own myself, and I’m worth eight hundred dollars. I wish I had the money. I wouldn’t want no more.');
  f.phase = 'i_signs'; await g.goto('shore', 198, 130, 'l'); await g.say('jim', 'There’s weather coming, Huck. It’s all around us, for them that’ll look. You try. See if you can find me three signs of it.');
}

export async function storm(g) {
  const f = g.f; await g.say('jim', 'Birds, and leaves, and smoke. It’s going to rain, Huck, and it ain’t going to be polite about it.');
  for (;;) {
    const c = await g.choose(['“We’ll sleep under the canoe.”', '“What about that big cavern, up on the ridge?”', '“It looks clear enough to me.”']);
    if (c === 0) { await g.say('huck', 'We’ll sleep under the canoe.'); await g.say('jim', 'Then what’ll we do when the river wants to sleep there, too?'); }
    if (c === 2) { await g.say('huck', 'It looks clear enough to me.'); await g.say('jim', 'It always does, to them that’s about to get wet.'); }
    if (c === 1) { await g.say('huck', 'What about that big cavern, up on the ridge?'); await g.say('jim', 'Now you’re talking. We’ll have all the traps in there, dry. And if anybody comes, they’d never find us without dogs.'); break; }
  }
  await g.fade(1); f.phase = 'i_storm'; f.stickTaken = false; f.limbTaken = true; g.drop('limb'); await g.caption('We lugged all the traps up there.\nPretty soon it darkened up, and begun to thunder and lighten. So the birds was right about it.');
  await g.goto('cavern', 178, 122, 'r'); g.sfx('thunder'); await g.huck('Jim, this is nice. I wouldn’t want to be nowhere else but here.');
  await g.say('jim', 'Well, you wouldn’t have been here, if it hadn’t been for Jim. You’d have been down there in the woods without any dinner, and getting most drownded, too.');
}

const fortune = async g => {
  await g.say('huck', 'Was you ever rich before, Jim?'); await g.say('jim', 'I had fourteen dollars once. I put ten of it in stock.');
  const a = await g.choose(['“What kind of stock?”', '“That sounds risky.”']); await g.say('huck', a ? 'That sounds risky.' : 'What kind of stock?');
  await g.say('jim', 'Live stock. A cow. She up and died on my hands. So I lost about nine dollars, and sold the hide and tallow for a dollar and ten cents.', 'Then a man set up a bank. Put in a dollar, he says, and get four more at the end of the year. I put in five, and the bank busted.');
  await g.say('huck', 'What did you do with the ten cents?'); await g.say('jim', 'Give it to Balum, because a dream told me to.', 'Balum heard the preacher say, whoever gives to the poor lends to the Lord, and gets it back a hundred times. So he give it to the poor, and laid low to see what would come of it.');
  await g.say('huck', 'Well, what did come of it?'); await g.say('jim', 'Nothing ever come of it. If I could get the ten cents back, I’d call it square, and be glad of the chance.');
  g.f.fortune = true; await g.huck('It’s all right, anyway. He’s going to be rich again some time or other. He’s got hairy arms, and that’s a sign.');
};
async function talkJim(g) {
  const f = g.f;
  switch (f.phase) {
    case 'i_signs': { const n = Object.keys(f.signs || {}).length; return n === 3 ? storm(g) : g.say('jim', n ? `That’s ${n === 1 ? 'one' : 'two'}. Keep looking. High, low, and in between.` : 'Look at the birds. Look at what the wind’s doing. Look at anything that ought to go up, and don’t.'); }
    case 'i_storm': if (!f.fortune) return fortune(g); return g.say('jim', 'You get some sleep, Huck. It’ll rain without you watching it.');
    case 'i_house': if (!f.rags) return deadMan(g); return g.say('jim', f.quiltTaken ? 'It’s broad day, Huck. I don’t like it. Anybody could see me, a good ways off.' : 'Take what’s useful, and let’s get gone. I don’t like the company.');
    case 'i_truck': return g.say('jim', 'That coat hangs wrong, Huck. There’s something in the lining that ain’t coat.');
    case 'i_bite': return g.say('jim', f.mate === 1 ? 'Get him, Huck! Get a stick! Don’t you use your hands!' : [!f.gave?.jug && 'the jug', !f.gave?.meat && (g.has('meat_done') ? 'that meat' : 'a piece of that snake, roasted'), !f.gave?.rattles && 'them rattles for my wrist'].filter(Boolean).join(', and ').replace(/^./, c => c.toUpperCase()) + '. Quick, Huck.');
    case 'i_dress': return g.say('jim', f.bonnetOn || f.dressOn ? 'You ain’t finished. Half a girl won’t fool nobody.' : f.dressTold ? 'It’s too long on you. Shorten it up some, and I’ll hitch it behind.' : 'You got that calico dress, ain’t you? And the sun-bonnet? Well, then. Go as somebody else.');
    case 'i_run': return f.awake ? g.say('jim', f.fireOut ? 'She’s all loaded. Come on!' : 'That fire, Huck! They could see it a mile!') : wakeJim(g);
  }
}
const give = id => async g => {
  const f = g.f; if (f.phase !== 'i_bite') return g.say('jim', 'What would I want with that?'); if (f.mate === 1) return 'The other snake first! He’s right there by him!';
  await g.act(['reachlow']); g.drop(id); (f.gave ||= {})[id === 'meat_done' ? 'meat' : id] = 1; if (id === 'jug') f.jugUsed = true;
  await g.say('jim', { jug: 'That’s it. Leave it by me. Leave it close.', meat_done: 'It ain’t catfish. But it’ll help.', rattles: 'Tie them on tight. There. That’ll help, too.' }[id]);
  if (f.gave.jug && f.gave.meat && f.gave.rattles) return helped(g);
};
export const jimSpot = {
  id: 'jim', name: 'Jim', top: true, if: (f, g) => !!g?.actors.jim, def: 'talk',
  rect: (f, g) => { const a = g.actors.jim, low = /sit|lying/.test(a.pose || ''); return low ? [a.x - (a.pose === 'lying' ? 32 : 10), a.y - (a.pose === 'lying' ? 16 : 42), a.x + 22, a.y] : [a.x - 9, a.y - 60, a.x + 9, a.y]; },
  at: (f, g) => { const a = g?.actors.jim || { x: 176, y: 122 }, s = a.x > 120 ? -1 : 1; return [a.x + 30 * s, Math.max(a.y, 122), s < 0 ? 'r' : 'l']; },
  on: {
    look: g => ({ i_storm: 'Jim’s laying off and enjoying it. I never see a man enjoy a thing so thorough.', i_bite: 'His foot’s swelled up pretty big, and so’s his leg. He ain’t complaining. That’s how I know it’s bad.', i_run: 'He’s sound asleep. He’s been free about a month, and it’s the first good sleep he ever had.' }[g.f.phase] || 'That’s Jim. He knows most everything. I don’t know why nobody at the widow’s ever noticed it.'),
    talk: talkJim, use: g => (g.f.phase === 'i_run' ? wakeJim(g) : talkJim(g)), push: g => (g.f.phase === 'i_run' && !g.f.awake ? wakeJim(g) : 'He’s all right where he is.'), take: 'He don’t belong to me. Nor to nobody else.',
    'use:quilt': async g => { if (g.f.phase !== 'i_house') return g.say('jim', 'I’m warm enough.'); if (!g.f.rags) return 'Not yet.'; await g.act(['reachlow']); g.f.jimHid = true; g.pose('jim', 'sit'); return g.say('jim', 'Cover me up good. I’ll lay down in the canoe, and be a pile of old bedclothes.'); },
    'use:dollars': g => g.say('jim', 'You keep it for both of us. I’ve give up banking.'), 'use:leg': g => g.say('jim', 'It’s two inches short. And I got the regular number.'), 'use:bow': g => g.say('jim', 'That’s half of a fiddle. The quiet half.'), 'use:snake': g => g.say('jim', 'You get that away from me! It’s the worst bad luck there is!'),
    'use:jug': give('jug'), 'use:meat_done': give('meat_done'), 'use:rattles': give('rattles'), 'use:meat': g => g.say('jim', 'Roast it first, Huck.'),
    'use:dress': g => tryOn(g, 'dress'), 'use:dress_short': g => tryOn(g, 'dress_short'), 'use:bonnet': g => g.say('jim', 'It ain’t my color.'), 'use:coat': g => g.say('jim', 'Somebody’s sewed something in that lining. You want a knife to it.'),
  },
};

export async function sleepOut(g) {
  const f = g.f; if (f.phase !== 'i_storm') return 'I ain’t sleepy.';
  await g.huck('I laid there and listened to the thunder go rumbling and grumbling down the sky, like rolling empty barrels down stairs. Where it’s long stairs, and they bounce a good deal.');
  await g.fade(1, 900); f.phase = 'i_house'; await g.caption('The river went on raising and raising for ten or twelve days.\nOne night we catched a little section of a lumber raft. And another night, just before daylight,\nhere comes a frame-house down. A two-story, and tilted over considerable.');
  await g.goto('float', 104, 126, 'r'); await g.huck('We paddled out and clumb in at an upstairs window. The light’s just begun to come.', 'There’s lots of things around. And there’s something in the far corner, that looks like a man.');
}
export async function deadMan(g) {
  const f = g.f; if (f.rags) return;
  await g.say('huck', 'Jim, look yonder. He don’t budge.'); await g.say('jim', 'That man ain’t asleep. You hold still, Huck. I’ll go and see.');
  await g.walk('jim', 246, 130, 'r'); g.pose('jim', 'reachlow'); await g.pause(1300); g.pose('jim', null); await g.pause(900);
  await g.say('jim', 'It’s a dead man. He’s been shot in the back. I reckon he’s been dead two or three days.', 'You stay there, Huck. Don’t look at his face. It’s too ghastly.');
  g.pose('jim', 'reachlow'); g.sfx('rustle'); f.rags = true; await g.pause(700); g.pose('jim', null); await g.walk('jim', 74, 124, 'r');
  await g.huck('I didn’t look at him at all. Jim was mighty quiet, coming back. He looked at me, and then he looked away.', 'Well, the people left in a hurry. They won’t mind if we help ourselves.');
}
export async function leaveHouse(g) {
  const f = g.f; if (!f.rags) return 'I want to know who that is, first. Or I want Jim to.';
  const need = [['dressTaken', 'them clothes on the wall'], ['bonnetTaken', 'that bonnet'], ['coatTaken', 'that overcoat'], ['lanternTaken', 'the lantern'], ['knifeTaken', 'the Barlow knife'], ['quiltTaken', 'the bedquilt']].filter(([k]) => !f[k]);
  if (need.length) return `I ain’t leaving ${need[0][1]} behind.`;
  if (!f.jimHid) { await g.say('jim', 'Hold on, Huck. It’s broad day.'); return 'If Jim sets up in the canoe, people could see him a good ways off, and there’s plenty would sell him. He’s got to be covered up.'; }
  g.drop('quilt'); await g.fade(1); f.phase = 'i_truck'; for (const i of ['leg', 'bow', 'lantern']) g.drop(i);
  await g.caption('I crept up the dead water under the bank, and hadn’t no accidents, and didn’t see nobody.\nWe got home all safe.'); await g.goto('cavern', 140, 122, 'r');
  await g.say('huck', 'I wisht I knowed who shot that man, and what they done it for.'); await g.say('jim', 'I don’t want to talk about it, Huck. It’d fetch bad luck.'); await g.huck('He said it kind of short, for Jim. So I went to rummaging the clothes we’d got.');
}
export async function foundMoney(g) {
  const f = g.f; if (f.phase !== 'i_truck') return 'There ain’t no hurry about it.';
  g.sfx('rustle'); g.drop('coat'); g.gain('dollars'); await g.huck('Eight dollars in silver, sewed up in the lining!');
  await g.say('huck', 'You said it was the worst bad luck in the world, when I fetched in that old snake-skin. Well, here’s your bad luck! I wish we could have some like this every day.');
  await g.say('jim', 'Never you mind, honey. Don’t you get too peart. It’s a-coming. Mind I tell you, it’s a-coming.');
  await g.fade(1); f.phase = 'i_snake'; f.snake = 1; g.remove('jim'); await g.caption('That was a Tuesday. It did come, too.\nFriday, after dinner, I went to the cavern to get some tobacco.'); Object.assign(g.actors.huck, { x: 250, y: 118, dir: 'l' }); await g.fade(0); g.sfx('rattle'); await g.huck('There’s a rattlesnake in here!');
}
export async function deadSnake(g, prank) {
  const f = g.f; if (f.phase !== 'i_snake') return 'No more of that.';
  await g.act(['reachlow']); g.drop('snake'); f.prank = prank; await g.huck(prank ? 'I curled him up on the foot of Jim’s blanket, ever so natural. There’ll be some fun when Jim finds him there!' : 'I pitched him out by the door. That’s the end of him.');
  await g.fade(1, 900); f.phase = 'i_bite'; f.mate = 1; g.mood(); g.scene.cast(g); g.pose('jim', null); Object.assign(g.actors.huck, { x: 150, y: 124, dir: 'l' });
  await g.caption(prank ? 'Well, by night I forgot all about the snake.' : 'I never thought about where I’d pitched him,\nnor what might come looking.'); await g.fade(0); g.pose('jim', 'sit'); g.sfx('rattle'); await g.say('jim', 'YOW! Something’s got me! Huck, a light!');
  await g.huck('It’s the snake’s mate! It bit him, right on the heel!');
  if (!g.has('limb')) { f.stickTaken = true; g.gain('limb'); }
}
export async function helped(g) {
  const f = g.f; await g.huck('Jim sucked and sucked at the jug. Now and then he got out of his head, and pitched around and yelled.', 'I’d druther been bit with a snake than Pap’s whisky.');
  await g.fade(1); await g.caption('Jim was laid up for four days and nights.\nThen the swelling was all gone, and he was around again.'); f.phase = 'i_dress'; f.mate = 0; g.mood(); g.scene.cast(g); Object.assign(g.actors.huck, { x: 134, y: 124, dir: 'r' }); await g.fade(0);
  await g.huck(f.prank ? 'It was all my fault. And he don’t know it.' : 'I warn’t so careful as I might have been, with that first snake. And he don’t know it.');
  const c = await g.choose(['Tell him.', 'Never let on.']);
  if (c === 0) { f.owned = true; await g.say('huck', f.prank ? 'Jim… I put a dead one on your blanket. For fun. That’s what fetched the other.' : 'Jim… I killed one that day, and left it laying by the door. That’s what fetched the other.'); await g.pause(700); await g.say('jim', f.prank ? 'I know it, Huck. Snakes don’t curl themselves up that natural.' : 'I reckoned it was something like that.', 'But you told me. I’ll put that alongside of the other, and we’ll see which weighs more.'); await g.huck('I didn’t hardly know where to look.'); }
  else { await g.huck('I slid out quiet, and throwed the snakes clear away amongst the bushes. I warn’t going to let Jim find out, not if I could help it.'); await g.say('jim', 'Funny thing about snakes, Huck. They don’t come from nowhere.'); await g.huck('He never said no more about it. I’d have felt better if he had.'); }
  await g.say('huck', 'It’s getting slow and dull. I reckon I’ll slip over the river, and find out what’s going on.'); await g.say('jim', 'You go in the dark, then, and look sharp. And couldn’t you put on some of them old things, and dress up like a girl?'); await g.huck('That was a good notion, too.');
}
export async function tryOn(g, id) {
  const f = g.f; if (f.phase !== 'i_dress') return 'I ain’t got no call to. Not yet.';
  if (id === 'dress') { f.dressTold = true; await g.huck('It’s made for somebody a foot longer than me. I tripped on it, twice, standing still.'); return g.say('jim', 'Shorten it up some. You got a knife.'); }
  if (id === 'dress_short') { g.drop('dress_short'); f.dressOn = true; await g.huck('I turned up my trouser-legs to my knees, and got into it.'); await g.say('jim', 'Hold still. I’ll hitch it behind with the hooks. There. It’s a fair fit.'); }
  if (id === 'bonnet') { g.drop('bonnet'); f.bonnetOn = true; await g.huck('I tied it under my chin. It’s like looking out of a barrel.'); }
  if (!f.dressOn || !f.bonnetOn) return;
  f.girl = true; await g.walk('huck', 110, 124, 'l'); await g.walk('huck', 140, 124, 'r'); await g.say('jim', 'Nobody would know you, even in the daytime. Hardly.', 'Only, you don’t walk like a girl. And you must quit pulling up your gown to get at your britches-pocket.');
  g.drop('knife'); g.drop('dollars'); await g.fade(1); f.phase = 'town'; await g.caption('I took notice, and done better.\nI started up the Illinois shore in the canoe, just after dark.\nThere was a light burning in a little shanty that hadn’t been lived in for a long time.');
  await g.goto('loftus', 42, 106, 'f'); await knock(g);
}
export async function toCavern(g) {
  const f = g.f; if (!f.decoy) return 'If I go straight to the cavern, they’ll come straight after me. I want them looking somewhere else first. My old camp’s right here.';
  f.phase = 'i_run'; await g.fade(1); await g.caption('Then I jumped in the canoe, and dug out for our place,\na mile and a half below, as hard as I could go.'); await g.goto('cavern', 230, 120, 'l');
}
export async function wakeJim(g) {
  const f = g.f; if (f.awake) return;
  for (;;) {
    const c = await g.choose(['“Jim? You awake?”', '“Git up, Jim! They’re after you!”', '“Git up and hump yourself, Jim! They’re after us!”']);
    if (c === 0) { await g.say('huck', 'Jim? You awake?'); await g.say('jim', 'No.'); }
    if (c === 1) { await g.say('huck', 'Git up, Jim! They’re after y—'); await g.huck('It stuck in my throat. Nobody’s after me. I’m dead. I could set right here and be as safe as pie.', 'But that ain’t how it come out, when I said it over.'); }
    if (c === 2) break;
  }
  await g.say('huck', 'Git up and hump yourself, Jim! There ain’t a minute to lose. They’re after US!'); g.pose('jim', 'sit'); await g.pause(400); g.pose('jim', null); f.awake = true; await g.walk('jim', 150, 120, 'r', { speed: 110 });
  await g.huck('Jim never asked no questions. He never said a word. But the way he worked for the next half an hour showed about how he was scared.', 'Everything we had in the world is on our raft.');
}
export async function shoveOff(g) {
  const f = g.f; if (f.phase !== 'i_run') return 'I like it better in here.'; if (!f.awake) return 'I ain’t going nowhere without Jim.'; if (!f.fireOut) return 'That camp fire’s still burning. They’d see it from the river.';
  await g.fade(1); f.phase = 'i_last'; f.girl = false; f.covered = false; f.wood = true; f.decoy = true; FERRY.raft = -240; g.s.scene = 'shore'; g.actors = { huck: g.actors.huck }; g.actors.huck.hidden = true; g.mood();
  await g.caption('Then we got out the raft, and slipped along down in the shade,\npast the foot of the island, dead still.'); await g.fade(0, 1200); g.sfx('oar', .5);
  const s = slide(g, 'raft', -230, 230, 15); await g.pause(2500); await g.say('captain', '…There’s his fire! Go easy, now…'); await g.pause(1500); await g.say('captain', '…Ain’t nobody here. It’s burning all by itself…'); await s;
  await g.caption('Never saying a word.'); await g.fade(1, 1200); f.phase = 'end2'; g.actors.huck.hidden = false; g.clearSave(); g.epoch++; g.running = false;
  g.onEnd?.({ act: 2, f }); await new Promise(() => {});
}
