// The scripted beats of Pap's cabin: his return, the bad night, the morning after.

export async function tidy(g) {
  const f = g.f;
  if (f.phase !== 'evidence') return;
  const left = [f.dust && 'the sawdust', f.blanket && 'the blanket', (g.has('saw') || g.has('saw_greased')) && 'the saw'].filter(Boolean);
  if (left.length) {
    f.nag = (f.nag || 0) + 1;
    await g.say('papout', ['Hold still, you blamed lock!', '’Tain’t the right key. ’Tis so the right key. Who’s a-arguing?'][(f.nag - 1) % 2]);
    return g.huck(`Quick! There’s still ${left.join(' and ')}.`);
  }
  await papComesHome(g);
}

export async function papComesHome(g) {
  const f = g.f, h = g.actors.huck;
  await g.walk('huck', 128, 124, 'l'); await g.say('papout', 'Got you, you dad-fetched lock!'); g.sfx('creak'); await g.pause(500);
  g.place('pap', 36, 104, 'f'); g.sfx('thud'); await g.pause(300);
  await g.huck('Pap warn’t in a good humor. So he was his natural self.');
  await g.walk('pap', 88, 118, 'r');
  await g.say('pap', 'Everything’s a-going wrong. That lawyer says he’ll win my lawsuit, if ever they git it started.', 'And Judge Thatcher knows how to put it off till I’m dead!');
  await g.say('pap', 'They’re fixing to give you to that widow again, too. I’d like to see her git you!');
  for (;;) {
    const c = await g.choose(['“I don’t want to go back there, Pap.”', '“She’d send me to school.”', '“What would you do about it?”']);
    if (c === 0) { await g.say('huck', 'I don’t want to go back there, Pap.'); await g.say('pap', 'Course you don’t! All that washing. It ain’t natural.'); break; }
    if (c === 1) { await g.say('huck', 'She’d send me to school.'); await g.say('pap', 'School! Your mother couldn’t read. None of the family could. I can’t, and here you’re a-swelling yourself up like this!'); break; }
    await g.say('huck', 'What would you do about it?'); await g.say('pap', 'I know a place six or seven mile off to stow you in. They could hunt till they dropped!'); await g.huck('That made me pretty uneasy. I reckoned I wouldn’t stay on hand till he got that chance.'); break;
  }
  if (f.hid === 'barrel') { await g.say('pap', 'Fetch me a turnip.'); await g.say('huck', 'They’re… resting, Pap.'); await g.say('pap', '…Then git the things out of the skiff!'); }
  else if (f.hid === 'bed') { await g.say('pap', 'I got a mind to lay down.'); await g.say('huck', 'Hadn’t I better fetch the whisky first?'); await g.say('pap', 'Now that’s the first sense you ever talked. Git the things out of the skiff!'); }
  else await g.say('pap', 'Don’t stand there. Git the things out of the skiff!');
  await g.fade(1); f.supplies = true; f.phase = 'night'; f.jugHeld = true; f.chair = 'a'; g.mood();
  await g.caption('A sack of corn meal, some ammunition, and a four-gallon jug of whisky.\nThen it was about dark.');
  Object.assign(h, { x: 262, y: 128, dir: 'l' }); Object.assign(g.actors.pap, { x: 178, y: 122, dir: 'r', pose: 'hold' });
  await g.fade(0); await rant(g); await delirium(g);
}

