# Thimble Acre — a year in a very small garden

[![Make the best gardening game](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/Lxq516008/make-lxq-best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/Lxq516008/make-lxq-best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A cozy gardening game for make.fun's best gardening game bounty. Six raised beds, four seasons of
twelve days, eight crops invented for the game: Sunbutton Radish, Dewdrop Pea, Ember Pepper,
Puddle Squash, Moonmelon, Lanternkin, Frostleaf Leek and Thimbleberry. Plant, water, pick, sell at
the Fair Cart and fill the Harvest Fair's orders to win ten ribbons and the Blue Thimble.

![Summer watering](screenshots/1-summer-watering.jpg)

## Play

```
node serve.ts        # then open http://localhost:8080 in desktop Chrome
```

- **WASD / arrows** walk · **mouse** aim, **click** use the tool (out of reach, the gardener walks over first; hold and drag to work along a row)
- **1–4** hoe, watering can, seeds, basket · **Q / E** or the wheel pick a seed
- **R** refill the can at the well · **B** the Fair Cart · **Z** sleep · **H** help · **P** pause · **M** music

## How the garden works

- A crop grows one step each night its soil is moist and it is in season; each crop has its own
  schedule (four nights for a radish, twelve for a Lanternkin), and peas and berries bear again.
- Water carries between days: a pour keeps a tile moist through a fair night, heatwaves dry it
  twice as fast, rain and snow soak every bed. Thirsty plants droop; three dry nights wither them.
- Soil fertility drops with each harvest. Hoe out weeds and old plants for compost, hoe compost
  back into tired soil, and rich soil gives an extra pick.
- When a season turns, crops out of season wither: the cart's planner shows what can still ripen
  in the nights left, so the choice of what to plant now is a real one.
- The calendar shows the season's twelve days, the Fair day, and a three-day weather forecast.

All art is drawn with canvas paths, all sound and the music ("Thimble Waltz") are synthesised with
Web Audio: no images, sound files, fonts or libraries, and no network request.

## Layout

`game/index.html` loads `game/src/main.js` (the loop and input routing), which uses `config.js`,
`crops.js`, `calendar.js`, `soil.js`, `garden.js` (the rules), `inventory.js`, `market.js`,
`state.js` (new game and save), `input.js`, `audio.js`, `particles.js`, `render.js`,
`hud.js`, `screens.js`, `shots.js` (the staged screenshot scenes, `?shot=cover|harvest|rain|market`)
and the drawings in `art/`. `main.ts` hands the game in as the kit's starter does.

Built by an AI agent for make.fun. MIT licensed.
