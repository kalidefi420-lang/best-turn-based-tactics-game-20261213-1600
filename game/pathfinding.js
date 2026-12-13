// Sproutguard v2 — grid pathfinding and range overlays.
// Move range is a Dijkstra flood over terrain move costs; attack range is
// Manhattan distance plus the raised-bed bonus. Danger zone = every tile a
// pest can reach and hit next phase, computed from telegraphed intents.

import { GRID_W, GRID_H, moveCostAt, blocksMovement } from './terrain.js';

export function key(x, y) { return `${x},${y}`; }
export function manhattan(a, b) { return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); }
export function inGrid(x, y) { return x >= 0 && y >= 0 && x < GRID_W && y < GRID_H; }
export function neighbours(x, y) {
  return [{ x: x + 1, y }, { x: x - 1, y }, { x, y: y + 1 }, { x, y: y - 1 }]
    .filter((p) => inGrid(p.x, p.y));
}
export function occupiedKeys(units, except) {
  const set = new Set();
  for (const u of units) if (u.hp > 0 && u !== except) set.add(key(u.x, u.y));
  return set;
}

// Tiles a unit can end its move on, with the path cost to each.
export function moveRangeTiles(map, unit, units, budget) {
  const blocked = occupiedKeys(units, unit);
  const best = new Map([[key(unit.x, unit.y), 0]]);
  const queue = [{ x: unit.x, y: unit.y, cost: 0 }];
  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift();
    for (const n of neighbours(cur.x, cur.y)) {
      if (blocksMovement(map, n.x, n.y) || blocked.has(key(n.x, n.y))) continue;
      const cost = cur.cost + moveCostAt(map, n.x, n.y);
      if (cost > budget) continue;
      if (best.has(key(n.x, n.y)) && best.get(key(n.x, n.y)) <= cost) continue;
      best.set(key(n.x, n.y), cost);
      queue.push({ x: n.x, y: n.y, cost });
    }
  }
  return best;
}

// Shortest path (list of tiles) from unit to a target tile, or null.
export function findPath(map, unit, units, tx, ty, budget) {
  const blocked = occupiedKeys(units, unit);
  const prev = new Map();
  const best = new Map([[key(unit.x, unit.y), 0]]);
  const queue = [{ x: unit.x, y: unit.y, cost: 0 }];
  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift();
    if (cur.x === tx && cur.y === ty) break;
    for (const n of neighbours(cur.x, cur.y)) {
      if (blocksMovement(map, n.x, n.y) || blocked.has(key(n.x, n.y))) continue;
      const cost = cur.cost + moveCostAt(map, n.x, n.y);
      if (cost > budget) continue;
      if (best.has(key(n.x, n.y)) && best.get(key(n.x, n.y)) <= cost) continue;
      best.set(key(n.x, n.y), cost);
      prev.set(key(n.x, n.y), cur);
      queue.push({ x: n.x, y: n.y, cost });
    }
  }
  if (!best.has(key(tx, ty))) return null;
  const path = [];
  let cur = { x: tx, y: ty };
  while (cur) { path.unshift(cur); cur = prev.get(key(cur.x, cur.y)); }
  return path;
}

// Tiles inside weapon range from a position (attack overlay, distinct colour).
export function attackRangeTiles(x, y, range) {
  const tiles = [];
  for (let ty = 0; ty < GRID_H; ty++) {
    for (let tx = 0; tx < GRID_W; tx++) {
      const d = Math.abs(tx - x) + Math.abs(ty - y);
      if (d >= 1 && d <= range) tiles.push({ x: tx, y: ty });
    }
  }
  return tiles;
}

// Every tile any living pest could hit next phase: move flood + weapon range.
export function dangerZoneTiles(map, pests, units) {
  const danger = new Set();
  for (const pest of pests) {
    if (pest.hp <= 0 || pest.snared) continue;
    const reach = moveRangeTiles(map, pest, units, pest.move);
    for (const k of reach.keys()) {
      const [x, y] = k.split(',').map(Number);
      for (const t of attackRangeTiles(x, y, pest.range)) danger.add(key(t.x, t.y));
    }
  }
  return danger;
}

export function shoveDestination(map, attacker, target, tiles, units) {
  const dx = Math.sign(target.x - attacker.x);
  const dy = Math.sign(target.y - attacker.y);
  const stepX = Math.abs(target.x - attacker.x) >= Math.abs(target.y - attacker.y) ? dx : 0;
  const stepY = stepX === 0 ? dy : 0;
  let x = target.x, y = target.y, wallHit = false;
  const blocked = occupiedKeys(units, target);
  for (let i = 0; i < tiles; i++) {
    const nx = x + stepX, ny = y + stepY;
    if (!inGrid(nx, ny) || blocksMovement(map, nx, ny) || blocked.has(key(nx, ny))) {
      wallHit = true;
      break;
    }
    x = nx; y = ny;
  }
  return { x, y, wallHit, moved: Math.abs(x - target.x) + Math.abs(y - target.y) };
}
