// ui.js — frame, headline, turn-order portrait chips, forecast card with
// attacker/defender art, ability cards, terrain legend, battle log, huge
// hazard meters, and the boon / squad-atlas / victory screens. Density
// lives in the panel; the board stays calm. Warm cream on deep green.

import { LAYOUT, PALETTE, rr, text, drawTile, drawUnitOnBoard, drawPortrait, tileCenter, drawThornThicket, drawSproutPlant } from './art.js';
import { TERRAIN, legendRows } from './terrain.js';
import { ABILITIES, BOONS, stackedBoonSummary } from './abilities.js';
import { HEROES, ROLES } from './units.js';
import { STAGES, ascensionTier } from './maps.js';
import { key } from './pathfinding.js';

export const hitRegions = [];

function button(ctx, id, x, y, w, h, label, fill, fg = '#fff', size = 19) {
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  rr(ctx, x + 3, y + 3, w - 6, h * 0.42, 8); ctx.fill();
  text(ctx, label, x + w / 2, y + h / 2 + 1, size, fg, 'center', 900);
  hitRegions.push({ id, x, y, w, h });
}

function panelCard(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  rr(ctx, x + 3, y + 5, w, h, 14); ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 2.5; ctx.stroke();
}

export function drawFrame(ctx, state) {
  const { W, H } = LAYOUT;
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#1d4a32');
  grad.addColorStop(1, PALETTE.frameDeep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  // headline: the signature, in-frame, verifiable from the board below
  text(ctx, 'SHOVE PESTS INTO THORNS — CHAIN SHOVES WIN', 30, 34, 33, PALETTE.cream, 'left', 900);
  const stage = STAGES[state.stageIndex];
  ctx.fillStyle = PALETTE.gold;
  rr(ctx, 952, 12, 298, 44, 10); ctx.fill();
  text(ctx, `STAGE ${stage.number} · ASCENSION ${state.ascension}`, 1101, 35, 21, '#3a2a08', 'center', 900);
  // sub-strip: stage name, turn order portrait chips, objective
  text(ctx, `${stage.name} — ${stage.biome.name}`, 30, 90, 19, '#cfe3b8', 'left', 800);
  drawTurnOrder(ctx, state);
  const sproutsAlive = state.board.sprouts.filter((s) => s.hp > 0).length;
  text(ctx, `ROUND ${state.round} · SPROUTS ${sproutsAlive}/${state.board.sprouts.length}`,
    1250, 90, 18, PALETTE.cream, 'right', 900);
}

function drawTurnOrder(ctx, state) {
  const order = [...state.units.filter((u) => u.hp > 0)]
    .sort((a, b) => (a.side === b.side ? b.hp - a.hp : a.side === 'hero' ? -1 : 1))
    .slice(0, 9);
  let x = 408;
  text(ctx, 'TURN', x - 8, 90, 13, '#9ab87a', 'right', 900);
  for (const u of order) {
    const ring = u === state.selected ? PALETTE.gold : u.side === 'hero' ? '#69c455' : '#d94f3d';
    drawPortrait(ctx, u, x, 68, 44, ring);
    if (u.acted && u.side === 'hero') {
      ctx.fillStyle = 'rgba(16,43,29,0.55)';
      rr(ctx, x, 68, 44, 44, 10); ctx.fill();
    }
    x += 50;
  }
}

export function drawBoard(ctx, state) {
  const { board } = state;
  const t = LAYOUT.tile;
  // board shadow + bed frame
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  rr(ctx, LAYOUT.boardX - 8, LAYOUT.boardY - 6, board.cols * t + 16, board.rows * t + 20, 16); ctx.fill();
  ctx.fillStyle = '#5e4630';
  rr(ctx, LAYOUT.boardX - 6, LAYOUT.boardY - 8, board.cols * t + 12, board.rows * t + 16, 14); ctx.fill();
  for (let y = 0; y < board.rows; y++) {
    for (let x = 0; x < board.cols; x++) {
      drawTile(ctx, board.tiles[y][x], x, y, board.def.biome);
    }
  }
  // sprout HP pips
  for (const s of board.sprouts) {
    const { cx, cy } = tileCenter(s.x, s.y);
    for (let i = 0; i < s.maxHp; i++) {
      ctx.fillStyle = i < s.hp ? '#69c455' : 'rgba(0,0,0,0.4)';
      ctx.beginPath(); ctx.arc(cx - (s.maxHp - 1) * 7 + i * 14, cy + 34, 5, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (state.dangerOn && state.dangerTiles) {
    ctx.fillStyle = 'rgba(217,79,61,0.20)';
    for (const k of state.dangerTiles) {
      const [x, y] = k.split(',').map(Number);
      if (x < 0 || y < 0 || x >= board.cols || y >= board.rows) continue;
      rr(ctx, LAYOUT.boardX + x * t + 3, LAYOUT.boardY + y * t + 3, t - 6, t - 14, 8); ctx.fill();
    }
  }
  if (state.reachable && state.selected && !state.selected.moved) {
    ctx.fillStyle = 'rgba(96,170,230,0.34)';
    ctx.strokeStyle = 'rgba(190,230,255,0.8)';
    ctx.lineWidth = 2;
    for (const k of state.reachable.keys()) {
      const [x, y] = k.split(',').map(Number);
      rr(ctx, LAYOUT.boardX + x * t + 5, LAYOUT.boardY + y * t + 5, t - 10, t - 20, 9);
      ctx.fill(); ctx.stroke();
    }
  }
  // attackable pest rings
  if (state.selected && !state.selected.acted && state.phase === 'player') {
    for (const p of state.units.filter((u) => u.side === 'pest' && u.hp > 0)) {
      const d = Math.abs(p.x - state.selected.x) + Math.abs(p.y - state.selected.y);
      if (d >= 1 && d <= state.selected.range) {
        const { cx, cy } = tileCenter(p.x, p.y);
        ctx.strokeStyle = PALETTE.red;
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(cx, cy + 37, 38, 13, 0, 0, Math.PI * 2); ctx.stroke();
      }
    }
  }
  // traps / slicks
  for (const trap of state.traps) {
    const { cx, cy } = tileCenter(trap.x, trap.y);
    ctx.strokeStyle = '#8a8f96'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy + 22, 14, Math.PI, Math.PI * 2); ctx.stroke();
    text(ctx, 'TRAP', cx, cy + 30, 11, '#e8e8e8', 'center', 900);
  }
  const sorted = [...state.units.filter((u) => u.hp > 0)].sort((a, b) => a.y - b.y);
  for (const u of sorted) {
    drawUnitOnBoard(ctx, u, { selected: u === state.selected });
    if (u.side === 'pest' && u.intent && state.phase === 'player') {
      const { cx, cy } = tileCenter(u.x, u.y);
      const label = u.intent.kind === 'attack' ? `! ${u.intent.damage}` : u.intent.kind === 'rooted' ? 'ROOTED' : '···';
      ctx.fillStyle = u.intent.kind === 'attack' ? PALETTE.red : 'rgba(42,33,24,0.72)';
      const w = label.length > 3 ? 62 : 40;
      const pillY = Math.max(LAYOUT.boardY + 2, cy - 58);
      rr(ctx, cx - w / 2, pillY, w, 20, 9); ctx.fill();
      text(ctx, label, cx, pillY + 11, 13, '#fff', 'center', 900);
    }
  }
  if (state.forecast && state.forecast.plan) {
    drawChainArrow(ctx, state.forecast);
    const fc = state.forecast;
    const land = fc.plan.defenderLanding;
    const { cx, cy } = tileCenter(land.x, land.y);
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 5;
    ctx.setLineDash([8, 6]);
    rr(ctx, LAYOUT.boardX + land.x * t + 4, LAYOUT.boardY + land.y * t + 4, t - 8, t - 18, 10);
    ctx.stroke();
    ctx.setLineDash([]);
    if (fc.chainCount > 1) {
      ctx.fillStyle = PALETTE.orange;
      rr(ctx, cx - 86, cy - 86, 172, 38, 12); ctx.fill();
      ctx.strokeStyle = '#fff3c9'; ctx.lineWidth = 3; ctx.stroke();
      text(ctx, `CHAIN SHOVE x${fc.chainCount}`, cx, cy - 66, 23, '#fff', 'center', 900);
    }
  }
}

function drawChainArrow(ctx, fc) {
  const pts = [fc.attacker, ...fc.plan.chain];
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  pts.forEach((u, i) => {
    const { cx, cy } = tileCenter(u.x, u.y);
    if (i === 0) ctx.moveTo(cx, cy - 18); else ctx.lineTo(cx, cy - 18);
  });
  const land = fc.plan.defenderLanding;
  const lc = tileCenter(land.x, land.y);
  ctx.lineTo(lc.cx, lc.cy - 18);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 3;
  ctx.stroke();
  // arrow head at landing
  const dir = fc.plan.dir;
  ctx.fillStyle = PALETTE.gold;
  ctx.save();
  ctx.translate(lc.cx, lc.cy - 18);
  ctx.rotate(Math.atan2(dir.dy, dir.dx));
  ctx.beginPath();
  ctx.moveTo(26, 0); ctx.lineTo(2, -15); ctx.lineTo(2, 15);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawPanel(ctx, state) {
  const x = LAYOUT.panelX, w = LAYOUT.panelW;
  if (state.forecast) drawForecastCard(ctx, state, x, 122, w, 270);
  else drawUnitCard(ctx, state, x, 122, w, 270);
  drawAbilityCards(ctx, state, x, 402, w, 122);
  drawLegend(ctx, state, x, 534, w, 60);
  drawLog(ctx, state, x, 604, w, 114);
}

function drawForecastCard(ctx, state, x, y, w, h) {
  const fc = state.forecast;
  panelCard(ctx, x, y, w, h);
  text(ctx, 'COMBAT FORECAST', x + 18, y + 24, 16, '#8a6d3b', 'left', 900);
  if (fc.chainCount > 1) {
    ctx.fillStyle = PALETTE.orange;
    rr(ctx, x + w - 178, y + 8, 160, 32, 9); ctx.fill();
    text(ctx, `CHAIN x${fc.chainCount}`, x + w - 98, y + 25, 20, '#fff', 'center', 900);
  }
  // attacker -> defender portraits
  drawPortrait(ctx, fc.attacker, x + 18, y + 42, 84, '#69c455');
  text(ctx, fc.attacker.name.toUpperCase(), x + 60, y + 140, 17, PALETTE.ink, 'center', 900);
  text(ctx, fc.attacker.role, x + 60, y + 160, 13, ROLES[fc.attacker.role]?.color || '#666', 'center', 900);
  text(ctx, '➜', x + 128, y + 84, 34, PALETTE.orange, 'center', 900);
  drawPortrait(ctx, fc.defender, x + 152, y + 42, 84, fc.defender.boss ? PALETTE.gold : PALETTE.red);
  const dName = fc.defender.boss ? fc.defender.name.split(',')[0] : fc.defender.name.toUpperCase();
  text(ctx, dName, x + 194, y + 138, 17, PALETTE.ink, 'center', 900);
  text(ctx, `HP ${fc.defender.hp}/${fc.defender.maxHp}`, x + 194, y + 157, 13.5, '#7a4a21', 'center', 900);
  if (fc.defender.weakThorns || fc.defender.weakPond) {
    ctx.fillStyle = PALETTE.red;
    rr(ctx, x + 18, y + 176, 150, 30, 8); ctx.fill();
    text(ctx, fc.defender.weakThorns ? 'WEAK: THORNS x2' : 'WEAK: POND x2', x + 93, y + 192, 16, '#fff', 'center', 900);
  }
  // hit / crit huge
  text(ctx, `${fc.hit}%`, x + w - 24, y + 78, 52, fc.hit >= 85 ? '#2e7d46' : '#b08900', 'right', 900);
  text(ctx, 'HIT', x + w - 24, y + 112, 15, '#8a6d3b', 'right', 900);
  text(ctx, `CRIT ${fc.crit}%`, x + w - 24, y + 138, 19, PALETTE.purple, 'right', 900);
  const shortLabel = { Base: 'Base', 'High ground': 'High', Flank: 'Flank', Rally: 'Rally', 'Hedge cover': 'Cover' };
  const partsLine = fc.parts.map((p) => `${shortLabel[p.label] || p.label} ${p.value > 0 && p.label !== 'Base' ? '+' : ''}${p.value}`).join(' · ');
  text(ctx, partsLine, x + w - 24, y + 180, 15, '#6e5c40', 'right', 700);
  text(ctx, fc.counter ? `Counter: ${fc.counter.amount} back` : 'No counter — shoved clear',
    x + w - 24, y + 203, 16, fc.counter ? PALETTE.red : '#2e7d46', 'right', 900);
  // damage arithmetic, two calm lines
  const arithParts = fc.damageParts.map((p) => `${p.label
    .replace('Shove hit', 'Hit').replace('Chain collision', 'Chain')
    .replace(' (WEAK x2)', ' WEAK x2')} ${p.amount}`);
  const mid = Math.ceil(arithParts.length / 2);
  text(ctx, arithParts.slice(0, mid).join('  +  '), x + 18, y + 226, 17.5, PALETTE.ink, 'left', 800);
  if (arithParts.length > 1) {
    text(ctx, `+  ${arithParts.slice(mid).join('  +  ')}`, x + 18, y + 250, 17.5, PALETTE.ink, 'left', 800);
  }
  ctx.fillStyle = fc.lethal ? PALETTE.red : '#3a6ea5';
  rr(ctx, x + w - 196, y + h - 52, 178, 42, 10); ctx.fill();
  text(ctx, fc.lethal ? `= ${fc.totalDamage} LETHAL` : `= ${fc.totalDamage} DMG`,
    x + w - 107, y + h - 30, 23, '#fff', 'center', 900);
}

function drawUnitCard(ctx, state, x, y, w, h) {
  panelCard(ctx, x, y, w, h);
  const u = state.selected;
  if (!u) {
    text(ctx, 'SPROUTGUARD', x + 20, y + 36, 26, PALETTE.ink, 'left', 900);
    const lines = [
      'Click a hero, click blue tiles to move,',
      'click a pest in red range for the forecast,',
      'click again to shove. Chain pests into',
      'thorns and ponds — hazard damage wins.',
      '',
      'Keys: A ability · Z undo · D danger',
      'S squad · E end turn · arrows + Enter',
    ];
    lines.forEach((ln, i) => text(ctx, ln, x + 20, y + 78 + i * 24, 17, '#5e4c30', 'left', 700));
    return;
  }
  drawPortrait(ctx, u, x + 18, y + 18, 104, ROLES[u.role]?.color);
  text(ctx, u.name.toUpperCase(), x + 140, y + 40, 30, PALETTE.ink, 'left', 900);
  text(ctx, u.kind, x + 140, y + 68, 18, '#7a4a21', 'left', 800);
  ctx.fillStyle = ROLES[u.role]?.color || '#666';
  rr(ctx, x + 140, y + 84, 104, 30, 8); ctx.fill();
  text(ctx, u.role, x + 192, y + 100, 18, '#fff', 'center', 900);
  text(ctx, `HP ${u.hp}/${u.maxHp}   ATK ${u.atk}   MOVE ${u.move + (u.moveBonus || 0)}   RANGE ${u.range}`,
    x + 20, y + 148, 19, PALETTE.ink, 'left', 900);
  text(ctx, ROLES[u.role]?.blurb || '', x + 20, y + 178, 16, '#6e5c40', 'left', 700);
  const stacked = stackedBoonSummary(state.boons);
  text(ctx, stacked.length ? `BOONS: ${stacked.join(' · ')}` : 'BOONS: none yet — clear a bed',
    x + 20, y + 208, 15.5, '#2e7d46', 'left', 900);
  text(ctx, state.message || 'Click a pest in red range to forecast the shove.',
    x + 20, y + 234, 15.5, '#8a6d3b', 'left', 700);
}

function drawAbilityCards(ctx, state, x, y, w, h) {
  const u = state.selected;
  const cards = [];
  if (u && u.side === 'hero') {
    cards.push({
      id: 'card-shove', name: u.range > 1 ? 'Aimed Shot' : 'Shove',
      blurb: u.range > 1 ? `Shoot ${u.range} tiles. Setup the angle.` : 'Push into hazards. Chain pests.',
      cost: '1 AP', ready: !u.acted, color: PALETTE.orange,
    });
    for (const abId of u.abilities) {
      const ab = ABILITIES[abId];
      const cd = u.cooldowns[abId] || 0;
      cards.push({
        id: `card-${abId}`, name: ab.name, blurb: ab.blurb,
        cost: cd > 0 ? `CD ${cd}` : `${ab.cost} AP`, ready: !u.acted && cd === 0,
        color: ROLES[u.role]?.color || '#666',
      });
    }
  } else {
    cards.push(
      { id: 'card-none1', name: 'Shove', blurb: 'Select a hero.', cost: '1 AP', ready: false, color: '#999' },
      { id: 'card-none2', name: 'Ability', blurb: 'Two per hero, 40 total.', cost: '1 AP', ready: false, color: '#999' },
      { id: 'card-none3', name: 'Ability', blurb: 'Boons stack the engine.', cost: '1 AP', ready: false, color: '#999' },
    );
  }
  const cw = (w - 16) / 3;
  cards.forEach((card, i) => {
    const cx = x + i * (cw + 8);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    rr(ctx, cx + 2, y + 4, cw, h, 12); ctx.fill();
    ctx.fillStyle = card.ready ? PALETTE.cream : '#d8cbb0';
    rr(ctx, cx, y, cw, h, 12); ctx.fill();
    ctx.fillStyle = card.color;
    rr(ctx, cx, y, cw, 34, 12); ctx.fill();
    ctx.fillRect(cx, y + 20, cw, 14);
    text(ctx, card.name, cx + cw / 2, y + 18, 16.5, '#fff', 'center', 900);
    wrapText(ctx, card.blurb, cx + 10, y + 56, cw - 20, 15, '#5e4c30');
    ctx.fillStyle = card.ready ? PALETTE.gold : '#b8a888';
    rr(ctx, cx + cw - 58, y + h - 30, 50, 22, 7); ctx.fill();
    text(ctx, card.cost, cx + cw - 33, y + h - 18, 14, '#3a2a08', 'center', 900);
    if (card.ready) hitRegions.push({ id: card.id, x: cx, y, w: cw, h });
  });
}

function wrapText(ctx, str, x, y, maxW, size, color) {
  ctx.font = `700 ${size}px "Noto Sans", "DejaVu Sans", sans-serif`;
  const words = str.split(' ');
  let line = '', ly = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      text(ctx, line, x, ly, size, color, 'left', 700);
      line = word; ly += size + 5;
    } else line = test;
  }
  if (line) text(ctx, line, x, ly, size, color, 'left', 700);
}

function drawLegend(ctx, state, x, y, w, h) {
  panelCard(ctx, x, y, w, h);
  const rows = legendRows(state.boons);
  const cw = w / rows.length;
  rows.forEach(([kind, label], i) => {
    const cx = x + i * cw + cw / 2;
    if (kind === 'thorns') drawThornThicket(ctx, cx, y + 22, 20);
    else if (kind === 'pond') {
      ctx.fillStyle = '#4a9eb8';
      ctx.beginPath(); ctx.ellipse(cx, y + 22, 22, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx, y + 22, 12, 5, 0, 0.2, Math.PI - 0.2); ctx.stroke();
    } else if (kind === 'hedge') {
      ctx.fillStyle = '#2e7d46';
      for (const ox of [-12, 0, 12]) { ctx.beginPath(); ctx.arc(cx + ox, y + 24, 12, 0, Math.PI * 2); ctx.fill(); }
    } else if (kind === 'high') {
      ctx.fillStyle = '#a8b86a';
      rr(ctx, cx - 22, y + 10, 44, 16, 5); ctx.fill();
      ctx.fillStyle = '#7a5c38';
      rr(ctx, cx - 22, y + 24, 44, 10, 4); ctx.fill();
    } else if (kind === 'sprout') drawSproutPlant(ctx, cx, y + 34, 0.8);
    text(ctx, label, cx, y + h - 13, 13.5, PALETTE.ink, 'center', 900);
  });
}

function drawLog(ctx, state, x, y, w, h) {
  ctx.fillStyle = 'rgba(10,30,20,0.72)';
  rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(201,168,106,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'BATTLE LOG', x + 14, y + 18, 13, '#9ab87a', 'left', 900);
  const lines = state.log.slice(-4);
  lines.forEach((ln, i) => {
    text(ctx, ln, x + 14, y + 44 + i * 21, 15, i === lines.length - 1 ? PALETTE.cream : '#b8c8a8', 'left', 700);
  });
}

export function drawBottomStrip(ctx, state) {
  const y = LAYOUT.stripY;
  const s = state.stats;
  // huge meters: the score of the game is hazard damage
  const meters = [
    [`HAZARD DMG ${s.hazardDamageTotal}`, PALETTE.red],
    [`SHOVES ${s.shoveCount}`, PALETTE.orange],
    [`CHAIN BEST x${Math.max(1, s.chainBest)}`, PALETTE.purple],
  ];
  let x = 30;
  for (const [label, color] of meters) {
    ctx.fillStyle = color;
    rr(ctx, x, y + 8, 218, 52, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(255,243,201,0.8)'; ctx.lineWidth = 2.5; ctx.stroke();
    text(ctx, label, x + 109, y + 35, 25, '#fff', 'center', 900);
    x += 230;
  }
  button(ctx, 'undo', 726, y + 8, 128, 52, 'UNDO (Z)', '#3a6ea5', '#fff', 19);
  button(ctx, 'danger', 864, y + 8, 148, 52, state.dangerOn ? 'DANGER ON' : 'DANGER (D)', '#7a4a21', '#fff', 18);
  button(ctx, 'squad', 1022, y + 8, 104, 52, 'SQUAD', '#2e7d46', '#fff', 19);
  button(ctx, 'endturn', 1136, y + 8, 114, 52, 'END TURN', PALETTE.gold, '#3a2a08', 18);
}

export function drawBoonScreen(ctx, state) {
  dim(ctx);
  text(ctx, 'BED CLEARED — CHOOSE A BOON', 640, 92, 44, PALETTE.cream, 'center', 900);
  text(ctx, 'Boons stack for the whole run. Barbed Beds first: it scales every shove.',
    640, 132, 20, '#cfe3b8', 'center', 700);
  const choices = state.boonChoices;
  choices.forEach((boonId, i) => {
    const boon = BOONS[boonId];
    const x = 110 + i * 370, y = 176, w = 330, h = 380;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    rr(ctx, x + 5, y + 8, w, h, 18); ctx.fill();
    ctx.fillStyle = PALETTE.cream;
    rr(ctx, x, y, w, h, 18); ctx.fill();
    ctx.strokeStyle = i === 0 ? PALETTE.gold : '#c9a86a';
    ctx.lineWidth = i === 0 ? 6 : 3;
    ctx.stroke();
    ctx.fillStyle = [PALETTE.red, PALETTE.orange, PALETTE.purple][i] || '#2e7d46';
    rr(ctx, x, y, w, 66, 18); ctx.fill();
    ctx.fillRect(x, y + 40, w, 26);
    text(ctx, `${i + 1}. ${boon.name.toUpperCase()}`, x + w / 2, y + 34, 27, '#fff', 'center', 900);
    drawBoonIcon(ctx, boon.icon, x + w / 2, y + 150, 62);
    const owned = state.boons[boonId] || 0;
    if (owned) {
      ctx.fillStyle = '#2e7d46';
      rr(ctx, x + w / 2 - 70, y + 196, 140, 34, 9); ctx.fill();
      text(ctx, `OWNED x${owned}`, x + w / 2, y + 214, 19, '#fff', 'center', 900);
    }
    wrapTextCenter(ctx, boon.blurb, x + w / 2, y + 258, w - 56, 19, '#5e4c30');
    const after = boonId === 'barbedBeds'
      ? `THORNS ${4 + state.boons.barbedBeds} → ${5 + state.boons.barbedBeds}`
      : boonId === 'longHaft'
        ? `SHOVE ${1 + state.boons.longHaft} → ${2 + state.boons.longHaft} TILES`
        : boonId === 'keenPruners'
          ? `CRIT ${10 + state.boons.keenPruners * 10}% → ${20 + state.boons.keenPruners * 10}%`
          : 'STACKS FOREVER';
    ctx.fillStyle = PALETTE.gold;
    rr(ctx, x + 34, y + h - 64, w - 68, 44, 10); ctx.fill();
    text(ctx, after, x + w / 2, y + h - 41, 21, '#3a2a08', 'center', 900);
    hitRegions.push({ id: `boon-${boonId}`, x, y, w, h });
  });
  const stacked = stackedBoonSummary(state.boons);
  text(ctx, stacked.length ? `STACKED: ${stacked.join('   ·   ')}` : 'No boons stacked yet',
    640, 606, 22, PALETTE.gold, 'center', 900);
  // squad portraits row
  const heroes = state.units.filter((u) => u.side === 'hero');
  heroes.forEach((hero, i) => {
    const x = 640 - heroes.length * 52 + i * 104;
    drawPortrait(ctx, hero, x, 630, 84, ROLES[hero.role]?.color);
    text(ctx, hero.name.toUpperCase(), x + 42, 728, 16, PALETTE.cream, 'center', 900);
  });
}

function drawBoonIcon(ctx, icon, cx, cy, r) {
  if (icon === 'thorns') drawThornThicket(ctx, cx, cy, r);
  else if (icon === 'lance') {
    ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - r * 0.7, cy + r * 0.8); ctx.lineTo(cx + r * 0.55, cy - r * 0.55); ctx.stroke();
    ctx.fillStyle = '#d8dee2';
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.95, cy - r * 0.95);
    ctx.lineTo(cx + r * 0.75, cy - r * 0.3);
    ctx.lineTo(cx + r * 0.3, cy - r * 0.55);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALETTE.orange;
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.45, cy - r * 0.4);
    ctx.lineTo(cx + r * 0.95, cy - r * 0.1);
    ctx.lineTo(cx + r * 0.35, cy + r * 0.05);
    ctx.closePath(); ctx.fill();
  } else if (icon === 'shears') {
    ctx.strokeStyle = '#8a8f96'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - r * 0.6, cy + r * 0.7); ctx.lineTo(cx + r * 0.7, cy - r * 0.8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + r * 0.6, cy + r * 0.7); ctx.lineTo(cx - r * 0.7, cy - r * 0.8); ctx.stroke();
    ctx.strokeStyle = PALETTE.purple; ctx.lineWidth = 7;
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.arc(cx + dir * r * 0.62, cy + r * 0.82, r * 0.26, 0, Math.PI * 2); ctx.stroke();
    }
  } else if (icon === 'root') drawSproutPlant(ctx, cx, cy + r * 0.7, 1.8);
  else if (icon === 'shield') {
    ctx.fillStyle = '#3a6ea5';
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.7, cy - r * 0.8);
    ctx.lineTo(cx + r * 0.7, cy - r * 0.8);
    ctx.lineTo(cx + r * 0.7, cy + r * 0.1);
    ctx.quadraticCurveTo(cx + r * 0.7, cy + r * 0.8, cx, cy + r);
    ctx.quadraticCurveTo(cx - r * 0.7, cy + r * 0.8, cx - r * 0.7, cy + r * 0.1);
    ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = '#7a4a21';
    rr(ctx, cx - r * 0.35, cy - r * 0.9, r * 0.7, r * 1.3, 10); ctx.fill();
    rr(ctx, cx - r * 0.35, cy + r * 0.25, r * 1.25, r * 0.55, 10); ctx.fill();
  }
}

