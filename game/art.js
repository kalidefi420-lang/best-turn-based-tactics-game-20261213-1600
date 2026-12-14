// Sproutguard art: calm terraced beds (no hatching, no noise), large readable
// vegetable guardians and insect pests with distinct silhouettes, warm cream
// portrait chips. Special terrain alone carries texture; plain tiles rest.
export const PALETTE_CREAM_AND_DEEP_GREEN = {
  frame: '#173d22', frameDark: '#10281a', cream: '#fff6df', creamDim: '#f3e5c3',
  gold: '#f2c53c', red: '#c0392b', ink: '#22301f', panel: '#1e5230',
};
export function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export function label(ctx, text, x, y, size, color, align = 'left', weight = 800) {
  ctx.font = weight + ' ' + size + 'px Arial, Helvetica, sans-serif';
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}
function ellipse(ctx, x, y, rx, ry, color) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color; ctx.fill();
}
function circle(ctx, x, y, r, color) { ellipse(ctx, x, y, r, r, color); }

// One calm bed tile: soft checker, a terrace lip along the bottom edge so
// height reads, texture only where the terrain itself matters.
export function drawTerraceTile(ctx, x, y, s, terrain, parity, chip) {
  const lift = terrain === 'high' ? 9 : terrain === 'wall' ? 7 : 3;
  ctx.fillStyle = terrain === 'high' ? '#8a6a42' : '#5d8a4a';
  ctx.fillRect(x, y + s - lift, s, lift);
  const top = { plain: parity ? '#7cab5e' : '#83b364', thorn: '#6e4630', pond: '#7cab5e',
    wall: '#9aa08e', hedge: '#7cab5e', high: '#a8c476' }[terrain];
  ctx.fillStyle = top;
  ctx.fillRect(x, y, s, s - lift);
  ctx.strokeStyle = 'rgba(23,61,34,.35)'; ctx.lineWidth = 1;
  ctx.strokeRect(x + .5, y + .5, s - 1, s - 1);
  const cx = x + s / 2, cy = y + (s - lift) / 2;
  if (terrain === 'thorn') drawThornBed(ctx, cx, cy, s);
  if (terrain === 'pond') drawPond(ctx, cx, cy, s);
  if (terrain === 'wall') drawStoneWall(ctx, x, y, s);
  if (terrain === 'hedge') drawHedge(ctx, cx, cy, s);
  if (terrain === 'high') drawHighTerrace(ctx, cx, cy, s);
  if (chip) {
    ctx.fillStyle = 'rgba(16,40,26,.75)';
    roundedRect(ctx, x + s - 30, y + 3, 27, 16, 5); ctx.fill();
    label(ctx, chip, x + s - 16, y + 11, 11, '#ffe9a8', 'center');
  }
}
export function drawThornBed(ctx, cx, cy, s) {
  ellipse(ctx, cx, cy + 6, s * .38, s * .26, '#59331f');
  for (let i = -2; i <= 2; i++) {
    const bx = cx + i * s * .15, h = s * (.34 - Math.abs(i) * .045);
    ctx.beginPath();
    ctx.moveTo(bx - 5, cy + 12); ctx.lineTo(bx, cy + 12 - h); ctx.lineTo(bx + 5, cy + 12);
    ctx.closePath(); ctx.fillStyle = i % 2 ? '#e8dcc0' : '#f6ecd2'; ctx.fill();
    ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 1; ctx.stroke();
  }
  circle(ctx, cx - 12, cy + 10, 3, '#c0392b'); circle(ctx, cx + 13, cy + 13, 3, '#c0392b');
}
export function drawPond(ctx, cx, cy, s) {
  roundedRect(ctx, cx - s * .4, cy - s * .34, s * .8, s * .68, 14);
  ctx.fillStyle = '#4a90c4'; ctx.fill();
  roundedRect(ctx, cx - s * .4, cy - s * .34, s * .8, s * .3, 14);
  ctx.fillStyle = '#62a8d8'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
  for (const [ox, oy, w] of [[-14, -4, 16], [8, 6, 20], [-8, 15, 14]]) {
    ctx.beginPath(); ctx.arc(cx + ox, cy + oy, w / 2, Math.PI * .15, Math.PI * .85); ctx.stroke();
  }
}
export function drawStoneWall(ctx, x, y, s) {
  ctx.fillStyle = '#b8bca8'; ctx.fillRect(x + 3, y + 8, s - 6, s - 18);
  ctx.strokeStyle = '#7c806e'; ctx.lineWidth = 2;
  for (let r = 0; r < 3; r++) {
    ctx.beginPath(); ctx.moveTo(x + 3, y + 8 + r * (s - 18) / 3);
    ctx.lineTo(x + s - 3, y + 8 + r * (s - 18) / 3); ctx.stroke();
    const off = r % 2 ? s * .25 : s * .55;
    ctx.beginPath(); ctx.moveTo(x + off, y + 8 + r * (s - 18) / 3);
    ctx.lineTo(x + off, y + 8 + (r + 1) * (s - 18) / 3); ctx.stroke();
  }
}
export function drawHedge(ctx, cx, cy, s) {
  for (const [ox, oy, r] of [[-14, 6, 17], [13, 6, 18], [0, -8, 19], [-16, -6, 13], [16, -6, 13]])
    circle(ctx, cx + ox, cy + oy, r, '#2f6b3e');
  for (const [ox, oy] of [[-10, -12], [8, -4], [-4, 8], [14, 10]]) circle(ctx, cx + ox, cy + oy, 3, '#d84a3a');
  label(ctx, '-20 HIT', cx, cy + s * .36, 10, '#dff0d8', 'center');
}
export function drawHighTerrace(ctx, cx, cy, s) {
  ctx.strokeStyle = 'rgba(90,64,32,.5)'; ctx.lineWidth = 2;
  roundedRect(ctx, cx - s * .36, cy - s * .3, s * .72, s * .6, 8); ctx.stroke();
  for (const ox of [-16, 0, 16]) {
    ctx.beginPath(); ctx.moveTo(cx + ox, cy + 12); ctx.lineTo(cx + ox - 5, cy - 8);
    ctx.lineTo(cx + ox + 5, cy - 8); ctx.closePath();
    ctx.fillStyle = '#3f7d33'; ctx.fill();
  }
  label(ctx, 'HIGH', cx, cy - s * .38, 10, '#5a4020', 'center');
}
export function drawSprout(ctx, cx, cy, s, hp, maxHp) {
  ellipse(ctx, cx, cy + 18, 16, 6, '#6e4a2a');
  ctx.strokeStyle = '#3f7d33'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy + 18); ctx.quadraticCurveTo(cx, cy, cx, cy - 12); ctx.stroke();
  ellipse(ctx, cx - 11, cy - 14, 12, 6, '#58a05a');
  ellipse(ctx, cx + 11, cy - 18, 12, 6, '#6ab86a');
  ctx.fillStyle = 'rgba(16,40,26,.8)'; roundedRect(ctx, cx - 24, cy - 36, 48, 16, 5); ctx.fill();
  label(ctx, 'SPROUT', cx, cy - 28, 10, '#fff6df', 'center');
  drawHpBar(ctx, cx - 20, cy + 24, 40, hp, maxHp, '#58c46a');
}
export function drawShrine(ctx, cx, cy, hp, maxHp) {
  ctx.fillStyle = '#8a7a5c'; roundedRect(ctx, cx - 20, cy - 6, 40, 30, 4); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx - 26, cy - 6); ctx.lineTo(cx, cy - 28); ctx.lineTo(cx + 26, cy - 6);
  ctx.closePath(); ctx.fillStyle = '#5c4a32'; ctx.fill();
  circle(ctx, cx, cy + 8, 9, '#f2c53c'); circle(ctx, cx, cy + 8, 5, '#fff0b8');
  ctx.fillStyle = 'rgba(16,40,26,.8)'; roundedRect(ctx, cx - 24, cy - 44, 48, 16, 5); ctx.fill();
  label(ctx, 'SHRINE', cx, cy - 36, 10, '#fff6df', 'center');
  drawHpBar(ctx, cx - 20, cy + 26, 40, hp, maxHp, '#f2c53c');
}
export function drawHpBar(ctx, x, y, w, hp, maxHp, color) {
  ctx.fillStyle = 'rgba(16,40,26,.85)'; roundedRect(ctx, x, y, w, 6, 3); ctx.fill();
  ctx.fillStyle = color; roundedRect(ctx, x + 1, y + 1, Math.max(0, (w - 2) * hp / maxHp), 4, 2); ctx.fill();
}

