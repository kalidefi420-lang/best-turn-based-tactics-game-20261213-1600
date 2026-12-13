// Sproutguard v2 — shaded sprite art, drawn per archetype on canvas.
// Every hero and pest gets a distinct silhouette: outline, ground shadow,
// body shading, face, and the weapon/tool of its class in hand. No emoji,
// no plain circles. Bosses draw at 1.35x with a crown/horn crest.

export const OUTLINE = '#17301e';
export const SHADOW = 'rgba(20,40,20,0.35)';

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
}
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = OUTLINE; ctx.stroke();
}
function poly(ctx, pts, fill) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = OUTLINE; ctx.stroke();
}
function line(ctx, x1, y1, x2, y2, color, w = 4) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.lineWidth = w; ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.stroke();
}
function face(ctx, x, y, s, angry) {
  ellipse(ctx, x - 0.14 * s, y, 0.055 * s, 0.075 * s, '#1c2b1c');
  ellipse(ctx, x + 0.14 * s, y, 0.055 * s, 0.075 * s, '#1c2b1c');
  if (angry) {
    line(ctx, x - 0.22 * s, y - 0.16 * s, x - 0.05 * s, y - 0.08 * s, OUTLINE, 3);
    line(ctx, x + 0.22 * s, y - 0.16 * s, x + 0.05 * s, y - 0.08 * s, OUTLINE, 3);
  }
  ctx.beginPath();
  ctx.arc(x, y + 0.13 * s, 0.11 * s, angry ? Math.PI * 1.15 : 0.15 * Math.PI, angry ? Math.PI * 1.85 : 0.85 * Math.PI);
  ctx.lineWidth = 2.5; ctx.strokeStyle = OUTLINE; ctx.stroke();
}
export function drawWeapon(ctx, weapon, x, y, s) {
  const hx = x + 0.34 * s, hy = y + 0.05 * s;
  if (weapon === 'spear' || weapon === 'lance') {
    line(ctx, hx, hy + 0.3 * s, hx + 0.1 * s, hy - 0.55 * s, '#8a5a2b', 4);
    poly(ctx, [[hx + 0.1 * s, hy - 0.72 * s], [hx + 0.02 * s, hy - 0.5 * s], [hx + 0.18 * s, hy - 0.5 * s]], '#dfe6ea');
  } else if (weapon === 'sword' || weapon === 'rapier' || weapon === 'sickle') {
    line(ctx, hx, hy + 0.25 * s, hx + 0.28 * s, hy - 0.4 * s, '#e8eef2', 5);
    line(ctx, hx - 0.08 * s, hy + 0.18 * s, hx + 0.1 * s, hy + 0.3 * s, '#c9962e', 4);
  } else if (weapon === 'bow') {
    ctx.beginPath(); ctx.arc(hx, hy - 0.05 * s, 0.34 * s, -1.2, 1.2);
    ctx.lineWidth = 4; ctx.strokeStyle = '#8a5a2b'; ctx.stroke();
    line(ctx, hx + 0.12 * s, hy - 0.36 * s, hx + 0.12 * s, hy + 0.26 * s, '#f5f0dc', 2);
  } else if (weapon === 'staff' || weapon === 'wand' || weapon === 'sceptre') {
    line(ctx, hx, hy + 0.35 * s, hx + 0.05 * s, hy - 0.45 * s, '#7a4a21', 4);
    ellipse(ctx, hx + 0.05 * s, hy - 0.52 * s, 0.11 * s, 0.11 * s, '#ffd94d');
  } else if (weapon === 'maul' || weapon === 'cannon' || weapon === 'wrench') {
    line(ctx, hx, hy + 0.3 * s, hx + 0.15 * s, hy - 0.25 * s, '#6d4c1f', 5);
    ellipse(ctx, hx + 0.18 * s, hy - 0.32 * s, 0.16 * s, 0.13 * s, '#9aa5ad');
  } else if (weapon === 'shield') {
    poly(ctx, [[hx, hy - 0.35 * s], [hx + 0.3 * s, hy - 0.25 * s], [hx + 0.28 * s, hy + 0.2 * s], [hx + 0.15 * s, hy + 0.42 * s], [hx, hy + 0.2 * s]], '#b0894a');
  } else if (weapon === 'orb' || weapon === 'crystal') {
    ellipse(ctx, hx + 0.05 * s, hy - 0.3 * s, 0.14 * s, 0.14 * s, '#b388ff');
  } else if (weapon === 'dagger') {
    line(ctx, hx, hy + 0.2 * s, hx + 0.22 * s, hy - 0.25 * s, '#e8eef2', 4);
  }
}

