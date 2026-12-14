// Sproutguard combat: the forecast is the game. Every shove previews hit,
// crit, weapon damage and hazard damage as one readable sum —
// DMG 3 + THORNS 12 = 15, WEAK: THORNS x2, LETHAL — before you commit.
// Undo (Z) rewinds any player action; hazard damage is the win condition.
import { hazardDamageFor, terrainHitModifier, inBoard, blocksMovement, TERRAIN } from './terrain.js';
import { ALL_PESTS_WEAK_THORNS_X2, bossPhaseTwoCheck } from './pests.js';

export const BASE_HIT_85 = 85;
export const FLANK_BONUS_PLUS_15 = 15;
export const BASE_CRIT_15 = 15;

export function manhattan(a, b) { return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); }
export function unitAt(units, x, y) { return units.find(u => u.hp > 0 && u.x === x && u.y === y); }
export function flankCheck(attacker, defender, units) {
  return units.some(u => u.side === attacker.side && u.id !== attacker.id && u.hp > 0 &&
    manhattan(u, defender) === 1 && !(u.x === attacker.x && u.y === attacker.y));
}
export function shoveDistanceTiles(boons) { return 1 + (boons.longhaft || 0); }
export function critChanceFor(boons) { return BASE_CRIT_15 + (boons.keen || 0) * 10; }

// Where a shove sends the defender, and what it lands in.
export function shoveDestination(state, attacker, defender) {
  const dx = Math.sign(defender.x - attacker.x), dy = Math.sign(defender.y - attacker.y);
  const dist = shoveDistanceTiles(state.boons);
  let x = defender.x, y = defender.y, collision = null;
  for (let i = 0; i < dist; i++) {
    const nx = x + dx, ny = y + dy;
    if (!inBoard(nx, ny)) { collision = 'wall'; break; }
    const occ = unitAt(state.units, nx, ny);
    if (occ && occ.id !== defender.id) { collision = occ; break; }
    if (blocksMovement(state.board[ny][nx])) { collision = state.board[ny][nx]; x = nx; y = ny; break; }
    x = nx; y = ny;
    // A pest snags in the first hazard it enters — Long Haft reaches deeper
    // beds, it never pushes a pest clean through the thorns.
    if (hazardDamageFor(state.board[y][x], state.boons) > 0) break;
  }
  return { x, y, collision, terrain: inBoard(x, y) ? state.board[y][x] : 'wall' };
}

// The full forecast arithmetic shown on the cover: DMG + THORNS = total.
export function shoveIntoThornsForecast(state, attacker, defender, card) {
  const flank = flankCheck(attacker, defender, state.units);
  const hit = Math.max(5, Math.min(100, BASE_HIT_85 + (flank ? FLANK_BONUS_PLUS_15 : 0) +
    terrainHitModifier(state.board[attacker.y][attacker.x], state.board[defender.y][defender.x])));
  const crit = critChanceFor(state.boons);
  const dest = card.kind === 'shove' ? shoveDestination(state, attacker, defender) : null;
  let hazard = 0, hazardName = '';
  if (dest) {
    const raw = hazardDamageFor(dest.terrain, state.boons);
    if (raw) { hazard = raw * (defender.side === 'pest' ? ALL_PESTS_WEAK_THORNS_X2 : 1); hazardName = TERRAIN[dest.terrain].name; }
    if (dest.collision) { hazard += 4; hazardName = hazardName || 'COLLISION'; }
  }
  const dmg = card.kind === 'heal' || card.kind === 'guard' || card.kind === 'dash' || card.kind === 'plant' || card.kind === 'rally'
    ? 0
    : card.kind === 'strike' || card.kind === 'pin' ? card.power
    : attacker.atk + (card.power || 0);
  const total = dmg + hazard;
  return {
    attacker, defender, card, hit, crit, flank, high: state.board[attacker.y][attacker.x] === 'high',
    dmg, hazard, hazardName, total, dest,
    lethal: total >= defender.hp, counter: !dest || dest.x !== defender.x || dest.y !== defender.y ? 0 : defender.atk,
    weakThorns: hazard > 0 && defender.side === 'pest',
    bossWindow: bossPhaseTwoCheck(defender),
    sumLine: hazard ? 'DMG ' + dmg + ' + ' + hazardName + ' ' + hazard + ' = ' + total : 'DMG ' + dmg,
  };
}

export function gradeSCheck(result) {
  if (result.sproutsAlive === result.sproutsTotal && result.deaths === 0 && result.rounds <= 5) return 'S';
  if (result.sproutsAlive >= 2 && result.deaths === 0) return 'A';
  if (result.sproutsAlive >= 1) return 'B';
  return 'C';
}
export function hazardDamageWinsShare(hazard, weapon) {
  const t = hazard + weapon;
  return t ? Math.round(hazard / t * 100) : 0;
}
export function snapshotForUndo(state) {
  return JSON.stringify({ units: state.units, board: state.board, round: state.round,
    hazard: state.hazard, shoves: state.shoves, log: state.log, sprouts: state.sprouts });
}
export function restoreUndo(state, snap) {
  const s = JSON.parse(snap);
  Object.assign(state, s);
  return state;
}
