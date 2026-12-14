// combat.js — perfect-information forecasts and the chain-shove engine.
// forecastAttack simulates the exact plan resolveAttack then applies:
// weapon damage, chain collisions, wall bounce, pond current, hazard
// landing, thorn-spread, counterattack verdict. The numbers on screen
// are the numbers that happen. Hazard damage is the game.

import {
  terrainAt, hazardDamageFor, hazardLabel, thornSpreadTile, adjacentToKind,
  BASE_HIT_CHANCE, BASE_CRIT_CHANCE, HIGH_GROUND_HIT_BONUS,
  HIGH_GROUND_DAMAGE_BONUS, FLANK_HIT_BONUS, HEDGE_COVER_HIT_PENALTY,
  CHAIN_COLLISION_DAMAGE, POND_CURRENT,
} from './terrain.js';
import { shoveVector, isFlanked, manhattan, unitAt } from './pathfinding.js';
import { ABILITIES } from './abilities.js';

export function shoveDistance(state, extra = 0) {
  return 1 + (state.boons.longHaft || 0) + extra;
}

export function critChance(state, attacker) {
  return BASE_CRIT_CHANCE + (state.boons.keenPruners || 0) * 10 + (attacker.critBonus || 0);
}

// Simulate a shove without touching state. Returns the full plan:
// who moves where, who takes collision/bounce/hazard damage, chain size.
export function simulateChainShove(state, attacker, defender, tiles) {
  const { board, units } = state;
  const dir = shoveVector(attacker, defender);
  const pos = new Map(units.filter((u) => u.hp > 0).map((u) => [u, { x: u.x, y: u.y }]));
  const chain = [defender];
  const collisions = [];
  let bounce = null;
  let stepsLeft = tiles;
  let guard = 0;
  while (stepsLeft > 0 && guard++ < 24) {
    const front = chain[chain.length - 1];
    const fp = pos.get(front);
    const nx = fp.x + dir.dx, ny = fp.y + dir.dy;
    const kind = terrainAt(board, nx, ny);
    const occupant = units.find((u) => u.hp > 0 && !chain.includes(u)
      && pos.get(u).x === nx && pos.get(u).y === ny);
    if (occupant) {
      // Chain shove: the slammed pest joins the chain, both take damage.
      collisions.push({ unit: front, amount: CHAIN_COLLISION_DAMAGE, source: 'chain' });
      collisions.push({ unit: occupant, amount: CHAIN_COLLISION_DAMAGE, source: 'chain' });
      chain.push(occupant);
      continue;
    }
    if (kind === 'hedge' || kind === 'stone' || kind === 'sprout' || kind === 'shrine') {
      bounce = { unit: front, kind, amount: hazardDamageFor(kind === 'sprout' || kind === 'shrine' ? 'hedge' : kind, state.boons, front) };
      break;
    }
    for (const u of chain) { const p = pos.get(u); p.x += dir.dx; p.y += dir.dy; }
    stepsLeft--;
  }
  // Pond current: anything ending in the pond is carried one tile east.
  const carried = [];
  for (const u of [...chain].reverse()) {
    const p = pos.get(u);
    if (terrainAt(board, p.x, p.y) !== 'pond') continue;
    const nx = p.x + POND_CURRENT.dx, ny = p.y + POND_CURRENT.dy;
    const kind = terrainAt(board, nx, ny);
    const occupied = units.some((o) => o.hp > 0 && pos.get(o).x === nx && pos.get(o).y === ny);
    if (!occupied && kind !== 'hedge' && kind !== 'stone' && kind !== 'sprout' && kind !== 'shrine') {
      p.x = nx; p.y = ny;
      carried.push(u);
    }
  }
  const hazards = [];
  for (const u of chain) {
    const p = pos.get(u);
    const kind = terrainAt(board, p.x, p.y);
    let amount = hazardDamageFor(kind, state.boons, u);
    if (amount > 0 && u.marked) amount += u.marked;
    if (amount > 0) hazards.push({ unit: u, kind, amount, label: hazardLabel(kind, state.boons, u) });
  }
  return {
    dir, chain, collisions, bounce, hazards, carried,
    chainCount: chain.length,
    finalPos: (u) => pos.get(u),
    defenderLanding: pos.get(defender),
    defenderKind: terrainAt(board, pos.get(defender).x, pos.get(defender).y),
  };
}

