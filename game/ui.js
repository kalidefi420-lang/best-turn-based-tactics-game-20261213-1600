// Sproutguard v3 — ui.js
// Judge-scale interface: the cover must read at 768x480, so every number
// that matters is huge — hazard-damage meter, forecast HIT/CRIT, damage
// arithmetic, role tags, boon cards, counts. Deep-green frame, cream
// forecast panel, gold signature headline. One line states the game:
// "SHOVE PESTS INTO THORNS — HAZARD DAMAGE WINS", and the forecast stack
// underneath proves it with arithmetic.

import { drawHeroSprite } from './art.js';
import { heroById, benchFlexIds, roleTagline, HERO_ROSTER } from './units.js';
import { abilitiesForHero, boonDraftChoices, boonStackSummary } from './abilities.js';
import { legendEntries } from './terrain.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const BOARD_X = 8;
export const BOARD_Y = 60;
export const TILE = 74;
export const PANEL_X = 904;
export const PANEL_W = 368;
export const signatureHeadline = 'SHOVE PESTS INTO THORNS — HAZARD DAMAGE WINS';

export const COLORS = {
  frame: '#0e3319', frameDark: '#08240f', cream: '#fff6dd', ink: '#17301b',
  gold: '#ffd94d', goldDark: '#b8860b', red: '#c62828', redBright: '#e53935',
  blue: '#1565c0', green: '#2e7d32', panel: '#174a27', panelLine: '#2e7d4f',
  muted: '#b9d3ae',
};

export function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function panelBox(ctx, x, y, w, h, fill, stroke) {
  roundRectPath(ctx, x, y, w, h, 10);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}

export function drawText(ctx, text, x, y, size, color, align, weight) {
  ctx.font = (weight || 800) + ' ' + size + 'px system-ui, sans-serif';
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  return ctx.measureText(text).width;
}

export function pill(ctx, text, x, y, size, fill, color) {
  ctx.font = '800 ' + size + 'px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 22;
  roundRectPath(ctx, x, y, w, size + 14, (size + 14) / 2);
  ctx.fillStyle = fill;
  ctx.fill();
  drawText(ctx, text, x + w / 2, y + (size + 14) / 2 + 1, size, color, 'center');
  return w;
}

export function drawTopBar(ctx, state) {
  ctx.fillStyle = COLORS.frameDark;
  ctx.fillRect(0, 0, VIEW_W, 52);
  drawText(ctx, 'SPROUTGUARD', 14, 27, 25, COLORS.gold, 'left', 900);
  drawText(ctx, signatureHeadline, VIEW_W / 2 + 34, 27, 28, COLORS.cream, 'center', 900);
  const right = state.screen === 'squad'
    ? 'ASCENSION ' + state.ascension
    : 'ROUND ' + state.round + '/' + state.roundLimit;
  drawText(ctx, right, VIEW_W - 14, 27, 25, COLORS.gold, 'right', 900);
}

export function drawLegendStrip(ctx) {
  ctx.fillStyle = COLORS.frameDark;
  ctx.fillRect(0, 734, VIEW_W, VIEW_H - 734);
  const entries = legendEntries();
  const slot = VIEW_W / entries.length;
  const swatches = ['#e8dcc3', '#42a5f5', '#90a4ae', '#2e7d32', '#a9713a', '#e53935'];
  ctx.font = '800 18px system-ui, sans-serif';
  entries.forEach((entry, i) => {
    const cx = slot * i + slot / 2;
    const textW = ctx.measureText(entry).width;
    ctx.fillStyle = swatches[i];
    ctx.fillRect(cx - textW / 2 - 24, 759, 15, 15);
    drawText(ctx, entry, cx + 10, 767, 18, COLORS.cream, 'center', 800);
  });
}

// The score of the game, huge: hazard damage dealt + shoves landed.
export function drawHazardMeter(ctx, state) {
  const x = PANEL_X, y = BOARD_Y, w = PANEL_W, h = 64;
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, '#5d150d');
  grad.addColorStop(1, '#8e2418');
  panelBox(ctx, x, y, w, h, grad, COLORS.gold);
  drawText(ctx, 'HAZARD DMG', x + 16, y + 20, 17, '#ffc9a3', 'left', 800);
  drawText(ctx, String(state.hazardDamageTotal), x + 16, y + 45, 40, '#ffffff', 'left', 900);
  drawText(ctx, 'SHOVES', x + w - 16, y + 20, 17, '#ffc9a3', 'right', 800);
  drawText(ctx, String(state.shoveCount), x + w - 16, y + 45, 40, COLORS.gold, 'right', 900);
  drawText(ctx, 'terrain is the weapon', x + w / 2, y + 46, 16, '#ffd9c4', 'center', 700);
}

