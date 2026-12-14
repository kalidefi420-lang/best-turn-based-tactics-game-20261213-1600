// Sproutguard v3 — maps.js
// 24 campaign stages across 4 biomes (meadow, shrine dusk, pondworks,
// autumn beds), a boss every sixth stage. Every layout is a 12x9 bed
// built around hazard lanes: thorn beds and ponds sit where a good shove
// angle ends, hedges and raised beds sit where the shover wants to stand.
// Objectives rotate: protect the sprouts, defend the shrine, rout the
// pests before the round limit. Ascension tiers replay the campaign
// harder (see save.js ascensionPestScale).

import { GLYPH_TO_TERRAIN, boardCols, boardRows } from './terrain.js';

export const stageCount = 24;
export const biomeCount = 4;

export const BIOMES = [
  { id: 'meadow',    name: 'MEADOW BEDS',  grassA: '#74b657', grassB: '#63a34a', frame: '#123d24' },
  { id: 'dusk',      name: 'SHRINE DUSK',  grassA: '#86985a', grassB: '#75864c', frame: '#2a2140' },
  { id: 'pondworks', name: 'PONDWORKS',    grassA: '#66ab78', grassB: '#579a67', frame: '#0f3440' },
  { id: 'autumn',    name: 'AUTUMN BEDS',  grassA: '#a8944e', grassB: '#968442', frame: '#3d2412' },
];

// Glyphs: . grass  T thorns+4  P pond+3  W wall+2  H hedge cover
//         ^ high ground  S sprout  R shrine
export const LAYOUTS = {
  meadow: [
    '..H...T.P...',
    'S..T.H.P.T..',
    '..^H..P..W..',
    '.T..T.P..T..',
    'S.H..^.TT...',
    '..P.H...T...',
    '..^..T..W...',
    'S..H.T.P....',
    '.T..T...P.T.',
  ],
  dusk: [
    '..H..P..T...',
    'S...H...P.T.',
    '...^..T...W.',
    '..P....TT...',
    '.R...^.TT...',
    '..H....P..T.',
    '...^..W.....',
    'S....T...P..',
    '....P..T....',
  ],
  pondworks: [
    '..P..H..P...',
    'S..P....T...',
    '...^P..W....',
    '..H..PP..T..',
    'S....^.PT...',
    '...P....W...',
    '..^..H..P...',
    'S...T...P...',
    '....P..T....',
  ],
  autumn: [
    '...H..T..W..',
    'S....H..T...',
    '..^....P..T.',
    '....TT....H.',
    'S....^.TT...',
    '..H.....P...',
    '...^..W..T..',
    'S...T....P..',
    '....H..T....',
  ],
};

export const STAGE_NAMES = [
  'First Sprouts', 'Aphid Weather', 'The Thorn Lesson', 'Pond Angles',
  'Hedge Maze', 'MOTHER GNAW', 'Dusk Patrol', 'Shrine Bells',
  'Bait and Shove', 'Wasp Season', 'Deep Beds', 'ELDER SLUG',
  'Pondworks Gate', 'Snail Traffic', 'High Ground', 'Spitter Crossfire',
  'The Long Haft', 'QUEEN WASP', 'Autumn Beds', 'Locust Rumour',
  'Wall Slam School', 'Barbed Harvest', 'Last Sprouts', 'KING LOCUST',
];

