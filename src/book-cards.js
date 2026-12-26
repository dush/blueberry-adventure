// The cards of a book talk. `card` draws one; `back` returns to wherever the talk was opened.
import { TALKS, Talk, best, covers, record, tally, word } from './story/book-talk.js';

export function bookCards(card) {
  const show = (html, buttons) => { card(html, buttons, true); const h = document.querySelector('#card h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); document.querySelector('#card').scrollTop = 0; };   // so a held Enter never answers
  const cap = s => s[0].toUpperCase() + s.slice(1);

  function open(id, back) {
    const t = TALKS[id];
    show(`<h2>Talk it over with Huck</h2><p>${t.name}, ${covers(t)}. If you ain’t read that far yet, go and read it first. I’ll wait.</p><p>${cap(word(t.questions.length))} questions. Only your first try counts, but you can try again till you get it.</p>`,
      [['b-start', 'I’ve read it. Ask me', () => ask(new Talk(id), back)], ['b-back', 'Not yet', back]]);
  }
  function ask(k, back) {
    if (!k.q) return last(k, back);
    const wrong = k.tried.length ? `<p class="no">That ain’t how I told it. Look in chapter ${k.q.ch}, and try again.</p>` : '';
    show(`<h2>Question ${tally(k.n + 1, k.id)}</h2><p>${k.q.ask}</p>${wrong}`,
      [...k.answers.map((a, i) => ['b-a' + i, a, () => (k.answer(a) ? yes(k, back) : ask(k, back)), k.tried.includes(a)]), ['b-back', 'Stop for now', back]]);
  }
  function yes(k, back) {
    show(`<h2>That’s right.</h2><p>${k.q.yes}</p><p class="quote">“${k.q.quote}”<br>Chapter ${k.q.ch}</p>`, [['b-next', 'Go on', () => { k.next(); ask(k, back); }]]);
  }
  function last(k, back) {
    const top = record(k.id, k.score);
    show(`<h2>${cap(tally(k.score, k.id))} right first time</h2><p>${top > k.score ? `Your best is ${word(top)}. ` : ''}One more. There ain’t no right answer to it, so talk it over with somebody.</p><p class="quote">${k.t.last}</p>`,
      [['b-back', 'Done', back], ['b-again', 'Ask me again', () => ask(new Talk(k.id), back)]]);
  }
  function list(back) {
    const b = best(), here = () => list(back);
    show('<h2>Talk about the book</h2><p>Each talk is about the chapters it names, and gives them away.</p>',
      [...Object.entries(TALKS).map(([id, t]) => ['b-' + id, `${t.name}, ${covers(t)}${id in b ? ` (best: ${tally(b[id], id)})` : ''}`, () => open(id, here)]), ['b-back', 'Title screen', back]]);
  }
  return { open, list };
}
