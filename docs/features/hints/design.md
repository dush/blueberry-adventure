# Hints

**Status:** implemented · **Updated:** 2026-12-25 · [GDD](../../GDD.md)

Pressing Think makes Huck talk through what to do next. It keeps a stuck player in the story instead of in a walkthrough. Serves the pillar "You can't lose, only get it wrong".

## Rules
1. A hint is always about the next useful step for the current state, never one already done.
2. The first press gives a nudge. Each further press on the same step is plainer, until Huck says exactly what to do. The last line then repeats.
3. When the step changes, the hints start again from a nudge.
4. Hints are free and unlimited, and the end card doesn't mention them.
5. When steps can be done in any order, the hint names the first one left in a sensible order.
6. The list of remaining steps behind the murder hints also decides when the canoe may leave, so the two can't disagree.
7. Optional touches are hinted at lightly. Huck mentions the hair when he explains the axe, and once the plan is complete he says Tom Sawyer would add a fancy touch or two. The whetstone and the skillet are never named.

## Numbers
| Name | Value | Unit | What to watch in playtests |
|---|---|---|---|
| Lines per step | 1 to 3 | lines | Steps where players still need the last line |

## Edge cases
- Reloading the page starts the current step again from its nudge.
- While a scene plays out, Think does nothing.

## History
- 2026-12-25: written from the built game.