function drawLeafSprout(ctx, cx, cy, scale) {
  ctx.strokeStyle = '#3f7d33'; ctx.lineWidth = 3 * scale; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.quadraticCurveTo(cx + 2 * scale, cy - 8 * scale, cx, cy - 13 * scale); ctx.stroke();
  ellipse(ctx, cx - 8 * scale, cy - 13 * scale, 8 * scale, 4 * scale, '#58a05a');
  ellipse(ctx, cx + 8 * scale, cy - 16 * scale, 8 * scale, 4 * scale, '#6ab86a');
}
function drawFace(ctx, cx, cy, scale, fierce) {
  circle(ctx, cx - 7 * scale, cy - 2 * scale, 3.4 * scale, '#fff');
  circle(ctx, cx + 7 * scale, cy - 2 * scale, 3.4 * scale, '#fff');
  circle(ctx, cx - 7 * scale, cy - 2 * scale, 1.8 * scale, '#22301f');
  circle(ctx, cx + 7 * scale, cy - 2 * scale, 1.8 * scale, '#22301f');
  ctx.strokeStyle = '#22301f'; ctx.lineWidth = 2 * scale; ctx.lineCap = 'round';
  ctx.beginPath();
  if (fierce) { ctx.moveTo(cx - 6 * scale, cy + 8 * scale); ctx.lineTo(cx + 6 * scale, cy + 8 * scale); }
  else ctx.arc(cx, cy + 4 * scale, 5 * scale, Math.PI * .2, Math.PI * .8);
  ctx.stroke();
  if (fierce) {
    ctx.beginPath(); ctx.moveTo(cx - 11 * scale, cy - 9 * scale); ctx.lineTo(cx - 3 * scale, cy - 6 * scale);
    ctx.moveTo(cx + 11 * scale, cy - 9 * scale); ctx.lineTo(cx + 3 * scale, cy - 6 * scale); ctx.stroke();
  }
}
function drawWeapon(ctx, cx, cy, scale, role) {
  ctx.lineCap = 'round';
  if (role === 'SHOVE') { // lance
    ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 3.5 * scale;
    ctx.beginPath(); ctx.moveTo(cx + 14 * scale, cy + 16 * scale); ctx.lineTo(cx + 30 * scale, cy - 18 * scale); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 30 * scale, cy - 24 * scale); ctx.lineTo(cx + 36 * scale, cy - 12 * scale);
    ctx.lineTo(cx + 25 * scale, cy - 13 * scale); ctx.closePath(); ctx.fillStyle = '#d8dde2'; ctx.fill();
  } else if (role === 'SETUP') { // bow
    ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 3.5 * scale;
    ctx.beginPath(); ctx.arc(cx + 22 * scale, cy, 18 * scale, -Math.PI * .45, Math.PI * .45); ctx.stroke();
    ctx.strokeStyle = '#fff6df'; ctx.lineWidth = 1.5 * scale;
    ctx.beginPath(); ctx.moveTo(cx + 34 * scale, cy - 13 * scale); ctx.lineTo(cx + 34 * scale, cy + 13 * scale); ctx.stroke();
  } else if (role === 'WALL') { // mallet / shield
    ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 4 * scale;
    ctx.beginPath(); ctx.moveTo(cx + 16 * scale, cy + 14 * scale); ctx.lineTo(cx + 28 * scale, cy - 10 * scale); ctx.stroke();
    ctx.fillStyle = '#9aa4ae'; roundedRect(ctx, cx + 18 * scale, cy - 24 * scale, 22 * scale, 15 * scale, 3 * scale); ctx.fill();
  } else if (role === 'SUPPORT') { // sword / staff
    ctx.strokeStyle = '#d8dde2'; ctx.lineWidth = 4 * scale;
    ctx.beginPath(); ctx.moveTo(cx + 16 * scale, cy + 14 * scale); ctx.lineTo(cx + 32 * scale, cy - 16 * scale); ctx.stroke();
    ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 3 * scale;
    ctx.beginPath(); ctx.moveTo(cx + 12 * scale, cy + 8 * scale); ctx.lineTo(cx + 22 * scale, cy + 16 * scale); ctx.stroke();
  } else { // mobility / control: twin leaves blade
    ctx.strokeStyle = '#58a05a'; ctx.lineWidth = 4 * scale;
    ctx.beginPath(); ctx.moveTo(cx + 14 * scale, cy + 12 * scale); ctx.quadraticCurveTo(cx + 32 * scale, cy, cx + 28 * scale, cy - 18 * scale); ctx.stroke();
  }
}

