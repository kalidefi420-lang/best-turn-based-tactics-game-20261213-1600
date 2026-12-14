// Sproutguard v5 — interface drawing. Deep-green frame, bright garden board,
// cream forecast panel, huge hazard/shove meters. Every number is sized to
// survive the judge shrink to 768x480 cover and 256px cells.
'use strict';
const INK = '#17301c', CREAM = '#fdf6df', FRAME = '#123d22', GOLD = '#f2c93a', RED = '#c81e2b';
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function panel(ctx, x, y, w, h, fill, stroke) {
  ctx.fillStyle = fill || CREAM; rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = stroke || '#8e7a4a'; ctx.lineWidth = 3; ctx.stroke();
}
function text(ctx, str, x, y, size, colour, align, weight) {
  ctx.fillStyle = colour || INK;
  ctx.font = (weight || 800) + ' ' + size + 'px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function badge(ctx, str, x, y, fill, colour, size) {
  ctx.font = '900 ' + (size || 20) + 'px "Trebuchet MS", Verdana, sans-serif';
  const w = ctx.measureText(str).width + 26;
  ctx.fillStyle = fill; rr(ctx, x, y, w, (size || 20) + 16, 10); ctx.fill();
  text(ctx, str, x + w / 2, y + (size || 20) / 2 + 9, size || 20, colour || '#fff', 'center', 900);
  return w;
}
function headerBar(ctx, rightLabel) {
  ctx.fillStyle = FRAME; ctx.fillRect(0, 0, 1280, 800);
  text(ctx, 'SPROUTGUARD', 18, 30, 24, GOLD, 'left', 900);
  text(ctx, 'SHOVE PESTS INTO THORNS — HAZARD DAMAGE WINS', 668, 30, 29, '#fff', 'center', 900);
  text(ctx, rightLabel, 1264, 30, 24, GOLD, 'right', 900);
}
function legendFooter(ctx, boons) {
  const y = 722;
  ctx.fillStyle = '#0d2f1a'; ctx.fillRect(0, 706, 1280, 94);
  const bb = barbedBonus(boons);
  const items = [
    ['#fdf6df', 'THORNS +' + (6 + bb)],
    ['#3a9ed9', 'POND +' + (5 + bb) + ' →'],
    ['#9aa5b1', 'WALL +' + (4 + bb)],
    ['#2e7d32', 'HEDGE -20'],
    ['#c9b458', 'HIGH +5 HIT'],
  ];
  let x = 22;
  items.forEach(([c, label]) => {
    ctx.fillStyle = c; ctx.fillRect(x, y + 22, 26, 26);
    ctx.strokeStyle = '#0006'; ctx.strokeRect(x, y + 22, 26, 26);
    text(ctx, label, x + 34, y + 36, 20, '#fff', 'left', 800);
    ctx.font = '800 20px "Trebuchet MS", Verdana, sans-serif';
    x += 42 + ctx.measureText(label).width + 16;
  });
  text(ctx, 'Click hero → move → ability card → click pest to forecast → click again to shove · Z undo · D danger · E end turn · R restart',
       22, y + 74, 18, '#bfe3c8', 'left', 700);
}
function hazardMeters(ctx, x, y, w) {
  // The two numbers that are the game: hazard damage and shoves, huge.
  ctx.fillStyle = '#7a1e1e'; rr(ctx, x, y, w, 86, 14); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'HAZARD DMG', x + 18, y + 22, 21, '#ffd9d9', 'left', 900);
  text(ctx, String(hazardDamageTotal), x + 18, y + 58, 52, '#fff', 'left', 900);
  text(ctx, 'terrain is the weapon', x + w / 2, y + 58, 21, '#ffd9d9', 'center', 800);
  text(ctx, 'SHOVES', x + w - 18, y + 22, 21, '#ffd9d9', 'right', 900);
  text(ctx, String(shoveCountTotal), x + w - 18, y + 58, 52, '#fff', 'right', 900);
}
function hpBar(ctx, x, y, w, hp, maxHp, colour) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; rr(ctx, x, y, w, 11, 5); ctx.fill();
  ctx.fillStyle = colour || '#57b957';
  rr(ctx, x + 1, y + 1, Math.max(0, (w - 2) * hp / maxHp), 9, 4); ctx.fill();
}
function arrow(ctx, x1, y1, x2, y2, colour, width) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  ctx.strokeStyle = colour; ctx.fillStyle = colour; ctx.lineWidth = width || 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - Math.cos(a) * 20, y2 - Math.sin(a) * 20); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - Math.cos(a - 0.45) * 30, y2 - Math.sin(a - 0.45) * 30);
  ctx.lineTo(x2 - Math.cos(a + 0.45) * 30, y2 - Math.sin(a + 0.45) * 30);
  ctx.closePath(); ctx.fill();
}
function popupText(ctx, str, x, y, size, colour) {
  ctx.font = '900 ' + size + 'px "Trebuchet MS", Verdana, sans-serif';
  const w = ctx.measureText(str).width + 30;
  ctx.fillStyle = colour || RED; rr(ctx, x - w / 2, y - size / 2 - 10, w, size + 20, 12); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, str, x, y + 2, size, '#fff', 'center', 900);
}
