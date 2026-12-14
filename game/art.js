// art.js — the look: calm raised beds with real height, textured special
// terrain, big shaded veggie and pest sprites with distinct silhouettes,
// portrait busts for turn order and forecasts. Deep-green frame, warm
// cream panels. No emoji, no flat smiley circles: every actor has a body
// shape, a tool or shell, an outline, a shadow and a determined face.

export const LAYOUT = {
  W: 1280, H: 800,
  boardX: 30, boardY: 122, tile: 86,
  panelX: 824, panelW: 426,
  headlineH: 66, stripY: 726,
};

export const PALETTE = {
  frame: '#173d2a', frameDeep: '#102b1d', cream: '#f7ecd2', creamDim: '#e8d9b8',
  ink: '#2a2118', gold: '#f2c14e', red: '#d94f3d', green: '#3f9e4d',
  blue: '#4a9eb8', purple: '#7b5ea7', orange: '#e4572e',
};

export function tileCenter(x, y) {
  return {
    cx: LAYOUT.boardX + x * LAYOUT.tile + LAYOUT.tile / 2,
    cy: LAYOUT.boardY + y * LAYOUT.tile + LAYOUT.tile / 2,
  };
}

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, str, x, y, size, color, align = 'left', weight = 800) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Noto Sans", "DejaVu Sans", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
  return `rgb(${r},${g},${b})`;
}

// ---- terrain -------------------------------------------------------------
// Calm soil, texture only where the tile means something. Height is real:
// high beds stand taller, ponds sit low, hedges tower.

const TILE_STYLE = {
  soil:   { top: '#9a7a52', topAlt: '#93724c', side: '#6e5436', h: 7 },
  high:   { top: '#a8b86a', topAlt: '#a0b162', side: '#7a5c38', h: 17 },
  thorns: { top: '#5e4630', topAlt: '#57402c', side: '#42301f', h: 9 },
  pond:   { top: '#4a9eb8', topAlt: '#4595ad', side: '#2f6e82', h: 3 },
  hedge:  { top: '#2e7d46', topAlt: '#2a7441', side: '#1e5c38', h: 22 },
  stone:  { top: '#9a958c', topAlt: '#918c83', side: '#6e6a62', h: 24 },
  sprout: { top: '#8a6a44', topAlt: '#82633f', side: '#634a2c', h: 9 },
  shrine: { top: '#a89a7d', topAlt: '#9f9072', side: '#77694e', h: 19 },
};

