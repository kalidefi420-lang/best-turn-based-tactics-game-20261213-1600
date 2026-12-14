// main.js — Sproutguard game loop and input. Turn-based tactics where
// hazard damage is the game: move on blue, forecast the shove, chain
// pests into thorns and ponds, draft stacking boons, climb ascension.
// Mouse + keyboard, undo for angle experiments, campaign save, staged
// screenshot states (?shot=cover|boon|squad|victory) and an automated
// full-stage playtest (?playtest=1) that reports into the DOM.

import { drawAll, hitRegions } from './ui.js';
import { LAYOUT } from './art.js';
import { buildBoard, spawnSlots, STAGES } from './maps.js';
import { makeHero, DEFAULT_SQUAD } from './units.js';
import { makePest } from './enemies.js';
import { forecastAttack, resolveAttack, resolveAbility, gradeSClearCheck } from './combat.js';
import { enemyPhase, refreshIntents, dangerZoneTiles } from './ai.js';
import { reachableTiles, manhattan, unitAt } from './pathfinding.js';
import { ABILITIES, BOONS, emptyBoons } from './abilities.js';
import { loadCampaign, saveCampaign, recordStageClear } from './save.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = LAYOUT.W;
canvas.height = LAYOUT.H;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const state = {
  screen: 'battle', phase: 'player', stageIndex: 0, ascension: 0, round: 1,
  board: null, units: [], boons: emptyBoons(), campaign: loadCampaign(),
  stats: freshStats(), log: [], selected: null, forecast: null,
  reachable: null, dangerOn: false, dangerTiles: null, rallyHit: 0,
  traps: [], slicks: [], undoStack: [], pendingAbility: null,
  boonChoices: [], grade: null, defeatReason: '', message: '',
  cursor: { x: 0, y: 3 }, rng: mulberry32(12345), rngSeed: 12345,
};

function freshStats() {
  return { hazardDamageTotal: 0, shoveCount: 0, chainBest: 0, heroDeaths: 0 };
}

function log(...lines) {
  for (const ln of lines) if (ln) state.log.push(ln);
  state.log = state.log.slice(-30);
}

export function setupStage(stageIndex, ascension, boons, squadIds) {
  state.stageIndex = stageIndex;
  state.ascension = ascension;
  state.boons = { ...emptyBoons(), ...boons };
  state.board = buildBoard(stageIndex);
  for (const sprout of state.board.sprouts) {
    sprout.maxHp += state.boons.deepRoots * 2;
    sprout.hp = sprout.maxHp;
  }
  const def = STAGES[stageIndex];
  const heroSlots = spawnSlots(state.board, 'hero', squadIds.length);
  const pestIds = [...def.pests];
  if (ascension >= 4) pestIds.push('aphid');
  const pestSlots = spawnSlots(state.board, 'pest', pestIds.length);
  state.units = [
    ...squadIds.map((id, i) => {
      const hero = makeHero(id, heroSlots[i].x, heroSlots[i].y);
      hero.maxHp += state.boons.thickRind * 2;
      hero.hp = hero.maxHp;
      hero.move += state.boons.swiftBoots;
      return hero;
    }),
    ...pestIds.map((id, i) => makePest(id, pestSlots[i].x, pestSlots[i].y, ascension)),
  ];
  state.round = 1;
  state.phase = 'player';
  state.screen = 'battle';
  state.stats = freshStats();
  state.rallyHit = 0;
  state.traps = [];
  state.slicks = [];
  state.undoStack = [];
  state.forecast = null;
  state.pendingAbility = null;
  state.rngSeed = 1000 + stageIndex * 7919 + ascension * 104729;
  state.rng = mulberry32(state.rngSeed);
  state.selected = state.units.find((u) => u.side === 'hero');
  refreshReachable();
  refreshIntents(state);
  log(`Stage ${def.number}: ${def.name}. ${def.objective}`);
  return state;
}

function refreshReachable() {
  const u = state.selected;
  state.reachable = u && u.side === 'hero' && !u.moved
    ? reachableTiles(state.board, state.units, u, u.move + (u.moveBonus || 0))
    : null;
}

function snapshot() {
  return JSON.stringify({
    units: state.units, tiles: state.board.tiles, sprouts: state.board.sprouts,
    stats: state.stats, round: state.round, rallyHit: state.rallyHit,
    traps: state.traps, slicks: state.slicks, log: state.log,
    selectedName: state.selected ? state.selected.name : null,
  });
}

