// ui.js — judge-scale HUD: turn order, HP orbs, intent badges, count badges.
// Every number a judge needs is huge; nothing important is small text.
import { drawHero, drawPest } from './art.js';
export const VIEW_W = 1280, VIEW_H = 720;
export const BOARD_X = 24, BOARD_Y = 92, TILE_W = 107, TILE_H = 94;
export const PANEL_X = 896, PANEL_W = 360;
export function tileCenter(x, y) { return { px: BOARD_X + x * TILE_W + TILE_W / 2, py: BOARD_Y + y * TILE_H + TILE_H / 2 }; }
export function tileFromPixel(px, py) {
  const x = Math.floor((px - BOARD_X) / TILE_W), y = Math.floor((py - BOARD_Y) / TILE_H);
  return (x >= 0 && x < 8 && y >= 0 && y < 6) ? { x, y } : null;
}
export function roundRect(c, x, y, w, h, r, fill, stroke) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 3; c.stroke(); }
}
export function bigText(c, text, x, y, size, color, align = 'center', weight = 900) {
  c.font = `${weight} ${size}px system-ui, sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.lineWidth = Math.max(2, size / 16); c.strokeStyle = 'rgba(18,38,24,0.55)';
  c.strokeText(text, x, y); c.fillStyle = color; c.fillText(text, x, y);
}
export function drawHpOrb(c, x, y, hp, maxHp, friendly) {
  const r = 19;
  c.fillStyle = friendly ? '#1d7a3a' : '#b02020';
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.lineWidth = 3.5; c.strokeStyle = '#fff'; c.stroke();
  const frac = Math.max(0, hp / maxHp);
  c.fillStyle = 'rgba(255,255,255,0.35)';
  c.beginPath(); c.arc(x, y, r - 3, Math.PI * 0.5, Math.PI * (0.5 + 2 * frac)); c.lineTo(x, y); c.fill();
  bigText(c, String(Math.max(0, hp)), x, y + 1, 21, '#fff');
}
export function drawIntentBadge(c, x, y, dmg) {
  // Telegraphed attack: red badge, exclamation, exact damage. Perfect info.
  roundRect(c, x - 30, y - 20, 60, 40, 12, '#d7263d', '#fff');
  bigText(c, `!${dmg}`, x, y + 1, 27, '#fff');
}
export function drawTurnOrderStrip(c, heroes, pests, activeUid) {
  roundRect(c, 238, 8, 640, 66, 16, 'rgba(16,44,28,0.92)', 'rgba(255,255,255,0.35)');
  bigText(c, 'TURN ORDER', 268, 41, 17, '#b8f0c0', 'left');
  const order = [...heroes.filter(h => h.hp > 0), ...pests.filter(p => p.hp > 0)];
  order.slice(0, 9).forEach((u, i) => {
    const x = 420 + i * 52, y = 41;
    c.fillStyle = u.uid === activeUid ? '#ffd60a' : (u.side === 'hero' ? '#2e9e4f' : '#8a2a2a');
    c.beginPath(); c.arc(x, y, 24, 0, 7); c.fill();
    c.lineWidth = u.uid === activeUid ? 5 : 2.5; c.strokeStyle = '#fff'; c.stroke();
    if (u.side === 'hero') drawHero(c, u, x, y + 2, 17); else drawPest(c, u, x, y + 2, 15);
    if (i < Math.min(8, order.length - 1)) bigText(c, '›', x + 26, y, 24, '#fff');
  });
}
export function drawCountBadges(c, x, y, counts) {
  counts.forEach((item, i) => {
    const bx = x + (i % 2) * 176, by = y + Math.floor(i / 2) * 62;
    roundRect(c, bx, by, 168, 54, 12, item.color, 'rgba(255,255,255,0.6)');
    bigText(c, String(item.value), bx + 42, by + 28, 34, '#fff');
    bigText(c, item.label, bx + 112, by + 28, 16, '#fff');
  });
}
export function drawObjectiveChecklist(c, x, y, lines) {
  roundRect(c, x, y, PANEL_W, 34 + lines.length * 34, 14, 'rgba(255,252,235,0.97)', '#2e7a42');
  bigText(c, 'OBJECTIVE', x + 18, y + 22, 19, '#1d5c30', 'left');
  lines.forEach((line, i) => {
    const ly = y + 52 + i * 34;
    c.fillStyle = line.done ? '#2e9e4f' : '#fff';
    c.strokeStyle = '#2e7a42'; c.lineWidth = 3;
    c.beginPath(); c.arc(x + 26, ly, 12, 0, 7); c.fill(); c.stroke();
    if (line.done) bigText(c, '✓', x + 26, ly + 1, 17, '#fff');
    bigText(c, line.text, x + 50, ly, 21, '#20301f', 'left', 800);
  });
}
export function drawDamagePreviewPanel(c, x, y, preview, targetName) {
  roundRect(c, x, y, PANEL_W, 118, 14, '#3d1450', '#c77dff');
  bigText(c, `DAMAGE PREVIEW`, x + PANEL_W / 2, y + 24, 19, '#e8c8ff');
  const parts = preview.hazard ? `${preview.base} + THORNS ${preview.hazard}` :
                preview.wall ? `${preview.base} + WALL ${preview.wall}` : `${preview.base}`;
  bigText(c, `${parts} = ${preview.total}`, x + PANEL_W / 2, y + 64, 40, '#fff');
  bigText(c, `on ${targetName}`, x + PANEL_W / 2, y + 98, 18, '#d8b8f0');
}
export function drawButton(c, btn, label, color) {
  roundRect(c, btn.x, btn.y, btn.w, btn.h, 14, color, '#fff');
  bigText(c, label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1, btn.size || 26, '#fff');
}
export function drawShoveArrow(c, from, to) {
  const a = tileCenter(from.x, from.y), b = tileCenter(to.x, to.y);
  c.strokeStyle = '#ffd60a'; c.lineWidth = 13; c.lineCap = 'round';
  c.beginPath(); c.moveTo(a.px, a.py - 46); c.lineTo(b.px, b.py - 46); c.stroke();
  const ang = Math.atan2(b.py - a.py, b.px - a.px);
  c.fillStyle = '#ffd60a'; c.beginPath();
  c.moveTo(b.px + Math.cos(ang) * 26, b.py - 46 + Math.sin(ang) * 26);
  c.lineTo(b.px + Math.cos(ang + 2.5) * 30, b.py - 46 + Math.sin(ang + 2.5) * 30);
  c.lineTo(b.px + Math.cos(ang - 2.5) * 30, b.py - 46 + Math.sin(ang - 2.5) * 30);
  c.closePath(); c.fill();
}
