// Sproutguard v3 — main.js
// Turn-based tactics where terrain is the weapon: veggie heroes shove a
// pest horde into thorns, ponds and walls to protect the sprouts.
// Hazard damage is the game — tracked as a huge meter, multiplied by
// boss thorn-weakness, stacked by boons (Barbed Beds / Long Haft /
// Keen Pruners), graded at victory. Perfect information: forecast stack
// before every shove, telegraphed pest intents, danger zone, undo (Z)
// so experimenting with angles is free. 16 heroes, 32 abilities,
// 24 stages, 16 pests, 4 bosses, ascension 0-3. Offline, no network.

import { HERO_ROSTER, heroById, makeHeroInstance, idealSquadIds } from './units.js';
import { ABILITIES, abilitiesForHero, emptyBoonStacks, boonStackEffect } from './abilities.js';
import { PEST_KINDS, pestKindById, makePestInstance } from './enemies.js';
import { buildStage, stageCount } from './maps.js';
import { terrainAt, boardCols, boardRows } from './terrain.js';
import { combatForecast, resolveShove, stageGrade } from './combat.js';
import { refreshAllIntents, runEnemyPhase } from './ai.js';
import { reachableTiles, attackRangeTiles, dangerZoneTiles, manhattan, unitAt } from './pathfinding.js';
import { drawTerrainTile, drawHeroSprite, drawPestSprite, drawSprout, drawShrine } from './art.js';
import {
  VIEW_W, VIEW_H, BOARD_X, BOARD_Y, TILE, COLORS, drawTopBar, drawLegendStrip,
  drawSidePanel, drawSquadScreen, drawVictoryScreen, drawDefeatScreen,
  drawText, pill, panelBox,
} from './ui.js';
import { loadCampaign, saveCampaign, applyBoonPick, ascensionPestScale } from './save.js';

export const gameTitle = 'Sproutguard';
export const contentCounts = {
  heroes: HERO_ROSTER.length, abilities: ABILITIES.length,
  stages: stageCount, pests: PEST_KINDS.length,
  bosses: PEST_KINDS.filter((p) => p.boss).length,
};

// Deterministic RNG (mulberry32): same seed, same rolls, every run.
export function seededRng(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let campaign = loadCampaign();
let state = null;
let clickRects = [];
const juice = { pops: [], particles: [], trauma: 0, hitPauseUntil: 0, clock: 0 };

function allUnitsOf(s) {
  return [...s.heroes, ...s.pests].filter((u) => u.hp > 0);
}

export function newBattle(stageIndex, opts) {
  const options = opts || {};
  const ascension = options.ascension != null ? options.ascension : (campaign.ascensionTier || 0);
  const stage = buildStage(stageIndex, ascension);
  const scale = ascensionPestScale(ascension);
  const squadIds = options.squadIds || campaign.squadIds || idealSquadIds;
  const heroes = squadIds.map((id, i) => makeHeroInstance(id, stage.heroSpawns[i].x, stage.heroSpawns[i].y));
  const pests = stage.pestSpawns.map((spawn) => {
    const pest = makePestInstance(spawn.kindId, spawn.x, spawn.y, scale.hpScale);
    pest.atk += scale.atkBonus;
    return pest;
  });
  const s = {
    screen: 'battle', stageIndex, stageName: stage.name, biome: stage.biome,
    grid: stage.grid, sprouts: stage.sprouts, shrine: stage.shrine,
    heroes, pests, squadIds: [...squadIds],
    boons: options.boons || { ...campaign.boons },
    ascension, round: 1, roundLimit: stage.roundLimit,
    objective: stage.objective, selected: null, forecast: null,
    moveTiles: [], dangerOn: true, log: ['Stage ' + (stageIndex + 1) + ': ' + stage.name],
    hazardDamageTotal: 0, shoveCount: 0, heroDeaths: 0,
    undoStack: [], cursor: { x: 5, y: 4 }, victory: null, defeatReason: '',
    rng: seededRng(1234 + stageIndex * 977 + ascension * 131),
    lastHazardBanner: '',
  };
  s.allUnits = () => allUnitsOf(s);
  refreshAllIntents(s);
  return s;
}

function logLine(text) {
  state.log.push(text);
  if (state.log.length > 30) state.log.shift();
}

function snapshotForUndo() {
  state.undoStack.push(JSON.stringify({
    heroes: state.heroes, pests: state.pests, sprouts: state.sprouts,
    shrine: state.shrine, hazardDamageTotal: state.hazardDamageTotal,
    shoveCount: state.shoveCount, heroDeaths: state.heroDeaths,
    log: state.log, round: state.round,
  }));
  if (state.undoStack.length > 24) state.undoStack.shift();
}

// Undo a move or a whole activation — angle experiments cost nothing.
export function undoTurn() {
  const raw = state.undoStack.pop();
  if (!raw) { logLine('Nothing to undo'); return false; }
  const snap = JSON.parse(raw);
  state.heroes = snap.heroes;
  state.pests = snap.pests;
  state.sprouts = snap.sprouts;
  state.shrine = snap.shrine;
  state.hazardDamageTotal = snap.hazardDamageTotal;
  state.shoveCount = snap.shoveCount;
  state.heroDeaths = snap.heroDeaths;
  state.log = snap.log;
  state.round = snap.round;
  state.selected = null;
  state.forecast = null;
  state.moveTiles = [];
  state.allUnits = () => allUnitsOf(state);
  logLine('Undone — try a better angle');
  return true;
}

function selectHero(hero) {
  state.selected = hero;
  state.forecast = null;
  state.moveTiles = hero.acted ? [] : reachableTiles(state.grid, state.allUnits(), hero);
  state.cursor = { x: hero.x, y: hero.y };
}

function effectiveRange(hero) {
  return hero.range + (terrainAt(state.grid, hero.x, hero.y).highGround ? 1 : 0);
}

function tryMove(hero, x, y) {
  if (hero.acted || hero.moved) return false;
  if (!state.moveTiles.some((t) => t.x === x && t.y === y)) return false;
  snapshotForUndo();
  hero.x = x; hero.y = y; hero.moved = true;
  state.moveTiles = [];
  logLine(hero.name + ' moves to ' + terrainAt(state.grid, x, y).label.toLowerCase());
  return true;
}

function spawnPop(x, y, text, color, big) {
  juice.pops.push({ x, y, text, color, big: !!big, born: juice.clock });
}

function spawnParticles(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    juice.particles.push({
      x, y, vx: Math.cos(angle) * (40 + (i % 5) * 16),
      vy: Math.sin(angle) * 50 - 46, color, born: juice.clock, life: 620,
    });
  }
}

