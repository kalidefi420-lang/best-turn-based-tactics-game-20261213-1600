// art.js — hand-drawn canvas actor art per archetype. No emoji, no images.
// Huge readable silhouettes: a tomato knight is not a carrot lancer, ever.
function circle(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function ellipse(c, x, y, rx, ry, fill, rot = 0) {
  c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); c.fill();
}
function eyes(c, x, y, r, angry) {
  circle(c, x - r * 0.32, y - r * 0.1, r * 0.16, '#fff'); circle(c, x + r * 0.32, y - r * 0.1, r * 0.16, '#fff');
  circle(c, x - r * 0.3, y - r * 0.08, r * 0.08, '#1c2430'); circle(c, x + r * 0.34, y - r * 0.08, r * 0.08, '#1c2430');
  c.strokeStyle = '#1c2430'; c.lineWidth = Math.max(2, r * 0.07); c.lineCap = 'round';
  c.beginPath();
  if (angry) { c.moveTo(x - r * 0.5, y - r * 0.42); c.lineTo(x - r * 0.14, y - r * 0.26);
               c.moveTo(x + r * 0.5, y - r * 0.42); c.lineTo(x + r * 0.14, y - r * 0.26); }
  else { c.arc(x, y + r * 0.18, r * 0.3, 0.15 * Math.PI, 0.85 * Math.PI); }
  c.stroke();
}
function leaves(c, x, y, r, color = '#2e9e4f') {
  for (const a of [-0.7, 0, 0.7]) ellipse(c, x + Math.sin(a) * r * 0.45, y - r * 0.92, r * 0.22, r * 0.42, color, a);
}
export function drawHero(c, hero, x, y, r) {
  c.save(); c.translate(x, y);
  ellipse(c, 0, r * 0.92, r * 0.75, r * 0.18, 'rgba(20,60,20,0.25)');
  const col = hero.color, dark = hero.dark;
  if (hero.id === 'carrot' || hero.id === 'radish') {
    c.fillStyle = col; c.beginPath();
    c.moveTo(-r * 0.62, -r * 0.55); c.lineTo(r * 0.62, -r * 0.55); c.lineTo(0, r * 1.0); c.closePath(); c.fill();
    c.strokeStyle = dark; c.lineWidth = r * 0.09;
    for (const yy of [-0.15, 0.25]) { c.beginPath(); c.moveTo(-r * 0.4, r * yy); c.lineTo(r * 0.35, r * yy); c.stroke(); }
    leaves(c, 0, -r * 0.35, r); eyes(c, 0, -r * 0.25, r * 0.8, false);
    if (hero.id === 'carrot') { // lance
      c.strokeStyle = '#8a5a2a'; c.lineWidth = r * 0.12;
      c.beginPath(); c.moveTo(r * 0.5, r * 0.6); c.lineTo(r * 1.25, -r * 0.75); c.stroke();
      c.fillStyle = '#dfe6ee'; c.beginPath();
      c.moveTo(r * 1.25, -r * 0.75); c.lineTo(r * 0.95, -r * 0.7); c.lineTo(r * 1.15, -r * 0.38); c.closePath(); c.fill();
    }
  } else if (hero.id === 'broccoli' || hero.id === 'cabbage') {
    c.fillStyle = '#cfe8b8'; c.fillRect(-r * 0.28, r * 0.1, r * 0.56, r * 0.8);
    for (const [dx, dy, rr] of [[-0.55,-0.35,0.55],[0.55,-0.35,0.55],[0,-0.75,0.68],[-0.3,-0.05,0.5],[0.3,-0.05,0.5]])
      circle(c, dx * r, dy * r, rr * r, col);
    circle(c, -r * 0.2, -r * 0.55, r * 0.2, 'rgba(255,255,255,0.25)');
    eyes(c, 0, -r * 0.25, r * 0.85, hero.id === 'broccoli');
  } else if (hero.id === 'corn') {
    ellipse(c, 0, 0, r * 0.62, r * 0.95, col);
    c.fillStyle = dark;
    for (let i = -2; i <= 2; i++) for (let j = -3; j <= 3; j++)
      if ((i + j) % 2 === 0) circle(c, i * r * 0.22, j * r * 0.24, r * 0.07, 'rgba(184,134,11,0.55)');
    ellipse(c, -r * 0.72, r * 0.45, r * 0.3, r * 0.75, '#2e9e4f', 0.5);
    ellipse(c, r * 0.72, r * 0.45, r * 0.3, r * 0.75, '#2e9e4f', -0.5);
    eyes(c, 0, -r * 0.2, r * 0.8, false);
    circle(c, r * 0.95, -r * 0.8, r * 0.3, '#fff3b0'); circle(c, r * 0.95, -r * 0.8, r * 0.18, '#ffd60a');
  } else if (hero.id === 'pea') {
    ellipse(c, 0, 0, r * 0.55, r * 0.95, '#2e9e4f', 0.25);
    for (const yy of [-0.55, -0.1, 0.35]) circle(c, Math.sin(yy) * r * 0.2, yy * r, r * 0.34, col);
    leaves(c, 0, -r * 0.6, r * 0.8); eyes(c, 0, -r * 0.35, r * 0.7, false);
    c.strokeStyle = '#8a5a2a'; c.lineWidth = r * 0.1;
    c.beginPath(); c.arc(r * 0.85, 0, r * 0.75, -1.2, 1.2); c.stroke();
  } else if (hero.id === 'melon') {
    ellipse(c, 0, r * 0.15, r * 0.95, r * 0.78, col);
    c.strokeStyle = dark; c.lineWidth = r * 0.12;
    for (const dx of [-0.55, -0.2, 0.2, 0.55]) {
      c.beginPath(); c.ellipse(dx * r * 0.6, r * 0.15, r * 0.35, r * 0.74, 0, -1.2, 1.2); c.stroke();
    }
    leaves(c, 0, -r * 0.45, r * 0.8); eyes(c, 0, 0, r * 0.9, false);
  } else if (hero.id === 'onion') {
    ellipse(c, 0, r * 0.1, r * 0.8, r * 0.85, col);
    c.strokeStyle = dark; c.lineWidth = r * 0.07;
    for (const dx of [-0.45, 0, 0.45]) { c.beginPath(); c.ellipse(dx * r * 0.5, r * 0.1, r * 0.4, r * 0.8, 0, 0, 7); c.stroke(); }
    for (const a of [-0.4, 0, 0.4]) ellipse(c, Math.sin(a) * r * 0.4, -r * 0.95, r * 0.14, r * 0.5, '#7ed321', a);
    eyes(c, 0, 0, r * 0.85, false);
  } else { // round heroes: tomato, pumpkin, beet, pepper
    circle(c, 0, 0, r * 0.88, col);
    c.strokeStyle = dark; c.lineWidth = r * 0.08;
    for (const dx of [-0.5, 0.5]) { c.beginPath(); c.ellipse(dx * r * 0.55, 0, r * 0.45, r * 0.85, 0, -1.25, 1.25); c.stroke(); }
    circle(c, -r * 0.35, -r * 0.4, r * 0.22, 'rgba(255,255,255,0.35)');
    leaves(c, 0, -r * 0.55, r);
    eyes(c, 0, -r * 0.05, r * 0.95, hero.id === 'pepper');
    if (hero.id === 'tomato') { // shield with sprout crest
      c.fillStyle = '#f4f6f8'; c.strokeStyle = '#8a94a6'; c.lineWidth = r * 0.08;
      c.beginPath(); c.moveTo(r * 0.55, -r * 0.25); c.lineTo(r * 1.25, -r * 0.25);
      c.lineTo(r * 1.25, r * 0.45); c.quadraticCurveTo(r * 0.9, r * 1.0, r * 0.55, r * 0.45);
      c.closePath(); c.fill(); c.stroke();
      ellipse(c, r * 0.9, r * 0.18, r * 0.14, r * 0.3, '#2e9e4f', 0.4);
      ellipse(c, r * 0.9, r * 0.18, r * 0.14, r * 0.3, '#2e9e4f', -0.4);
    }
    if (hero.id === 'beet') { circle(c, r * 0.95, -r * 0.7, r * 0.16, '#7dd3fc');
      circle(c, r * 0.75, -r * 0.35, r * 0.12, '#7dd3fc'); }
  }
  c.restore();
}
export function drawPest(c, pest, x, y, r) {
  c.save(); c.translate(x, y);
  const s = pest.boss ? 1.35 : 1; c.scale(s, s);
  ellipse(c, 0, r * 0.92, r * 0.8, r * 0.18, 'rgba(20,40,20,0.3)');
  const col = pest.color, dark = pest.dark;
  if (pest.id === 'slug' || pest.id === 'slugking' || pest.id === 'snail') {
    ellipse(c, 0, r * 0.45, r * 1.0, r * 0.5, col);
    ellipse(c, -r * 0.55, r * 0.1, r * 0.5, r * 0.55, col);
    if (pest.id === 'snail') { circle(c, r * 0.35, -r * 0.15, r * 0.62, dark);
      c.strokeStyle = col; c.lineWidth = r * 0.12;
      c.beginPath(); c.arc(r * 0.35, -r * 0.15, r * 0.38, 0, 7); c.stroke();
      c.beginPath(); c.arc(r * 0.35, -r * 0.15, r * 0.18, 0, 7); c.stroke(); }
    c.strokeStyle = dark; c.lineWidth = r * 0.09;
    for (const dx of [-0.75, -0.4]) { c.beginPath(); c.moveTo(dx * r, -r * 0.3);
      c.quadraticCurveTo(dx * r - r * 0.1, -r * 0.95, dx * r - r * 0.25, -r * 1.0); c.stroke();
      circle(c, dx * r - r * 0.25, -r * 1.02, r * 0.13, '#1c2430'); }
    if (pest.boss) { c.fillStyle = '#ffd60a'; c.beginPath();
      c.moveTo(-r * 0.85, -r * 0.55); c.lineTo(-r * 0.7, -r * 1.05); c.lineTo(-r * 0.45, -r * 0.65);
      c.lineTo(-r * 0.2, -r * 1.1); c.lineTo(-r * 0.05, -r * 0.55); c.closePath(); c.fill(); }
    eyes(c, -r * 0.55, r * 0.05, r * 0.75, true);
  } else if (pest.id === 'wasp' || pest.id === 'waspmother' || pest.id === 'locust' || pest.id === 'locustgod') {
    ellipse(c, -r * 0.25, -r * 0.75, r * 0.62, r * 0.26, 'rgba(220,240,255,0.85)', -0.6);
    ellipse(c, r * 0.35, -r * 0.8, r * 0.55, r * 0.22, 'rgba(220,240,255,0.7)', 0.5);
    ellipse(c, 0, r * 0.1, r * 0.62, r * 0.85, col, 0.3);
    c.strokeStyle = '#1c2430'; c.lineWidth = r * 0.18;
    for (const yy of [-0.15, 0.25, 0.62]) { c.beginPath();
      c.moveTo(-r * 0.55, yy * r); c.quadraticCurveTo(0, yy * r + r * 0.2, r * 0.55, yy * r); c.stroke(); }
    c.fillStyle = '#1c2430'; c.beginPath();
    c.moveTo(-r * 0.15, r * 0.85); c.lineTo(r * 0.15, r * 0.85); c.lineTo(0, r * 1.3); c.closePath(); c.fill();
    eyes(c, 0, -r * 0.45, r * 0.8, true);
  } else if (pest.id === 'caterpillar' || pest.id === 'grub') {
    for (let i = 0; i < 4; i++) circle(c, (-0.75 + i * 0.5) * r, r * 0.45 - Math.sin(i * 1.4) * r * 0.12, r * 0.42, i % 2 ? dark : col);
    circle(c, -r * 0.85, r * 0.1, r * 0.45, col); eyes(c, -r * 0.85, r * 0.05, r * 0.7, true);
    c.strokeStyle = dark; c.lineWidth = r * 0.08;
    c.beginPath(); c.moveTo(-r * 1.0, -r * 0.3); c.lineTo(-r * 1.25, -r * 0.7); c.stroke();
  } else if (pest.id === 'spider') {
    c.strokeStyle = dark; c.lineWidth = r * 0.13; c.lineCap = 'round';
    for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {
      c.beginPath(); c.moveTo(side * r * 0.4, r * 0.1);
      c.quadraticCurveTo(side * r * 1.15, -r * 0.5 + i * r * 0.35, side * r * 1.3, r * 0.55 + i * r * 0.12); c.stroke();
    }
    circle(c, 0, r * 0.15, r * 0.72, col); circle(c, 0, -r * 0.5, r * 0.45, dark);
    circle(c, -r * 0.18, -r * 0.55, r * 0.11, '#ff4757'); circle(c, r * 0.18, -r * 0.55, r * 0.11, '#ff4757');
    circle(c, -r * 0.4, -r * 0.35, r * 0.08, '#ff4757'); circle(c, r * 0.4, -r * 0.35, r * 0.08, '#ff4757');
  } else if (pest.id === 'mole' || pest.id === 'moletyrant') {
    ellipse(c, 0, r * 0.25, r * 0.85, r * 0.72, col);
    ellipse(c, 0, r * 0.55, r * 0.5, r * 0.4, '#cbb59a');
    circle(c, 0, r * 0.28, r * 0.2, '#ff9fb2');
    for (const side of [-1, 1]) { ellipse(c, side * r * 0.95, r * 0.55, r * 0.35, r * 0.22, '#e8d8c0', side * 0.6);
      c.strokeStyle = '#fff'; c.lineWidth = r * 0.07;
      for (let i = 0; i < 3; i++) { c.beginPath();
        c.moveTo(side * r * 1.15, r * (0.4 + i * 0.14)); c.lineTo(side * r * 1.45, r * (0.32 + i * 0.16)); c.stroke(); } }
    eyes(c, 0, -r * 0.15, r * 0.8, true);
  } else { // aphid, beetle: round shell pests
    ellipse(c, 0, r * 0.15, r * 0.85, r * 0.78, col);
    c.strokeStyle = dark; c.lineWidth = r * 0.1;
    c.beginPath(); c.moveTo(0, -r * 0.6); c.lineTo(0, r * 0.9); c.stroke();
    for (const yy of [-0.2, 0.25]) { c.beginPath(); c.moveTo(-r * 0.8, yy * r);
      c.quadraticCurveTo(0, yy * r + r * 0.25, r * 0.8, yy * r); c.stroke(); }
    circle(c, -r * 0.35, -r * 0.3, r * 0.18, 'rgba(255,255,255,0.35)');
    c.strokeStyle = dark; c.lineWidth = r * 0.09;
    for (const side of [-1, 1]) { c.beginPath(); c.moveTo(side * r * 0.3, -r * 0.65);
      c.quadraticCurveTo(side * r * 0.8, -r * 1.1, side * r * 1.05, -r * 0.95); c.stroke(); }
    eyes(c, 0, -r * 0.25, r * 0.85, true);
  }
  c.restore();
}
export function drawSprout(c, x, y, r, hp, maxHp) {
  c.save(); c.translate(x, y);
  ellipse(c, 0, r * 0.85, r * 0.8, r * 0.22, '#6a4a2a');
  ellipse(c, 0, r * 0.78, r * 0.62, r * 0.16, '#8a6238');
  c.strokeStyle = '#2e9e4f'; c.lineWidth = r * 0.14; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, r * 0.8); c.quadraticCurveTo(r * 0.08, r * 0.1, 0, -r * 0.35); c.stroke();
  ellipse(c, -r * 0.42, -r * 0.5, r * 0.42, r * 0.2, '#43c465', -0.6);
  ellipse(c, r * 0.42, -r * 0.62, r * 0.46, r * 0.22, '#2e9e4f', 0.6);
  circle(c, 0, -r * 0.3, r * 0.2, '#b8f0c0');
  c.restore();
}
export function drawTerrainTile(c, kind, x, y, w, h, alt, biome) {
  c.fillStyle = alt ? biome.grass2 : biome.grass;
  c.fillRect(x, y, w, h);
  c.fillStyle = 'rgba(255,255,255,0.10)'; c.fillRect(x, y, w, 5);
  c.fillStyle = 'rgba(0,60,0,0.13)'; c.fillRect(x, y + h - 6, w, 6);
  if (kind === 'thorns') {
    c.fillStyle = 'rgba(90,30,110,0.35)'; c.fillRect(x + 4, y + 4, w - 8, h - 8);
    c.fillStyle = '#7b2d8e';
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) {
      const bx = x + 12 + i * (w - 24) / 4, by = y + h - 10 - j * (h - 22) / 2;
      c.beginPath(); c.moveTo(bx - 8, by); c.lineTo(bx, by - 26); c.lineTo(bx + 8, by); c.closePath(); c.fill();
    }
    c.fillStyle = '#c77dff';
    for (let i = 0; i < 5; i++) { const bx = x + 12 + i * (w - 24) / 4;
      c.beginPath(); c.moveTo(bx - 3, y + h - 32); c.lineTo(bx, y + h - 46); c.lineTo(bx + 3, y + h - 32); c.closePath(); c.fill(); }
  } else if (kind === 'pond') {
    c.fillStyle = '#2aa8e0'; c.fillRect(x + 3, y + 3, w - 6, h - 6);
    c.fillStyle = '#5cc8f2';
    for (const [dx, dy, rw] of [[0.25,0.3,0.3],[0.6,0.55,0.36],[0.35,0.78,0.26]])
      ellipse(c, x + dx * w, y + dy * h, rw * w * 0.5, 6, '#5cc8f2');
    ellipse(c, x + w * 0.72, y + h * 0.28, 15, 8, '#2e9e4f');
    circle(c, x + w * 0.72, y + h * 0.2, 7, '#ff9fb2');
  } else if (kind === 'stone') {
    c.fillStyle = '#9aa5b1';
    c.beginPath(); c.moveTo(x + 14, y + h - 12); c.lineTo(x + 22, y + 26); c.lineTo(x + w * 0.5, y + 12);
    c.lineTo(x + w - 20, y + 30); c.lineTo(x + w - 12, y + h - 12); c.closePath(); c.fill();
    c.fillStyle = '#c3ccd6';
    c.beginPath(); c.moveTo(x + 22, y + 26); c.lineTo(x + w * 0.5, y + 12); c.lineTo(x + w * 0.55, y + h - 14);
    c.lineTo(x + 30, y + h - 14); c.closePath(); c.fill();
  } else if (kind === 'sun') {
    circle(c, x + w / 2, y + h / 2, Math.min(w, h) * 0.34, 'rgba(255,214,10,0.5)');
    circle(c, x + w / 2, y + h / 2, Math.min(w, h) * 0.2, 'rgba(255,240,160,0.85)');
  } else if (kind === 'sprout') {
    c.fillStyle = 'rgba(255,246,200,0.45)'; c.fillRect(x + 4, y + 4, w - 8, h - 8);
  }
}
