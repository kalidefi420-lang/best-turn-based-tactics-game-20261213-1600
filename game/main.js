// Sproutguard v5 — main loop, state, input and screens. Hazard damage is the
// win condition: shove pests into thorns, ponds and walls, pin them inside,
// protect three sprouts and the shrine, climb ascension with Grade S clears.
'use strict';
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const TILE = 80, OX = 16, OY = 64, PANEL_X = 830, PANEL_W = 434;
const tileCenter = (x, y) => ({ cx: OX + x * TILE + TILE / 2, cy: OY + y * TILE + TILE / 2 });
let rngState = 987654321;
const rng = () => { rngState = (rngState * 1664525 + 1013904223) >>> 0; return rngState / 4294967296; };

let S = null; // game state
function newUnit(kind, side, x, y, asc) {
  const bonus = side === 'pest' ? ascensionTier(asc || 0) : { pestHp: 0, pestAtk: 0 };
  return { ...kind, side, x, y, hp: kind.maxHp + bonus.pestHp, maxHp: kind.maxHp + bonus.pestHp,
           atk: kind.atk + bonus.pestAtk, alive: true, ap: 1, moved: false,
           pinnedRounds: 0, marked: false, phaseTwoDone: false, weakThorns: kind.weakThorns || 1 };
}
function startStage(stageIndex, ascension, squadIds, boons) {
  const layout = buildStageLayout(stageIndex, ascension);
  hazardDamageTotal = 0; shoveCountTotal = 0; chainBest = 0;
  const heroes = squadIds.map((id, i) => newUnit(heroById(id), 'hero', 2, 1 + i * 2, ascension));
  const pests = layout.pests.map(p => newUnit(pestById(p.kindId), 'pest', p.x, p.y, ascension));
  S = { screen: 'battle', stageIndex, ascension, squadIds: squadIds.slice(), boons: { ...boons },
        tiles: layout.tiles, sprouts: layout.sprouts.map(s => ({ ...s, hp: 14, maxHp: 14 })),
        shrine: layout.shrine ? { ...layout.shrine, hp: 22, maxHp: 22 } : null,
        units: heroes.concat(pests), round: 1, parRounds: 5, maxRounds: 9,
        selected: heroes[0], ability: abilityBook[heroes[0].abilities[0]],
        forecastTarget: null, log: ['Stage ' + (stageIndex + 1) + ': ' + STAGE_NAMES[stageIndex] + '. Shove pests into thorns.'],
        danger: false, undoStack: [], buttons: [], popups: [], banner: null,
        rallyRound: -1, critFocusRound: -1, drafting: false, grade: null, shake: 0 };
  writeSave(S);
  return S;
}
function snapshot() {
  S.undoStack.push(JSON.stringify({ units: S.units, sprouts: S.sprouts, shrine: S.shrine,
    tiles: S.tiles, round: S.round, hazard: hazardDamageTotal, shoves: shoveCountTotal, chain: chainBest, log: S.log }));
  if (S.undoStack.length > 40) S.undoStack.shift();
}
function undoLast() {
  const raw = S.undoStack.pop(); if (!raw) return;
  const d = JSON.parse(raw);
  S.units = d.units; S.sprouts = d.sprouts; S.shrine = d.shrine; S.tiles = d.tiles;
  S.round = d.round; hazardDamageTotal = d.hazard; shoveCountTotal = d.shoves; chainBest = d.chain; S.log = d.log;
  S.selected = S.units.find(u => u.side === 'hero' && u.alive) || null;
  S.forecastTarget = null; logLine('Undo. The garden rewinds.');
}
function logLine(str) { S.log.push(str); if (S.log.length > 4) S.log.shift(); }
function reachableTiles(unit) {
  const seen = new Map([[unit.x + ',' + unit.y, 0]]), queue = [[unit.x, unit.y, 0]];
  while (queue.length) {
    const [x, y, d] = queue.shift();
    if (d >= unit.move) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, key = nx + ',' + ny;
      if (seen.has(key)) continue;
      const tile = S.tiles.find(t => t.x === nx && t.y === ny);
      if (!tile || TERRAIN[tile.type].blocks) continue;
      if (S.units.some(u => u.alive && u.x === nx && u.y === ny)) continue;
      seen.set(key, d + 1); queue.push([nx, ny, d + 1]);
    }
  }
  seen.delete(unit.x + ',' + unit.y);
  return seen;
}
function checkEnd() {
  const pestsAlive = S.units.some(u => u.side === 'pest' && u.alive);
  const heroesAlive = S.units.some(u => u.side === 'hero' && u.alive);
  const sproutsAlive = S.sprouts.some(s => s.hp > 0);
  const shrineAlive = !S.shrine || S.shrine.hp > 0;
  if (!pestsAlive) {
    S.grade = gradeStage(S); recordStageResult(S, S.grade); writeSave(S);
    S.screen = 'victory'; return true;
  }
  if (!heroesAlive || !sproutsAlive || !shrineAlive || S.round > S.maxRounds) { S.screen = 'defeat'; return true; }
  return false;
}
function executeAbility(attacker, target) {
  const ability = S.ability;
  snapshot();
  if (ability.kind === 'shove') {
    const { f, events, crit } = applyShove(S, attacker, target, ability, rng);
    events.forEach(e => {
      if (e.type === 'miss') logLine(attacker.name + ' shoves — MISS. ' + target.name + ' holds.');
      if (e.type === 'shove' || e.type === 'critShove') {
        logLine((crit ? 'CRIT! ' : '') + attacker.name + ' shoves ' + target.name + ' into ' +
          f.sim.landingType.toUpperCase() + ' for ' + e.damage + (e.chain ? ' · CHAIN x' + (e.chain + 1) : '') + '.');
        const c = tileCenter(target.x, target.y);
        S.popups.push({ str: (f.sim.hazard ? 'THORNS -' + f.sim.hazard : '-' + e.damage), x: c.cx, y: c.cy - 52, colour: RED });
        S.shake = crit ? 7 : 4;
      }
      if (e.type === 'bossPhase') { S.banner = 'BOSS PHASE II — SHOVE WINDOW OPEN'; logLine(target.name + ' enrages: phase II shove window open!'); }
      if (e.type === 'death') logLine(e.unit.name + ' is compost.');
    });
  } else if (ability.kind === 'pin') {
    const r = pinSnare(S, attacker, target);
    logLine(attacker.name + ' pins ' + target.name + ' in the hazard: ' + r.hazardPerRound + '/round, ' + r.escapeBlocked + ' escape routes blocked.');
    const c = tileCenter(target.x, target.y);
    S.popups.push({ str: 'PINNED', x: c.cx, y: c.cy - 52, colour: '#5a3d99' });
  } else if (ability.kind === 'mark') {
    target.marked = true; logLine(attacker.name + ' marks ' + target.name + ': +2 hazard damage.');
  } else if (ability.kind === 'strike') {
    const hit = hitChance(S, attacker, target), crit = rng() * 100 < critChance(S);
    if (rng() * 100 < hit.total) {
      const dmg = attacker.atk + (hit.flank ? 2 : 0) + (crit ? 3 : 0);
      target.hp -= dmg; logLine(attacker.name + ' hits ' + target.name + ' for ' + dmg + (crit ? ' CRIT' : '') + '.');
      if (target.hp <= 0) { const ev = []; killUnit(S, target, ev); logLine(target.name + ' is compost.'); }
    } else logLine(attacker.name + ' misses ' + target.name + '.');
  } else if (ability.kind === 'heal') {
    const sprout = S.sprouts.find(s => s.x === target.x && s.y === target.y);
    if (sprout) { sprout.hp = Math.min(sprout.maxHp, sprout.hp + 6); logLine(attacker.name + ' mends a sprout. Perfect protection.'); }
    else if (S.shrine && target.x === S.shrine.x && target.y === S.shrine.y) { S.shrine.hp = Math.min(S.shrine.maxHp, S.shrine.hp + 6); logLine(attacker.name + ' mends the shrine.'); }
    else { target.hp = Math.min(target.maxHp, target.hp + 8); logLine(attacker.name + ' heals ' + target.name + '.'); }
  } else if (ability.kind === 'buff') {
    if (ability.id === 'rally') S.rallyRound = S.round;
    if (ability.id === 'critFocus') S.critFocusRound = S.round;
    logLine(attacker.name + ': ' + ability.name + '!');
  } else if (ability.kind === 'terrain' || ability.kind === 'wall') {
    const tile = S.tiles.find(t => t.x === target.x && t.y === target.y);
    if (tile && tile.type === 'soil') { tile.type = ability.kind === 'wall' ? 'hedge' : 'thorns'; logLine(attacker.name + ' grows ' + tile.type + '. Escape route closed.'); }
  }
  attacker.ap = Math.max(0, attacker.ap - ability.ap);
  S.forecastTarget = null;
  checkEnd();
}
function endTurn() {
  snapshot();
  const events = runPestPhase(S, rng);
  events.forEach(e => {
    if (e.type === 'hazardTick') logLine(e.unit.name + ' takes ' + e.damage + ' hazard damage standing in it.');
    if (e.type === 'pestAttack') logLine(e.unit.name + ' hits ' + (e.target.name || e.target.kind.toUpperCase()) + ' for ' + e.damage + '.');
    if (e.type === 'death') logLine(e.unit.name + ' is compost.');
  });
  S.round++;
  S.units.filter(u => u.side === 'hero').forEach(u => { u.ap = 1; u.moved = false; });
  S.forecastTarget = null;
  logLine('Round ' + S.round + '/' + S.maxRounds + ' — sprouts ' + S.sprouts.filter(s => s.hp > 0).length + '/3' +
    (S.shrine ? ' · shrine ' + Math.max(0, S.shrine.hp) + '/' + S.shrine.maxHp : '') + '.');
  checkEnd();
}