const PEST_WAVES = [
  ['aphid', 'aphid', 'mite', 'slug'],
  ['aphid', 'wasp', 'mite', 'cater', 'slug'],
  ['gnaw', 'aphid', 'wasp', 'cater', 'mite'],
  ['spitter', 'slug', 'aphid', 'hopper', 'wasp'],
  ['beetle', 'gnaw', 'moth', 'aphid', 'tick', 'cater'],
  ['mother-gnaw', 'aphid', 'wasp', 'slug', 'cater', 'mite'],
  ['moth', 'aphid', 'hopper', 'spitter', 'gnaw'],
  ['snail', 'wasp', 'aphid', 'beetle', 'mite'],
  ['gnaw', 'tick', 'hopper', 'cater', 'spitter', 'aphid'],
  ['wasp', 'wasp', 'moth', 'aphid', 'slug'],
  ['beetle', 'beetle', 'gnaw', 'spitter', 'hopper', 'tick'],
  ['elder-slug', 'aphid', 'spitter', 'gnaw', 'wasp'],
  ['hopper', 'moth', 'aphid', 'snail', 'tick'],
  ['snail', 'slug', 'beetle', 'aphid', 'spitter'],
  ['gnaw', 'hopper', 'wasp', 'moth', 'cater', 'mite'],
  ['spitter', 'spitter', 'beetle', 'aphid', 'hopper'],
  ['tick', 'gnaw', 'moth', 'wasp', 'snail', 'aphid'],
  ['queen-wasp', 'wasp', 'aphid', 'hopper', 'moth'],
  ['cater', 'beetle', 'gnaw', 'aphid', 'tick', 'slug'],
  ['hopper', 'hopper', 'moth', 'spitter', 'gnaw'],
  ['beetle', 'snail', 'gnaw', 'wasp', 'aphid', 'tick'],
  ['gnaw', 'beetle', 'hopper', 'moth', 'spitter', 'cater'],
  ['wasp', 'tick', 'hopper', 'beetle', 'aphid', 'moth'],
  ['king-locust', 'hopper', 'wasp', 'gnaw', 'aphid', 'spitter'],
];

const HERO_SPAWNS = [{ x: 2, y: 2 }, { x: 2, y: 4 }, { x: 2, y: 6 }, { x: 3, y: 4 }];
const PEST_SPAWNS = [
  { x: 9, y: 4 }, { x: 10, y: 2 }, { x: 10, y: 6 }, { x: 8, y: 1 },
  { x: 8, y: 7 }, { x: 11, y: 4 }, { x: 9, y: 0 }, { x: 9, y: 8 },
];

export function isBossStage(index) {
  return (index + 1) % 6 === 0;
}

export function stageObjective(index, biomeId) {
  if (biomeId === 'dusk') return 'DEFEND THE SHRINE';
  if (index % 3 === 2) return 'ROUT ALL PESTS';
  return 'PROTECT 3 SPROUTS';
}

// Build one stage definition: parsed terrain grid, spawn points,
// sprout/shrine positions with HP, objective, round limit.
export function buildStage(index, ascension) {
  const biome = BIOMES[Math.floor(index / 6) % biomeCount];
  const rows = LAYOUTS[biome.id];
  const grid = [];
  const sprouts = [];
  let shrine = null;
  for (let y = 0; y < boardRows; y++) {
    const row = [];
    for (let x = 0; x < boardCols; x++) {
      const key = GLYPH_TO_TERRAIN[rows[y][x]] || 'grass';
      row.push(key);
      if (key === 'sprout') sprouts.push({ x, y, hp: 12, maxHp: 12 });
      if (key === 'shrine') shrine = { x, y, hp: 30, maxHp: 30 };
    }
    grid.push(row);
  }
  const wave = PEST_WAVES[index % stageCount];
  return {
    index,
    name: STAGE_NAMES[index % stageCount],
    biome,
    grid,
    sprouts,
    shrine,
    heroSpawns: HERO_SPAWNS,
    pestSpawns: wave.map((kindId, i) => ({ kindId, ...PEST_SPAWNS[i % PEST_SPAWNS.length] })),
    objective: stageObjective(index, biome.id),
    roundLimit: isBossStage(index) ? 9 : 8,
    bossStage: isBossStage(index),
    ascension: ascension || 0,
  };
}

export function campaignProgressLabel(campaign) {
  return 'STAGE ' + (campaign.stageIndex + 1) + '/' + stageCount
    + ' · ASCENSION ' + (campaign.ascensionTier || 0);
}