function wrapTextCenter(ctx, str, cx, y, maxW, size, color) {
  ctx.font = `700 ${size}px "Noto Sans", "DejaVu Sans", sans-serif`;
  const words = str.split(' ');
  let line = '', ly = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      text(ctx, line, cx, ly, size, color, 'center', 700);
      line = word; ly += size + 7;
    } else line = test;
  }
  if (line) text(ctx, line, cx, ly, size, color, 'center', 700);
}

export function drawSquadScreen(ctx, state) {
  dim(ctx, 0.82);
  text(ctx, 'THE SPROUTGUARD', 640, 58, 42, PALETTE.cream, 'center', 900);
  // huge truthful count badges
  const badges = [
    ['20', 'HEROES'], ['40', 'ABILITIES'], ['30', 'STAGES'],
    ['20', 'PEST KINDS'], ['6', 'BOSSES'], ['0-5', 'ASCENSION'],
  ];
  badges.forEach(([num, label], i) => {
    const x = 70 + i * 196, y = 92, w = 176, h = 92;
    ctx.fillStyle = [PALETTE.orange, PALETTE.purple, '#2e7d46', PALETTE.red, '#8a2a4a', '#3a6ea5'][i];
    rr(ctx, x, y, w, h, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(255,243,201,0.85)'; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, num, x + w / 2, y + 36, 44, '#fff', 'center', 900);
    text(ctx, label, x + w / 2, y + 72, 17, '#fff3c9', 'center', 900);
  });
  // deployed four, huge role tags
  const squadIds = state.campaign.squad;
  squadIds.forEach((id, i) => {
    const def = HEROES.find((h) => h.id === id);
    const unit = { ...def, side: 'hero' };
    const x = 70 + i * 296, y = 204, w = 276, h = 238;
    panelCard(ctx, x, y, w, h);
    drawPortrait(ctx, unit, x + 18, y + 16, 112, ROLES[def.role].color);
    text(ctx, def.name.toUpperCase(), x + 146, y + 42, 28, PALETTE.ink, 'left', 900);
    text(ctx, def.kind, x + 146, y + 70, 16, '#7a4a21', 'left', 800);
    ctx.fillStyle = ROLES[def.role].color;
    rr(ctx, x + 146, y + 86, 112, 36, 9); ctx.fill();
    text(ctx, def.role, x + 202, y + 105, 20, '#fff', 'center', 900);
    text(ctx, `HP ${def.hp} · ATK ${def.atk} · MOVE ${def.move} · RNG ${def.range}`,
      x + 18, y + 152, 16.5, PALETTE.ink, 'left', 900);
    def.abilities.forEach((abId, j) => {
      const short = ABILITIES[abId].blurb.split('.')[0];
      text(ctx, `• ${ABILITIES[abId].name} — ${short}`,
        x + 18, y + 182 + j * 26, 13.5, '#5e4c30', 'left', 700);
    });
  });
  // bench flex: the other sixteen
  text(ctx, 'BENCH FLEX — swap between stages', 70, 472, 19, '#cfe3b8', 'left', 900);
  const bench = HEROES.filter((h) => !squadIds.includes(h.id));
  bench.forEach((def, i) => {
    const x = 70 + (i % 8) * 146, y = 492 + Math.floor(i / 8) * 104;
    drawPortrait(ctx, { ...def, side: 'hero' }, x, y, 66, ROLES[def.role].color);
    text(ctx, def.name, x + 74, y + 22, 16, PALETTE.cream, 'left', 900);
    text(ctx, def.role, x + 74, y + 44, 12.5, ROLES[def.role].color === '#e4572e' ? '#f2a488' : '#cfe3b8', 'left', 900);
  });
  // stage map progress
  text(ctx, 'CAMPAIGN MAP', 70, 716, 16, '#9ab87a', 'left', 900);
  for (let i = 0; i < 30; i++) {
    const x = 210 + i * 34, y = 716;
    const done = i < state.stageIndex;
    const current = i === state.stageIndex;
    ctx.fillStyle = current ? PALETTE.gold : done ? '#69c455' : 'rgba(247,236,210,0.25)';
    ctx.beginPath(); ctx.arc(x, y, current ? 13 : 10, 0, Math.PI * 2); ctx.fill();
    if ((i + 1) % 5 === 0) text(ctx, '★', x, y + 1, 13, current ? '#3a2a08' : '#173d2a', 'center', 900);
    else if (current) text(ctx, `${i + 1}`, x, y + 1, 13, '#3a2a08', 'center', 900);
  }
  button(ctx, 'close-squad', 1110, 742, 140, 44, 'CLOSE (S)', PALETTE.gold, '#3a2a08', 17);
}

export function drawVictoryScreen(ctx, state) {
  dim(ctx, 0.6);
  const s = state.stats;
  const sproutsAlive = state.board.sprouts.filter((sp) => sp.hp > 0).length;
  panelCard(ctx, 290, 96, 700, 560);
  text(ctx, `STAGE ${state.stageIndex + 1} CLEAR`, 640, 148, 30, '#8a6d3b', 'center', 900);
  // grade medallion
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath(); ctx.arc(640, 268, 84, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b08900'; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.arc(612, 238, 30, 0, Math.PI * 2); ctx.fill();
  text(ctx, state.grade || 'S', 640, 272, 104, '#5e4300', 'center', 900);
  text(ctx, state.grade === 'S' ? 'GRADE S — THE GARDEN HOLDS' : `GRADE ${state.grade} — BED CLEARED`,
    640, 388, 27, PALETTE.ink, 'center', 900);
  const stats = [
    [`SPROUTS ${sproutsAlive}/${state.board.sprouts.length}`, '#2e7d46'],
    [`DEATHS ${s.heroDeaths}`, '#3a6ea5'],
    [`SHOVES ${s.shoveCount}`, PALETTE.orange],
    [`HAZARD DMG ${s.hazardDamageTotal}`, PALETTE.red],
    [`CHAIN BEST x${Math.max(1, s.chainBest)}`, PALETTE.purple],
    [`ROUNDS ${state.round}`, '#7a4a21'],
  ];
  stats.forEach(([label, color], i) => {
    const x = 330 + (i % 3) * 216, y = 424 + Math.floor(i / 3) * 66;
    ctx.fillStyle = color;
    rr(ctx, x, y, 200, 52, 11); ctx.fill();
    text(ctx, label, x + 100, y + 27, 21, '#fff', 'center', 900);
  });
  const tier = ascensionTier(state.ascension);
  text(ctx, `ASCENSION ${state.ascension} (${tier.name.toUpperCase()}) CLEAR`,
    640, 578, 24, '#8a2a4a', 'center', 900);
  button(ctx, 'victory-next', 490, 600, 300, 44, 'CHOOSE BOON ➜', '#2e7d46', '#fff', 20);
}

export function drawDefeatScreen(ctx, state) {
  dim(ctx, 0.55);
  panelCard(ctx, 340, 180, 600, 400);
  text(ctx, 'THE BED FALLS', 640, 260, 48, PALETTE.red, 'center', 900);
  text(ctx, state.defeatReason || 'The pests take the garden.', 640, 316, 20, '#5e4c30', 'center', 700);
  text(ctx, `HAZARD DMG ${state.stats.hazardDamageTotal} · SHOVES ${state.stats.shoveCount} · ROUND ${state.round}`,
    640, 372, 21, PALETTE.ink, 'center', 900);
  text(ctx, 'Undo is free. Angles are everything. Try the chain again.',
    640, 414, 18, '#6e5c40', 'center', 700);
  button(ctx, 'restart', 490, 462, 300, 52, 'RETRY STAGE (R)', PALETTE.orange, '#fff', 20);
}

function dim(ctx, alpha = 0.62) {
  ctx.fillStyle = `rgba(10,28,18,${alpha})`;
  ctx.fillRect(0, 0, LAYOUT.W, LAYOUT.H);
}

export function drawAll(ctx, state) {
  hitRegions.length = 0;
  drawFrame(ctx, state);
  drawBoard(ctx, state);
  drawPanel(ctx, state);
  drawBottomStrip(ctx, state);
  if (state.screen === 'boon') drawBoonScreen(ctx, state);
  else if (state.screen === 'squad') drawSquadScreen(ctx, state);
  else if (state.screen === 'victory') drawVictoryScreen(ctx, state);
  else if (state.screen === 'defeat') drawDefeatScreen(ctx, state);
}

export { TERRAIN, key };
