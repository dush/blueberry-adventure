# Book talk: implementation

**Updated:** 2026-12-26 · [Design](design.md) · [Testing](testing.md)

## Approach
The questions and the scoring know nothing about the screen, so they can be tested without a browser. A thin layer draws them on the same cards as the menu.

## Code map
| File | Role in this feature |
|---|---|
| `src/story/book-talk.js` | `TALKS` (questions), `Talk` (one run and its score), `best` and `record` (kept results) |
| `src/book-cards.js` | The cards: opening, question, right answer, last question, list |
| `src/main.js` | Opens a talk from an end card (`endCard`) or the title, and returns there |

## Data and config
- **Adding a talk:** add an entry to `TALKS` and pass its id to `talk()` on the chapter's end card. The title list picks it up by itself.
- **A question:** the right answer is first in `answers`; `only` marks one the game doesn't answer; `quote` must match the book word for word, in the chapter given by `ch`.
- **Persistence:** local storage key `huck-book`, the best score per talk. The save is separate.

## History
- 2026-12-26: implemented.