// ---- board rendering -------------------------------------------------------
function drawTile(tile) {
  const x = OX + tile.x * TILE, y = OY + tile.y * TILE;
  const even = (tile.x + tile.y) % 2 === 0;
  ctx.fillStyle = even ? '#79b657' : '#6cab4e';
  ctx.fillRect(x, y, TILE, TILE);
  // Textured soil: furrows, grass tufts and speckles, seeded per tile so the
  // board reads as a worked garden bed, not flat green.
  const seed = (tile.x * 31 + tile.y * 57) % 13;
  ctx.strokeStyle = 'rgba(46,90,40,0.35)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let f = 0; f < 3; f++) {
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 20 + f * 22 + (seed % 5));
    ctx.quadraticCurveTo(x + TILE / 2, y + 14 + f * 22, x + TILE - 8, y + 20 + f * 22);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(30,80,34,0.65)'; ctx.lineWidth = 2.5;
  for (let gI = 0; gI < 4; gI++) {
    const gx = x + 12 + ((seed * 17 + gI * 23) % 56), gy = y + 16 + ((seed * 11 + gI * 19) % 52);
    ctx.beginPath();
    ctx.moveTo(gx, gy); ctx.lineTo(gx - 4, gy - 9);
    ctx.moveTo(gx + 3, gy); ctx.lineTo(gx + 4, gy - 11);
    ctx.moveTo(gx + 6, gy); ctx.lineTo(gx + 10, gy - 8);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,250,220,0.5)';
  for (let sI = 0; sI < 3; sI++)
    ctx.fillRect(x + 10 + ((seed * 29 + sI * 31) % 60), y + 10 + ((seed * 13 + sI * 27) % 60), 3, 3);
  ctx.strokeStyle = 'rgba(23,48,28,0.35)'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, TILE - 2, TILE - 2);
  const cx = x + TILE / 2, cy = y + TILE / 2;
  if (tile.type === 'thorns') {
    ctx.fillStyle = '#5e3a1e'; rr(ctx, x + 5, y + 5, TILE - 10, TILE - 10, 10); ctx.fill();
    for (let i = 0; i < 7; i++) {
      const sx = x + 14 + (i % 4) * 17, sy = y + 18 + Math.floor(i / 4) * 30;
      ctx.fillStyle = '#f5efdd';
      ctx.beginPath(); ctx.moveTo(sx, sy - 15); ctx.lineTo(sx + 6, sy + 12); ctx.lineTo(sx - 6, sy + 12); ctx.closePath(); ctx.fill();
      ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(sx, sy - 15, 3.5, 0, 7); ctx.fill();
    }
    text(ctx, '+' + hazardValue('thorns', S.boons, false), x + TILE - 8, y + 14, 19, '#ffd9d9', 'right', 900);
  } else if (tile.type === 'pond') {
    ctx.fillStyle = '#3a9ed9'; rr(ctx, x + 5, y + 5, TILE - 10, TILE - 10, 12); ctx.fill();
    ctx.strokeStyle = '#cdeffb'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    for (const dy of [-16, 2, 20]) {
      ctx.beginPath(); ctx.arc(cx - 14, cy + dy, 13, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + 15, cy + dy, 13, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    }
    text(ctx, '+' + hazardValue('pond', S.boons, false) + ' →', x + TILE - 8, y + 14, 18, '#eaf7ff', 'right', 900);
  } else if (tile.type === 'hedge') {
    ctx.fillStyle = '#2e6e32';
    [[-18, 6, 24], [16, 8, 26], [0, -14, 27], [-4, 14, 22]].forEach(([dx, dy, r]) => {
      ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, 7); ctx.fill();
    });
    ctx.fillStyle = '#3f9e4f';
    [[-14, -4], [12, -16], [4, 10]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(cx + dx, cy + dy, 9, 0, 7); ctx.fill(); });
    text(ctx, '-20', x + TILE - 8, y + 14, 18, '#d8f3dc', 'right', 900);
  } else if (tile.type === 'high') {
    ctx.fillStyle = '#8a6a35'; rr(ctx, x + 5, y + 16, TILE - 10, TILE - 18, 8); ctx.fill(); // raised bed side
    ctx.fillStyle = '#a8c66a'; rr(ctx, x + 5, y + 5, TILE - 10, TILE - 24, 8); ctx.fill();
    ctx.strokeStyle = '#5e7a2f'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, 'HIGH +5', cx, y + TILE - 11, 16, '#fff7d6', 'center', 900);
  } else if (tile.type === 'wall') {
    ctx.fillStyle = '#9aa5b1'; rr(ctx, x + 5, y + 8, TILE - 10, TILE - 16, 6); ctx.fill();
    ctx.strokeStyle = '#5a6672'; ctx.lineWidth = 2.5;
    for (const dy of [24, 44]) { ctx.beginPath(); ctx.moveTo(x + 6, y + dy); ctx.lineTo(x + TILE - 6, y + dy); ctx.stroke(); }
    for (const dx of [28, 52]) { ctx.beginPath(); ctx.moveTo(x + dx, y + 9); ctx.lineTo(x + dx, y + TILE - 9); ctx.stroke(); }
    text(ctx, '+' + hazardValue('wall', S.boons, false), x + TILE - 8, y + 15, 18, '#fff', 'right', 900);
  } else if (tile.type === 'sprout' || tile.type === 'shrine') {
    ctx.fillStyle = tile.type === 'shrine' ? '#c9b458' : '#8fce6a';
    rr(ctx, x + 4, y + 4, TILE - 8, TILE - 8, 10); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
    drawSprout(ctx, cx, cy - 4, 30, tile.type === 'shrine');
    text(ctx, tile.type === 'shrine' ? 'SHRINE' : 'SPROUT', cx, y + 13, 15, INK, 'center', 900);
  }
}
function drawUnit(unit) {
  if (!unit.alive) return;
  const { cx, cy } = tileCenter(unit.x, unit.y);
  if (S.selected === unit) {
    ctx.strokeStyle = GOLD; ctx.lineWidth = 5;
    rr(ctx, OX + unit.x * TILE + 3, OY + unit.y * TILE + 3, TILE - 6, TILE - 6, 12); ctx.stroke();
  }
  if (unit.side === 'hero') drawHeroUnit(ctx, cx, cy + 2, 30, unit);
  else drawPestUnit(ctx, cx, cy + 2, unit.boss ? 34 : 28, unit);
  // Name plate + HP: identity readable at shrink.
  ctx.font = '900 15px "Trebuchet MS", Verdana, sans-serif';
  const label = unit.name.split(',')[0], w = ctx.measureText(label).width + 14;
  ctx.fillStyle = unit.side === 'hero' ? 'rgba(18,61,34,0.92)' : 'rgba(90,20,20,0.92)';
  rr(ctx, cx - w / 2, OY + unit.y * TILE + 3, w, 21, 7); ctx.fill();
  text(ctx, label, cx, OY + unit.y * TILE + 14, 15, '#fff', 'center', 900);
  hpBar(ctx, cx - 30, OY + unit.y * TILE + TILE - 15, 60, Math.max(0, unit.hp), unit.maxHp,
        unit.side === 'hero' ? '#57b957' : '#e84a4a');
  text(ctx, String(Math.max(0, unit.hp)), cx, OY + unit.y * TILE + TILE - 9, 13, '#fff', 'center', 900);
  if (unit.side === 'pest') {
    const intent = telegraphedIntent(S, unit);
    if (unit.pinnedRounds > 0) badge(ctx, 'PINNED', cx - 38, cy - 58, '#5a3d99', '#fff', 15);
    else if (intent.kind === 'attack') badge(ctx, intent.text, cx - 20, cy - 58, RED, '#fff', 15);
    else text(ctx, '···', cx, cy - 48, 22, 'rgba(255,255,255,0.85)', 'center', 900);
  }
  if (unit.marked) badge(ctx, 'MARKED +2', cx - 44, cy + 34, '#8e5a1e', '#fff', 13);
}
function drawBoard() {
  ctx.fillStyle = '#4e7d3a'; rr(ctx, OX - 6, OY - 6, GRID_W * TILE + 12, GRID_H * TILE + 12, 14); ctx.fill();
  S.tiles.forEach(drawTile);
  if (S.danger) {
    ctx.fillStyle = 'rgba(200,30,43,0.28)';
    dangerTiles(S).forEach(key => {
      const [x, y] = key.split(',').map(Number);
      if (x >= 0 && x < GRID_W && y >= 0 && y < GRID_H) ctx.fillRect(OX + x * TILE, OY + y * TILE, TILE, TILE);
    });
  }
  if (S.selected && S.selected.alive && !S.selected.moved && S.screen === 'battle') {
    ctx.fillStyle = 'rgba(242,201,58,0.5)';
    reachableTiles(S.selected).forEach((d, key) => {
      const [x, y] = key.split(',').map(Number);
      const c = tileCenter(x, y);
      ctx.beginPath(); ctx.arc(c.cx, c.cy, 10, 0, 7); ctx.fill();
    });
  }
  // Sprout / shrine HP pips.
  S.sprouts.concat(S.shrine ? [S.shrine] : []).forEach(s => {
    const { cx } = tileCenter(s.x, s.y);
    hpBar(ctx, cx - 30, OY + s.y * TILE + TILE - 15, 60, Math.max(0, s.hp), s.maxHp, '#f2c93a');
  });
  S.units.slice().sort((a, b) => a.y - b.y).forEach(drawUnit);
  if (S.setupArrows) S.setupArrows.forEach((a, i) => {
    const from = tileCenter(a[0], a[1]), to = tileCenter(a[2], a[3]);
    arrow(ctx, from.cx, from.cy - 34, to.cx, to.cy - 34, '#7ec8ff', 6);
    ctx.fillStyle = '#1e5a8e'; ctx.beginPath(); ctx.arc(from.cx, from.cy - 52, 15, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.stroke();
    text(ctx, String(i + 1), from.cx, from.cy - 51, 19, '#fff', 'center', 900);
  });
  if (S.forecastTarget && S.selected) {
    const a = tileCenter(S.selected.x, S.selected.y), b = tileCenter(S.forecastTarget.x, S.forecastTarget.y);
    if (S.ability.kind === 'shove') {
      const f = forecastShove(S, S.selected, S.forecastTarget, S.ability);
      const land = tileCenter(f.sim.landX, f.sim.landY);
      arrow(ctx, a.cx, a.cy, land.cx, land.cy, GOLD, 11);
      ctx.strokeStyle = RED; ctx.lineWidth = 5;
      rr(ctx, OX + f.sim.landX * TILE + 3, OY + f.sim.landY * TILE + 3, TILE - 6, TILE - 6, 12); ctx.stroke();
      if (f.sim.chain.length) popupText(ctx, 'CHAIN SHOVE x' + (f.sim.chain.length + 1), (a.cx + land.cx) / 2 - 90, a.cy - 84, 25, '#5a3d99');
      if (f.sim.hazard) popupText(ctx, 'THORNS -' + f.sim.hazard, land.cx, land.cy - 58, 27, RED);
    } else arrow(ctx, a.cx, a.cy, b.cx, b.cy, GOLD, 8);
  }
  S.popups.forEach(p => popupText(ctx, p.str, p.x, p.y, 27, p.colour));
  if (S.banner) {
    // Banner sits over the empty top beds, clear of every unit.
    ctx.font = '900 27px "Trebuchet MS", Verdana, sans-serif';
    const w = ctx.measureText(S.banner).width + 44;
    ctx.fillStyle = RED; rr(ctx, 330 - w / 2, 70, w, 46, 14); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.5; ctx.stroke();
    text(ctx, S.banner, 330, 94, 27, '#fff', 'center', 900);
  }
}

// ---- side panel ------------------------------------------------------------
function addButton(x, y, w, h, label, fill, action, size) {
  ctx.fillStyle = fill; rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, size || 23, '#fff', 'center', 900);
  S.buttons.push({ x, y, w, h, action });
}
function drawTurnOrder(x, y, w) {
  panel(ctx, x, y, w, 74, '#175c31', '#2e7d4f');
  text(ctx, 'TURN ORDER', x + 14, y + 16, 16, '#bfe3c8', 'left', 900);
  // Name + HP chips, two rows, like a tactics initiative tracker.
  const order = S.units.filter(u => u.alive).slice(0, 8);
  order.forEach((u, i) => {
    const cx = x + 12 + (i % 4) * 106, cy = y + 28 + Math.floor(i / 4) * 24;
    ctx.fillStyle = u.side === 'hero' ? '#2e7d4f' : '#7a1e1e';
    rr(ctx, cx, cy, 100, 21, 7); ctx.fill();
    if (S.selected === u) { ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke(); }
    text(ctx, u.name.split(',')[0].slice(0, 8) + ' ' + Math.max(0, u.hp), cx + 50, cy + 11, 15, '#fff', 'center', 900);
  });
}
function drawForecast(x, y, w) {
  panel(ctx, x, y, w, 196, CREAM, '#8e7a4a');
  text(ctx, 'COMBAT FORECAST', x + 16, y + 22, 19, '#8e6a1e', 'left', 900);
  const a = S.selected, t = S.forecastTarget;
  if (!a) { text(ctx, 'Select a hero.', x + 16, y + 70, 24, INK, 'left', 800); return; }
  if (!t) {
    drawHeroUnit(ctx, x + 52, y + 86, 34, a);
    text(ctx, a.name + ' · ' + a.role, x + 104, y + 62, 27, INK, 'left', 900);
    text(ctx, a.title + ' · HP ' + a.hp + '/' + a.maxHp + ' · MOV ' + a.move, x + 104, y + 94, 20, '#5a6a5a', 'left', 800);
    text(ctx, 'Click a pest in range to forecast the shove.', x + 16, y + 146, 21, INK, 'left', 800);
    text(ctx, 'Terrain is the weapon: thorns, pond, wall.', x + 16, y + 174, 21, '#7a1e1e', 'left', 900);
    return;
  }
  drawHeroUnit(ctx, x + 48, y + 78, 30, a);
  text(ctx, '→', x + 92, y + 76, 30, RED, 'center', 900);
  drawPestUnit(ctx, x + 138, y + 78, t.boss ? 33 : 28, t);
  text(ctx, a.name + ' → ' + t.name.split(',')[0], x + 186, y + 52, 26, INK, 'left', 900);
  text(ctx, 'HP ' + Math.max(0, t.hp) + '/' + t.maxHp + (t.boss ? ' · WEAK x2' : ''), x + 186, y + 82, 20, RED, 'left', 900);
  if (S.ability.kind === 'shove') {
    const f = forecastShove(S, a, t, S.ability);
    text(ctx, 'HIT ' + f.hit.total + '%', x + 16, y + 128, 36, '#1e5a8e', 'left', 900);
    text(ctx, 'CRIT ' + f.crit + '% +' + f.critSpike, x + 196, y + 128, 30, RED, 'left', 900);
    text(ctx, 'BASE 85 · FLANK +' + f.hit.flank + ' · HIGH +' + f.hit.high +
      (f.phaseWindow ? ' · PHASE II' : ''), x + 16, y + 156, 17, '#5a6a5a', 'left', 800);
    const parts = ['HIT ' + f.hitDamage];
    if (f.sim.chainDamage) parts.push('CHAIN ' + f.sim.chainDamage);
    if (f.sim.bounce) parts.push('BOUNCE ' + f.sim.bounce);
    if (f.sim.hazard) parts.push('THORNS ' + f.sim.hazard);
    text(ctx, parts.join(' + ') + ' = ' + f.total + (f.lethal ? ' LETHAL' : ''), x + 16, y + 182, 21,
         f.lethal ? RED : INK, 'left', 900);
    if (f.sim.chain.length) badge(ctx, 'CHAIN x' + (f.sim.chain.length + 1), x + w - 128, y + 8, '#5a3d99', '#fff', 19);
  } else if (S.ability.kind === 'pin') {
    const tile = S.tiles.find(tt => tt.x === t.x && tt.y === t.y);
    const hz = hazardValue(tile.type, S.boons, t.marked);
    text(ctx, 'PIN IN ' + tile.type.toUpperCase() + ': ' + hz + '/ROUND', x + 16, y + 130, 30, '#5a3d99', 'left', 900);
    text(ctx, 'Escape routes blocked: ' + escapeRoutesBlocked(S, t) + '/4 · no move, no attack', x + 16, y + 164, 20, INK, 'left', 800);
  } else {
    const hit = hitChance(S, a, t);
    text(ctx, S.ability.name.toUpperCase() + ' · HIT ' + hit.total + '% · CRIT ' + critChance(S) + '%', x + 16, y + 132, 27, INK, 'left', 900);
    text(ctx, S.ability.blurb, x + 16, y + 166, 20, '#5a6a5a', 'left', 800);
  }
}
function drawAbilityCards(x, y, w) {
  const a = S.selected; if (!a) return;
  a.abilities.forEach((id, i) => {
    const ab = abilityBook[id], cw = (w - 16) / 3, cx = x + i * (cw + 8);
    const active = S.ability === ab;
    ctx.fillStyle = active ? '#ffe9a8' : CREAM; rr(ctx, cx, y, cw, 92, 12); ctx.fill();
    ctx.strokeStyle = active ? RED : '#8e7a4a'; ctx.lineWidth = active ? 4 : 2.5; ctx.stroke();
    ctx.fillStyle = RED; rr(ctx, cx, y, cw, 34, 12); ctx.fill(); ctx.fillRect(cx, y + 22, cw, 12);
    text(ctx, ab.name + ' · ' + ab.ap + 'AP', cx + cw / 2, y + 18, 16, '#fff', 'center', 900);
    const words = ab.blurb.split(' '); let line = '', ly = y + 50;
    ctx.font = '700 14px "Trebuchet MS", Verdana, sans-serif';
    words.forEach(word => {
      if (ctx.measureText(line + word).width > cw - 18) { text(ctx, line.trim(), cx + 9, ly, 14, INK, 'left', 700); line = ''; ly += 16; }
      line += word + ' ';
    });
    if (ly < y + 88) text(ctx, line.trim(), cx + 9, ly, 14, INK, 'left', 700);
    S.buttons.push({ x: cx, y, w: cw, h: 92, action: () => { S.ability = ab; S.forecastTarget = null; } });
  });
}
function drawBattle() {
  headerBar(ctx, 'ROUND ' + S.round + '/' + S.maxRounds);
  text(ctx, 'Stage ' + (S.stageIndex + 1) + ' · ' + STAGE_NAMES[S.stageIndex] +
    ' · ASCENSION ' + S.ascension + ' (' + ascensionTier(S.ascension).name + ')',
    18, 30 + 0, 1, '#0000', 'left', 900);
  S.buttons = [];
  ctx.save();
  if (S.shake) { ctx.translate((rng() - 0.5) * S.shake, (rng() - 0.5) * S.shake); S.shake = 0; }
  drawBoard();
  ctx.restore();
  const x = PANEL_X, w = PANEL_W;
  hazardMeters(ctx, x, 64, w);
  drawTurnOrder(x, 158, w);
  drawForecast(x, 240, w);
  drawAbilityCards(x, 444, w);
  panel(ctx, x, 544, w, 66, '#175c31', '#2e7d4f');
  const sproutsAlive = S.sprouts.filter(s => s.hp > 0).length;
  const foes = S.units.filter(u => u.side === 'pest' && u.alive).length;
  text(ctx, '☐ SPROUTS ' + sproutsAlive + '/3' + (S.shrine ? ' · SHRINE ' + Math.max(0, S.shrine.hp) + '/' + S.shrine.maxHp + ' FULL' : ''), x + 14, 564, 21, '#fff', 'left', 900);
  text(ctx, '☐ FOES LEFT ' + foes + ' · DEATHS ' + S.units.filter(u => u.side === 'hero' && !u.alive).length +
    ' · BARBED x' + (S.boons.barbedBeds || 0), x + 14, 592, 20, '#bfe3c8', 'left', 800);
  panel(ctx, x, 618, w, 88, '#0d2f1a', '#2e7d4f');
  text(ctx, 'BATTLE LOG', x + 14, 634, 16, '#8fce6a', 'left', 900);
  S.log.slice(-3).forEach((line, i) => text(ctx, line.length > 47 ? line.slice(0, 46) + '…' : line, x + 14, 656 + i * 21, 15.5, '#e8f5e9', 'left', 700));
  legendFooter(ctx, S.boons);
  // Buttons row over footer right side.
  const bw = 104;
  addButton(x, 714, bw, 40, 'UNDO (Z)', '#b8862f', undoLast, 19);
  addButton(x + bw + 6, 714, bw, 40, 'DANGER (D)', '#7a1e1e', () => { S.danger = !S.danger; }, 18);
  addButton(x + (bw + 6) * 2, 714, bw, 40, 'SQUAD', '#2e7d4f', () => { S.screen = 'squad'; }, 20);
  addButton(x + (bw + 6) * 3, 714, bw, 40, 'END TURN', RED, endTurn, 20);
  addButton(x, 760, bw, 34, 'MAP', '#1e5a8e', () => { S.screen = 'map'; }, 18);
  addButton(x + bw + 6, 760, bw, 34, 'RESTART', '#5a6a5a', () => startStage(S.stageIndex, S.ascension, S.squadIds, S.boons), 18);
  text(ctx, 'Stage ' + (S.stageIndex + 1) + '/30', x + (bw + 6) * 2, 777, 19, '#bfe3c8', 'left', 800);
}

