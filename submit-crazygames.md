# CrazyGames Submission — Potion Panic

**Title:** Potion Panic

**One-liner:** Brew ingredient cards into recipes, buy rule-changing relics, and clear 8 ever-crazier potion orders before you bust!

**Category:** Card / Roguelike

**Tags:** card, roguelike, deckbuilder, strategy, potion, casual, singleplayer, html5

**Age rating:** Everyone (no violence, no gambling, no mature content — ingredient cards, not playing cards)

## Description

You run a tiny potion stall. Every round a customer drops an order with a target score. From your hand of 8 ingredient cards (Fire, Water, Herb, Star, Bone — ranks A to K) you pick up to 5 cards and brew a recipe: Twin Pair, Triple, Flow Straight, Pure Source, Full Cauldron, Quad Burst, even the legendary Secret Flow. Every recipe scores Chips × Mult, and the preview shows your exact score before you commit.

Clear the order and the shop opens: pick 1 of 3 — a relic that rewrites the rules (Fire cards gain Mult, small hands double, discards permanently power you up, recipes level up forever…), a card upgrade (Foil, Gold Leaf, Wild, Crystal), or a one-shot potion. Stack the right relics and a humble pair that scored 64 in round 1 explodes into tens of thousands by round 8.

Fail an order and you bust — share your result to revive once with +2 plays. Four starting decks to unlock (Apprentice, Blaze, Verdant, Stardust), three difficulties, 31 relics, 32 achievements. A full run takes 10–15 minutes; your first build-defining relic lands within 3.

## How to play

- **Tap cards** to select up to 5 ingredients. The preview shows the recipe and exact score.
- **BREW** to play the hand. You get 4 plays and 3 discards per order — discard to hunt for better recipes.
- **Clear the target** to earn gold and open the shop. Pick 1 of 3 items; relics change the rules, so build around what you find.
- **Survive 8 orders** to win. Bust once? Share your result to revive with +2 plays.
- Keyboard: Esc closes panels. Works with mouse and touch, portrait or landscape.

## Technical

- Single-file HTML5 (78 KB), no downloads, loads instantly, works offline after first load.
- English build forced for CrazyGames (`crazygames-single/index.html`); in-game language toggle hidden in this build.
- Rewarded-ad slots designed (revive / free shop reroll / double gold) with share-to-earn fallback until SDK integration at Full Launch.
- Save data (unlocks, achievements, best scores) in localStorage.
- Synthesized WebAudio sound effects, mutable in settings; screen shake toggle included.