// Large readable guardian: vegetable silhouette + role weapon + leaf sprout.
export function drawHeroBody(ctx, hero, cx, cy, scale = 1) {
  ellipse(ctx, cx, cy + 24 * scale, 20 * scale, 6 * scale, 'rgba(16,40,26,.3)');
  const shape = hero.shape;
  if (shape === 'carrot' || shape === 'radish' || shape === 'beet') {
    ctx.beginPath();
    ctx.moveTo(cx - 17 * scale, cy - 14 * scale);
    ctx.quadraticCurveTo(cx, cy - 22 * scale, cx + 17 * scale, cy - 14 * scale);
    ctx.quadraticCurveTo(cx + 10 * scale, cy + 10 * scale, cx, cy + 26 * scale);
    ctx.quadraticCurveTo(cx - 10 * scale, cy + 10 * scale, cx - 17 * scale, cy - 14 * scale);
    ctx.fillStyle = hero.color; ctx.fill();
    ctx.strokeStyle = hero.dark; ctx.lineWidth = 2 * scale; ctx.stroke();
    if (shape === 'radish') ellipse(ctx, cx, cy + 14 * scale, 8 * scale, 10 * scale, '#fff');
  } else if (shape === 'mushroom') {
    ctx.fillStyle = '#f0e6d2'; roundedRect(ctx, cx - 11 * scale, cy - 2 * scale, 22 * scale, 24 * scale, 8 * scale); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy - 2 * scale, 24 * scale, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = hero.color; ctx.fill();
    for (const [ox, oy] of [[-12, -14], [4, -20], [14, -10]]) circle(ctx, cx + ox * scale, cy + oy * scale, 4 * scale, '#fff6df');
  } else if (shape === 'sunflower') {
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2;
      ellipse(ctx, cx + Math.cos(a) * 20 * scale, cy + Math.sin(a) * 20 * scale, 8 * scale, 5 * scale, '#f2c53c');
    }
    circle(ctx, cx, cy, 17 * scale, '#8a6420');
  } else if (shape === 'corn' || shape === 'cob') {
    ellipse(ctx, cx, cy, 15 * scale, 24 * scale, hero.color);
    ctx.strokeStyle = hero.dark; ctx.lineWidth = 1.5 * scale;
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(cx + i * 8 * scale, cy - 20 * scale); ctx.lineTo(cx + i * 8 * scale, cy + 20 * scale); ctx.stroke(); }
    ellipse(ctx, cx - 16 * scale, cy + 14 * scale, 7 * scale, 14 * scale, '#58a05a');
    ellipse(ctx, cx + 16 * scale, cy + 14 * scale, 7 * scale, 14 * scale, '#58a05a');
  } else {
    ellipse(ctx, cx, cy, 20 * scale, 22 * scale, hero.color);
    ctx.strokeStyle = hero.dark; ctx.lineWidth = 2 * scale;
    if (shape === 'pumpkin' || shape === 'onion' || shape === 'garlic' || shape === 'acorn') {
      for (const f of [-.55, 0, .55]) {
        ctx.beginPath(); ctx.ellipse(cx + f * 18 * scale, cy, 9 * scale, 21 * scale, 0, 0, Math.PI * 2); ctx.stroke();
      }
    }
    if (shape === 'acorn') { ctx.beginPath(); ctx.arc(cx, cy - 12 * scale, 19 * scale, Math.PI, 0); ctx.closePath(); ctx.fillStyle = hero.dark; ctx.fill(); }
    if (shape === 'berry' || shape === 'plum') circle(ctx, cx - 7 * scale, cy - 9 * scale, 5 * scale, 'rgba(255,255,255,.45)');
  }
  drawLeafSprout(ctx, cx, cy - 20 * scale, scale);
  drawFace(ctx, cx, cy + 2 * scale, scale, hero.role === 'SHOVE' || hero.role === 'WALL');
  drawWeapon(ctx, cx, cy, scale, hero.role);
}

