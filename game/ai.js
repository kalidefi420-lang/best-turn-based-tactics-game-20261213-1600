// ai.js — pest brains with perfect telegraphing. Every pest declares its
// intent (target + damage) before the player commits, then executes it:
// march on the nearest sprout or hero, chew what it reaches. Rooted pests
// skip, marked pests glow, traps and slicks punish the march.

import { reachableTiles, manhattan, nearestOf, key } from './pathfinding.js';
import { applyDamage } from './combat.js';

export function telegraphedIntent(state, pest) {
  if (pest.hp <= 0) return null;
  if (pest.rooted > 0) return { kind: 'rooted', label: 'ROOTED', target: null, damage: 0 };
  const heroes = state.units.filter((u) => u.side === 'hero' && u.hp > 0);
  const sprouts = state.board.sprouts.filter((s) => s.hp > 0);
  const heroNear = nearestOf(pest, heroes);
  const sproutNear = nearestOf(pest, sprouts);
  // Sprout-hungry kinds prefer sprouts unless a hero is much closer.
  const sproutHungry = ['snail', 'ant', 'grub', 'cater'].includes(pest.defId);
  let target = heroNear;
  let targetKind = 'hero';
  if (sproutNear && (sproutHungry || !heroNear
    || manhattan(pest, sproutNear) <= manhattan(pest, heroNear))) {
    target = sproutNear;
    targetKind = 'sprout';
  }
  if (!target) return { kind: 'wander', label: 'WANDERS', target: null, damage: 0 };
  const dist = manhattan(pest, target);
  const canReach = dist <= pest.move + 1;
  const name = targetKind === 'sprout' ? 'SPROUT' : target.name.toUpperCase();
  return {
    kind: canReach ? 'attack' : 'march',
    target, targetKind, damage: pest.atk,
    label: canReach ? `HITS ${name} ${pest.atk}` : `MARCHES TO ${name}`,
  };
}

export function refreshIntents(state) {
  for (const pest of state.units.filter((u) => u.side === 'pest')) {
    pest.intent = telegraphedIntent(state, pest);
  }
}

function stepToward(state, pest, target) {
  const reach = reachableTiles(state.board, state.units, pest, pest.move);
  let best = { x: pest.x, y: pest.y };
  let bestScore = manhattan(pest, target);
  for (const k of reach.keys()) {
    const [x, y] = k.split(',').map(Number);
    const score = manhattan({ x, y }, target);
    if (score < bestScore) { bestScore = score; best = { x, y }; }
  }
  pest.x = best.x;
  pest.y = best.y;
}

export function enemyPhase(state) {
  const events = [];
  const pests = state.units.filter((u) => u.side === 'pest' && u.hp > 0);
  for (const pest of pests) {
    if (pest.hp <= 0) continue;
    if (pest.rooted > 0) {
      pest.rooted--;
      events.push(`${pest.name} is rooted`);
      continue;
    }
    const intent = telegraphedIntent(state, pest);
    if (!intent || !intent.target) continue;
    if (manhattan(pest, intent.target) > 1) stepToward(state, pest, intent.target);
    // Traps and slicks punish the march.
    const trapIdx = state.traps.findIndex((t) => t.x === pest.x && t.y === pest.y);
    if (trapIdx >= 0) {
      const trap = state.traps.splice(trapIdx, 1)[0];
      applyDamage(state, pest, trap.power, 'spring trap', events);
      if (pest.hp <= 0) continue;
    }
    const slick = state.slicks.find((s) => s.x === pest.x && s.y === pest.y);
    if (slick) {
      const nx = pest.x + 1;
      if (!state.units.some((u) => u.hp > 0 && u.x === nx && u.y === pest.y)) {
        pest.x = nx;
        events.push(`${pest.name} slides on the slick`);
      }
    }
    if (manhattan(pest, intent.target) === 1) {
      if (intent.targetKind === 'sprout') {
        intent.target.hp = Math.max(0, intent.target.hp - pest.atk);
        events.push(`${pest.name} chews a sprout for ${pest.atk}`);
      } else if (intent.target.hp > 0) {
        applyDamage(state, intent.target, pest.atk, 'bite', events);
      }
    }
  }
  refreshIntents(state);
  return events;
}

export function dangerZoneTiles(state) {
  const danger = new Set();
  for (const pest of state.units.filter((u) => u.side === 'pest' && u.hp > 0 && !u.rooted)) {
    danger.add(key(pest.x, pest.y));
    const reach = reachableTiles(state.board, state.units, pest, pest.move);
    for (const k of reach.keys()) {
      const [x, y] = k.split(',').map(Number);
      danger.add(k);
      danger.add(key(x + 1, y)); danger.add(key(x - 1, y));
      danger.add(key(x, y + 1)); danger.add(key(x, y - 1));
    }
  }
  return danger;
}