async function rant(g) {
  const pap = async (...l) => { g.pose('pap', 'hold'); await g.say('pap', ...l); };
  const swig = async () => { g.pose('pap', 'drink'); await g.pause(800); g.pose('pap', 'hold'); };
  await swig(); await pap('Call this a govment! Why, just look at it and see what it’s like.', 'Here’s the law a-standing ready to take a man’s son away from him, just as he’s got him raised!');
  const c = await g.choose(['“Yes, Pap.”', '“Is it the same govment as last night?”', 'Say nothing, and look at the jug.']);
  if (c === 0) await g.say('huck', 'Yes, Pap.');
  if (c === 1) { await g.say('huck', 'Is it the same govment as last night?'); await pap('The very same! And it ain’t improved none!'); }
  if (c === 2) { await swig(); }
  await pap('There was a free Black man in town, from Ohio. He had the whitest shirt you ever see, and a gold watch, and a silver-headed cane.', 'They said he was a p’fessor in a college, and could talk all kinds of languages, and knowed everything.', 'And that ain’t the wust. They said he could VOTE, when he was at home! Well, that let me out!');
  await pap('It was ’lection day, and I was just about to go and vote myself, if I warn’t too drunk to git there.', 'I says, I’ll never vote agin, as long as I live!');
  await g.huck('A professor that knowed everything, and Pap, that couldn’t spell his name. And it was the professor he wanted put down.');
  g.pose('pap', null); await g.walk('pap', 158, 118, 'l'); g.sfx('crash'); g.pose('pap', 'wild'); g.burst(152, 100, ['#8f8a7c', '#d8937a'], 16, 50);
  await g.say('pap', 'YOW! My shins!'); await g.huck('He was going on so, he never noticed where his old limber legs was taking him. He went head over heels over the tub of salt pork.');
  await g.walk('pap', 164, 122, 'l'); g.sfx('thud'); await g.pause(200); await g.say('pap', 'OW! OW! OW! OW!');
  await g.huck('So he give the tub a rattling kick. But it warn’t good judgment. That was the boot with his toes leaking out of the front end of it.');
  await g.fade(1); await g.caption('He drank, and drank, and tumbled down on his blankets.\nBefore I knowed what I was about, I was sound asleep, and the candle burning.');
}

async function delirium(g) {
  const f = g.f, h = g.actors.huck, p = g.actors.pap;
  Object.assign(p, { x: 120, y: 128, dir: 'r', pose: 'wild' }); Object.assign(h, { x: 250, y: 128, dir: 'l' }); f.jugHeld = false; f.chair = 'a';
  await g.fade(0, 150);
  await g.say('pap', 'Snakes! They’re a-crawling up my legs! Take him off! He’s biting me on the neck!');
  await g.huck('I couldn’t see no snakes.');
  g.pose('pap', 'wild2'); await g.walk('pap', 90, 126, 'r'); await g.say('pap', 'Tramp… tramp… tramp. That’s the dead. They’re coming after me. But I won’t go.');
  g.pose('pap', 'chase'); await g.say('pap', 'It’s YOU! You’re the Angel of Death! I’ll kill you, and then you can’t come for me no more!');
  const lap = async () => {
    const run = [g.walk('pap', 196, 130, 'r', { speed: 96, straight: true }), g.walk('huck', 70, 126, 'r', { speed: 120, straight: true })]; await Promise.all(run);
    await Promise.all([g.walk('pap', 104, 130, 'l', { speed: 96, straight: true }), g.walk('huck', 222, 126, 'l', { speed: 120, straight: true })]); p.dir = 'r'; h.dir = 'l';
  };
  await lap(); let tries = 0;
  for (;;) {
    const c = await g.choose(['“Pap, it’s only Huck!”', '“Look behind you! Snakes!”', 'Turn short and dodge under his arm.', 'Stand still and be polite about it.']);
    if (c === 0) { await g.say('huck', 'Pap! It’s only Huck!'); await g.say('pap', 'HAW! That’s just what the Angel of Death WOULD say!'); }
    if (c === 1) { await g.say('huck', 'Look behind you! Snakes!'); await g.say('pap', 'I KNOW there’s snakes! I’ll git to them directly!'); }
    if (c === 3) { await g.say('huck', 'Good evening, Pap.'); await g.say('pap', 'It’s got manners! Oh, that’s the worst kind!'); }
    if (c === 2) break;
    await lap(); if (++tries === 2) await g.huck('He’s quicker than me on the straight. I got to get inside of his reach.');
  }
  await g.walk('huck', 128, 128, 'l', { speed: 120, straight: true }); g.sfx('rustle');
  await g.huck('He made a grab and got me by the jacket, between my shoulders! I thought I was gone!');
  for (;;) {
    const c = await g.choose(['Holler.', 'Pull as hard as I can.', 'Slide out of the jacket.']);
    if (c === 0) { await g.say('huck', 'HELP!'); await g.huck('There ain’t a soul for three mile. That’s the trouble with peace and quiet.'); }
    if (c === 1) await g.huck('It’s an awful well-made jacket. It’s the only time I ever was sorry about it.');
    if (c === 2) break;
  }
  g.sfx('rustle'); await g.walk('huck', 250, 128, 'l', { speed: 130, straight: true });
  await g.huck('I slid out of that jacket quick as lightning, and saved myself.');
  g.pose('pap', 'knife'); await g.say('pap', 'I’ll… rest a minute… and then kill you. I’ll git strong. Then we’ll see who’s who.');
  g.pose('pap', null); await g.walk('pap', 30, 105, 'r', { speed: 40 }); g.pose('pap', 'slump'); g.sfx('thud');
  await g.pause(900); await g.huck('He dropped down with his back against the door. Pretty soon he dozed off.', 'I ain’t going to be caught that way twice. I want that gun.');
}