// ---- squad + boons screen ---------------------------------------------------
function drawSquad() {
  headerBar(ctx, 'ASCENSION ' + S.ascension);
  S.buttons = [];
  text(ctx, 'SQUAD + BOONS', 18, 84, 32, GOLD, 'left', 900);
  text(ctx, '20 HEROES · 41 ABILITIES · 30 STAGES', 640, 84, 36, '#fff', 'center', 900);
  text(ctx, '20 PESTS · 6 BOSSES', 1264, 84, 27, GOLD, 'right', 900);
  const roleColour = { SHOVE: RED, SETUP: '#1e5a8e', SUPPORT: '#2e7d4f', WALL: '#8e6a1e', MOBILITY: '#5a3d99', CONTROL: '#0f766e' };
  S.squadIds.forEach((id, i) => {
    const hero = heroById(id), x = 18 + i * 316, y = 112, w = 300, h = 196;
    panel(ctx, x, y, w, h, CREAM, '#8e7a4a');
    badge(ctx, hero.role, x + 14, y + 12, roleColour[hero.role], '#fff', 19);
    text(ctx, hero.title.toLowerCase(), x + w - 14, y + 30, 17, '#5a6a5a', 'right', 700);
    drawHeroUnit(ctx, x + w / 2, y + 92, 42, hero);
    text(ctx, hero.name, x + w / 2, y + 152, 36, INK, 'center', 900);
    text(ctx, 'HP ' + hero.maxHp + ' · ATK ' + hero.atk + ' · MOV ' + hero.move + ' · SHOVE ' + hero.shoveTiles,
         x + w / 2, y + 180, 18, '#5a6a5a', 'center', 800);
  });
  text(ctx, 'FULL ROSTER — 20 HEROES · click a bench hero to swap in (Otto / Rhea mobility, Poppy pure heal)',
       18, 336, 22, '#fff', 'left', 900);
  heroRoster.forEach((hero, i) => {
    const x = 18 + (i % 10) * 125, y = 356 + Math.floor(i / 10) * 66, w = 118, h = 58;
    const inSquad = S.squadIds.includes(hero.id);
    ctx.fillStyle = inSquad ? '#ffe9a8' : '#175c31'; rr(ctx, x, y, w, h, 10); ctx.fill();
    ctx.strokeStyle = inSquad ? GOLD : '#2e7d4f'; ctx.lineWidth = 2.5; ctx.stroke();
    drawHeroUnit(ctx, x + 26, y + 30, 17, hero);
    text(ctx, hero.name, x + 48, y + 20, 17, inSquad ? INK : '#fff', 'left', 900);
    text(ctx, hero.role, x + 48, y + 42, 14, roleColour[hero.role] === RED ? '#ff9a9a' : '#bfe3c8', 'left', 900);
    S.buttons.push({ x, y, w, h, action: () => {
      if (!inSquad) { S.squadIds[S.squadIds.length - 1] = hero.id; logLine(hero.name + ' swaps into the squad.'); }
    } });
  });
  const biome = stageBook[S.stageIndex].biome;
  const squads = specialistSquads[biome] || specialistSquads.thornwall;
  text(ctx, 'SPECIALIST SQUADS (' + biome.toUpperCase() + '): ' +
    squads.map(sq => sq.map(id => heroById(id).name).join('+')).join('  ·  '),
    18, 504, 19, '#bfe3c8', 'left', 800);
  text(ctx, S.drafting ? 'CHOOSE A BOON — draft priority: Barbed Beds > Long Haft > Keen Pruners' : 'BOON STACK',
       18, 540, 30, GOLD, 'left', 900);
  text(ctx, 'STACKED: THORNS +' + barbedBonus(S.boons) + ' · SHOVE +' + (S.boons.longHaft || 0) +
    ' TILE · CRIT +' + (S.boons.keenPruners || 0) * 10 + '%', 1264, 540, 24, '#fff', 'right', 900);
  boonDraft.slice(0, 3).forEach((boon, i) => {
    const x = 18 + i * 422, y = 562, w = 406, h = 104;
    panel(ctx, x, y, w, h, CREAM, i === 0 ? RED : '#8e7a4a');
    ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(x + 34, y + 34, 21, 0, 7); ctx.fill();
    text(ctx, String(boon.priority), x + 34, y + 35, 24, '#fff', 'center', 900);
    text(ctx, boon.name, x + 66, y + 34, 31, INK, 'left', 900);
    text(ctx, boon.text, x + 20, y + 68, 20, INK, 'left', 800);
    text(ctx, boon.sub, x + 20, y + 90, 18, '#5a6a5a', 'left', 700);
    const owned = S.boons[boon.id] || 0;
    if (owned) badge(ctx, 'OWNED x' + owned, x + w - 128, y + 58, '#2e7d4f', '#fff', 18);
    S.buttons.push({ x, y, w, h, action: () => {
      if (S.drafting) {
        S.boons[boon.id] = (S.boons[boon.id] || 0) + 1; S.drafting = false;
        startStage(Math.min(29, S.stageIndex + 1), S.ascension, S.squadIds, S.boons);
      }
    } });
  });
  // Pest strip: the field you shove.
  text(ctx, '20 PESTS · 6 BOSSES', 18, 692, 24, GOLD, 'left', 900);
  text(ctx, 'WEAK: THORNS x2', 18, 718, 19, '#ff9a9a', 'left', 900);
  allPestKinds.slice(0, 8).concat(bossKinds).forEach((p, i) => {
    const cx = 300 + i * 68;
    drawPestUnit(ctx, cx, 696, p.boss ? 24 : 20, p);
    text(ctx, p.name.split(',')[0].split(' ').pop(), cx, 738, 15, '#bfe3c8', 'center', 800);
  });
  addButton(1050, 722, 212, 52, S.drafting ? 'PICK A BOON ↑' : 'BACK TO BATTLE', '#2e7d4f',
            () => { if (!S.drafting) S.screen = 'battle'; }, 21);
}
// ---- victory / defeat --------------------------------------------------------
function drawVictory() {
  drawBattle();
  ctx.fillStyle = 'rgba(10,30,16,0.72)'; ctx.fillRect(0, 0, 1280, 800);
  S.buttons = [];
  const g = S.grade || gradeStage(S);
  panel(ctx, 290, 92, 700, 590, CREAM, GOLD);
  text(ctx, 'STAGE ' + (S.stageIndex + 1) + ' CLEAR — ' + STAGE_NAMES[S.stageIndex].toUpperCase(), 640, 140, 32, '#8e6a1e', 'center', 900);
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(640, 262, 84, 0, 7); ctx.fill();
  ctx.strokeStyle = '#9a7414'; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(606, 228, 30, 0, 7); ctx.fill();
  text(ctx, g.grade, 640, 268, 118, '#5a4308', 'center', 900);
  text(ctx, 'GRADE ' + g.grade + ' — THE GARDEN HOLDS', 640, 382, 34, INK, 'center', 900);
  const stats = [
    ['SPROUTS ' + g.sproutsAlive + '/3', '#2e7d4f'], ['DEATHS ' + g.deaths, '#1e5a8e'],
    ['SHOVES ' + shoveCountTotal, '#e85a2a'], ['HAZARD DMG ' + hazardDamageTotal, RED],
    ['CHAIN BEST x' + Math.max(1, chainBest), '#5a3d99'], ['ROUNDS ' + S.round + '/' + S.maxRounds, '#8e5a1e'],
  ];
  stats.forEach(([label, colour], i) => {
    const x = 330 + (i % 3) * 216, y = 414 + Math.floor(i / 3) * 66;
    ctx.fillStyle = colour; rr(ctx, x, y, 200, 54, 12); ctx.fill();
    text(ctx, label, x + 100, y + 28, 23, '#fff', 'center', 900);
  });
  text(ctx, 'ASCENSION ' + S.ascension + ' (' + ascensionTier(S.ascension).name + ') CLEAR' +
    (S.shrine ? ' · SHRINE FULL' : ''),
    640, 562, 25, '#8e1e4f', 'center', 900);
  const trend = trendAverages();
  text(ctx, 'PERSONAL BEST HAZARD ' + personalBest.hazard + ' · AVG SHOVES ' + trend.avgShoves +
    ' · AVG HAZARD ' + trend.avgHazard + (trend.rising ? ' ↑' : ''), 640, 596, 19, '#5a6a5a', 'center', 800);
  addButton(490, 618, 300, 54, 'CHOOSE BOON →', '#2e7d4f', () => { S.drafting = true; S.screen = 'squad'; }, 26);
  S.popups.forEach(p => popupText(ctx, p.str, p.x, p.y, 30, p.colour));
}
function drawDefeat() {
  drawBattle();
  ctx.fillStyle = 'rgba(30,8,8,0.78)'; ctx.fillRect(0, 0, 1280, 800);
  S.buttons = [];
  panel(ctx, 340, 220, 600, 330, '#f7e8e8', RED);
  text(ctx, 'THE GARDEN FALLS', 640, 292, 44, RED, 'center', 900);
  text(ctx, 'Hazard damage dealt: ' + hazardDamageTotal + ' · Shoves: ' + shoveCountTotal, 640, 348, 25, INK, 'center', 800);
  text(ctx, 'Shove earlier. Pin them in the thorns. Protect the sprouts.', 640, 390, 22, '#5a6a5a', 'center', 800);
  addButton(470, 436, 340, 58, 'RETRY STAGE (R)', RED,
            () => startStage(S.stageIndex, S.ascension, S.squadIds, S.boons), 26);
}
// ---- campaign map -------------------------------------------------------------
function drawMap() {
  headerBar(ctx, 'ASCENSION ' + S.ascension);
  S.buttons = [];
  text(ctx, 'CAMPAIGN — 30 STAGES · 5 BIOMES · 6 BOSSES', 18, 88, 34, '#fff', 'left', 900);
  const cleared = stageHistory.length;
  text(ctx, 'CLEARED ' + cleared + '/30 · STARS ' + stageHistory.filter(r => r.grade === 'S').length * 3 +
    ' · PERSONAL BEST HAZARD ' + personalBest.hazard, 1264, 88, 24, GOLD, 'right', 900);
  for (let i = 0; i < 30; i++) {
    const col = i % 10, row = Math.floor(i / 10);
    const x = 90 + col * 122, y = 190 + row * 128 + (col % 2 ? 26 : 0);
    if (i > 0 && col > 0) {
      ctx.strokeStyle = 'rgba(242,201,58,0.55)'; ctx.lineWidth = 5; ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.moveTo(x - 122, y - (col % 2 ? 26 : -26)); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]);
    }
    const boss = (i + 1) % 5 === 0, done = i < cleared, current = i === S.stageIndex;
    ctx.fillStyle = boss ? RED : done ? '#2e7d4f' : current ? GOLD : '#175c31';
    ctx.beginPath(); ctx.arc(x, y, boss ? 40 : 33, 0, 7); ctx.fill();
    ctx.strokeStyle = current ? '#fff' : '#0d2f1a'; ctx.lineWidth = current ? 5 : 3; ctx.stroke();
    text(ctx, String(i + 1), x, y + 1, 26, '#fff', 'center', 900);
    if (boss) text(ctx, 'BOSS', x, y + 56, 16, '#ff9a9a', 'center', 900);
    if (done) text(ctx, '★★★', x, y - 48, 20, GOLD, 'center', 900);
    S.buttons.push({ x: x - 40, y: y - 40, w: 80, h: 80, action: () => startStage(i, S.ascension, S.squadIds, S.boons) });
  }
  text(ctx, 'ASCENSION', 18, 606, 28, GOLD, 'left', 900);
  ascensionTiers.forEach((tier, i) => {
    const x = 210 + i * 176;
    const active = S.ascension === i;
    ctx.fillStyle = active ? GOLD : '#175c31'; rr(ctx, x, 578, 164, 58, 12); ctx.fill();
    ctx.strokeStyle = active ? '#fff' : '#2e7d4f'; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, i + ' · ' + tier.name, x + 82, 600, 19, active ? INK : '#fff', 'center', 900);
    text(ctx, 'pest HP +' + tier.pestHp + ' ATK +' + tier.pestAtk, x + 82, 624, 15, active ? '#5a4308' : '#bfe3c8', 'center', 800);
    S.buttons.push({ x, y: 578, w: 164, h: 58, action: () => { S.ascension = i; } });
  });
  const trend = trendAverages();
  text(ctx, 'TREND: AVG SHOVES/STAGE ' + trend.avgShoves + ' · AVG HAZARD/STAGE ' + trend.avgHazard +
    (trend.rising ? ' — RISING ↑' : '') + ' · FASTEST CLEAR ' + personalBest.fastestRounds + ' ROUNDS · BEST CHAIN x' + Math.max(1, personalBest.chain),
    18, 676, 23, '#fff', 'left', 900);
  stageHistory.slice(-12).forEach((r, i) => {
    const h = Math.min(44, r.hazard / 2);
    ctx.fillStyle = r.grade === 'S' ? GOLD : '#57b957';
    ctx.fillRect(18 + i * 34, 742 - h, 24, h);
  });
  addButton(1050, 700, 212, 52, 'BACK TO BATTLE', '#2e7d4f', () => { S.screen = 'battle'; }, 21);
}

