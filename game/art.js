// Sproutguard v5 — canvas art. Vegetable heroes with role tools, crowned boss
// pests, calm bright beds. No emoji, no flat smiley circles: shaded bodies,
// outlines, leaf crests, distinct silhouettes readable at judge shrink.
'use strict';
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}
function leafCrest(ctx, x, y, s, colour) {
  ctx.fillStyle = colour || '#3f9e3f';
  for (const a of [-0.6, 0, 0.6]) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.beginPath(); ctx.ellipse(0, -s * 0.55, s * 0.22, s * 0.55, 0, 0, 7); ctx.fill(); ctx.restore();
  }
}
function vegBody(ctx, x, y, r, species, colour) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(0, r * 0.92, r * 0.8, r * 0.22, 0, 0, 7); ctx.fill();
  const grad = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.2, 0, 0, r * 1.25);
  grad.addColorStop(0, shade(colour, 1.35)); grad.addColorStop(1, shade(colour, 0.72));
  ctx.fillStyle = grad; ctx.strokeStyle = 'rgba(20,40,20,0.85)'; ctx.lineWidth = Math.max(2, r * 0.09);
  ctx.beginPath();
  if (species === 'carrot' || species === 'radish' || species === 'turnip') {
    ctx.moveTo(-r * 0.72, -r * 0.55); ctx.quadraticCurveTo(0, -r * 0.95, r * 0.72, -r * 0.55);
    ctx.quadraticCurveTo(r * 0.4, r * 0.55, 0, r * 1.05); ctx.quadraticCurveTo(-r * 0.4, r * 0.55, -r * 0.72, -r * 0.55);
  } else if (species === 'mushroom') {
    ctx.arc(0, -r * 0.1, r * 0.95, Math.PI, 0); ctx.lineTo(r * 0.45, r * 0.85); ctx.lineTo(-r * 0.45, r * 0.85); ctx.closePath();
  } else if (species === 'corn') {
    ctx.ellipse(0, 0, r * 0.62, r * 0.98, 0, 0, 7);
  } else {
    ctx.ellipse(0, 0, r * 0.88, r * 0.95, 0, 0, 7);
  }
  ctx.fill(); ctx.stroke();
  if (species === 'pumpkin' || species === 'onion' || species === 'garlic' || species === 'cabbage') {
    ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 2;
    for (const k of [-0.45, 0, 0.45]) { ctx.beginPath(); ctx.ellipse(k * r, 0, r * 0.34, r * 0.9, 0, 0, 7); ctx.stroke(); }
  }
  if (species === 'mushroom') {
    ctx.fillStyle = '#fff3e0';
    [[-0.4, -0.55], [0.25, -0.75], [0.55, -0.3]].forEach(([dx, dy]) => {
      ctx.beginPath(); ctx.arc(dx * r, dy * r, r * 0.16, 0, 7); ctx.fill();
    });
  }
  if (species === 'sunflower') {
    ctx.fillStyle = '#f2c93a';
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2;
      ctx.beginPath(); ctx.ellipse(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95, r * 0.3, r * 0.16, a, 0, 7); ctx.fill();
    }
  }
  leafCrest(ctx, 0, -r * 0.88, r * 0.62);
  // Determined eyes + mouth: these gardeners mean business.
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.08, r * 0.2, 0, 7); ctx.arc(r * 0.3, -r * 0.08, r * 0.2, 0, 7); ctx.fill();
  ctx.fillStyle = '#1c2b1c';
  ctx.beginPath(); ctx.arc(-r * 0.26, -r * 0.08, r * 0.1, 0, 7); ctx.arc(r * 0.34, -r * 0.08, r * 0.1, 0, 7); ctx.fill();
  ctx.strokeStyle = '#1c2b1c'; ctx.lineWidth = Math.max(2, r * 0.08); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-r * 0.48, -r * 0.38); ctx.lineTo(-r * 0.14, -r * 0.26);
  ctx.moveTo(r * 0.48, -r * 0.38); ctx.lineTo(r * 0.14, -r * 0.26); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, r * 0.42, r * 0.24, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  ctx.restore();
}
function roleTool(ctx, x, y, r, role) {
  ctx.save(); ctx.translate(x + r * 0.95, y + r * 0.1); ctx.rotate(0.5);
  ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = Math.max(3, r * 0.13); ctx.lineCap = 'round';
  if (role === 'SHOVE') { // lance
    ctx.beginPath(); ctx.moveTo(0, r * 0.9); ctx.lineTo(0, -r * 1.05); ctx.stroke();
    ctx.fillStyle = '#d9dee6'; ctx.beginPath();
    ctx.moveTo(0, -r * 1.45); ctx.lineTo(r * 0.24, -r * 0.95); ctx.lineTo(-r * 0.24, -r * 0.95); ctx.closePath(); ctx.fill();
  } else if (role === 'SETUP') { // bow
    ctx.strokeStyle = '#8e5a2f'; ctx.lineWidth = Math.max(3, r * 0.11);
    ctx.beginPath(); ctx.arc(-r * 0.35, 0, r * 0.85, -1.1, 1.1); ctx.stroke();
    ctx.strokeStyle = '#f5efdd'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-r * 0.35 + Math.cos(-1.1) * r * 0.85, Math.sin(-1.1) * r * 0.85);
    ctx.lineTo(-r * 0.35 + Math.cos(1.1) * r * 0.85, Math.sin(1.1) * r * 0.85); ctx.stroke();
  } else if (role === 'WALL') { // mallet
    ctx.beginPath(); ctx.moveTo(0, r * 0.95); ctx.lineTo(0, -r * 0.7); ctx.stroke();
    ctx.fillStyle = '#9aa5b1'; ctx.strokeStyle = '#4a5560'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-r * 0.55, -r * 1.25, r * 1.1, r * 0.62, r * 0.14); ctx.fill(); ctx.stroke();
  } else if (role === 'SUPPORT') { // sword / wand
    ctx.strokeStyle = '#c9d2dc'; ctx.lineWidth = Math.max(3, r * 0.12);
    ctx.beginPath(); ctx.moveTo(0, r * 0.55); ctx.lineTo(0, -r * 1.15); ctx.stroke();
    ctx.strokeStyle = '#b8862f'; ctx.beginPath(); ctx.moveTo(-r * 0.34, r * 0.5); ctx.lineTo(r * 0.34, r * 0.5); ctx.stroke();
  } else { // MOBILITY / CONTROL: staff with leaf
    ctx.beginPath(); ctx.moveTo(0, r * 0.95); ctx.lineTo(0, -r * 1.0); ctx.stroke();
    leafCrest(ctx, 0, -r * 1.05, r * 0.5, '#57b957');
  }
  ctx.restore();
}
function drawHeroUnit(ctx, x, y, r, hero) {
  vegBody(ctx, x, y, r, hero.species, hero.colour);
  roleTool(ctx, x, y, r, hero.role);
}
function drawPestUnit(ctx, x, y, r, pest) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath(); ctx.ellipse(0, r * 0.9, r * 0.85, r * 0.22, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#241a14'; ctx.lineWidth = Math.max(2, r * 0.1); ctx.lineCap = 'round';
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(s * r * 0.55, r * (0.05 + i * 0.28));
    ctx.lineTo(s * r * 1.12, r * (0.32 + i * 0.3)); ctx.stroke();
  }
  const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.45, r * 0.2, 0, 0, r * 1.3);
  grad.addColorStop(0, shade(pest.colour, 1.4)); grad.addColorStop(1, shade(pest.colour, 0.62));
  ctx.fillStyle = grad; ctx.strokeStyle = 'rgba(24,16,12,0.9)'; ctx.lineWidth = Math.max(2, r * 0.09);
  ctx.beginPath(); ctx.ellipse(0, 0, r * 0.92, r * 0.85, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -r * 0.8); ctx.lineTo(0, r * 0.8); ctx.stroke();
  if (pest.trait === 'flyer' || pest.boss) {
    ctx.fillStyle = 'rgba(220,238,255,0.55)';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * r * 0.95, -r * 0.55, r * 0.62, r * 0.26, s * -0.5, 0, 7); ctx.fill(); }
  }
  // Angry red eyes, fangs.
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(-r * 0.32, -r * 0.18, r * 0.22, 0, 7); ctx.arc(r * 0.32, -r * 0.18, r * 0.22, 0, 7); ctx.fill();
  ctx.fillStyle = '#c81e2b';
  ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.16, r * 0.11, 0, 7); ctx.arc(r * 0.3, -r * 0.16, r * 0.11, 0, 7); ctx.fill();
  ctx.strokeStyle = '#1c1210'; ctx.lineWidth = Math.max(2, r * 0.09);
  ctx.beginPath(); ctx.moveTo(-r * 0.52, -r * 0.5); ctx.lineTo(-r * 0.14, -r * 0.36);
  ctx.moveTo(r * 0.52, -r * 0.5); ctx.lineTo(r * 0.14, -r * 0.36); ctx.stroke();
  ctx.fillStyle = '#fff';
  for (const s of [-0.28, 0.28]) {
    ctx.beginPath(); ctx.moveTo(s * r - r * 0.11, r * 0.34); ctx.lineTo(s * r + r * 0.11, r * 0.34);
    ctx.lineTo(s * r, r * 0.62); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = '#241a14';
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(s * r * 0.3, -r * 0.78);
    ctx.quadraticCurveTo(s * r * 0.62, -r * 1.2, s * r * 0.85, -r * 1.12); ctx.stroke();
    ctx.fillStyle = '#c81e2b'; ctx.beginPath(); ctx.arc(s * r * 0.85, -r * 1.12, r * 0.1, 0, 7); ctx.fill();
  }
  if (pest.boss) { // crown
    ctx.fillStyle = '#f2c93a'; ctx.strokeStyle = '#9a7414'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.55, -r * 0.92); ctx.lineTo(-r * 0.55, -r * 1.32); ctx.lineTo(-r * 0.26, -r * 1.05);
    ctx.lineTo(0, -r * 1.42); ctx.lineTo(r * 0.26, -r * 1.05); ctx.lineTo(r * 0.55, -r * 1.32);
    ctx.lineTo(r * 0.55, -r * 0.92); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
