// pathfinding.js — BFS move range, attack arcs, shove lines. Perfect info.
export const BOARD_W = 8, BOARD_H = 6;
export function inBoard(x, y) { return x >= 0 && y >= 0 && x < BOARD_W && y < BOARD_H; }
export function manhattan(a, b) { return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); }
export function unitAt(units, x, y) { return units.find(u => u.hp > 0 && u.x === x && u.y === y); }
export function moveRangeTiles(unit, board, units) {
  // Breadth-first flood: stone and bodies block, thorns/pond cost extra.
  const seen = new Map(); const key = (x, y) => x + ',' + y;
  const queue = [{ x: unit.x, y: unit.y, cost: 0 }];
  seen.set(key(unit.x, unit.y), 0);
  while (queue.length) {
    const cur = queue.shift();
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const x = cur.x + dx, y = cur.y + dy;
      if (!inBoard(x, y)) continue;
      const t = board[y][x];
      if (t === 'stone' || t === 'sprout') continue;
      if (unitAt(units, x, y)) continue;
      const cost = cur.cost + ((t === 'thorns' || t === 'pond') ? 2 : 1);
      if (cost > unit.move) continue;
      if (seen.has(key(x, y)) && seen.get(key(x, y)) <= cost) continue;
      seen.set(key(x, y), cost); queue.push({ x, y, cost });
    }
  }
  seen.delete(key(unit.x, unit.y));
  return [...seen.keys()].map(k => { const [x, y] = k.split(',').map(Number); return { x, y }; });
}
export function attackRangeTiles(unit) {
  const tiles = [];
  for (let y = 0; y < BOARD_H; y++) for (let x = 0; x < BOARD_W; x++) {
    const d = Math.abs(x - unit.x) + Math.abs(y - unit.y);
    if (d >= 1 && d <= unit.range) tiles.push({ x, y });
  }
  return tiles;
}
export function shoveDirection(from, to) {
  const dx = Math.sign(to.x - from.x), dy = Math.sign(to.y - from.y);
  return Math.abs(to.x - from.x) >= Math.abs(to.y - from.y) ? { dx, dy: 0 } : { dx: 0, dy };
}
export function shoveLandingTile(target, dir, distance, board, units) {
  let { x, y } = target, steps = 0, blocked = false;
  for (let i = 0; i < distance; i++) {
    const nx = x + dir.dx, ny = y + dir.dy;
    if (!inBoard(nx, ny) || board[ny][nx] === 'stone' || unitAt(units, nx, ny)) { blocked = true; break; }
    x = nx; y = ny; steps++;
  }
  return { x, y, steps, blocked };
}
export function lineTiles(from, dir, length) {
  const out = []; let { x, y } = from;
  for (let i = 0; i < length; i++) { x += dir.dx; y += dir.dy; if (!inBoard(x, y)) break; out.push({ x, y }); }
  return out;
}
