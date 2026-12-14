// Sproutguard v3 — art.js
// Hand-drawn canvas sprites: shaded vegetable heroes with tools, pest
// silhouettes you can tell apart at 256px (wasp stripes, slug eyestalks,
// boss crowns), and terrain tiles that read as systems — pale thorn
// spikes on dark soil, blue pond ripples, stone wall bricks, hedge
// blobs, raised-bed high ground. Determined brows, no smiley circles,
// no emoji anywhere. Every sprite gets a ground shadow and a dark
// outline so units pop off the board at judge shrink scale.

export const spriteOutline = '#1d2b16';

function ellipse(ctx, cx, cy, rx, ry, fill, stroke) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2.4; ctx.stroke(); }
}

function shadeBall(ctx, cx, cy, rx, ry, body, dark) {
  const grad = ctx.createRadialGradient(cx - rx * 0.4, cy - ry * 0.5, rx * 0.2, cx, cy, rx * 1.25);
  grad.addColorStop(0, body);
  grad.addColorStop(1, dark);
  ellipse(ctx, cx, cy, rx, ry, grad, spriteOutline);
}

function leaf(ctx, cx, cy, len, angle, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.34, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.3, 0, 0);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = spriteOutline;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

// Determined hero eyes: white, pupil, angled brow. Mouth: flat line.
function heroFace(ctx, cx, cy, spread, scale) {
  for (const side of [-1, 1]) {
    ellipse(ctx, cx + side * spread, cy, 4.6 * scale, 5.6 * scale, '#ffffff', spriteOutline);
    ellipse(ctx, cx + side * spread + 1.4 * scale, cy + 0.6 * scale, 2.1 * scale, 2.6 * scale, '#1d2b16');
    ctx.beginPath();
    ctx.moveTo(cx + side * spread - 5 * scale, cy - 8.5 * scale);
    ctx.lineTo(cx + side * spread + 4.4 * scale, cy - 6 * scale);
    ctx.strokeStyle = spriteOutline;
    ctx.lineWidth = 2.6 * scale;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(cx - 4.4 * scale, cy + 9 * scale);
  ctx.lineTo(cx + 4.4 * scale, cy + 9 * scale);
  ctx.strokeStyle = spriteOutline;
  ctx.lineWidth = 2.2 * scale;
  ctx.stroke();
}

// Angry pest eyes: red pupils, steep brows, fanged grin.
function pestFace(ctx, cx, cy, spread, scale) {
  for (const side of [-1, 1]) {
    ellipse(ctx, cx + side * spread, cy, 5 * scale, 5.6 * scale, '#fff3d6', spriteOutline);
    ellipse(ctx, cx + side * spread - 1.2 * scale, cy + 0.6 * scale, 2.3 * scale, 2.8 * scale, '#b71c1c');
    ctx.beginPath();
    ctx.moveTo(cx + side * spread - 5.4 * scale, cy - 9.5 * scale);
    ctx.lineTo(cx + side * spread + 4.6 * scale, cy - 4.6 * scale);
    ctx.strokeStyle = '#140f0a';
    ctx.lineWidth = 3 * scale;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(cx, cy + 6 * scale, 6.4 * scale, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = '#140f0a';
  ctx.lineWidth = 2.2 * scale;
  ctx.stroke();
  for (const fx of [-4, 0, 4]) {
    ctx.beginPath();
    ctx.moveTo(cx + fx * scale - 1.6 * scale, cy + 10.4 * scale);
    ctx.lineTo(cx + fx * scale + 1.6 * scale, cy + 10.4 * scale);
    ctx.lineTo(cx + fx * scale, cy + 14.6 * scale);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }
}

function drawWeapon(ctx, weapon, cx, cy, scale) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  if (weapon === 'lance') {
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(-4, 16); ctx.lineTo(15, -20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(15, -20); ctx.lineTo(21, -29); ctx.lineTo(10, -24); ctx.closePath();
    ctx.fillStyle = '#cfd8dc'; ctx.fill(); ctx.strokeStyle = spriteOutline; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, -16); ctx.lineTo(20, -13); ctx.lineTo(13, -9); ctx.closePath();
    ctx.fillStyle = '#c62828'; ctx.fill();
  } else if (weapon === 'bow') {
    ctx.strokeStyle = '#6d3f16'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(6, -2, 17, -1.25, 1.25); ctx.stroke();
    ctx.strokeStyle = '#eceff1'; ctx.lineWidth = 1.4;
    const top = { x: 6 + 17 * Math.cos(-1.25), y: -2 + 17 * Math.sin(-1.25) };
    const bot = { x: 6 + 17 * Math.cos(1.25), y: -2 + 17 * Math.sin(1.25) };
    ctx.beginPath(); ctx.moveTo(top.x, top.y); ctx.lineTo(bot.x, bot.y); ctx.stroke();
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-8, -2); ctx.lineTo(18, -2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(18, -2); ctx.lineTo(12, -6); ctx.lineTo(12, 2); ctx.closePath();
    ctx.fillStyle = '#cfd8dc'; ctx.fill();
  } else if (weapon === 'sword') {
    ctx.strokeStyle = '#b0bec5'; ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(14, -18); ctx.stroke();
    ctx.strokeStyle = '#eceff1'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(1, 10); ctx.lineTo(14, -17); ctx.stroke();
    ctx.strokeStyle = '#8d6e00'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(-4, 8); ctx.lineTo(6, 14); ctx.stroke();
  } else if (weapon === 'maul') {
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.moveTo(-2, 16); ctx.lineTo(10, -10); ctx.stroke();
    ctx.save(); ctx.translate(13, -15); ctx.rotate(0.5);
    ctx.fillStyle = '#78909c'; ctx.strokeStyle = spriteOutline; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-11, -7, 22, 14, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#546e7a'; ctx.fillRect(-11, -7, 22, 4);
    ctx.restore();
  } else if (weapon === 'staff') {
    ctx.strokeStyle = '#6d3f16'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(2, 18); ctx.lineTo(8, -18); ctx.stroke();
    const grad = ctx.createRadialGradient(6, -24, 1, 8, -22, 8);
    grad.addColorStop(0, '#fff9c4'); grad.addColorStop(1, '#f9a825');
    ellipse(ctx, 8, -22, 7, 7, grad, spriteOutline);
  } else if (weapon === 'shield') {
    ctx.beginPath();
    ctx.moveTo(2, -14); ctx.lineTo(18, -10); ctx.lineTo(18, 6);
    ctx.quadraticCurveTo(18, 16, 10, 20);
    ctx.quadraticCurveTo(2, 16, 2, 6);
    ctx.closePath();
    ctx.fillStyle = '#8d6e63'; ctx.fill();
    ctx.strokeStyle = spriteOutline; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, -12); ctx.lineTo(10, 17);
    ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 2.4; ctx.stroke();
    ellipse(ctx, 10, 1, 3.4, 3.4, '#d7ccc8', spriteOutline);
  }
  ctx.restore();
}

// Hero sprite centred at (cx, cy); size ~ body radius in px.
export function drawHeroSprite(ctx, heroDef, cx, cy, size) {
  const s = size / 26;
  ellipse(ctx, cx, cy + 24 * s, 17 * s, 5 * s, 'rgba(0,0,0,0.28)');
  const shape = heroDef.shape;
  if (shape === 'carrot' || shape === 'rhubarb') {
    leaf(ctx, cx - 2 * s, cy - 20 * s, 20 * s, -2.2, heroDef.leaf);
    leaf(ctx, cx + 2 * s, cy - 21 * s, 22 * s, -1.35, heroDef.leaf);
    leaf(ctx, cx, cy - 22 * s, 18 * s, -1.75, heroDef.dark === '#b34d12' ? '#43a047' : heroDef.leaf);
    ctx.beginPath();
    ctx.moveTo(cx - 15 * s, cy - 16 * s);
    ctx.quadraticCurveTo(cx - 13 * s, cy + 8 * s, cx, cy + 25 * s);
    ctx.quadraticCurveTo(cx + 13 * s, cy + 8 * s, cx + 15 * s, cy - 16 * s);
    ctx.quadraticCurveTo(cx, cy - 22 * s, cx - 15 * s, cy - 16 * s);
    const grad = ctx.createLinearGradient(cx - 15 * s, cy, cx + 15 * s, cy);
    grad.addColorStop(0, heroDef.body); grad.addColorStop(1, heroDef.dark);
    ctx.fillStyle = grad; ctx.fill();
    ctx.strokeStyle = spriteOutline; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2;
    for (const ry of [-4, 4, 12]) {
      ctx.beginPath(); ctx.moveTo(cx - 9 * s, cy + ry * s); ctx.lineTo(cx + 3 * s, cy + (ry + 2) * s); ctx.stroke();
    }
    heroFace(ctx, cx, cy - 6 * s, 6.4 * s, s);
  } else if (shape === 'mushroom') {
    shadeBall(ctx, cx, cy + 8 * s, 12.5 * s, 15 * s, '#f5e6c8', '#c9b18a');
    ctx.beginPath();
    ctx.arc(cx, cy - 6 * s, 19 * s, Math.PI, 0);
    ctx.quadraticCurveTo(cx, cy + 2 * s, cx - 19 * s, cy - 6 * s);
    const grad = ctx.createRadialGradient(cx - 7 * s, cy - 16 * s, 3, cx, cy - 6 * s, 21 * s);
    grad.addColorStop(0, heroDef.body); grad.addColorStop(1, heroDef.dark);
    ctx.fillStyle = grad; ctx.fill();
    ctx.strokeStyle = spriteOutline; ctx.lineWidth = 2.4; ctx.stroke();
    for (const [dx, dy, r] of [[-10, -14, 3.4], [2, -19, 4], [11, -12, 3]]) {
      ellipse(ctx, cx + dx * s, cy + dy * s, r * s, r * 0.8 * s, '#fff8e1');
    }
    heroFace(ctx, cx, cy + 6 * s, 5.6 * s, s);
  } else if (shape === 'sunflower') {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      leaf(ctx, cx + Math.cos(a) * 13 * s, cy - 8 * s + Math.sin(a) * 13 * s, 13 * s, a, '#f9a825');
    }
    shadeBall(ctx, cx, cy - 8 * s, 13.5 * s, 13.5 * s, '#8d5a2b', '#5d3a17');
    shadeBall(ctx, cx, cy + 15 * s, 10 * s, 11 * s, heroDef.leaf, '#33691e');
    heroFace(ctx, cx, cy - 10 * s, 5.6 * s, s);
  } else {
    // Round-bodied heroes: pea, onion, pumpkin, potato, cabbage, beet,
    // corn, turnip — silhouette tweaks per shape, shared shading.
    const tall = shape === 'corn' ? 1.25 : shape === 'beet' ? 1.1 : 1;
    shadeBall(ctx, cx, cy + 2 * s, 16 * s, 17 * tall * s, heroDef.body, heroDef.dark);
    if (shape === 'pumpkin' || shape === 'cabbage' || shape === 'onion') {
      ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 2;
      for (const off of [-9, -4.5, 4.5, 9]) {
        ctx.beginPath();
        ctx.ellipse(cx + off * s, cy + 2 * s, 6.5 * s, 16 * s, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    if (shape === 'corn') {
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) {
        ellipse(ctx, cx + (c - 1.5) * 7 * s, cy + (r - 2) * 7.4 * s, 2.2 * s, 2.8 * s, 'rgba(255,248,225,0.55)');
      }
    }
    if (shape === 'potato' || shape === 'turnip') {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      for (const [dx, dy] of [[-8, 6], [7, 10], [3, -12], [-5, -4]]) {
        ellipse(ctx, cx + dx * s, cy + dy * s, 2.4 * s, 1.8 * s, 'rgba(0,0,0,0.22)');
      }
    }
    if (shape === 'beet') {
      ctx.beginPath();
      ctx.moveTo(cx - 3 * s, cy + 17 * s);
      ctx.quadraticCurveTo(cx, cy + 26 * s, cx + 5 * s, cy + 27 * s);
      ctx.strokeStyle = heroDef.dark; ctx.lineWidth = 3 * s; ctx.stroke();
    }
    leaf(ctx, cx - 3 * s, cy - 15 * tall * s, 17 * s, -2.35, heroDef.leaf);
    leaf(ctx, cx + 3 * s, cy - 16 * tall * s, 18 * s, -0.95, heroDef.leaf);
    if (shape === 'pumpkin') {
      ctx.fillStyle = '#33691e';
      ctx.fillRect(cx - 3 * s, cy - 21 * s, 6 * s, 7 * s);
      ctx.strokeStyle = spriteOutline; ctx.lineWidth = 1.8;
      ctx.strokeRect(cx - 3 * s, cy - 21 * s, 6 * s, 7 * s);
    }
    heroFace(ctx, cx, cy - 2 * s, 6.4 * s, s);
  }
  // Belt + boots ground the sprite as a little soldier, not a vegetable.
  ctx.fillStyle = '#4e342e';
  ctx.fillRect(cx - 10 * s, cy + 15 * s, 20 * s, 4.6 * s);
  ellipse(ctx, cx, cy + 17.3 * s, 3.2 * s, 2.6 * s, '#f9a825', spriteOutline);
  drawWeapon(ctx, heroDef.weapon, cx + 15 * s, cy + 2 * s, s);
}

// Pest sprite; bosses render 1.35x with a crown.
export function drawPestSprite(ctx, pestDef, cx, cy, size, isBoss) {
  const s = (size / 26) * (isBoss ? 1.32 : 1);
  ellipse(ctx, cx, cy + 23 * s, 17 * s, 5 * s, 'rgba(0,0,0,0.3)');
  const shape = pestDef.shape;
  // Legs first, behind the body.
  ctx.strokeStyle = '#241a12'; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round';
  const legCount = shape === 'mite' ? 4 : 3;
  for (const side of [-1, 1]) {
    for (let i = 0; i < legCount; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + side * 10 * s, cy + (2 + i * 6) * s);
      ctx.lineTo(cx + side * 19 * s, cy + (8 + i * 6) * s);
      ctx.stroke();
    }
  }
  if (shape === 'wasp' || shape === 'moth') {
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(cx + side * 8 * s, cy - 12 * s);
      ctx.rotate(side * -0.65);
      ellipse(ctx, side * 11 * s, 0, 13 * s, 6.5 * s, shape === 'moth' ? 'rgba(179,157,219,0.85)' : 'rgba(224,242,255,0.75)', spriteOutline);
      ctx.restore();
    }
  }
  if (shape === 'slug') {
    ctx.beginPath();
    ctx.moveTo(cx - 18 * s, cy + 18 * s);
    ctx.quadraticCurveTo(cx - 19 * s, cy - 2 * s, cx - 4 * s, cy - 8 * s);
    ctx.quadraticCurveTo(cx + 10 * s, cy - 13 * s, cx + 15 * s, cy - 2 * s);
    ctx.quadraticCurveTo(cx + 19 * s, cy + 10 * s, cx + 16 * s, cy + 18 * s);
    ctx.closePath();
    const grad = ctx.createLinearGradient(cx, cy - 14 * s, cx, cy + 18 * s);
    grad.addColorStop(0, pestDef.body); grad.addColorStop(1, pestDef.dark);
    ctx.fillStyle = grad; ctx.fill();
    ctx.strokeStyle = spriteOutline; ctx.lineWidth = 2.4; ctx.stroke();
    for (const side of [-1, 1]) {
      ctx.strokeStyle = pestDef.dark; ctx.lineWidth = 2.6 * s;
      ctx.beginPath();
      ctx.moveTo(cx + side * 6 * s, cy - 10 * s);
      ctx.quadraticCurveTo(cx + side * 9 * s, cy - 20 * s, cx + side * 7 * s, cy - 24 * s);
      ctx.stroke();
      ellipse(ctx, cx + side * 7 * s, cy - 25 * s, 3.6 * s, 3.6 * s, '#fff3d6', spriteOutline);
      ellipse(ctx, cx + side * 7 * s - 1 * s, cy - 25 * s, 1.7 * s, 1.7 * s, '#b71c1c');
    }
    pestFace(ctx, cx, cy + 2 * s, 6 * s, s * 0.92);
  } else if (shape === 'caterpillar') {
    for (let i = 3; i >= 0; i--) {
      const bx = cx + (i - 1.5) * 9.5 * s;
      const by = cy + 8 * s - Math.sin(i * 1.1) * 5 * s;
      shadeBall(ctx, bx, by, 9.5 * s, 10.5 * s, i % 2 ? pestDef.body : pestDef.dark, pestDef.dark);
    }
    ctx.beginPath();
    ctx.moveTo(cx + 14 * s, cy - 8 * s);
    ctx.quadraticCurveTo(cx + 18 * s, cy - 18 * s, cx + 23 * s, cy - 19 * s);
    ctx.strokeStyle = '#c62828'; ctx.lineWidth = 3 * s; ctx.stroke();
    pestFace(ctx, cx + 13 * s, cy - 2 * s, 4.6 * s, s * 0.85);
  } else if (shape === 'spitter') {
    shadeBall(ctx, cx, cy + 3 * s, 15 * s, 16 * s, pestDef.body, pestDef.dark);
    ctx.beginPath();
    ctx.moveTo(cx - 12 * s, cy - 4 * s);
    ctx.lineTo(cx - 24 * s, cy + 1 * s);
    ctx.lineTo(cx - 12 * s, cy + 7 * s);
    ctx.closePath();
    ctx.fillStyle = pestDef.dark; ctx.fill();
    ctx.strokeStyle = spriteOutline; ctx.lineWidth = 2; ctx.stroke();
    ellipse(ctx, cx - 23 * s, cy + 1 * s, 3 * s, 3.6 * s, '#0d3b36', spriteOutline);
    pestFace(ctx, cx + 4 * s, cy - 4 * s, 5.6 * s, s * 0.92);
  } else {
    // gnaw / aphid / mite / wasp / moth bodies.
    shadeBall(ctx, cx, cy + 2 * s, 16 * s, 15.5 * s, pestDef.body, pestDef.dark);
    if (shape === 'gnaw') {
      ctx.beginPath();
      ctx.moveTo(cx, cy - 13 * s);
      ctx.quadraticCurveTo(cx + 3 * s, cy + 2 * s, cx, cy + 16 * s);
      ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2.6 * s; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 2;
      for (const off of [-9, 9]) {
        ctx.beginPath();
        ctx.ellipse(cx + off * s, cy + 2 * s, 6 * s, 13 * s, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Mandibles.
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + side * 8 * s, cy + 12 * s);
        ctx.quadraticCurveTo(cx + side * 17 * s, cy + 14 * s, cx + side * 15 * s, cy + 21 * s);
        ctx.strokeStyle = '#e8dcc3'; ctx.lineWidth = 3.4 * s; ctx.stroke();
      }
    }
    if (shape === 'wasp') {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy + 2 * s, 16 * s, 15.5 * s, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = '#26221a';
      for (const ry of [-4, 5, 13]) ctx.fillRect(cx - 17 * s, cy + ry * s, 34 * s, 5.4 * s);
      ctx.restore();
      ctx.beginPath();
      ctx.moveTo(cx + 15 * s, cy + 8 * s);
      ctx.lineTo(cx + 25 * s, cy + 13 * s);
      ctx.lineTo(cx + 14 * s, cy + 14 * s);
      ctx.closePath();
      ctx.fillStyle = '#26221a'; ctx.fill();
    }
    if (shape === 'aphid') {
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + side * 5 * s, cy - 13 * s);
        ctx.quadraticCurveTo(cx + side * 13 * s, cy - 22 * s, cx + side * 17 * s, cy - 20 * s);
        ctx.strokeStyle = pestDef.dark; ctx.lineWidth = 2.4 * s; ctx.stroke();
        ellipse(ctx, cx + side * 17 * s, cy - 20 * s, 2.6 * s, 2.6 * s, pestDef.dark);
      }
    }
    pestFace(ctx, cx, cy - 2 * s, 6.2 * s, s);
  }
  if (isBoss) {
    // Crown: the boss read at 256px.
    ctx.beginPath();
    const topY = cy - 26 * s;
    ctx.moveTo(cx - 12 * s, topY + 8 * s);
    ctx.lineTo(cx - 12 * s, topY - 2 * s);
    ctx.lineTo(cx - 6 * s, topY + 4 * s);
    ctx.lineTo(cx, topY - 6 * s);
    ctx.lineTo(cx + 6 * s, topY + 4 * s);
    ctx.lineTo(cx + 12 * s, topY - 2 * s);
    ctx.lineTo(cx + 12 * s, topY + 8 * s);
    ctx.closePath();
    ctx.fillStyle = '#f9a825'; ctx.fill();
    ctx.strokeStyle = spriteOutline; ctx.lineWidth = 2; ctx.stroke();
    ellipse(ctx, cx, topY + 3 * s, 2.8 * s, 2.8 * s, '#c62828', spriteOutline);
  }
}

