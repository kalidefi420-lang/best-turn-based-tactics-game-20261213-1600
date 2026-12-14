// Sproutguard terrain: calm plain beds, raised terraces, and the hazards
// that do the killing. Thorn beds, ponds and stone walls are the weapon;
// hedges give cover, high terraces give +5 hit. Barbed Beds stacks raise
// every hazard by +1 each — the boon chase that powers the whole run.
export const BOARD_COLS_12 = 12;
export const BOARD_ROWS_9 = 9;
export const THORN_BASE_DAMAGE_4 = 4;
export const POND_BASE_DAMAGE_3 = 3;
export const WALL_BASE_DAMAGE_2 = 2;
export const HEDGE_COVER_MINUS_20_HIT = -20;
export const HIGH_TERRACE_PLUS_5_HIT = 5;

export const TERRAIN = {
  plain: { name: 'BED',    hazard: 0, blocks: false, chip: '' },
  thorn: { name: 'THORNS', hazard: THORN_BASE_DAMAGE_4, blocks: false, chip: '+6' },
  pond:  { name: 'POND',   hazard: POND_BASE_DAMAGE_3,  blocks: false, chip: '+5' },
  wall:  { name: 'WALL',   hazard: WALL_BASE_DAMAGE_2,  blocks: true,  chip: '+4' },
  hedge: { name: 'HEDGE',  hazard: 0, blocks: true,  chip: '-20' },
  high:  { name: 'HIGH',   hazard: 0, blocks: false, chip: '+5' },
};

export function barbedBedsStack(boons) { return boons.barbed || 0; }
export function hazardDamageFor(terrainKey, boons) {
  const t = TERRAIN[terrainKey];
  if (!t || !t.hazard) return 0;
  return t.hazard + barbedBedsStack(boons);
}
export function hazardChipLabel(terrainKey, boons) {
  const d = hazardDamageFor(terrainKey, boons);
  return d ? '+' + d : TERRAIN[terrainKey].chip;
}
export function isHazardTile(terrainKey) { return TERRAIN[terrainKey].hazard > 0; }
export function blocksMovement(terrainKey) { return TERRAIN[terrainKey].blocks; }
export function terrainHitModifier(attackerTile, defenderTile) {
  let m = 0;
  if (attackerTile === 'high') m += HIGH_TERRACE_PLUS_5_HIT;
  if (defenderTile === 'hedge') m += HEDGE_COVER_MINUS_20_HIT;
  return m;
}
export function emptyBoard() {
  return Array.from({ length: BOARD_ROWS_9 }, () => Array(BOARD_COLS_12).fill('plain'));
}
export function inBoard(x, y) { return x >= 0 && y >= 0 && x < BOARD_COLS_12 && y < BOARD_ROWS_9; }
