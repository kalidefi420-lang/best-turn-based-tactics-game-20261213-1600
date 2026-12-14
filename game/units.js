// units.js — the twenty veggie heroes of the Sproutguard. Four deploy per
// stage; the rest are bench flex. Roles are the build identity: SHOVE
// pushes pests into hazards, SETUP marks and roots, SUPPORT heals and
// rallies, WALL holds the bed line. Each hero carries two abilities
// (see abilities.js), a silhouette shape, a tool, and portrait colours.

export const ROLES = {
  SHOVE:   { color: '#e4572e', blurb: 'Pushes pests into thorns, ponds and walls.' },
  SETUP:   { color: '#7b5ea7', blurb: 'Marks, roots and lines up the perfect angle.' },
  SUPPORT: { color: '#2e9e6b', blurb: 'Heals, shields and rallies the squad.' },
  WALL:    { color: '#3a6ea5', blurb: 'Big body. Holds the bed, eats the counter.' },
};

// shape: cone | pod | bulb | cap | ribbed | oval | leafy | root
// tool:  lance | bow | staff | shield | hammer | dagger | banner | sling
export const HEROES = [
  { id: 'bram',  name: 'Bram',  kind: 'Carrot Lancer',    role: 'SHOVE',   hp: 16, atk: 3, move: 4, range: 1, shape: 'cone',   tool: 'lance',  body: '#f07f2e', trim: '#3f9e4d', skin: '#ffd9a8', abilities: ['longLunge', 'thornToss'] },
  { id: 'mira',  name: 'Mira',  kind: 'Pea Archer',       role: 'SETUP',   hp: 11, atk: 2, move: 4, range: 3, shape: 'pod',    tool: 'bow',    body: '#69b455', trim: '#2e7d46', skin: '#ffe3b3', abilities: ['markShot', 'rootArrow'] },
  { id: 'tomas', name: 'Tomas', kind: 'Onion Knight',     role: 'SUPPORT', hp: 15, atk: 2, move: 3, range: 1, shape: 'bulb',   tool: 'banner', body: '#e8dcc3', trim: '#b08968', skin: '#ffd9a8', abilities: ['rallyBanner', 'layerShield'] },
  { id: 'poppy', name: 'Poppy', kind: 'Mushroom Medic',   role: 'SUPPORT', hp: 11, atk: 1, move: 4, range: 2, shape: 'cap',    tool: 'staff',  body: '#f3ead8', trim: '#c0392b', skin: '#ffe3b3', abilities: ['sporeHeal', 'dewdrop'] },
  { id: 'gus',   name: 'Gus',   kind: 'Pumpkin Brute',    role: 'WALL',    hp: 24, atk: 3, move: 3, range: 1, shape: 'ribbed', tool: 'hammer', body: '#e67e22', trim: '#7a4a21', skin: '#ffd9a8', abilities: ['bellyShove', 'rindGuard'] },
  { id: 'otto',  name: 'Otto',  kind: 'Potato Warden',    role: 'WALL',    hp: 22, atk: 2, move: 3, range: 1, shape: 'oval',   tool: 'shield', body: '#c9a06c', trim: '#8a6d3b', skin: '#ffe3b3', abilities: ['tuberWall', 'earthSlam'] },
  { id: 'rhea',  name: 'Rhea',  kind: 'Radish Runner',    role: 'SHOVE',   hp: 12, atk: 2, move: 6, range: 1, shape: 'root',   tool: 'dagger', body: '#e8e3d8', trim: '#d94f70', skin: '#ffd9a8', abilities: ['dashShove', 'quickPrune'] },
  { id: 'ivy',   name: 'Ivy',   kind: 'Kale Warden',      role: 'SETUP',   hp: 13, atk: 2, move: 4, range: 2, shape: 'leafy',  tool: 'staff',  body: '#3e7d4e', trim: '#8fd0a0', skin: '#ffe3b3', abilities: ['vinePull', 'thornSeed'] },
  { id: 'king',  name: 'King',  kind: 'Corn King',        role: 'WALL',    hp: 20, atk: 3, move: 3, range: 1, shape: 'oval',   tool: 'banner', body: '#f2c14e', trim: '#3f9e4d', skin: '#ffd9a8', abilities: ['royalDecree', 'kernelBurst'] },
  { id: 'sol',   name: 'Sol',   kind: 'Sunflower Sage',   role: 'SUPPORT', hp: 12, atk: 2, move: 3, range: 2, shape: 'leafy',  tool: 'staff',  body: '#7a4a21', trim: '#f2c14e', skin: '#ffe3b3', abilities: ['sunMend', 'solarMark'] },
  { id: 'basil', name: 'Basil', kind: 'Basil Duelist',    role: 'SHOVE',   hp: 13, atk: 3, move: 5, range: 1, shape: 'leafy',  tool: 'dagger', body: '#4caf6d', trim: '#1e5c38', skin: '#ffd9a8', abilities: ['feintShove', 'leafStep'] },
  { id: 'clove', name: 'Clove', kind: 'Garlic Paladin',   role: 'WALL',    hp: 19, atk: 2, move: 3, range: 1, shape: 'bulb',   tool: 'shield', body: '#f5efe0', trim: '#c9b896', skin: '#ffe3b3', abilities: ['wardAura', 'cloveBash'] },
  { id: 'fern',  name: 'Fern',  kind: 'Fern Scout',       role: 'SETUP',   hp: 11, atk: 2, move: 6, range: 2, shape: 'leafy',  tool: 'sling',  body: '#2e8b6e', trim: '#a8e0c0', skin: '#ffd9a8', abilities: ['sporeMark', 'snareSeed'] },
  { id: 'huck',  name: 'Huck',  kind: 'Huckleberry Rogue',role: 'SHOVE',   hp: 12, atk: 3, move: 5, range: 1, shape: 'ribbed', tool: 'dagger', body: '#5b4a8a', trim: '#3a2f5e', skin: '#ffe3b3', abilities: ['suckerShove', 'berryBomb'] },
  { id: 'mabel', name: 'Mabel', kind: 'Beetroot Matron',  role: 'SUPPORT', hp: 14, atk: 2, move: 3, range: 2, shape: 'root',   tool: 'staff',  body: '#a63d5c', trim: '#3f9e4d', skin: '#ffd9a8', abilities: ['beetBroth', 'rootBlessing'] },
  { id: 'nils',  name: 'Nils',  kind: 'Turnip Tinker',    role: 'SETUP',   hp: 12, atk: 2, move: 4, range: 2, shape: 'bulb',   tool: 'sling',  body: '#efe6d0', trim: '#9b7ec8', skin: '#ffe3b3', abilities: ['springTrap', 'oilSlick'] },
  { id: 'opal',  name: 'Opal',  kind: 'Cabbage Oracle',   role: 'SUPPORT', hp: 12, atk: 1, move: 3, range: 2, shape: 'leafy',  tool: 'staff',  body: '#9fd08a', trim: '#4e7d3a', skin: '#ffd9a8', abilities: ['foresight', 'leafVeil'] },
  { id: 'pike',  name: 'Pike',  kind: 'Parsnip Pikeman',  role: 'SHOVE',   hp: 14, atk: 3, move: 4, range: 2, shape: 'cone',   tool: 'lance',  body: '#eadfc0', trim: '#b08968', skin: '#ffe3b3', abilities: ['pikePush', 'braceWall'] },
  { id: 'wren',  name: 'Wren',  kind: 'Chard Skirmisher', role: 'SETUP',   hp: 12, atk: 2, move: 5, range: 2, shape: 'leafy',  tool: 'bow',    body: '#3f9e4d', trim: '#e4572e', skin: '#ffd9a8', abilities: ['pinningShot', 'gustStep'] },
  { id: 'yara',  name: 'Yara',  kind: 'Yam Bruiser',      role: 'WALL',    hp: 21, atk: 3, move: 3, range: 1, shape: 'oval',   tool: 'hammer', body: '#b5651d', trim: '#6e3f14', skin: '#ffe3b3', abilities: ['yamSlam', 'starchSkin'] },
];

export const HERO_BY_ID = Object.fromEntries(HEROES.map((h) => [h.id, h]));
export const DEFAULT_SQUAD = ['bram', 'mira', 'tomas', 'gus'];
export const BENCH_FLEX = ['rhea', 'ivy', 'king', 'sol'];

export function heroCounts() {
  return { heroes: HEROES.length, roles: Object.keys(ROLES).length };
}

export function makeHero(id, x, y) {
  const def = HERO_BY_ID[id];
  return {
    side: 'hero', defId: id, name: def.name, kind: def.kind, role: def.role,
    x, y, hp: def.hp, maxHp: def.hp, atk: def.atk, move: def.move, range: def.range,
    shape: def.shape, tool: def.tool, body: def.body, trim: def.trim, skin: def.skin,
    abilities: def.abilities, cooldowns: {}, shield: 0, moved: false, acted: false,
    marked: 0, rooted: 0,
  };
}