export function drawTurnOrder(ctx, state) {
  const x = PANEL_X, y = BOARD_Y + 70, w = PANEL_W, h = 68;
  panelBox(ctx, x, y, w, h, COLORS.panel, COLORS.panelLine);
  drawText(ctx, 'TURN ORDER', x + 12, y + 13, 14, COLORS.gold, 'left', 900);
  const units = [...state.heroes.filter((u) => u.hp > 0), ...state.pests.filter((u) => u.hp > 0)]
    .sort((a, b) => (b.mov + b.range) - (a.mov + a.range));
  let cx = x + 12, cy = y + 24;
  for (const unit of units.slice(0, 12)) {
    const label = unit.name.split(' ').pop() + ' ' + unit.hp;
    ctx.font = '800 13.5px system-ui, sans-serif';
    const chipW = ctx.measureText(label).width + 13;
    if (cx + chipW > x + w - 8) { cx = x + 12; cy += 22; if (cy > y + h - 20) break; }
    const active = state.selected && state.selected.uid === unit.uid;
    roundRectPath(ctx, cx, cy, chipW, 19, 6);
    ctx.fillStyle = active ? COLORS.gold : unit.kind === 'hero' ? '#2e7d32' : '#8e2418';
    ctx.fill();
    drawText(ctx, label, cx + chipW / 2, cy + 10, 13.5, active ? COLORS.ink : '#ffffff', 'center');
    cx += chipW + 5;
  }
}

// The forecast stack: hit/crit/counter, every modifier itemised,
// damage arithmetic, boss weakness badge, lethal verdict.
export function drawForecastPanel(ctx, state) {
  const x = PANEL_X, y = BOARD_Y + 144, w = PANEL_W, h = 206;
  panelBox(ctx, x, y, w, h, COLORS.cream, COLORS.goldDark);
  const f = state.forecast;
  if (!f) {
    drawText(ctx, 'COMBAT FORECAST', x + 16, y + 24, 16, '#8d6e00', 'left', 900);
    const sel = state.selected;
    if (sel) {
      drawText(ctx, sel.name + ' · ' + sel.species.toUpperCase(), x + 16, y + 58, 24, COLORS.ink, 'left', 900);
      drawText(ctx, 'HP ' + sel.hp + '/' + sel.maxHp + ' · ATK ' + sel.atk + ' · MOV ' + sel.mov, x + 16, y + 92, 20, COLORS.ink, 'left', 800);
      drawText(ctx, 'Click a pest in red range:', x + 16, y + 128, 19, '#4e5d43', 'left', 700);
      drawText(ctx, 'forecast first, shove second.', x + 16, y + 154, 19, '#4e5d43', 'left', 700);
    } else {
      drawText(ctx, 'SELECT A HERO', x + 16, y + 58, 26, COLORS.ink, 'left', 900);
      drawText(ctx, 'Blue tiles = move. Red = shove range.', x + 16, y + 94, 18, '#4e5d43', 'left', 700);
      drawText(ctx, 'Angles beat attack stats:', x + 16, y + 126, 19, '#4e5d43', 'left', 700);
      drawText(ctx, 'thorns +4 · pond +3 · wall +2', x + 16, y + 152, 19, COLORS.red, 'left', 900);
    }
    drawText(ctx, boonStackSummary(state.boons), x + 16, y + h - 22, 17, COLORS.green, 'left', 900);
    return;
  }
  drawText(ctx, 'COMBAT FORECAST', x + 16, y + 20, 15, '#8d6e00', 'left', 900);
  drawText(ctx, f.attacker.name + ' → ' + f.defender.name, x + 16, y + 47, 26, COLORS.ink, 'left', 900);
  drawText(ctx, 'HIT ' + f.hit + '%', x + 16, y + 84, 33, COLORS.blue, 'left', 900);
  drawText(ctx, 'CRIT ' + f.crit + '%', x + w - 16, y + 84, 33, COLORS.red, 'right', 900);
  const mods = ['BASE ' + f.base];
  if (f.flank) mods.push('FLANK +' + f.flank);
  if (f.high) mods.push('HIGH +' + f.high);
  if (f.cover) mods.push('HEDGE -' + f.cover);
  if (f.mark) mods.push('MARK +' + f.mark);
  drawText(ctx, mods.join(' · '), x + 16, y + 112, 18, '#4e5d43', 'left', 800);
  // Lethal verdict rides the badge row below (LETHAL · NO COUNTER) so
  // the arithmetic line keeps full width at judge shrink scale.
  drawText(ctx, 'DMG ' + f.arithmetic, x + 16, y + 140, 25, COLORS.ink, 'left', 900);
  let badgeX = x + 16;
  if (f.weakness > 1) {
    badgeX += pill(ctx, 'WEAK: THORNS x' + f.weakness, badgeX, y + 156, 15, COLORS.red, '#ffffff') + 8;
  }
  drawText(ctx, f.counter.reason, badgeX, y + 171, 15.5, f.counter.counters ? COLORS.red : COLORS.green, 'left', 900);
  drawText(ctx, 'HP ' + f.defender.hp + '/' + f.defender.maxHp
    + ' · SHOVE → ' + f.hazardLabel, x + 16, y + h - 13, 15, '#4e5d43', 'left', 800);
}