function tileCenter(x, y) {
  return { px: BOARD_X + x * TILE + TILE / 2, py: BOARD_Y + y * TILE + TILE / 2 };
}

function confirmShove() {
  const f = state.forecast;
  if (!f || f.attacker.acted) return false;
  snapshotForUndo();
  const result = resolveShove(state, f.attacker, f.defender, state.rng);
  f.attacker.acted = true;
  const at = tileCenter(f.defender.x, f.defender.y);
  if (!result.hit) {
    spawnPop(at.px, at.py - 30, 'MISS', '#eceff1');
    logLine(f.attacker.name + ' shoves ' + f.defender.name + ' — MISS (' + f.hit + '%)');
  } else {
    spawnPop(at.px, at.py - 34, '-' + result.damage, result.crit ? '#ffd94d' : '#ffffff', result.crit || result.hazardDamage >= 8);
    if (result.hazardDamage > 0) {
      spawnPop(at.px, at.py - 62, f.hazardLabel + ' -' + result.hazardDamage, '#ff8a65', true);
      state.lastHazardBanner = (f.defender.boss ? 'BOSS' : f.defender.name)
        + ' SHOVED INTO ' + f.hazardLabel + ' -' + result.hazardDamage;
      spawnParticles(at.px, at.py, '#e8dcc3', 14);
      juice.trauma = Math.min(1, juice.trauma + 0.45);
      juice.hitPauseUntil = juice.clock + 90;
    }
    logLine(f.attacker.name + (result.crit ? ' CRITS ' : ' shoves ') + f.defender.name
      + ' into ' + f.hazardLabel.toLowerCase() + ' -' + result.damage
      + (result.killed ? ' — DOWN!' : ''));
    if (result.counterDamage > 0) {
      const heroAt = tileCenter(f.attacker.x, f.attacker.y);
      spawnPop(heroAt.px, heroAt.py - 30, '-' + result.counterDamage, '#ef9a9a');
      logLine(f.defender.name + ' counters ' + f.attacker.name + ' for ' + result.counterDamage);
      if (f.attacker.hp <= 0) state.heroDeaths += 1;
    }
  }
  state.forecast = null;
  state.moveTiles = [];
  refreshAllIntents(state);
  checkBattleEnd();
  return true;
}

