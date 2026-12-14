// Sproutguard v5 — pest AI with telegraphed intent. Pests funnel toward sprouts
// and the shrine; body-blocked lanes force them through thorn clusters. Every
// intent is shown before it happens: planning beats luck.
'use strict';
function telegraphedIntent(state, pest) {
  if (pest.pinnedRounds > 0) return { kind: 'pinned', text: 'PINNED in hazard' };
  const targets = state.sprouts.filter(s => s.hp > 0).map(s => ({ ...s, kind: 'sprout' }));
  if (state.shrine && state.shrine.hp > 0) targets.push({ ...state.shrine, kind: 'shrine' });
  const heroes = state.units.filter(u => u.alive && u.side === 'hero');
  const nearest = list => list.sort((a, b) =>
    (Math.abs(a.x - pest.x) + Math.abs(a.y - pest.y)) - (Math.abs(b.x - pest.x) + Math.abs(b.y - pest.y)))[0];
  const goal = nearest(targets.length ? targets : heroes);
  const adjacentHero = heroes.find(h => Math.abs(h.x - pest.x) + Math.abs(h.y - pest.y) === 1);
  if (adjacentHero && pest.trait !== 'muncher') return { kind: 'attack', target: adjacentHero, damage: pest.atk, text: '!' + pest.atk };
  const dist = Math.abs(goal.x - pest.x) + Math.abs(goal.y - pest.y);
  if (dist === 1) return { kind: 'attack', target: goal, damage: pest.atk, text: '!' + pest.atk + ' on ' + goal.kind.toUpperCase() };
  return { kind: 'move', target: goal, text: '-> ' + (goal.kind || 'hero').toUpperCase() };
}
function pestPathStep(state, pest, goal) {
  // Greedy step that avoids hazards when a soil lane exists; body-blocks and
  // hedges funnel pests into thorns when every lane is closed.
  const options = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => {
    const x = pest.x + dx, y = pest.y + dy;
    const tile = state.tiles.find(t => t.x === x && t.y === y);
    if (!tile || TERRAIN[tile.type].blocks) return null;
    if (state.units.some(u => u.alive && u.x === x && u.y === y)) return null;
    const dist = Math.abs(goal.x - x) + Math.abs(goal.y - y);
    const hazardCost = hazardValue(tile.type, state.boons, pest.marked) * 0.6;
    return { x, y, cost: dist + hazardCost };
  }).filter(Boolean).sort((a, b) => a.cost - b.cost);
  return options[0] || null;
}
function runPestPhase(state, rng) {
  const events = [];
  state.units.filter(u => u.alive && u.side === 'pest').forEach(pest => {
    const tick = hazardTick(state, pest); // pinned pests keep taking hazard
    if (tick) events.push({ type: 'hazardTick', unit: pest, damage: tick });
    if (pest.hp <= 0) { killUnit(state, pest, events); return; }
    const intent = telegraphedIntent(state, pest);
    if (intent.kind === 'pinned') { pest.pinnedRounds--; return; }
    if (intent.kind === 'attack') {
      const t = intent.target;
      if (t.kind === 'sprout') state.sprouts.find(s => s.x === t.x && s.y === t.y).hp -= pest.atk;
      else if (t.kind === 'shrine') state.shrine.hp -= pest.atk;
      else t.hp -= pest.atk;
      events.push({ type: 'pestAttack', unit: pest, target: t, damage: pest.atk });
      return;
    }
    for (let step = 0; step < pest.move; step++) {
      const next = pestPathStep(state, pest, intent.target);
      if (!next) break;
      pest.x = next.x; pest.y = next.y;
      const tile = state.tiles.find(t => t.x === pest.x && t.y === pest.y);
      if (tile.type === 'pond') { const c = pestPathStep(state, pest, intent.target); if (c) { pest.x = c.x; pest.y = c.y; } }
    }
    events.push({ type: 'pestMove', unit: pest });
  });
  state.units.forEach(u => { if (u.alive && u.hp <= 0) killUnit(state, u, events); });
  return events;
}
function dangerTiles(state) {
  const danger = new Set();
  state.units.filter(u => u.alive && u.side === 'pest' && !u.pinnedRounds).forEach(p => {
    for (let dx = -p.move - 1; dx <= p.move + 1; dx++) for (let dy = -p.move - 1; dy <= p.move + 1; dy++)
      if (Math.abs(dx) + Math.abs(dy) <= p.move + 1) danger.add((p.x + dx) + ',' + (p.y + dy));
  });
  return danger;
}
