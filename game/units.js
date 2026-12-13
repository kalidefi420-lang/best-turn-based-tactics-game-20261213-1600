// Sproutguard v2 — the sixteen garden heroes.
// Every hero is a real playable unit: stats drive combat.js forecasts, `art`
// picks the shaded sprite in art.js, `weapon` is drawn in the sprite's hand,
// and `abilities` reference real entries in abilities.js. Squad screen fields
// any four; campaign unlocks them stage by stage (see save.js).

export const HERO_COUNT = 16;
export const SQUAD_SIZE = 4;

export function heroById(id) { return HEROES.find((h) => h.id === id); }
export function unlockedHeroes(stageCleared) {
  return HEROES.filter((h) => h.unlockStage <= stageCleared + 1);
}
export function heroSpeedOrder(heroes) {
  return [...heroes].sort((a, b) => b.speed - a.speed);
}
export function heroMaxHp(hero, boons) {
  return hero.hp + (boons.includes('deep-roots') ? 4 : 0);
}
export function heroMoveRange(hero, boons) {
  return hero.move + (boons.includes('swift-sap') ? 1 : 0);
}
export function heroAttackPower(hero, boons) {
  return hero.atk + (boons.includes('iron-trowel') ? 1 : 0);
}
export function heroShoveDistance(hero, boons) {
  return hero.shove + (boons.includes('long-haft') ? 1 : 0);
}

// id, name, class, hp, move, atk, range, speed, shove tiles, crit %, unlock stage
export const HEROES = [
  { id: 'bram',   name: 'BRAM',   cls: 'Carrot Lancer',  art: 'carrot',   weapon: 'spear',  hp: 22, move: 4, atk: 3, range: 1, speed: 9,  shove: 1, crit: 15, unlockStage: 1,  abilities: ['lance-shove', 'thorn-lunge'],      color: '#e8762d', trim: '#2e7d32' },
  { id: 'mira',   name: 'MIRA',   cls: 'Pea Archer',     art: 'pea',      weapon: 'bow',    hp: 16, move: 4, atk: 3, range: 3, speed: 11, shove: 1, crit: 20, unlockStage: 1,  abilities: ['pinning-pod', 'ricochet-pea'],     color: '#57a639', trim: '#f2d16b' },
  { id: 'tomas',  name: 'TOMAS',  cls: 'Onion Knight',   art: 'onion',    weapon: 'sword',  hp: 26, move: 3, atk: 4, range: 1, speed: 6,  shove: 1, crit: 10, unlockStage: 1,  abilities: ['shield-bash', 'layer-guard'],      color: '#f3e5c3', trim: '#8e6cc8' },
  { id: 'poppy',  name: 'POPPY',  cls: 'Mushroom Medic', art: 'mushroom', weapon: 'staff',  hp: 18, move: 4, atk: 2, range: 2, speed: 8,  shove: 1, crit: 10, unlockStage: 1,  abilities: ['spore-mend', 'sleep-spores'],      color: '#c94f4f', trim: '#fff3d6' },
  { id: 'gus',    name: 'GUS',    cls: 'Pumpkin Brute',  art: 'pumpkin',  weapon: 'maul',   hp: 32, move: 3, atk: 5, range: 1, speed: 4,  shove: 2, crit: 10, unlockStage: 3,  abilities: ['ground-slam', 'belly-bounce'],     color: '#e08a1e', trim: '#33691e' },
  { id: 'wren',   name: 'WREN',   cls: 'Garlic Duelist', art: 'garlic',   weapon: 'rapier', hp: 18, move: 5, atk: 3, range: 1, speed: 13, shove: 1, crit: 25, unlockStage: 4,  abilities: ['feint-step', 'garlic-fume'],       color: '#f7f2e2', trim: '#7cb342' },
  { id: 'bea',    name: 'BEA',    cls: 'Beetroot Hexer', art: 'beet',     weapon: 'wand',   hp: 17, move: 4, atk: 4, range: 2, speed: 8,  shove: 1, crit: 15, unlockStage: 5,  abilities: ['root-snare', 'beet-burst'],        color: '#a4133c', trim: '#4a7c2f' },
  { id: 'cob',    name: 'COB',    cls: 'Corn Cannoneer', art: 'corn',     weapon: 'cannon', hp: 20, move: 3, atk: 4, range: 3, speed: 5,  shove: 2, crit: 15, unlockStage: 6,  abilities: ['kernel-mortar', 'popcorn-blast'],  color: '#f2c230', trim: '#558b2f' },
  { id: 'fern',   name: 'FERN',   cls: 'Fern Scout',     art: 'fern',     weapon: 'dagger', hp: 16, move: 6, atk: 3, range: 1, speed: 14, shove: 1, crit: 20, unlockStage: 7,  abilities: ['hedge-slip', 'mark-prey'],         color: '#2f9e63', trim: '#dcedc8' },
  { id: 'sol',    name: 'SOL',    cls: 'Sunflower Sage', art: 'sunflower',weapon: 'orb',    hp: 19, move: 4, atk: 4, range: 2, speed: 7,  shove: 1, crit: 15, unlockStage: 8,  abilities: ['sunbeam', 'photosynthesis'],       color: '#f7b731', trim: '#6d4c1f' },
  { id: 'rhea',   name: 'RHEA',   cls: 'Rhubarb Rider',  art: 'rhubarb',  weapon: 'lance',  hp: 24, move: 5, atk: 4, range: 1, speed: 10, shove: 2, crit: 15, unlockStage: 10, abilities: ['charge-shove', 'stalk-vault'],     color: '#d94f70', trim: '#7fb069' },
  { id: 'otto',   name: 'OTTO',   cls: 'Potato Warden',  art: 'potato',   weapon: 'shield', hp: 30, move: 3, atk: 3, range: 1, speed: 5,  shove: 1, crit: 5,  unlockStage: 12, abilities: ['earthwall', 'taunt-root'],         color: '#c8a165', trim: '#5d4037' },
  { id: 'ivy',    name: 'IVY',    cls: 'Ivy Assassin',   art: 'ivy',      weapon: 'sickle', hp: 17, move: 5, atk: 4, range: 1, speed: 12, shove: 1, crit: 30, unlockStage: 14, abilities: ['backstab-vine', 'thorn-veil'],     color: '#1b7a43', trim: '#a5d6a7' },
  { id: 'nils',   name: 'NILS',   cls: 'Turnip Tinker',  art: 'turnip',   weapon: 'wrench', hp: 20, move: 4, atk: 3, range: 2, speed: 8,  shove: 1, crit: 10, unlockStage: 16, abilities: ['sprinkler-trap', 'patch-up'],      color: '#efe6da', trim: '#9b5de5' },
  { id: 'uma',    name: 'UMA',    cls: 'Aubergine Oracle', art: 'aubergine', weapon: 'crystal', hp: 18, move: 4, atk: 5, range: 3, speed: 7, shove: 1, crit: 20, unlockStage: 18, abilities: ['fate-omen', 'void-bloom'],       color: '#5e2a84', trim: '#7fb069' },
  { id: 'king',   name: 'KING',   cls: 'Cabbage Monarch', art: 'cabbage', weapon: 'sceptre', hp: 28, move: 3, atk: 4, range: 1, speed: 6,  shove: 2, crit: 15, unlockStage: 20, abilities: ['royal-decree', 'leaf-armour'],     color: '#66bb4a', trim: '#f2d16b' },
];