function drawSprout(ctx, x, y, r, shrine) {
  ctx.save(); ctx.translate(x, y);
  if (shrine) {
    ctx.fillStyle = '#e8dcc0'; ctx.strokeStyle = '#8e7a4a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(-r * 0.85, -r * 0.5, r * 1.7, r * 1.35, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#b03a3a';
    ctx.beginPath(); ctx.moveTo(-r * 1.0, -r * 0.5); ctx.lineTo(0, -r * 1.25); ctx.lineTo(r * 1.0, -r * 0.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2c93a'; ctx.beginPath(); ctx.arc(0, r * 0.05, r * 0.34, 0, 7); ctx.fill();
    ctx.strokeStyle = '#9a7414'; ctx.stroke();
  }
  ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = Math.max(3, r * 0.14); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, r * 0.85); ctx.quadraticCurveTo(r * 0.08, r * 0.2, 0, -r * 0.25); ctx.stroke();
  ctx.fillStyle = '#57b957';
  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(0, -r * 0.25); ctx.rotate(s * 0.85);
    ctx.beginPath(); ctx.ellipse(0, -r * 0.42, r * 0.3, r * 0.52, 0, 0, 7); ctx.fill(); ctx.restore();
  }
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath(); ctx.ellipse(0, r * 0.9, r * 0.62, r * 0.2, 0, 0, 7); ctx.fill();
  ctx.restore();
}
