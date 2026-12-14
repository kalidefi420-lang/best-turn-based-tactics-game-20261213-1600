// maps.js — thirty campaign stages across five garden biomes. Six hand-laid
// bed plans rotate with biome dressing; pest squads scale by stage and a
// boss guards every fifth bed. Stage 24, the Thornwall Shrine, is the
// hand-tuned boss bed the whole run builds toward.

import { GLYPH_TO_TERRAIN } from './terrain.js';
import { BOSS_IDS } from './enemies.js';

export const BIOMES = [
  { name: 'Kitchen Beds', soil: '#8a6844', soilAlt: '#7d5f3d', bed: '#a67c52', accent: '#69b455' },
  { name: 'Pond Terraces', soil: '#7d6a4a', soilAlt: '#71603f', bed: '#9a855c', accent: '#4a9eB8' },
  { name: 'Hedge Maze', soil: '#6e5c40', soilAlt: '#635338', bed: '#8a7550', accent: '#2e7d46' },
  { name: 'Thornwall', soil: '#75553e', soilAlt: '#6a4d37', bed: '#93704e', accent: '#a63d5c' },
  { name: 'Shrine Garden', soil: '#83643f', soilAlt: '#775a38', bed: '#a37d50', accent: '#f2c14e' },
];

// 9x7 bed plans. . soil  ^ high bed  T thorns  ~ pond  # hedge  W stone
// S sprout  * shrine
export const BED_PLANS = [
  [
    '....S....',
    '.^^...TT.',
    '..#...#..',
    '.S..*..S.',
    '..#...#..',
    '.TT...^^.',
    '....S....',
  ],
  [
    '..S...S..',
    '.~~...~~.',
    '..#^^^#..',
    '....*....',
    '.TT...TT.',
    '..#...#..',
    '..S...S..',
  ],
  [
    '.S..#..S.',
    '..T...T..',
    '.#..^..#.',
    '...S*S...',
    '.#..^..#.',
    '..T...T..',
    '.S..#..S.',
  ],
  [
    '....S....',
    '.WW...WW.',
    '..TT.TT..',
    '.S..*..S.',
    '..~~.~~..',
    '.^^...^^.',
    '....S....',
  ],
  [
    '..#...#..',
    '.S.TTT.S.',
    '...#.#...',
    '.^^.*.^^.',
    '...#.#...',
    '.S.~~~.S.',
    '..#...#..',
  ],
  [
    '.S.....S.',
    '..^^.^^..',
    '.T..#..T.',
    '...S*S...',
    '.T..#..T.',
    '..~~.~~..',
    '.S.....S.',
  ],
];

// Stage 24: the Thornwall Shrine. A thorn channel runs east of the shrine
// so a chain shove can carry a whole pest line into the brambles.
export const THORNWALL_SHRINE = [
  '..S...#..',
  '.^^..#T..',
  '....#TT..',
  '.S..*TTT.',
  '....#TT..',
  '.^^..#T..',
  '..S...#..',
];

const STAGE_NAMES = [
  'First Furrows', 'Aphid Dawn', 'The Wet Corner', 'Hedge Lesson', 'VEXA Stirs',
  'Pond Steps', 'Snail Pace', 'Bramble Rows', 'Wasp Weather', 'MIRE Rises',
  'Maze of Hedges', 'Earwig Alley', 'High Beds', 'Grub Hollow', 'HORNFALL',
  'Thornwall Gate', 'Slick Stones', 'Locust Wind', 'Spider Hedge', 'SILK Descends',
  'Shrine Approach', 'Current Affairs', 'The Long Bed', 'Thornwall Shrine', 'GNAW Below',
  'Ember Beds', 'Queen Weather', 'Last Terraces', 'The Deep Garden', 'VESPER, Final Queen',
];