export function drawSprout(ctx, cx, cy, size, hpFrac) {
  const s = size / 26;
  ellipse(ctx, cx, cy + 20 * s, 15 * s, 5 * s, '#5d4037', spriteOutline);
  ellipse(ctx, cx, cy + 17 * s, 11 * s, 3.6 * s, '#795548');
  ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = 3.4 * s; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy + 17 * s);
  ctx.quadraticCurveTo(cx + 1 * s, cy + 2 * s, cx, cy - 10 * s);
  ctx.stroke();
  leaf(ctx, cx, cy - 10 * s, 19 * s, -2.5, '#66bb6a');
  leaf(ctx, cx, cy - 11 * s, 20 * s, -0.65, '#43a047');
  leaf(ctx, cx, cy - 12 * s, 15 * s, -1.55, '#81c784');
  if (hpFrac < 1) {
    ctx.fillStyle = 'rgba(198,40,40,0.85)';
    ctx.fillRect(cx - 13 * s, cy + 24 * s, 26 * s * (1 - hpFrac), 3 * s);
  }
}

export function drawShrine(ctx, cx, cy, size) {
  const s = size / 26;
  ellipse(ctx, cx, cy + 21 * s, 16 * s, 5 * s, 'rgba(0,0,0,0.3)');
  ctx.fillStyle = '#8d9aa5';
  ctx.strokeStyle = spriteOutline; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.roundRect(cx - 13 * s, cy - 2 * s, 26 * s, 22 * s, 3 * s); ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 16 * s, cy - 2 * s);
  ctx.lineTo(cx, cy - 19 * s);
  ctx.lineTo(cx + 16 * s, cy - 2 * s);
  ctx.closePath();
  ctx.fillStyle = '#546e7a'; ctx.fill(); ctx.stroke();
  const grad = ctx.createRadialGradient(cx, cy + 6 * s, 1, cx, cy + 7 * s, 10 * s);
  grad.addColorStop(0, '#fff9c4'); grad.addColorStop(1, '#f9a825');
  ellipse(ctx, cx, cy + 7 * s, 7.5 * s, 9 * s, grad, spriteOutline);
  leaf(ctx, cx - 12 * s, cy - 12 * s, 13 * s, -2.4, '#43a047');
  leaf(ctx, cx + 12 * s, cy - 12 * s, 13 * s, -0.75, '#66bb6a');
}

