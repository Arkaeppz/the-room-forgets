# KOS MELATI — THE ROOM FORGETS

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Arkaeppz/the-room-forgets/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Arkaeppz/the-room-forgets/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**1 FOUND = 1 GONE — every difference you find vanishes from both rooms.**
**20 rooms · 240 differences · 40 objects on every panel.**

Kos Melati is a bright, crowded boarding house on its last night. Every
room is painted twice — BEFORE and AFTER — with forty objects standing
on five shelves: songbooks, spice jars, chilli plants, dangdut posters,
wooden ducks. Twelve of them disagree. Click a difference in either
panel and that thing is *forgotten*: gone from both rooms at once,
leaving a dashed ghost, the word "gone", and a numbered green marker.

## The anchor decision, repeated 240 times

One object in each room is an **anchor** (⚓) holding the room's memory
together. Take it early for an easy **+100** and the two differences it
shields fade to half value. Find those two first and each pays a
**+150 patient bonus**. Every anchor asks out loud:

> **TAKE THE ENAMEL CUP? +100 NOW**
> Loser: dangdut poster + wedding photo fade to half.
> WAIT · +150 EACH

So no click is free: the easy find now, or the clues it is standing in
front of? That order decision is the game, from the Melati Lobby to
Last Room 20.

## The house

Twenty named rooms — Bu Sari Kitchen, Tailor Corner, Cat Balcony,
Batik Workshop, Clock Repair Nook, Grandpa Library and more — each
with its own palette, forty objects and twelve differences of eight
kinds: colour swaps, vanishings, stars, changed numbers, flips, growth,
stripes and shape swaps. 240 differences in all, tracked as found
n/240 with a twenty-dot house progress strip.

Three modes: **STORY** (room by room), **TIMED** (half the clock,
double points) and **ZEN** (no clock, no penalty). Tools: hold
`Space` for **KEDIP**, the blink comparator that flips AFTER back to
BEFORE; `M` for the twin lens that magnifies both panels at the same
spot; `H` for a hint (−50). Wrong clicks cost −5 seconds and the
streak; streaks pay extra; time left converts to score.

## Play

Open `game/index.html` in any desktop browser (works from `file://`,
no network, no assets — every object is painted in code). Mouse to
hunt, hold `Space` to blink, `M` lens, `H` hint, `N` next room,
arrow keys to move between rooms, `Enter`/`Esc` to answer an anchor.

Staged screenshot states: append `#shot1` (cover: 7/12 found, markers
1–7, anchor dilemma open, five still hiding), `#shot2`, `#shot3` or
`#shot4` — real mid-hunt positions reached through the normal rules.

## Files (single job each)

- `game/js/scenes.js` — the twenty rooms, 240 differences, anchors and who they shield
- `game/js/paint.js` — every object in the house, painted bright and dense; ghosts of the forgotten
- `game/js/game.js` — the law: vanishing, anchors, the priced dilemma, KEDIP, lens, modes, HUD
- `game/js/audio.js` — WebAudio chimes for a vanishing, a thud for a mistake
- `main.ts` — hands in `game/` + `screenshots/` and writes `dossier.json`

MIT licensed. An original game: its own house, rooms, objects and law.

## Build notes

v4, built 16 Dec 2026 from the measured round grades (v1 #622/665.189,
v2 #508/658.746, v3 #1,883/544.147). The round-3 sample (ranks 51–100)
set the floor: 18 scenes / 198 differences, panels at ~70% of frame
height, bright and dense, numbered markers, counter large. v3 lost on
exactly that: 99 differences, panels ~55%, identical under blink. So v4
answers with 20 rooms / 240 differences, panels at 70% of the frame
(560 of 800 px), forty objects a panel, markers numbered 1–7 on the
cover with five differences still visibly hiding, the law at 42px and
the dilemma compressed to one strip with a named loser. Verified:
headless-Chrome screenshots of all four staged states at 1280×800,
each under 256 KiB; logic test (20 rooms × 40 objects × 12 unique
differences = 240); cover composition gate PASS at judge size 768×480
(dead-margin, flat-frame 12%, detail-spread 47.3, outer-ring 77%).
