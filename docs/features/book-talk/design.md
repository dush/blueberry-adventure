# Book talk

**Status:** implemented · **Updated:** 2026-12-26 · [GDD](../../GDD.md) · [Implementation](implementation.md) · [Testing](testing.md)

After each chapter, Huck asks what you remember of the book: what happened, and what it meant. It feels like comparing notes with him, not like a school test. It serves the pillar "The book leads" by sending the player back to the pages.

## Rules
1. Each end card has a "Talk it over with Huck" button, and the title screen lists every talk with its best result. Each names the book chapters it covers, so a reader who isn't there yet can leave it for later.
2. The talk is optional. The next chapter opens whether or not it's done.
3. Each talk mixes event questions (what happened, who, why) with theme questions (freedom, conscience, slavery, lies, superstition).
4. At least two event questions per talk can't be answered from the game alone: they ask about something the game leaves out or changes.
5. Every question has one answer the text supports. Theme questions ask what a passage shows, and the wrong answers are common misreadings, not jokes.
6. A right answer gets a short reply from Huck and a line from the book. A wrong one gets a friendly reply and the number of the book chapter to look in, never the answer, and then another try with that answer crossed out.
7. The end shows how many were right first time, apart from the three optional touches. The best result is kept in the browser, and the talk can be repeated.
8. The last question has no right answer and no score. It is there to be talked over with somebody.
9. Questions never ask about a later part of the book. Quoted lines follow the language rule in the GDD (D-003).

## Numbers
| Name | Value | Unit | What to watch in playtests |
|---|---|---|---|
| Scored questions per chapter | 5 [ASSUMPTION] | questions | Whether the last ones get rushed |
| Event / theme split | 3 / 2 [ASSUMPTION] | questions | Which kind is missed more |
| Answers per question | 3 [ASSUMPTION] | choices | Right answers by guessing |

## Sample questions
The right answer comes first here; the game shuffles them. All questions are in `src/story/book-talk.js`, worded there as the game asks them.

| Chapter | Kind | Question | Answers | Look in |
|---|---|---|---|---|
| Cabin escape | event, not in the game | The widow sent a man to fetch me from the cabin. What come of it? | Pap drove him off with the gun · I hid from him · Pap sold him a catfish | ch. 6 |
| Jackson's Island | event, not in the game | Who was the reward money out for? | Jim and Pap · Only Jim · Jim and a gang of robbers | ch. 11 |
| Cabin escape | theme | Pap was wild that a Black professor could vote. What does that show about Pap? | He thinks being white is enough to put him above a better man · He knows the law · He only cares about the election | ch. 6 |
| Jackson's Island | event, changed in the game | In the book, what did I do with the dead snakes after Jim was bit? | Threw them in the bushes so he wouldn't find out it was my fault · Owned up to him · Sold the skins | ch. 10 |
| Jackson's Island | theme | I promised Jim I wouldn't tell, though folks would despise me for it. What's pulling at me? | What I was taught is right, against keeping faith with Jim · Fear of Pap, against wanting money · Wanting to go home, against liking the island | ch. 8 |
| Jackson's Island | to talk over | My murder set the town hunting Jim. How much of that is my doing, and what do I owe him? | no scored answer | ch. 11 |

## Interactions
| Feature | How |
|---|---|
| [Cabin escape](../cabin-escape/design.md), [Jackson's Island](../jacksons-island/design.md) | Starts from their end cards |
| [Saves and options](../saves/design.md) | Results are kept apart from the save, which the island's ending clears |
| [Hints](../hints/design.md) | Think stays about puzzles and never answers a book question |

## Edge cases
- Leaving partway keeps nothing; the talk starts again from the first question.
- Someone who plays without reading can still finish the game and will simply score lower here.

## Open questions
- Do players reread the chapter after a wrong answer, or only try the next answer?

## History
- 2026-12-26: designed; confirmed optional; built for the cabin and the island.
