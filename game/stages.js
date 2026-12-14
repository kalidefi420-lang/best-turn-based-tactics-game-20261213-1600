// Sproutguard campaign: 24 stages across 6 garden biomes, ascension 0-5.
// Objectives rotate protect-the-sprouts / defend-the-shrine / rout-the-pests.
// Every 6th stage is a boss stage; the boss is always weak to thorns.
import { emptyBoard, BOARD_COLS_12, BOARD_ROWS_9 } from './terrain.js';

export const STAGE_COUNT_24 = 24;
export const BIOME_COUNT_6 = 6;
export const ASCENSION_MAX_5 = 5;
export const ROUND_LIMIT_9 = 9;

export const BIOMES = [
  { name: 'THORN BEDS',       tint: '#7fae5f', feature: 'thorn' },
  { name: 'POND TERRACES',    tint: '#74a868', feature: 'pond' },
  { name: 'HEDGE MAZE',       tint: '#6d9c5c', feature: 'hedge' },
  { name: 'STONE WALLS',      tint: '#82a866', feature: 'wall' },
  { name: 'SHRINE STEPS',     tint: '#79a75e', feature: 'high' },
  { name: "MOTHER'S HOLLOW",  tint: '#6f9a58', feature: 'thorn' },
];
const BOSS_ORDER = ['mother_gnaw', 'elder_slug', 'wasp_queen', 'locust_king'];
const PEST_POOL = ['aphid','mite','sluggo','wasp','cater','gnaw','spitter','beetle',
  'hopper','moth','tick','ant','snail','fly','weevil','borer'];

export function ascensionTier(level) {
  return { level, pestHp: level * 2, pestAtk: Math.floor(level / 2), label: 'ASCENSION ' + level };
}
export function stageObjective(stage) {
  if (stage.boss) return 'SHOVE THE BOSS INTO THORNS';
  return ['PROTECT 3 SPROUTS', 'DEFEND THE SHRINE', 'ROUT THE PESTS'][stage.index % 3];
}
export function campaignMap24Stages() { return STAGES; }

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function buildStage(index) {
  const biome = BIOMES[Math.floor(index / 4)];
  const boss = index % 6 === 5 ? BOSS_ORDER[Math.floor(index / 6)] : null;
  const pestCount = Math.min(6 + Math.floor(index / 2), 12);
  const pests = [];
  for (let i = 0; i < pestCount; i++) pests.push(PEST_POOL[(index * 3 + i * 5) % PEST_POOL.length]);
  if (boss) pests.unshift(boss);
  return {
    index, biome: biome.name, tint: biome.tint, feature: biome.feature,
    name: biome.name + ' ' + (index % 4 + 1), boss, pests,
    roundLimit: ROUND_LIMIT_9, sprouts: 3, shrine: index % 3 === 1,
  };
}
export const STAGES = Array.from({ length: STAGE_COUNT_24 }, (_, i) => buildStage(i));

// Deterministic hand-feel layout: hazards in clusters the shove lanes point at,
// sprouts down the west edge, heroes mid-board, pests to the east.
export function layoutForStage(stage) {
  const rnd = seededRandom(1234 + stage.index * 777);
  const board = emptyBoard();
  const scatter = (key, n) => {
    let placed = 0, guard = 0;
    while (placed < n && guard++ < 200) {
      const x = 2 + Math.floor(rnd() * (BOARD_COLS_12 - 3));
      const y = Math.floor(rnd() * BOARD_ROWS_9);
      if (board[y][x] === 'plain') { board[y][x] = key; placed++; }
    }
  };
  scatter('thorn', 7); scatter('pond', 4); scatter('wall', 3);
  scatter('hedge', 4); scatter('high', 3);
  if (stage.feature !== 'thorn') scatter(stage.feature, 3);
  return board;
}
export function heroStartTiles() { return [[4, 4], [2, 2], [5, 5], [3, 6]]; }
export function sproutTiles() { return [[0, 1], [0, 4], [0, 7]]; }
export function pestStartTiles(count) {
  const tiles = [];
  for (let i = 0; i < count; i++) tiles.push([8 + (i % 4), (i * 2 + 1) % BOARD_ROWS_9]);
  return tiles;
}