const POINTY = new Set(['carrot', 'rhubarb']);
const CAPPED = new Set(['mushroom', 'sunflower', 'cabbage', 'fern', 'ivy']);
export function drawHeroSprite(ctx, hero, cx, cy, s) {
  ellipse(ctx, cx, cy + 0.42 * s, 0.34 * s, 0.1 * s, SHADOW);
  if (POINTY.has(hero.art)) {
    poly(ctx, [[cx - 0.3 * s, cy - 0.28 * s], [cx + 0.3 * s, cy - 0.28 * s], [cx, cy + 0.44 * s]], hero.color);
    poly(ctx, [[cx - 0.3 * s, cy - 0.28 * s], [cx, cy - 0.28 * s], [cx, cy + 0.44 * s]], shade(hero.color, 28));
  } else {
    ellipse(ctx, cx, cy + 0.05 * s, 0.34 * s, 0.4 * s, hero.color);
    ellipse(ctx, cx - 0.12 * s, cy - 0.08 * s, 0.16 * s, 0.24 * s, shade(hero.color, 34));
  }
  // leafy crest / cap per archetype
  if (CAPPED.has(hero.art)) {
    ctx.beginPath(); ctx.arc(cx, cy - 0.3 * s, 0.36 * s, Math.PI, 0);
    ctx.closePath(); ctx.fillStyle = hero.trim; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = OUTLINE; ctx.stroke();
    ellipse(ctx, cx - 0.15 * s, cy - 0.48 * s, 0.07 * s, 0.05 * s, '#fff8e1');
    ellipse(ctx, cx + 0.16 * s, cy - 0.42 * s, 0.06 * s, 0.045 * s, '#fff8e1');
  } else {
    for (const a of [-0.5, 0, 0.5]) {
      poly(ctx, [[cx, cy - 0.34 * s], [cx + a * 0.5 * s, cy - 0.72 * s], [cx + (a + 0.22) * 0.5 * s, cy - 0.4 * s]], hero.trim);
    }
  }
  face(ctx, cx, cy - 0.05 * s, s, false);
  drawWeapon(ctx, hero.weapon, cx, cy, s);
}

