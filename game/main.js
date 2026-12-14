// Sproutguard — shove pests into thorns, hazard damage wins.
// A complete turn-based tactics game: grid, move ranges, turn order with
// portraits, telegraphed pest intent, forecast arithmetic, ability cards,
// undo, boon stacks, 24-stage campaign, ascension 0-5. Keyboard + mouse.
import { HEROES, heroById } from './heroes.js';
import { pestById, bossPhaseTwoCheck } from './pests.js';
import { abilitiesForHero, abilityById, UNIVERSAL_SHOVE_CARD } from './abilities.js';
import { emptyBoard, hazardChipLabel, blocksMovement, inBoard, hazardDamageFor } from './terrain.js';
import { STAGES, layoutForStage, heroStartTiles, sproutTiles, pestStartTiles, stageObjective, ascensionTier } from './stages.js';
import { shoveIntoThornsForecast, gradeSCheck, manhattan, unitAt, snapshotForUndo, restoreUndo } from './combat.js';
import { runEnemyPhase, dangerTiles, telegraphEnemyIntent } from './ai.js';
import { drawTerraceTile, drawHeroBody, drawPestBody, drawSprout, drawShrine, drawHpBar, drawShoveArrow, label, roundedRect, PALETTE_CREAM_AND_DEEP_GREEN as P } from './art.js';
import { BOARD_X, BOARD_Y, TILE, tileCenter, drawHeader, drawLegend, drawHazardMeters, drawTurnOrderPortraits,
  drawForecastPanel, drawObjectivesAndLog, drawAbilityCards, drawVictoryOverlay, drawSquadScreen,
  drawCampaignScreen, abilityCardRects, actionButtonRects, rosterChipRects, boonCardRects, campaignNodeRects } from './ui.js';
import { loadSave, storeSave, BOONS, recordPersonalBest } from './save.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let save = loadSave();
let rngState = 987654321;
function rng() { rngState = (rngState * 1664525 + 1013904223) >>> 0; return rngState / 4294967296; }

export function makeHeroUnit(id, x, y) {
  const h = heroById(id);
  return { ...h, uid: 'h_' + id, side: 'hero', x, y, maxHp: h.hp, hp: h.hp, shield: 0, acted: false, moved: false, pinned: false };
}
export function makePestUnit(id, x, y, ascension = 0) {
  const p = pestById(id);
  const tier = ascensionTier(ascension);
  const maxHp = p.hp + tier.pestHp;
  return { ...p, uid: 'p_' + id + '_' + x + '_' + y, side: 'pest', x, y, maxHp, hp: maxHp,
    atk: p.atk + tier.pestAtk, shield: 0, acted: false, moved: false, pinned: false };
}

const state = {
  screen: 'battle', stageIndex: 0, ascension: save.ascension || 0,
  squadIds: save.squad.slice(), boons: { ...save.boons },
  board: emptyBoard(), units: [], sprouts: [], shrine: null,
  round: 1, roundLimit: 9, hazard: 0, shoves: 0, deaths: 0,
  selected: null, target: null, forecast: null, mode: 'shove',
  log: [], objective: 'PROTECT 3 SPROUTS', turnOrder: [],
  undoStack: [], danger: false, cursor: { x: 5, y: 4 },
  grade: 'S', victoryLine: '', floaters: [], boonChoices: BOONS.slice(0, 3),
};
Object.defineProperty(state, 'squadUnits', {
  get() { return this.squadIds.map(id => this.units.find(u => u.side === 'hero' && u.id === id) || makeHeroUnit(id, 0, 0)); },
});

