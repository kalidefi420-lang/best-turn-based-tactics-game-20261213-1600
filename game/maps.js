// Sproutguard v2 — twenty-four campaign stages across four biomes.
// Each stage declares its objective (rout / defend sprouts / defend shrine /
// survive), round limit, pest roster and biome; buildStageMap lays terrain
// deterministically from the stage seed so every run of a stage is identical.

import { GRID_W, GRID_H } from './terrain.js';

export const STAGE_COUNT = 24;
export const BIOME_COUNT = 4;

export const BIOMES = [
  { id: 'allotment', name: 'SUNNY ALLOTMENT', sky: '#8fd0ff', soilA: '#7ec850', soilB: '#6db83f', frame: '#123d24' },
  { id: 'pondside',  name: 'PONDSIDE SHRINE', sky: '#7fd4d9', soilA: '#5fb878', soilB: '#4da567', frame: '#0e3540' },
  { id: 'orchard',   name: 'DUSK ORCHARD',    sky: '#f2b879', soilA: '#8fbf4d', soilB: '#7aa93e', frame: '#3a2a14' },
  { id: 'glasshouse', name: 'GLASSHOUSE',     sky: '#bfe8d8', soilA: '#69c24a', soilB: '#57ab3c', frame: '#173b2a' },
];

export function biomeById(id) { return BIOMES.find((b) => b.id === id); }
export function stageByNumber(n) { return STAGES[(n - 1) % STAGE_COUNT]; }
export function isBossStage(n) { return n % 6 === 0; }
export function ascensionTier(cleared) { return Math.min(10, Math.floor(cleared / STAGE_COUNT)); }
export function dailySeedString(date) {
  return `sproutguard-${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

// objective: rout | sprouts | shrine | survive — pests list is the roster.
export const STAGES = [
  { n: 1,  name: 'FIRST SPROUTS',    biome: 'allotment', objective: 'sprouts', rounds: 8,  pests: ['gnaw', 'aphid', 'sluggo', 'gnaw'] },
  { n: 2,  name: 'THORN LESSON',     biome: 'allotment', objective: 'rout',    rounds: 9,  pests: ['gnaw', 'cater', 'aphid', 'sluggo', 'gnaw'] },
  { n: 3,  name: 'HEDGE AMBUSH',     biome: 'allotment', objective: 'sprouts', rounds: 8,  pests: ['mite', 'gnaw', 'cater', 'aphid', 'sluggo'] },
  { n: 4,  name: 'POND PATROL',      biome: 'pondside',  objective: 'rout',    rounds: 8,  pests: ['sluggo', 'spitter', 'gnaw', 'cater', 'aphid', 'mite'] },
  { n: 5,  name: 'RAISED BEDS',      biome: 'allotment', objective: 'sprouts', rounds: 8,  pests: ['snail', 'gnaw', 'earwig', 'cater', 'aphid', 'sluggo'] },
  { n: 6,  name: 'MOTHER GNAW',      biome: 'pondside',  objective: 'shrine',  rounds: 9,  pests: ['mother', 'gnaw', 'aphid', 'spitter', 'cater'] },
  { n: 7,  name: 'ORCHARD WALLS',    biome: 'orchard',   objective: 'rout',    rounds: 8,  pests: ['borer', 'wasp', 'gnaw', 'earwig', 'mite', 'cater'] },
  { n: 8,  name: 'LOCUST WEATHER',   biome: 'orchard',   objective: 'survive', rounds: 6,  pests: ['locust', 'locust', 'aphid', 'wasp', 'gnaw', 'mite'] },
  { n: 9,  name: 'MOLE TUNNELS',     biome: 'allotment', objective: 'sprouts', rounds: 8,  pests: ['mole', 'gnaw', 'sluggo', 'earwig', 'cater', 'spitter'] },
  { n: 10, name: 'SHRINE OF RAIN',   biome: 'pondside',  objective: 'shrine',  rounds: 9,  pests: ['borer', 'spitter', 'snail', 'wasp', 'gnaw', 'aphid'] },
  { n: 11, name: 'GLASS ROOF',       biome: 'glasshouse', objective: 'rout',   rounds: 8,  pests: ['earwig', 'mite', 'wasp', 'borer', 'cater', 'gnaw'] },
  { n: 12, name: 'THE SLIME KING',   biome: 'pondside',  objective: 'shrine',  rounds: 9,  pests: ['slimeking', 'sluggo', 'sluggo', 'spitter', 'snail'] },
  { n: 13, name: 'THORN MAZE',       biome: 'orchard',   objective: 'sprouts', rounds: 8,  pests: ['mole', 'earwig', 'wasp', 'gnaw', 'locust', 'cater'] },
  { n: 14, name: 'HIGH GROUND',      biome: 'glasshouse', objective: 'rout',   rounds: 8,  pests: ['spitter', 'wasp', 'borer', 'mite', 'earwig', 'gnaw'] },
  { n: 15, name: 'SPROUT SIEGE',     biome: 'allotment', objective: 'survive', rounds: 7,  pests: ['gnaw', 'cater', 'locust', 'sluggo', 'aphid', 'earwig', 'mite'] },
  { n: 16, name: 'POND OF TEETH',    biome: 'pondside',  objective: 'sprouts', rounds: 8,  pests: ['snail', 'spitter', 'mole', 'wasp', 'borer', 'gnaw'] },
  { n: 17, name: 'DUSK HARVEST',     biome: 'orchard',   objective: 'rout',    rounds: 8,  pests: ['locust', 'borer', 'earwig', 'wasp', 'mole', 'cater'] },
  { n: 18, name: 'HORNET QUEEN',     biome: 'orchard',   objective: 'shrine',  rounds: 9,  pests: ['hornet', 'wasp', 'wasp', 'mite', 'aphid'] },
  { n: 19, name: 'GLASSHOUSE WAR',   biome: 'glasshouse', objective: 'sprouts', rounds: 8,  pests: ['borer', 'mole', 'earwig', 'spitter', 'locust', 'gnaw'] },
  { n: 20, name: 'WALL OF ROOTS',    biome: 'glasshouse', objective: 'rout',   rounds: 9,  pests: ['snail', 'borer', 'mole', 'wasp', 'earwig', 'spitter'] },
  { n: 21, name: 'LAST ALLOTMENT',   biome: 'allotment', objective: 'survive', rounds: 7,  pests: ['locust', 'gnaw', 'cater', 'earwig', 'mite', 'wasp', 'aphid'] },
  { n: 22, name: 'SHRINE AT DUSK',   biome: 'pondside',  objective: 'shrine',  rounds: 9,  pests: ['borer', 'mole', 'spitter', 'snail', 'locust', 'wasp'] },
  { n: 23, name: 'THE LONG HEDGE',   biome: 'orchard',   objective: 'sprouts', rounds: 9,  pests: ['earwig', 'mole', 'borer', 'locust', 'wasp', 'spitter'] },
  { n: 24, name: 'ROOTWORM',         biome: 'glasshouse', objective: 'shrine', rounds: 10, pests: ['rootworm', 'mole', 'borer', 'earwig', 'locust'] },
];

function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// Deterministic terrain: hazards and cover scattered mid-board, sprouts on
// the west edge (or shrine centre-west), heroes west, pests east.
export function buildStageMap(stage) {
  const rnd = seeded(stage.n * 7919 + 13);
  const tiles = Array.from({ length: GRID_H }, () => Array(GRID_W).fill('soil'));
  const scatter = (kind, count, x0, x1) => {
    let placed = 0, guard = 0;
    while (placed < count && guard++ < 200) {
      const x = x0 + Math.floor(rnd() * (x1 - x0 + 1));
      const y = Math.floor(rnd() * GRID_H);
      if (tiles[y][x] === 'soil') { tiles[y][x] = kind; placed++; }
    }
  };
  const pondHeavy = stage.biome === 'pondside';
  scatter('thorns', 5, 3, 9);
  scatter('pond', pondHeavy ? 6 : 3, 3, 10);
  scatter('hedge', 5, 2, 9);
  scatter('bed', 4, 1, 8);
  scatter('wall', 4, 4, 10);
  const sprouts = [];
  if (stage.objective === 'shrine') {
    tiles[4][2] = 'shrine';
    sprouts.push({ x: 2, y: 4, kind: 'shrine', hp: 30, maxHp: 30, name: 'SHRINE' });
    tiles[2][1] = 'sprout'; tiles[6][1] = 'sprout';
    sprouts.push({ x: 1, y: 2, kind: 'sprout', hp: 12, maxHp: 12, name: 'SPROUT' });
    sprouts.push({ x: 1, y: 6, kind: 'sprout', hp: 12, maxHp: 12, name: 'SPROUT' });
  } else {
    for (const y of [1, 4, 7]) {
      tiles[y][0] = 'sprout';
      sprouts.push({ x: 0, y, kind: 'sprout', hp: 12, maxHp: 12, name: 'SPROUT' });
    }
  }
  const heroSpawns = [{ x: 1, y: 2 }, { x: 1, y: 6 }, { x: 2, y: 3 }, { x: 2, y: 5 }]
    .map((p) => { tiles[p.y][p.x] = 'soil'; return p; });
  const pestSpawns = stage.pests.map((_, i) => {
    const p = { x: 10 - (i % 2), y: 1 + ((i * 2) % 7) };
    if (tiles[p.y][p.x] !== 'soil') tiles[p.y][p.x] = 'soil';
    return p;
  });
  return { tiles, sprouts, heroSpawns, pestSpawns, stage };
}

export function objectiveText(stage) {
  if (stage.objective === 'shrine') return 'DEFEND THE SHRINE';
  if (stage.objective === 'sprouts') return 'PROTECT 3 SPROUTS';
  if (stage.objective === 'survive') return `SURVIVE ${stage.rounds} ROUNDS`;
  return 'ROUT EVERY PEST';
}
