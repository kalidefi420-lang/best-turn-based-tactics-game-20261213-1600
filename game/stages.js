// Sproutguard v5 — thirty stages across five biomes, ascension 0-5. Boards are
// seeded layouts: thorn clusters, ponds, hedges, high beds, three sprouts and
// (from stage 10) the shrine — the fourth sprout you must also keep alive.
'use strict';
const BIOMES = ['thornwall', 'pondside', 'hedgerow', 'drybeds', 'shrine'];
const STAGE_NAMES = [
  'First Furrow', 'Aphid Lane', 'Pond Edge', 'Hedge Gap', 'Mother Gnaw\'s Bed',
  'Slug Crossing', 'Thorn Funnel', 'High Beds', 'Wasp Hollow', 'King Slug\'s Deep',
  'Shrine Steps', 'Barbed Rows', 'Current Channel', 'Pin Garden', 'Queen Wasp\'s Crown',
  'Dry Beds West', 'Chain Alley', 'Body-Block Bridge', 'Locust Drift', 'Locust Prime',
  'Root Cellar Mouth', 'Briar Maze', 'Flood Rows', 'Shrine Approach', 'The Borer\'s Tunnel',
  'Fourth Sprout Gate', 'Phase Window', 'Crit Garden', 'Last Funnel', 'VEXA, Thorn Eater',
];
function seededRandom(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const GRID_W = 10, GRID_H = 8;
function buildStageLayout(stageIndex, ascensionTier) {
  const rnd = seededRandom(1234 + stageIndex * 7919 + ascensionTier * 104729);
  const tiles = [];
  for (let y = 0; y < GRID_H; y++) for (let x = 0; x < GRID_W; x++) {
    const r = rnd();
    let t = 'soil';
    if (r < 0.16) t = 'thorns'; else if (r < 0.23) t = 'pond';
    else if (r < 0.30) t = 'hedge'; else if (r < 0.36) t = 'high';
    else if (r < 0.40) t = 'wall';
    tiles.push({ x, y, type: t });
  }
  const at = (x, y) => tiles[y * GRID_W + x];
  // Sprouts on the west edge, shrine behind them: perfect protection lane.
  const sprouts = [{ x: 0, y: 1 }, { x: 0, y: 4 }, { x: 0, y: 6 }];
  sprouts.forEach(s => { at(s.x, s.y).type = 'sprout'; });
  const shrine = stageIndex >= 9 ? { x: 0, y: 3 } : null;
  if (shrine) at(shrine.x, shrine.y).type = 'shrine';
  // Hero deployment column stays clear soil; funnel thorns guard the lanes.
  for (let y = 0; y < GRID_H; y++) if (at(2, y).type !== 'sprout') at(2, y).type = 'soil';
  [[4, 1], [4, 4], [4, 6], [6, 3], [7, 5]].forEach(([x, y]) => { at(x, y).type = 'thorns'; });
  const pestCount = 5 + Math.floor(stageIndex / 3) + ascensionTier;
  const pests = [];
  for (let i = 0; i < pestCount; i++) {
    const kind = pestKinds[Math.floor(rnd() * Math.min(pestKinds.length, 6 + stageIndex))];
    pests.push({ kindId: kind.id, x: 6 + Math.floor(rnd() * 4), y: Math.floor(rnd() * GRID_H) });
  }
  const bossStage = (stageIndex + 1) % 5 === 0;
  if (bossStage) {
    const boss = bossKinds[Math.min(bossKinds.length - 1, Math.floor(stageIndex / 5))];
    pests.push({ kindId: boss.id, x: 7, y: 3 });
  }
  return { tiles, sprouts, shrine, pests, bossStage };
}
const stageBook = STAGE_NAMES.map((name, i) => ({
  index: i, name, biome: BIOMES[Math.floor(i / 6)], rounds: 9,
  parRounds: 5, bossStage: (i + 1) % 5 === 0,
}));
const ascensionTiers = [
  { tier: 0, name: 'SEEDLING', pestHp: 0, pestAtk: 0 },
  { tier: 1, name: 'SPROUTING', pestHp: 2, pestAtk: 0 },
  { tier: 2, name: 'THORNWILD', pestHp: 4, pestAtk: 1 },
  { tier: 3, name: 'BARBED', pestHp: 6, pestAtk: 1 },
  { tier: 4, name: 'IRON GARDEN', pestHp: 8, pestAtk: 2 },
  { tier: 5, name: 'THORN EATER', pestHp: 11, pestAtk: 2 },
];
const ascensionTier = n => ascensionTiers[Math.max(0, Math.min(5, n))];