function useAbility() {
  const hero = state.selected;
  if (!hero || hero.acted) return false;
  const ability = abilitiesForHero(hero.refId)[0];
  snapshotForUndo();
  hero.acted = true;
  if (ability.kind === 'heal' || ability.kind === 'rally') {
    const hurt = [...state.heroes].filter((h) => h.hp > 0).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
    if (hurt) {
      hurt.hp = Math.min(hurt.maxHp, hurt.hp + ability.power);
      const at = tileCenter(hurt.x, hurt.y);
      spawnPop(at.px, at.py - 32, '+' + ability.power, '#a5d6a7', true);
      logLine(hero.name + ' ' + ability.name + ': ' + hurt.name + ' +' + ability.power + ' HP');
    }
  } else if (ability.kind === 'plant') {
    const spot = [[1, 0], [-1, 0], [0, 1], [0, -1]]
      .map(([dx, dy]) => ({ x: hero.x + dx, y: hero.y + dy }))
      .find((t) => t.x >= 0 && t.y >= 0 && t.x < boardCols && t.y < boardRows
        && state.grid[t.y][t.x] === 'grass' && !unitAt(state.allUnits(), t.x, t.y));
    if (spot) {
      state.grid[spot.y][spot.x] = 'thorns';
      logLine(hero.name + ' ' + ability.name + ': new thorn bed planted');
    }
  } else {
    const target = state.forecast ? state.forecast.defender
      : state.pests.filter((p) => p.hp > 0 && manhattan(hero.x, hero.y, p.x, p.y) <= ability.range)
        .sort((a, b) => a.hp - b.hp)[0];
    if (!target) { logLine(hero.name + ': no pest in ' + ability.name + ' range'); hero.acted = false; state.undoStack.pop(); return false; }
    if (ability.kind === 'pin') {
      target.snared = 2;
      target.hp -= ability.power;
      logLine(hero.name + ' ' + ability.name + ': ' + target.name + ' snared -' + ability.power);
    } else if (ability.kind === 'mark') {
      target.marked = ability.power;
      logLine(hero.name + ' ' + ability.name + ': ' + target.name + ' marked +' + ability.power + ' hit');
    } else if (ability.kind === 'blast') {
      target.hp -= ability.power + hero.atk;
      const at = tileCenter(target.x, target.y);
      spawnPop(at.px, at.py - 32, '-' + (ability.power + hero.atk), '#ffffff', true);
      logLine(hero.name + ' ' + ability.name + ' hits ' + target.name + ' -' + (ability.power + hero.atk));
    } else { // shove ability: same engine, extra power
      hero.atk += ability.power;
      state.forecast = combatForecast(state, hero, target);
      hero.atk -= ability.power;
      hero.acted = false;
      state.undoStack.pop();
      logLine(hero.name + ' readies ' + ability.name + ' — confirm the shove');
      return true;
    }
    const at = tileCenter(target.x, target.y);
    spawnParticles(at.px, at.py, '#ffd94d', 10);
  }
  state.forecast = null;
  refreshAllIntents(state);
  checkBattleEnd();
  return true;
}

function endTurn() {
  if (state.screen !== 'battle') return;
  snapshotForUndo();
  const events = runEnemyPhase(state);
  for (const event of events) {
    logLine(event.text);
    if (event.type === 'hit') {
      const at = tileCenter(event.x, event.y);
      spawnPop(at.px, at.py - 30, '-' + event.amount, '#ef9a9a');
      juice.trauma = Math.min(1, juice.trauma + 0.25);
    }
  }
  state.round += 1;
  for (const hero of state.heroes) { hero.acted = false; hero.moved = false; }
  state.selected = null;
  state.forecast = null;
  state.moveTiles = [];
  if (state.round > state.roundLimit && state.pests.some((p) => p.hp > 0)) {
    state.screen = 'defeat';
    state.defeatReason = 'Round limit reached — the pests overrun the beds.';
    return;
  }
  checkBattleEnd();
}

function checkBattleEnd() {
  const sproutsAlive = state.sprouts.filter((s) => s.hp > 0).length;
  if (state.sprouts.length && sproutsAlive === 0) {
    state.screen = 'defeat';
    state.defeatReason = 'Every sprout was chewed down.';
    return;
  }
  if (state.shrine && state.shrine.hp <= 0) {
    state.screen = 'defeat';
    state.defeatReason = 'The shrine fell to the horde.';
    return;
  }
  if (!state.heroes.some((h) => h.hp > 0)) {
    state.screen = 'defeat';
    state.defeatReason = 'The whole squad is down.';
    return;
  }
  if (!state.pests.some((p) => p.hp > 0)) {
    const stats = {
      heroDeaths: state.heroDeaths,
      sproutsAlive, sproutsTotal: state.sprouts.length || 3,
      hazardDamageTotal: state.hazardDamageTotal,
      shoveCount: state.shoveCount, rounds: Math.min(state.round, state.roundLimit),
    };
    state.victory = {
      ...stats, grade: stageGrade(stats),
      banner: state.lastHazardBanner || 'HAZARD DAMAGE WINS',
    };
    state.screen = 'victory';
    campaign.stagesCleared = Math.max(campaign.stagesCleared, state.stageIndex + 1);
    campaign.totalHazardDamage += state.hazardDamageTotal;
    campaign.totalShoves += state.shoveCount;
    saveCampaign(campaign);
  }
}