export function forecastAttack(state, attacker, defender, opts = {}) {
  const { board, units } = state;
  const dist = manhattan(attacker, defender);
  const ranged = dist > 1;
  const parts = [{ label: 'Base', value: BASE_HIT_CHANCE }];
  let hit = BASE_HIT_CHANCE;
  const onHigh = terrainAt(board, attacker.x, attacker.y) === 'high';
  if (onHigh) { hit += HIGH_GROUND_HIT_BONUS; parts.push({ label: 'High ground', value: HIGH_GROUND_HIT_BONUS }); }
  const flanked = isFlanked(units, attacker, defender);
  if (flanked) { hit += FLANK_HIT_BONUS; parts.push({ label: 'Flank', value: FLANK_HIT_BONUS }); }
  if (state.rallyHit) { hit += state.rallyHit; parts.push({ label: 'Rally', value: state.rallyHit }); }
  if (ranged && adjacentToKind(board, defender.x, defender.y, 'hedge')) {
    hit -= HEDGE_COVER_HIT_PENALTY;
    parts.push({ label: 'Hedge cover', value: -HEDGE_COVER_HIT_PENALTY });
  }
  hit = Math.max(5, Math.min(100, hit));
  const crit = critChance(state, attacker);
  const weapon = attacker.atk + (onHigh ? HIGH_GROUND_DAMAGE_BONUS : 0);
  const plan = ranged ? null : simulateChainShove(state, attacker, defender, shoveDistance(state, opts.extraShove || 0));
  const damageParts = [{ label: ranged ? 'Shot' : 'Shove hit', amount: weapon }];
  let chainDamage = 0, hazardDamage = 0, bounceDamage = 0;
  if (plan) {
    chainDamage = plan.collisions.filter((c) => c.unit === defender).reduce((s, c) => s + c.amount, 0);
    if (chainDamage) damageParts.push({ label: `Chain collision`, amount: chainDamage });
    const hz = plan.hazards.find((h) => h.unit === defender);
    if (hz) { hazardDamage = hz.amount; damageParts.push({ label: hz.label, amount: hz.amount }); }
    if (plan.bounce && plan.bounce.unit === defender) {
      bounceDamage = plan.bounce.amount;
      damageParts.push({ label: 'Bounce', amount: bounceDamage });
    }
  }
  const totalDamage = weapon + chainDamage + hazardDamage + bounceDamage;
  const lethal = totalDamage >= defender.hp;
  let counter = null;
  if (!lethal && plan) {
    const fp = plan.finalPos(defender);
    if (Math.abs(fp.x - attacker.x) + Math.abs(fp.y - attacker.y) === 1) {
      counter = { amount: defender.atk, label: `Counter ${defender.atk}` };
    }
  } else if (!lethal && ranged && dist <= defender.range) {
    counter = { amount: defender.atk, label: `Counter ${defender.atk}` };
  }
  const otherChainDamage = plan
    ? plan.collisions.filter((c) => c.unit !== defender).reduce((s, c) => s + c.amount, 0)
      + plan.hazards.filter((h) => h.unit !== defender).reduce((s, h) => s + h.amount, 0)
      + (plan.bounce && plan.bounce.unit !== defender ? plan.bounce.amount : 0)
    : 0;
  return {
    attacker, defender, hit, crit, parts, ranged, onHigh, flanked,
    weapon, damageParts, totalDamage, lethal, counter, plan,
    chainCount: plan ? plan.chainCount : 1,
    hazardDamage, otherChainDamage,
    critDamage: totalDamage + 2,
    shoveTiles: ranged ? 0 : shoveDistance(state, opts.extraShove || 0),
  };
}

