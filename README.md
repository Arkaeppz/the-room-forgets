# THE SEA FORGETS

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Arkaeppz/the-room-forgets/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Arkaeppz/the-room-forgets/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**1 FOUND = 1 SUNK — every difference you find sinks from both plates.**

The S.S. Arunika went down in 1912. Her cabins are still down there, drawn
as two near-identical ink plates — BEFORE and AFTER — in brass frames, with
god rays in the water and Sinta the octopus living in the wreck. Click a
difference and that thing is *sunk*: gone from both plates at once, leaving
only a dashed ghost, rising bubbles and the word "sunk".

## The tools: KEDIP and the KACA KAPTEN

- **KEDIP** — hold `Space` (or hold the KEDIP button) and the AFTER plate
  flips back to BEFORE. Release and it flips again. Differences jump.
- **KACA KAPTEN** — the captain's glass: a 2.2× magnifier locked to the
  same spot on both plates at once, following your mouse. `M` toggles it.

## The law, and why order is the game

Some objects are **anchors** (⚓) holding air pockets: the captain's dive
light, the coal range, Sinta herself. An anchor shields other differences.
Take the dive light early for its easy +100 and the air pocket collapses —
the brass cabin key and the tin coffee cup silt over: half value, harder to
see. Hunt the shielded differences first, while the light still stands, and
each pays a **+150 patient bonus**.

Every anchor you click asks the question out loud:

> **TAKE THE CAPTAIN'S DIVE LIGHT?** +100 now — but the air pocket collapses.
> Loser: the brass cabin key and the tin coffee cup silt — half value.
> Leave it: find them first, +150 patient bonus each.

So no click is free. The easy find now, or the clue it is standing in front
of? That decision, repeated 99 times across six cabins, is the game. A
salvage meter tracks how much of the Arunika the sea has taken back.

## The wreck

| Cabin | Differences | Anchors | Air |
|---|---|---|---|
| The Captain's Cabin | 14 | dive light, chart cabinet, Sinta | 180s |
| The Galley | 16 | coal range, ice chest, Sinta | 200s |
| Corridor of Cabins | 17 | corridor dive light, deck bicycle, ceiling fan | 220s |
| The Engineer's Bunk | 17 | dive light, logbook shelf, Sinta | 230s |
| The Surgeon's Cabin | 17 | dive light, medicine shelf, Sinta | 240s |
| The Drowned Deck | 18 | deck dive light, deck bicycle, Sinta | 250s |

99 differences, 18 anchors, 3 hints (−50 each), wrong click −5 seconds of
air, streaks pay extra, air left converts to score. Three modes: **STORY**
(cabin by cabin), **TIMED** (half the air, double points) and **ZEN** (no
clock, no penalty). Differences are fair but hidden by design: a moon with a
bite taken out, a chronometer that moved on, an ice chest that says BYE
instead of BYEE, a guitar string snapped, Sinta's arm curled high or flat.

## Play

Open `game/index.html` in any desktop browser (works from `file://`, no
network, no assets — every object is inked in code). Mouse to hunt, hold
`Space` for KEDIP, `M` for the KACA KAPTEN, `H` for a hint, `1`–`6` to
change cabins, `Esc` to leave an anchor standing, `Enter` to take it.

Staged screenshot states: append `#shot1` (cover), `#shot2`, `#shot3` or
`#shot4` — real mid-game positions reached through the normal rules, tools
live.

## Files (single job each)

- `game/js/scenes.js` — the six cabins, 99 differences, 18 anchors and who they shield
- `game/js/paint.js` — every object in the wreck, inked as a plate; Sinta; ghosts of the sunk
- `game/js/game.js` — the law: sinking, anchors, the priced dilemma, KEDIP, KACA KAPTEN, modes, HUD
- `game/js/audio.js` — WebAudio chimes for a sinking, a thud for a mistake
- `main.ts` — hands in `game/` + `screenshots/` and writes `dossier.json`

MIT licensed. An original game: its own ship, crew, octopus and law.

## Build notes

Built 15–16 Dec 2026 after the bounty opened. The first two versions were a
boarding house on its last night; the round grades showed the visual class
and the missing comparison tools were the gap, so v3 changed the world
entirely: a sunken liner drawn as ink plates (hatched shading, brass plate
frames, portholes, god rays), a hero octopus, the KEDIP blink comparator and
the twin KACA KAPTEN magnifier shown live on the cover, plus STORY / TIMED /
ZEN modes. Verified before submit: headless-Chrome screenshots of all four
staged states at 1280×800, each under 256 KiB, zero console or page errors,
zero network requests; scripted play test (click a difference, hold Space to
blink, toggle the glass, open and refuse an anchor dilemma, switch to TIMED,
wrong click, hint) all passing; cover composition gate passed at judge size
768×480 (dead-margin, flat-frame, detail-spread and outer-ring all PASS);
`MAKEFUN_OUTPUT_DIR=out node main.ts` writes a dossier under the 1.5 MiB cap.
The cover shows the captain's cabin mid-hunt: KEDIP held, the KACA KAPTEN on
the dive light, its dilemma open, two differences already sunk, twelve to go.
