// Sproutguard v3 — combat.js
// The forecast stack, printed in full before you commit — this panel is
// the game. Hit chance is itemised (base 85, flank +15, high ground +5,
// hedge cover -20, mark +20), crit comes from the hero + Keen Pruners,
// and the damage line shows its arithmetic: attack + hazard = total,
// with boss thorn weakness multiplying the hazard part. Hazard damage
// and shove count are tracked all stage: they are the score, the grade
// input, and the huge meter on the cover.

import { boonStackEffect } from './abilities.js';
import { terrainAt, hazardDamageForTile, coverPenaltyAt, isHighGroundAt } from './terrain.js';
import { manhattan, pushVector, shoveLanding } from './pathfinding.js';

export const BASE_HIT_CHANCE = 85;
export const FLANK_BONUS = 15;
export const HIGH_GROUND_BONUS = 5;
export const HEDGE_COVER_PENALTY = 20;
export const hazardDamageGoalForGradeS = 40;

export function highGroundBonus(grid, attacker) {
  return isHighGroundAt(grid, attacker.x, attacker.y) ? HIGH_GROUND_BONUS : 0;
}

// Flanked: another living hero stands adjacent to the defender, so the
// pest is watching two angles at once.
export function flankBonus(state, attacker, defender) {
  const allyAdjacent = state.heroes.some(
    (h) => h.hp > 0 && h.uid !== attacker.uid && manhattan(h.x, h.y, defender.x, defender.y) === 1,
  );
  return allyAdjacent ? FLANK_BONUS : 0;
}

export function coverPenalty(grid, defender) {
  return coverPenaltyAt(grid, defender.x, defender.y);
}

// Bosses tear worse in thorn beds: thorn hazard x2, other hazards normal.
export function thornWeaknessMultiplier(defender, terrainKey) {
  if (terrainKey === 'thorns' && defender.weakThorns > 1) return defender.weakThorns;
  return 1;
}

export function forecastHitChance(state, attacker, defender) {
  const flank = flankBonus(state, attacker, defender);
  const high = highGroundBonus(state.grid, attacker);
  const cover = coverPenalty(state.grid, defender);
  const mark = defender.marked || 0;
  const raw = BASE_HIT_CHANCE + flank + high - cover + mark;
  return {
    base: BASE_HIT_CHANCE, flank, high, cover, mark,
    hit: Math.max(5, Math.min(100, raw)),
  };
}

export function forecastCritChance(state, attacker) {
  const fx = boonStackEffect(state.boons);
  return Math.min(95, attacker.crit + fx.critBonus);
}

// Counterattack verdict: a surviving pest counters only if it is still
// adjacent after the shove. Shove it away (or into lethal thorns) and
// the forecast proudly reads NO COUNTER.
export function counterattackCheck(state, attacker, defender, landing, totalDamage) {
  if (totalDamage >= defender.hp) return { counters: false, reason: 'LETHAL · NO COUNTER', damage: 0 };
  if (manhattan(attacker.x, attacker.y, landing.x, landing.y) > defender.range) {
    return { counters: false, reason: 'NO COUNTER — SHOVED', damage: 0 };
  }
  return { counters: true, reason: 'COUNTER ' + defender.atk + ' DMG', damage: defender.atk };
}

// Full forecast for a shove attack: the exact object the panel renders.
export function combatForecast(state, attacker, defender) {
  const fx = boonStackEffect(state.boons);
  const hitParts = forecastHitChance(state, attacker, defender);
  const crit = forecastCritChance(state, attacker);
  const vec = pushVector(attacker, defender);
  const landing = shoveLanding(state.grid, state.allUnits(), defender, vec, fx.shoveTiles);
  // Hazard is read off the landing tile, or the wall slammed into.
  let hazardTile = { x: landing.x, y: landing.y };
  let hazard = hazardDamageForTile(state.grid, landing.x, landing.y, fx.hazardBonus);
  if (landing.slammed && landing.slammedInto && !landing.slammedInto.edge) {
    const slamHazard = hazardDamageForTile(state.grid, landing.slammedInto.x, landing.slammedInto.y, fx.hazardBonus);
    if (slamHazard > hazard) { hazard = slamHazard; hazardTile = landing.slammedInto; }
  }
  const hazardKey = terrainAt(state.grid, hazardTile.x, hazardTile.y).key;
  const weakness = thornWeaknessMultiplier(defender, hazardKey);
  const hazardTotal = hazard * weakness;
  const attackDamage = attacker.atk + fx.shoveDamageBonus;
  const total = attackDamage + hazardTotal;
  const counter = counterattackCheck(state, attacker, defender, landing, total);
  return {
    attacker, defender, ...hitParts, crit,
    attackDamage, hazard: hazardTotal, hazardKey, weakness,
    hazardLabel: hazardTotal > 0 ? terrainAt(state.grid, hazardTile.x, hazardTile.y).label : 'NO HAZARD',
    total, lethal: total >= defender.hp, counter, landing, vec,
    arithmetic: attackDamage + ' + ' + (hazardTotal > 0
      ? terrainAt(state.grid, hazardTile.x, hazardTile.y).label + ' ' + hazardTotal
      : '0') + ' = ' + total,
  };
}

// Resolve a confirmed shove. rng is a seeded function () -> [0,1) so
// playtests and advanceTime hooks stay deterministic.
export function resolveShove(state, attacker, defender, rng) {
  const forecast = combatForecast(state, attacker, defender);
  const roll = Math.floor(rng() * 100);
  const critRoll = Math.floor(rng() * 100);
  const hit = roll < forecast.hit;
  const crit = hit && critRoll < forecast.crit;
  const result = { forecast, hit, crit, damage: 0, hazardDamage: 0, killed: false, counterDamage: 0 };
  if (!hit) return result;
  result.hazardDamage = crit ? forecast.hazard * 2 : forecast.hazard;
  result.damage = forecast.attackDamage + result.hazardDamage;
  defender.hp -= result.damage;
  defender.x = forecast.landing.x;
  defender.y = forecast.landing.y;
  state.shoveCount += 1;
  state.hazardDamageTotal += result.hazardDamage;
  result.killed = defender.hp <= 0;
  if (!result.killed && forecast.counter.counters) {
    attacker.hp -= forecast.counter.damage;
    result.counterDamage = forecast.counter.damage;
  }
  return result;
}

// Grade S: nobody died, every sprout standing, and the hazard engine
// actually ran (40+ hazard damage). Shown on the victory screen with
// the quantified consequence line.
export function gradeSClearCheck(stats) {
  return stats.heroDeaths === 0
    && stats.sproutsAlive === stats.sproutsTotal
    && stats.hazardDamageTotal >= hazardDamageGoalForGradeS;
}

export function stageGrade(stats) {
  if (gradeSClearCheck(stats)) return 'S';
  if (stats.heroDeaths === 0 && stats.sproutsAlive >= stats.sproutsTotal - 1) return 'A';
  if (stats.sproutsAlive >= 1) return 'B';
  return 'C';
}
