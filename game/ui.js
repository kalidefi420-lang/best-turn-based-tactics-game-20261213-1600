// Sproutguard interface: hazard meters up top, portrait chips in turn order,
// a forecast with attacker/defender portraits, ability cards with AP cost,
// objectives, battle log, undo — calm cream panels on deep green.
import { PALETTE_CREAM_AND_DEEP_GREEN as P, roundedRect, label, drawPortrait, drawHeroBody, drawPestBody, drawHpBar } from './art.js';
import { HEROES } from './heroes.js';
import { PESTS, BOSSES } from './pests.js';
import { ABILITY_COUNT_32 } from './abilities.js';
import { STAGES, BIOMES, ascensionTier } from './stages.js';
import { BOONS, boonById, stackedBoonLine } from './save.js';
import { hazardChipLabel } from './terrain.js';

export const BOARD_X = 16, BOARD_Y = 60, TILE = 68;
export const PANEL_X = 848, PANEL_W = 416;
export function tileCenter(x, y) { return { cx: BOARD_X + x * TILE + TILE / 2, cy: BOARD_Y + y * TILE + TILE / 2 }; }
export function abilityCardRects() {
  return [0, 1, 2, 3].map(i => ({ x: 16 + i * 208, y: 684, w: 196, h: 84 }));
}
export function actionButtonRects() {
  return [
    { id: 'undo', x: 848, y: 684, w: 130, h: 84, text: 'UNDO (Z)' },
    { id: 'danger', x: 986, y: 684, w: 130, h: 84, text: 'DANGER' },
    { id: 'end', x: 1124, y: 684, w: 140, h: 84, text: 'END TURN' },
  ];
}
function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill; roundedRect(ctx, x, y, w, h, 12); ctx.fill();
}
export function drawHeader(ctx, rightText) {
  ctx.fillStyle = P.frameDark; ctx.fillRect(0, 0, 1280, 52);
  label(ctx, 'SPROUTGUARD', 16, 27, 26, P.gold);
  label(ctx, 'SHOVE PESTS INTO THORNS — HAZARD DAMAGE WINS', 640, 27, 27, P.cream, 'center');
  label(ctx, rightText, 1264, 27, 24, P.gold, 'right');
}
export function drawLegend(ctx, boons) {
  ctx.fillStyle = P.frameDark; ctx.fillRect(0, 776, 1280, 24);
  const items = [
    ['#f6ecd2', 'THORNS ' + hazardChipLabel('thorn', boons) + ' (4+' + (boons.barbed || 0) + ' barbed)'],
    ['#4a90c4', 'POND ' + hazardChipLabel('pond', boons)],
    ['#b8bca8', 'WALL ' + hazardChipLabel('wall', boons)],
    ['#2f6b3e', 'HEDGE -20 HIT'],
    ['#a8c476', 'HIGH +5 HIT'],
    ['#c0392b', 'DANGER = REACH'],
  ];
  let x = 16;
  ctx.font = '800 15px Arial';
  for (const [color, text] of items) {
    ctx.fillStyle = color; ctx.fillRect(x, 782, 14, 12);
    label(ctx, text, x + 20, 789, 15, P.cream);
    x += 34 + ctx.measureText(text).width + 26;
  }
}

export function drawHazardMeters(ctx, state) {
  panel(ctx, PANEL_X, 60, PANEL_W, 66, '#7c2d1e');
  ctx.strokeStyle = P.gold; ctx.lineWidth = 2; roundedRect(ctx, PANEL_X, 60, PANEL_W, 66, 12); ctx.stroke();
  label(ctx, 'HAZARD DMG', PANEL_X + 16, 78, 15, '#ffd9a8');
  label(ctx, String(state.hazard), PANEL_X + 16, 106, 40, '#fff');
  label(ctx, 'terrain is the weapon', PANEL_X + PANEL_W / 2, 104, 17, '#ffd9a8', 'center', 600);
  label(ctx, 'SHOVES', PANEL_X + PANEL_W - 16, 78, 15, '#ffd9a8', 'right');
  label(ctx, String(state.shoves), PANEL_X + PANEL_W - 16, 106, 40, P.gold, 'right');
}

