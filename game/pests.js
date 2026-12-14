// Sproutguard v5 — twenty pest kinds, six crowned bosses. Every boss is weak
// to thorns x2 and changes phase at half health, opening a shove window.
'use strict';
const pestKinds = [
  // name, hp, atk, move, colour, trait
  ['APHID', 12, 3, 3, '#5da33a', 'swarm'], ['MITE', 10, 2, 4, '#c94f4f', 'quick'],
  ['SLUGGO', 16, 4, 2, '#7a9e4f', 'slow'], ['WASP', 13, 5, 4, '#e8b93a', 'flyer'],
  ['CATERPILLAR', 15, 4, 3, '#4f9e6a', 'muncher'], ['GNAW', 14, 5, 3, '#8e5a3a', 'biter'],
  ['SPITTER', 12, 4, 3, '#3a9ea3', 'ranged'], ['BEETLE', 18, 4, 2, '#5a4a8e', 'armoured'],
  ['HOPPER', 13, 4, 5, '#6ab04c', 'leaper'], ['MOTH', 11, 3, 4, '#b8a888', 'flyer'],
  ['TICK', 14, 3, 3, '#7a3a3a', 'drainer'], ['SNAIL', 20, 3, 1, '#c98e5a', 'armoured'],
  ['LOCUST', 13, 6, 4, '#a3b03a', 'muncher'], ['BORER', 15, 5, 3, '#8e6a2f', 'biter'],
  ['WEEVIL', 12, 4, 3, '#6a7a8e', 'quick'], ['THRIP', 9, 2, 5, '#d9c93a', 'swarm'],
  ['CUTWORM', 16, 6, 2, '#5e4a3a', 'muncher'], ['FLEA BEETLE', 11, 3, 5, '#3a5e8e', 'leaper'],
  ['SCALE', 17, 2, 2, '#9e8e6a', 'armoured'], ['EARWIG', 13, 5, 4, '#6e3a2f', 'biter'],
].map((p, i) => ({
  id: p[0].toLowerCase().replace(/ /g, '-'), name: p[0], maxHp: p[1], atk: p[2],
  move: p[3], colour: p[4], trait: p[5], boss: false, weakThorns: 1, firstStage: i,
}));
const bossKinds = [
  ['MOTHER GNAW', 34, 7, 3, '#7a2f3a', 'Thornwall Shrine'],
  ['KING SLUG', 44, 6, 2, '#5e7a2f', 'Pondside Deep'],
  ['QUEEN WASP', 38, 8, 4, '#c98e1e', 'Hedgerow Crown'],
  ['LOCUST PRIME', 40, 9, 4, '#7a8e1e', 'Dry Beds'],
  ['THE BORER', 48, 8, 3, '#5a3a1e', 'Root Cellar'],
  ['VEXA, THORN EATER', 56, 9, 3, '#8e1e4f', 'Shrine of the Fourth Sprout'],
].map((b, i) => ({
  id: b[0].toLowerCase().replace(/[^a-z]+/g, '-'), name: b[0], maxHp: b[1], atk: b[2],
  move: b[3], colour: b[4], trait: 'boss', boss: true, weakThorns: 2,
  arena: b[5], phaseTwoAt: 0.5, firstStage: 4 + i * 5,
}));
const allPestKinds = pestKinds.concat(bossKinds);
const pestById = id => allPestKinds.find(p => p.id === id);
const bossPhaseWindow = unit => unit.boss && unit.hp <= unit.maxHp * 0.5 && !unit.phaseTwoDone;
