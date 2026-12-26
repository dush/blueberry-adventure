# Saves and options

**Status:** implemented · **Updated:** 2026-12-25 · [GDD](../../GDD.md)

The player never thinks about saving. Closing the page and coming back puts Huck where he was. Serves the pillar "You can't lose, only get it wrong".

## Rules
1. The game saves by itself after every action and every finished walk. There is one save, kept in the browser.
2. The title offers Continue when there is a save, plus Start, Start at Jackson's Island and the [book talk](../book-talk/design.md).
3. With a save present, either start button asks for a second click before replacing it.
4. Finishing the cabin stores the start of the island as the save. Finishing the island clears it, because nothing follows yet.
5. Choices carry between chapters: the fancy touches change what Jim says about the murder.
6. Starting straight at the island counts as a perfect cabin: all three touches and every supply.
7. Options are sound, music and text speed. They are kept apart from the save, so a new game doesn't reset them.

## Numbers
| Name | Value | Unit | What to watch in playtests |
|---|---|---|---|
| Line on screen, normal | 0.9 + 0.052 per character | seconds | Lines that vanish before they are read |
| Line on screen, slow | 1.6 × normal | | Whether slow readers find the option |
| Line on screen, wait for a click | no limit | | |

## Edge cases
- Closing the page during a scripted scene returns to the last finished action, so the scene plays again.
- If the browser blocks storage, the game plays on without saving.

## Open questions
- Should each finished chapter stay open on the title screen? Today only the island can be started directly.

## History
- 2026-12-25: written from the built game.
