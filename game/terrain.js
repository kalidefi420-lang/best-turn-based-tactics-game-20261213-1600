// terrain.js — tile kinds, hazard values, and the combo rules that make
// the ground itself the weapon: thorn beds, pond current, wall bounce,
// thorn-spread. Every number the forecast prints comes from here.

export const TERRAIN = {
  soil:   { name: 'Soil bed',    glyph: '.', hazard: 0, height: 6,  passable: true,  blurb: 'Raised bed. Safe footing.' },
  high:   { name: 'High bed',    glyph: '^', hazard: 0, height: 16, passable: true,  blurb: 'Terraced bed: +5 hit, +1 shove damage from above.' },
  thorns: { name: 'Thorn bed',   glyph: 'T', hazard: 4, height: 8,  passable: true,  blurb: 'Brambles bite anything shoved in.' },
  pond:   { name: 'Pond',        glyph: '~', hazard: 3, height: 2,  passable: true,  blurb: 'Cold water, and the current carries +1 tile east.' },
  hedge:  { name: 'Hedge',       glyph: '#', hazard: 2, height: 20, passable: false, blurb: 'Solid hedge: bounce damage, cover for neighbours.' },
  stone:  { name: 'Stone wall',  glyph: 'W', hazard: 2, height: 22, passable: false, blurb: 'Old garden wall: bounce damage.' },
  sprout: { name: 'Sprout',      glyph: 'S', hazard: 0, height: 8,  passable: false, blurb: 'Protect every sprout. Pests chew them.' },
  shrine: { name: 'Shrine',      glyph: '*', hazard: 0, height: 18, passable: false, blurb: 'The garden shrine. Hold the beds around it.' },
};

export const GLYPH_TO_TERRAIN = Object.fromEntries(
  Object.entries(TERRAIN).map(([key, t]) => [t.glyph, key]),
);

export const HIGH_GROUND_HIT_BONUS = 5;
export const HIGH_GROUND_DAMAGE_BONUS = 1;
export const FLANK_HIT_BONUS = 15;
export const HEDGE_COVER_HIT_PENALTY = 20;
export const BASE_HIT_CHANCE = 85;
export const BASE_CRIT_CHANCE = 10;
export const CHAIN_COLLISION_DAMAGE = 2;
export const POND_CURRENT = { dx: 1, dy: 0, label: 'current carries +1 east' };

export function terrainAt(board, x, y) {
  if (x < 0 || y < 0 || x >= board.cols || y >= board.rows) return 'stone';
  return board.tiles[y][x];
}

export function isPassable(board, x, y) {
  return TERRAIN[terrainAt(board, x, y)].passable;
}

export function hazardBaseFor(kind) {
  return TERRAIN[kind] ? TERRAIN[kind].hazard : 0;
}

// Barbed Beds stacks add +1 to every hazard, every shove, all run long.
export function hazardDamageFor(kind, boons, victim) {
  const base = hazardBaseFor(kind);
  if (base === 0) return 0;
  let dmg = base + (boons.barbedBeds || 0);
  if (victim && victim.weakThorns && kind === 'thorns') dmg *= 2;
  if (victim && victim.weakPond && kind === 'pond') dmg *= 2;
  return dmg;
}

export function hazardLabel(kind, boons, victim) {
  const dmg = hazardDamageFor(kind, boons, victim);
  if (dmg === 0) return '';
  const weak = (victim && victim.weakThorns && kind === 'thorns')
    || (victim && victim.weakPond && kind === 'pond');
  const names = { thorns: 'THORNS', pond: 'POND', hedge: 'HEDGE BOUNCE', stone: 'WALL BOUNCE' };
  return `${names[kind] || kind.toUpperCase()}${weak ? ' (WEAK x2)' : ''}`;
}

// A pest that dies in the brambles feeds them: one neighbouring soil tile
// grows fresh thorns. Returns the tile that changed, or null.
export function thornSpreadTile(board, x, y, occupied) {
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const [dx, dy] of dirs) {
    const nx = x + dx, ny = y + dy;
    if (terrainAt(board, nx, ny) === 'soil' && !occupied(nx, ny)) {
      board.tiles[ny][nx] = 'thorns';
      return { x: nx, y: ny };
    }
  }
  return null;
}

export function adjacentToKind(board, x, y, kind) {
  return [[1, 0], [-1, 0], [0, 1], [0, -1]]
    .some(([dx, dy]) => terrainAt(board, x + dx, y + dy) === kind);
}

export function legendRows(boons) {
  return [
    ['thorns', `THORNS ${4 + boons.barbedBeds}`],
    ['pond', `POND ${3 + boons.barbedBeds} →`],
    ['hedge', `BOUNCE ${2 + boons.barbedBeds}`],
    ['high', 'HIGH +5'],
    ['sprout', 'SPROUT'],
  ];
}
