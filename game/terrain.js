// Sproutguard v2 — terrain is the weapon.
// Thorns, pond and wall are shove hazards with printed bonus damage; raised
// beds are high ground (+hit, +range), hedges are cover (−20 hit), sprout
// beds and the shrine are what the pests came to eat. The legend strip under
// the board prints exactly these numbers.

export const GRID_W = 12;
export const GRID_H = 9;

export const TERRAIN = {
  soil:   { name: 'SOIL',        moveCost: 1, cover: 0,   high: false, hazard: 0, blocks: false, legend: 'SOIL' },
  thorns: { name: 'THORNS',      moveCost: 2, cover: 0,   high: false, hazard: 4, blocks: false, legend: 'THORNS +4' },
  pond:   { name: 'POND',        moveCost: 2, cover: 0,   high: false, hazard: 3, blocks: false, legend: 'POND +3' },
  wall:   { name: 'STONE WALL',  moveCost: 99, cover: 0,  high: false, hazard: 2, blocks: true,  legend: 'WALL +2' },
  bed:    { name: 'RAISED BED',  moveCost: 1, cover: 0,   high: true,  hazard: 0, blocks: false, legend: 'HIGH +5 HIT +1 RNG' },
  hedge:  { name: 'HEDGE',       moveCost: 2, cover: -20, high: false, hazard: 0, blocks: false, legend: 'HEDGE −20 HIT' },
  sprout: { name: 'SPROUT BED',  moveCost: 99, cover: 0,  high: false, hazard: 0, blocks: true,  legend: 'PROTECT SPROUTS' },
  shrine: { name: 'SHRINE',      moveCost: 99, cover: 0,  high: false, hazard: 0, blocks: true,  legend: 'DEFEND SHRINE' },
};

export function terrainAt(map, x, y) {
  if (x < 0 || y < 0 || x >= GRID_W || y >= GRID_H) return TERRAIN.wall;
  return TERRAIN[map.tiles[y][x]] || TERRAIN.soil;
}
export function terrainKindAt(map, x, y) {
  if (x < 0 || y < 0 || x >= GRID_W || y >= GRID_H) return 'wall';
  return map.tiles[y][x];
}
export function hazardBonusAt(map, x, y) {
  return terrainAt(map, x, y).hazard;
}
export function hazardNameAt(map, x, y) {
  const kind = terrainKindAt(map, x, y);
  return kind === 'thorns' ? 'THORNS' : kind === 'pond' ? 'POND' : kind === 'wall' ? 'WALL' : '';
}
export function coverModifierAt(map, x, y) {
  return terrainAt(map, x, y).cover;
}
export function isHighGround(map, x, y) {
  return terrainAt(map, x, y).high === true;
}
export function highGroundHitBonus(map, x, y) {
  return isHighGround(map, x, y) ? 5 : 0;
}
export function highGroundRangeBonus(map, x, y) {
  return isHighGround(map, x, y) ? 1 : 0;
}
export function moveCostAt(map, x, y) {
  return terrainAt(map, x, y).moveCost;
}
export function blocksMovement(map, x, y) {
  return terrainAt(map, x, y).blocks === true;
}
export function legendStripText() {
  return ['THORNS +4', 'POND +3', 'WALL +2', 'HEDGE −20 HIT', 'HIGH +5 HIT', 'DANGER = PEST REACH'];
}
