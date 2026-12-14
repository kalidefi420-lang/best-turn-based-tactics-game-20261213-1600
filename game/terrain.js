// Sproutguard v3 — terrain.js
// Terrain IS the weapon. A shove that ends in a hazard tile deals the
// tile's hazard damage on top of the attack; a shove blocked by a wall
// slams the pest into it. Raised beds give high ground (+5 hit, +1 range),
// hedges give cover (-20 hit against whoever stands in them). The legend
// strip under the board prints these numbers every frame:
//   THORNS +4 · POND +3 · WALL +2 · HEDGE -20 HIT · HIGH +5 HIT

export const boardCols = 12;
export const boardRows = 9;

export const TERRAIN = {
  grass:  { key: 'grass',  label: 'GRASS',  hazard: 0, cover: 0,  highGround: false, blocking: false, passable: true },
  thorns: { key: 'thorns', label: 'THORNS', hazard: 4, cover: 0,  highGround: false, blocking: false, passable: true },
  pond:   { key: 'pond',   label: 'POND',   hazard: 3, cover: 0,  highGround: false, blocking: false, passable: true },
  wall:   { key: 'wall',   label: 'WALL',   hazard: 2, cover: 0,  highGround: false, blocking: true,  passable: false },
  hedge:  { key: 'hedge',  label: 'HEDGE',  hazard: 0, cover: 20, highGround: false, blocking: false, passable: true },
  high:   { key: 'high',   label: 'HIGH',   hazard: 0, cover: 0,  highGround: true,  blocking: false, passable: true },
  sprout: { key: 'sprout', label: 'SPROUT', hazard: 0, cover: 0,  highGround: false, blocking: true,  passable: false },
  shrine: { key: 'shrine', label: 'SHRINE', hazard: 0, cover: 0,  highGround: false, blocking: true,  passable: false },
};

// Layout glyphs used by maps.js stage strings.
export const GLYPH_TO_TERRAIN = {
  '.': 'grass', T: 'thorns', P: 'pond', W: 'wall',
  H: 'hedge', '^': 'high', S: 'sprout', R: 'shrine',
};

export function terrainAt(grid, x, y) {
  if (y < 0 || y >= boardRows || x < 0 || x >= boardCols) return TERRAIN.wall;
  return TERRAIN[grid[y][x]] || TERRAIN.grass;
}

export function isHazardTile(grid, x, y) {
  return terrainAt(grid, x, y).hazard > 0;
}

// Hazard damage a pest takes when a shove ends on (or slams into) a tile.
// Barbed Beds stacks add +1 each; a boss weak to thorns takes thorn
// hazard multiplied (thornWeaknessMultiplier lives in combat.js, this is
// the tile side of the same arithmetic).
export function hazardDamageForTile(grid, x, y, hazardBonus) {
  const t = terrainAt(grid, x, y);
  if (t.hazard <= 0) return 0;
  return t.hazard + (hazardBonus || 0);
}

export function coverPenaltyAt(grid, x, y) {
  return terrainAt(grid, x, y).cover;
}

export function isHighGroundAt(grid, x, y) {
  return terrainAt(grid, x, y).highGround;
}

// Legend shows the arithmetic, not just the base: with Barbed Beds
// stacked the tiles read +6/+5/+4, so the legend reads "+6 (4+2)".
export function legendEntries(hazardBonus) {
  const bonus = hazardBonus || 0;
  const label = (name, base) => (bonus > 0
    ? name + ' +' + (base + bonus) + ' (' + base + '+' + bonus + ')'
    : name + ' +' + base);
  return [
    label('THORNS', 4), label('POND', 3), label('WALL', 2),
    'HEDGE -20 HIT', 'HIGH +5 HIT', 'DANGER = REACH',
  ];
}
