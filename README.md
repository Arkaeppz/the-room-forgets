# THE ROOM FORGETS

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Arkaeppz/the-room-forgets/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Arkaeppz/the-room-forgets/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**1 FOUND = 1 GONE — every difference you find vanishes from both pictures.**

Kos Melati, the last night before everyone moves out. Sari, Bram and Ibu Rani
are leaving at dawn, and the house is forgetting them one object at a time.
Two near-identical pictures of a room, side by side. Click a difference and
that thing is *gone* — from both pictures at once, leaving only a dashed
ghost and the word "gone".

## The law, and why order is the game

Some objects are **anchors** (⚓): Sari's desk lamp, Milo the cat, the gas
stove, the hallway lamp. An anchor shields other differences. Take the lamp
early for its easy +100 and the corner goes dark — Sari's key and her kopi
mug dim to half value and twice as hard to see. Hunt the shielded differences
first, while the lamp still stands, and each pays a **+150 patient bonus**.

Every anchor you click asks the question out loud:

> **TAKE SARI'S DESK LAMP?** +100 now — but the corner goes dark.
> Sari's key and the kopi mug dim: half value, harder to see.
> Leave it standing: find them first, +150 patient bonus each.

So no click is free. The easy find now, or the clue it is standing in front
of? That decision, repeated 99 times across six rooms, is the game. A memory
meter tracks how much of Kos Melati the house still remembers.

## The house

| Room | Differences | Anchors | Time |
|---|---|---|---|
| Sari's Room | 14 | lamp, shelf, Milo | 180s |
| The Shared Kitchen | 16 | stove, fridge, Milo | 200s |
| The Hallway of Doors | 17 | hallway lamp, bicycle, ceiling fan | 220s |
| Bram's Room | 17 | reading lamp, record shelf, Milo | 230s |
| Ibu Rani's Room | 17 | lamp, jamu shelf, Milo | 240s |
| The Porch at Dawn | 18 | porch lamp, bicycle, Milo | 250s |

99 differences, 18 anchors, 3 hints (−50 each), wrong click −5 seconds,
streaks pay extra, time left converts to score. Differences are fair but
hidden by design: a snapped guitar string, a clock that moved on, a fridge
that says BYE instead of BYEE, a moon with a bite taken out.

## Play

Open `game/index.html` in any desktop browser (works from `file://`, no
network, no assets — every object is painted in code). Mouse to hunt,
`H` for a hint, `1`–`6` to change rooms, `Esc` to leave an anchor standing,
`Enter` to take it.

Staged screenshot states: append `#shot1` (cover), `#shot2`, `#shot3` or
`#shot4` — real mid-game positions reached through the normal rules.

## Files (single job each)

- `game/js/scenes.js` — the six rooms, 99 differences, 18 anchors and who they shield
- `game/js/paint.js` — every object in Kos Melati, painted; ghosts of the vanished
- `game/js/game.js` — the law: vanishing, anchors, the priced dilemma, HUD
- `game/js/audio.js` — WebAudio chimes for a vanishing, a thud for a mistake
- `main.ts` — hands in `game/` + `screenshots/` and writes `dossier.json`

MIT licensed. An original game: its own house, people, cat and law.

## Build notes

v1 built 15 Dec 2026 after the bounty opened; v2 the same evening grew the
house from 3 rooms / 47 differences to 6 rooms / 99 differences after the
round-1 grade showed breadth was the gap, with a bigger law banner, bigger
dilemma numbers and a memory meter. Verified before submit:
headless-Chrome screenshots of all four staged states with zero console or
page errors and zero network requests; cover composition gate passed at
judge size 768×480 (dead-margin, flat-frame, detail-spread and outer-ring
all PASS); `MAKEFUN_OUTPUT_DIR=out node main.ts` writes a dossier under the
1.5 MiB cap. The cover shows Sari's room mid-hunt with the lamp dilemma
open: two differences already vanished, twelve still to find.
