// Sproutguard abilities: 32 hero abilities (two per hero) plus the universal
// SHOVE every guardian carries — the signature verb. Cards show AP cost.
// Kinds: shove, strike, pin, heal, guard, dash, plant, rally.
export const ABILITY_COUNT_32 = 32;
export const UNIVERSAL_SHOVE_CARD = { id: 'shove', name: 'SHOVE', ap: 1, kind: 'shove', range: 1, power: 0, desc: 'Push a pest into a hazard' };

export function abilitiesForHero(heroId) { return ABILITIES.filter(a => a.hero === heroId); }
export function abilityById(id) { return id === 'shove' ? UNIVERSAL_SHOVE_CARD : ABILITIES.find(a => a.id === id); }
export function abilityCardCostLine(card) { return card.ap + ' AP · RNG ' + card.range; }

// hero, name, kind, ap, range, power, description
const ROWS = [
  ['bram', 'LANCE SHOVE', 'shove', 1, 1, 1, 'Shove +1 weapon dmg'],
  ['bram', 'ROOT STANCE', 'guard', 1, 0, 4, 'Gain 4 shield, hold ground'],
  ['mira', 'PIN SHOT', 'pin', 1, 3, 2, 'Pin a pest in the hazard'],
  ['mira', 'PEA VOLLEY', 'strike', 1, 3, 3, 'Ranged strike, flank bonus'],
  ['tomas', 'MEND', 'heal', 1, 2, 6, 'Heal an ally for 6'],
  ['tomas', 'FLANK STEP', 'dash', 1, 0, 2, 'Move 2 more, set the flank'],
  ['gus', 'BELLY BUMP', 'shove', 1, 1, 2, 'Shove, collision +2'],
  ['gus', 'WALL OF GOURD', 'guard', 1, 0, 6, 'Gain 6 shield, body-block'],
  ['poppy', 'SPORE MEND', 'heal', 1, 3, 8, 'Heal an ally for 8'],
  ['poppy', 'SLEEP SPORES', 'pin', 1, 2, 1, 'Pin and soften a pest'],
  ['otto', 'SHELL SLAM', 'shove', 1, 1, 1, 'Shove from behind the shell'],
  ['otto', 'GATEKEEPER', 'guard', 1, 0, 5, 'Shield self and sprouts'],
  ['rhea', 'BEET DASH', 'dash', 1, 0, 3, 'Move 3 more this turn'],
  ['rhea', 'SLIDING SHOVE', 'shove', 1, 1, 1, 'Shove after a long run'],
  ['ivy', 'VINE SNARE', 'pin', 1, 2, 2, 'Snare a pest beside thorns'],
  ['ivy', 'THORN LUNGE', 'strike', 1, 1, 5, 'Strike, crits feed hazards'],
  ['king', 'KERNEL ORDER', 'rally', 1, 0, 1, 'Allies +1 move this round'],
  ['king', 'COB BARRAGE', 'strike', 1, 2, 4, 'Two-tile ranged strike'],
  ['sol', 'SUN MEND', 'heal', 1, 3, 6, 'Heal and cleanse an ally'],
  ['sol', 'SEED FLARE', 'strike', 1, 3, 3, 'Blinding ranged strike'],
  ['wren', 'RADISH RUSH', 'dash', 1, 0, 2, 'Move 2 more, then shove'],
  ['wren', 'PIERCE SHOVE', 'shove', 1, 1, 2, 'Shove +2 weapon dmg'],
  ['bea', 'BERRY BOMB', 'strike', 1, 3, 4, 'Splash beside a hazard'],
  ['bea', 'STICKY BERRY', 'pin', 1, 3, 1, 'Pin a pest where it stands'],
  ['cob', 'PLANT THORNS', 'plant', 1, 2, 0, 'Grow a thorn bed on a tile'],
  ['cob', 'HUSK SHIELD', 'guard', 1, 2, 4, 'Shield an ally for 4'],
  ['fern', 'FERN FADE', 'dash', 1, 0, 3, 'Move 3, ignore danger'],
  ['fern', 'SPORE DART', 'pin', 1, 2, 2, 'Pin from the ferns'],
  ['nils', 'GARLIC WARD', 'heal', 1, 2, 7, 'Heal an ally for 7'],
  ['nils', 'WARDING SHOVE', 'shove', 1, 1, 0, 'Shove, no weapon dmg'],
  ['uma', 'PLUM HEX', 'pin', 1, 3, 2, 'Hex: pest takes +2 hazard'],
  ['uma', 'SOUR PLUM', 'strike', 1, 3, 5, 'Heavy ranged strike'],
];

export const ABILITIES = ROWS.map((r, i) => ({
  id: r[0] + '_' + i, hero: r[0], name: r[1], kind: r[2], ap: r[3],
  range: r[4], power: r[5], desc: r[6],
}));