// Large readable pest: insect body, six legs, wings or shell, red eyes.
export function drawPestBody(ctx, pest, cx, cy, scale = 1) {
  const s = scale * (pest.boss ? 1.3 : 1);
  ellipse(ctx, cx, cy + 22 * s, 20 * s, 6 * s, 'rgba(16,40,26,.3)');
  ctx.strokeStyle = pest.dark; ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + side * 13 * s, cy + (i * 8 - 6) * s);
    ctx.lineTo(cx + side * 26 * s, cy + (i * 9 - 2) * s);
    ctx.stroke();
  }
  if (pest.wings) {
    ellipse(ctx, cx - 18 * s, cy - 14 * s, 16 * s, 7 * s, 'rgba(220,238,250,.75)');
    ellipse(ctx, cx + 18 * s, cy - 14 * s, 16 * s, 7 * s, 'rgba(220,238,250,.75)');
  }
  ellipse(ctx, cx, cy + 4 * s, 19 * s, 17 * s, pest.color);
  ctx.strokeStyle = pest.dark; ctx.lineWidth = 2 * s;
  ctx.beginPath(); ctx.ellipse(cx, cy + 4 * s, 19 * s, 17 * s, 0, 0, Math.PI * 2); ctx.stroke();
  if (pest.pattern === 'stripes') for (const f of [-.45, 0, .45]) {
    ctx.beginPath(); ctx.ellipse(cx + f * 30 * s, cy + 4 * s, 6 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = pest.dark; ctx.fill();
  }
  if (pest.pattern === 'segments') for (const oy of [-6, 2, 10]) {
    ctx.beginPath(); ctx.moveTo(cx - 16 * s, cy + oy * s); ctx.lineTo(cx + 16 * s, cy + oy * s); ctx.stroke();
  }
  if (pest.pattern === 'spots') for (const [ox, oy] of [[-9, -2], [8, 6], [2, -8]]) circle(ctx, cx + ox * s, cy + oy * s, 3.5 * s, pest.dark);
  if (pest.pattern === 'shell') {
    ctx.beginPath(); ctx.moveTo(cx, cy - 12 * s); ctx.lineTo(cx, cy + 18 * s); ctx.stroke();
    circle(ctx, cx - 8 * s, cy - 4 * s, 3 * s, 'rgba(255,255,255,.5)');
  }
  circle(ctx, cx, cy - 14 * s, 12 * s, pest.dark);
  circle(ctx, cx - 5 * s, cy - 15 * s, 3.6 * s, '#ff5040');
  circle(ctx, cx + 5 * s, cy - 15 * s, 3.6 * s, '#ff5040');
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2 * s;
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(cx + side * 4 * s, cy - 6 * s);
    ctx.lineTo(cx + side * 7 * s, cy - 1 * s); ctx.lineTo(cx + side * 10 * s, cy - 6 * s); ctx.stroke();
    ctx.strokeStyle = pest.dark;
    ctx.beginPath(); ctx.moveTo(cx + side * 6 * s, cy - 24 * s);
    ctx.quadraticCurveTo(cx + side * 14 * s, cy - 34 * s, cx + side * 18 * s, cy - 30 * s); ctx.stroke();
    ctx.strokeStyle = '#fff';
  }
  if (pest.boss) drawCrown(ctx, cx, cy - 34 * s, s);
}
export function drawCrown(ctx, cx, cy, s) {
  ctx.beginPath();
  ctx.moveTo(cx - 14 * s, cy + 6 * s); ctx.lineTo(cx - 14 * s, cy - 6 * s);
  ctx.lineTo(cx - 7 * s, cy); ctx.lineTo(cx, cy - 10 * s); ctx.lineTo(cx + 7 * s, cy);
  ctx.lineTo(cx + 14 * s, cy - 6 * s); ctx.lineTo(cx + 14 * s, cy + 6 * s); ctx.closePath();
  ctx.fillStyle = '#f2c53c'; ctx.fill(); ctx.strokeStyle = '#a8822f'; ctx.lineWidth = 1.5 * s; ctx.stroke();
  circle(ctx, cx, cy + 1 * s, 3 * s, '#c0392b');
}

