// Sproutguard v2 — combat forecasts, printed before every swing.
// forecastHitChance itemises base / flank / cover / high ground so the panel
// can show its arithmetic; counterattackCheck explains itself ("no counter —
// shoved out of range"); hazard damage is added on top, never hidden.

import { coverModifierAt, hazardBonusAt, hazardNameAt, highGroundHitBonus, highGroundRangeBonus, terrainKindAt } from './terrain.js';
import { manhattan, shoveDestination } from './pathfinding.js';
import { pestHazardTaken } from './enemies.js';
import { hazardBonusWithBoons, critChanceWithBoons } from './abilities.js';

export const BASE_HIT_CHANCE = 85;
export const FLANK_HIT_BONUS = 15;
export const HIGH_GROUND_HIT_BONUS = 5;
export const HEDGE_COVER_PENALTY = -20;

export function flankBonus(map, attacker, target, allies) {
  // Flanking: another ally stands adjacent to the target, splitting its guard.
  return allies.some((a) => a.hp > 0 && a !== attacker &&
    Math.abs(a.x - target.x) + Math.abs(a.y - target.y) === 1)
    ? FLANK_HIT_BONUS : 0;
}

export function forecastHitChance(map, attacker, target, allies, opts = {}) {
  const parts = [{ label: 'BASE', value: BASE_HIT_CHANCE }];
  const flank = opts.forceFlank ? FLANK_HIT_BONUS : flankBonus(map, attacker, target, allies);
  if (flank) parts.push({ label: 'FLANK', value: flank });
  const high = highGroundHitBonus(map, attacker.x, attacker.y);
  if (high) parts.push({ label: 'HIGH GROUND', value: high });
  const cover = opts.ignoreCover ? 0 : coverModifierAt(map, target.x, target.y);
  if (cover) parts.push({ label: 'HEDGE COVER', value: cover });
  if (target.marked) parts.push({ label: 'MARKED', value: 10 });
  const total = opts.cannotMiss ? 100
    : Math.max(5, Math.min(100, parts.reduce((s, p) => s + p.value, 0)));
  return { total, parts };
}

export function forecastCritChance(attacker, boons, opts = {}) {
  const base = critChanceWithBoons(attacker.crit || 10, boons);
  return opts.doubleCrit ? Math.min(90, base * 2) : base;
}

export function effectiveRange(map, attacker) {
  return attacker.range + highGroundRangeBonus(map, attacker.x, attacker.y);
}

export function counterattackCheck(map, attacker, target, shoveTiles, units) {
  if (target.hp <= 0) return { can: false, reason: 'NO COUNTER — TARGET DOWN' };
  const dest = shoveDestination(map, attacker, target, shoveTiles, units);
  const distAfter = manhattan(attacker, dest);
  if (distAfter > target.range) {
    return { can: false, reason: 'NO COUNTER — SHOVED OUT OF RANGE', dest };
  }
  if (target.snared) return { can: false, reason: 'NO COUNTER — SNARED', dest };
  return { can: true, reason: `COUNTER ${target.atk} DMG`, dest };
}

// Full forecast object the UI panel renders: hit, crit, damage arithmetic
// ("3 + THORNS 4 = 7"), counter verdict, and where the shove lands.
export function combatForecast(map, attacker, target, allies, units, boons, opts = {}) {
  const power = opts.power ?? attacker.atk;
  const shoveTiles = opts.shove ?? attacker.shove ?? 1;
  const dest = shoveDestination(map, attacker, target, shoveTiles, units);
  let hazard = 0, hazardName = '';
  if (dest.wallHit) { hazard = 2; hazardName = 'WALL'; }
  const landed = hazardBonusAt(map, dest.x, dest.y);
  if (landed > hazard) { hazard = landed; hazardName = hazardNameAt(map, dest.x, dest.y); }
  if (target.pestId) {
    const kind = hazardName === 'THORNS' ? 'thorns' : hazardName === 'POND' ? 'pond' : 'wall';
    hazard = Math.round(hazard * pestHazardTaken(target, kind));
  }
  hazard = hazard > 0 ? hazardBonusWithBoons(hazard, boons) : 0;
  const hit = forecastHitChance(map, attacker, target, allies, opts);
  const crit = forecastCritChance(attacker, boons, opts);
  const counter = counterattackCheck(map, attacker, target, shoveTiles, units);
  const total = power + hazard;
  return {
    hit: hit.total, hitParts: hit.parts, crit,
    power, hazard, hazardName, total,
    damageLine: hazard > 0 ? `${power} + ${hazardName} ${hazard} = ${total}` : `${power} DMG`,
    critTotal: total * 2,
    counter, dest,
    kills: total >= target.hp,
    terrainUnderTarget: terrainKindAt(map, target.x, target.y),
  };
}

export function rollHit(rng, forecast) { return rng() * 100 < forecast.hit; }
export function rollCrit(rng, forecast) { return rng() * 100 < forecast.crit; }

export function applyDamage(target, amount, opts = {}) {
  let dealt = amount;
  if (target.guarding && !opts.ignoreGuard) dealt = Math.ceil(dealt / 2);
  if (target.marked && opts.fromHero) dealt += 2;
  target.hp = Math.max(0, target.hp - dealt);
  return dealt;
}

export function thornsReflectDamage(unit) {
  return unit.thornVeil ? 3 : 0;
}
export function gradeForRun(roundsUsed, roundLimit, sproutsSaved, sproutsTotal, heroesDown) {
  let score = 100 - roundsUsed * 4 - (sproutsTotal - sproutsSaved) * 18 - heroesDown * 12;
  if (roundsUsed <= Math.ceil(roundLimit / 2)) score += 10;
  return score >= 85 ? 'S' : score >= 70 ? 'A' : score >= 50 ? 'B' : 'C';
}
