// pathfinding.js — breadth-first movement over the raised beds. Hazards
// are walkable (that is the point), hedges and sprouts are not, and every
// unit blocks its tile. Also: range checks, flank geometry, shove vectors.

import { isPassable } from './terrain.js';

export const DIRS = [
  { dx: 1, dy: 0, name: 'east' },
  { dx: -1, dy: 0, name: 'west' },
  { dx: 0, dy: 1, name: 'south' },
  { dx: 0, dy: -1, name: 'north' },
];

export function key(x, y) { return `${x},${y}`; }
export function manhattan(a, b) { return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); }
export function sameTile(a, b) { return a.x === b.x && a.y === b.y; }

export function unitAt(units, x, y) {
  return units.find((u) => u.hp > 0 && u.x === x && u.y === y) || null;
}

export function reachableTiles(board, units, unit, movePoints) {
  const blocked = new Set(
    units.filter((u) => u.hp > 0 && u !== unit).map((u) => key(u.x, u.y)),
  );
  const dist = new Map([[key(unit.x, unit.y), 0]]);
  const queue = [{ x: unit.x, y: unit.y, d: 0 }];
  while (queue.length) {
    const cur = queue.shift();
    if (cur.d >= movePoints) continue;
    for (const { dx, dy } of DIRS) {
      const nx = cur.x + dx, ny = cur.y + dy;
      const k = key(nx, ny);
      if (dist.has(k) || blocked.has(k)) continue;
      if (!isPassable(board, nx, ny)) continue;
      dist.set(k, cur.d + 1);
      queue.push({ x: nx, y: ny, d: cur.d + 1 });
    }
  }
  dist.delete(key(unit.x, unit.y));
  return dist;
}

export function pathTo(board, units, unit, tx, ty, movePoints) {
  const blocked = new Set(
    units.filter((u) => u.hp > 0 && u !== unit).map((u) => key(u.x, u.y)),
  );
  const prev = new Map([[key(unit.x, unit.y), null]]);
  const queue = [{ x: unit.x, y: unit.y, d: 0 }];
  while (queue.length) {
    const cur = queue.shift();
    if (cur.x === tx && cur.y === ty) {
      const path = [];
      let k = key(tx, ty);
      while (k) { const [x, y] = k.split(',').map(Number); path.unshift({ x, y }); k = prev.get(k); }
      return path.slice(1);
    }
    if (cur.d >= movePoints) continue;
    for (const { dx, dy } of DIRS) {
      const nx = cur.x + dx, ny = cur.y + dy;
      const k = key(nx, ny);
      if (prev.has(k) || blocked.has(k) || !isPassable(board, nx, ny)) continue;
      prev.set(k, key(cur.x, cur.y));
      queue.push({ x: nx, y: ny, d: cur.d + 1 });
    }
  }
  return null;
}

// The push vector from attacker to defender, snapped to the dominant axis.
export function shoveVector(attacker, defender) {
  const dx = defender.x - attacker.x;
  const dy = defender.y - attacker.y;
  if (Math.abs(dx) >= Math.abs(dy)) return { dx: Math.sign(dx) || 1, dy: 0 };
  return { dx: 0, dy: Math.sign(dy) || 1 };
}

// Flanked: an ally of the attacker stands beside the defender too.
export function isFlanked(units, attacker, defender) {
  return units.some((u) => u.hp > 0 && u !== attacker && u.side === attacker.side
    && manhattan(u, defender) === 1);
}

export function tilesInRange(board, unit, range) {
  const out = [];
  for (let y = 0; y < board.rows; y++) {
    for (let x = 0; x < board.cols; x++) {
      const d = Math.abs(x - unit.x) + Math.abs(y - unit.y);
      if (d >= 1 && d <= range) out.push({ x, y });
    }
  }
  return out;
}

export function nearestOf(unit, candidates) {
  let best = null, bestD = Infinity;
  for (const c of candidates) {
    const d = manhattan(unit, c);
    if (d < bestD) { bestD = d; best = c; }
  }
  return best;
}
