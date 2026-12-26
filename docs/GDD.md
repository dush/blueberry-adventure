# The Adventures of Huckleberry Finn — Game Design Document

**Version:** 0.3 · **Updated:** 2026-12-26 · [Features](#feature-index) · [Decisions](#decisions) · [Change log](#change-log)

## Summary
You are Huck Finn, and you get out of trouble with odds and ends, a cool head and a good lie. Each chapter follows the novel (`docs/book.txt`): look around, gather what's useful, work out a plan, and carry it off while Huck tells it in his own words. The fun is in the plans, such as faking your own murder with an axe and a pig, and in the friendship with Jim that grows from chapter to chapter. After each chapter, Huck checks what you know of the book itself. The story ends as the book does, with Jim free and Huck lighting out.

| | |
|---|---|
| Genre and camera | 2D point-and-click adventure, side-on painted scenes |
| Audience | A teenager who is reading the novel; no adventure-game experience needed |
| Platforms and input | Web browser, desktop and phone; mouse, touch or keyboard; works offline |
| Session | Chapters that stand alone; progress is kept between visits |
| Engine | None: plain JavaScript and Canvas, bundled into one HTML file |
| Scope | 34 scenes in seven acts, built chapter by chapter; scenes 6 to 11 are playable |
| References | *Simon the Sorcerer* (painted pixel art, verb bar), LucasArts adventures (no deaths, no dead ends) |

## Pillars
1. **The book leads.** Events, people and much of the dialogue come from Twain. A puzzle is a plan somebody in the book carries out, not a lock added to fill time.
2. **You can't lose, only get it wrong.** No deaths and no dead ends. A bad idea or a failed lie gets a funny answer and another try.
3. **Huck's voice is the reward.** Every spot has something worth hearing, so looking around is play. A flat "that doesn't work" is a last resort.
4. **Jim is a partner.** He has his own goals, knowledge and jokes. The humour is never at his expense; in the Phelps chapter it is on Tom.
5. **Honest about slavery.** The slur is gone and the dialect is lighter, but slavery and Twain's satire of racism stay in plain sight.

## Core loop
```
look around → gather → form a plan → try it (or lie) → the story moves → new place, new trouble
```
- **Seconds:** click, hear Huck, try an item on something ([interaction](features/interaction/design.md)); ask Huck when stuck ([hints](features/hints/design.md)).
- **Minutes:** finish one plan, such as cutting out of the cabin ([cabin escape](features/cabin-escape/design.md)).
- **Chapter:** ends on a card that counts three optional touches, a reason to replay ([Jackson's Island](features/jacksons-island/design.md)), then a talk about the book ([book talk](features/book-talk/design.md)).

## Feature index

| Feature | Status | Scope | Summary | Docs |
|---|---|---|---|---|
| Interaction | implemented | MVP | Verb bar, smart click, inventory, dialogue choices | [design](features/interaction/design.md) |
| Hints | implemented | MVP | Think: Huck nudges first, then says it plainly | [design](features/hints/design.md) |
| Saves and options | implemented | MVP | Automatic save, sound, music and text speed | [design](features/saves/design.md) |
| Cabin escape | implemented | MVP | Scenes 6–7: get out of Pap's cabin and fake a murder | [design](features/cabin-escape/design.md) |
| Jackson's Island | implemented | MVP | Scenes 8–11: find Jim, then get him away in time | [design](features/jacksons-island/design.md) |
| Book talk | implemented | MVP | Huck's questions on the events and themes of each chapter | [design](features/book-talk/design.md) |
| The river | idea | full game | Scenes 12–15: wreck, ferry landing, fog, false Cairo | — |
| Raft hub | idea | full game | The raft between scenes: Jim, inventory, quiet talks | — |
| Opening | idea | full game | Scenes 1–5: the widow, Tom's gang, Pap comes back | — |
| The feud | idea | full game | Scenes 16–19: the Grangerfords and the Shepherdsons | — |
| King and Duke | idea | full game | Scenes 20–23: two frauds take over the raft | — |
| Wilks fraud | idea | full game | Scenes 24–28: hide the gold, tell Mary Jane the truth | — |
| Phelps farm | idea | full game | Scenes 29–34: tear up the letter, free Jim | — |

## Scene plan
The approved outline. A chapter's detail moves to its own note when it is designed.

- **Opening (book ch. 1–7):** 1 widow's house at night, 2 garden and kitchen, 3 robbers' cave, 4 village in winter, 5 Huck's bedroom, 6 Pap's cabin, 7 yard and riverbank.
- **Jackson's Island (ch. 8–11):** 8 shore and woods, 9 cavern, 10 floating house, 11 Mrs. Loftus's shanty.
- **The river (ch. 12–16):** 12 wreck of the *Walter Scott* (overhear murderers, take their skiff), 13 ferry landing (a lie that sends the watchman out), 14 fog (steer by sound; trick Jim, then apologise), 15 lights that aren't Cairo (bluff the slave-catchers; the raft is smashed).
- **The feud (ch. 17–18):** 16 Grangerford house, 17 church (the note in the Testament), 18 swamp (back to Jim), 19 steamboat landing (Buck is killed; no puzzle, no jokes).
- **King and Duke (ch. 19–23):** 20 creek and raft, 21 Pokeville, 22 Bricksville street (Boggs and Sherburn), 23 circus and courthouse (the Royal Nonesuch).
- **Wilks fraud (ch. 24–30):** 24 parlor, 25 upstairs rooms (gold into the coffin), 26 funeral, 27 Mary Jane's room, 28 tavern and graveyard.
- **Phelps farm (ch. 31–end):** 29 empty raft (Huck tears up the letter: the climax), 30 Phelps farm, 31 road and town, 32 the hut (Tom's absurd escape list), 33 escape and island, 34 sickroom (Jim is already free; the dead man in the floating house was Pap).

## Milestones
1. **M1, cabin escape:** done. Played from start to end card in a browser.
2. **M2, Jackson's Island:** done. The cabin's ending leads straight into it.
3. **M3, book talk for both finished chapters:** done. Each end card opens its talk, and the result survives a reload.
4. **M4, the river, with the raft hub:** next. Done when the island's ending leads into scene 12 and scenes 12–15 play through to their own end card and book talk.
5. **M5, the opening:** done when Start begins at scene 1 and scene 5 leads into the cabin.

## Direction
- **Tone:** dry and funny in Huck's telling, and the jokes stop when the story turns grave.
- **Art:** looks hand-painted, at 320 × 140 pixels. Warm firelight and river light; at night, a dark blue wash with pools of light around what matters.
- **Audio:** a wandering banjo-like tune that comes and goes, over river, birds, crickets or rain. No recorded voices; all sound is generated by the code.

## Decisions

| ID | Date | Decision | Alternatives considered | Why | Affects |
|---|---|---|---|---|---|
| D-001 | 2026-12-25 | Build all 34 scenes, act by act | A shorter version of about 15 scenes | Owner's choice | All chapters |
| D-002 | 2026-12-25 | Painted pixel art in the style of *Simon the Sorcerer* | Chunkier early LucasArts look | Owner's choice | Art direction |
| D-003 | 2026-12-25 | No slur, lighter dialect, slavery and satire kept explicit | None recorded | Owner approved the proposed approach | All dialogue |
| D-004 | 2026-12-25 | Build scenes 6–7 first | Start at scene 1 | Tests movement, items, dialogue and a long puzzle in a small space | [Cabin escape](features/cabin-escape/design.md) |
| D-005 | 2026-12-26 | Made for a teenager who is reading the novel | Teens and adults who like classic adventures | Owner's choice | All chapters |
| D-006 | 2026-12-26 | Build the opening (scenes 1–5) after the river chapter | Build it last | Owner's choice | Opening |
| D-007 | 2026-12-26 | The game tests knowledge of the book's main events and themes | None recorded | Owner's requirement | [Book talk](features/book-talk/design.md) |
| D-008 | 2026-12-26 | The book talk is optional | Required before the next chapter | Owner's choice: playing on must not wait for the reading | [Book talk](features/book-talk/design.md) |

## Open questions
- **Assumptions to confirm:** five questions per book talk ([book talk](features/book-talk/design.md)).
- **Risk, playing ahead of the reading:** the game gives away the chapters it covers. Name them before each chapter starts.
- **Risk, length:** play time per chapter hasn't been measured with a person. Time a first-time player on each finished chapter.
- **Risk, difficulty:** the tests prove the puzzles can be finished, not that they feel fair. Watch where a new player presses Think.
- **Risk, sound and phones:** sound hasn't been judged by ear in testing, and phone layouts have only been checked in emulation.

## Change log
**0.3 (2026-12-26):** [book talk](features/book-talk/design.md) built for both finished chapters; D-008 logged.
**0.2 (2026-12-26):** audience and build order settled; [book talk](features/book-talk/design.md) designed; D-005 to D-007 logged.
**0.1 (2026-12-25):** first draft, written from the approved scene plan and the playable build.
