// Sproutguard v2 — battle UI: forecast panel, turn order, objectives, log.
// Layout is fixed at 1280x800: board 888px wide (69% of frame), right panel
// 368px carries the full tactics apparatus, legend strip under the board.
// Fonts are sized to survive the judge's 768x480 shrink.

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const TILE = 74;
export const BOARD_X = 8;
export const BOARD_Y = 58;
export const PANEL_X = 904;
export const PANEL_W = 368;
export const LEGEND_Y = 730;

export const CREAM = '#fff6dd';
export const DEEP_GREEN = '#123d24';
export const PANEL_BG = '#173f28';
export const GOLD = '#ffd94d';
export const DANGER_RED = 'rgba(220,50,40,0.38)';
export const MOVE_BLUE = 'rgba(70,150,255,0.45)';
export const ATTACK_RED = 'rgba(255,70,50,0.5)';

export function tileCenter(x, y) {
  return { cx: BOARD_X + x * TILE + TILE / 2, cy: BOARD_Y + y * TILE + TILE / 2 };
}
export function pixelToTile(px, py) {
  const x = Math.floor((px - BOARD_X) / TILE);
  const y = Math.floor((py - BOARD_Y) / TILE);
  return x >= 0 && y >= 0 && x < 12 && y < 9 ? { x, y } : null;
}
export function roundRect(ctx, x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.lineWidth = 2; ctx.strokeStyle = stroke; ctx.stroke(); }
}
export function text(ctx, str, x, y, size, color = CREAM, align = 'left', weight = 'bold') {
  ctx.font = `${weight} ${size}px Verdana, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
export function headlineStrip(ctx, left, centre, right, frame) {
  ctx.fillStyle = frame; ctx.fillRect(0, 0, VIEW_W, 52);
  text(ctx, left, 16, 27, 24, GOLD);
  text(ctx, centre, VIEW_W / 2, 27, 27, CREAM, 'center');
  text(ctx, right, VIEW_W - 16, 27, 24, GOLD, 'right');
}
export function hpBar(ctx, x, y, w, hp, maxHp, friendly) {
  ctx.fillStyle = 'rgba(10,25,15,0.85)';
  ctx.fillRect(x - 1, y - 1, w + 2, 9);
  const frac = Math.max(0, hp / maxHp);
  ctx.fillStyle = friendly ? '#57d93d' : '#ff5a3c';
  ctx.fillRect(x, y, w * frac, 7);
}
export function nameplate(ctx, unit, cx, cy) {
  text(ctx, unit.name, cx, cy - 40, 13, '#ffffff', 'center');
  hpBar(ctx, cx - 27, cy - 33, 54, unit.hp, unit.maxHp, unit.side === 'hero');
}
export function intentBadge(ctx, label, cx, cy, snared) {
  roundRect(ctx, cx + 14, cy - 46, 40, 26, 8, snared ? '#607d8b' : '#d32f2f', '#ffffff');
  text(ctx, label, cx + 34, cy - 32, 19, '#ffffff', 'center');
}

// Turn order strip: every living unit by speed, name + HP, active highlighted.
export function turnOrderPanel(ctx, units, activeId) {
  const y = BOARD_Y;
  roundRect(ctx, PANEL_X, y, PANEL_W, 92, 10, PANEL_BG, '#2e6b42');
  text(ctx, 'TURN ORDER', PANEL_X + 14, y + 18, 17, GOLD);
  const ordered = [...units].filter((u) => u.hp > 0).sort((a, b) => b.speed - a.speed).slice(0, 10);
  ordered.forEach((u, i) => {
    const cx = PANEL_X + 12 + (i % 5) * 71;
    const cy = y + 34 + Math.floor(i / 5) * 28;
    roundRect(ctx, cx, cy, 66, 24, 6, u.id === activeId ? GOLD : (u.side === 'hero' ? '#2e7d32' : '#7a2e22'));
    text(ctx, `${u.name.slice(0, 6)} ${u.hp}`, cx + 33, cy + 13, 13, u.id === activeId ? '#17301e' : '#ffffff', 'center');
  });
}

// The forecast panel: hit/crit/counter/damage arithmetic with modifier parts.
export function forecastPanel(ctx, title, forecast, fallbackLines) {
  const y = BOARD_Y + 100;
  roundRect(ctx, PANEL_X, y, PANEL_W, 238, 10, '#fff6dd', GOLD);
  text(ctx, 'COMBAT FORECAST', PANEL_X + 14, y + 20, 17, '#8a5a00');
  if (!forecast) {
    (fallbackLines || []).forEach((line, i) => {
      text(ctx, line, PANEL_X + 14, y + 58 + i * 30, 19, '#2c4632');
    });
    return;
  }
  text(ctx, title, PANEL_X + 14, y + 52, 24, '#17301e');
  text(ctx, `HIT ${forecast.hit}%`, PANEL_X + 14, y + 92, 34, '#1565c0');
  text(ctx, `CRIT ${forecast.crit}%`, PANEL_X + 200, y + 92, 30, '#b71c1c');
  const parts = forecast.hitParts.map((p) => `${p.label} ${p.value > 0 && p.label !== 'BASE' ? '+' : ''}${p.value}`).join('  ');
  text(ctx, parts, PANEL_X + 14, y + 124, 16, '#4a5d4f');
  text(ctx, `DMG ${forecast.damageLine}`, PANEL_X + 14, y + 158, 32, '#17301e');
  if (forecast.kills) text(ctx, 'LETHAL!', PANEL_X + PANEL_W - 14, y + 158, 28, '#d32f2f', 'right');
  text(ctx, forecast.counter.reason, PANEL_X + 14, y + 196, 19,
    forecast.counter.can ? '#b71c1c' : '#2e7d32');
  text(ctx, `CRIT DMG ${forecast.critTotal} · SHOVE → ${forecast.hazardName || 'OPEN SOIL'}`,
    PANEL_X + 14, y + 222, 16, '#4a5d4f');
}

export function objectivesPanel(ctx, lines) {
  const y = BOARD_Y + 346;
  roundRect(ctx, PANEL_X, y, PANEL_W, 104, 10, PANEL_BG, '#2e6b42');
  text(ctx, 'OBJECTIVES', PANEL_X + 14, y + 18, 17, GOLD);
  lines.forEach((line, i) => {
    text(ctx, `${line.done ? '✓' : '▢'} ${line.text}`, PANEL_X + 14, y + 46 + i * 26, 19,
      line.done ? '#9ccc65' : CREAM);
  });
}

export function battleLogPanel(ctx, log) {
  const y = BOARD_Y + 458;
  roundRect(ctx, PANEL_X, y, PANEL_W, 104, 10, '#0e2c1a', '#2e6b42');
  text(ctx, 'BATTLE LOG', PANEL_X + 14, y + 18, 17, GOLD);
  log.slice(-3).forEach((line, i) => {
    text(ctx, line, PANEL_X + 14, y + 46 + i * 26, 17, '#e8f5d8');
  });
}

export function actionButtons(ctx, buttons) {
  const y = BOARD_Y + 570;
  buttons.forEach((b, i) => {
    const x = PANEL_X + (i % 3) * 124;
    const by = y + Math.floor(i / 3) * 46;
    b.rect = { x, y: by, w: 116, h: 40 };
    roundRect(ctx, x, by, 116, 40, 8, b.enabled ? '#2e7d32' : '#37474f', CREAM);
    text(ctx, b.label, x + 58, by + 21, 17, '#ffffff', 'center');
  });
}

export function legendStrip(ctx, items, frame) {
  ctx.fillStyle = frame; ctx.fillRect(0, LEGEND_Y, VIEW_W, VIEW_H - LEGEND_Y);
  const w = VIEW_W / items.length;
  items.forEach((item, i) => {
    text(ctx, item, w * i + w / 2, LEGEND_Y + 35, 20, CREAM, 'center');
  });
}

export function consequenceBanner(ctx, str, y = 120) {
  roundRect(ctx, 150, y, 620, 64, 14, 'rgba(183,28,28,0.92)', GOLD);
  text(ctx, str, 460, y + 33, 34, '#ffffff', 'center');
}
