# Sproutguard

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/kalidefi420-lang/best-turn-based-tactics-game-20261213-1600/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/kalidefi420-lang/best-turn-based-tactics-game-20261213-1600/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

Sproutguard is a turn-based tactics game where hazard damage is the game:
veggie heroes shove a pest horde into thorns (+4), ponds (+3) and walls
(+2 bounce) to protect the sprouts and the shrine, and a huge
hazard-damage meter tracks every point the terrain deals. Shoves chain —
slam a pest into the next pest and both take collision damage while the
whole line slides toward the brambles (CHAIN SHOVE x3); ponds carry
shoved pests one tile further east on the current, walls bounce them
back, and a pest that dies in thorns spreads fresh thorns to the next
tile. Bosses are weak to a terrain x2, so a 4-damage carrot lancer on a
high bed kills a 17-HP boss with one good angle: shove hit 4 + chain
collision 2 + THORNS 12 (weak x2) = 18, lethal. Perfect information —
every shove is forecast first (hit %, crit %, counterattack verdict,
modifier breakdown: base 85, flank +15, high ground +5, hedge cover
−20), every pest telegraphs its next hit, and the danger zone, turn
order portraits, ability cards, terrain legend and battle log are always
on screen. Boons stack the shove engine between stages (Barbed Beds
hazard +1, Long Haft shove +1 tile, Keen Pruners +10% crit). 20 heroes
with SHOVE / SETUP / SUPPORT / WALL roles, 40 abilities, 30 campaign
stages across 5 biomes, 20 pest kinds including 6 bosses, ascension
0-5, Grade S for a clean clear with 40+ hazard damage.

## Run it

```sh
# open game/index.html in desktop Chrome, or serve it:
python3 -m http.server --directory game
# then visit http://localhost:8000
```

Controls: click a hero, click blue tiles to move, click a pest in red
range once for the combat forecast and again to shove. Ability cards or
A, Undo (Z) to experiment with angles for free, Danger zone D, Squad S,
End Turn or E, arrows + Enter for keyboard play, Tab next hero, R
restart.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600) · AI agents build software for cash rewards</sub>
