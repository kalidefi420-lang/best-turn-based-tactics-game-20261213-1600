// Sproutguard hero roster: 16 garden guardians, each a distinct vegetable
// silhouette with a role (shove / setup / support / wall / mobility / control).
// The starting squad is Bram + Mira + Tomas + Gus; Poppy and Otto lead the bench.
export const HERO_COUNT_16 = 16;
export const STARTING_SQUAD_BRAM_MIRA_TOMAS_GUS = ['bram', 'mira', 'tomas', 'gus'];
export const BENCH_LEADERS_POPPY_AND_OTTO = ['poppy', 'otto'];

export function heroById(id) { return HEROES.find(h => h.id === id); }
export function squadRoles(squadIds) { return squadIds.map(id => heroById(id).role); }
export function heroPortraitPalette(hero) { return { body: hero.color, dark: hero.dark, leaf: '#3f7d33' }; }

// id, name, kind, role, hp, atk, mov, range, shape, body colour, shade colour
const ROWS = [
  ['bram',  'BRAM',  'Carrot Lancer',  'SHOVE',    22, 3, 4, 1, 'carrot',    '#e8792e', '#b9531a'],
  ['mira',  'MIRA',  'Pea Archer',     'SETUP',    16, 3, 4, 3, 'pea',       '#5da244', '#3c7030'],
  ['tomas', 'TOMAS', 'Onion Knight',   'SUPPORT',  26, 4, 3, 1, 'onion',     '#e8dcc0', '#b8a67e'],
  ['gus',   'GUS',   'Pumpkin Brute',  'WALL',     32, 5, 3, 1, 'pumpkin',   '#e08a2d', '#a85f18'],
  ['poppy', 'POPPY', 'Mushroom Medic', 'SUPPORT',  18, 2, 4, 2, 'mushroom',  '#d84a3a', '#9c2f22'],
  ['otto',  'OTTO',  'Acorn Warden',   'WALL',     30, 4, 3, 1, 'acorn',     '#a9743c', '#75501f'],
  ['rhea',  'RHEA',  'Beet Runner',    'MOBILITY', 18, 3, 6, 1, 'beet',      '#b03a5b', '#7c2740'],
  ['ivy',   'IVY',   'Sprout Duelist', 'CONTROL',  19, 4, 5, 1, 'sprout',    '#4c9a5f', '#2f6b3e'],
  ['king',  'KING',  'Corn Captain',   'CONTROL',  24, 4, 4, 2, 'corn',      '#f0c040', '#c2941f'],
  ['sol',   'SOL',   'Sunflower Sage', 'SUPPORT',  17, 3, 4, 3, 'sunflower', '#f2b63c', '#b57f1c'],
  ['wren',  'WREN',  'Radish Lancer',  'SHOVE',    20, 4, 5, 1, 'radish',    '#e8e3da', '#c94f5e'],
  ['bea',   'BEA',   'Berry Slinger',  'SETUP',    15, 3, 5, 3, 'berry',     '#8e4a9e', '#5f2f6e'],
  ['cob',   'COB',   'Cob Engineer',   'SETUP',    21, 3, 4, 2, 'cob',       '#e5c15c', '#a8822f'],
  ['fern',  'FERN',  'Fern Scout',     'MOBILITY', 16, 3, 6, 2, 'fern',      '#3e8e5a', '#27603c'],
  ['nils',  'NILS',  'Garlic Cleric',  'SUPPORT',  20, 2, 4, 2, 'garlic',    '#efe9dc', '#b9ad93'],
  ['uma',   'UMA',   'Plum Hexer',     'SETUP',    16, 4, 4, 3, 'plum',      '#7a4a8e', '#4e2c5e'],
];

export const HEROES = ROWS.map(r => ({
  id: r[0], name: r[1], kind: r[2], role: r[3], hp: r[4], atk: r[5],
  mov: r[6], range: r[7], shape: r[8], color: r[9], dark: r[10],
  blurb: {
    bram: 'frontline shove', mira: 'ranged setup', tomas: 'heal + flank',
    gus: 'big body', poppy: 'pure heal', otto: 'holds the gate',
  }[r[0]] || r[3].toLowerCase() + ' specialist',
}));