async function watch(g) {
  const f = g.f;
  await g.walk('huck', 312, 130, 'l'); g.pose('huck', 'crouch');
  await g.huck('I laid it across the turnip barrel, pointing towards Pap, and set down behind it to wait for him to stir.', 'And how slow and still the time did drag along.');
  await g.fade(1, 1400); await g.caption('…');
  f.phase = 'morning'; f.gunBarrel = false; f.gunTaken = false; f.chair = 'b'; g.mood(); const p = g.actors.pap || g.place('pap', 0, 0); Object.assign(p, { x: 262, y: 130, dir: 'r', pose: null });
  await g.fade(0); await g.say('pap', 'Git up! What you ’bout?'); g.pose('huck', null); await g.say('pap', 'What you doin’ with this gun?');
  await g.huck('I judged he didn’t know nothing about what he’d been doing.');
  for (;;) {
    const c = await g.choose(['“You tried to kill me.”', '“Somebody tried to get in, so I was laying for him.”', '“I was minding the turnips.”', '“I was cleaning it.”']);
    if (c === 0) { await g.say('huck', 'You tried to kill me.'); await g.say('pap', 'I never! I’d remember a thing like that. Don’t you lie to me, or I will!'); }
    if (c === 2) { await g.say('huck', 'I was minding the turnips.'); await g.say('pap', 'With a GUN? What’d they do?'); }
    if (c === 3) { await g.say('huck', 'I was cleaning it.'); await g.say('pap', 'You never cleaned nothing in your life. Try agin.'); }
    if (c === 1) break;
  }
  await g.say('huck', 'Somebody tried to get in, so I was laying for him.'); await g.say('pap', 'Why didn’t you roust me out?'); await g.say('huck', 'I tried to, but I couldn’t. I couldn’t budge you.');
  await g.say('pap', 'Well, all right. Don’t stand there palavering all day. Out with you, and see if there’s a fish on the lines.');
  f.phase = 'river'; f.canoe = 'drift'; g.remove('pap'); await g.goto('river', 14, 120, 'r');
  await g.huck('There’s limbs and bark floating down. The river’s begun to rise. The June rise is always luck for me.');
  await g.pause(300); g.actors.huck.dir = 'b'; await g.huck('And here comes a canoe! Just a beauty, riding high like a duck, and nobody in it!');
}

export const goOut = {
  watch,
  door: async g => { await g.goto('yard', 58, 105, 'f'); },
  hole: async g => { if (g.has('pig') || g.has('sack_rocks')) return 'Not with this load. I better go by the door.'; await g.walk('huck', 222, 118, 'r'); g.pose('huck', 'crouch'); await g.pause(300); g.f.scuff = true; await g.goto('yard', 138, 110, 'f'); if (!g.f.outOnce) { g.f.outOnce = true; await yardIdea(g); } },
};

async function yardIdea(g) {
  await g.huck('Out! Now if I just run, Pap and the widow will both come hunting me.', 'But Pap give me the very idea I wanted. He said a man come prowling round here for no good.', 'I can fix it now so nobody won’t think of following me.', 'I’m going to get myself murdered.');
}