const PEST_POOLS = [
  ['aphid', 'aphid', 'mite', 'beetle'],
  ['aphid', 'snail', 'cater', 'mite', 'beetle'],
  ['slug', 'aphid', 'wasp', 'ant', 'snail'],
  ['beetle', 'earwig', 'aphid', 'moth', 'cater'],
  ['wasp', 'ant', 'locust', 'spider', 'weevil', 'grub'],
];

export const ASCENSION_TIERS = [
  { tier: 0, name: 'Garden', blurb: 'The beds as they were.' },
  { tier: 1, name: 'Overgrown', blurb: 'Pests +2 HP.' },
  { tier: 2, name: 'Thornwild', blurb: 'Pests +4 HP, bosses +8.' },
  { tier: 3, name: 'Blight', blurb: 'Pests hit +1 harder.' },
  { tier: 4, name: 'Horde', blurb: 'One extra pest per bed.' },
  { tier: 5, name: 'Thornmother', blurb: 'Everything, all at once.' },
];

export function ascensionTier(n) {
  return ASCENSION_TIERS[Math.max(0, Math.min(5, n))];
}

function planForStage(stageIndex) {
  if (stageIndex === 23) return THORNWALL_SHRINE;
  return BED_PLANS[stageIndex % BED_PLANS.length];
}

export function stageDef(stageIndex) {
  const biome = BIOMES[Math.floor(stageIndex / 6) % BIOMES.length];
  const isBoss = (stageIndex + 1) % 5 === 0 || stageIndex === 23;
  const pool = PEST_POOLS[Math.min(PEST_POOLS.length - 1, Math.floor(stageIndex / 6))];
  const pestCount = 4 + Math.floor(stageIndex / 4);
  const pests = [];
  for (let i = 0; i < pestCount; i++) pests.push(pool[(i * 2 + stageIndex) % pool.length]);
  if (isBoss) pests.push(BOSS_IDS[Math.floor(stageIndex / 5) % BOSS_IDS.length]);
  return {
    index: stageIndex,
    number: stageIndex + 1,
    name: STAGE_NAMES[stageIndex],
    biome,
    plan: planForStage(stageIndex),
    pests,
    isBoss,
    objective: isBoss ? 'Slay the boss. Guard the sprouts.' : 'Clear the bed. Guard the sprouts.',
  };
}

export const STAGES = Array.from({ length: 30 }, (_, i) => stageDef(i));

export function stageCount() { return STAGES.length; }

export function buildBoard(stageIndex) {
  const def = stageDef(stageIndex);
  const tiles = def.plan.map((row) => [...row].map((g) => GLYPH_TO_TERRAIN[g] || 'soil'));
  const sprouts = [];
  tiles.forEach((row, y) => row.forEach((kind, x) => {
    if (kind === 'sprout') sprouts.push({ x, y, hp: 4, maxHp: 4 });
  }));
  return { cols: 9, rows: 7, tiles, sprouts, def };
}

// Deterministic spawn slots: heroes west, pests east, skipping blocked tiles.
export function spawnSlots(board, side, count) {
  const slots = [];
  const cols = side === 'hero' ? [0, 1, 0, 1, 0, 1] : [8, 7, 8, 7, 8, 7, 6, 8];
  const rows = [3, 2, 4, 1, 5, 0, 6, 3];
  for (let i = 0; i < cols.length && slots.length < count; i++) {
    const x = cols[i], y = rows[i % rows.length];
    const kind = board.tiles[y][x];
    if ((kind === 'soil' || kind === 'high') && !slots.some((s) => s.x === x && s.y === y)) {
      slots.push({ x, y });
    }
  }
  for (let y = 0; y < board.rows && slots.length < count; y++) {
    for (let x = 0; x < board.cols && slots.length < count; x++) {
      const kind = board.tiles[y][x];
      if ((kind === 'soil' || kind === 'high') && !slots.some((s) => s.x === x && s.y === y)) {
        slots.push({ x, y });
      }
    }
  }
  return slots;
}