export function drawTile(ctx, kind, x, y, biome) {
  const t = LAYOUT.tile;
  const px = LAYOUT.boardX + x * t;
  const py = LAYOUT.boardY + y * t;
  const st = TILE_STYLE[kind];
  const alt = (x + y) % 2 === 0;
  // side face (front lip) gives the raised-bed height
  ctx.fillStyle = st.side;
  rr(ctx, px + 2, py + t - st.h - 2, t - 4, st.h + 4, 5);
  ctx.fill();
  // top face
  const topY = py + 2;
  const topH = t - st.h - 2;
  ctx.fillStyle = kind === 'soil' && biome ? (alt ? biome.soil : biome.soilAlt) : (alt ? st.top : st.topAlt);
  if (kind === 'soil' && biome) ctx.fillStyle = shade(alt ? biome.soil : biome.soilAlt, 1.18);
  rr(ctx, px + 2, topY, t - 4, topH, 7);
  ctx.fill();
  ctx.strokeStyle = 'rgba(42,33,24,0.18)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  const cx = px + t / 2, cy = topY + topH / 2;
  if (kind === 'soil') {
    ctx.fillStyle = 'rgba(255,240,210,0.10)';
    rr(ctx, px + 10, topY + 8, t - 20, 10, 5); ctx.fill();
    // calm bed detail: a furrow line and a few deterministic pebbles/tufts
    ctx.strokeStyle = 'rgba(70,48,26,0.20)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px + 12, cy + 14);
    ctx.quadraticCurveTo(cx, cy + 10, px + t - 12, cy + 14);
    ctx.stroke();
    const seed = (x * 31 + y * 17) % 5;
    ctx.fillStyle = 'rgba(255,238,205,0.20)';
    for (let i = 0; i < 3; i++) {
      const ox = ((seed * 13 + i * 23) % 52) - 26;
      const oy = ((seed * 7 + i * 19) % 36) - 20;
      ctx.beginPath(); ctx.ellipse(cx + ox, cy + oy, 4, 2.6, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (seed % 2 === 0) {
      ctx.strokeStyle = 'rgba(105,180,85,0.55)';
      ctx.lineWidth = 2.5;
      const gx = cx + (seed - 2) * 9;
      for (const lean of [-4, 0, 4]) {
        ctx.beginPath();
        ctx.moveTo(gx, cy + 22);
        ctx.quadraticCurveTo(gx + lean, cy + 12, gx + lean * 1.8, cy + 5);
        ctx.stroke();
      }
    }
  } else if (kind === 'high') {
    ctx.fillStyle = 'rgba(255,255,230,0.22)';
    rr(ctx, px + 8, topY + 6, t - 16, 12, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(46,90,40,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const gx = px + 14 + i * 15;
      ctx.beginPath(); ctx.moveTo(gx, topY + topH - 8); ctx.lineTo(gx + 3, topY + topH - 20); ctx.stroke();
    }
    text(ctx, 'HIGH', cx, py + t - 9, 11, '#ffe9a8', 'center', 900);
  } else if (kind === 'thorns') {
    drawThornThicket(ctx, cx, cy, t * 0.42);
  } else if (kind === 'pond') {
    const grad = ctx.createLinearGradient(px, topY, px, topY + topH);
    grad.addColorStop(0, '#63b8d0'); grad.addColorStop(1, '#357d99');
    ctx.fillStyle = grad;
    rr(ctx, px + 5, topY + 3, t - 10, topH - 6, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2.5;
    for (const [rx, ry, r] of [[-16, -8, 13], [14, 6, 17], [-4, 14, 9]]) {
      ctx.beginPath(); ctx.ellipse(cx + rx, cy + ry, r, r * 0.38, 0, 0.2, Math.PI - 0.2); ctx.stroke();
    }
    ctx.fillStyle = '#3f9e4d';
    ctx.beginPath(); ctx.ellipse(cx + 18, cy - 14, 11, 7, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2a8c0';
    ctx.beginPath(); ctx.arc(cx + 18, cy - 16, 4, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'hedge') {
    for (const [ox, oy, r] of [[-22, 6, 20], [0, -6, 24], [22, 6, 20], [-11, 12, 18], [12, 12, 18]]) {
      ctx.fillStyle = shade('#2e7d46', 0.9 + (r % 3) * 0.12);
      ctx.beginPath(); ctx.arc(cx + ox, cy + oy - 6, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(180,240,190,0.35)';
      ctx.beginPath(); ctx.arc(cx + ox - 6, cy + oy - 14, r * 0.45, 0, Math.PI * 2); ctx.fill();
    }
  } else if (kind === 'stone') {
    ctx.fillStyle = '#a8a39a';
    rr(ctx, px + 6, topY + 4, t - 12, topH - 6, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(60,56,50,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px + t / 2, topY + 4); ctx.lineTo(px + t / 2, topY + topH - 2);
    ctx.moveTo(px + 6, cy); ctx.lineTo(px + t - 6, cy);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    rr(ctx, px + 10, topY + 7, t - 20, 8, 4); ctx.fill();
  } else if (kind === 'sprout') {
    drawSproutPlant(ctx, cx, cy + 12, 1);
  } else if (kind === 'shrine') {
    ctx.fillStyle = '#c9b896';
    rr(ctx, cx - 22, cy - 26, 10, 44, 4); ctx.fill();
    rr(ctx, cx + 12, cy - 26, 10, 44, 4); ctx.fill();
    rr(ctx, cx - 28, cy - 36, 56, 13, 5); ctx.fill();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.arc(cx, cy - 8, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(242,193,78,0.30)';
    ctx.beginPath(); ctx.arc(cx, cy - 8, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3c9';
    ctx.beginPath(); ctx.arc(cx - 3, cy - 12, 4, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawThornThicket(ctx, cx, cy, r) {
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const arcs = [[-0.8, 0.4, 0.9], [-0.3, -0.5, 1.0], [0.4, 0.5, 0.85], [0.8, -0.3, 0.9], [0, 0.1, 1.1]];
  for (const [ox, oy, s] of arcs) {
    ctx.beginPath();
    ctx.arc(cx + ox * r * 0.7, cy + oy * r * 0.6, r * 0.55 * s, Math.PI * 0.9, Math.PI * 2.05);
    ctx.stroke();
  }
  ctx.strokeStyle = '#e8dcc3';
  ctx.lineWidth = 2.5;
  const spikes = [[-24, -12], [-8, -22], [10, -20], [24, -8], [-16, 4], [2, -6], [18, 8], [-2, 12]];
  for (const [ox, oy] of spikes) {
    ctx.beginPath();
    ctx.moveTo(cx + ox, cy + oy + 7);
    ctx.lineTo(cx + ox + 3, cy + oy - 7);
    ctx.lineTo(cx + ox + 7, cy + oy + 7);
    ctx.stroke();
  }
  ctx.fillStyle = '#c0395e';
  for (const [ox, oy] of [[-18, -16], [14, -14], [0, 2], [22, 12]]) {
    ctx.beginPath(); ctx.arc(cx + ox, cy + oy, 4, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawSproutPlant(ctx, cx, baseY, s) {
  ctx.fillStyle = '#634a2c';
  ctx.beginPath(); ctx.ellipse(cx, baseY, 20 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2e7d46';
  ctx.lineWidth = 4 * s;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, baseY - 2); ctx.quadraticCurveTo(cx + 2 * s, baseY - 16 * s, cx, baseY - 26 * s); ctx.stroke();
  for (const dir of [-1, 1]) {
    ctx.fillStyle = dir < 0 ? '#4caf6d' : '#69c455';
    ctx.beginPath();
    ctx.ellipse(cx + dir * 13 * s, baseY - 30 * s, 14 * s, 7 * s, dir * -0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,92,56,0.6)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.fillStyle = '#a8e063';
  ctx.beginPath(); ctx.ellipse(cx, baseY - 36 * s, 7 * s, 10 * s, 0, 0, Math.PI * 2); ctx.fill();
}

// ---- actor bodies --------------------------------------------------------
// One painter per silhouette family, parameterised by body/trim colours.
// Drawn in a 72x78 box centred on (cx, baseY).

function bodyPath(ctx, shape, cx, baseY, s) {
  const w = 26 * s, h = 62 * s;
  ctx.beginPath();
  if (shape === 'cone' || shape === 'root') {
    ctx.moveTo(cx - w * 0.82, baseY - h * 0.72);
    ctx.quadraticCurveTo(cx - w * 0.9, baseY - h, cx, baseY - h);
    ctx.quadraticCurveTo(cx + w * 0.9, baseY - h, cx + w * 0.82, baseY - h * 0.72);
    ctx.quadraticCurveTo(cx + w * 0.45, baseY - h * 0.25, cx, baseY);
    ctx.quadraticCurveTo(cx - w * 0.45, baseY - h * 0.25, cx - w * 0.82, baseY - h * 0.72);
  } else if (shape === 'cap') {
    ctx.ellipse(cx, baseY - h * 0.38, w * 0.72, h * 0.4, 0, 0, Math.PI * 2);
  } else if (shape === 'ribbed') {
    ctx.ellipse(cx, baseY - h * 0.44, w * 1.02, h * 0.46, 0, 0, Math.PI * 2);
  } else if (shape === 'pod') {
    ctx.ellipse(cx, baseY - h * 0.48, w * 0.78, h * 0.52, 0.12, 0, Math.PI * 2);
  } else if (shape === 'bulb') {
    ctx.moveTo(cx, baseY - h * 1.02);
    ctx.quadraticCurveTo(cx + w * 1.05, baseY - h * 0.72, cx + w * 0.92, baseY - h * 0.34);
    ctx.quadraticCurveTo(cx + w * 0.7, baseY, cx, baseY);
    ctx.quadraticCurveTo(cx - w * 0.7, baseY, cx - w * 0.92, baseY - h * 0.34);
    ctx.quadraticCurveTo(cx - w * 1.05, baseY - h * 0.72, cx, baseY - h * 1.02);
  } else {
    ctx.ellipse(cx, baseY - h * 0.46, w * 0.9, h * 0.48, 0, 0, Math.PI * 2);
  }
  ctx.closePath();
}

function drawFace(ctx, cx, cy, s, opts = {}) {
  const eyeY = cy, eyeDX = 9 * s;
  ctx.fillStyle = '#fff';
  for (const dir of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(cx + dir * eyeDX, eyeY, 5.2 * s, 6.2 * s, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = opts.eyeColor || '#2a2118';
  for (const dir of [-1, 1]) {
    ctx.beginPath(); ctx.arc(cx + dir * eyeDX + (opts.look || 1.5) * s, eyeY + 0.5 * s, 2.9 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(cx + dir * eyeDX + 2.4 * s, eyeY - 1.4 * s, 1.1 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = opts.eyeColor || '#2a2118';
  }
  // determined brows
  ctx.strokeStyle = opts.brow || 'rgba(42,33,24,0.85)';
  ctx.lineWidth = 2.6 * s;
  ctx.lineCap = 'round';
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + dir * (eyeDX + 5 * s), eyeY - 9 * s);
    ctx.lineTo(cx + dir * (eyeDX - 4 * s), eyeY - 6.5 * s);
    ctx.stroke();
  }
  // mouth: small set line, or fangs for pests
  if (opts.fangs) {
    ctx.fillStyle = '#fff';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + dir * 7 * s, cy + 10 * s);
      ctx.lineTo(cx + dir * 4 * s, cy + 17 * s);
      ctx.lineTo(cx + dir * 1 * s, cy + 10 * s);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(42,33,24,0.8)';
    ctx.lineWidth = 2.2 * s;
    ctx.beginPath(); ctx.moveTo(cx - 8 * s, cy + 10 * s); ctx.lineTo(cx + 8 * s, cy + 10 * s); ctx.stroke();
  } else {
    ctx.strokeStyle = 'rgba(42,33,24,0.75)';
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.moveTo(cx - 5 * s, cy + 11 * s);
    ctx.quadraticCurveTo(cx, cy + 13.5 * s, cx + 5 * s, cy + 11 * s);
    ctx.stroke();
    ctx.fillStyle = 'rgba(242,140,120,0.45)';
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(cx + dir * 15 * s, cy + 8 * s, 4.5 * s, 3 * s, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawTool(ctx, tool, cx, baseY, s, trim) {
  const hx = cx + 24 * s, hy = baseY - 30 * s;
  ctx.lineCap = 'round';
  if (tool === 'lance') {
    ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 4.5 * s;
    ctx.beginPath(); ctx.moveTo(hx - 8 * s, baseY - 6 * s); ctx.lineTo(hx + 14 * s, baseY - 74 * s); ctx.stroke();
    ctx.fillStyle = '#d8dee2';
    ctx.beginPath();
    ctx.moveTo(hx + 14 * s, baseY - 88 * s);
    ctx.lineTo(hx + 21 * s, baseY - 70 * s);
    ctx.lineTo(hx + 8 * s, baseY - 68 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = trim;
    ctx.beginPath();
    ctx.moveTo(hx + 12 * s, baseY - 66 * s);
    ctx.lineTo(hx + 26 * s, baseY - 58 * s);
    ctx.lineTo(hx + 11 * s, baseY - 52 * s);
    ctx.closePath(); ctx.fill();
  } else if (tool === 'bow') {
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.arc(hx + 4 * s, hy - 8 * s, 26 * s, -1.15, 1.15); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,250,235,0.9)'; ctx.lineWidth = 1.8 * s;
    ctx.beginPath();
    ctx.moveTo(hx + 4 * s + 26 * s * Math.cos(-1.15), hy - 8 * s + 26 * s * Math.sin(-1.15));
    ctx.lineTo(hx + 4 * s + 26 * s * Math.cos(1.15), hy - 8 * s + 26 * s * Math.sin(1.15));
    ctx.stroke();
    ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(hx - 12 * s, hy - 8 * s); ctx.lineTo(hx + 22 * s, hy - 8 * s); ctx.stroke();
    ctx.fillStyle = trim;
    ctx.beginPath();
    ctx.moveTo(hx + 22 * s, hy - 8 * s); ctx.lineTo(hx + 14 * s, hy - 13 * s); ctx.lineTo(hx + 14 * s, hy - 3 * s);
    ctx.closePath(); ctx.fill();
  } else if (tool === 'shield') {
    ctx.fillStyle = trim;
    ctx.beginPath();
    ctx.moveTo(hx - 2 * s, baseY - 58 * s);
    ctx.lineTo(hx + 20 * s, baseY - 58 * s);
    ctx.lineTo(hx + 20 * s, baseY - 30 * s);
    ctx.quadraticCurveTo(hx + 20 * s, baseY - 10 * s, hx + 9 * s, baseY - 4 * s);
    ctx.quadraticCurveTo(hx - 2 * s, baseY - 10 * s, hx - 2 * s, baseY - 30 * s);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(42,33,24,0.5)'; ctx.lineWidth = 2.5 * s; ctx.stroke();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.arc(hx + 9 * s, baseY - 36 * s, 6 * s, 0, Math.PI * 2); ctx.fill();
  } else if (tool === 'hammer') {
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 5 * s;
    ctx.beginPath(); ctx.moveTo(hx - 6 * s, baseY - 8 * s); ctx.lineTo(hx + 10 * s, baseY - 52 * s); ctx.stroke();
    ctx.fillStyle = '#8a8f96';
    rr(ctx, hx - 4 * s, baseY - 72 * s, 32 * s, 20 * s, 4 * s); ctx.fill();
    ctx.strokeStyle = 'rgba(42,33,24,0.45)'; ctx.lineWidth = 2 * s; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    rr(ctx, hx - 1 * s, baseY - 69 * s, 26 * s, 6 * s, 3 * s); ctx.fill();
  } else if (tool === 'staff') {
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(hx, baseY - 4 * s); ctx.lineTo(hx + 6 * s, baseY - 66 * s); ctx.stroke();
    ctx.fillStyle = trim;
    ctx.beginPath(); ctx.arc(hx + 7 * s, baseY - 72 * s, 9 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.arc(hx + 4 * s, baseY - 76 * s, 3.5 * s, 0, Math.PI * 2); ctx.fill();
  } else if (tool === 'banner') {
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(hx, baseY - 4 * s); ctx.lineTo(hx, baseY - 84 * s); ctx.stroke();
    ctx.fillStyle = trim;
    ctx.beginPath();
    ctx.moveTo(hx, baseY - 84 * s);
    ctx.lineTo(hx + 30 * s, baseY - 76 * s);
    ctx.lineTo(hx, baseY - 62 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.arc(hx, baseY - 86 * s, 4 * s, 0, Math.PI * 2); ctx.fill();
  } else if (tool === 'dagger') {
    ctx.strokeStyle = '#5e4630'; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(hx - 4 * s, hy + 6 * s); ctx.lineTo(hx + 4 * s, hy - 2 * s); ctx.stroke();
    ctx.fillStyle = '#d8dee2';
    ctx.beginPath();
    ctx.moveTo(hx + 4 * s, hy - 2 * s);
    ctx.lineTo(hx + 20 * s, hy - 18 * s);
    ctx.lineTo(hx + 12 * s, hy + 2 * s);
    ctx.closePath(); ctx.fill();
  } else if (tool === 'sling') {
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 3.5 * s;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.quadraticCurveTo(hx + 20 * s, hy - 22 * s, hx + 26 * s, hy - 6 * s);
    ctx.stroke();
    ctx.fillStyle = '#8a8f96';
    ctx.beginPath(); ctx.arc(hx + 26 * s, hy - 6 * s, 6 * s, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawHeroBody(ctx, hero, cx, baseY, s = 1) {
  // leafy crown / cap / pod peas first (behind-top details after body)
  bodyPath(ctx, hero.shape, cx, baseY, s);
  const grad = ctx.createLinearGradient(cx - 26 * s, baseY - 62 * s, cx + 26 * s, baseY);
  grad.addColorStop(0, shade(hero.body, 1.14));
  grad.addColorStop(0.55, hero.body);
  grad.addColorStop(1, shade(hero.body, 0.78));
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(42,33,24,0.55)';
  ctx.lineWidth = 2.6 * s;
  ctx.stroke();
  // surface detail per shape
  ctx.save();
  bodyPath(ctx, hero.shape, cx, baseY, s);
  ctx.clip();
  if (hero.shape === 'ribbed') {
    ctx.strokeStyle = 'rgba(90,45,10,0.35)';
    ctx.lineWidth = 3 * s;
    for (const ox of [-16, -8, 0, 8, 16]) {
      ctx.beginPath();
      ctx.ellipse(cx + ox * s, baseY - 27 * s, 9 * s, 28 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (hero.shape === 'pod') {
    ctx.fillStyle = 'rgba(46,125,70,0.35)';
    for (const oy of [-44, -30, -16]) {
      ctx.beginPath(); ctx.arc(cx - 2 * s, baseY + oy * s, 9 * s, 0, Math.PI * 2); ctx.fill();
    }
  } else if (hero.shape === 'bulb') {
    ctx.strokeStyle = 'rgba(140,110,70,0.4)';
    ctx.lineWidth = 2.5 * s;
    for (const ox of [-14, -7, 0, 7, 14]) {
      ctx.beginPath();
      ctx.moveTo(cx + ox * 0.3 * s, baseY - 60 * s);
      ctx.quadraticCurveTo(cx + ox * 1.5 * s, baseY - 30 * s, cx + ox * s, baseY - 2 * s);
      ctx.stroke();
    }
  } else if (hero.shape === 'cone' || hero.shape === 'root') {
    ctx.strokeStyle = 'rgba(120,55,10,0.35)';
    ctx.lineWidth = 3 * s;
    for (const [oy, w] of [[-46, 15], [-34, 12], [-22, 8]]) {
      ctx.beginPath(); ctx.moveTo(cx - w * s, baseY + oy * s); ctx.lineTo(cx + w * 0.6 * s, baseY + (oy + 3) * s); ctx.stroke();
    }
  } else if (hero.shape === 'oval') {
    ctx.fillStyle = 'rgba(90,65,35,0.35)';
    for (const [ox, oy] of [[-12, -40], [10, -30], [-6, -16], [14, -46]]) {
      ctx.beginPath(); ctx.arc(cx + ox * s, baseY + oy * s, 2.6 * s, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.fillStyle = 'rgba(255,255,255,0.20)';
  ctx.beginPath(); ctx.ellipse(cx - 11 * s, baseY - 44 * s, 8 * s, 16 * s, 0.35, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // crown / cap / leaves
  if (hero.shape === 'cap') {
    ctx.fillStyle = hero.trim;
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 52 * s, 34 * s, 19 * s, 0, Math.PI, Math.PI * 2);
    ctx.quadraticCurveTo(cx + 30 * s, baseY - 44 * s, cx, baseY - 44 * s);
    ctx.quadraticCurveTo(cx - 30 * s, baseY - 44 * s, cx - 34 * s, baseY - 52 * s);
    ctx.fill();
    ctx.strokeStyle = 'rgba(42,33,24,0.5)'; ctx.lineWidth = 2.4 * s; ctx.stroke();
    ctx.fillStyle = '#f7ecd2';
    for (const [ox, oy, r] of [[-16, -60, 5], [2, -66, 6], [18, -58, 4.5]]) {
      ctx.beginPath(); ctx.arc(cx + ox * s, baseY + oy * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
  } else if (hero.shape === 'leafy' || hero.shape === 'cone' || hero.shape === 'pod' || hero.shape === 'root') {
    for (const [ang, len] of [[-0.7, 26], [-0.25, 32], [0.25, 32], [0.7, 26]]) {
      const tx = cx + Math.sin(ang) * len * s;
      const ty = baseY - 58 * s - Math.cos(ang) * len * 0.72 * s;
      ctx.fillStyle = shade(hero.trim, 1);
      ctx.beginPath();
      ctx.ellipse((cx + tx) / 2, (baseY - 56 * s + ty) / 2, 7 * s, len * 0.52 * s, ang, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(30,70,40,0.45)'; ctx.lineWidth = 1.6 * s; ctx.stroke();
    }
  } else if (hero.shape === 'ribbed' || hero.shape === 'oval' || hero.shape === 'bulb') {
    ctx.strokeStyle = hero.trim;
    ctx.lineWidth = 5 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, baseY - 56 * s);
    ctx.quadraticCurveTo(cx + 4 * s, baseY - 68 * s, cx + 10 * s, baseY - 70 * s);
    ctx.stroke();
  }
  // belt / sash in trim colour
  ctx.fillStyle = hero.trim;
  rr(ctx, cx - 17 * s, baseY - 20 * s, 34 * s, 7 * s, 3 * s);
  ctx.fill();
  ctx.fillStyle = '#f2c14e';
  rr(ctx, cx - 4 * s, baseY - 20 * s, 8 * s, 7 * s, 2 * s);
  ctx.fill();
  drawFace(ctx, cx, baseY - 38 * s, s);
  drawTool(ctx, hero.tool, cx, baseY, s, hero.trim);
}

export function drawPestBody(ctx, pest, cx, baseY, s = 1) {
  const big = pest.boss ? 1.18 : 1;
  s *= big;
  ctx.lineCap = 'round';
  if (pest.shape === 'moth' || pest.shape === 'wasp') {
    ctx.fillStyle = 'rgba(240,235,220,0.75)';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + dir * 26 * s, baseY - 48 * s, 22 * s, 11 * s, dir * -0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(90,70,40,0.4)'; ctx.lineWidth = 1.6 * s; ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx + dir * 22 * s, baseY - 30 * s, 16 * s, 8 * s, dir * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (pest.shape === 'spider' || pest.shape === 'ant' || pest.shape === 'beetle') {
    ctx.strokeStyle = shade(pest.trim, 0.9);
    ctx.lineWidth = 4 * s;
    for (const dir of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const ly = baseY - (14 + i * 13) * s;
        ctx.beginPath();
        ctx.moveTo(cx + dir * 18 * s, ly);
        ctx.lineTo(cx + dir * 34 * s, ly - 12 * s);
        ctx.lineTo(cx + dir * 38 * s, baseY - 2 * s);
        ctx.stroke();
      }
    }
  }
  if (pest.shape === 'cater') {
    for (let i = 3; i >= 0; i--) {
      const ox = (i - 1.5) * 15 * s;
      const oy = Math.sin(i * 1.4) * 4 * s;
      ctx.fillStyle = shade(pest.body, 0.85 + i * 0.09);
      ctx.beginPath(); ctx.arc(cx + ox, baseY - 20 * s + oy, 15 * s, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(42,33,24,0.45)'; ctx.lineWidth = 2.2 * s; ctx.stroke();
      ctx.fillStyle = pest.trim;
      ctx.beginPath(); ctx.arc(cx + ox, baseY - 32 * s + oy, 4 * s, 0, Math.PI * 2); ctx.fill();
    }
    drawFace(ctx, cx + 22 * s, baseY - 24 * s, s * 0.9, { fangs: true, look: -1.5 });
  } else if (pest.shape === 'snail') {
    ctx.fillStyle = shade(pest.body, 1.05);
    ctx.beginPath(); ctx.ellipse(cx + 4 * s, baseY - 13 * s, 30 * s, 13 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(42,33,24,0.45)'; ctx.lineWidth = 2.4 * s; ctx.stroke();
    ctx.fillStyle = pest.trim;
    ctx.beginPath(); ctx.arc(cx - 8 * s, baseY - 34 * s, 24 * s, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = shade(pest.trim, 0.6); ctx.lineWidth = 3 * s;
    for (const r of [17, 11, 5.5]) {
      ctx.beginPath(); ctx.arc(cx - 8 * s, baseY - 34 * s, r * s, 0.4, Math.PI * 1.9); ctx.stroke();
    }
    ctx.strokeStyle = shade(pest.body, 0.8); ctx.lineWidth = 3.5 * s;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + 26 * s, baseY - 22 * s);
      ctx.lineTo(cx + (30 + dir * 5) * s, baseY - 42 * s);
      ctx.stroke();
      ctx.fillStyle = '#2a2118';
      ctx.beginPath(); ctx.arc(cx + (30 + dir * 5) * s, baseY - 44 * s, 3.4 * s, 0, Math.PI * 2); ctx.fill();
    }
    drawFace(ctx, cx + 24 * s, baseY - 18 * s, s * 0.8, { fangs: true, look: -1.5 });
  } else if (pest.shape === 'slug') {
    ctx.fillStyle = pest.body;
    ctx.beginPath();
    ctx.moveTo(cx - 32 * s, baseY - 2 * s);
    ctx.quadraticCurveTo(cx - 30 * s, baseY - 34 * s, cx - 2 * s, baseY - 38 * s);
    ctx.quadraticCurveTo(cx + 26 * s, baseY - 40 * s, cx + 30 * s, baseY - 20 * s);
    ctx.quadraticCurveTo(cx + 32 * s, baseY - 4 * s, cx + 18 * s, baseY - 2 * s);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(42,33,24,0.45)'; ctx.lineWidth = 2.4 * s; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath(); ctx.ellipse(cx - 8 * s, baseY - 30 * s, 16 * s, 6 * s, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = shade(pest.body, 0.75); ctx.lineWidth = 3.5 * s;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + 22 * s, baseY - 34 * s);
      ctx.lineTo(cx + (26 + dir * 6) * s, baseY - 52 * s);
      ctx.stroke();
      ctx.fillStyle = '#2a2118';
      ctx.beginPath(); ctx.arc(cx + (26 + dir * 6) * s, baseY - 54 * s, 3.4 * s, 0, Math.PI * 2); ctx.fill();
    }
    drawFace(ctx, cx + 14 * s, baseY - 22 * s, s * 0.9, { fangs: true, look: -1.5 });
  } else {
    // beetle / ant / spider / moth / wasp: armoured oval body
    const grad = ctx.createLinearGradient(cx - 26 * s, baseY - 62 * s, cx + 26 * s, baseY);
    grad.addColorStop(0, shade(pest.body, 1.18));
    grad.addColorStop(0.55, pest.body);
    grad.addColorStop(1, shade(pest.body, 0.72));
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.ellipse(cx, baseY - 30 * s, 27 * s, 31 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(42,33,24,0.55)'; ctx.lineWidth = 2.6 * s; ctx.stroke();
    ctx.save();
    ctx.beginPath(); ctx.ellipse(cx, baseY - 30 * s, 27 * s, 31 * s, 0, 0, Math.PI * 2); ctx.clip();
    if (pest.shape === 'wasp') {
      ctx.fillStyle = pest.trim;
      for (const oy of [-46, -32, -18]) ctx.fillRect(cx - 28 * s, baseY + oy * s, 56 * s, 7 * s);
    } else if (pest.shape === 'beetle') {
      ctx.strokeStyle = 'rgba(20,16,30,0.5)'; ctx.lineWidth = 3 * s;
      ctx.beginPath(); ctx.moveTo(cx, baseY - 60 * s); ctx.lineTo(cx, baseY - 2 * s); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.ellipse(cx - 12 * s, baseY - 44 * s, 7 * s, 14 * s, 0.3, 0, Math.PI * 2); ctx.fill();
    } else if (pest.shape === 'moth') {
      ctx.fillStyle = pest.trim;
      for (const [ox, oy] of [[-12, -42], [12, -42], [0, -24]]) {
        ctx.beginPath(); ctx.arc(cx + ox * s, baseY + oy * s, 5 * s, 0, Math.PI * 2); ctx.fill();
      }
    } else if (pest.shape === 'spider') {
      ctx.fillStyle = pest.trim;
      ctx.beginPath(); ctx.arc(cx, baseY - 30 * s, 9 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath(); ctx.arc(cx - 3 * s, baseY - 34 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    // antennae / horns
    ctx.strokeStyle = shade(pest.trim, 0.85);
    ctx.lineWidth = 3.5 * s;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + dir * 8 * s, baseY - 58 * s);
      ctx.quadraticCurveTo(cx + dir * 20 * s, baseY - 74 * s, cx + dir * 26 * s, baseY - 68 * s);
      ctx.stroke();
      ctx.fillStyle = pest.trim;
      ctx.beginPath(); ctx.arc(cx + dir * 26 * s, baseY - 68 * s, 4 * s, 0, Math.PI * 2); ctx.fill();
    }
    drawFace(ctx, cx, baseY - 36 * s, s, { fangs: true, eyeColor: '#7a1410', look: -1.5 });
  }
  if (pest.boss) {
    // crown of thorns: boss identity at a glance
    ctx.fillStyle = '#f2c14e';
    const cyTop = baseY - 74 * s;
    ctx.beginPath();
    ctx.moveTo(cx - 18 * s, cyTop + 10 * s);
    ctx.lineTo(cx - 18 * s, cyTop - 6 * s);
    ctx.lineTo(cx - 9 * s, cyTop + 3 * s);
    ctx.lineTo(cx, cyTop - 10 * s);
    ctx.lineTo(cx + 9 * s, cyTop + 3 * s);
    ctx.lineTo(cx + 18 * s, cyTop - 6 * s);
    ctx.lineTo(cx + 18 * s, cyTop + 10 * s);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120,80,10,0.7)'; ctx.lineWidth = 2 * s; ctx.stroke();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath(); ctx.arc(cx, cyTop + 4 * s, 3.6 * s, 0, Math.PI * 2); ctx.fill();
  }
}

// Portrait bust for turn order, forecast and squad cards.
export function drawPortrait(ctx, unit, x, y, size, ringColor) {
  ctx.save();
  ctx.fillStyle = PALETTE.cream;
  rr(ctx, x, y, size, size, size * 0.22); ctx.fill();
  ctx.strokeStyle = ringColor || 'rgba(42,33,24,0.35)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  rr(ctx, x + 2, y + 2, size - 4, size - 4, size * 0.2);
  ctx.clip();
  const grad = ctx.createLinearGradient(x, y, x, y + size);
  grad.addColorStop(0, '#cfe3b8');
  grad.addColorStop(1, '#9ab87a');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, size, size);
  const s = size / 86;
  if (unit.side === 'pest' || unit.boss || unit.weakThorns || unit.weakPond) {
    drawPestBody(ctx, unit, x + size / 2, y + size + 6 * s, s * 1.05);
  } else {
    drawHeroBody(ctx, unit, x + size / 2, y + size + 8 * s, s * 1.05);
  }
  ctx.restore();
}

export function drawUnitOnBoard(ctx, unit, view = {}) {
  const { cx, cy } = tileCenter(unit.x, unit.y);
  const baseY = cy + 34;
  // soft shadow
  ctx.fillStyle = 'rgba(30,25,15,0.30)';
  ctx.beginPath(); ctx.ellipse(cx, baseY + 3, 30, 9, 0, 0, Math.PI * 2); ctx.fill();
  if (view.selected) {
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(cx, baseY + 3, 36, 12, 0, 0, Math.PI * 2); ctx.stroke();
  }
  if (unit.acted && unit.side === 'hero') ctx.globalAlpha = 0.55;
  if (unit.side === 'hero') drawHeroBody(ctx, unit, cx, baseY, 1.02);
  else drawPestBody(ctx, unit, cx, baseY, 1.02);
  ctx.globalAlpha = 1;
  // HP bar with number
  const bw = 56, bx = cx - bw / 2, by = baseY + 8;
  ctx.fillStyle = 'rgba(20,16,10,0.75)';
  rr(ctx, bx - 2, by - 2, bw + 4, 15, 5); ctx.fill();
  const frac = Math.max(0, unit.hp / unit.maxHp);
  ctx.fillStyle = unit.side === 'hero' ? '#69c455' : (unit.boss ? '#e4572e' : '#d94f3d');
  if (frac > 0) { rr(ctx, bx, by, bw * frac, 11, 4); ctx.fill(); }
  text(ctx, `${unit.hp}`, cx, by + 6, 12, '#fff', 'center', 900);
  if (unit.shield > 0) {
    ctx.fillStyle = PALETTE.blue;
    rr(ctx, cx + 22, by - 4, 24, 15, 5); ctx.fill();
    text(ctx, `+${unit.shield}`, cx + 34, by + 4, 11, '#fff', 'center', 900);
  }
  if (unit.marked > 0) {
    ctx.fillStyle = PALETTE.purple;
    ctx.save();
    ctx.translate(cx - 30, cy - 34);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-7, -7, 14, 14);
    ctx.restore();
    text(ctx, `${unit.marked}`, cx - 30, cy - 33, 11, '#fff', 'center', 900);
  }
  if (unit.rooted > 0) {
    ctx.strokeStyle = '#2e7d46';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(cx, baseY - 4, 30, 10, 0, 0, Math.PI * 2); ctx.stroke();
  }
}