export function applyDamage(state, unit, amount, source, events) {
  if (amount <= 0 || unit.hp <= 0) return 0;
  let dealt = amount;
  if (unit.shield > 0) {
    const absorbed = Math.min(unit.shield, dealt);
    unit.shield -= absorbed;
    dealt -= absorbed;
    if (absorbed) events.push(`${unit.name} shield absorbs ${absorbed}`);
  }
  unit.hp -= dealt;
  events.push(`${unit.name} takes ${dealt} ${source}`);
  if (unit.hp <= 0) {
    unit.hp = 0;
    events.push(`${unit.name} is composted`);
    if (unit.side === 'hero') state.stats.heroDeaths++;
    if (unit.side === 'pest' && terrainAt(state.board, unit.x, unit.y) === 'thorns') {
      const grown = thornSpreadTile(state.board, unit.x, unit.y,
        (x, y) => !!unitAt(state.units, x, y));
      if (grown) events.push('Thorn-spread: the brambles grow');
    }
  }
  return dealt;
}

export function resolveAttack(state, attacker, defender, opts = {}) {
  const fc = forecastAttack(state, attacker, defender, opts);
  const events = [];
  const roll = Math.floor(state.rng() * 100);
  attacker.acted = true;
  if (roll >= fc.hit) {
    events.push(`${attacker.name} misses ${defender.name} (${fc.hit}%)`);
    return { forecast: fc, events, hit: false };
  }
  const critRoll = Math.floor(state.rng() * 100);
  const isCrit = critRoll < fc.crit;
  applyDamage(state, defender, fc.weapon + (isCrit ? 2 : 0), isCrit ? 'CRIT' : 'hit', events);
  if (fc.plan && defender.hp > 0 || fc.plan) {
    const plan = fc.plan;
    for (const u of plan.chain) {
      const p = plan.finalPos(u);
      u.x = p.x; u.y = p.y;
    }
    state.stats.shoveCount++;
    state.stats.chainBest = Math.max(state.stats.chainBest, plan.chainCount);
    if (plan.chainCount > 1) events.push(`CHAIN SHOVE x${plan.chainCount}`);
    for (const c of plan.collisions) applyDamage(state, c.unit, c.amount, 'chain collision', events);
    if (plan.bounce) {
      state.stats.hazardDamageTotal += plan.bounce.amount;
      applyDamage(state, plan.bounce.unit, plan.bounce.amount, 'bounce', events);
    }
    for (const h of plan.hazards) {
      state.stats.hazardDamageTotal += h.amount;
      applyDamage(state, h.unit, h.amount, h.kind, events);
    }
    if (plan.carried.length) events.push('Pond current carries the pest east');
  }
  if (fc.counter && defender.hp > 0) {
    applyDamage(state, attacker, fc.counter.amount, 'counter', events);
  }
  return { forecast: fc, events, hit: true, crit: isCrit };
}