function advanceCampaign(boonId) {
  if (boonId) applyBoonPick(campaign, boonId);
  campaign.squadIds = [...state.squadIds];
  campaign.boons = { ...state.boons };
  if (boonId) campaign.boons[boonId] = (campaign.boons[boonId] || 0) + 1;
  let next = state.stageIndex + 1;
  if (next >= stageCount) {
    next = 0;
    campaign.ascensionTier = Math.min(3, (campaign.ascensionTier || 0) + 1);
  }
  campaign.stageIndex = next;
  saveCampaign(campaign);
  state = newBattle(next);
}

// ---- staged screenshot states (real game state, posed mid-action) -----
function stagedBoons() {
  return { ...emptyBoonStacks(), barbedBeds: 2, longHaft: 1, keenPruners: 1 };
}

function placeUnit(unit, x, y, hp) {
  unit.x = x; unit.y = y;
  if (hp != null) unit.hp = hp;
  return unit;
}

export function stagedShot(shot) {
  if (shot === 3) {
    state = newBattle(11, { boons: stagedBoons(), ascension: 2 });
    state.screen = 'squad';
    return state;
  }
  if (shot === 2 || shot === 4) {
    state = newBattle(11, { boons: stagedBoons(), ascension: 2 });
    state.round = 4;
    state.hazardDamageTotal = 63;
    state.shoveCount = 20;
    const [bram, mira, tomas, gus] = state.heroes;
    placeUnit(bram, 5, 4, 19);
    placeUnit(mira, 3, 2, 16);
    placeUnit(tomas, 6, 5, 22);
    placeUnit(gus, 4, 6, 28);
    const boss = state.pests.find((p) => p.boss);
    boss.maxHp = 40;
    placeUnit(boss, 6, 4, 26);
    const others = state.pests.filter((p) => !p.boss);
    placeUnit(others[0], 3, 4, 6);   // bait aphid beside the shrine lane
    others[0].bait = true;           // left alive as a flank anchor
    placeUnit(others[1], 9, 2, 9);   // spitter
    placeUnit(others[2], 10, 4, 12); // gnaw
    placeUnit(others[3], 9, 6, 7);   // wasp
    state.pests.push(placeUnit(makePestInstance('beetle', 8, 3), 8, 3, 14));
    state.pests.push(placeUnit(makePestInstance('moth', 2, 6), 2, 6, 10));
    state.pests.push(placeUnit(makePestInstance('tick', 10, 7), 10, 7, 7));
    state.log = [
      'MIRA pinned SPITTER — snared',
      'GUS shoved GNAW into WALL +4',
      'ELDER SLUG telegraphs !4 on SHRINE',
    ];
    refreshAllIntents(state);
    boss.intent = { damage: 4, targetName: 'SHRINE', target: boss.intent.target };
    others[0].intent = { damage: 2, targetName: 'SHRINE', target: others[0].intent.target };
    selectHero(bram);
    state.forecast = combatForecast(state, bram, boss);
    if (shot === 4) {
      // Victory arc continues the cover stage: sprouts 3/3, grade S.
      state = stagedShot(1);
      state.ascension = 2;
      state.victory = {
        grade: 'S', banner: 'BOSS SHOVED INTO THORNS -12',
        sproutsAlive: 3, sproutsTotal: 3, heroDeaths: 0,
        shoveCount: 18, hazardDamageTotal: 57, rounds: 5,
      };
      state.screen = 'victory';
    }
    return state;
  }
  // Shot 1, the cover: boss shove forecast, lethal thorn arithmetic.
  state = newBattle(5, { boons: stagedBoons(), ascension: 0 });
  state.round = 3;
  state.objective = 'PROTECT 3 SPROUTS';
  state.hazardDamageTotal = 57;
  state.shoveCount = 18;
  const [bram, mira, tomas, gus] = state.heroes;
  placeUnit(bram, 5, 4, 22);
  placeUnit(mira, 2, 2, 16);
  placeUnit(tomas, 6, 5, 24);
  placeUnit(gus, 4, 6, 30);
  const boss = state.pests.find((p) => p.boss);
  placeUnit(boss, 6, 4, 14);
  const others = state.pests.filter((p) => !p.boss);
  placeUnit(others[0], 9, 5, 6);   // aphid in the thorn bed
  placeUnit(others[1], 8, 2, 9);   // wasp
  placeUnit(others[2], 8, 1, 11);  // sluggo by the pond
  placeUnit(others[3], 8, 7, 13);  // caterpillar
  placeUnit(others[4], 10, 6, 6);  // mite
  state.pests.push(placeUnit(makePestInstance('hopper', 4, 3), 4, 3, 10));
  state.pests.push(placeUnit(makePestInstance('beetle', 7, 6), 7, 6, 16));
  state.pests.push(placeUnit(makePestInstance('moth', 10, 3), 10, 3, 10));
  state.pests.push(placeUnit(makePestInstance('tick', 1, 6), 1, 6, 7));
  state.log = [
    'TOMAS shoved SLUGGO into POND +5',
    'MIRA crits APHID for 6 (flank)',
    'MOTHER GNAW telegraphs !5 on SPROUT',
  ];
  refreshAllIntents(state);
  selectHero(bram);
  state.forecast = combatForecast(state, bram, boss);
  return state;
}