export function startStage(index) {
  const stage = STAGES[index];
  state.stageIndex = index;
  state.board = layoutForStage(stage);
  state.units = [];
  heroStartTiles().forEach(([x, y], i) => {
    const u = makeHeroUnit(state.squadIds[i], x, y);
    u.maxHp += (state.boons.roots || 0) * 4; u.hp = u.maxHp;
    u.mov += state.boons.boots || 0;
    state.board[y][x] = state.board[y][x] === 'high' ? 'high' : 'plain';
    state.units.push(u);
  });
  pestStartTiles(stage.pests.length).forEach(([x, y], i) => {
    if (blocksMovement(state.board[y][x])) state.board[y][x] = 'plain';
    state.units.push(makePestUnit(stage.pests[i], x, y, state.ascension));
  });
  state.sprouts = sproutTiles().map(([x, y]) => ({ x, y, hp: 10 + (state.boons.bark || 0) * 6, maxHp: 10 + (state.boons.bark || 0) * 6 }));
  state.shrine = stage.shrine ? { x: 0, y: 4, hp: 30, maxHp: 30 } : null;
  if (state.shrine) state.sprouts = state.sprouts.filter(s => !(s.x === 0 && s.y === 4));
  state.round = 1; state.roundLimit = stage.roundLimit;
  state.hazard = 0; state.shoves = 0; state.deaths = 0;
  state.objective = stageObjective(stage);
  state.log = [stage.name + ' — shove pests into hazards', 'Every pest is WEAK: THORNS x2'];
  state.undoStack = []; state.forecast = null; state.target = null;
  state.selected = state.units.find(u => u.side === 'hero');
  refreshTurnOrder();
  state.screen = 'battle';
}
function refreshTurnOrder() {
  const heroes = state.units.filter(u => u.side === 'hero' && u.hp > 0);
  const pests = state.units.filter(u => u.side === 'pest' && u.hp > 0);
  state.turnOrder = [];
  for (let i = 0; i < Math.max(heroes.length, pests.length); i++) {
    if (heroes[i]) state.turnOrder.push(heroes[i]);
    if (pests[i]) state.turnOrder.push(pests[i]);
  }
}
function cardsForSelected() {
  const hero = state.selected || state.squadUnits[0];
  const [a, b] = abilitiesForHero(hero.id);
  return [UNIVERSAL_SHOVE_CARD, a, b, { id: 'wait', name: 'WAIT', ap: 0, kind: 'wait', range: 0, power: 0, desc: 'Hold position, keep guard' }];
}
function moveRangeTiles(unit) {
  const seen = new Map([[unit.x + ',' + unit.y, 0]]);
  const queue = [{ x: unit.x, y: unit.y, d: 0 }];
  while (queue.length) {
    const cur = queue.shift();
    if (cur.d >= unit.mov) continue;
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const x = cur.x + dx, y = cur.y + dy, key = x + ',' + y;
      if (!inBoard(x, y) || seen.has(key) || blocksMovement(state.board[y][x])) continue;
      if (unitAt(state.units, x, y) || state.sprouts.some(s => s.hp > 0 && s.x === x && s.y === y)) continue;
      seen.set(key, cur.d + 1); queue.push({ x, y, d: cur.d + 1 });
    }
  }
  return seen;
}
function pushUndo() { state.undoStack.push(snapshotForUndo(state)); if (state.undoStack.length > 40) state.undoStack.shift(); }
export function undoLastAction() {
  const snap = state.undoStack.pop();
  if (!snap) return;
  restoreUndo(state, snap);
  state.selected = state.units.find(u => u.side === 'hero' && u.hp > 0 && !u.acted) || state.units.find(u => u.side === 'hero');
  state.forecast = null; state.target = null;
  refreshTurnOrder();
  state.log.push('Undo — plan the shove again');
}
function addFloater(x, y, text, color) {
  const { cx, cy } = tileCenter(x, y);
  state.floaters.push({ cx, cy: cy - 34, text, color, born: performance.now() });
}
function checkEnd() {
  const foes = state.units.filter(u => u.side === 'pest' && u.hp > 0);
  const heroes = state.units.filter(u => u.side === 'hero' && u.hp > 0);
  const sproutsAlive = state.sprouts.filter(s => s.hp > 0).length;
  if (!foes.length) {
    state.grade = gradeSCheck({ sproutsAlive, sproutsTotal: 3, deaths: state.deaths, rounds: state.round });
    state.victoryLine = state.hazard >= 12 ? 'BOSS SHOVED INTO THORNS -12' : 'HAZARD DAMAGE WINS THE DAY';
    state.screen = 'victory';
    save.unlocked = Math.max(save.unlocked, Math.min(23, state.stageIndex + 1));
    save.clears++; recordPersonalBest(save, state.hazard, state.shoves, state.grade);
    storeSave(save);
    return true;
  }
  if (!heroes.length || sproutsAlive === 0 || (state.shrine && state.shrine.hp <= 0) || state.round > state.roundLimit) {
    state.screen = 'defeat';
    return true;
  }
  return false;
}
export function executeForecast() {
  const f = state.forecast;
  if (!f || f.attacker.acted) return;
  pushUndo();
  const card = f.card, atk = f.attacker, def = f.defender;
  atk.acted = true;
  if (card.kind === 'heal') {
    def.hp = Math.min(def.maxHp, def.hp + card.power);
    state.log.push(atk.name + ' mends ' + def.name + ' +' + card.power);
    addFloater(def.x, def.y, '+' + card.power, '#58c46a');
  } else if (card.kind === 'guard') {
    atk.shield = (atk.shield || 0) + card.power;
    state.log.push(atk.name + ' guards +' + card.power + ' shield');
  } else if (card.kind === 'dash') {
    atk.moved = false; atk.acted = false; atk.mov += card.power;
    state.log.push(atk.name + ' dashes — move again');
  } else if (card.kind === 'plant') {
    state.board[def.y][def.x] = 'thorn';
    state.log.push(atk.name + ' plants a thorn bed');
  } else if (card.kind === 'rally') {
    state.units.filter(u => u.side === 'hero').forEach(u => u.mov += 1);
    state.log.push(atk.name + ' rallies the squad +1 move');
  } else {
    const roll = rng() * 100;
    if (roll > f.hit) {
      state.log.push(atk.name + ' misses ' + def.name + ' (' + f.hit + '% hit)');
      addFloater(def.x, def.y, 'MISS', '#fff');
    } else {
      const crit = rng() * 100 < f.crit;
      let dmg = f.dmg, hazard = f.hazard;
      if (crit) { dmg *= 2; hazard *= 2; }
      if (card.kind === 'shove' && f.dest) {
        def.x = f.dest.x; def.y = f.dest.y;
        state.shoves++;
      }
      if (card.kind === 'pin') def.pinned = true;
      def.hp -= dmg + hazard;
      state.hazard += hazard;
      state.log.push(atk.name + (card.kind === 'shove' ? ' shoved ' : ' hit ') + def.name +
        (hazard ? ' into ' + f.hazardName + ' -' + hazard : ' for ' + dmg) + (crit ? ' CRIT' : ''));
      addFloater(def.x, def.y, hazard ? f.hazardName + ' -' + hazard : '-' + dmg, hazard ? '#ff8a7a' : '#fff');
      if (def.hp <= 0) state.log.push(def.name + ' composted by hazards');
      if (bossPhaseTwoCheck(def) && def.hp > 0) state.log.push(def.name + ' PHASE II — shove window open');
    }
  }
  state.forecast = null; state.target = null;
  refreshTurnOrder();
  checkEnd();
}
export function endPlayerTurn() {
  pushUndo();
  const intent = state.units.filter(u => u.side === 'pest' && u.hp > 0)[0];
  if (intent) state.log.push(telegraphEnemyIntent(state, intent).line);
  const lines = runEnemyPhase(state, rng);
  state.log.push(...lines.slice(-3));
  state.deaths = state.units.filter(u => u.side === 'hero' && u.hp <= 0).length;
  state.round++;
  for (const u of state.units) { u.acted = false; u.moved = false; }
  state.selected = state.units.find(u => u.side === 'hero' && u.hp > 0);
  state.forecast = null; state.target = null;
  refreshTurnOrder();
  checkEnd();
}
function selectTarget(unit) {
  const card = abilityById(state.mode) || UNIVERSAL_SHOVE_CARD;
  if (!state.selected || state.selected.acted) return;
  const range = card.kind === 'shove' ? 1 : card.range;
  if (card.kind === 'heal' && unit.side !== 'hero') return;
  if (card.kind !== 'heal' && unit.side !== 'pest') return;
  if (manhattan(state.selected, unit) > range) {
    state.log.push(unit.name + ' out of range — move closer');
    return;
  }
  state.target = unit;
  state.forecast = shoveIntoThornsForecast(state, state.selected, unit, card);
}

