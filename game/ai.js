// Sproutguard v2 — pest AI with perfect information.
// telegraphedIntent computes, at the end of the pest phase, exactly what each
// pest will do next: the tile it will move to and the damage it will deal,
// shown as a "!n" badge. The player phase is about breaking those intents —
// shove the pest, snare it, or step out of the danger zone.

import { manhattan, moveRangeTiles, key } from './pathfinding.js';

export function intentBadgeText(intent) {
  return intent ? `!${intent.damage}` : '';
}
export function intentTargetKind(pest) {
  if (pest.behaviour === 'sprout-eater') return 'sprout';
  if (pest.behaviour === 'shrine-breaker') return 'shrine';
  return 'hero';
}
export function chooseIntentTarget(pest, heroes, sprouts) {
  const kind = intentTargetKind(pest);
  let pool = [];
  if (kind === 'sprout') pool = sprouts.filter((s) => s.hp > 0 && s.kind === 'sprout');
  if (kind === 'shrine') pool = sprouts.filter((s) => s.hp > 0 && s.kind === 'shrine');
  if (pool.length === 0) pool = sprouts.filter((s) => s.hp > 0);
  if (kind === 'hero' || pool.length === 0) {
    const taunting = heroes.find((h) => h.hp > 0 && h.taunting);
    if (taunting) return taunting;
    pool = heroes.filter((h) => h.hp > 0);
  }
  pool = [...pool].sort((a, b) => manhattan(pest, a) - manhattan(pest, b));
  return pool[0] || null;
}

// Where the pest will stand and what it will hit, given the board right now.
export function telegraphedIntent(map, pest, heroes, sprouts, units) {
  if (pest.hp <= 0) return null;
  if (pest.snared) return { pest, damage: 0, target: null, moveTo: { x: pest.x, y: pest.y }, snared: true, text: 'SNARED' };
  const target = chooseIntentTarget(pest, heroes, sprouts);
  if (!target) return null;
  const reach = moveRangeTiles(map, pest, units, pest.move);
  let best = { x: pest.x, y: pest.y };
  let bestScore = Infinity;
  for (const k of reach.keys()) {
    const [x, y] = k.split(',').map(Number);
    const dist = Math.abs(x - target.x) + Math.abs(y - target.y);
    const canHit = dist <= pest.range && dist >= 1;
    const score = canHit ? dist - 100 : dist;
    if (score < bestScore) { bestScore = score; best = { x, y }; }
  }
  const distAfter = Math.abs(best.x - target.x) + Math.abs(best.y - target.y);
  const willHit = distAfter <= pest.range && distAfter >= 1;
  return {
    pest, target, moveTo: best,
    damage: willHit ? pest.atk : 0,
    text: willHit ? `!${pest.atk}` : 'MOVES',
  };
}

export function allTelegraphedIntents(map, pests, heroes, sprouts, units) {
  return pests.filter((p) => p.hp > 0)
    .map((p) => telegraphedIntent(map, p, heroes, sprouts, units))
    .filter(Boolean);
}

export function intentThreatensSprout(intent) {
  return intent && intent.target && intent.target.kind !== undefined && intent.damage > 0;
}
export function totalTelegraphedDamage(intents) {
  return intents.reduce((s, i) => s + (i.damage || 0), 0);
}
export function dangerTileKeys(intents) {
  const set = new Set();
  for (const i of intents) if (i.moveTo) set.add(key(i.moveTo.x, i.moveTo.y));
  return set;
}