function pushUndo() {
  state.undoStack.push(snapshot());
  if (state.undoStack.length > 40) state.undoStack.shift();
}

export function undoTurn() {
  const snap = state.undoStack.pop();
  if (!snap) { state.message = 'Nothing to undo.'; return false; }
  const data = JSON.parse(snap);
  state.units = data.units;
  state.board.tiles = data.tiles;
  state.board.sprouts = data.sprouts;
  state.stats = data.stats;
  state.round = data.round;
  state.rallyHit = data.rallyHit;
  state.traps = data.traps;
  state.slicks = data.slicks;
  state.log = data.log;
  state.selected = state.units.find((u) => u.name === data.selectedName && u.side === 'hero')
    || state.units.find((u) => u.side === 'hero' && u.hp > 0);
  state.forecast = null;
  state.screen = 'battle';
  refreshReachable();
  refreshIntents(state);
  log('Undo — try a better angle.');
  return true;
}

function checkEnd() {
  const pestsAlive = state.units.some((u) => u.side === 'pest' && u.hp > 0);
  const heroesAlive = state.units.some((u) => u.side === 'hero' && u.hp > 0);
  const sproutsAlive = state.board.sprouts.some((s) => s.hp > 0);
  if (!pestsAlive) {
    state.grade = gradeSClearCheck(state.stats, state.board.sprouts);
    state.screen = 'victory';
    recordStageClear(state.campaign, state.stageIndex, state.grade, state.stats);
    log(`Bed cleared — Grade ${state.grade}. Hazard dealt ${state.stats.hazardDamageTotal}.`);
    return true;
  }
  if (!heroesAlive || !sproutsAlive) {
    state.screen = 'defeat';
    state.defeatReason = !sproutsAlive
      ? 'Every sprout was chewed. Guard the beds.'
      : 'The Sproutguard falls. The pests take the garden.';
    return true;
  }
  return false;
}

export function endTurn() {
  if (state.screen !== 'battle') return;
  state.forecast = null;
  state.phase = 'enemy';
  log('— Pests move —');
  log(...enemyPhase(state));
  if (checkEnd()) return;
  state.round++;
  state.rallyHit = 0;
  for (const hero of state.units.filter((u) => u.side === 'hero')) {
    hero.moved = false;
    hero.acted = false;
    hero.moveBonus = 0;
    for (const k of Object.keys(hero.cooldowns)) {
      if (hero.cooldowns[k] > 0) hero.cooldowns[k]--;
    }
  }
  state.phase = 'player';
  state.selected = state.units.find((u) => u.side === 'hero' && u.hp > 0 && !u.acted)
    || state.units.find((u) => u.side === 'hero' && u.hp > 0);
  refreshReachable();
  refreshIntents(state);
  log(`Round ${state.round}. Your move.`);
}

function draftBoons() {
  const order = Object.keys(BOONS).sort((a, b) => BOONS[a].priority - BOONS[b].priority);
  const start = (state.stageIndex * 1) % 3;
  state.boonChoices = [order[start % order.length], order[(start + 1) % order.length], order[(start + 2) % order.length]];
  if (state.stageIndex < 6) state.boonChoices = ['barbedBeds', 'longHaft', 'keenPruners'];
  state.screen = 'boon';
}

export function pickBoon(boonId) {
  state.boons[boonId] = (state.boons[boonId] || 0) + 1;
  state.campaign.boons = { ...state.boons };
  saveCampaign(state.campaign);
  log(`Boon drafted: ${BOONS[boonId].name} x${state.boons[boonId]}.`);
  const next = state.stageIndex + 1;
  if (next >= 30) {
    state.campaign.ascensionUnlocked = Math.min(5, state.campaign.ascensionUnlocked + 1);
    state.campaign.ascension = state.campaign.ascensionUnlocked;
    saveCampaign(state.campaign);
    setupStage(0, state.campaign.ascension, state.boons, state.campaign.squad);
    log(`Campaign clear! Ascension ${state.ascension} begins.`);
  } else {
    setupStage(next, state.ascension, state.boons, state.campaign.squad);
  }
}

function doAttack(attacker, defender) {
  pushUndo();
  const res = resolveAttack(state, attacker, defender);
  log(...res.events);
  state.forecast = null;
  if (!checkEnd()) {
    refreshReachable();
    refreshIntents(state);
  }
}

function doAbility(hero, abilityId, target) {
  pushUndo();
  log(...resolveAbility(state, hero, abilityId, target));
  state.pendingAbility = null;
  state.forecast = null;
  if (!checkEnd()) {
    refreshReachable();
    refreshIntents(state);
  }
}

