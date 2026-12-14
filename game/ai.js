// Sproutguard v3 — ai.js
// Pest brains, telegraphed. At the end of every round each pest declares
// its intent — damage number and target name, shown as a red !badge on
// the board and in the battle log ("MOTHER GNAW telegraphs !5 on
// SPROUT"). When the pest phase runs, pests do exactly what they said,
// unless you shoved them out of range, snared them, or killed them.
// One pest is sometimes left alive on purpose as setup bait: its intent
// is weak, its body is a flank anchor for the boss shove.

import { manhattan, stepToward } from './pathfinding.js';

export const intentBadgePrefix = '!';

// Nearest living hero or sprout/shrine the pest can threaten.
export function telegraphedIntent(state, pest) {
  const targets = [];
  for (const hero of state.heroes) {
    if (hero.hp > 0) targets.push({ name: hero.name, x: hero.x, y: hero.y, unit: hero, kind: 'hero' });
  }
  for (const sprout of state.sprouts) {
    if (sprout.hp > 0) targets.push({ name: 'SPROUT', x: sprout.x, y: sprout.y, sprout, kind: 'sprout' });
  }
  if (state.shrine && state.shrine.hp > 0) {
    targets.push({ name: 'SHRINE', x: state.shrine.x, y: state.shrine.y, sprout: state.shrine, kind: 'shrine' });
  }
  if (!targets.length) return { damage: pest.atk, targetName: '—', target: null };
  // Bosses hunt the objective; small pests hunt whoever is close.
  targets.sort((a, b) => {
    const da = manhattan(pest.x, pest.y, a.x, a.y) - (pest.boss && a.kind !== 'hero' ? 3 : 0);
    const db = manhattan(pest.x, pest.y, b.x, b.y) - (pest.boss && b.kind !== 'hero' ? 3 : 0);
    return da - db;
  });
  const target = targets[0];
  return { damage: pest.atk, targetName: target.name, target };
}

export function refreshAllIntents(state) {
  for (const pest of state.pests) {
    if (pest.hp > 0) pest.intent = telegraphedIntent(state, pest);
  }
}

// Run one pest's activation: move toward its telegraphed target (unless
// snared), then strike if in range. Returns log lines + hit events so
// main.js can spawn damage pops and shake.
export function runPestActivation(state, pest) {
  const events = [];
  if (pest.hp <= 0) return events;
  if (!pest.intent || !pest.intent.target) pest.intent = telegraphedIntent(state, pest);
  const target = pest.intent.target;
  if (pest.snared > 0) {
    events.push({ type: 'log', text: pest.name + ' is snared — cannot move' });
    pest.snared -= 1;
  } else if (manhattan(pest.x, pest.y, target.x, target.y) > pest.range) {
    const dest = stepToward(state.grid, state.allUnits(), pest, target.x, target.y, pest.mov);
    pest.x = dest.x; pest.y = dest.y;
  }
  if (manhattan(pest.x, pest.y, target.x, target.y) <= pest.range) {
    const damage = pest.intent.damage;
    if (target.unit) {
      target.unit.hp -= damage;
      events.push({ type: 'hit', x: target.x, y: target.y, amount: damage, text: pest.name + ' hits ' + target.name + ' for ' + damage });
      if (target.unit.hp <= 0) {
        state.heroDeaths += 1;
        events.push({ type: 'log', text: target.name + ' is DOWN!' });
      }
    } else if (target.sprout) {
      target.sprout.hp -= damage;
      events.push({ type: 'hit', x: target.x, y: target.y, amount: damage, text: pest.name + ' chews ' + target.name + ' for ' + damage });
      if (target.sprout.hp <= 0) events.push({ type: 'log', text: target.name + ' destroyed!' });
    }
  } else {
    events.push({ type: 'log', text: pest.name + ' lunges short of ' + target.name });
  }
  return events;
}

export function runEnemyPhase(state) {
  const events = [];
  for (const pest of state.pests) {
    events.push(...runPestActivation(state, pest));
  }
  refreshAllIntents(state);
  return events;
}
