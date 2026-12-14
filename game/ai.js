// Sproutguard pest AI: telegraphed intent. Each pest names its target and
// damage before the enemy phase — "MOTHER GNAW telegraphs !5 on SPROUT" —
// so body-blocking, pinning and funneling pests into thorns is a plan,
// not a guess. Pinned pests stay in the hazard and take it again.
import { manhattan, unitAt } from './combat.js';
import { inBoard, blocksMovement, hazardDamageFor } from './terrain.js';
import { ALL_PESTS_WEAK_THORNS_X2 } from './pests.js';

export function telegraphEnemyIntent(state, pest) {
  const targets = [
    ...state.sprouts.filter(s => s.hp > 0).map(s => ({ ...s, kind: 'SPROUT' })),
    ...(state.shrine && state.shrine.hp > 0 ? [{ ...state.shrine, kind: 'SHRINE' }] : []),
    ...state.units.filter(u => u.side === 'hero' && u.hp > 0).map(u => ({ ...u, kind: u.name })),
  ];
  targets.sort((a, b) => manhattan(pest, a) - manhattan(pest, b));
  const t = targets[0];
  return { pest, target: t, damage: pest.atk, line: pest.name + ' telegraphs !' + pest.atk + ' on ' + (t ? t.kind : '—') };
}
export function allTelegraphs(state) {
  return state.units.filter(u => u.side === 'pest' && u.hp > 0).map(p => telegraphEnemyIntent(state, p));
}
export function dangerTiles(state) {
  const set = new Set();
  for (const p of state.units.filter(u => u.side === 'pest' && u.hp > 0)) {
    for (let y = 0; y < state.board.length; y++)
      for (let x = 0; x < state.board[0].length; x++)
        if (manhattan(p, { x, y }) <= p.mov + p.range) set.add(x + ',' + y);
  }
  return set;
}

function stepToward(state, pest, target) {
  let steps = pest.mov;
  while (steps-- > 0 && manhattan(pest, target) > pest.range) {
    const options = [[1,0],[-1,0],[0,1],[0,-1]]
      .map(([dx, dy]) => ({ x: pest.x + dx, y: pest.y + dy }))
      .filter(t => inBoard(t.x, t.y) && !blocksMovement(state.board[t.y][t.x]) &&
        !unitAt(state.units, t.x, t.y) && !state.sprouts.some(s => s.hp > 0 && s.x === t.x && s.y === t.y))
      .sort((a, b) => manhattan(a, target) - manhattan(b, target));
    if (!options.length || manhattan(options[0], target) >= manhattan(pest, target)) break;
    pest.x = options[0].x; pest.y = options[0].y;
  }
}

// Runs the whole enemy phase; returns log lines. Hazard tiles bite pests
// that end their move in them — pin them there and they pay twice.
export function runEnemyPhase(state, rng) {
  const lines = [];
  for (const pest of state.units.filter(u => u.side === 'pest' && u.hp > 0)) {
    if (pest.pinned) { lines.push(pest.name + ' is pinned in the hazard'); pest.pinned = false; }
    else {
      const intent = telegraphEnemyIntent(state, pest);
      if (intent.target) {
        stepToward(state, pest, intent.target);
        if (manhattan(pest, intent.target) <= pest.range) {
          const sprout = state.sprouts.find(s => s.hp > 0 && s.x === intent.target.x && s.y === intent.target.y);
          const hero = state.units.find(u => u.side === 'hero' && u.hp > 0 && u.x === intent.target.x && u.y === intent.target.y);
          if (sprout) { sprout.hp -= pest.atk; lines.push(pest.name + ' bites SPROUT for ' + pest.atk); }
          else if (state.shrine && state.shrine.hp > 0 && intent.target.kind === 'SHRINE' &&
                   manhattan(pest, state.shrine) <= pest.range) {
            state.shrine.hp -= pest.atk; lines.push(pest.name + ' cracks SHRINE for ' + pest.atk);
          } else if (hero) {
            const absorbed = Math.min(hero.shield || 0, pest.atk);
            hero.shield = (hero.shield || 0) - absorbed;
            hero.hp -= pest.atk - absorbed;
            lines.push(pest.name + ' hits ' + hero.name + ' for ' + (pest.atk - absorbed));
          }
        }
      }
    }
    const hz = hazardDamageFor(state.board[pest.y][pest.x], state.boons);
    if (hz && pest.hp > 0) {
      const dmg = hz * ALL_PESTS_WEAK_THORNS_X2;
      pest.hp -= dmg; state.hazard += dmg;
      lines.push(pest.name + ' ends in hazards -' + dmg);
    }
  }
  return lines;
}
