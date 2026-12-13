// maps.js — 24 campaign stages across 4 biomes, boss every 6 stages.
// Terrain is a weapon: thorns +4, pond +3 and drowns, stone blocks, sun +1.
export const BIOMES = [
  { id:'beds',   name:'Raised Beds',   grass:'#69b44c', grass2:'#5aa843', sky:'#bfe8ff' },
  { id:'pond',   name:'Pond Edge',     grass:'#4fae7a', grass2:'#419a68', sky:'#a8dcff' },
  { id:'orchard',name:'Orchard Rows',  grass:'#7ab648', grass2:'#6a9e3e', sky:'#ffe3a8' },
  { id:'greenhouse', name:'Greenhouse',grass:'#3f9e6e', grass2:'#34875c', sky:'#c8f2d8' },
];
export const TERRAIN = {
  grass:{ name:'Grass', hazard:0 }, thorns:{ name:'Thorns', hazard:4 },
  pond:{ name:'Pond', hazard:3 }, stone:{ name:'Stone', hazard:0, blocks:true },
  sun:{ name:'Sun Patch', hazard:0, bonus:1 }, sprout:{ name:'Sprout', hazard:0, protect:true },
};
const STAGE_NAMES = ['First Sprouts','Aphid Lane','Slug Crossing','Thorn Lesson','Beetle Gate','SLUG KING',
  'Pond Patrol','Wasp Weather','Caterpillar Row','Snail Fort','Deep Water','WASP MOTHER',
  'Orchard Ambush','Mole Hills','Spider Webs','Locust Field','Grub Roots','MOLE TYRANT',
  'Glass Rows','Flood Season','Thorn Maze','Last Beds','Swarm Eve','LOCUST GOD'];
export const STAGES = STAGE_NAMES.map((name, i) => {
  const n = i + 1;
  return {
    stage: n, name, biome: BIOMES[Math.floor(i / 6)].id,
    boss: n % 6 === 0, pests: 3 + Math.floor(n / 2), sprouts: 3,
    turnsToSurvive: n % 6 === 0 ? 0 : 4 + Math.floor(n / 4),
    seed: 1000 + n * 137,
  };
});
export const STAGE_COUNT = STAGES.length; // 24
export const BIOME_COUNT = BIOMES.length; // 4
export function stageByNumber(n) { return STAGES[Math.max(0, Math.min(23, n - 1))]; }
export function biomeById(id) { return BIOMES.find(b => b.id === id); }
export function hazardDamage(terrainId) { return (TERRAIN[terrainId] || TERRAIN.grass).hazard; }
export function ascensionTier(level) {
  // Ascension 0-10: pests gain hp/dmg, sprouts get frailer, score multiplies.
  return { level, pestHp: Math.floor(level / 2), pestDmg: Math.floor(level / 3), scoreMult: 1 + level * 0.25 };
}
export function buildBoard(stage) {
  // Deterministic 8x6 board from the stage seed: thorns, pond, stone, sprouts.
  let s = stage.seed;
  const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  const board = [];
  for (let y = 0; y < 6; y++) { board.push([]); for (let x = 0; x < 8; x++) board[y].push('grass'); }
  const place = (kind, count, minX, maxX) => {
    let placed = 0, guard = 0;
    while (placed < count && guard++ < 200) {
      const x = minX + Math.floor(rnd() * (maxX - minX + 1)), y = Math.floor(rnd() * 6);
      if (board[y][x] === 'grass') { board[y][x] = kind; placed++; }
    }
  };
  place('thorns', 4, 3, 7); place('pond', stage.biome === 'pond' ? 5 : 2, 3, 7);
  place('stone', 3, 2, 6); place('sun', 2, 0, 4);
  board[1][0] = 'sprout'; board[3][0] = 'sprout'; board[5][0] = 'sprout';
  return board;
}
