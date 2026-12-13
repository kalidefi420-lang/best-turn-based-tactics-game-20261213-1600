// main.js — Sproutguard: shove the pests, save the sprouts.
// Turn-based tactics with perfect information: every pest telegraphs its
// attack, every shove previews its damage, positioning is the puzzle.
import { HEROES, heroById, startingSquad } from './units.js';
import { PESTS, BOSSES, pestById, bossForStage, bossPhaseTwoCheck } from './enemies.js';
import { ABILITIES, abilityById } from './abilities.js';
import { STAGES, BIOMES, stageByNumber, biomeById, buildBoard, ascensionTier } from './maps.js';
import { moveRangeTiles, attackRangeTiles, unitAt, manhattan } from './pathfinding.js';
import { damagePreview, knockbackIntoHazard, checkWinLose } from './combat.js';
import { planEnemyTurn, runEnemyPhase, spawnWave } from './ai.js';
import { drawHero, drawPest, drawSprout, drawTerrainTile } from './art.js';
import { VIEW_W, VIEW_H, BOARD_X, BOARD_Y, TILE_W, TILE_H, PANEL_X, PANEL_W,
  tileCenter, tileFromPixel, roundRect, bigText, drawHpOrb, drawIntentBadge,
  drawTurnOrderStrip, drawCountBadges, drawObjectiveChecklist,
  drawDamagePreviewPanel, drawButton, drawShoveArrow } from './ui.js';
import { loadSave, recordStageWin, seededRandom } from './save.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let uidSeq = 1;
const save = loadSave();
const state = {
  mode: 'battle', stage: 1, turn: 1, board: [], heroes: [], pests: [], sprouts: [],
  selected: null, hover: null, cursor: { x: 3, y: 2 }, abilityMode: false,
  floats: [], particles: [], banner: '', result: null, staged: null, time: 0,
  buttons: [], squadPick: [...(save.squad || startingSquad())],
};
function makeHero(id, x, y) {
  const base = heroById(id);
  return { ...base, uid: uidSeq++, side: 'hero', x, y, maxHp: base.hp, moved: false, acted: false };
}
function makePest(id, x, y, boss = false) {
  const base = pestById(id);
  const asc = ascensionTier(save.ascension || 0);
  return { ...base, uid: uidSeq++, side: 'pest', x, y, boss,
    hp: base.hp + asc.pestHp, maxHp: base.hp + asc.pestHp, dmg: base.dmg + asc.pestDmg, stunned: false };
}
function makeSprouts(board) {
  const out = [];
  board.forEach((row, y) => row.forEach((t, x) => {
    if (t === 'sprout') out.push({ uid: uidSeq++, side: 'sprout', isSprout: true, name: 'Sprout', x, y, hp: 6, maxHp: 6 });
  }));
  return out;
}
export function startStage(stageNum) {
  const stage = stageByNumber(stageNum);
  state.stage = stageNum; state.turn = 1; state.result = null; state.mode = 'battle';
  state.board = buildBoard(stage);
  state.sprouts = makeSprouts(state.board);
  const spots = [[2,1],[2,3],[1,2],[1,4]];
  state.heroes = state.squadPick.slice(0, 4).map((id, i) => makeHero(id, spots[i][0], spots[i][1]));
  const rnd = seededRandom(stage.seed);
  state.pests = [];
  const kinds = spawnWave(stage, save.ascension || 0);
  kinds.forEach((kind, i) => {
    let x = 6 + Math.floor(rnd() * 2), y = Math.floor(rnd() * 6), guard = 0;
    while ((unitAt([...state.heroes, ...state.pests], x, y) || state.board[y][x] === 'stone') && guard++ < 60) {
      x = 5 + Math.floor(rnd() * 3); y = Math.floor(rnd() * 6);
    }
    state.pests.push(makePest(kind, x, y));
  });
  const boss = bossForStage(stageNum);
  if (boss) state.pests.push(makePest(boss.id, 6, 2, true));
  state.selected = state.heroes[0];
  state.banner = `STAGE ${stageNum}: ${stage.name.toUpperCase()}`;
  state.floats = []; state.particles = [];
}
function stagedBoard(rows) { return rows.map(r => r.split('').map(ch =>
  ({ '.':'grass', 'T':'thorns', 'P':'pond', 'S':'stone', 'U':'sun', 'G':'sprout' }[ch]))); }
