// ai.js — enemy turn planner: every pest telegraphs, then resolves in order.
import { telegraphIntent, resolveEnemyIntent } from './combat.js';
export function planEnemyTurn(state) {
  return state.pests.filter(p => p.hp > 0).map(p => telegraphIntent(p, state.heroes, state.sprouts));
}
export function runEnemyPhase(state, events) {
  const intents = planEnemyTurn(state);
  for (const intent of intents) {
    if (!intent) continue;
    const pest = state.pests.find(p => p.uid === intent.pestId);
    const all = [...state.heroes, ...state.pests, ...state.sprouts];
    resolveEnemyIntent(pest, intent, all, state.board, events);
  }
  for (const p of state.pests) p.stunned = false;
  return intents;
}
export function pestThreatTiles(state) {
  return planEnemyTurn(state).filter(Boolean).map(i => ({ x: i.targetX, y: i.targetY, dmg: i.dmg }));
}
export function spawnWave(stage, ascension) {
  // Deterministic wave composition from the stage number; boss on every 6th.
  const kinds = ['aphid','slug','beetle','caterpillar','snail','wasp','mole','spider','locust','grub'];
  const out = [];
  const count = stage.boss ? 3 : Math.min(3 + Math.floor(stage.stage / 2), 7);
  for (let i = 0; i < count; i++) out.push(kinds[(stage.seed + i * 3) % kinds.length]);
  return out;
}
