// combat.js — damage preview, knockback into hazards, intent resolution.
// The signature rule, stated plainly: SHOVE PESTS INTO THORNS FOR +4.
import { hazardDamage } from './maps.js';
import { shoveDirection, shoveLandingTile } from './pathfinding.js';
export const THORN_BONUS = 4, POND_BONUS = 3, WALL_BONUS = 2;
export function damagePreview(attacker, target, board, units, ability) {
  const dmg = ability ? ability.dmg : attacker.dmg;
  const shove = ability ? ability.shove : attacker.shove;
  const dir = shoveDirection(attacker, target);
  const land = shove > 0 ? shoveLandingTile(target, dir, shove, board, units)
                         : { x: target.x, y: target.y, steps: 0, blocked: false };
  const hazard = hazardDamage(board[land.y][land.x]);
  const wall = land.blocked && shove > 0 ? WALL_BONUS : 0;
  return { base: dmg, hazard, wall, total: dmg + hazard + wall, land, dir,
           label: hazard ? `+${board[land.y][land.x].toUpperCase()} ${hazard}` : (wall ? `+WALL ${wall}` : '') };
}
export function knockbackIntoHazard(attacker, target, board, units, ability, events) {
  const p = damagePreview(attacker, target, board, units, ability);
  target.hp -= p.total;
  events.push({ kind:'damage', x: target.x, y: target.y, amount: p.total, label: p.label });
  if (p.land.steps > 0) {
    events.push({ kind:'shove', fromX: target.x, fromY: target.y, x: p.land.x, y: p.land.y });
    target.x = p.land.x; target.y = p.land.y;
  }
  if (target.hp <= 0) events.push({ kind:'defeat', x: target.x, y: target.y, name: target.name });
  return p;
}
export function telegraphIntent(pest, heroes, sprouts) {
  // Perfect information: the pest shows its target tile and damage in advance.
  const targets = [...heroes.filter(h => h.hp > 0), ...sprouts.filter(s => s.hp > 0)];
  let best = null, bestScore = 1e9;
  for (const t of targets) {
    const d = Math.abs(t.x - pest.x) + Math.abs(t.y - pest.y);
    const score = d - (t.isSprout ? 1.5 : 0);
    if (score < bestScore) { bestScore = score; best = t; }
  }
  if (!best) return null;
  const dist = Math.abs(best.x - pest.x) + Math.abs(best.y - pest.y);
  return { pestId: pest.uid, targetX: best.x, targetY: best.y, dmg: pest.dmg,
           willHit: dist <= pest.move + pest.range, targetName: best.name };
}
export function resolveEnemyIntent(pest, intent, units, board, events) {
  if (!intent || pest.hp <= 0 || pest.stunned) return;
  const victim = units.find(u => u.hp > 0 && u.x === intent.targetX && u.y === intent.targetY);
  // Step toward the telegraphed tile, then strike it if in range.
  let steps = pest.move;
  while (steps-- > 0) {
    const dx = Math.sign(intent.targetX - pest.x), dy = Math.sign(intent.targetY - pest.y);
    const tries = Math.abs(intent.targetX - pest.x) >= Math.abs(intent.targetY - pest.y)
      ? [[dx,0],[0,dy]] : [[0,dy],[dx,0]];
    let moved = false;
    for (const [mx, my] of tries) {
      if (!mx && !my) continue;
      const nx = pest.x + mx, ny = pest.y + my;
      if (nx < 0 || ny < 0 || nx > 7 || ny > 5) continue;
      if (board[ny][nx] === 'stone' || board[ny][nx] === 'sprout') continue;
      if (units.some(u => u.hp > 0 && u.x === nx && u.y === ny)) continue;
      pest.x = nx; pest.y = ny; moved = true; break;
    }
    if (!moved) break;
    if (Math.abs(intent.targetX - pest.x) + Math.abs(intent.targetY - pest.y) <= pest.range) break;
  }
  if (victim && Math.abs(victim.x - pest.x) + Math.abs(victim.y - pest.y) <= pest.range) {
    victim.hp -= pest.dmg;
    events.push({ kind:'damage', x: victim.x, y: victim.y, amount: pest.dmg, label: pest.name });
    if (victim.hp <= 0) events.push({ kind:'defeat', x: victim.x, y: victim.y, name: victim.name });
  }
}
export function checkWinLose(heroes, pests, sprouts) {
  if (sprouts.every(s => s.hp <= 0)) return 'lose';
  if (heroes.every(h => h.hp <= 0)) return 'lose';
  if (pests.every(p => p.hp <= 0)) return 'win';
  return null;
}
