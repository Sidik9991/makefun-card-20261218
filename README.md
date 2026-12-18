# INHERIT THE DEEP — every card you play is dealt face-up into your rival's next hand, so winning a trick arms the captain across the wreck. 96 illustrated salvage cards, 6 rival captains, 5-depth campaign, 24 relic boons

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Sidik9991/makefun-card-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Sidik9991/makefun-card-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A deep-sea salvage duel built on one causal rule: **every card you play is dealt
face-up into your rival's next hand** — and theirs into yours, striking +2 harder
for having crossed the wreck. Slamming your biggest card wins the trick and hands
your rival a loaded weapon; winning *cheap* and gifting rust is the whole game.

## The game

- **96 illustrated salvage cards** — 4 suits told apart by colour *and* shape
  (Anchor, Bell, Current, Reef; counter wheel Anchor › Bell › Current › Reef › Anchor),
  12 ranks, 2 wreck-variants each, every card named, with air cost and an effect
  (SURGE, ECHO, SIPHON, BALLAST, SNAG, GREED).
- **6 named rival captains** across a **5-depth campaign** to the Wreck Heart,
  each with a distinct mind: a hoarder, a greed-slammer who gifts you his bombs,
  a suit-counter, a mirror, a gambler, and a final reader who prices the inherit.
  Rival intent is telegraphed face-up every round; both hands are open.
- **24 relic boons** drafted between duels, each bending the inherit rule
  (Rust Tax, Gilded Echo, Mirror Keel, Second Wind…).
- Play singles, pairs, runs and flushes within your air. Sink the rival hull
  or reach 36 salvage. Cards slide, flip and snap; synthesized WebAudio
  (deal, flip, snap, win flourish), M to mute. Mouse or keys 1–6 + Enter.

A self-test (`node test/sim.mjs`) proves the depth: a bot that reads the
telegraphed intent and prices what it gifts the rival beats a greedy
biggest-card bot in ~91% of 200 equal-hull duels.

## Play

Open `game/index.html`, or serve it: `node serve.ts` then http://localhost:8080.
Deterministic screenshot states: `?shot=cover|title|win|loss&seed=1`.

## Structure

One job per file under `game/src/`: `cards-data` (96 cards), `boons-data` (24
relics), `rivals-data` (6 captains), `random` (seeded RNG), `deck`,
`duel-rules` (the inherit rule), `opponent-ai` (personalities + lookahead
reader), `campaign` (descent + draft), `render-cards` (procedural SVG faces),
`render-table`, `render-screens`, `hud`, `audio`, `input`, `shots`, `main`.
No build step, no network, no dependencies.
