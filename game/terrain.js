// Sproutguard v5 — terrain is the weapon. Hazard values scale with Barbed Beds
// stacks (x3 = thorns +6 cumulative). Ponds carry, walls bounce, hedges block
// escape routes, high beds grant hit, the shrine counts as a fourth sprout.
'use strict';
const TERRAIN = {
  soil:   { name: 'Soil',   hazard: 0, blocks: false, label: '' },
  thorns: { name: 'Thorns', hazard: 6, blocks: false, label: '+6' },
  pond:   { name: 'Pond',   hazard: 5, blocks: false, label: '+5', current: true },
  wall:   { name: 'Wall',   hazard: 4, blocks: true,  label: '+4', bounce: true },
  hedge:  { name: 'Hedge',  hazard: 0, blocks: true,  label: '-20 HIT', cover: 20 },
  high:   { name: 'High',   hazard: 0, blocks: false, label: 'HIGH +5', hitBonus: 5 },
  sprout: { name: 'Sprout', hazard: 0, blocks: true,  label: 'SPROUT' },
  shrine: { name: 'Shrine', hazard: 0, blocks: true,  label: 'SHRINE' },
};
function barbedBonus(boons) { return (boons.barbedBeds || 0) * 2; } // x3 stacks -> +6
function hazardValue(tileType, boons, marked) {
  const base = TERRAIN[tileType] ? TERRAIN[tileType].hazard : 0;
  if (!base) return 0;
  return base + barbedBonus(boons) + (marked ? 2 : 0) + (boons.thornChorus ? 2 : 0);
}
function thornSpreadOnDeath(state, x, y) {
  if (!state.boons.thornSpread) return null;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const [dx, dy] of dirs) {
    const t = state.tiles.find(t => t.x === x + dx && t.y === y + dy);
    if (t && t.type === 'soil') { t.type = 'thorns'; return t; }
  }
  return null;
}
function escapeRoutesBlocked(state, unit) {
  // Count blocked neighbours: funnel positioning made visible and countable.
  let blocked = 0;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const t = state.tiles.find(t => t.x === unit.x + dx && t.y === unit.y + dy);
    if (!t || TERRAIN[t.type].blocks || state.units.some(u => u.alive && u.x === unit.x + dx && u.y === unit.y + dy)) blocked++;
  }
  return blocked;
}