// Turn order as portrait chips: face, name, HP — who acts next at a glance.
export function drawTurnOrderPortraits(ctx, state) {
  panel(ctx, PANEL_X, 134, PANEL_W, 104, P.panel);
  label(ctx, 'TURN ORDER', PANEL_X + 14, 150, 15, P.gold);
  const order = state.turnOrder.slice(0, 8);
  order.forEach((u, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = PANEL_X + 10 + col * 101, y = 162 + row * 38;
    const active = state.selected && u.id === state.selected.id;
    panel(ctx, x, y, 96, 34, active ? P.gold : (u.side === 'pest' ? '#8a3a2e' : '#2f7d46'));
    drawPortrait(ctx, u, x + 17, y + 17, 14);
    label(ctx, u.name.split(' ')[0].slice(0, 7), x + 35, y + 11, 12, active ? P.ink : '#fff');
    label(ctx, 'HP ' + Math.max(0, u.hp), x + 35, y + 25, 11, active ? P.ink : '#ffe9a8');
  });
}

// Forecast with attacker and defender portraits flanking the arithmetic.
export function drawForecastPanel(ctx, state) {
  panel(ctx, PANEL_X, 246, PANEL_W, 204, P.cream);
  label(ctx, 'COMBAT FORECAST', PANEL_X + 16, 264, 15, '#8a6420');
  const f = state.forecast;
  if (!f) {
    label(ctx, 'Select a guardian, then a pest.', PANEL_X + 16, 300, 19, P.ink);
    label(ctx, 'Shove it into thorns — hazards', PANEL_X + 16, 330, 19, P.ink);
    label(ctx, 'deal double to every pest.', PANEL_X + 16, 358, 19, P.ink);
    label(ctx, 'Click again / Enter to confirm · Z undo', PANEL_X + 16, 398, 15, '#6a7a5a');
    return;
  }
  drawPortrait(ctx, f.attacker, PANEL_X + 42, 304, 28);
  drawPortrait(ctx, f.defender, PANEL_X + PANEL_W - 42, 304, 28);
  label(ctx, f.attacker.name, PANEL_X + 42, 346, 14, P.ink, 'center');
  label(ctx, f.defender.name, PANEL_X + PANEL_W - 10, 346, 13, P.red, 'right');
  label(ctx, 'HIT ' + f.hit + '%', PANEL_X + 138, 304, 27, '#1a6ab0', 'center');
  label(ctx, '→', PANEL_X + PANEL_W / 2, 304, 24, P.red, 'center');
  label(ctx, 'CRIT ' + f.crit + '%', PANEL_X + PANEL_W - 138, 304, 27, P.red, 'center');
  const mods = ['BASE 85', f.flank ? 'FLANK +15' : null, f.high ? 'HIGH +5' : null].filter(Boolean).join(' · ');
  label(ctx, mods, PANEL_X + PANEL_W / 2, 374, 16, '#5a6a4a', 'center');
  label(ctx, f.sumLine, PANEL_X + PANEL_W / 2, 402, 30, P.ink, 'center');
  let x = PANEL_X + 16;
  if (f.weakThorns) {
    panel(ctx, x, 418, 150, 24, P.red);
    label(ctx, 'WEAK: THORNS x2', x + 75, 431, 15, '#fff', 'center');
    x += 160;
  }
  label(ctx, (f.lethal ? 'LETHAL' : 'HP ' + f.defender.hp + '/' + f.defender.maxHp) +
    (f.counter ? ' · COUNTER ' + f.counter : ' · NO COUNTER'),
    x, 431, 16, f.lethal ? '#2f7d2e' : '#5a6a4a');
}

export function drawObjectivesAndLog(ctx, state) {
  panel(ctx, PANEL_X, 458, PANEL_W, 74, P.panel);
  label(ctx, 'OBJECTIVES', PANEL_X + 14, 474, 15, P.gold);
  const sproutsAlive = state.sprouts.filter(s => s.hp > 0).length;
  const foes = state.units.filter(u => u.side === 'pest' && u.hp > 0).length;
  label(ctx, '☐ ' + state.objective, PANEL_X + 14, 498, 18, '#fff');
  label(ctx, '☐ FOES LEFT ' + foes + ' · SPROUTS ' + sproutsAlive + '/3' +
    (state.shrine ? ' · SHRINE ' + Math.max(0, state.shrine.hp) + '/' + state.shrine.maxHp : ''),
    PANEL_X + 14, 520, 16, '#dff0d8');
  panel(ctx, PANEL_X, 540, PANEL_W, 132, '#14301e');
  label(ctx, 'BATTLE LOG', PANEL_X + 14, 556, 15, P.gold);
  state.log.slice(-4).forEach((line, i) =>
    label(ctx, line.slice(0, 44), PANEL_X + 14, 582 + i * 24, 16, '#e8f2dc', 'left', 600));
}

