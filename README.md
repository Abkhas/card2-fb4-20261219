# STITCHSTORM

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Abkhas/card2-fb4-20261219/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Abkhas/card2-fb4-20261219/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**THREE LANES. ONE SKY.** STITCHSTORM is an original, offline, single-player lane card game for desktop browsers. You are a storm-weaver duelling rival Weaver Sef on a stitched sky-tapestry. Stitch two-ended cards into **Warp**, **Weft**, and **Fringe**, hold two lanes, and let the printed chain sum decide the sky.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step and no network requests. `game/index.html` loads only local ES modules under `game/`. To build the dossier with the vendored make.fun library:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How to play

- **Three lanes, one card each.** You and Sef each place one card in Warp, Weft, and Fringe. Your card's active value plus **EDGE**, suit counter, relic and rival bonuses is your lane power. Higher power holds the lane.
- **Two-ended cards.** Every card has a front and a back (`suit/value` and `flipSuit/flipValue`). Flip a card in hand with **F** or click a lane card's flip corner to use the other end.
- **Counter Loom.** Suits cycle **Indigo ◆ > Madder ▲ > Saffron ✦ > Verdigris ⬢ > Violet ☾ > Indigo**. Beating the opposing card's suit adds **+2**.
- **Chain and storm.** Hold 2 lanes for **+3 CHAIN**, all 3 for **+6**. CHAIN cards and relics add more. Your storm is the printed chain sum, for example `8 + 3 + 6 + CHAIN +6 = 23`.
- **INCOMING.** Sef's incoming storm is the sum of Sef's held lanes plus Sef's chain. Your storm lands first. If Sef reaches 0 life, you take no incoming damage.
- **Thread and Sky Pacts.** Thread pays for cards and for three priced Sky Pacts each turn. A pact resolves at once; refusing it lets Sef mend **+2**. Pacts show cost, effect, and refusal loss on the table.
- **NEXT / THEN.** Sef's next two cards are always visible above the lanes, with the counter suit named in the intent banner.
- **The Sky Ladder.** Beat 12 rival weavers in order. Each victory offers a draft of 3 relics from a pool of 24; drafted relics carry forward through the run.

## Controls

| Input | Action |
| --- | --- |
| Click / drag a hand card to a lane | Play it on that lane |
| Click a lane | Play the selected hand card there |
| Click a hand card, then **F** | Flip the selected card |
| Click a lane card's flip corner | Flip that lane card |
| **1 / 2 / 3** or click a pact | Buy a Sky Pact |
| **Space / Enter** or END TURN | End the turn |
| **H** | Hint (bot-suggested play, previewed) |
| **U** or **Ctrl+Z** | Undo |
| **B** | Toggle auto-play |
| **← / →** | Cycle hand selection |
| **P / Esc** | Pause |
| Victory: **1 / 2 / 3**, then **Enter** | Draft a relic, then advance |
| Defeat: **Enter** / **Esc** | Rematch / title |

## Honest counts

| Content | Count |
| --- | ---: |
| Two-ended cards | 144 |
| Rival weavers | 12 |
| Sky Pacts | 36 |
| Relics | 24 |
| Suits | 5 |

All counts come from the live data modules (`game/src/cards.js`, `rivals.js`, `contracts.js`, `relics.js`, `suits.js`) and are reported by `tools/bot-test.mjs`.

## Bot result

`node tools/bot-test.mjs` runs the greedy 1-ply scoring bot through the full 12-rival Sky Ladder on seeds 1–5:

- **60 / 60 wins** (12 / 12 rivals on each of seeds 1–5), with relic drafts carried between rivals.
- Browser autoplay (`?bot=1&seed=1&speed=12`) also completes all 12 rivals with no JavaScript errors.
- The bot uses lethal and survival priority, pact evaluation, flip evaluation, and relic drafting.

## Screenshots

All four are real 1024×640 renders of the game's own code, captured through Chrome DevTools Protocol:

1. `screenshots/1-cover.jpg` — live cover table mid-decision: dragged Sky Bolt, snap ghost, NEXT/THEN, printed chain sum, three priced pacts, giant life/INCOMING/Thread counters.
2. `screenshots/2-title.jpg` — title screen; the name is readable at 256×160.
3. `screenshots/3-victory.jpg` — VICTORY with flourish, run stats, and a 3-relic draft.
4. `screenshots/4-defeat.jpg` — DEFEAT with the loss number, what killed you, and rematch/title.

Recapture them with `node tools/shoot.mjs` while the game is on port 54136 and Chrome is on CDP port 9223.

## Code map

The game is split into small, single-purpose modules under `game/src/`:

- **Data:** `suits.js`, `cards.js` (144), `contracts.js` (36), `relics.js` (24), `rivals.js` (12), `catalog.js`.
- **Rules:** `scoring.js` (lane power, counter, chain, incoming), `engine.js` (duel/campaign state, actions, undo-safe state), `bot.js` (bot policy).
- **Rendering:** `theme.js`, `layout.js`, `draw-utils.js`, `draw-cards.js`, `draw-art.js`, `draw-table.js`, `draw-screens.js`, `render.js`.
- **Flow:** `input.js` (pointer/drag/keyboard), `shots.js` (staged screenshot positions), `audio.js` (WebAudio blips), `main.js` (boot, screen flow, undo, hint, autoplay).
- **Tools:** `tools/gen-cards.mjs`, `tools/gen-rivals.mjs`, `tools/bot-test.mjs`, `tools/cdp.mjs`, `tools/shoot.mjs`.

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`, which is unchanged from the kit.

## License

MIT. See `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