function handleButton(id) {
  if (id === 'undo') undoTurn();
  else if (id === 'danger') {
    state.dangerOn = !state.dangerOn;
    state.dangerTiles = state.dangerOn ? dangerZoneTiles(state) : null;
  } else if (id === 'squad' || id === 'close-squad') {
    state.screen = state.screen === 'squad' ? 'battle' : 'squad';
  } else if (id === 'endturn') endTurn();
  else if (id === 'victory-next') draftBoons();
  else if (id === 'restart') {
    setupStage(state.stageIndex, state.ascension, state.boons, state.campaign.squad);
  } else if (id.startsWith('boon-')) pickBoon(id.slice(5));
  else if (id === 'card-shove') {
    state.message = 'Click a pest in red range, then click again to shove.';
  } else if (id.startsWith('card-')) {
    const abilityId = id.slice(5);
    const ab = ABILITIES[abilityId];
    if (!state.selected || state.selected.acted) return;
    if (['rally', 'dash', 'splash', 'trap', 'slick'].includes(ab.kind)
      || (ab.kind === 'shield' && ['rindGuard', 'tuberWall', 'wardAura', 'braceWall', 'starchSkin'].includes(abilityId))) {
      doAbility(state.selected, abilityId, state.selected);
    } else {
      state.pendingAbility = abilityId;
      state.message = `${ab.name}: click a target.`;
    }
  }
  draw();
}

function handleTile(x, y) {
  if (state.screen !== 'battle' || state.phase !== 'player') return;
  const clicked = unitAt(state.units, x, y);
  if (state.pendingAbility && state.selected) {
    const ab = ABILITIES[state.pendingAbility];
    if (ab.kind === 'seed' && !clicked) { doAbility(state.selected, state.pendingAbility, { x, y }); draw(); return; }
    if (clicked) { doAbility(state.selected, state.pendingAbility, clicked); draw(); return; }
    state.pendingAbility = null;
  }
  if (clicked && clicked.side === 'hero') {
    state.selected = clicked;
    state.forecast = null;
    refreshReachable();
    draw();
    return;
  }
  const hero = state.selected;
  if (!hero || hero.acted) { draw(); return; }
  if (clicked && clicked.side === 'pest') {
    const d = manhattan(hero, clicked);
    if (d >= 1 && d <= hero.range) {
      if (state.forecast && state.forecast.defender === clicked && state.forecast.attacker === hero) {
        doAttack(hero, clicked);
      } else {
        state.forecast = forecastAttack(state, hero, clicked);
        log(`Forecast: ${hero.name} → ${clicked.name} ${state.forecast.hit}% for ${state.forecast.totalDamage}${state.forecast.lethal ? ' LETHAL' : ''}. Click again to shove.`);
      }
    } else {
      state.message = `${clicked.name} is out of range (${hero.range}). Move closer.`;
    }
    draw();
    return;
  }
  if (!hero.moved && state.reachable && state.reachable.has(`${x},${y}`)) {
    pushUndo();
    hero.x = x; hero.y = y; hero.moved = true;
    state.forecast = null;
    refreshReachable();
    refreshIntents(state);
    log(`${hero.name} moves to the ${state.board.tiles[y][x]} bed.`);
  }
  draw();
}

canvas.addEventListener('click', (ev) => {
  const rect = canvas.getBoundingClientRect();
  const x = (ev.clientX - rect.left) * (LAYOUT.W / rect.width);
  const y = (ev.clientY - rect.top) * (LAYOUT.H / rect.height);
  for (let i = hitRegions.length - 1; i >= 0; i--) {
    const r = hitRegions[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      handleButton(r.id);
      return;
    }
  }
  const tx = Math.floor((x - LAYOUT.boardX) / LAYOUT.tile);
  const ty = Math.floor((y - LAYOUT.boardY) / LAYOUT.tile);
  if (tx >= 0 && ty >= 0 && tx < 9 && ty < 7) handleTile(tx, ty);
});

