# Interaction

**Status:** implemented · **Updated:** 2026-12-25 · [GDD](../../GDD.md)

Everything the player does goes through one click. New players can click a thing twice and see what happens; adventure players get the full verb bar. Serves the pillar "Huck's voice is the reward".

## Rules
1. A plain click on a spot looks at it the first time. After that it does the likely thing for that spot, or looks again if there is none. The verb bar highlights which one.
2. A plain click on an exit always goes there.
3. The verbs are Look at, Pick up, Use, Open, Close, Move, Talk to, Give and Think. Picking one applies it to the next click only. Think acts at once ([hints](../hints/design.md)).
4. Right-click always looks, at spots and at items.
5. Clicking an item picks it up to use. The next click, on a spot or another item, tries the two together, in either order.
6. Huck walks to a spot before acting on it. Looking works from where he stands, except at a few things he has to be close to.
7. Clicking empty ground walks there and drops the chosen verb or item.
8. Clothes and food can be used on Huck himself. He never blocks a click meant for what he stands in front of.
9. Space, or the on-screen button, labels every spot. The labels can be clicked.
10. Input is ignored while a scene plays out, except to skip the current line.
11. A wrong answer in a dialogue gets a reply, and the choice comes back. Where the story can take either answer, it moves on.

## Numbers
| Name | Value | Unit | What to watch in playtests |
|---|---|---|---|
| Walking speed | 66 | scene pixels per second (scene is 320 wide) | Impatience on long walks |
| Inventory page | 10 | items | Whether players find the second page |
| Touch margin around a spot | 7 | scene pixels | Missed taps on small things |
| Longest spoken line | under 215 | characters | Lines that crowd the picture |

## Keys
L look, P pick up, U use, O open, C close, M move, T talk, G give, H think, Space spots, 1–9 dialogue choices, Esc cancel or menu. Enter, Space, Esc or a full stop skips a line.

## Edge cases
- A combination with no written answer gets one of a few stock lines, in turn.
- An item that could be lost for good must stay reachable, or the plan must no longer need it.

## History
- 2026-12-25: written from the built game.