export function stageCoverScene() {
  // The cover: one action moment, every system readable at 768x480.
  state.mode = 'battle'; state.stage = 4; state.turn = 3; state.result = null; state.staged = 'cover';
  state.board = stagedBoard([
    '...S..A.'.replace('A','.'),
    'G.....PP',
    '....TT..',
    'G....T.P',
    '..U...T.',
    'G...TS..',
  ]);
  state.sprouts = makeSprouts(state.board);
  state.heroes = [makeHero('tomato',3,2), makeHero('carrot',2,3), makeHero('broccoli',2,1), makeHero('corn',1,4)];
  state.pests = [makePest('beetle',4,2), makePest('aphid',6,0), makePest('caterpillar',5,3),
                 makePest('wasp',7,1), makePest('slug',6,4)];
  state.pests[0].hp = 7;
  state.selected = state.heroes[0];
  state.hover = { x: 4, y: 2 };
  state.banner = '';
  state.floats = [{ x: 4, y: 2, text: '-7', color: '#ffd60a', t: 0, big: true }];
}
export function stageBossScene() {
  state.mode = 'battle'; state.stage = 6; state.turn = 5; state.result = null; state.staged = 'boss';
  state.board = stagedBoard([
    '....PP..',
    'G...PPT.',
    '......T.',
    'G..U....',
    '....TT.P',
    'G...S...',
  ]);
  state.sprouts = makeSprouts(state.board);
  state.heroes = [makeHero('broccoli',3,2), makeHero('tomato',2,3), makeHero('melon',1,1), makeHero('corn',2,4)];
  state.pests = [makePest('slugking',4,2,true), makePest('aphid',6,4), makePest('wasp',7,0), makePest('slug',6,3)];
  state.pests[0].hp = 13; // phase two
  state.selected = state.heroes[0];
  state.hover = { x: 4, y: 2 };
  state.banner = 'BOSS PHASE II';
  state.floats = [{ x: 4, y: 2, text: '-8', color: '#ffd60a', t: 0, big: true }];
}
function selectedPreview() {
  const sel = state.selected;
  if (!sel || sel.side !== 'hero') return null;
  const target = state.hover ? unitAt(state.pests, state.hover.x, state.hover.y) : null;
  const pest = target || state.pests.find(p => p.hp > 0 && manhattan(sel, p) <= sel.range + 1);
  if (!pest) return null;
  const ability = state.abilityMode ? abilityById(sel.ability) : null;
  const preview = damagePreview(sel, pest, state.board, [...state.heroes, ...state.pests, ...state.sprouts], ability);
  return { pest, preview };
}
function spawnParticles(x, y, color, n = 14) {
  const { px, py } = tileCenter(x, y);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    state.particles.push({ px, py, vx: Math.cos(a) * 130, vy: Math.sin(a) * 130 - 60, t: 0, color });
  }
}
function applyEvents(events) {
  for (const e of events) {
    if (e.kind === 'damage') {
      state.floats.push({ x: e.x, y: e.y, text: `-${e.amount}`, color: '#ffd60a', t: 0, big: e.amount >= 6 });
      spawnParticles(e.x, e.y, '#ffd60a');
    }
    if (e.kind === 'defeat') { spawnParticles(e.x, e.y, '#7ed321', 22);
      state.floats.push({ x: e.x, y: e.y, text: 'DOWN!', color: '#7ed321', t: 0, big: true }); }
  }
}
export function heroAttack(hero, pest) {
  const events = [];
  const ability = state.abilityMode ? abilityById(hero.ability) : null;
  if (ability && ability.id === 'tearGas') pest.stunned = true;
  if (ability && ability.dmg < 0) { hero.hp = Math.min(hero.maxHp, hero.hp - ability.dmg); }
  else knockbackIntoHazard(hero, pest, state.board,
    [...state.heroes, ...state.pests, ...state.sprouts], ability, events);
  hero.acted = true; state.abilityMode = false;
  applyEvents(events);
  afterAction();
}
export function endTurn() {
  if (state.result) return;
  const events = [];
  runEnemyPhase(state, events);
  applyEvents(events);
  state.turn++;
  for (const h of state.heroes) { h.moved = false; h.acted = false; }
  state.selected = state.heroes.find(h => h.hp > 0) || null;
  state.banner = `TURN ${state.turn}`;
  afterAction();
}
function afterAction() {
  const result = checkWinLose(state.heroes, state.pests, state.sprouts);
  if (result && !state.staged) {
    state.result = result;
    if (result === 'win') recordStageWin(save, state.stage);
  }
}
function handleTileClick(x, y) {
  if (state.mode !== 'battle' || state.result) return;
  const all = [...state.heroes, ...state.pests, ...state.sprouts];
  const clicked = unitAt(all, x, y);
  const sel = state.selected;
  if (clicked && clicked.side === 'hero') { state.selected = clicked; state.cursor = { x, y }; return; }
  if (!sel || sel.hp <= 0) return;
  if (clicked && clicked.side === 'pest' && !sel.acted && manhattan(sel, clicked) <= sel.range) {
    heroAttack(sel, clicked); return;
  }
  if (!sel.moved && !clicked) {
    const tiles = moveRangeTiles(sel, state.board, all);
    if (tiles.some(t => t.x === x && t.y === y)) {
      sel.x = x; sel.y = y; sel.moved = true; spawnParticles(x, y, '#b8f0c0', 8);
    }
  }
  state.cursor = { x, y };
}
function drawBackground() {
  const biome = biomeById(stageByNumber(state.stage).biome);
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, biome.sky); grad.addColorStop(0.35, '#e8f7d8'); grad.addColorStop(1, '#3d7a34');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // distant hedge + sun, bright garden identity
  ctx.fillStyle = 'rgba(46,125,50,0.55)';
  for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.arc(i * 100 + 30, 86, 46, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#ffd60a'; ctx.beginPath(); ctx.arc(1218, 52, 34, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,214,10,0.35)'; ctx.beginPath(); ctx.arc(1218, 52, 50, 0, 7); ctx.fill();
}
function drawBattle() {
  drawBackground();
  const biome = biomeById(stageByNumber(state.stage).biome);
  const sel = state.selected;
  const all = [...state.heroes, ...state.pests, ...state.sprouts];
  const intents = planEnemyTurn(state);
  // board frame
  roundRect(ctx, BOARD_X - 8, BOARD_Y - 8, TILE_W * 8 + 16, TILE_H * 6 + 16, 18, '#5a3d1e', '#3d2810');
  for (let y = 0; y < 6; y++) for (let x = 0; x < 8; x++) {
    drawTerrainTile(ctx, state.board[y][x], BOARD_X + x * TILE_W, BOARD_Y + y * TILE_H,
      TILE_W, TILE_H, (x + y) % 2 === 0, biome);
  }
  // telegraphed target tiles (red outline = pest will strike here)
  for (const intent of intents) {
    if (!intent) continue;
    ctx.strokeStyle = '#ff2e4d'; ctx.lineWidth = 6;
    ctx.strokeRect(BOARD_X + intent.targetX * TILE_W + 5, BOARD_Y + intent.targetY * TILE_H + 5, TILE_W - 10, TILE_H - 10);
  }
  // move range (blue) + attack range (red) for selected hero
  if (sel && sel.side === 'hero' && sel.hp > 0) {
    if (!sel.moved) for (const t of moveRangeTiles(sel, state.board, all)) {
      ctx.fillStyle = 'rgba(40,140,255,0.34)';
      ctx.fillRect(BOARD_X + t.x * TILE_W + 4, BOARD_Y + t.y * TILE_H + 4, TILE_W - 8, TILE_H - 8);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.arc(BOARD_X + t.x * TILE_W + TILE_W / 2, BOARD_Y + t.y * TILE_H + TILE_H / 2, 7, 0, 7); ctx.fill();
    }
    for (const t of attackRangeTiles(sel)) {
      const pest = unitAt(state.pests, t.x, t.y);
      ctx.strokeStyle = pest ? '#ff2e4d' : 'rgba(255,80,80,0.55)'; ctx.lineWidth = pest ? 7 : 4;
      ctx.strokeRect(BOARD_X + t.x * TILE_W + 6, BOARD_Y + t.y * TILE_H + 6, TILE_W - 12, TILE_H - 12);
    }
    const { px, py } = tileCenter(sel.x, sel.y);
    ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.ellipse(px, py + 34, 46, 15, 0, 0, 7); ctx.stroke();
  }
  // cursor
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3;
  ctx.strokeRect(BOARD_X + state.cursor.x * TILE_W + 2, BOARD_Y + state.cursor.y * TILE_H + 2, TILE_W - 4, TILE_H - 4);
  // sprouts, then units sorted by row
  for (const s of state.sprouts) if (s.hp > 0) {
    const { px, py } = tileCenter(s.x, s.y);
    drawSprout(ctx, px, py + 6, 40, s.hp, s.maxHp);
    drawHpOrb(ctx, px + 38, py - 32, s.hp, s.maxHp, true);
  }
  const units = [...state.heroes, ...state.pests].filter(u => u.hp > 0).sort((a, b) => a.y - b.y);
  const previewInfo = selectedPreview();
  if (previewInfo && previewInfo.preview.land.steps > 0) {
    drawShoveArrow(ctx, previewInfo.pest, previewInfo.preview.land);
    const { px, py } = tileCenter(previewInfo.preview.land.x, previewInfo.preview.land.y);
    bigText(ctx, previewInfo.preview.label || 'SHOVE!', px, py - 72, 25, '#ffd60a');
  }
  for (const u of units) {
    const { px, py } = tileCenter(u.x, u.y);
    const raised = sel && u.uid === sel.uid ? -12 : 0;
    if (u.side === 'hero') drawHero(ctx, u, px, py + raised, 40);
    else drawPest(ctx, u, px, py, u.boss ? 42 : 38);
    drawHpOrb(ctx, px + 40, py + 30, u.hp, u.maxHp, u.side === 'hero');
    if (u.side === 'hero' && u.acted) bigText(ctx, 'DONE', px, py - 52, 17, '#d8e8d8');
  }
  // intent badges above pests
  for (const intent of intents) {
    if (!intent) continue;
    const pest = state.pests.find(p => p.uid === intent.pestId);
    if (!pest || pest.hp <= 0) continue;
    const { px, py } = tileCenter(pest.x, pest.y);
    drawIntentBadge(ctx, px - 34, py - 44, intent.dmg);
  }
  drawTurnOrderStrip(ctx, state.heroes, state.pests, sel ? sel.uid : -1);
  // title + turn banner
  bigText(ctx, 'SPROUTGUARD', 122, 30, 27, '#14532d', 'center');
  bigText(ctx, `STAGE ${state.stage}`, 122, 58, 18, '#1d7a3a');
  roundRect(ctx, 892, 8, 250, 66, 16, '#d7263d', '#fff');
  bigText(ctx, `TURN ${state.turn}`, 1017, 42, 38, '#fff');
  if (state.banner && state.staged === 'boss') {
    roundRect(ctx, 250, 602, 600, 48, 14, '#7b2d8e', '#fff');
    bigText(ctx, 'BOSS SHOVED INTO THORNS −8!', 550, 627, 29, '#fff');
  }
  drawSidePanel(previewInfo);
  drawBottomStrip();
  // floats + particles
  for (const p of state.particles) {
    ctx.fillStyle = p.color; ctx.globalAlpha = Math.max(0, 1 - p.t * 1.6);
    ctx.beginPath(); ctx.arc(p.px, p.py, 6, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  }
  for (const f of state.floats) {
    const { px, py } = tileCenter(f.x, f.y);
    bigText(ctx, f.text, px + 34, py - 66 - f.t * 30, f.big ? 46 : 32, f.color);
  }
  if (state.result) {
    ctx.fillStyle = 'rgba(10,30,16,0.72)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    bigText(ctx, state.result === 'win' ? 'GARDEN SAVED!' : 'SPROUTS LOST', 640, 300, 84,
      state.result === 'win' ? '#7ed321' : '#ff5f6d');
    bigText(ctx, state.result === 'win' ? 'Click / Enter: next stage' : 'Click / R: retry stage', 640, 380, 32, '#fff');
  }
}
function drawSidePanel(previewInfo) {
  const alivePests = state.pests.filter(p => p.hp > 0).length;
  const aliveSprouts = state.sprouts.filter(s => s.hp > 0).length;
  drawObjectiveChecklist(ctx, PANEL_X, 92, [
    { text: `Protect ${aliveSprouts}/3 sprouts`, done: aliveSprouts === 3 },
    { text: `Defeat ${alivePests} pests`, done: alivePests === 0 },
    { text: 'Shove pests into hazards', done: !!previewInfo && previewInfo.preview.hazard > 0 },
  ]);
  let y = 92 + 34 + 3 * 34 + 14;
  if (previewInfo) {
    drawDamagePreviewPanel(ctx, PANEL_X, y, previewInfo.preview, previewInfo.pest.name);
    y += 132;
  }
  const sel = state.selected;
  if (sel && sel.side === 'hero') {
    roundRect(ctx, PANEL_X, y, PANEL_W, 86, 14, 'rgba(255,252,235,0.97)', sel.color);
    drawHero(ctx, sel, PANEL_X + 48, y + 44, 34);
    bigText(ctx, sel.title, PANEL_X + 96, y + 28, 23, '#20301f', 'left');
    bigText(ctx, `MOVE ${sel.move} · RNG ${sel.range} · DMG ${sel.dmg} · SHOVE ${sel.shove}`,
      PANEL_X + 96, y + 58, 17, '#40603f', 'left', 800);
    y += 98;
  }
  drawCountBadges(ctx, PANEL_X, y, [
    { value: HEROES.length, label: 'HEROES', color: '#1d7a3a' },
    { value: ABILITIES.length, label: 'ABILITIES', color: '#7b2d8e' },
    { value: STAGES.length, label: 'STAGES', color: '#1565c0' },
    { value: PESTS.length + BOSSES.length, label: 'PESTS', color: '#b02020' },
  ]);
  y += 136;
  state.buttons = [
    { id: 'ability', x: PANEL_X, y, w: 172, h: 52 },
    { id: 'end', x: PANEL_X + 188, y, w: 172, h: 52 },
    { id: 'map', x: PANEL_X, y: y + 62, w: 172, h: 44, size: 20 },
    { id: 'squad', x: PANEL_X + 188, y: y + 62, w: 172, h: 44, size: 20 },
  ];
  const ability = sel && sel.side === 'hero' ? abilityById(sel.ability) : null;
  drawButton(ctx, state.buttons[0], ability ? ability.icon : 'ABILITY', state.abilityMode ? '#d7263d' : '#7b2d8e');
  drawButton(ctx, state.buttons[1], 'END TURN', '#d7263d');
  drawButton(ctx, state.buttons[2], 'CAMPAIGN MAP', '#1565c0');
  drawButton(ctx, state.buttons[3], 'SQUAD', '#1d7a3a');
}
function drawBottomStrip() {
  roundRect(ctx, 24, 664, 856, 48, 14, '#14532d', '#7ed321');
  bigText(ctx, 'SHOVE PESTS INTO THORNS +4  ·  POND +3  ·  WALL +2', 452, 689, 27, '#eaffea');
}
function drawMap() {
  drawBackground();
  bigText(ctx, 'CAMPAIGN — 24 STAGES · 4 BIOMES · BOSS EVERY 6', 640, 52, 40, '#14532d');
  BIOMES.forEach((b, i) => {
    roundRect(ctx, 40, 100 + i * 140, 1200, 128, 18, b.grass, 'rgba(255,255,255,0.7)');
    bigText(ctx, b.name.toUpperCase(), 70, 132 + i * 140, 24, '#fff', 'left');
  });
  // winding path
  ctx.strokeStyle = '#fff8dc'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath();
  const pts = STAGES.map((s, i) => {
    const row = Math.floor(i / 6), col = i % 6;
    const x = row % 2 === 0 ? 250 + col * 165 : 250 + (5 - col) * 165;
    return { x, y: 168 + row * 140, s };
  });
  pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
  ctx.stroke();
  state.buttons = [];
  for (const p of pts) {
    const unlocked = p.s.stage <= (save.unlockedStage || 1) || p.s.stage <= state.stage;
    const r = p.s.boss ? 44 : 34;
    ctx.fillStyle = p.s.boss ? '#7b2d8e' : (unlocked ? '#ffd60a' : '#8a94a6');
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = '#fff'; ctx.stroke();
    bigText(ctx, String(p.s.stage), p.x, p.y + 1, p.s.boss ? 34 : 28, p.s.boss ? '#fff' : '#20301f');
    if (p.s.boss) bigText(ctx, 'BOSS', p.x, p.y - 58, 20, '#7b2d8e');
    state.buttons.push({ id: 'stage', stage: p.s.stage, x: p.x - r, y: p.y - r, w: r * 2, h: r * 2 });
  }
  drawCountBadges(ctx, 452, 646, [
    { value: 24, label: 'STAGES', color: '#1565c0' }, { value: 4, label: 'BIOMES', color: '#1d7a3a' },
  ]);
  bigText(ctx, `ASCENSION ${save.ascension || 0}/10`, 1080, 678, 28, '#7b2d8e');
}
function drawSquad() {
  drawBackground();
  bigText(ctx, 'PICK YOUR SQUAD — 12 HEROES · 18 ABILITIES', 640, 48, 40, '#14532d');
  state.buttons = [];
  HEROES.forEach((hero, i) => {
    const x = 40 + (i % 6) * 202, y = 88 + Math.floor(i / 6) * 238;
    const picked = state.squadPick.includes(hero.id);
    roundRect(ctx, x, y, 188, 222, 18, picked ? '#fff3b0' : 'rgba(255,252,235,0.96)',
      picked ? '#ffd60a' : hero.color);
    drawHero(ctx, hero, x + 94, y + 82, 52);
    bigText(ctx, hero.title, x + 94, y + 152, 19, '#20301f');
    bigText(ctx, hero.role, x + 94, y + 178, 18, hero.dark);
    bigText(ctx, `HP ${hero.hp} · DMG ${hero.dmg}`, x + 94, y + 202, 16, '#40603f');
    if (picked) { ctx.fillStyle = '#1d7a3a'; ctx.beginPath(); ctx.arc(x + 164, y + 26, 20, 0, 7); ctx.fill();
      bigText(ctx, '✓', x + 164, y + 27, 24, '#fff'); }
    state.buttons.push({ id: 'hero', heroId: hero.id, x, y, w: 188, h: 222 });
  });
  // ability chips: all 18, readable as a system at shrink scale
  ABILITIES.forEach((a, i) => {
    const x = 40 + (i % 9) * 134, y = 580 + Math.floor(i / 9) * 52;
    roundRect(ctx, x, y, 124, 42, 10, '#3d1450', '#c77dff');
    bigText(ctx, a.icon, x + 62, y + 22, 16, '#fff');
  });
  bigText(ctx, `SQUAD ${state.squadPick.length}/4 — click heroes, then BATTLE`, 500, 700, 22, '#14532d');
  state.buttons.push({ id: 'battle', x: 1030, y: 676, w: 210, h: 40, size: 20 });
  drawButton(ctx, state.buttons[state.buttons.length - 1], 'TO BATTLE', '#d7263d');
}
function draw() {
  if (state.mode === 'map') drawMap();
  else if (state.mode === 'squad') drawSquad();
  else drawBattle();
}
export function advanceTime(ms) {
  state.time += ms;
  const dt = ms / 1000;
  for (const f of state.floats) f.t += dt;
  state.floats = state.floats.filter(f => f.t < 1.6);
  for (const p of state.particles) { p.t += dt; p.px += p.vx * dt; p.py += p.vy * dt; p.vy += 260 * dt; }
  state.particles = state.particles.filter(p => p.t < 0.7);
  draw();
}
export function renderGameToText() {
  return JSON.stringify({
    mode: state.mode, stage: state.stage, turn: state.turn, result: state.result,
    heroes: state.heroes.map(h => ({ id: h.id, x: h.x, y: h.y, hp: h.hp, moved: h.moved, acted: h.acted })),
    pests: state.pests.map(p => ({ id: p.id, x: p.x, y: p.y, hp: p.hp, boss: !!p.boss })),
    sprouts: state.sprouts.map(s => ({ x: s.x, y: s.y, hp: s.hp })),
    selected: state.selected ? state.selected.id : null,
    counts: { heroes: HEROES.length, abilities: ABILITIES.length, stages: STAGES.length,
              pests: PESTS.length, bosses: BOSSES.length, biomes: BIOMES.length },
  });
}
function onClick(px, py) {
  for (const b of state.buttons) {
    if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) {
      if (b.id === 'end') endTurn();
      else if (b.id === 'ability') state.abilityMode = !state.abilityMode;
      else if (b.id === 'map') state.mode = 'map';
      else if (b.id === 'squad') state.mode = 'squad';
      else if (b.id === 'stage') { state.staged = null; startStage(b.stage); }
      else if (b.id === 'battle') { state.staged = null; startStage(state.stage); }
      else if (b.id === 'hero') {
        const i = state.squadPick.indexOf(b.heroId);
        if (i >= 0) state.squadPick.splice(i, 1);
        else if (state.squadPick.length < 4) state.squadPick.push(b.heroId);
        save.squad = [...state.squadPick];
      }
      draw(); return;
    }
  }
  if (state.result) {
    state.staged = null;
    startStage(state.result === 'win' ? Math.min(24, state.stage + 1) : state.stage);
    draw(); return;
  }
  const tile = tileFromPixel(px, py);
  if (tile) { handleTileClick(tile.x, tile.y); draw(); }
}
canvas.addEventListener('click', e => {
  const rect = canvas.getBoundingClientRect();
  onClick((e.clientX - rect.left) * VIEW_W / rect.width, (e.clientY - rect.top) * VIEW_H / rect.height);
});
canvas.addEventListener('mousemove', e => {
  const rect = canvas.getBoundingClientRect();
  const px = (e.clientX - rect.left) * VIEW_W / rect.width;
  const py = (e.clientY - rect.top) * VIEW_H / rect.height;
  state.hover = tileFromPixel(px, py);
  draw();
});
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 'arrowleft') state.cursor.x = Math.max(0, state.cursor.x - 1);
  else if (k === 'arrowright') state.cursor.x = Math.min(7, state.cursor.x + 1);
  else if (k === 'arrowup') state.cursor.y = Math.max(0, state.cursor.y - 1);
  else if (k === 'arrowdown') state.cursor.y = Math.min(5, state.cursor.y + 1);
  else if (k === 'enter' || k === ' ') { state.hover = { ...state.cursor }; onClick(
    BOARD_X + state.cursor.x * TILE_W + 10, BOARD_Y + state.cursor.y * TILE_H + 10); return; }
  else if (k === 'e') endTurn();
  else if (k === 'a') state.abilityMode = !state.abilityMode;
  else if (k === 'm') state.mode = state.mode === 'map' ? 'battle' : 'map';
  else if (k === 's') state.mode = state.mode === 'squad' ? 'battle' : 'squad';
  else if (k === 'r') { state.staged = null; startStage(state.stage); }
  else if (['1','2','3','4'].includes(k)) {
    const h = state.heroes[Number(k) - 1];
    if (h && h.hp > 0) { state.selected = h; state.cursor = { x: h.x, y: h.y }; }
  } else return;
  e.preventDefault(); draw();
});
// Deterministic test hooks (web-game-dev-loop) + screenshot scene routing.
window.render_game_to_text = renderGameToText;
window.advanceTime = advanceTime;
window.__sproutguard = { state, startStage, stageCoverScene, stageBossScene, endTurn, draw };
const scene = (location.hash || '').replace('#', '');
if (scene === 'cover') stageCoverScene();
else if (scene === 'boss') stageBossScene();
else if (scene === 'map') { startStage(9); state.mode = 'map'; }
else if (scene === 'squad') { startStage(1); state.mode = 'squad';
  state.squadPick = ['tomato','carrot','broccoli','corn']; }
else startStage(Math.min(24, save.unlockedStage || 1));
draw();
