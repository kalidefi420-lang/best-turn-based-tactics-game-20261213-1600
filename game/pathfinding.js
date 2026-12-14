// Sproutguard v3 — pathfinding.js
// Grid maths: BFS move ranges (blue tiles), attack ranges (red outlines),
// the danger zone (every tile a pest can reach + hit next round, hatched
// red), and push vectors for shoves. Angles are the game, so the push
// direction is always attacker -> defender, extended by Long Haft tiles.

import { boardCols, boardRows, terrainAt } from './terrain.js';

export function manhattan(ax, ay, bx, by) {
  return Math.abs(ax - bx) + Math.abs(ay - by);
}

export function inBoard(x, y) {
  return x >= 0 && y >= 0 && x < boardCols && y < boardRows;
}

export function unitAt(units, x, y) {
  return units.find((u) => u.hp > 0 && u.x === x && u.y === y) || null;
}

// Tiles a unit can move to this activation. Walls/sprouts/shrine block,
// other units block, hazard tiles are walkable (heroes brave them too).
export function reachableTiles(grid, units, unit) {
  const seen = new Map();
  const queue = [{ x: unit.x, y: unit.y, cost: 0 }];
  seen.set(unit.x + ',' + unit.y, 0);
  while (queue.length) {
    const cur = queue.shift();
    if (cur.cost >= unit.mov) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (!inBoard(nx, ny)) continue;
      const key = nx + ',' + ny;
      if (seen.has(key)) continue;
      if (!terrainAt(grid, nx, ny).passable) continue;
      const blocker = unitAt(units, nx, ny);
      if (blocker && blocker.uid !== unit.uid) continue;
      seen.set(key, cur.cost + 1);
      queue.push({ x: nx, y: ny, cost: cur.cost + 1 });
    }
  }
  seen.delete(unit.x + ',' + unit.y);
  return [...seen.keys()].map((k) => {
    const [x, y] = k.split(',').map(Number);
    return { x, y };
  });
}

// Attack range ring: Manhattan distance 1..range (high ground +1 handled
// by the caller passing an effective range).
export function attackRangeTiles(unit, effectiveRange) {
  const tiles = [];
  for (let y = 0; y < boardRows; y++) {
    for (let x = 0; x < boardCols; x++) {
      const d = manhattan(unit.x, unit.y, x, y);
      if (d >= 1 && d <= effectiveRange) tiles.push({ x, y });
    }
  }
  return tiles;
}

// Danger zone: union over living pests of (move range + attack range).
// Snared pests threaten only their own attack ring. This overlay is what
// "experiment with angles" looks like — stand outside the hatch or eat
// the telegraphed hit.
export function dangerZoneTiles(grid, units, pests) {
  const danger = new Set();
  for (const pest of pests) {
    if (pest.hp <= 0) continue;
    const reach = (pest.snared > 0 ? 0 : pest.mov) + pest.range;
    for (let y = 0; y < boardRows; y++) {
      for (let x = 0; x < boardCols; x++) {
        if (manhattan(pest.x, pest.y, x, y) <= reach) danger.add(x + ',' + y);
      }
    }
  }
  return danger;
}

// Push vector for a shove: sign of defender - attacker on the dominant
// axis. Ranged shoves (Cob) push directly away from the attacker.
export function pushVector(attacker, defender) {
  const dx = defender.x - attacker.x;
  const dy = defender.y - attacker.y;
  if (Math.abs(dx) >= Math.abs(dy)) return { dx: Math.sign(dx) || 1, dy: 0 };
  return { dx: 0, dy: Math.sign(dy) || 1 };
}

// Where a shove of `tiles` ends: walk the vector until blocked. Returns
// the landing tile, whether it slammed into something, and the slam tile
// (wall/sprout/unit it hit) so hazard can be read off either.
export function shoveLanding(grid, units, defender, vec, tiles) {
  let x = defender.x, y = defender.y;
  let slammedInto = null;
  for (let step = 0; step < tiles; step++) {
    const nx = x + vec.dx, ny = y + vec.dy;
    if (!inBoard(nx, ny)) { slammedInto = { x: nx, y: ny, edge: true }; break; }
    if (!terrainAt(grid, nx, ny).passable) { slammedInto = { x: nx, y: ny }; break; }
    const blocker = unitAt(units, nx, ny);
    if (blocker && blocker.uid !== defender.uid) { slammedInto = { x: nx, y: ny, unit: blocker }; break; }
    x = nx; y = ny;
  }
  return { x, y, slammed: !!slammedInto, slammedInto };
}

// Greedy step toward a target for pest AI: prefer tiles that reduce
// distance, avoid hazard tiles when a same-distance safe tile exists
// (pests learn — a little).
export function stepToward(grid, units, unit, tx, ty, steps) {
  let { x, y } = unit;
  for (let i = 0; i < steps; i++) {
    if (manhattan(x, y, tx, ty) <= unit.range) break;
    let best = null, bestScore = Infinity;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (!inBoard(nx, ny)) continue;
      if (!terrainAt(grid, nx, ny).passable) continue;
      const blocker = unitAt(units, nx, ny);
      if (blocker && blocker.uid !== unit.uid) continue;
      const hazard = terrainAt(grid, nx, ny).hazard;
      const score = manhattan(nx, ny, tx, ty) * 10 + hazard * 3;
      if (score < bestScore) { bestScore = score; best = { x: nx, y: ny }; }
    }
    if (!best) break;
    x = best.x; y = best.y;
  }
  return { x, y };
}