window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'arrowleft') state.cursor.x = Math.max(0, state.cursor.x - 1);
  else if (k === 'arrowright') state.cursor.x = Math.min(8, state.cursor.x + 1);
  else if (k === 'arrowup') state.cursor.y = Math.max(0, state.cursor.y - 1);
  else if (k === 'arrowdown') state.cursor.y = Math.min(6, state.cursor.y + 1);
  else if (k === 'enter') { handleTile(state.cursor.x, state.cursor.y); return; }
  else if (k === 'e') endTurn();
  else if (k === 'z') undoTurn();
  else if (k === 'd') handleButton('danger');
  else if (k === 's') handleButton('squad');
  else if (k === 'r') handleButton('restart');
  else if (k === 'a' && state.selected) handleButton(`card-${state.selected.abilities[0]}`);
  else if (k === 'tab') {
    ev.preventDefault();
    const heroes = state.units.filter((u) => u.side === 'hero' && u.hp > 0);
    const i = heroes.indexOf(state.selected);
    state.selected = heroes[(i + 1) % heroes.length];
    state.forecast = null;
    refreshReachable();
  } else if (['1', '2', '3'].includes(k) && state.screen === 'boon') {
    pickBoon(state.boonChoices[Number(k) - 1]);
  }
  draw();
});

function draw() {
  drawAll(ctx, state);
  if (state.screen === 'battle') {
    const { x, y } = state.cursor;
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(LAYOUT.boardX + x * LAYOUT.tile + 3, LAYOUT.boardY + y * LAYOUT.tile + 3,
      LAYOUT.tile - 6, LAYOUT.tile - 6);
  }
}

// ---- staged screenshot states: one stage story, four frames -------------
function stageCover() {
  state.campaign = { ...state.campaign, squad: [...DEFAULT_SQUAD] };
  setupStage(23, 2, { barbedBeds: 2, longHaft: 1, keenPruners: 1 }, DEFAULT_SQUAD);
  const b = state.board;
  // hand-tuned chain channel along row 3: high bed, boss, beetle, aphid, thorns
  b.tiles[3][0] = 'shrine';
  b.tiles[3][2] = 'high';
  b.tiles[3][3] = 'high';
  b.tiles[3][4] = 'soil';
  b.tiles[3][5] = 'soil';
  b.tiles[3][6] = 'thorns';
  b.tiles[3][7] = 'thorns';
  b.tiles[3][8] = 'thorns';
  b.tiles[1][0] = 'pond';
  b.tiles[5][0] = 'pond';
  b.tiles[0][5] = 'pond';
  b.sprouts = [
    { x: 2, y: 0, hp: 4, maxHp: 4 },
    { x: 1, y: 3, hp: 4, maxHp: 4 },
    { x: 2, y: 6, hp: 4, maxHp: 4 },
  ];
  const heroAt = (name, x, y) => {
    const u = state.units.find((h) => h.name === name);
    u.x = x; u.y = y;
    return u;
  };
  const bram = heroAt('Bram', 3, 3);
  bram.moved = true;
  heroAt('Mira', 4, 4);
  heroAt('Tomas', 2, 4);
  heroAt('Gus', 2, 2);
  const boss = makePest('bossVex', 4, 3, 2);
  boss.hp = 17;
  state.units = [
    ...state.units.filter((u) => u.side === 'hero'),
    boss,
    makePest('beetle', 5, 3, 2),
    makePest('aphid', 6, 3, 2),
    makePest('wasp', 7, 5, 2),
    makePest('ant', 8, 2, 2),
    makePest('spider', 8, 6, 2),
    makePest('snail', 7, 0, 2),
  ];
  state.units.find((u) => u.defId === 'aphid').hp = 6;
  state.round = 6;
  state.stats = { hazardDamageTotal: 57, shoveCount: 18, chainBest: 3, heroDeaths: 0 };
  state.selected = bram;
  state.reachable = null;
  state.forecast = forecastAttack(state, bram, boss);
  state.log = [
    'Mira marks VEXA: +2 hazard when she lands.',
    'Gus holds the west bed. Sprouts 3/3.',
    'Bram lines up the chain: boss → beetle → aphid → thorns.',
    'Forecast: 100% for 18. Click again to shove.',
  ];
  refreshIntents(state);
  state.cursor = { x: 4, y: 3 };
  return state;
}

function stageShot(name) {
  stageCover();
  if (name === 'boon') {
    state.screen = 'boon';
    state.boonChoices = ['barbedBeds', 'longHaft', 'keenPruners'];
    state.forecast = null;
  } else if (name === 'squad') {
    state.screen = 'squad';
    state.forecast = null;
  } else if (name === 'victory') {
    state.units = state.units.filter((u) => u.side === 'hero');
    state.stats = { hazardDamageTotal: 74, shoveCount: 21, chainBest: 3, heroDeaths: 0 };
    state.round = 7;
    state.grade = gradeSClearCheck(state.stats, state.board.sprouts);
    state.screen = 'victory';
    state.forecast = null;
  }
  draw();
}

