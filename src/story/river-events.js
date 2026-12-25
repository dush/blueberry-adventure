import { touches } from './plan.js';
import { islandStart } from './island-events.js';

export async function papAtRiver(g) {
  const f = g.f; g.place('pap', 2, 122, 'r'); await g.walk('pap', 104, 124, 'r'); g.actors.huck.dir = 'l';
  await g.say('pap', 'What’s took you so long? And what are you all wet for?');
  for (;;) {
    const c = await g.choose(['“I fell in the river.”', '“I was having a wash.”', '“I found a canoe.”']);
    if (c === 0) break;
    if (c === 1) { await g.say('huck', 'I was having a wash.'); await g.say('pap', 'A WASH! Did that widow follow you here? Tell me the truth, now.'); }
    if (c === 2) await g.huck('No! That’s ten dollars’ worth of truth. I ain’t made of money.');
  }
  await g.say('huck', 'I fell in the river.'); await g.say('pap', 'Then you might have come up with a fish in your mouth.'); await g.huck('We got five catfish off the lines, and went home.');
  await g.fade(1); await g.caption('We laid off after breakfast to sleep up.\nBy-and-by Pap raised up a minute, to drink another barrel of water.');
  await g.fade(0, 200);
  await g.say('pap', 'Another time a man comes a-prowling round here, you roust me out, you hear? That man warn’t here for no good. I’d a shot him.');
  await g.huck('What he said give me the very idea I wanted.');
  await g.fade(1); f.raft = true; g.actors.pap.x = 122; await g.caption('About twelve o’clock, along comes part of a log raft. Nine logs, fast together.'); await g.fade(0);
  await g.say('pap', 'Nine logs! That’s enough for one time. I’m a-going to shove right over to town and sell.'); await g.huck('Anybody but Pap would have waited and seen the day through. But that warn’t Pap’s style.');
  await g.fade(1); f.raft = false; f.papGone = true; f.phase = 'escape'; f.blanket = false; f.chair = 'b'; f.dust = false; g.sfx('oar');
  await g.caption('So he locked me in, and took the skiff,\nand started off towing the raft about half-past three.');
  g.remove('pap'); await g.goto('cabin', 90, 122, 'f'); await g.huck('He won’t come back tonight. I’ll wait till he’s got a good start…', 'There. Now I’m out with my saw again.');
}

export async function ending(g) {
  const f = g.f, n = touches(f), h = g.actors.huck;
  await g.huck('It’s about dark. I’ll drop down under the willows and wait for the moon to rise.');
  await g.fade(1, 900); f.phase = 'moon'; f.parted = true; g.mood(); Object.assign(h, { x: 278, y: 106, dir: 'l', noShadow: true }); h.pose = 'crouch'; h.z = 2;
  await g.caption('The moon was so bright I could have counted the drift logs that went a-slipping along,\nblack and still, hundreds of yards out from shore.');
  let sx = -40; const t0 = g.t; g.skiffDraw = (c, t) => { sx = Math.min(330, -40 + (t - t0) * 26); const by = Math.sin(t * 2) * .8, o = Math.sin(t * 2.6); g.boatX = sx; c.save(); c.beginPath(); c.rect(0, 0, 320, 82 + by); c.clip(); g.blit('pap', 'side', sx + 21 + o, 106 + by); c.restore(); g.blit('river', 'skiff', sx - 160, -14 + by); c.fillStyle = '#c9a068'; for (let i = 0; i < 16; i++) c.fillRect((sx + 22 - i * 1.2 + o * i * .5) | 0, (74 + i * .75 + by) | 0, 2, 1); };
  await g.fade(0, 1200); g.sfx('oar'); await g.huck('What’s that? Oars, working in rowlocks.'); g.sfx('oar'); await g.huck('There’s one man in it. It’s Pap! And sober, too, by the way he lays his oars.');
  g.sfx('oar'); await g.huck('He went by so close I could have reached out the gun and touched him.'); await g.pause(1500);
  await g.huck('They’ll follow that sackful of rocks to the shore, and then drag the river for me. And they’ll follow that meal track to the lake, to find the robbers that killed me.', 'They won’t ever hunt the river for anything but my dead carcass.', ['It’s plain, but it’ll serve. I do wish I’d put in a fancy touch.', 'And one fancy touch, too. Tom Sawyer would say it was a start.', 'And two fancy touches. Tom Sawyer couldn’t hardly do better.', 'And every last fancy touch. Nobody could spread himself like Tom Sawyer in such a thing as that. But I come close.'][n], 'I can stop anywhere I want to. Jackson’s Island is good enough for me.');
  await g.fade(1, 1400); g.skiffDraw = null; g.boatX = null; f.done = true; g.epoch++; g.running = false; g.store(islandStart(f)); g.onEnd?.({ act: 1, n, f });
  await new Promise(() => {});
}
