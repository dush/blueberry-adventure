# Book talk: testing

**Updated:** 2026-12-26 · [Design](design.md) · [Implementation](implementation.md)

## Acceptance criteria
- [x] Every quote stands word for word in the book chapter it names. *(`tests/book-talk.test.mjs` › every quote stands word for word)*
- [x] Each talk has three event and two theme questions, and at least two marked as not answered by the game. *(`tests/book-talk.test.mjs` › each talk has three event and two theme questions)*
- [x] Only a first try scores, and the talk doesn't move on until the answer is right. *(`tests/book-talk.test.mjs` › only first tries count)*
- [x] The right answer isn't always in the same place. *(`tests/book-talk.test.mjs` › answers are dealt in a different order)*
- [x] A wrong answer names the chapter to look in. *(`tests/playthrough.mjs`, careless island run)*
- [x] Each end card opens its talk and gets the end card back afterwards. *(`tests/playthrough.mjs`, thorough cabin run and both island runs)*
- [x] The best result survives a reload. *(`tests/playthrough.mjs`, best island run)*
- [x] Cards fit without scrolling and buttons are at least 36 px tall. *(browser check 2026-12-26: headless Chrome with emulated touch, 390 × 844, 844 × 390 and 667 × 375)*
- [ ] The answers and misreadings are fair to the book. *(not proven: checked by the author against the text; needs a reader)*
- [ ] Readable and easy to tap on a real phone. *(not proven: needs a device)*

## Playtest checks
1. Someone who has read chapters 6–7 takes the cabin talk. Ask afterwards which question felt like a trick.
2. Watch whether a wrong answer sends them to the book.

## History
- 2026-12-26: criteria written.