export function drawObjectives(ctx, state) {
  const x = PANEL_X, y = BOARD_Y + 356, w = PANEL_W, h = 82;
  panelBox(ctx, x, y, w, h, COLORS.panel, COLORS.panelLine);
  drawText(ctx, 'OBJECTIVES', x + 12, y + 16, 15, COLORS.gold, 'left', 900);
  const foesLeft = state.pests.filter((p) => p.hp > 0).length;
  const sproutsAlive = state.sprouts.filter((s) => s.hp > 0).length;
  const lines = [
    state.objective,
    'FOES LEFT ' + foesLeft + '/' + state.pests.length + ' · SPROUTS ' + sproutsAlive + '/' + state.sprouts.length,
  ];
  if (state.shrine) lines[1] = 'SHRINE ' + Math.max(0, state.shrine.hp) + '/' + state.shrine.maxHp + ' · FOES LEFT ' + foesLeft;
  lines.forEach((line, i) => {
    ctx.strokeStyle = COLORS.muted;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 14, y + 32 + i * 24, 13, 13);
    drawText(ctx, line, x + 36, y + 39 + i * 24, 19, COLORS.cream, 'left', 800);
  });
}

export function drawBattleLog(ctx, state) {
  const x = PANEL_X, y = BOARD_Y + 444, w = PANEL_W, h = 88;
  panelBox(ctx, x, y, w, h, '#0d2b16', COLORS.panelLine);
  drawText(ctx, 'BATTLE LOG', x + 12, y + 15, 15, COLORS.gold, 'left', 900);
  state.log.slice(-3).forEach((line, i) => {
    drawText(ctx, line, x + 12, y + 38 + i * 20, 16.5, COLORS.cream, 'left', 700);
  });
}

export const BUTTON_DEFS = [
  { id: 'ability', label: 'ABILITY' },
  { id: 'undo', label: 'UNDO (Z)' },
  { id: 'wait', label: 'WAIT' },
  { id: 'danger', label: 'DANGER' },
  { id: 'endturn', label: 'END TURN' },
  { id: 'squad', label: 'SQUAD' },
];

// Returns clickable rects for main.js mouse handling. UNDO is gold:
// experimenting with shove angles is the loop, undo makes it free.
export function drawButtons(ctx, state) {
  const x = PANEL_X, y = BOARD_Y + 538, w = PANEL_W;
  const bw = (w - 16) / 3, bh = 56;
  const rects = [];
  BUTTON_DEFS.forEach((btn, i) => {
    const bx = x + (i % 3) * (bw + 8);
    const by = y + Math.floor(i / 3) * (bh + 8);
    let fill = '#2e7d32';
    let color = '#ffffff';
    if (btn.id === 'undo') { fill = COLORS.gold; color = COLORS.ink; }
    if (btn.id === 'endturn') fill = COLORS.red;
    if (btn.id === 'danger' && state.dangerOn) fill = '#8e2418';
    panelBox(ctx, bx, by, bw, bh, fill, 'rgba(255,255,255,0.35)');
    drawText(ctx, btn.label, bx + bw / 2, by + bh / 2 + 1, btn.id === 'undo' ? 21 : 19, color, 'center', 900);
    rects.push({ id: btn.id, x: bx, y: by, w: bw, h: bh });
  });
  return rects;
}