// ---- rendering -------------------------------------------------------------
function drawBattle() {
  ctx.fillStyle = P.frame; ctx.fillRect(0, 52, 1280, 724);
  const danger = state.danger ? dangerTiles(state) : null;
  const range = state.selected && !state.selected.moved && !state.selected.acted ? moveRangeTiles(state.selected) : null;
  for (let y = 0; y < 9; y++) for (let x = 0; x < 12; x++) {
    const px = BOARD_X + x * TILE, py = BOARD_Y + y * TILE;
    const terr = state.board[y][x];
    drawTerraceTile(ctx, px, py, TILE, terr, (x + y) % 2, terr === 'hedge' ? '' : hazardChipLabel(terr, state.boons));
    if (range && range.has(x + ',' + y) && !(x === state.selected.x && y === state.selected.y)) {
      ctx.fillStyle = 'rgba(255,246,223,.30)'; ctx.fillRect(px + 3, py + 3, TILE - 6, TILE - 9);
    }
    if (danger && danger.has(x + ',' + y)) { ctx.fillStyle = 'rgba(192,57,43,.28)'; ctx.fillRect(px, py, TILE, TILE - 3); }
    if (state.cursor.x === x && state.cursor.y === y) {
      ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2;
      ctx.strokeRect(px + 2, py + 2, TILE - 4, TILE - 4);
    }
  }
  for (const s of state.sprouts) if (s.hp > 0) {
    const { cx, cy } = tileCenter(s.x, s.y); drawSprout(ctx, cx, cy, TILE, s.hp, s.maxHp);
  }
  if (state.shrine && state.shrine.hp > 0) {
    const { cx, cy } = tileCenter(state.shrine.x, state.shrine.y);
    drawShrine(ctx, cx, cy, state.shrine.hp, state.shrine.maxHp);
  }
  const sorted = [...state.units].filter(u => u.hp > 0).sort((a, b) => a.y - b.y);
  for (const u of sorted) {
    const { cx, cy } = tileCenter(u.x, u.y);
    if (state.selected && u.uid === state.selected.uid) {
      ctx.strokeStyle = P.gold; ctx.lineWidth = 4;
      roundedRect(ctx, BOARD_X + u.x * TILE + 3, BOARD_Y + u.y * TILE + 3, TILE - 6, TILE - 6, 10); ctx.stroke();
    }
    if (state.target && u.uid === state.target.uid) {
      ctx.strokeStyle = P.red; ctx.lineWidth = 4;
      roundedRect(ctx, BOARD_X + u.x * TILE + 3, BOARD_Y + u.y * TILE + 3, TILE - 6, TILE - 6, 10); ctx.stroke();
    }
    if (u.side === 'hero') drawHeroBody(ctx, u, cx, cy - 2, u.acted ? 1 : 1.12);
    else drawPestBody(ctx, u, cx, cy - 2, 1.12);
    if (u.acted && u.side === 'hero') { ctx.fillStyle = 'rgba(16,40,26,.35)'; ctx.fillRect(BOARD_X + u.x * TILE, BOARD_Y + u.y * TILE, TILE, TILE); }
    // name plate + HP pip
    const name = u.boss ? 'M. GNAW' : u.name;
    ctx.font = '800 11px Arial';
    const w = ctx.measureText(name).width + 12;
    ctx.fillStyle = u.side === 'pest' ? 'rgba(90,26,18,.88)' : 'rgba(16,40,26,.88)';
    roundedRect(ctx, cx - w / 2, BOARD_Y + u.y * TILE + 2, w, 16, 5); ctx.fill();
    label(ctx, name, cx, BOARD_Y + u.y * TILE + 10, 11, '#fff', 'center');
    ctx.beginPath(); ctx.arc(cx + TILE / 2 - 10, cy + 12, 11, 0, Math.PI * 2);
    ctx.fillStyle = u.side === 'pest' ? P.red : '#2f7d46'; ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    label(ctx, String(Math.max(0, u.hp)), cx + TILE / 2 - 10, cy + 13, 12, '#fff', 'center');
    drawHpBar(ctx, cx - 22, BOARD_Y + (u.y + 1) * TILE - 9, 44, u.hp, u.maxHp, u.side === 'pest' ? '#ff7a5c' : '#58c46a');
    if (u.pinned) label(ctx, 'PINNED', cx, cy + 26, 11, P.gold, 'center');
  }
  if (state.forecast && state.forecast.dest) {
    const a = tileCenter(state.forecast.defender.x, state.forecast.defender.y);
    const b = tileCenter(state.forecast.dest.x, state.forecast.dest.y);
    if (a.cx !== b.cx || a.cy !== b.cy) drawShoveArrow(ctx, a.cx + 22, a.cy, b.cx - 4, b.cy);
  }
  const now = performance.now();
  state.floaters = state.floaters.filter(fl => now - fl.born < 1600);
  for (const fl of state.floaters) {
    const rise = Math.max(0, now - fl.born) / 1600 * 18;
    ctx.font = '800 20px Arial';
    const w = ctx.measureText(fl.text).width + 24;
    ctx.fillStyle = P.red; roundedRect(ctx, fl.cx - w / 2, fl.cy - rise - 15, w, 30, 15); ctx.fill();
    label(ctx, fl.text, fl.cx, fl.cy - rise, 20, '#fff', 'center');
  }
  drawHazardMeters(ctx, state);
  drawTurnOrderPortraits(ctx, state);
  drawForecastPanel(ctx, state);
  drawObjectivesAndLog(ctx, state);
  drawAbilityCards(ctx, state, cardsForSelected());
}
function render() {
  const right = state.screen === 'squad' ? 'ASCENSION ' + state.ascension
    : state.screen === 'campaign' ? 'ASCENSION ' + state.ascension
    : 'ROUND ' + state.round + '/' + state.roundLimit;
  drawHeader(ctx, right);
  if (state.screen === 'squad') drawSquadScreen(ctx, state, state.boonChoices);
  else if (state.screen === 'campaign') drawCampaignScreen(ctx, state, save);
  else {
    drawBattle();
    if (state.screen === 'victory') drawVictoryOverlay(ctx, state);
    if (state.screen === 'defeat') {
      ctx.fillStyle = 'rgba(40,10,8,.85)'; ctx.fillRect(0, 52, 1280, 724);
      label(ctx, 'THE PESTS WIN', 640, 300, 80, '#ff8a7a', 'center');
      label(ctx, 'Sprouts lost — shove earlier, pin in thorns, undo with Z', 640, 380, 26, P.cream, 'center');
      label(ctx, 'ENTER — RETRY STAGE', 640, 460, 24, '#fff', 'center');
    }
  }
  drawLegend(ctx, state.boons);
  requestAnimationFrame(render);
}