// Portrait chip: the same body art clipped into a cream circle — used in
// turn order, the forecast, squad cards and the campaign map.
export function drawPortrait(ctx, unit, cx, cy, r) {
  circle(ctx, cx, cy, r, '#fff6df');
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r - 1, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = unit.side === 'pest' ? '#f6dfd2' : '#e2f0d2';
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  const scale = r / 30;
  if (unit.side === 'pest') drawPestBody(ctx, unit, cx, cy + 4 * scale, scale * .92);
  else drawHeroBody(ctx, unit, cx, cy + 4 * scale, scale * .92);
  ctx.restore();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = unit.side === 'pest' ? '#c0392b' : '#2f6b3e'; ctx.lineWidth = 2.5; ctx.stroke();
}
export function drawShoveArrow(ctx, x1, y1, x2, y2) {
  ctx.strokeStyle = '#f2c53c'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  const a = Math.atan2(y2 - y1, x2 - x1);
  ctx.beginPath();
  ctx.moveTo(x2 + Math.cos(a) * 14, y2 + Math.sin(a) * 14);
  ctx.lineTo(x2 + Math.cos(a + 2.6) * 16, y2 + Math.sin(a + 2.6) * 16);
  ctx.lineTo(x2 + Math.cos(a - 2.6) * 16, y2 + Math.sin(a - 2.6) * 16);
  ctx.closePath(); ctx.fillStyle = '#f2c53c'; ctx.fill();
}
