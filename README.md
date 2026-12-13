# Sunrise Anglers — Six Waters

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/dukun22/fishing-game-2-dukun22/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/dukun22/fishing-game-2-dukun22/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A complete offline browser fishing game built for the make.fun "best fishing game" bounty.
Cast from a wooden dock at dawn, hook one of 30 named species across 6 unlockable waters,
fight it on a tension meter, count every catch in the logbook, sell your basket at Nia's
market stall and upgrade your way to the Dragonbone Rod and the Starfall Lure.

## What's inside

- **6 named fishing spots** — Dawnlight Pier, Mangrove Bend, Lotus Pond, Coral Shallows,
  Highland Mirror Lake and the night-time Starfall Reef, each with its own palette, scenery
  (dock, mangrove roots, lotus blooms, coral gardens, pine peaks, starfield), keeper NPC with
  dialogue, and fish table. Five are unlockable with coins (250–4,000).
- **30 named fish species** in 5 rarity tiers (common → legendary), each with length range,
  weight, price per kilo, fight strength, body shape, pattern and a logbook blurb — from the
  Silver Sardine to the Emperor Koi, King Golden Arowana and Starfall Tuna.
- **Real casting** — aim with A/D or the mouse, hold to charge the power meter, release in
  the gold zone (86–97%) for a perfect cast that draws bites faster; the bobber arcs, splashes
  and floats with nibble ripples before the bite.
- **Reeling minigame** — hold to reel, ease off when the fish surges or leaps; keep the
  tension needle in the green zone, pin it in the red and the line snaps. Distance, stamina,
  surges and a perfect-reel bonus all depend on species and gear.
- **Counted catches + logbook** — every landed fish is numbered in the journal with size,
  weight, value, spot, day and time; a 30-species checklist tracks completion, with biggest
  and most valuable records.
- **Market shop with 18 upgrades** — 5 rods, 4 lines, 6 baits and 3 charms, every stat real:
  rod power/control, line tension headroom and snap guard, bait bite rate and rare bonus,
  charm sale-price and bite-speed bonuses. Sell the whole basket in one click.
- **Day cycle + 12 daily goals** — fish 06:00–19:00 under a moving sun, then a sundown
  summary; goals (First Light, Monster of the Deep, Perfect Reel…) pay coin rewards live.
- **Full HUD and screens** — day, clock with sun-arc, spot, coins, counted catches, basket,
  equipped gear, tension meter, catch card, quest toasts; title/menu with spot cards, shop,
  logbook, help, pause and day-end summary.
- **Painted-in-code art** — layered sky, sun/moon and stars, clouds, birds, hills, trees,
  dock with lantern, boat, bucket and tackle box, glittering water, waves, underwater weed,
  coral and 7 ambient fish per spot, plus a hatted angler whose rod bends with the fight.
- **Procedural audio** — WebAudio splashes, cast whoosh, bite plip, reel clicks, line strain,
  snap, catch fanfares by rarity, shop chimes and a soft water ambience. No audio files.
- **Zero assets, zero network** — plain static files under `game/`, keyboard and mouse,
  deterministic screenshot scenes via `?shot=play|menu|shop|log&seed=1`.

## Play

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

Hold SPACE / mouse to charge and release to cast, press again the instant it bites, then
hold to reel and let go on surges. A/D aims, 1–6 picks a spot, B shop, L logbook, H help,
P pause, N mute, Esc menu. A first day at Dawnlight Pier earns enough for Garden Worms and
the Mangrove Bend unlock; the Emperor Koi is the long game.

## Layout

- `game/index.html` + `game/src/` — the game (`species.js` 30 fish, `spots.js` 6 waters,
  `shop.js` 18 upgrades, `quests.js` 12 goals, `casting.js` aim/power/bobber, `reeling.js`
  the fight, `logbook.js` counted journal, `render-scene.js` painted waters and fish,
  `angler.js` the fisher, `hud.js` panels/meters, `screens.js` menu/shop/logbook/summary,
  `audio.js` synthesis, `utils.js` seeded RNG, `main.js` state and loop).
- `main.ts` + `vendor/makefun-game.ts` — the make.fun entry program and kit library.
- `screenshots/` — real renders of the game's own code (`?shot=play|menu|shop|log&seed=1`).