// ---- input -----------------------------------------------------------------
function canvasPos(evt) {
  const r = canvas.getBoundingClientRect();
  return { x: (evt.clientX - r.left) * 1280 / r.width, y: (evt.clientY - r.top) * 800 / r.height };
}
function inRect(p, r) { return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h; }
canvas.addEventListener('click', evt => {
  const p = canvasPos(evt);
  if (state.screen === 'squad') {
    for (const r of rosterChipRects()) if (inRect(p, r) && !state.squadIds.includes(r.hero.id)) {
      state.squadIds[3] = r.hero.id; save.squad = state.squadIds.slice(); storeSave(save);
      state.log.push(r.hero.name + ' joins the squad');
      return;
    }
    boonCardRects().forEach((r, i) => { if (inRect(p, r)) chooseBoon(i); });
    return;
  }
  if (state.screen === 'campaign') {
    for (let i = 0; i <= 5; i++) if (p.x >= 150 + i * 56 && p.x <= 198 + i * 56 && p.y >= 114 && p.y <= 152) {
      state.ascension = i; save.ascension = i; storeSave(save); return;
    }
    for (const n of campaignNodeRects()) {
      if (Math.hypot(p.x - n.x, p.y - n.y) <= n.r && n.stage.index <= save.unlocked) { startStage(n.stage.index); return; }
    }
    return;
  }
  if (state.screen !== 'battle') return;
  const cards = cardsForSelected();
  abilityCardRects().forEach((r, i) => {
    if (inRect(p, r)) {
      if (cards[i].kind === 'wait') { if (state.selected) state.selected.acted = true; }
      else if (cards[i].kind === 'guard' || cards[i].kind === 'dash' || cards[i].kind === 'rally') {
        state.mode = cards[i].id;
        state.forecast = shoveIntoThornsForecast(state, state.selected, state.selected, cards[i]);
        executeForecast();
      } else { state.mode = cards[i].id; state.forecast = null; state.target = null; }
    }
  });
  for (const b of actionButtonRects()) if (inRect(p, b)) {
    if (b.id === 'undo') undoLastAction();
    if (b.id === 'danger') state.danger = !state.danger;
    if (b.id === 'end') endPlayerTurn();
    return;
  }
  const tx = Math.floor((p.x - BOARD_X) / TILE), ty = Math.floor((p.y - BOARD_Y) / TILE);
  if (!inBoard(tx, ty)) return;
  state.cursor = { x: tx, y: ty };
  const unit = unitAt(state.units, tx, ty);
  if (unit && unit.side === 'hero') {
    state.selected = unit; state.mode = 'shove'; state.forecast = null; state.target = null;
    return;
  }
  if (unit && state.target && unit.uid === state.target.uid) { executeForecast(); return; }
  if (unit) { selectTarget(unit); return; }
  // move selected hero
  const sel = state.selected;
  if (sel && !sel.moved && !sel.acted && moveRangeTiles(sel).has(tx + ',' + ty)) {
    pushUndo();
    sel.x = tx; sel.y = ty; sel.moved = true;
    const hz = hazardDamageFor(state.board[ty][tx], state.boons);
    if (hz) { sel.hp -= hz; state.log.push(sel.name + ' steps in hazards -' + hz); }
    state.forecast = null; state.target = null;
  }
});
function chooseBoon(i) {
  const boon = state.boonChoices[i];
  if (!boon) return;
  state.boons[boon.id] = (state.boons[boon.id] || 0) + 1;
  save.boons = { ...state.boons }; storeSave(save);
  state.log.push('Boon stacked: ' + boon.name + ' x' + state.boons[boon.id]);
  startStage(Math.min(23, state.stageIndex + 1));
}
window.addEventListener('keydown', evt => {
  const k = evt.key.toLowerCase();
  if (state.screen === 'victory' && k === 'enter') {
    state.boonChoices = [BOONS[0], BOONS[1], BOONS[2]];
    state.screen = 'squad'; return;
  }
  if (state.screen === 'defeat' && k === 'enter') { startStage(state.stageIndex); return; }
  if (state.screen === 'squad') {
    if (['1', '2', '3'].includes(k)) chooseBoon(Number(k) - 1);
    if (k === 'm') state.screen = 'campaign';
    if (k === 'enter') startStage(state.stageIndex);
    return;
  }
  if (state.screen === 'campaign') {
    if (k === 's') state.screen = 'squad';
    if (k === 'enter') startStage(state.stageIndex);
    return;
  }
  if (k === 'z') undoLastAction();
  else if (k === 'd') state.danger = !state.danger;
  else if (k === 'e') endPlayerTurn();
  else if (k === 's') state.screen = 'squad';
  else if (k === 'm') state.screen = 'campaign';
  else if (k === 'tab') {
    evt.preventDefault();
    const heroes = state.units.filter(u => u.side === 'hero' && u.hp > 0 && !u.acted);
    const i = heroes.findIndex(u => state.selected && u.uid === state.selected.uid);
    state.selected = heroes[(i + 1) % heroes.length] || state.selected;
    state.mode = 'shove'; state.forecast = null; state.target = null;
  }
  else if (['1', '2', '3', '4'].includes(k)) {
    const card = cardsForSelected()[Number(k) - 1];
    if (card.kind === 'wait') { if (state.selected) state.selected.acted = true; }
    else state.mode = card.id;
  }
  else if (k.startsWith('arrow')) {
    evt.preventDefault();
    const d = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k];
    state.cursor.x = Math.max(0, Math.min(11, state.cursor.x + d[0]));
    state.cursor.y = Math.max(0, Math.min(8, state.cursor.y + d[1]));
  }
  else if (k === 'enter') {
    if (state.forecast) executeForecast();
    else {
      const unit = unitAt(state.units, state.cursor.x, state.cursor.y);
      if (unit && unit.side === 'hero') state.selected = unit;
      else if (unit) selectTarget(unit);
    }
  }
  else if (k === 'escape') { state.forecast = null; state.target = null; }
});