export function drawPestSprite(ctx, pest, cx, cy, s) {
  const big = pest.boss ? 1.35 : 1;
  s *= big;
  ellipse(ctx, cx, cy + 0.42 * s, 0.38 * s, 0.1 * s, SHADOW);
  // legs
  for (const d of [-0.28, -0.1, 0.1, 0.28]) {
    line(ctx, cx + d * s, cy + 0.25 * s, cx + d * 1.5 * s, cy + 0.44 * s, OUTLINE, 3.5);
  }
  if (pest.art.includes('slug') || pest.art.includes('worm')) {
    ellipse(ctx, cx, cy + 0.18 * s, 0.44 * s, 0.26 * s, pest.color);
    ellipse(ctx, cx + 0.3 * s, cy - 0.08 * s, 0.2 * s, 0.22 * s, shade(pest.color, 24));
    line(ctx, cx + 0.38 * s, cy - 0.26 * s, cx + 0.48 * s, cy - 0.48 * s, OUTLINE, 3);
    line(ctx, cx + 0.24 * s, cy - 0.28 * s, cx + 0.26 * s, cy - 0.5 * s, OUTLINE, 3);
    ellipse(ctx, cx + 0.48 * s, cy - 0.5 * s, 0.06 * s, 0.06 * s, pest.trim);
    ellipse(ctx, cx + 0.26 * s, cy - 0.52 * s, 0.06 * s, 0.06 * s, pest.trim);
  } else if (pest.art.includes('snail')) {
    ellipse(ctx, cx - 0.05 * s, cy - 0.05 * s, 0.34 * s, 0.34 * s, pest.trim);
    ctx.beginPath(); ctx.arc(cx - 0.05 * s, cy - 0.05 * s, 0.2 * s, 0, Math.PI * 2);
    ctx.lineWidth = 3; ctx.strokeStyle = shade(pest.trim, -40); ctx.stroke();
    ellipse(ctx, cx + 0.3 * s, cy + 0.15 * s, 0.18 * s, 0.24 * s, pest.color);
  } else if (pest.art.includes('wasp') || pest.art.includes('locust')) {
    ellipse(ctx, cx, cy + 0.05 * s, 0.3 * s, 0.38 * s, pest.color);
    for (const yy of [-0.12, 0.05, 0.22]) line(ctx, cx - 0.26 * s, cy + yy * s, cx + 0.26 * s, cy + yy * s, pest.trim, 6);
    ellipse(ctx, cx - 0.36 * s, cy - 0.3 * s, 0.24 * s, 0.1 * s, 'rgba(220,240,255,0.85)');
    ellipse(ctx, cx + 0.36 * s, cy - 0.3 * s, 0.24 * s, 0.1 * s, 'rgba(220,240,255,0.85)');
  } else if (pest.art.includes('caterpillar')) {
    for (let i = 0; i < 4; i++) {
      ellipse(ctx, cx + (i - 1.5) * 0.2 * s, cy + 0.15 * s - Math.abs(i - 1.5) * 0.04 * s, 0.17 * s, 0.2 * s, i % 2 ? shade(pest.color, -18) : pest.color);
    }
  } else {
    ellipse(ctx, cx, cy + 0.05 * s, 0.36 * s, 0.34 * s, pest.color);
    ellipse(ctx, cx - 0.13 * s, cy - 0.1 * s, 0.15 * s, 0.18 * s, shade(pest.color, 36));
    line(ctx, cx, cy - 0.28 * s, cx, cy + 0.38 * s, OUTLINE, 3);
    ellipse(ctx, cx - 0.18 * s, cy + 0.05 * s, 0.07 * s, 0.07 * s, pest.trim);
    ellipse(ctx, cx + 0.18 * s, cy + 0.05 * s, 0.07 * s, 0.07 * s, pest.trim);
    // mandibles
    poly(ctx, [[cx - 0.3 * s, cy + 0.3 * s], [cx - 0.48 * s, cy + 0.46 * s], [cx - 0.16 * s, cy + 0.42 * s]], '#e8e0cc');
    poly(ctx, [[cx + 0.3 * s, cy + 0.3 * s], [cx + 0.48 * s, cy + 0.46 * s], [cx + 0.16 * s, cy + 0.42 * s]], '#e8e0cc');
  }
  if (pest.boss) {
    poly(ctx, [[cx - 0.3 * s, cy - 0.42 * s], [cx - 0.18 * s, cy - 0.66 * s], [cx - 0.05 * s, cy - 0.46 * s], [cx + 0.08 * s, cy - 0.7 * s], [cx + 0.2 * s, cy - 0.46 * s], [cx + 0.32 * s, cy - 0.62 * s], [cx + 0.34 * s, cy - 0.4 * s]], '#ffd94d');
  }
  face(ctx, cx, cy - 0.02 * s, s * 0.9, true);
}

export function drawSproutSprite(ctx, cx, cy, s, shrine) {
  ellipse(ctx, cx, cy + 0.4 * s, 0.36 * s, 0.1 * s, SHADOW);
  if (shrine) {
    poly(ctx, [[cx - 0.36 * s, cy + 0.4 * s], [cx - 0.3 * s, cy - 0.1 * s], [cx, cy - 0.5 * s], [cx + 0.3 * s, cy - 0.1 * s], [cx + 0.36 * s, cy + 0.4 * s]], '#cfd8dc');
    ellipse(ctx, cx, cy - 0.05 * s, 0.16 * s, 0.2 * s, '#ffd94d');
  }
  line(ctx, cx, cy + 0.4 * s, cx, cy - 0.05 * s, '#2e7d32', 5);
  poly(ctx, [[cx, cy - 0.05 * s], [cx - 0.34 * s, cy - 0.34 * s], [cx - 0.05 * s, cy - 0.42 * s]], '#57a639');
  poly(ctx, [[cx, cy - 0.05 * s], [cx + 0.34 * s, cy - 0.34 * s], [cx + 0.05 * s, cy - 0.42 * s]], '#7ec850');
}
