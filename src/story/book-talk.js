// Huck's questions about the book, one set for each finished chapter of the game.
// The right answer comes first; the game shuffles them. `quote` is the book's own wording and is
// checked against docs/book.txt by the tests. `only` marks what can't be learned from the game.
export const TALKS = {
  cabin: {
    name: 'Pap’s cabin', chapters: [6, 7],
    questions: [
      { id: 'man', kind: 'event', only: true, ch: 6, ask: 'The widow found out where I was, and sent a man over to get hold of me. What come of it?',
        answers: ['Pap drove him off with the gun.', 'I hid from him in the woods.', 'Pap told him I was drownded.'],
        yes: 'That’s it. And it warn’t long before I was used to being where I was.', quote: 'pap drove him off with the gun' },
      { id: 'school', kind: 'event', only: true, ch: 6, ask: 'Before he carried me off, Pap thrashed me for going to school. I went just the same. Why?',
        answers: ['To spite Pap.', 'Miss Watson paid me for it.', 'So I could read Pap’s law papers.'],
        yes: 'I never cared much for school till he was against it.', quote: 'I reckoned I’d go now to spite pap' },
      { id: 'murder', kind: 'event', ch: 7, ask: 'Why did I go to all the bother of being murdered, and not just run?',
        answers: ['So Pap and the widow wouldn’t follow me.', 'So Pap would get hung for it.', 'So Tom Sawyer would hear about it.'],
        yes: 'Nobody hunts long for a dead boy.', quote: 'if I could fix up some way to keep pap and the widow from trying to follow me, it would be a certainer thing than trusting to luck' },
      { id: 'free', kind: 'theme', ch: 6, ask: 'No books, no washing, nobody pecking at me. I liked it in the woods, at first. So why warn’t it freedom?',
        answers: ['Pap beat me and locked me in. I’d only swapped one boss for a worse one.', 'I got to missing the widow’s cooking, and a clean bed, and being looked after.', 'There warn’t enough to eat, and I had to do all the hunting and fishing myself.'],
        yes: 'Doing as you please ain’t much, if somebody else has got the key.', quote: 'Once he locked me in and was gone three days. It was dreadful lonesome.' },
      { id: 'vote', kind: 'theme', ch: 6, ask: 'Pap was wild that a Black professor could vote. What is the book showing us about Pap?',
        answers: ['He thinks being white puts him above a better man than he is.', 'He’s angry because the law has took away his own vote.', 'He can’t abide rich men, whatever color they are.'],
        yes: 'The one could talk all kinds of languages. The other fell over the pork.', quote: 'I was just about to go and vote myself if I warn’t too drunk to get there' },
    ],
    last: 'I let everybody think I was dead. The widow, and Tom, and all of them. Was that a fair price for getting loose? What would you have done?',
  },
  island: {
    name: 'Jackson’s Island', chapters: [8, 9, 10, 11],
    questions: [
      { id: 'snakes', kind: 'event', only: true, ch: 10, ask: 'You may have played it different. But in the book, what did I do about the dead snakes, after Jim was bit?',
        answers: ['Throwed them in the bushes, so he wouldn’t find out it was my fault.', 'Told him straight out that it was my fault, and said I was sorry.', 'Skinned the both of them, and kept the skins to trade in town.'],
        yes: 'I ain’t proud of it.', quote: 'I warn’t going to let Jim find out it was all my fault, not if I could help it' },
      { id: 'reward', kind: 'event', only: true, ch: 11, ask: 'Mrs. Loftus told me about the reward money. Who was it out for?',
        answers: ['Jim, and Pap too.', 'Jim, and nobody else.', 'Jim, and a gang of robbers.'],
        yes: 'Three hundred dollars for Jim, and two hundred for Pap. Half the town thought Pap done it.', quote: 'And there’s a reward out for old Finn, too—two hundred dollars.' },
      { id: 'blame', kind: 'event', ch: 11, ask: 'Jim went missing the same night I did. What did the town make of that?',
        answers: ['They judged he’d killed me.', 'They judged he’d been killed along with me.', 'They judged he’d gone to look for me.'],
        yes: 'I fixed it so they’d hunt for robbers. I never meant to hang it on Jim.', quote: 'they found out he hadn’t ben seen sence ten o’clock the night the murder was done' },
      { id: 'promise', kind: 'theme', ch: 8, ask: 'I promised I wouldn’t tell on Jim, and it troubled me some. What was pulling two ways in me?',
        answers: ['What I’d been taught was right, against keeping faith with Jim.', 'Being scared of Pap, against wanting the reward money.', 'Wanting to go home, against wanting to stay on the island.'],
        yes: 'Everybody I knowed would have called it a sin to help him. I give my word anyway.', quote: 'People would call me a low-down Abolitionist and despise me for keeping mum—but that don’t make no difference.' },
      { id: 'us', kind: 'theme', ch: 11, ask: 'Nobody was hunting me. I was dead. So why did I holler that they was after US?',
        answers: ['I’d throwed in with Jim. His trouble was mine now.', 'Mrs. Loftus had told the men who I was.', 'I wanted to scare Jim, so he’d work faster.'],
        yes: 'I never stopped to think about it. It’s just how it come out.', quote: 'There ain’t a minute to lose. They’re after us!' },
    ],
    last: 'I got murdered to get free, and it set the whole town hunting Jim. I never meant it. How much of that is my doing? And what do I owe him for it?',
  },
};
export const covers = t => `book chapter${t.chapters.length > 1 ? 's' : ''} ${t.chapters[0]}${t.chapters.length > 1 ? ' to ' + t.chapters.at(-1) : ''}`;

export const word = n => ['none', 'one', 'two', 'three', 'four', 'five'][n] ?? String(n);      // the pixel font's 5 reads like an S
export const tally = (n, id) => `${word(n)} of ${word(TALKS[id].questions.length)}`;

// One run through a talk, without any screen. Only first tries count.
export class Talk {
  constructor(id, random = Math.random) {
    this.id = id; this.t = TALKS[id]; this.n = 0; this.score = 0; this.random = random; this.deal();
  }
  get q() { return this.t.questions[this.n]; }
  deal() {
    this.tried = []; this.right = false; if (!this.q) return;
    const a = [...this.q.answers]; for (let i = a.length - 1; i > 0; i--) { const j = (this.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } this.answers = a;
  }
  answer(text) {
    if (this.right || this.tried.includes(text)) return this.right;
    if (text !== this.q.answers[0]) { this.tried.push(text); return false; }
    if (!this.tried.length) this.score++;
    return this.right = true;
  }
  next() { if (this.right) { this.n++; this.deal(); } }
}

const KEY = 'huck-book';                              // apart from the save, which chapters clear
export const best = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
export function record(id, score) {
  const b = best(); b[id] = Math.max(b[id] ?? 0, score);
  try { localStorage.setItem(KEY, JSON.stringify(b)); } catch { /* private mode: the talk still works */ }
  return b[id];
}