// ---- deterministic demo states for screenshots (real game states) ----------
function demoCoverState() {
  state.boons = { barbed: 2, longhaft: 1, keen: 1 };
  state.ascension = 2;
  state.board = emptyBoard();
  const set = (x, y, t) => state.board[y][x] = t;
  set(5, 4, 'high'); set(2, 6, 'high'); set(9, 1, 'high');
  set(7, 4, 'thorn'); set(1, 3, 'thorn'); set(10, 1, 'thorn'); set(8, 3, 'thorn');
  set(4, 7, 'thorn'); set(10, 7, 'thorn'); set(11, 5, 'thorn');
  set(6, 1, 'pond'); set(4, 3, 'pond'); set(8, 7, 'pond'); set(10, 4, 'pond');
  set(8, 2, 'wall'); set(7, 6, 'wall');
  set(3, 1, 'hedge'); set(2, 4, 'hedge'); set(3, 7, 'hedge');
  state.squadIds = ['bram', 'mira', 'tomas', 'gus'];
  const bram = makeHeroUnit('bram', 5, 4);
  const mira = makeHeroUnit('mira', 2, 2);
  const tomas = makeHeroUnit('tomas', 6, 5); tomas.hp = 24;
  const gus = makeHeroUnit('gus', 3, 6); gus.hp = 30;
  const boss = makePestUnit('mother_gnaw', 6, 4); boss.hp = 14;
  const hopper = makePestUnit('hopper', 3, 3); hopper.hp = 10;
  const wasp = makePestUnit('wasp', 7, 2); wasp.hp = 9;
  const moth = makePestUnit('moth', 9, 3); moth.hp = 10;
  const sluggo = makePestUnit('sluggo', 7, 1);
  const aphid = makePestUnit('aphid', 8, 5);
  const mite = makePestUnit('mite', 9, 6); mite.hp = 6;
  const beetle = makePestUnit('beetle', 6, 6);
  const tick = makePestUnit('tick', 1, 6);
  const cater = makePestUnit('cater', 7, 7);
  state.units = [bram, mira, tomas, gus, boss, hopper, wasp, moth, sluggo, aphid, mite, beetle, tick, cater];
  state.sprouts = sproutTiles().map(([x, y]) => ({ x, y, hp: 10, maxHp: 10 }));
  state.shrine = null;
  state.round = 3; state.roundLimit = 9;
  state.hazard = 57; state.shoves = 18; state.deaths = 0;
  state.objective = 'PROTECT 3 SPROUTS';
  state.log = ['TOMAS shoved SLUGGO into POND +5', 'MIRA crits APHID for 6 (flank)',
    'MOTHER GNAW telegraphs !5 on SPROUT'];
  state.turnOrder = [mira, hopper, moth, bram, wasp, mite, tomas, gus];
  bram.moved = true; // Bram already stepped onto the terrace — this is the shove moment
  state.selected = bram; state.mode = 'shove'; state.cursor = { x: 6, y: 4 };
  selectTarget(boss);
  const dest = tileCenter(7, 4);
  state.floaters = [{ cx: dest.cx + 44, cy: dest.cy - 46, text: 'THORNS -12', color: P.red, born: performance.now() + 1e9 }];
  state.screen = 'battle';
}
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'cover') demoCoverState();
else if (shot === 'victory') {
  demoCoverState();
  state.round = 5; state.grade = 'S';
  state.victoryLine = 'BOSS SHOVED INTO THORNS -12';
  state.screen = 'victory';
} else if (shot === 'squad') {
  demoCoverState();
  state.boonChoices = [BOONS[0], BOONS[1], BOONS[2]];
  state.screen = 'squad';
} else if (shot === 'campaign') {
  demoCoverState();
  save.unlocked = Math.max(save.unlocked, 11);
  save.bestHazard = Math.max(save.bestHazard, 57);
  save.bestShoves = Math.max(save.bestShoves, 18);
  save.bestGrade = 'S';
  state.stageIndex = 11;
  state.screen = 'campaign';
} else {
  startStage(Math.min(save.unlocked || 0, 23));
}
window.__sproutguard = { state, startStage, executeForecast, endPlayerTurn, undoLastAction, selectTarget };
render();