// Ability cards with AP cost along the bottom — the hand you play each turn.
export function drawAbilityCards(ctx, state, cards) {
  const rects = abilityCardRects();
  cards.forEach((card, i) => {
    const r = rects[i];
    const active = state.mode === card.id;
    const spent = state.selected && state.selected.acted;
    panel(ctx, r.x, r.y, r.w, r.h, active ? P.gold : P.cream);
    ctx.strokeStyle = active ? '#fff' : '#8a6a42'; ctx.lineWidth = active ? 3 : 2;
    roundedRect(ctx, r.x, r.y, r.w, r.h, 12); ctx.stroke();
    panel(ctx, r.x + 10, r.y + 8, 52, 22, P.red);
    label(ctx, card.ap + ' AP', r.x + 36, r.y + 20, 14, '#fff', 'center');
    label(ctx, (i + 1) + '', r.x + r.w - 16, r.y + 20, 15, '#8a6420', 'center');
    label(ctx, card.name, r.x + 12, r.y + 46, 19, spent ? '#9a9a8a' : P.ink);
    label(ctx, card.desc.slice(0, 30), r.x + 12, r.y + 68, 13, '#5a6a4a', 'left', 600);
  });
  for (const b of actionButtonRects()) {
    const fill = b.id === 'end' ? P.red : b.id === 'undo' ? P.gold : '#8a3a2e';
    panel(ctx, b.x, b.y, b.w, b.h, fill);
    label(ctx, b.text, b.x + b.w / 2, b.y + b.h / 2, 20, b.id === 'undo' ? P.ink : '#fff', 'center');
  }
}

export function drawVictoryOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(10,30,16,.82)'; ctx.fillRect(0, 52, 1280, 724);
  label(ctx, 'VICTORY', 640, 150, 92, P.gold, 'center');
  panel(ctx, 390, 196, 500, 52, P.red);
  label(ctx, state.victoryLine || 'BOSS SHOVED INTO THORNS -12', 640, 223, 28, '#fff', 'center');
  label(ctx, 'GRADE ' + state.grade, 640, 330, 110, '#fff', 'center');
  panel(ctx, 520, 392, 240, 40, P.gold);
  label(ctx, 'ASCENSION ' + state.ascension + ' CLEAR', 640, 413, 22, P.ink, 'center');
  const sproutsAlive = state.sprouts.filter(s => s.hp > 0).length;
  label(ctx, 'SPROUTS ' + sproutsAlive + '/3 · HERO DEATHS ' + state.deaths + ' · SHOVES ' + state.shoves,
    640, 478, 32, P.cream, 'center');
  label(ctx, 'HAZARD DAMAGE ' + state.hazard + ' · ROUNDS ' + state.round + '/' + state.roundLimit,
    640, 524, 32, P.cream, 'center');
  label(ctx, '16 HEROES · 32 ABILITIES · 24 STAGES · 16 PESTS · 4 BOSSES', 640, 574, 24, P.gold, 'center');
  label(ctx, 'ENTER — CHOOSE BOON + SQUAD', 640, 632, 22, '#fff', 'center');
}

export function squadCardRects() { return [0, 1, 2, 3].map(i => ({ x: 16 + i * 316, y: 128, w: 300, h: 168 })); }
export function rosterChipRects() {
  return HEROES.map((h, i) => ({ x: 16 + (i % 8) * 158, y: 348 + Math.floor(i / 8) * 62, w: 148, h: 54, hero: h }));
}
export function boonCardRects() { return [0, 1, 2].map(i => ({ x: 16 + i * 424, y: 540, w: 408, h: 108 })); }