// Ability resolution by kind. Target may be a unit or a tile.
export function resolveAbility(state, hero, abilityId, target) {
  const ab = ABILITIES[abilityId];
  const events = [];
  hero.cooldowns[abilityId] = ab.cooldown;
  hero.acted = true;
  const allies = state.units.filter((u) => u.side === 'hero' && u.hp > 0);
  const pests = state.units.filter((u) => u.side === 'pest' && u.hp > 0);
  switch (ab.kind) {
    case 'shove': {
      const pest = target && target.side === 'pest' ? target
        : pests.filter((p) => manhattan(hero, p) <= 2).sort((a, b) => manhattan(hero, a) - manhattan(hero, b))[0];
      if (pest) {
        const res = resolveAttack(state, hero, pest, { extraShove: ab.power - 1 });
        events.push(`${hero.name}: ${ab.name}`, ...res.events);
      } else events.push(`${ab.name}: no pest in reach`);
      break;
    }
    case 'heal': {
      const ally = target && target.side === 'hero' ? target
        : allies.sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
      if (ally) { ally.hp = Math.min(ally.maxHp, ally.hp + ab.power); events.push(`${ab.name}: ${ally.name} +${ab.power} HP`); }
      break;
    }
    case 'shield': {
      const group = abilityId === 'wardAura' ? allies
        : abilityId === 'tuberWall' ? allies.filter((a) => manhattan(hero, a) <= 1)
        : [target && target.side === 'hero' ? target : hero];
      for (const a of group) a.shield += ab.power;
      events.push(`${ab.name}: shield +${ab.power}`);
      break;
    }
    case 'mark': {
      const pest = target && target.side === 'pest' ? target : pests[0];
      if (pest) { pest.marked = Math.max(pest.marked, ab.power); events.push(`${ab.name}: ${pest.name} marked +${ab.power} hazard`); }
      break;
    }
    case 'root': {
      const pest = target && target.side === 'pest' ? target : pests[0];
      if (pest) { pest.rooted = 1; events.push(`${ab.name}: ${pest.name} rooted`); }
      break;
    }
    case 'rally':
      state.rallyHit = Math.max(state.rallyHit || 0, ab.power);
      events.push(`${ab.name}: squad +${ab.power} hit`);
      break;
    case 'seed': {
      const tile = target && target.x !== undefined && !target.side ? target : null;
      let done = false;
      if (tile && terrainAt(state.board, tile.x, tile.y) === 'soil') {
        state.board.tiles[tile.y][tile.x] = 'thorns'; done = true;
      }
      if (!done) {
        outer: for (let y = 0; y < state.board.rows; y++) {
          for (let x = 0; x < state.board.cols; x++) {
            if (terrainAt(state.board, x, y) === 'soil' && !unitAt(state.units, x, y)
              && manhattan(hero, { x, y }) <= 3) {
              state.board.tiles[y][x] = 'thorns'; done = true; break outer;
            }
          }
        }
      }
      events.push(done ? `${ab.name}: fresh thorns grow` : `${ab.name}: no soil in reach`);
      break;
    }
    case 'pull': {
      const pest = target && target.side === 'pest' ? target
        : pests.filter((p) => manhattan(hero, p) <= 4)[0];
      if (pest) {
        for (let i = 0; i < ab.power; i++) {
          const dx = Math.sign(hero.x - pest.x), dy = Math.sign(hero.y - pest.y);
          const nx = pest.x + (Math.abs(hero.x - pest.x) >= Math.abs(hero.y - pest.y) ? dx : 0);
          const ny = pest.y + (Math.abs(hero.x - pest.x) >= Math.abs(hero.y - pest.y) ? 0 : dy);
          if (!unitAt(state.units, nx, ny) && terrainAt(state.board, nx, ny) !== 'hedge') { pest.x = nx; pest.y = ny; }
        }
        events.push(`${ab.name}: ${pest.name} dragged closer`);
      }
      break;
    }
    case 'dash':
      hero.moveBonus = (hero.moveBonus || 0) + ab.power;
      hero.moved = false;
      events.push(`${ab.name}: ${hero.name} dashes +${ab.power} move`);
      break;
    case 'splash': {
      const near = pests.filter((p) => manhattan(hero, p) <= 1);
      for (const p of near) applyDamage(state, p, ab.power, ab.name, events);
      events.push(`${ab.name}: ${near.length} pest(s) splashed`);
      break;
    }
    case 'trap':
      state.traps.push({ x: hero.x + 1, y: hero.y, power: ab.power });
      events.push(`${ab.name}: trap set east of ${hero.name}`);
      break;
    case 'slick':
      state.slicks.push({ x: hero.x + 1, y: hero.y });
      events.push(`${ab.name}: slick tile laid`);
      break;
    default:
      events.push(`${ab.name} fizzles`);
  }
  return events;
}

export function gradeSClearCheck(stats, sprouts) {
  const sproutsAlive = sprouts.filter((s) => s.hp > 0).length;
  if (stats.heroDeaths === 0 && sproutsAlive === sprouts.length && stats.hazardDamageTotal >= 40) return 'S';
  if (stats.heroDeaths <= 1 && sproutsAlive >= sprouts.length - 1 && stats.hazardDamageTotal >= 25) return 'A';
  if (sproutsAlive >= 1) return 'B';
  return 'C';
}

export function hazardMeterText(stats) {
  return `HAZARD DMG ${stats.hazardDamageTotal}`;
}

export function shoveMeterText(stats) {
  return `SHOVES ${stats.shoveCount}`;
}
