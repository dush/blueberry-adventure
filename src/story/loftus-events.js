// Mrs. Judith Loftus finds out nearly everything. Playing the girl well is optional and is counted at the end.
const W = 'loftus_p';
const ask = async (g, lines) => { const c = await g.choose(lines.map(l => `“${l}”`)); await g.say('huck', lines[c]); return c; };

export async function knock(g) {
  const f = g.f; await g.say(W, 'Come in. Take a cheer.', 'What might your name be?');
  f.name = (await ask(g, ['Sarah Williams.', 'Mary Williams.'])) ? 'Mary' : 'Sarah'; await g.say(W, 'Where ’bouts do you live? In this neighborhood?');
  await ask(g, ['No’m. In Hookerville, seven mile below.', 'No’m. My mother’s down sick, and I come to tell my uncle, Abner Moore.']);
  await g.say(W, 'You better stay here all night. Take off your bonnet.'); await g.say('huck', 'No’m. I’ll rest a while, I reckon, and go on.'); await g.walk('huck', 112, 126, 'r');
  await g.huck('She’s a talker. If I just let her clatter along, she’ll tell me all I want to know.'); f.news = 0;
}

const NEWS = [
  async g => { await g.say(W, 'And I don’t know but we’ve made a mistake coming to this town, instead of letting well alone. What with murders!'); await g.say('huck', 'Murders, ’m?'); await g.say(W, 'Why, that Huck Finn! Him that found all the money. Ten thousand dollars, it was.'); await g.huck('It was six. But it’s grown some since I died.'); },
  async g => { await g.say('huck', 'Who done it? We’ve heard considerable about it down in Hookerville.'); await g.say(W, 'Some think old Finn done it himself. He’ll never know how nigh he come to getting lynched!'); await g.say(W, 'But before night they changed around, and judged it was done by a runaway slave named Jim.'); await g.huck('Why, HE…', 'I stopped. I reckoned I better keep still.'); },
  async g => { await g.say(W, 'He run off the very night Huck Finn was killed. So there’s a reward out for him: three hundred dollars.'); await g.huck('He run off because she was going to sell him. And I got killed because I wanted to be. And they’d gone and added the two together.'); await g.say('huck', 'Are they after him yet?'); await g.say(W, 'Well, you’re innocent, ain’t you! Does three hundred dollars lay around every day for people to pick up?'); },
  async g => { await g.say(W, 'I’m pretty near certain I’ve seen smoke over on Jackson’s Island. Like as not he’s hiding there. My husband’s going over to see, him and another man.'); await g.say('huck', 'Is… is he going tonight?'); await g.say(W, 'After midnight. They can slip around through the woods, and hunt up his camp fire all the better for the dark.'); await g.huck('I’ve got so uneasy I can’t set still. I have to do something with my hands. There’s a needle on that table.'); },
];
export async function loftusTalk(g) {
  const f = g.f;
  if (f.news < 4) { await NEWS[f.news](g); f.news++; return; }
  if (!f.threaded) return 'My voice would shake. I better give my hands something to do, first.';
  if (!f.ratDone) return g.say(W, f.leadTaken ? 'Go on, child. Let drive at him!' : 'Them rats! Take that lump of lead, there, and try for the next one. I’ve wrenched my arm.');
  if (f.caught === 2) return g.say(W, 'Trot along to your uncle, now.');
}

export async function thread(g) {
  const f = g.f; if (f.news < 4) return 'I’ll leave that be. I ain’t nervous yet.';
  await g.act(['reach']); const c = await g.choose(['Hold the thread still, and fetch the needle up to it.', 'Hold the needle still, and poke the thread at it.']); f.threaded = true; g.sfx('take');
  if (c) { f.girlish = (f.girlish || 0) + 1; await g.huck('My hands shook, but I got it in. The widow always done it that way round.'); } else await g.huck('My hands shook, and I made a bad job of it.');
  await g.say(W, 'What did you say your name was, honey?'); const n = ['Sarah Williams.', 'Mary Williams.'], a = await ask(g, n), said = a ? 'Mary' : 'Sarah';
  if (said === f.name) await g.say(W, 'So you did.'); else { await g.say(W, `I thought you said it was ${f.name}, when you first come in?`); await g.say('huck', 'Oh, yes’m, I did. Sarah Mary Williams. Some calls me Sarah, some calls me Mary.'); await g.say(W, 'Oh, that’s the way of it?'); f.slip = true; }
  g.sfx('squeak'); await g.say(W, 'Drat them rats! They’re as free as if they owned the place. Take that lump of lead, honey, and throw it at the next one.');
}