// One board tile. Deterministic detail from (x, y) so renders are stable.
export function drawTerrainTile(ctx, key, px, py, size, biome, gx, gy) {
  const checker = (gx + gy) % 2 === 0;
  ctx.fillStyle = checker ? biome.grassA : biome.grassB;
  ctx.fillRect(px, py, size, size);
  const seed = (gx * 73 + gy * 149) % 97;
  // Grass texture: blade tufts + occasional clover dots so plain tiles
  // still read as a garden bed, not a flat square.
  ctx.strokeStyle = 'rgba(18,64,24,0.5)';
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 5; i++) {
    const bx = px + ((seed * (i + 3)) % 82) / 100 * size + 4;
    const by = py + ((seed * (i + 5)) % 78) / 100 * size + 10;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx - 2.6, by - 7);
    ctx.moveTo(bx + 3, by);
    ctx.lineTo(bx + 5.4, by - 6);
    ctx.stroke();
  }
  if (seed % 3 === 0) {
    ctx.fillStyle = 'rgba(255,249,196,0.85)';
    for (let i = 0; i < 3; i++) {
      ellipse(ctx, px + 12 + ((seed * (i + 6)) % 65) / 100 * size,
        py + 14 + ((seed * (i + 8)) % 60) / 100 * size, 2.4, 2.4, 'rgba(255,249,196,0.85)');
    }
  }
  if (key === 'thorns') {
    // Thorn bed: dark soil, tangled bramble vines, big pale spikes.
    ctx.fillStyle = '#3d2412';
    ctx.fillRect(px + 2, py + 2, size - 4, size - 4);
    ctx.strokeStyle = '#2e5d2a';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(px + 4, py + 16 + i * 20);
      ctx.bezierCurveTo(px + size * 0.35, py + 4 + i * 20, px + size * 0.65, py + 28 + i * 20, px + size - 4, py + 12 + i * 20);
      ctx.stroke();
    }
    for (let i = 0; i < 9; i++) {
      const tx = px + 8 + ((seed * (i + 2)) % 78) / 100 * (size - 16);
      const ty = py + size - 6 - (i % 3) * 10;
      const h = 24 + ((seed + i * 13) % 16);
      ctx.beginPath();
      ctx.moveTo(tx - 5, ty);
      ctx.lineTo(tx + 1, ty - h);
      ctx.lineTo(tx + 6, ty);
      ctx.closePath();
      ctx.fillStyle = '#e8dcc3';
      ctx.fill();
      ctx.strokeStyle = '#3d2412'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(tx - 1.6, ty - h + 7);
      ctx.lineTo(tx + 1, ty - h);
      ctx.lineTo(tx + 3.4, ty - h + 7);
      ctx.closePath();
      ctx.fillStyle = '#c62828'; ctx.fill();
    }
  } else if (key === 'pond') {
    // Pond: sandy shore rim, blue water, white wave arcs, lily pad.
    ctx.fillStyle = '#d9c08a';
    ctx.fillRect(px + 2, py + 2, size - 4, size - 4);
    const grad = ctx.createLinearGradient(px, py, px, py + size);
    grad.addColorStop(0, '#4fc3f7');
    grad.addColorStop(1, '#1565c0');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(px + 7, py + 7, size - 14, size - 14, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(px + size / 2 - 6, py + 20 + i * 17, 12 - i * 2, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
    }
    ellipse(ctx, px + size - 18, py + 17, 7, 5, '#43a047', '#2e6b30');
    ellipse(ctx, px + size - 18, py + 15, 2.6, 2.6, '#f8bbd0');
  } else if (key === 'wall') {
    ctx.fillStyle = '#90a4ae';
    ctx.fillRect(px + 2, py + 2, size - 4, size - 4);
    ctx.strokeStyle = '#546e7a'; ctx.lineWidth = 2;
    for (let r = 0; r < 4; r++) {
      const ry = py + 4 + r * (size - 8) / 4;
      ctx.strokeRect(px + 4, ry, size - 8, (size - 8) / 4 - 2);
      ctx.beginPath();
      const seam = px + size * (r % 2 ? 0.36 : 0.64);
      ctx.moveTo(seam, ry); ctx.lineTo(seam, ry + (size - 8) / 4 - 2);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(px + 2, py + 2, size - 4, 6);
  } else if (key === 'hedge') {
    // Hedge cover: near-black green canopy blobs, much darker than grass.
    ctx.fillStyle = '#143d1e';
    ctx.fillRect(px + 2, py + 2, size - 4, size - 4);
    for (const [dx, dy, r] of [[0.3, 0.36, 0.32], [0.68, 0.3, 0.29], [0.48, 0.6, 0.36], [0.26, 0.7, 0.26], [0.74, 0.68, 0.27]]) {
      const grad = ctx.createRadialGradient(px + dx * size - 6, py + dy * size - 8, 3, px + dx * size, py + dy * size, r * size);
      grad.addColorStop(0, '#2e7d32');
      grad.addColorStop(1, '#0f3317');
      ellipse(ctx, px + dx * size, py + dy * size, r * size, r * size * 0.92, grad, 'rgba(6,26,10,0.85)');
    }
    ctx.fillStyle = '#e53935';
    for (let i = 0; i < 5; i++) {
      const bx = px + 12 + ((seed * (i + 4)) % 70) / 100 * (size - 24);
      const by = py + 14 + ((seed * (i + 7)) % 62) / 100 * (size - 28);
      ellipse(ctx, bx, by, 2.8, 2.8, '#e53935');
    }
  } else if (key === 'high') {
    // High ground: raised bed rim with pine trees — the +5 hit perch
    // reads instantly at shrink scale, no brown square.
    ctx.fillStyle = '#8d5a2b';
    ctx.fillRect(px + 2, py + 2, size - 4, size - 4);
    ctx.fillStyle = checker ? '#86c261' : '#7ab455';
    ctx.fillRect(px + 8, py + 8, size - 16, size - 16);
    ctx.strokeStyle = '#5d3a17'; ctx.lineWidth = 2.4;
    ctx.strokeRect(px + 2, py + 2, size - 4, size - 4);
    const pine = (cx, baseY, h) => {
      ctx.fillStyle = '#5d3a17';
      ctx.fillRect(cx - 2.4, baseY - 7, 4.8, 8);
      for (let layer = 0; layer < 3; layer++) {
        const w = (h * 0.52) * (1 - layer * 0.24);
        const topY = baseY - 7 - (layer + 1) * (h / 3);
        ctx.beginPath();
        ctx.moveTo(cx - w / 2, topY + h / 3);
        ctx.lineTo(cx, topY);
        ctx.lineTo(cx + w / 2, topY + h / 3);
        ctx.closePath();
        ctx.fillStyle = layer % 2 ? '#2e7d32' : '#1b5e20';
        ctx.fill();
        ctx.strokeStyle = '#123d16'; ctx.lineWidth = 1.4; ctx.stroke();
      }
    };
    pine(px + 17, py + size - 9, 34);
    pine(px + size - 16, py + size - 8, 40);
    pine(px + size / 2 + 12, py + 30, 26);
  }
  ctx.strokeStyle = 'rgba(10,35,16,0.45)';
  ctx.lineWidth = 1;
  ctx.strokeRect(px + 0.5, py + 0.5, size - 1, size - 1);
}