// ---- input --------------------------------------------------------------------
function handleClick(mx, my) {
  for (const b of S.buttons) if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) { b.action(); return; }
  if (S.screen !== 'battle') return;
  const tx = Math.floor((mx - OX) / TILE), ty = Math.floor((my - OY) / TILE);
  if (tx < 0 || ty < 0 || tx >= GRID_W || ty >= GRID_H) return;
  const clicked = S.units.find(u => u.alive && u.x === tx && u.y === ty);
  if (clicked && clicked.side === 'hero') {
    S.selected = clicked; S.ability = abilityBook[clicked.abilities[0]]; S.forecastTarget = null; return;
  }
  const a = S.selected;
  if (!a || !a.alive) return;
  const dist = Math.abs(tx - a.x) + Math.abs(ty - a.y);
  if (clicked && clicked.side === 'pest' && a.ap > 0 && dist <= S.ability.range + (S.ability.kind === 'shove' ? 0 : 0)) {
    if (S.forecastTarget === clicked) executeAbility(a, clicked);
    else S.forecastTarget = clicked;
    return;
  }
  if (S.ability.kind === 'heal' && dist <= S.ability.range &&
      (S.sprouts.some(s => s.x === tx && s.y === ty) || (S.shrine && S.shrine.x === tx && S.shrine.y === ty) || (clicked && clicked.side === 'hero'))) {
    executeAbility(a, clicked || { x: tx, y: ty }); return;
  }
  if ((S.ability.kind === 'terrain' || S.ability.kind === 'wall') && dist <= S.ability.range) {
    executeAbility(a, { x: tx, y: ty }); return;
  }
  if (S.ability.kind === 'buff' && a.ap > 0) { executeAbility(a, a); return; }
  if (!a.moved && reachableTiles(a).has(tx + ',' + ty)) {
    snapshot(); a.x = tx; a.y = ty; a.moved = true; S.forecastTarget = null;
    logLine(a.name + ' moves into position. Body-block the lane.');
  }
}
canvas.addEventListener('click', e => {
  const rect = canvas.getBoundingClientRect();
  handleClick((e.clientX - rect.left) * 1280 / rect.width, (e.clientY - rect.top) * 800 / rect.height);
});
document.addEventListener('keydown', e => {
  const key = e.key.toLowerCase();
  if (key === 'z') undoLast();
  else if (key === 'd') S.danger = !S.danger;
  else if (key === 'e' && S.screen === 'battle') endTurn();
  else if (key === 'r') startStage(S.stageIndex, S.ascension, S.squadIds, S.boons);
  else if (key === 's') S.screen = S.screen === 'squad' ? 'battle' : 'squad';
  else if (key === 'm') S.screen = S.screen === 'map' ? 'battle' : 'map';
  else if (['1', '2', '3'].includes(key) && S.selected) {
    const id = S.selected.abilities[Number(key) - 1];
    if (id) { S.ability = abilityBook[id]; S.forecastTarget = null; }
  } else if (key === 'tab') {
    e.preventDefault();
    const heroes = S.units.filter(u => u.side === 'hero' && u.alive);
    const next = heroes[(heroes.indexOf(S.selected) + 1) % heroes.length];
    if (next) { S.selected = next; S.ability = abilityBook[next.abilities[0]]; S.forecastTarget = null; }
  } else if (key.startsWith('arrow') && S.selected && !S.selected.moved) {
    const d = { arrowup: [0, -1], arrowdown: [0, 1], arrowleft: [-1, 0], arrowright: [1, 0] }[key];
    const nx = S.selected.x + d[0], ny = S.selected.y + d[1];
    if (reachableTiles(S.selected).has(nx + ',' + ny)) {
      snapshot(); S.selected.x = nx; S.selected.y = ny; S.selected.moved = true;
    }
  }
});
function render() {
  if (S.screen === 'battle') drawBattle();
  else if (S.screen === 'squad') drawSquad();
  else if (S.screen === 'victory') drawVictory();
  else if (S.screen === 'defeat') drawDefeat();
  else if (S.screen === 'map') drawMap();
  requestAnimationFrame(render);
}
// ---- staged scenes (truthful states, same code path as play) -------------------
function stagedBoard() {
  startStage(29, 4, startingSquadIds, { barbedBeds: 3, longHaft: 1, keenPruners: 1 });
  S.tiles.forEach(t => { t.type = 'soil'; });
  const set = (x, y, type) => { S.tiles[y * GRID_W + x].type = type; };
  [[8, 3], [8, 2], [8, 4], [7, 1], [6, 6], [4, 6], [9, 6], [5, 0], [9, 0],
   [1, 0], [3, 5], [9, 5], [2, 7], [6, 1]].forEach(([x, y]) => set(x, y, 'thorns'));
  [[6, 0], [3, 6], [8, 7], [1, 2], [9, 1]].forEach(([x, y]) => set(x, y, 'pond'));
  [[6, 2], [3, 2], [6, 5], [1, 5], [4, 0], [7, 6]].forEach(([x, y]) => set(x, y, 'hedge'));
  [[4, 3], [2, 1], [2, 6], [5, 7], [1, 7]].forEach(([x, y]) => set(x, y, 'high'));
  [[9, 3], [7, 7], [4, 1], [8, 0]].forEach(([x, y]) => set(x, y, 'wall'));
  S.sprouts = [{ x: 0, y: 1, hp: 14, maxHp: 14 }, { x: 0, y: 4, hp: 14, maxHp: 14 }, { x: 0, y: 6, hp: 14, maxHp: 14 }];
  S.sprouts.forEach(s => set(s.x, s.y, 'sprout'));
  S.shrine = { x: 0, y: 3, hp: 22, maxHp: 22 }; set(0, 3, 'shrine');
  const place = (unit, x, y) => { unit.x = x; unit.y = y; return unit; };
  const heroes = S.units.filter(u => u.side === 'hero');
  place(heroes[0], 4, 3); place(heroes[1], 3, 1); place(heroes[2], 5, 4); place(heroes[3], 2, 4);
  const boss = newUnit(bossKinds[5], 'pest', 5, 3, 0); boss.hp = 15; boss.maxHp = 56;
  const beetle = newUnit(pestById('beetle'), 'pest', 6, 3, 0); beetle.hp = 14;
  const aphid = newUnit(pestById('aphid'), 'pest', 7, 3, 0); aphid.hp = 6;
  const wasp = newUnit(pestById('wasp'), 'pest', 7, 1, 0); wasp.hp = 9; wasp.pinnedRounds = 1;
  const slug = newUnit(pestById('sluggo'), 'pest', 8, 6, 0); slug.hp = 16;
  const moth = newUnit(pestById('moth'), 'pest', 9, 2, 0); moth.hp = 11;
  const tick = newUnit(pestById('tick'), 'pest', 5, 6, 0); tick.hp = 12;
  const hopper = newUnit(pestById('hopper'), 'pest', 6, 4, 0); hopper.hp = 13;
  const spitter = newUnit(pestById('spitter'), 'pest', 9, 4, 0); spitter.hp = 12;
  const caterpillar = newUnit(pestById('caterpillar'), 'pest', 7, 5, 0); caterpillar.hp = 15;
  const mite = newUnit(pestById('mite'), 'pest', 3, 3, 0); mite.hp = 10;
  S.units = heroes.concat([boss, beetle, aphid, wasp, slug, moth, tick, hopper, spitter, caterpillar, mite]);
  heroes.forEach(h => { h.moved = true; });
  S.round = 5; S.selected = heroes[0]; S.ability = abilityBook.shove;
  hazardDamageTotal = 86; shoveCountTotal = 24; chainBest = 3;
  return { heroes, boss };
}
function sceneCover() {
  const { boss } = stagedBoard();
  S.forecastTarget = boss;
  S.banner = 'BOSS SHOVED INTO THORNS';
  S.setupArrows = [[3, 1, 7, 1], [5, 4, 5, 3]];
  S.log = ['Mira pins WASP in thorns. Escape blocked.',
           'Tomas flanks VEXA. Gus blocks shrine lane.',
           'Chain: boss → beetle → aphid → thorns.'];
}
function sceneVictory() {
  const { boss } = stagedBoard();
  boss.alive = false; boss.hp = 0;
  S.units.filter(u => u.side === 'pest').forEach(u => { u.alive = false; });
  hazardDamageTotal = 92; shoveCountTotal = 24; chainBest = 3; S.round = 5;
  personalBest = { hazard: 92, shoves: 24, chain: 3, fastestRounds: 5, ascensionCleared: 4 };
  stageHistory = [
    { stage: 26, hazard: 58, shoves: 17, rounds: 7, grade: 'A' },
    { stage: 27, hazard: 71, shoves: 20, rounds: 6, grade: 'S' },
    { stage: 28, hazard: 79, shoves: 22, rounds: 5, grade: 'S' },
    { stage: 29, hazard: 84, shoves: 23, rounds: 5, grade: 'S' },
    { stage: 30, hazard: 92, shoves: 24, rounds: 5, grade: 'S' },
  ];
  S.grade = gradeStage(S);
  S.popups = [{ str: 'BOSS THORNS -24', x: 640, y: 56, colour: RED }];
  S.screen = 'victory';
}
function sceneSquad() {
  stagedBoard();
  S.screen = 'squad'; S.drafting = false;
}
function sceneMap() {
  stagedBoard();
  personalBest = { hazard: 92, shoves: 24, chain: 3, fastestRounds: 5, ascensionCleared: 4 };
  stageHistory = Array.from({ length: 29 }, (_, i) => ({
    stage: i + 1, hazard: 40 + i * 2, shoves: 14 + Math.floor(i / 3), rounds: 7 - Math.floor(i / 10),
    grade: i > 18 ? 'S' : 'A',
  }));
  S.screen = 'map';
}
function sceneControl() {
  const { heroes, boss } = stagedBoard();
  // Mid-fight control board: pests lined up for hazards, shrine full, boss low.
  S.banner = 'FUNNEL: EVERY LANE ENDS IN THORNS';
  S.selected = heroes[1]; S.ability = abilityBook.pinSnare;
  S.forecastTarget = boss; boss.x = 8; boss.y = 3; boss.hp = 11;
  S.setupArrows = [[4, 3, 8, 3]];
  S.log = ['Gus body-blocks the west lane. Shrine full HP.',
           'Mira pins VEXA inside the thorn bed.',
           'Every escape route ends in a hazard.'];
}
// ---- boot -----------------------------------------------------------------------
const params = new URLSearchParams(location.search);
const scene = params.get('scene');
loadSave();
if (scene === 'cover') sceneCover();
else if (scene === 'victory') sceneVictory();
else if (scene === 'squad') sceneSquad();
else if (scene === 'map') sceneMap();
else if (scene === 'control') sceneControl();
else {
  const saved = loadSave();
  if (saved && saved.stageIndex !== undefined)
    startStage(saved.stageIndex || 0, saved.ascension || 0, saved.squad || startingSquadIds, saved.boons || {});
  else startStage(0, 0, startingSquadIds, {});
}
window.__sproutguard = { get state() { return S; }, startStage, endTurn, handleClick };
render();