// ---- automated playtest: greedy full stage, ability, undo, boon ---------
function autoplayStage(maxRounds = 40) {
  let guard = 0;
  while (state.screen === 'battle' && state.round <= maxRounds && guard++ < 600) {
    for (const hero of state.units.filter((u) => u.side === 'hero' && u.hp > 0)) {
      if (state.screen !== 'battle') break;
      state.selected = hero;
      // move toward nearest pest if nothing in range
      const pests = state.units.filter((u) => u.side === 'pest' && u.hp > 0);
      if (!pests.length) break;
      const inRange = pests.filter((p) => manhattan(hero, p) <= hero.range);
      if (!inRange.length && !hero.moved) {
        const reach = reachableTiles(state.board, state.units, hero, hero.move);
        let best = null, bestScore = Infinity;
        for (const k of reach.keys()) {
          const [x, y] = k.split(',').map(Number);
          const score = Math.min(...pests.map((p) => Math.abs(p.x - x) + Math.abs(p.y - y)))
            - (state.board.tiles[y][x] === 'high' ? 0.5 : 0);
          if (score < bestScore) { bestScore = score; best = { x, y }; }
        }
        if (best) { hero.x = best.x; hero.y = best.y; hero.moved = true; }
      }
      const targets = state.units.filter((u) => u.side === 'pest' && u.hp > 0
        && manhattan(hero, u) >= 1 && manhattan(hero, u) <= hero.range);
      if (targets.length && !hero.acted) {
        const best = targets
          .map((p) => ({ p, fc: forecastAttack(state, hero, p) }))
          .sort((a, b) => (b.fc.totalDamage + b.fc.otherChainDamage) - (a.fc.totalDamage + a.fc.otherChainDamage))[0];
        doAttack(hero, best.p);
      } else if (!hero.acted && hero.abilities.some((id) => !(hero.cooldowns[id] > 0))) {
        const abId = hero.abilities.find((id) => !(hero.cooldowns[id] > 0));
        const pest = state.units.find((u) => u.side === 'pest' && u.hp > 0);
        doAbility(hero, abId, pest || hero);
      }
    }
    if (state.screen === 'battle') endTurn();
  }
  return state.screen;
}

function runPlaytest() {
  const errors = [];
  window.addEventListener('error', (e) => errors.push(String(e.message)));
  setupStage(0, 0, emptyBoons(), DEFAULT_SQUAD);
  // undo sanity: move a hero, undo, position restored
  const bram = state.selected;
  const startPos = { x: bram.x, y: bram.y };
  pushUndo();
  bram.x = Math.min(8, bram.x + 1); bram.moved = true;
  const undone = undoTurn();
  const bramAfter = state.units.find((u) => u.name === 'Bram');
  const undoOk = undone && bramAfter.x === startPos.x && bramAfter.y === startPos.y;
  const result = autoplayStage(40);
  const stageStats = { ...state.stats, round: state.round, pestsLeft: state.units.filter((u) => u.side === 'pest' && u.hp > 0).length };
  let boonOk = false;
  if (result === 'victory') {
    draftBoons();
    pickBoon(state.boonChoices[0]);
    boonOk = state.screen === 'battle' && state.stageIndex === 1;
  }
  const report = {
    result, grade: state.grade, round: stageStats.round, undoOk, boonOk,
    hazard: stageStats.hazardDamageTotal, shoves: stageStats.shoveCount,
    chainBest: stageStats.chainBest, pestsLeft: stageStats.pestsLeft, errors,
  };
  const el = document.getElementById('result');
  if (el) el.textContent = `PLAYTEST ${JSON.stringify(report)}`;
  document.title = `PLAYTEST ${result} undo=${undoOk} boon=${boonOk} errors=${errors.length}`;
  draw();
  return report;
}

// ---- boot ----------------------------------------------------------------
const params = new URLSearchParams(location.search);
if (params.has('shot')) {
  stageShot(params.get('shot'));
} else if (params.has('playtest')) {
  runPlaytest();
} else {
  const c = state.campaign;
  setupStage(Math.min(29, c.stage || 0), c.ascension || 0, c.boons || emptyBoons(),
    c.squad && c.squad.length === 4 ? c.squad : DEFAULT_SQUAD);
  draw();
}
window.__sproutguard = state;
