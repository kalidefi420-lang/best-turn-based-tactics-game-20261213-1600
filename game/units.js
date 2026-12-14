// Sproutguard v3 — units.js
// The 16-hero roster. Every hero is a garden vegetable with one squad job:
// SHOVE heroes push pests into hazard terrain, SETUP heroes pin and mark
// targets so the shove lands, SUPPORT heroes heal and buff, WALL heroes
// hold the sprout line with big bodies, FLEX heroes bring mobility/control
// from the bench. Role tags are shown huge on the squad screen because the
// whole build identity is "who shoves, who sets up, who keeps them alive".

export const ROLE_SHOVE = 'SHOVE';
export const ROLE_SETUP = 'SETUP';
export const ROLE_SUPPORT = 'SUPPORT';
export const ROLE_WALL = 'WALL';
export const ROLE_FLEX = 'FLEX';

export const heroCount = 16;
export const squadSize = 4;

// shape: sprite silhouette family drawn by art.js (carrot, pea, onion, ...)
// weapon: tool drawn in hand (lance, bow, sword, maul, staff, shield, ...)
export const HERO_ROSTER = [
  { id: 'bram',  name: 'BRAM',  species: 'Carrot Lancer',    role: ROLE_SHOVE,   hp: 22, atk: 3, mov: 4, range: 1, crit: 15, shape: 'carrot',   weapon: 'lance',  body: '#e8762c', dark: '#b34d12', leaf: '#2e7d32' },
  { id: 'mira',  name: 'MIRA',  species: 'Pea Archer',       role: ROLE_SETUP,   hp: 16, atk: 3, mov: 4, range: 3, crit: 20, shape: 'pea',      weapon: 'bow',    body: '#58a83c', dark: '#356b22', leaf: '#7ac74f' },
  { id: 'tomas', name: 'TOMAS', species: 'Onion Knight',     role: ROLE_SUPPORT, hp: 26, atk: 4, mov: 3, range: 1, crit: 10, shape: 'onion',    weapon: 'sword',  body: '#f2e3c2', dark: '#c9a86a', leaf: '#4c9a4c' },
  { id: 'gus',   name: 'GUS',   species: 'Pumpkin Brute',    role: ROLE_WALL,    hp: 32, atk: 5, mov: 3, range: 1, crit: 10, shape: 'pumpkin',  weapon: 'maul',   body: '#e08a1e', dark: '#a35d0c', leaf: '#33691e' },
  { id: 'poppy', name: 'POPPY', species: 'Mushroom Medic',   role: ROLE_SUPPORT, hp: 18, atk: 2, mov: 4, range: 2, crit: 10, shape: 'mushroom', weapon: 'staff',  body: '#d9534f', dark: '#9c322e', leaf: '#f5e6c8' },
  { id: 'otto',  name: 'OTTO',  species: 'Potato Warden',    role: ROLE_WALL,    hp: 30, atk: 3, mov: 3, range: 1, crit: 5,  shape: 'potato',   weapon: 'shield', body: '#c69a5e', dark: '#8f6a38', leaf: '#558b2f' },
  { id: 'rhea',  name: 'RHEA',  species: 'Rhubarb Rider',    role: ROLE_FLEX,    tag: 'MOBILITY', hp: 24, atk: 4, mov: 6, range: 1, crit: 15, shape: 'rhubarb', weapon: 'lance', body: '#c73e5e', dark: '#8e2440', leaf: '#43a047' },
  { id: 'ivy',   name: 'IVY',   species: 'Ivy Assassin',     role: ROLE_FLEX,    tag: 'CONTROL',  hp: 17, atk: 4, mov: 5, range: 1, crit: 30, shape: 'pea',     weapon: 'sword', body: '#2e8b6e', dark: '#1b5c47', leaf: '#66bb6a' },
  { id: 'king',  name: 'KING',  species: 'Cabbage Monarch',  role: ROLE_FLEX,    tag: 'CONTROL',  hp: 28, atk: 4, mov: 3, range: 2, crit: 10, shape: 'cabbage',  weapon: 'staff',  body: '#7cb342', dark: '#4e7a24', leaf: '#aed581' },
  { id: 'sol',   name: 'SOL',   species: 'Sunflower Sage',   role: ROLE_FLEX,    tag: 'SUPPORT',  hp: 19, atk: 4, mov: 4, range: 3, crit: 15, shape: 'sunflower', weapon: 'staff', body: '#f4c542', dark: '#b8860b', leaf: '#558b2f' },
  { id: 'wren',  name: 'WREN',  species: 'Garlic Duelist',   role: ROLE_SHOVE,   hp: 18, atk: 3, mov: 5, range: 1, crit: 25, shape: 'onion',    weapon: 'sword',  body: '#efe9dc', dark: '#b8ab90', leaf: '#6a9a4f' },
  { id: 'bea',   name: 'BEA',   species: 'Beetroot Hexer',   role: ROLE_SETUP,   hp: 17, atk: 4, mov: 4, range: 3, crit: 15, shape: 'beet',     weapon: 'staff',  body: '#a4133c', dark: '#6d0c28', leaf: '#388e3c' },
  { id: 'cob',   name: 'COB',   species: 'Corn Cannoneer',   role: ROLE_SETUP,   hp: 20, atk: 4, mov: 3, range: 4, crit: 10, shape: 'corn',     weapon: 'maul',   body: '#f2d13d', dark: '#c19a12', leaf: '#43a047' },
  { id: 'fern',  name: 'FERN',  species: 'Fern Scout',       role: ROLE_FLEX,    tag: 'MOBILITY', hp: 16, atk: 3, mov: 6, range: 2, crit: 20, shape: 'pea',     weapon: 'bow',    body: '#3f9e63', dark: '#256b40', leaf: '#81c784' },
  { id: 'nils',  name: 'NILS',  species: 'Turnip Tinker',    role: ROLE_SUPPORT, hp: 20, atk: 3, mov: 4, range: 2, crit: 10, shape: 'turnip',   weapon: 'maul',   body: '#e8dff0', dark: '#9b7ebd', leaf: '#4c9a4c' },
  { id: 'uma',   name: 'UMA',   species: 'Aubergine Oracle', role: ROLE_SETUP,   hp: 18, atk: 5, mov: 4, range: 3, crit: 20, shape: 'beet',     weapon: 'staff',  body: '#6a3d9a', dark: '#45246b', leaf: '#388e3c' },
];

export function heroById(id) {
  return HERO_ROSTER.find((h) => h.id === id) || HERO_ROSTER[0];
}

// The ideal four the squad screen leads with: one of each job.
export const idealSquadIds = ['bram', 'mira', 'tomas', 'gus'];
export const benchFlexIds = ['rhea', 'ivy', 'king', 'sol'];

export function makeHeroInstance(heroId, x, y) {
  const base = heroById(heroId);
  return {
    uid: 'hero-' + heroId, kind: 'hero', refId: heroId,
    name: base.name, species: base.species, role: base.role,
    x, y, hp: base.hp, maxHp: base.hp, atk: base.atk, mov: base.mov,
    range: base.range, crit: base.crit, acted: false, moved: false,
    boss: false, weakThorns: 1, intent: null, snared: 0, marked: 0,
  };
}

export function roleTagline(role) {
  if (role === ROLE_SHOVE) return 'frontline shove';
  if (role === ROLE_SETUP) return 'ranged setup';
  if (role === ROLE_SUPPORT) return 'heal + flank';
  if (role === ROLE_WALL) return 'big body';
  return 'bench flex';
}
