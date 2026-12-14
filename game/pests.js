// Sproutguard pest roster: 16 garden pests plus 4 crowned bosses.
// Every pest is WEAK: THORNS x2 — hazard damage, not weapon damage, wins.
// Bosses gain a phase-II shove window below half health.
export const PEST_COUNT_16 = 16;
export const BOSS_COUNT_4 = 4;
export const ALL_PESTS_WEAK_THORNS_X2 = 2;

export function pestById(id) { return PESTS.find(p => p.id === id) || BOSSES.find(b => b.id === id); }
export function bossPhaseTwoCheck(unit) { return unit.boss && unit.hp <= unit.maxHp / 2; }
export function pestIntentDamage(pest) { return pest.atk; }

// id, name, hp, atk, mov, range, colour, shade, wings?, pattern
const ROWS = [
  ['aphid',  'APHID',  12, 3, 3, 1, '#6aa844', '#446e2a', 0, 'spots'],
  ['mite',   'MITE',   12, 3, 4, 1, '#c0503c', '#84301f', 0, 'plain'],
  ['sluggo', 'SLUGGO', 13, 3, 2, 1, '#7a9a4e', '#4f6a2e', 0, 'stripes'],
  ['wasp',   'WASP',   13, 4, 5, 1, '#e0a83c', '#8a6420', 1, 'stripes'],
  ['cater',  'CATERPILLAR', 13, 3, 3, 1, '#58a05a', '#356b38', 0, 'segments'],
  ['gnaw',   'GNAW',   15, 4, 3, 1, '#8a5a3c', '#5c3a22', 0, 'plain'],
  ['spitter','SPITTER', 15, 4, 3, 2, '#3c8a9a', '#22606e', 0, 'spots'],
  ['beetle', 'BEETLE', 14, 4, 3, 1, '#4a4a72', '#2c2c48', 0, 'shell'],
  ['hopper', 'HOPPER', 14, 4, 5, 1, '#5a9a3c', '#38631f', 1, 'segments'],
  ['moth',   'MOTH',   13, 3, 4, 2, '#9a8ab0', '#66587e', 1, 'spots'],
  ['tick',   'TICK',   14, 4, 4, 1, '#7a3c4a', '#4e222e', 0, 'plain'],
  ['ant',    'ANT',    11, 3, 5, 1, '#a85a2e', '#6e3a18', 0, 'segments'],
  ['snail',  'SNAIL',  16, 3, 2, 1, '#c09a5a', '#86662f', 0, 'shell'],
  ['fly',    'FLY',    11, 3, 6, 1, '#5a6a72', '#38444a', 1, 'plain'],
  ['weevil', 'WEEVIL', 13, 4, 3, 1, '#6a5a3c', '#44381f', 0, 'shell'],
  ['borer',  'BORER',  15, 5, 3, 1, '#94502e', '#60301a', 0, 'stripes'],
];

export const PESTS = ROWS.map(r => ({
  id: r[0], name: r[1], hp: r[2], atk: r[3], mov: r[4], range: r[5],
  color: r[6], dark: r[7], wings: !!r[8], pattern: r[9], boss: false,
}));

export const BOSSES = [
  { id: 'mother_gnaw',  name: 'MOTHER GNAW',  hp: 34, atk: 5, mov: 3, range: 1, color: '#8a4a3c', dark: '#552a1e', wings: false, pattern: 'plain',   boss: true },
  { id: 'elder_slug',   name: 'ELDER SLUG',   hp: 40, atk: 5, mov: 2, range: 1, color: '#6a8a4e', dark: '#3f5527', wings: false, pattern: 'stripes', boss: true },
  { id: 'wasp_queen',   name: 'WASP QUEEN',   hp: 32, atk: 6, mov: 5, range: 1, color: '#d89a2c', dark: '#7c5514', wings: true,  pattern: 'stripes', boss: true },
  { id: 'locust_king',  name: 'LOCUST KING',  hp: 38, atk: 6, mov: 4, range: 2, color: '#7a8a2e', dark: '#47521a', wings: true,  pattern: 'segments', boss: true },
];