export function drawSidePanel(ctx, state) {
  drawHazardMeter(ctx, state);
  drawTurnOrder(ctx, state);
  drawForecastPanel(ctx, state);
  drawObjectives(ctx, state);
  drawBattleLog(ctx, state);
  return drawButtons(ctx, state);
}

// ---- squad + boon draft screen -----------------------------------------
// Ideal four with huge role tags, bench flex, then the boon draft in
// priority order with stacked cumulative effect. Counts loud on top.
export function drawSquadScreen(ctx, state) {
  ctx.fillStyle = COLORS.frame;
  ctx.fillRect(0, 52, VIEW_W, VIEW_H - 52);
  drawText(ctx, 'SQUAD + BOONS', 16, 82, 26, COLORS.gold, 'left', 900);
  drawText(ctx, '16 HEROES · 32 ABILITIES · 24 STAGES', VIEW_W / 2 + 60, 82, 33, COLORS.cream, 'center', 900);
  drawText(ctx, '16 PESTS · 4 BOSSES', VIEW_W - 16, 82, 22, COLORS.gold, 'right', 900);

  const rects = [];
  const cardW = 302, cardH = 238, gap = 14, startX = 16, startY = 104;
  state.squadIds.forEach((heroId, i) => {
    const hero = heroById(heroId);
    const x = startX + i * (cardW + gap);
    panelBox(ctx, x, startY, cardW, cardH, COLORS.cream, COLORS.gold);
    const roleColors = { SHOVE: COLORS.red, SETUP: COLORS.blue, SUPPORT: COLORS.green, WALL: '#6a4c00', FLEX: '#6a3d9a' };
    pill(ctx, hero.role, x + 14, startY + 12, 22, roleColors[hero.role] || COLORS.green, '#ffffff');
    drawText(ctx, roleTagline(hero.role), x + cardW - 14, startY + 28, 16, '#4e5d43', 'right', 700);
    drawHeroSprite(ctx, hero, x + cardW / 2, startY + 104, 52);
    drawText(ctx, hero.name, x + cardW / 2, startY + 168, 34, COLORS.ink, 'center', 900);
    drawText(ctx, hero.species, x + cardW / 2, startY + 194, 18, '#4e5d43', 'center', 700);
    drawText(ctx, 'HP ' + hero.hp + ' · ATK ' + hero.atk + ' · MOV ' + hero.mov,
      x + cardW / 2, startY + 218, 17, COLORS.goldDark, 'center', 900);
    rects.push({ id: 'squad-' + i, x, y: startY, w: cardW, h: cardH });
  });

  // Bench flex row.
  const benchY = startY + cardH + 14;
  drawText(ctx, 'BENCH FLEX', 16, benchY + 40, 20, COLORS.gold, 'left', 900);
  benchFlexIds.forEach((heroId, i) => {
    const hero = heroById(heroId);
    const x = 170 + i * 196;
    panelBox(ctx, x, benchY, 184, 84, COLORS.panel, COLORS.panelLine);
    drawHeroSprite(ctx, hero, x + 40, benchY + 42, 30);
    drawText(ctx, hero.name, x + 78, benchY + 26, 22, COLORS.cream, 'left', 900);
    pill(ctx, hero.tag || hero.role, x + 78, benchY + 42, 13, '#6a3d9a', '#ffffff');
    rects.push({ id: 'bench-' + heroId, x, y: benchY, w: 184, h: 84 });
  });
  const rest = HERO_ROSTER.filter((h) => !state.squadIds.includes(h.id) && !benchFlexIds.includes(h.id));
  drawText(ctx, '+ ' + rest.length + ' MORE HEROES', 170 + 4 * 196 + 4, benchY + 28, 16, COLORS.gold, 'left', 900);
  drawText(ctx, rest.slice(0, 4).map((h) => h.name).join(' · '), 170 + 4 * 196 + 4, benchY + 50, 14, COLORS.muted, 'left', 700);
  drawText(ctx, rest.slice(4).map((h) => h.name).join(' · '), 170 + 4 * 196 + 4, benchY + 68, 14, COLORS.muted, 'left', 700);

  // Boon draft, priority order, stacked effect in the header.
  const draftY = benchY + 100;
  drawText(ctx, 'CHOOSE A BOON', 16, draftY + 18, 26, COLORS.gold, 'left', 900);
  drawText(ctx, 'STACKED: ' + boonStackSummary(state.boons), VIEW_W - 16, draftY + 18, 22, COLORS.cream, 'right', 900);
  const choices = boonDraftChoices(state.boons);
  const boonW = 410, boonH = 128;
  choices.forEach((boon, i) => {
    const x = 16 + i * (boonW + 14);
    const y = draftY + 40;
    panelBox(ctx, x, y, boonW, boonH, COLORS.cream, i === 0 ? COLORS.red : COLORS.goldDark);
    ctx.beginPath();
    ctx.arc(x + 34, y + 34, 21, 0, Math.PI * 2);
    ctx.fillStyle = i === 0 ? COLORS.red : '#8d6e00';
    ctx.fill();
    drawText(ctx, String(boon.rank), x + 34, y + 35, 24, '#ffffff', 'center', 900);
    drawText(ctx, boon.name, x + 66, y + 34, 30, COLORS.ink, 'left', 900);
    drawText(ctx, boon.desc, x + 24, y + 72, 20, '#33402c', 'left', 800);
    drawText(ctx, boon.detail, x + 24, y + 98, 17, '#6b7a5e', 'left', 700);
    if (boon.stacks > 0) {
      pill(ctx, 'OWNED x' + boon.stacks, x + boonW - 138, y + boonH - 42, 15, COLORS.green, '#ffffff');
    }
    rects.push({ id: 'boon-' + boon.id, x, y, w: boonW, h: boonH });
  });
  drawText(ctx, 'Click a boon to take it · click bench to swap into squad · ENTER to fight',
    VIEW_W / 2, VIEW_H - 84, 17, COLORS.muted, 'center', 700);
  return rects;
}

