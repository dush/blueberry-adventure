// Hints for Jackson's Island and Mrs. Loftus's shanty.
export const touches2 = f => [f.fortune, f.owned, (f.girlish || 0) === 3].filter(Boolean).length;
export function islandHint(g, h) {
  const f = g.f;
  switch (f.phase) {
    case 'i_wake': if (g.has('loaf')) return h('eat', 'They put quicksilver in a plug in the middle. It wants opening.', 'I can pick “Open”, and then the bread.');
      if (!g.has('limb')) return h('limb', 'That bread’s too far out to reach with my arms.', 'There’s a long stick laying in the grass.');
      return f.miss ? h('point', 'I want to stand where the current sets in the closest.', 'That’s the sandy point. I can use the stick there.') : h('fish', 'I can reach for the bread with the stick.');
    case 'i_ferry': return f.covered ? h('hide', 'Now me. That forked log would hide a boy.') : h('cover', 'If they see a canoe, they’ll know there’s somebody to go with it.', 'I can close the willows over the canoe.');
    case 'i_explore': return g.s.scene === 'shore' ? h('go', 'I ain’t seen the deep woods yet. The path’s on the right.') : h('ash', 'What’s that smoking, there in the clearing?');
    case 'i_night': if (!f.twigs) return h('twigs', 'Them dry twigs is right in my way.', 'I can move the twigs, quiet.');
      if (!f.coneTaken) return h('cone', 'I want him to look round. A noise in the fire might do it. Something that pops.', 'There’s a pine cone on the ground, on the left.');
      return f.inBush ? h('throw', 'Now to pitch that pine cone in his fire.') : h('bush', 'I better be hid before he wakes. Them bushes would do.');
    case 'i_signs': return Object.keys(f.signs || {}).length < 3 ? h('signs', 'Jim says there’s three signs. Up high, down low, and in between.', 'I ought to look at the young birds, the willow leaves, and the smoke from the camp fire.') : h('tell', 'I’ve got all three signs. I better talk to Jim.');
    case 'i_storm': return f.fortune ? h('sleep', 'There’s nothing to do but listen to it rain. I can use my blanket.') : h('talk', 'It’s a good night to set and talk to Jim.', 'Or I can use my blanket, and sleep.');
    case 'i_house': if (!f.rags) return h('man', 'I don’t like the look of that corner. I’ll talk to Jim about it.');
      return ['dress', 'bonnet', 'coat', 'lantern', 'knife', 'quilt'].every(k => f[k + 'Taken']) ? f.jimHid ? h('out', 'We’re ready. Out by the window.') : h('quilt', 'It’s broad day. Jim oughtn’t to be seen.', 'I can use the bedquilt with Jim.') : h('grab', 'There’s good truck here yet: clothes on the wall, and things on the table and the bed.', 'I want the dress, the bonnet, the overcoat, the lantern, the knife and the bedquilt.');
    case 'i_truck': return h('coat', 'That overcoat’s heavier than it ought to be.', 'I can use the Barlow knife with the coat.');
    case 'i_snake': return f.snake === 1 ? g.has('limb') ? h('whack', 'I got a stick, and he’s only got teeth.') : h('stick', 'I ain’t going near him without a good stout stick.') : f.snake === 2 ? h('lift', 'He’s dead. I can pick him up.') : h('snake', 'I could leave him on Jim’s blanket, for fun. Or I could pitch him out the door.');
    case 'i_bite': if (f.mate === 1) return h('mate', 'That other snake’s still there! Where’s my stick?');
      if (!f.gave?.jug) return h('jug', 'Jim wants the jug.', 'I can pick up the whisky jug, and give it to Jim.');
      if (f.mate === 2) return h('skin', 'Jim wants a piece of that snake, and the rattles.', 'I can use the Barlow knife with the dead snake.');
      return g.has('meat') ? h('roast', 'It wants roasting. There’s the fire.') : h('give', 'I better give Jim what he asked for.');
    case 'i_dress': return g.has('dress') ? h('short', 'That dress is too long for me.', 'I can use the knife with the dress.') : h('wear', 'Now to get into it. Dress and bonnet both.', 'I can use the dress on me, and then the bonnet.');
    case 'town': if (f.news < 4) return h('news', 'If I let her talk, she’ll tell me everything.'); if (!f.threaded) return h('needle', 'My hands want something to do. There’s a needle and thread on the table.');
      if (!f.ratDone) return g.has('lead') ? h('rat', 'She wants me to throw it at that rat. I better mind HOW I throw.') : h('lead', 'She wants me to take that lump of lead.'); return h('door', 'I got to get back to Jim. There’s the door.');
    case 'i_decoy': return f.decoy ? h('canoe', 'It’s burning fine. Now for the canoe!') : f.wood ? h('light', 'It wants a light. I got the lantern.') : g.has('limb') ? h('lay', 'I can lay the wood on my old camp.') : h('wood', 'A fire on my old camp would draw them off.', 'I want some dry wood for it. There’s a dead limb laying in the grass.');
    default: return f.awake ? f.fireOut ? h('raft', 'Now for the raft!') : h('douse', 'That fire shows for a mile.', 'I can close the fire, or move dirt on it.') : h('wake', 'I got to wake Jim!');
  }
}
