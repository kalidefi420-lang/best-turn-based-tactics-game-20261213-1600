// Sproutguard v5 — combat forecast and resolution. Every shove is forecast
// before it lands: hit stack (base + high + flank), crit spike, chain links,
// hazard landing, boss thorn weakness x2, pin holding the target in hazard.
'use strict';
let hazardDamageTotal = 0, shoveCountTotal = 0, chainBest = 0;
function flankBonus(state, attacker, target) {
  const allies = state.units.filter(u => u.alive && u.side === 'hero' && u !== attacker &&
    Math.abs(u.x - target.x) + Math.abs(u.y - target.y) === 1);
  return allies.length ? 15 : 0;
}
function hitChance(state, attacker, target) {
  const tile = state.tiles.find(t => t.x === attacker.x && t.y === attacker.y);
  const high = tile && tile.type === 'high' ? 5 : 0;
  const hedge = state.tiles.find(t => t.x === target.x && t.y === target.y);
  const cover = hedge && hedge.type === 'hedge' ? 20 : 0;
  const rally = state.rallyRound === state.round ? 5 : 0;
  return { total: Math.max(5, Math.min(100, 85 + high + flankBonus(state, attacker, target) + rally - cover)),
           high, flank: flankBonus(state, attacker, target), cover };
}
function critChance(state) {
  return 15 + (state.boons.keenPruners || 0) * 10 + (state.critFocusRound === state.round ? 20 : 0);
}
// Simulate a shove: returns landing tile, chain victims, hazard arithmetic.
function simulateShove(state, attacker, target, dir, pushTiles) {
  let x = target.x, y = target.y, chain = [], bounce = 0, pondCarry = 0;
  const occupied = (cx, cy, self) => state.units.find(u => u.alive && u !== self && u.x === cx && u.y === cy);
  for (let step = 0; step < pushTiles; step++) {
    const nx = x + dir.x, ny = y + dir.y;
    if (nx < 0 || ny < 0 || nx >= GRID_W || ny >= GRID_H) { bounce = 4 + barbedBonus(state.boons); break; }
    const tile = state.tiles.find(t => t.x === nx && t.y === ny);
    const victim = occupied(nx, ny, target);
    if (victim && victim.side === 'pest') { chain.push(victim); x = nx; y = ny; continue; }
    if (victim || (tile && TERRAIN[tile.type].blocks && tile.type !== 'wall')) break;
    if (tile && tile.type === 'wall') { bounce = 4 + barbedBonus(state.boons); break; }
    x = nx; y = ny;
    if (tile && tile.type === 'pond') { // current carries +1 tile downstream
      const cx = x + dir.x, cy = y + dir.y;
      if (cx >= 0 && cx < GRID_W && cy >= 0 && cy < GRID_H && !occupied(cx, cy, target)) { x = cx; y = cy; pondCarry = 1; }
    }
  }
  const landing = state.tiles.find(t => t.x === x && t.y === y);
  const weak = landing && landing.type === 'thorns' ? (target.weakThorns || 1) : 1;
  const hazard = hazardValue(landing ? landing.type : 'soil', state.boons, target.marked) * weak;
  const chainDamage = chain.length * (2 + (state.boons.chainLinks || 0));
  return { landX: x, landY: y, landingType: landing ? landing.type : 'soil',
           chain, chainDamage, bounce, pondCarry, hazard, weak };
}
function forecastShove(state, attacker, target, ability) {
  const dir = { x: Math.sign(target.x - attacker.x), y: Math.sign(target.y - attacker.y) };
  if (dir.x && dir.y) dir.y = 0;
  const push = attacker.shoveTiles + (state.boons.longHaft || 0) + (ability.id === 'longLunge' ? 1 : 0);
  const sim = simulateShove(state, attacker, target, dir, push);
  const hit = hitChance(state, attacker, target);
  const crit = critChance(state);
  const hitDamage = attacker.atk + (ability.id === 'shoulderCheck' ? 2 : 0);
  const critSpike = Math.round((hitDamage + sim.hazard) * 0.5); // crit spikes hazard too
  const total = hitDamage + sim.chainDamage + sim.bounce + sim.hazard;
  const counter = sim.landX === target.x && sim.landY === target.y ? target.atk : 0;
  return { dir, push, sim, hit, crit, hitDamage, critSpike, total,
           critTotal: total + critSpike, lethal: total >= target.hp, counter,
           phaseWindow: bossPhaseWindow(target) };
}
function applyShove(state, attacker, target, ability, rng) {
  const f = forecastShove(state, attacker, target, ability);
  shoveCountTotal++;
  const events = [];
  if (rng() * 100 >= f.hit.total) { events.push({ type: 'miss', unit: target }); return { f, events }; }
  const crit = rng() * 100 < f.crit;
  target.x = f.sim.landX; target.y = f.sim.landY;
  let damage = f.hitDamage + f.sim.chainDamage + f.sim.bounce + f.sim.hazard + (crit ? f.critSpike : 0);
  target.hp -= damage;
  hazardDamageTotal += f.sim.hazard + f.sim.bounce + (crit ? Math.round(f.sim.hazard * 0.5) : 0);
  f.sim.chain.forEach(v => { v.hp -= 2 + (state.boons.chainLinks || 0); if (v.hp <= 0) killUnit(state, v, events); });
  if (f.sim.chain.length) chainBest = Math.max(chainBest, f.sim.chain.length + 1);
  events.push({ type: crit ? 'critShove' : 'shove', unit: target, damage, hazard: f.sim.hazard, chain: f.sim.chain.length });
  if (target.hp <= 0) killUnit(state, target, events);
  else if (bossPhaseWindow(target)) { target.phaseTwoDone = true; events.push({ type: 'bossPhase', unit: target }); }
  return { f, events, crit };
}
function pinSnare(state, attacker, target) {
  target.pinnedRounds = 1 + (state.boons.pinMastery || 0);
  const tile = state.tiles.find(t => t.x === target.x && t.y === target.y);
  const hazard = hazardValue(tile.type, state.boons, target.marked) * (tile.type === 'thorns' ? (target.weakThorns || 1) : 1);
  return { pinned: true, hazardPerRound: hazard, escapeBlocked: escapeRoutesBlocked(state, target) };
}
function hazardTick(state, unit) {
  const tile = state.tiles.find(t => t.x === unit.x && t.y === unit.y);
  const dmg = hazardValue(tile.type, state.boons, unit.marked) * (tile.type === 'thorns' ? (unit.weakThorns || 1) : 1);
  if (dmg > 0) { unit.hp -= dmg; hazardDamageTotal += dmg; }
  return dmg;
}
function killUnit(state, unit, events) {
  unit.alive = false; unit.hp = 0;
  const tile = state.tiles.find(t => t.x === unit.x && t.y === unit.y);
  if (tile && tile.type === 'thorns') thornSpreadOnDeath(state, unit.x, unit.y);
  events.push({ type: 'death', unit });
}
function gradeStage(state) {
  const sproutsAlive = state.sprouts.filter(s => s.hp > 0).length;
  const shrineAlive = !state.shrine || state.shrine.hp > 0;
  const deaths = state.units.filter(u => u.side === 'hero' && !u.alive).length;
  let score = sproutsAlive * 30 + (shrineAlive ? 10 : 0) - deaths * 25 +
    Math.min(20, hazardDamageTotal / 5) - Math.max(0, state.round - state.parRounds) * 4;
  const grade = score >= 95 ? 'S' : score >= 80 ? 'A' : score >= 65 ? 'B' : score >= 50 ? 'C' : 'D';
  return { grade, score: Math.round(score), sproutsAlive, shrineAlive, deaths };
}
