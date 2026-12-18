# emberhand-card-duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Gading123-alt/emberhand-card-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Gading123-alt/emberhand-card-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**EMBERHAND — your hand is your life.** Your life is a 40-card Heart Deck. Every card you play burns your own heart-cards as its 🔥 cost; its ⚔ power burns the rival's Heart Deck unless they discard a card to block with its 🛡 guard. And the rival **remembers every card you show** in a visible memory ledger — guard +2 against your most-shown suit. 120 original cards, 12 rivals who remember 3–12 cards, 4 suit powers charged by your own burning, a 16-chapter duelist's journal, 16 court biographies, 12 table titles, campaign ladder, quick duel, daily ember and an autopilot demo.

## How it plays

- Click a card (or keys 1–6) to play it. 🔥 cost is paid from **your** life, ⚔ power burns **theirs**.
- Both hands are face up — read the rival's guard before you attack. Pierce ignores guard; steal and blaze tax hearts directly; mend restores from ash; forget burns pages of the memory ledger; echo rewards repeating a suit the ledger is watching.
- Burned heart-cards charge their suit. At 4 charge, spend it: ♠ Execution (+3 piercing), ♥ Second Pulse (restore 3), ♦ Cold Ledger (draw 3), ♣ Briar Wall (6 shield).
- Space passes (burn 1, draw 2). H help, M mute. Progress saves locally. `?auto=1` lets the table play a full duel itself; `?shot=cover|title|memory|win|loss` stages the screenshot states from real simulated duels.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Entry program (copies `game/` + `screenshots/` to the output and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/` — static site, no build step, no network requests: `index.html`, `styles.css`, `src/` (engine, memory AI, render, ember FX, synthesised audio), `data/` (120 cards, 12 rivals, codex, journal, court, titles, croupier lines).
- `main.ts` — hand-in program using the vendored, unmodified `vendor/makefun-game.ts`.
- `screenshots/` — 4 frames rendered from the game itself; the first by name is the cover.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
