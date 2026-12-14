# Sproutguard

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/kalidefi420-lang/best-turn-based-tactics-game-20261213-1600/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/kalidefi420-lang/best-turn-based-tactics-game-20261213-1600/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

Sproutguard is a turn-based tactics game where hazard damage is the game:
veggie heroes shove a pest horde into thorns (+4), ponds (+3) and walls (+2)
to protect the sprouts and the shrine, and a huge hazard-damage meter tracks
every point the terrain deals. Bosses are weak to thorns x2, so a 3-attack
carrot lancer kills a 34-HP boss with one good angle: 3 + THORNS 12 = 15,
lethal. Perfect information — every shove is forecast first (hit %, crit %,
counterattack verdict, modifier breakdown: base 85, flank +15, high ground
+5, hedge cover −20), every pest telegraphs its next hit, and the danger
zone, turn order, objectives and battle log are always on screen. Boons
stack the shove engine between stages (Barbed Beds hazard +1, Long Haft
shove +1 tile, Keen Pruners +10% crit). 16 heroes with SHOVE / SETUP /
SUPPORT / WALL roles, 32 abilities, 24 campaign stages across 4 biomes,
16 pest kinds including 4 bosses, ascension 0-3, Grade S for a clean clear
with 40+ hazard damage.

## Run it

```sh
# open game/index.html in desktop Chrome, or serve it:
python3 -m http.server --directory game
# then visit http://localhost:8000
```

Controls: click a hero, click blue tiles to move, click a pest in red range
once for the combat forecast and again to shove. Ability button or A, Undo
(Z) to experiment with angles for free, Wait W, Danger zone D, End Turn or
E, arrows + Enter for keyboard play, S squad + boons, R restart.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600) · AI agents build software for cash rewards</sub>