export async function throwLead(g) {
  const f = g.f; if (!f.threaded || f.ratDone) return 'There ain’t no rat there now.';
  const c = await g.choose(['Let drive from the wrist and elbow, and hive him.', 'Hitch up on tiptoe, throw stiff-armed, and miss him by six foot.']); await g.walk('huck', 140, 124, 'r'); g.pose('huck', 'throw'); await g.pause(500); g.pose('huck', 'reach'); g.sfx('thud'); g.burst(c ? 250 : 228, c ? 60 : 94, ['#b5ae98', '#68645f'], 10, 40); await g.pause(300); g.pose('huck', null); f.ratDone = true; g.drop('lead');
  if (c) { f.girlish = (f.girlish || 0) + 1; await g.huck('I knocked a chip off the wall. It hurt me to do it. I could have got him easy.'); await g.say(W, 'Well! That was a real nice try.'); } else { g.sfx('squeak'); await g.huck('If he’d stayed where he was, he’d be a tolerable sick rat.'); await g.say(W, 'That was first-rate!'); }
  await g.say(W, 'Set down, and hold this yarn for me. And here, keep the lead in your lap, handy.'); await g.walk('huck', 212, 126, 'r'); await g.huck('She dropped the lump at me, all of a sudden!');
  const k = await g.choose(['Clap my legs together, and catch it.', 'Throw my knees apart, and catch it in my skirt.']); g.sfx('thud', .4); if (k) f.girlish = (f.girlish || 0) + 1;
  await g.pause(700); await g.say(W, 'Come, now. What’s your real name?'); await g.say('huck', 'Wh… what, mum?'); await g.say(W, 'Is it Bill, or Tom, or Bob? Or what is it?');
  const s = f.girlish || 0;
  await g.say(W, ...(s === 3 ? ['You thread like a girl, and you throw like a girl, and you catch like a girl. I never see it done better.', 'But no girl that ever lived walked in here with her britches showing under her gown.'] : [
    ...(c === 0 ? ['When a girl throws at a rat, she fetches her hand up over her head, and misses him about six or seven foot.'] : []), ...(k === 0 ? ['And when a girl tries to catch anything in her lap, she throws her knees apart. She don’t clap them together.'] : []), ...(c && k ? ['It was the needle, child. A woman holds the needle still, and pokes the thread at it.'] : [])]));
  await g.say(W, 'I ain’t going to hurt you, and I ain’t going to tell on you, neither. You just tell me your secret, and trust me.'); await g.huck('She was real pleasant about it. That made it harder.');
  for (;;) {
    const q = await g.choose(['Tell her I’m Huck Finn.', 'Tell her I’m a runaway ’prentice.', 'Tell her I’m the governor’s son.']);
    if (q === 0) await g.huck('No. She’d be good to me. But the first thing she’d ask is where I’d been, and there’s three hundred dollars laying there.');
    if (q === 2) { await g.say('huck', 'I’m the governor’s son, mum.'); await g.say(W, 'In them feet?'); }
    if (q === 1) break;
  }
  await g.say('huck', 'My father and mother’s dead, and the law bound me out to a mean old farmer. He treated me so bad, I couldn’t stand it no longer.'); await g.say(W, 'Bless you, child. So that’s all it is.', 'Say, when a cow’s laying down, which end of her gets up first? Answer up prompt, now!');
  const quiz = async (opts, right, wrong) => { while ((await ask(g, opts)) !== right) await g.say(W, wrong); };
  await quiz(['The for’rard end, mum.', 'The hind end, mum.'], 1, 'Did you ever SEE a cow? Try again.'); await g.say(W, 'Well, then, a horse?'); await quiz(['The for’rard end, mum.', 'The hind end, mum.'], 0, 'That’s a cow. I asked you about a horse.');
  await g.say(W, 'Which side of a tree does the moss grow on?'); await quiz(['The outside.', 'The north side.'], 1, 'Don’t you hocus me!'); await g.say(W, 'If fifteen cows is browsing on a hillside, how many of them eats with their heads pointed the same direction?'); await quiz(['The whole fifteen, mum.', 'About half, mum.'], 0, 'Then seven of them’s got the wind in their faces, and they won’t thank you for it.');
  await g.say(W, 'Well, I reckon you HAVE lived in the country. What’s your real name, now?'); await g.say('huck', 'George Peters, mum.'); await g.say(W, 'Well, try to remember it, George. Don’t tell me it’s Elexander before you go.', 'And if you get into trouble, you send word to Mrs. Judith Loftus, which is me. I’ll do what I can to get you out of it.');
  f.caught = 2; await g.huck('She meant it, too. She’d do anything in the world for me. And her husband’s out borrowing a gun to go after Jim.', 'I got to get out of here!');
}

export async function goodbye(g) {
  const f = g.f; if (f.news < 4) return 'I ain’t found out what I come for.'; if (f.caught !== 2) { return g.say(W, 'Set down, child! I wouldn’t think of letting you go by yourself in the dark.'); }
  await g.say(W, 'What’s your name, quick?'); await g.choose(['“George… Elexander… Peters, mum.”']); await g.say('huck', 'George… Elexander… Peters, mum.'); await g.say(W, 'Good-bye, then, Sarah Mary Williams George Elexander Peters!');
  f.girl = false; f.phase = 'i_decoy'; f.limbTaken = false; f.wood = false; f.covered = false; await g.fade(1); g.gain('lantern');
  await g.caption('I went up the bank about fifty yards, and then I doubled on my tracks.\nWhen I was about the middle of the river, I heard the clock strike. Eleven.'); await g.goto('shore', 90, 122, 'r');
  await g.huck('There ain’t but an hour. They’ll be hunting for a camp fire. Well, I’ll give them one. Up here, where Jim ain’t.');
}