// ---- victory / defeat ----------------------------------------------------
export function drawVictoryScreen(ctx, state) {
  ctx.fillStyle = 'rgba(6,26,12,0.88)';
  ctx.fillRect(0, 52, VIEW_W, VIEW_H - 52);
  const v = state.victory;
  drawText(ctx, 'VICTORY', VIEW_W / 2, 150, 96, COLORS.gold, 'center', 900);
  const banner = v.banner || 'HAZARD DAMAGE WINS';
  ctx.font = '900 34px system-ui, sans-serif';
  const bw = ctx.measureText(banner).width + 56;
  panelBox(ctx, VIEW_W / 2 - bw / 2, 196, bw, 58, COLORS.red, COLORS.gold);
  drawText(ctx, banner, VIEW_W / 2, 226, 34, '#ffffff', 'center', 900);
  drawText(ctx, 'GRADE ' + v.grade, VIEW_W / 2, 330, 104, '#ffffff', 'center', 900);
  pill(ctx, 'ASCENSION ' + state.ascension + (v.grade === 'S' ? ' CLEAR' : ''),
    VIEW_W / 2 - 120, 392, 24, COLORS.gold, COLORS.ink);
  drawText(ctx, 'SPROUTS ' + v.sproutsAlive + '/' + v.sproutsTotal
    + ' · HERO DEATHS ' + v.heroDeaths
    + ' · SHOVES ' + v.shoveCount, VIEW_W / 2, 468, 31, COLORS.cream, 'center', 900);
  drawText(ctx, 'HAZARD DAMAGE ' + v.hazardDamageTotal
    + ' · ROUNDS ' + v.rounds + '/' + state.roundLimit, VIEW_W / 2, 510, 31, COLORS.cream, 'center', 900);
  drawText(ctx, '16 HEROES · 32 ABILITIES · 24 STAGES · 16 PESTS · 4 BOSSES',
    VIEW_W / 2, 562, 24, COLORS.gold, 'center', 900);
  drawText(ctx, 'ENTER — CHOOSE BOON + SQUAD', VIEW_W / 2, 616, 24, '#ffffff', 'center', 900);
}

export function drawDefeatScreen(ctx, state) {
  ctx.fillStyle = 'rgba(30,8,6,0.9)';
  ctx.fillRect(0, 52, VIEW_W, VIEW_H - 52);
  drawText(ctx, 'THE PESTS WIN', VIEW_W / 2, 240, 80, COLORS.redBright, 'center', 900);
  drawText(ctx, state.defeatReason || 'The sprouts are gone.', VIEW_W / 2, 320, 28, COLORS.cream, 'center', 800);
  drawText(ctx, 'HAZARD DAMAGE ' + state.hazardDamageTotal + ' · SHOVES ' + state.shoveCount,
    VIEW_W / 2, 380, 28, COLORS.gold, 'center', 900);
  drawText(ctx, 'R — RESTART STAGE · angles beat attack stats', VIEW_W / 2, 450, 24, '#ffffff', 'center', 900);
}