export function drawSquadScreen(ctx, state, boonChoices) {
  ctx.fillStyle = P.frame; ctx.fillRect(0, 52, 1280, 724);
  label(ctx, 'SQUAD + BOONS', 16, 84, 30, P.gold);
  label(ctx, '16 HEROES · 32 ABILITIES · 24 STAGES', 640, 84, 30, '#fff', 'center');
  label(ctx, '16 PESTS · 4 BOSSES', 1264, 84, 22, P.gold, 'right');
  const rects = squadCardRects();
  state.squadUnits.forEach((u, i) => {
    const r = rects[i];
    panel(ctx, r.x, r.y, r.w, r.h, P.cream);
    panel(ctx, r.x + 12, r.y + 12, 92, 30, u.role === 'SHOVE' ? P.red : u.role === 'SETUP' ? '#1a6ab0' : u.role === 'WALL' ? '#8a6420' : '#2f7d46');
    label(ctx, u.role, r.x + 58, r.y + 28, 17, '#fff', 'center');
    label(ctx, u.blurb, r.x + r.w - 14, r.y + 28, 15, '#6a7a5a', 'right', 600);
    drawHeroBody(ctx, u, r.x + r.w / 2, r.y + 82, 1.15);
    label(ctx, u.name, r.x + r.w / 2, r.y + 128, 30, P.ink, 'center');
    label(ctx, u.kind + ' · HP ' + u.maxHp + ' ATK ' + u.atk + ' MOV ' + u.mov, r.x + r.w / 2, r.y + 154, 16, '#5a6a4a', 'center', 600);
  });
  label(ctx, 'FULL ROSTER — 16 HEROES', 16, 326, 20, P.gold);
  label(ctx, 'click a bench hero to swap into the squad', 1264, 326, 15, '#bcd8b0', 'right', 600);
  for (const r of rosterChipRects()) {
    const inSquad = state.squadIds.includes(r.hero.id);
    panel(ctx, r.x, r.y, r.w, r.h, inSquad ? '#2f7d46' : '#1e5230');
    ctx.strokeStyle = inSquad ? P.gold : '#3a6b46'; ctx.lineWidth = inSquad ? 2.5 : 1.5;
    roundedRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.stroke();
    drawPortrait(ctx, { ...r.hero, side: 'hero' }, r.x + 26, r.y + 27, 20);
    label(ctx, r.hero.name, r.x + 52, r.y + 18, 16, '#fff');
    label(ctx, r.hero.role, r.x + 52, r.y + 38, 12, P.gold);
  }
  label(ctx, 'CHOOSE A BOON', 16, 508, 28, P.gold);
  label(ctx, 'STACKED: ' + stackedBoonLine(state.boons), 1264, 508, 20, '#fff', 'right');
  boonChoices.forEach((boon, i) => {
    const r = boonCardRects()[i];
    const owned = state.boons[boon.id] || 0;
    panel(ctx, r.x, r.y, r.w, r.h, P.cream);
    ctx.strokeStyle = i === 0 ? P.red : '#8a6a42'; ctx.lineWidth = i === 0 ? 3 : 2;
    roundedRect(ctx, r.x, r.y, r.w, r.h, 12); ctx.stroke();
    ctx.beginPath(); ctx.arc(r.x + 34, r.y + 34, 20, 0, Math.PI * 2); ctx.fillStyle = P.red; ctx.fill();
    label(ctx, String(i + 1), r.x + 34, r.y + 35, 22, '#fff', 'center');
    label(ctx, boon.name, r.x + 66, r.y + 34, 27, P.ink);
    label(ctx, boon.desc, r.x + 20, r.y + 68, 18, P.ink, 'left', 600);
    label(ctx, boon.sub, r.x + 20, r.y + 92, 15, '#6a7a5a', 'left', 600);
    if (owned) {
      panel(ctx, r.x + r.w - 116, r.y + 66, 100, 28, '#2f7d46');
      label(ctx, 'OWNED x' + owned, r.x + r.w - 66, r.y + 81, 15, '#fff', 'center');
    }
  });
  label(ctx, '16 PESTS · 4 BOSSES', 16, 690, 20, P.gold);
  label(ctx, 'WEAK: THORNS x2', 16, 716, 16, '#ff8a7a');
  const strip = [...PESTS.slice(0, 8), ...BOSSES];
  strip.forEach((p, i) => {
    const cx = 330 + i * 80;
    drawPestBody(ctx, { ...p, side: 'pest' }, cx, 700, .72);
    label(ctx, p.name.split(' ').pop(), cx, 742, 12, '#dff0d8', 'center');
  });
}