// ---- rendering ----------------------------------------------------------
function drawBoard() {
  const fx = boonStackEffect(state.boons);
  const danger = state.dangerOn ? dangerZoneTiles(state.grid, state.allUnits(), state.pests) : new Set();
  for (let y = 0; y < boardRows; y++) {
    for (let x = 0; x < boardCols; x++) {
      const px = BOARD_X + x * TILE, py = BOARD_Y + y * TILE;
      drawTerrainTile(ctx, state.grid[y][x], px, py, TILE, state.biome, x, y);
      const terrain = terrainAt(state.grid, x, y);
      if (terrain.hazard > 0) {
        drawText(ctx, '+' + (terrain.hazard + fx.hazardBonus), px + TILE - 6, py + 13, 16, '#ffffff', 'right', 900);
      } else if (terrain.key === 'hedge') {
        drawText(ctx, '-20', px + TILE - 6, py + 13, 15, '#ffffff', 'right', 900);
      } else if (terrain.key === 'high') {
        drawText(ctx, 'HIGH', px + TILE / 2, py + 12, 12, '#5d3a17', 'center', 900);
      }
      if (danger.has(x + ',' + y)) {
        ctx.strokeStyle = 'rgba(229,57,53,0.30)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(px + 6, py + TILE - 6);
        ctx.lineTo(px + TILE - 6, py + 6);
        ctx.stroke();
        ctx.fillStyle = 'rgba(229,57,53,0.07)';
        ctx.fillRect(px, py, TILE, TILE);
      }
    }
  }
  // Move range (blue) and attack range (red outlines on pests).
  for (const tile of state.moveTiles) {
    ctx.fillStyle = 'rgba(66,165,245,0.20)';
    ctx.fillRect(BOARD_X + tile.x * TILE + 3, BOARD_Y + tile.y * TILE + 3, TILE - 6, TILE - 6);
    ctx.strokeStyle = 'rgba(187,222,251,0.9)';
    ctx.lineWidth = 2;
    ctx.strokeRect(BOARD_X + tile.x * TILE + 3, BOARD_Y + tile.y * TILE + 3, TILE - 6, TILE - 6);
  }
  if (state.selected && !state.selected.acted) {
    for (const pest of state.pests) {
      if (pest.hp <= 0) continue;
      if (manhattan(state.selected.x, state.selected.y, pest.x, pest.y) <= effectiveRange(state.selected)) {
        ctx.strokeStyle = COLORS.redBright;
        ctx.lineWidth = 4;
        ctx.strokeRect(BOARD_X + pest.x * TILE + 2, BOARD_Y + pest.y * TILE + 2, TILE - 4, TILE - 4);
      }
    }
  }
  for (const sprout of state.sprouts) {
    if (sprout.hp <= 0) continue;
    const at = tileCenter(sprout.x, sprout.y);
    drawSprout(ctx, at.px, at.py, 30, sprout.hp / sprout.maxHp);
    nameplate(at.px, BOARD_Y + sprout.y * TILE + 4, 'SPROUT', sprout.hp / sprout.maxHp, '#2e7d32');
  }
  if (state.shrine && state.shrine.hp > 0) {
    const at = tileCenter(state.shrine.x, state.shrine.y);
    drawShrine(ctx, at.px, at.py, 32);
    nameplate(at.px, BOARD_Y + state.shrine.y * TILE + 4, 'SHRINE', state.shrine.hp / state.shrine.maxHp, '#546e7a');
  }
  const units = [...state.heroes, ...state.pests].filter((u) => u.hp > 0)
    .sort((a, b) => a.y - b.y);
  for (const unit of units) drawUnit(unit);
  if (state.forecast) drawShoveArrow(state.forecast);
  // Keyboard cursor.
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(BOARD_X + state.cursor.x * TILE + 1, BOARD_Y + state.cursor.y * TILE + 1, TILE - 2, TILE - 2);
}

function nameplate(cx, topY, label, hpFrac, barColor) {
  ctx.font = '800 11.5px system-ui, sans-serif';
  const w = Math.max(50, ctx.measureText(label).width + 11);
  panelBox(ctx, cx - w / 2, topY, w, 16, 'rgba(8,30,14,0.88)', null);
  drawText(ctx, label, cx, topY + 8.5, 11.5, '#ffffff', 'center', 800);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(cx - w / 2, topY + 17, w, 5);
  ctx.fillStyle = hpFrac > 0.35 ? barColor : COLORS.redBright;
  ctx.fillRect(cx - w / 2, topY + 17, w * Math.max(0, hpFrac), 5);
}

