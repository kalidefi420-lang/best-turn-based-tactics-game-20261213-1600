// Sproutguard v2 — sixteen pest kinds, four of them bosses.
// Pests telegraph every attack (ai.js); their `behaviour` decides whether
// they hunt heroes, sprouts, or the shrine, and `immune` bosses shrug off
// one hazard so the shove puzzle changes per boss.

export const PEST_COUNT = 16;
export const BOSS_COUNT = 4;

export function pestById(id) { return PESTS.find((p) => p.id === id); }
export function isBoss(pest) { return pest.boss === true; }
export function pestMaxHp(pest, stage, ascension) {
  return pest.hp + Math.floor(stage / 3) + ascension * 2;
}
export function pestAttackPower(pest, ascension) {
  return pest.atk + Math.floor(ascension / 2);
}
export function pestHazardTaken(pest, hazardKind) {
  if (pest.immune === hazardKind) return 0;
  if (pest.weak === hazardKind) return 2;
  return 1;
}
export function bossPhaseTwoCheck(unit) {
  return unit.boss && !unit.phase2 && unit.hp <= Math.ceil(unit.maxHp / 2);
}
export function bossPhaseTwo(unit) {
  unit.phase2 = true;
  unit.atk += 2;
  unit.move += 1;
  return `${unit.name} ENRAGES — ATK +2, MOVE +1`;
}

// behaviour: hero-hunter | sprout-eater | shrine-breaker | skirmisher
export const PESTS = [
  { id: 'gnaw',      name: 'GNAW',      kind: 'Beetle',      art: 'beetle',    hp: 12, move: 3, atk: 3, range: 1, speed: 6,  behaviour: 'sprout-eater',   color: '#5d4037', trim: '#ffb74d' },
  { id: 'sluggo',    name: 'SLUGGO',    kind: 'Slug',        art: 'slug',      hp: 11, move: 2, atk: 3, range: 1, speed: 3,  behaviour: 'sprout-eater',   color: '#8e9b5a', trim: '#dcedc8' },
  { id: 'aphid',     name: 'APHID',     kind: 'Aphid',       art: 'aphid',     hp: 8,  move: 4, atk: 2, range: 1, speed: 10, behaviour: 'hero-hunter',    color: '#7cb342', trim: '#33691e' },
  { id: 'cater',     name: 'CATER',     kind: 'Caterpillar', art: 'caterpillar', hp: 13, move: 3, atk: 3, range: 1, speed: 5, behaviour: 'sprout-eater',  color: '#66bb4a', trim: '#f2d16b' },
  { id: 'snail',     name: 'SNAIL',     kind: 'Snail',       art: 'snail',     hp: 15, move: 2, atk: 4, range: 1, speed: 3,  behaviour: 'hero-hunter',    color: '#c8a165', trim: '#8d6e63', weak: 'pond' },
  { id: 'mite',      name: 'MITE',      kind: 'Mite',        art: 'mite',      hp: 7,  move: 5, atk: 2, range: 1, speed: 13, behaviour: 'skirmisher',     color: '#b03a3a', trim: '#ffd9d9' },
  { id: 'wasp',      name: 'WASP',      kind: 'Wasp',        art: 'wasp',      hp: 10, move: 5, atk: 3, range: 1, speed: 12, behaviour: 'hero-hunter',    color: '#f2c230', trim: '#263238', immune: 'pond' },
  { id: 'borer',     name: 'BORER',     kind: 'Borer',       art: 'borer',     hp: 15, move: 3, atk: 4, range: 1, speed: 6,  behaviour: 'shrine-breaker', color: '#6d4c1f', trim: '#d7a86b' },
  { id: 'spitter',   name: 'SPITTER',   kind: 'Spitter',     art: 'spitter',   hp: 11, move: 3, atk: 3, range: 3, speed: 7,  behaviour: 'skirmisher',     color: '#4db6ac', trim: '#004d40' },
  { id: 'mole',      name: 'MOLE',      kind: 'Mole',        art: 'mole',      hp: 16, move: 4, atk: 4, range: 1, speed: 6,  behaviour: 'sprout-eater',   color: '#5a4632', trim: '#e8b4b8', immune: 'thorns' },
  { id: 'locust',    name: 'LOCUST',    kind: 'Locust',      art: 'locust',    hp: 10, move: 5, atk: 3, range: 1, speed: 11, behaviour: 'sprout-eater',   color: '#9aa83c', trim: '#556b2f' },
  { id: 'earwig',    name: 'EARWIG',    kind: 'Earwig',      art: 'earwig',    hp: 12, move: 4, atk: 4, range: 1, speed: 9,  behaviour: 'hero-hunter',    color: '#7a3b2e', trim: '#f0c297' },
  { id: 'mother',    name: 'MOTHER GNAW', kind: 'Boss Beetle', art: 'boss-beetle', hp: 34, move: 3, atk: 5, range: 1, speed: 6, behaviour: 'shrine-breaker', color: '#4a2c1a', trim: '#ff8a3d', boss: true, weak: 'thorns' },
  { id: 'slimeking', name: 'SLIME KING',  kind: 'Boss Slug',   art: 'boss-slug',   hp: 44, move: 2, atk: 5, range: 1, speed: 4, behaviour: 'sprout-eater',   color: '#5f7a3a', trim: '#cddc39', boss: true, immune: 'pond', weak: 'wall' },
  { id: 'hornet',    name: 'HORNET QUEEN', kind: 'Boss Wasp',  art: 'boss-wasp',   hp: 34, move: 5, atk: 5, range: 2, speed: 12, behaviour: 'hero-hunter',   color: '#e0a100', trim: '#263238', boss: true, immune: 'pond', weak: 'wall' },
  { id: 'rootworm',  name: 'ROOTWORM',    kind: 'Boss Worm',   art: 'boss-worm',   hp: 48, move: 3, atk: 6, range: 1, speed: 5, behaviour: 'shrine-breaker', color: '#8e4a6b', trim: '#f3c6d8', boss: true, immune: 'thorns', weak: 'pond' },
];