export function campaignNodeRects() {
  return STAGES.map((s, i) => {
    const row = Math.floor(i / 8);
    const col = row % 2 ? 7 - (i % 8) : i % 8; // snake path, no long diagonals
    return { x: 84 + col * 158, y: 228 + row * 148, r: 44, stage: s };
  });
}
export function drawCampaignScreen(ctx, state, save) {
  ctx.fillStyle = P.frame; ctx.fillRect(0, 52, 1280, 724);
  label(ctx, 'CAMPAIGN — 24 STAGES · 6 BIOMES', 16, 88, 32, P.gold);
  label(ctx, '16 HEROES · ' + ABILITY_COUNT_32 + ' ABILITIES · 16 PESTS · 4 BOSSES', 1264, 88, 22, '#fff', 'right');
  // ascension selector
  label(ctx, 'ASCENSION', 16, 132, 18, '#bcd8b0');
  for (let i = 0; i <= 5; i++) {
    const x = 150 + i * 56;
    panel(ctx, x, 114, 48, 38, i === state.ascension ? P.gold : '#1e5230');
    label(ctx, String(i), x + 24, 134, 22, i === state.ascension ? P.ink : '#fff', 'center');
  }
  label(ctx, 'BEST: HAZARD ' + save.bestHazard + ' · SHOVES ' + save.bestShoves + ' · GRADE ' + save.bestGrade,
    1264, 134, 20, P.gold, 'right');
  const nodes = campaignNodeRects();
  ctx.strokeStyle = 'rgba(242,197,60,.55)'; ctx.lineWidth = 5; ctx.setLineDash([2, 10]); ctx.lineCap = 'round';
  ctx.beginPath();
  nodes.forEach((n, i) => i === 0 ? ctx.moveTo(n.x, n.y) : ctx.lineTo(n.x, n.y));
  ctx.stroke(); ctx.setLineDash([]);
  BIOMES.forEach((b, i) => label(ctx, b.name, 84 + (i % 2) * 632, 172 + Math.floor(i / 2) * 148, 16, '#8ab87e'));
  for (const n of nodes) {
    const done = n.stage.index < save.unlocked;
    const current = n.stage.index === state.stageIndex;
    const locked = n.stage.index > save.unlocked;
    ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
    ctx.fillStyle = current ? P.gold : done ? '#2f7d46' : locked ? '#24402c' : P.cream; ctx.fill();
    ctx.strokeStyle = n.stage.boss ? P.red : '#8a6a42'; ctx.lineWidth = n.stage.boss ? 4 : 2; ctx.stroke();
    label(ctx, String(n.stage.index + 1), n.x, n.y - 8, 28, current || !done && !locked ? P.ink : '#fff', 'center');
    label(ctx, n.stage.boss ? 'BOSS' : done ? 'CLEAR' : locked ? 'LOCKED' : 'OPEN', n.x, n.y + 18, 13,
      n.stage.boss ? P.red : current ? P.ink : '#ffe9a8', 'center');
  }
  panel(ctx, 16, 640, 1248, 112, P.cream);
  label(ctx, 'SQUAD', 36, 664, 16, '#8a6420');
  state.squadUnits.forEach((u, i) => {
    drawPortrait(ctx, u, 90 + i * 110, 706, 28);
    label(ctx, u.name, 90 + i * 110, 744, 13, P.ink, 'center');
  });
  label(ctx, 'BOON STACK: ' + stackedBoonLine(state.boons), 560, 682, 24, P.ink);
  label(ctx, 'Barbed Beds > Long Haft > Keen Pruners — hazard damage wins', 560, 716, 18, '#5a6a4a', 'left', 600);
  label(ctx, ascensionTier(state.ascension).label + ' · click a stage to play · S squad', 560, 742, 16, '#8a6420', 'left', 600);
}