function drawUnit(unit) {
  const at = tileCenter(unit.x, unit.y);
  const bob = unit.acted ? 0 : Math.sin(juice.clock / 420 + unit.x * 1.7 + unit.y) * 1.6;
  if (state.selected && state.selected.uid === unit.uid) {
    ctx.beginPath();
    ctx.ellipse(at.px, at.py + 26, 30, 10, 0, 0, Math.PI * 2);
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  if (unit.kind === 'hero') {
    drawHeroSprite(ctx, heroById(unit.refId), at.px, at.py + 4 + bob, 30);
  } else {
    drawPestSprite(ctx, pestKindById(unit.refId), at.px, at.py + 4 + bob, 30, unit.boss);
  }
  if (unit.acted) {
    ctx.fillStyle = 'rgba(10,25,12,0.35)';
    ctx.fillRect(BOARD_X + unit.x * TILE, BOARD_Y + unit.y * TILE, TILE, TILE);
  }
  const label = unit.boss
    ? unit.name.split(' ')[0][0] + '. ' + unit.name.split(' ').pop()
    : unit.name.split(' ').pop();
  nameplate(at.px, BOARD_Y + unit.y * TILE + 2, label, unit.hp / unit.maxHp,
    unit.kind === 'hero' ? '#66bb6a' : '#e53935');
  if (unit.kind === 'pest' && unit.intent) {
    const bx = BOARD_X + (unit.x + 1) * TILE - 14;
    const by = BOARD_Y + unit.y * TILE + 30;
    ctx.beginPath();
    ctx.arc(bx, by, 13, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.red;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    drawText(ctx, '!' + unit.intent.damage, bx, by + 1, 14, '#ffffff', 'center', 900);
  }
  if (unit.snared > 0) {
    pill(ctx, 'SNARED', at.px - 30, BOARD_Y + (unit.y + 1) * TILE - 24, 11, COLORS.blue, '#ffffff');
  }
  if (unit.bait) {
    pill(ctx, 'BAIT', at.px - 24, BOARD_Y + (unit.y + 1) * TILE - 24, 11, '#6a3d9a', '#ffffff');
  }
}

// Big gold arrow: defender -> landing hazard tile, with the hazard tag.
function drawShoveArrow(forecast) {
  const from = tileCenter(forecast.defender.x, forecast.defender.y);
  const to = tileCenter(forecast.landing.x, forecast.landing.y);
  if (from.px === to.px && from.py === to.py) return;
  ctx.save();
  ctx.strokeStyle = COLORS.gold;
  ctx.fillStyle = COLORS.gold;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 5;
  const dx = Math.sign(to.px - from.px), dy = Math.sign(to.py - from.py);
  const startX = from.px + dx * 30, startY = from.py + dy * 30;
  const endX = to.px - dx * 16, endY = to.py - dy * 16;
  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.lineTo(endX, endY);
  ctx.stroke();
  const angle = Math.atan2(endY - startY, endX - startX);
  ctx.beginPath();
  ctx.moveTo(endX + Math.cos(angle) * 22, endY + Math.sin(angle) * 22);
  ctx.lineTo(endX + Math.cos(angle + 2.55) * 20, endY + Math.sin(angle + 2.55) * 20);
  ctx.lineTo(endX + Math.cos(angle - 2.55) * 20, endY + Math.sin(angle - 2.55) * 20);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  if (forecast.hazard > 0) {
    const tag = forecast.hazardLabel + ' -' + forecast.hazard;
    ctx.font = '900 19px system-ui, sans-serif';
    const w = ctx.measureText(tag).width + 20;
    panelBox(ctx, to.px - w / 2, to.py - 52, w, 30, COLORS.red, COLORS.gold);
    drawText(ctx, tag, to.px, to.py - 36, 19, '#ffffff', 'center', 900);
  }
}

function drawJuice() {
  for (const p of juice.particles) {
    const age = juice.clock - p.born;
    if (age > p.life) continue;
    const t = age / 1000;
    ctx.globalAlpha = 1 - age / p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * t, p.y + p.vy * t + 190 * t * t, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const pop of juice.pops) {
    const age = juice.clock - pop.born;
    if (age > 1100) continue;
    const rise = age / 16;
    ctx.globalAlpha = age > 800 ? 1 - (age - 800) / 300 : 1;
    drawText(ctx, pop.text, pop.x, pop.y - rise, pop.big ? 34 : 24, pop.color, 'center', 900);
  }
  ctx.globalAlpha = 1;
  juice.particles = juice.particles.filter((p) => juice.clock - p.born <= p.life);
  juice.pops = juice.pops.filter((p) => juice.clock - p.born <= 1100);
}

export function render() {
  ctx.save();
  if (juice.trauma > 0.01) {
    const shake = juice.trauma * juice.trauma * 9;
    ctx.translate(Math.sin(juice.clock / 31) * shake, Math.cos(juice.clock / 27) * shake);
  }
  ctx.fillStyle = state.biome ? state.biome.frame : COLORS.frame;
  ctx.fillRect(-12, -12, VIEW_W + 24, VIEW_H + 24);
  drawTopBar(ctx, state);
  if (state.screen === 'squad') {
    clickRects = drawSquadScreen(ctx, state);
  } else {
    drawBoard();
    clickRects = drawSidePanel(ctx, state);
    if (state.screen === 'victory') drawVictoryScreen(ctx, state);
    if (state.screen === 'defeat') drawDefeatScreen(ctx, state);
  }
  drawJuice();
  drawLegendStrip(ctx, state);
  ctx.restore();
}

// ---- input --------------------------------------------------------------
function handleButton(id) {
  if (id === 'undo') undoTurn();
  else if (id === 'danger') state.dangerOn = !state.dangerOn;
  else if (id === 'endturn') endTurn();
  else if (id === 'ability') useAbility();
  else if (id === 'wait') {
    if (state.selected) { state.selected.acted = true; logLine(state.selected.name + ' waits'); state.forecast = null; }
  } else if (id === 'squad') {
    state.screen = 'squad';
  }
}

function clickTile(x, y) {
  state.cursor = { x, y };
  const unit = unitAt(state.allUnits(), x, y);
  if (unit && unit.kind === 'hero') { selectHero(unit); return; }
  const hero = state.selected;
  if (!hero) return;
  if (unit && unit.kind === 'pest') {
    if (manhattan(hero.x, hero.y, unit.x, unit.y) <= effectiveRange(hero) && !hero.acted) {
      if (state.forecast && state.forecast.defender.uid === unit.uid) confirmShove();
      else state.forecast = combatForecast(state, hero, unit);
    }
    return;
  }
  if (tryMove(hero, x, y)) state.forecast = null;
}

canvas.addEventListener('click', (event) => {
  const rect = canvas.getBoundingClientRect();
  const mx = (event.clientX - rect.left) * (VIEW_W / rect.width);
  const my = (event.clientY - rect.top) * (VIEW_H / rect.height);
  const hit = clickRects.find((r) => mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h);
  if (hit) {
    if (hit.id.startsWith('boon-')) {
      const boonId = hit.id.slice(5);
      if (state.screen === 'squad' && state.victory) advanceCampaign(boonId);
      else { state.boons[boonId] = (state.boons[boonId] || 0) + 1; logLine('Boon taken: ' + boonId); }
    } else if (hit.id.startsWith('bench-')) {
      const benchId = hit.id.slice(6);
      const slot = state.squadIds.length - 1;
      const old = state.squadIds[slot];
      state.squadIds[slot] = benchId;
      const hero = state.heroes[slot];
      const fresh = makeHeroInstance(benchId, hero.x, hero.y);
      state.heroes[slot] = fresh;
      logLine(benchId.toUpperCase() + ' swaps in for ' + old.toUpperCase());
    } else if (!hit.id.startsWith('squad-')) {
      handleButton(hit.id);
    }
    render();
    return;
  }
  if (state.screen === 'victory') { state.screen = 'squad'; render(); return; }
  if (state.screen !== 'battle') return;
  const tx = Math.floor((mx - BOARD_X) / TILE);
  const ty = Math.floor((my - BOARD_Y) / TILE);
  if (tx >= 0 && ty >= 0 && tx < boardCols && ty < boardRows) clickTile(tx, ty);
  render();
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (state.screen === 'victory' && (key === 'enter' || key === ' ')) {
    state.screen = 'squad';
  } else if (state.screen === 'squad' && key === 'enter') {
    if (state.victory) advanceCampaign(null);
    else state.screen = 'battle';
  } else if (key === 'r') {
    state = newBattle(state.stageIndex, { boons: state.boons, squadIds: state.squadIds, ascension: state.ascension });
  } else if (state.screen === 'battle') {
    if (key === 'arrowleft') state.cursor.x = Math.max(0, state.cursor.x - 1);
    else if (key === 'arrowright') state.cursor.x = Math.min(boardCols - 1, state.cursor.x + 1);
    else if (key === 'arrowup') state.cursor.y = Math.max(0, state.cursor.y - 1);
    else if (key === 'arrowdown') state.cursor.y = Math.min(boardRows - 1, state.cursor.y + 1);
    else if (key === 'enter' || key === ' ') clickTile(state.cursor.x, state.cursor.y);
    else if (key === 'z' || key === 'u') undoTurn();
    else if (key === 'a') useAbility();
    else if (key === 'w') handleButton('wait');
    else if (key === 'd') handleButton('danger');
    else if (key === 'e') endTurn();
    else if (key === 's') state.screen = 'squad';
    else if (key === 'escape') { state.forecast = null; state.selected = null; state.moveTiles = []; }
  }
  render();
});

// ---- deterministic hooks + playtest ------------------------------------
export function renderGameToText() {
  const heroes = state.heroes.map((h) => h.name + ' ' + h.hp + '/' + h.maxHp + ' @' + h.x + ',' + h.y).join('; ');
  const pests = state.pests.filter((p) => p.hp > 0)
    .map((p) => p.name + ' ' + p.hp + '/' + p.maxHp + ' @' + p.x + ',' + p.y
      + (p.intent ? ' !' + p.intent.damage + '>' + p.intent.targetName : '')).join('; ');
  return [
    'Sproutguard stage ' + (state.stageIndex + 1) + '/' + stageCount + ' ' + state.stageName,
    'screen=' + state.screen + ' round=' + state.round + '/' + state.roundLimit
      + ' objective=' + state.objective + ' ascension=' + state.ascension,
    'hazardDamageTotal=' + state.hazardDamageTotal + ' shoveCount=' + state.shoveCount
      + ' heroDeaths=' + state.heroDeaths,
    'heroes: ' + heroes,
    'pests: ' + pests,
    'log: ' + state.log.slice(-3).join(' | '),
  ].join('\n');
}

export function advanceTime(ms) {
  const steps = Math.max(1, Math.round(ms / 16));
  for (let i = 0; i < steps; i++) {
    juice.clock += 16;
    juice.trauma = Math.max(0, juice.trauma - 0.03);
  }
  render();
  return juice.clock;
}

window.render_game_to_text = renderGameToText;
window.advanceTime = advanceTime;

// Scripted full-stage playtest: greedy heroes shove the nearest pest,
// preferring hazard landings. Exercises move/forecast/shove/undo/end
// turn/enemy phase/victory through the real input paths.
export function runPlaytest() {
  state = newBattle(0, { boons: stagedBoons(), ascension: 0 });
  const errors = [];
  let guard = 0;
  try {
    undoTurn(); // empty-stack undo must be a safe no-op
    while (state.screen === 'battle' && guard < 40) {
      guard += 1;
      for (const hero of state.heroes) {
        if (state.screen !== 'battle' || hero.hp <= 0 || hero.acted) continue;
        selectHero(hero);
        let target = state.pests.filter((p) => p.hp > 0)
          .sort((a, b) => manhattan(hero.x, hero.y, a.x, a.y) - manhattan(hero.x, hero.y, b.x, b.y))[0];
        if (!target) break;
        if (manhattan(hero.x, hero.y, target.x, target.y) > effectiveRange(hero)) {
          const dest = state.moveTiles
            .sort((a, b) => manhattan(a.x, a.y, target.x, target.y) - manhattan(b.x, b.y, target.x, target.y))[0];
          if (dest) tryMove(hero, dest.x, dest.y);
          selectHero(hero);
          target = state.pests.filter((p) => p.hp > 0
            && manhattan(hero.x, hero.y, p.x, p.y) <= effectiveRange(hero))
            .sort((a, b) => {
              const fa = combatForecast(state, hero, a);
              const fb = combatForecast(state, hero, b);
              return fb.hazard - fa.hazard || a.hp - b.hp;
            })[0];
        }
        if (target && manhattan(hero.x, hero.y, target.x, target.y) <= effectiveRange(hero)) {
          state.forecast = combatForecast(state, hero, target);
          confirmShove();
        } else {
          hero.acted = true;
        }
      }
      if (state.screen === 'battle') endTurn();
    }
  } catch (err) {
    errors.push(String(err && err.stack || err));
  }
  advanceTime(500);
  const result = {
    screen: state.screen, rounds: state.round, guard,
    hazardDamageTotal: state.hazardDamageTotal, shoveCount: state.shoveCount,
    heroDeaths: state.heroDeaths, errors,
    grade: state.victory ? state.victory.grade : null,
    text: renderGameToText(),
  };
  window.__playtestResult = result;
  const el = document.getElementById('playtest');
  if (el) el.textContent = 'PLAYTEST ' + JSON.stringify(result);
  document.title = 'PLAYTEST ' + result.screen + ' hazard=' + result.hazardDamageTotal
    + ' shoves=' + result.shoveCount + ' errors=' + errors.length;
  render();
  return result;
}

// ---- boot ---------------------------------------------------------------
const params = new URLSearchParams(window.location.search);
if (params.has('shot')) {
  stagedShot(Math.max(1, Math.min(4, Number(params.get('shot')) || 1)));
} else if (params.has('stage')) {
  state = newBattle(Math.max(0, Math.min(stageCount - 1, Number(params.get('stage')) || 0)));
} else {
  state = newBattle(campaign.stageIndex || 0);
  // First paint is the cover moment: a forecast already on screen.
  const bram = state.heroes[0];
  selectHero(bram);
}
render();
if (params.has('playtest')) runPlaytest();

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(64, now - lastFrame);
  lastFrame = now;
  if (juice.clock >= juice.hitPauseUntil) {
    juice.clock += dt;
    juice.trauma = Math.max(0, juice.trauma - dt / 550);
  }
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
