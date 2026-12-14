// Sproutguard v5 — hero roster. Twenty garden defenders, four roles, specialist
// squads per biome. Bram shoves, Mira pins, Tomas flanks and heals, Gus walls.
'use strict';
const HERO_ROLES = ['SHOVE', 'SETUP', 'SUPPORT', 'WALL', 'MOBILITY', 'CONTROL'];
const heroRoster = [
  // name, title, species, role, hp, atk, move, shoveTiles, colour, ability ids
  ['BRAM', 'Carrot Lancer', 'carrot', 'SHOVE', 22, 3, 4, 2, '#e8762a', ['shove', 'longLunge', 'thornToss']],
  ['MIRA', 'Pea Archer', 'pea', 'SETUP', 16, 3, 4, 1, '#4da33a', ['pinSnare', 'markThorns', 'volley']],
  ['TOMAS', 'Onion Knight', 'onion', 'SUPPORT', 26, 4, 3, 1, '#e8dcc0', ['flankCut', 'mendSprout', 'rally']],
  ['GUS', 'Pumpkin Brute', 'pumpkin', 'WALL', 32, 5, 3, 2, '#d97b1e', ['bodyBlock', 'shoulderCheck', 'rootWall']],
  ['POPPY', 'Mushroom Medic', 'mushroom', 'SUPPORT', 18, 2, 4, 1, '#c94f4f', ['pureHeal', 'sporeVeil', 'mendSprout']],
  ['OTTO', 'Acorn Runner', 'acorn', 'MOBILITY', 20, 3, 6, 1, '#9a6b35', ['dashShove', 'swapStep', 'scoutMark']],
  ['RHEA', 'Radish Skirmisher', 'radish', 'MOBILITY', 19, 4, 5, 2, '#d94f6a', ['dashShove', 'flankCut', 'thornToss']],
  ['IVY', 'Ivy Warden', 'ivy', 'CONTROL', 21, 3, 4, 1, '#2e7d4f', ['pinSnare', 'rootWall', 'thornToss']],
  ['KING', 'Cabbage King', 'cabbage', 'CONTROL', 28, 4, 3, 2, '#6fae4e', ['bodyBlock', 'rally', 'shoulderCheck']],
  ['SOL', 'Sunflower Sage', 'sunflower', 'SUPPORT', 17, 3, 4, 1, '#e8b93a', ['pureHeal', 'rally', 'markThorns']],
  ['WREN', 'Turnip Duelist', 'turnip', 'SHOVE', 21, 4, 5, 2, '#e8e0d0', ['shove', 'flankCut', 'longLunge']],
  ['BEA', 'Beet Sniper', 'beet', 'SETUP', 16, 4, 4, 1, '#8e2f4f', ['volley', 'markThorns', 'pinSnare']],
  ['COB', 'Corn Sapper', 'corn', 'SETUP', 20, 3, 4, 1, '#e8c93a', ['thornToss', 'pondPush', 'bounceShot']],
  ['FERN', 'Fern Scout', 'fern', 'MOBILITY', 18, 3, 6, 1, '#3f9e5f', ['scoutMark', 'swapStep', 'dashShove']],
  ['NILS', 'Garlic Cleric', 'garlic', 'SUPPORT', 19, 2, 4, 1, '#f0ead8', ['pureHeal', 'mendSprout', 'sporeVeil']],
  ['UMA', 'Eggplant Hexer', 'eggplant', 'SETUP', 17, 4, 4, 1, '#6a3d8e', ['markThorns', 'volley', 'pondPush']],
  ['HOLLIS', 'Holly Pikeman', 'holly', 'SHOVE', 23, 4, 4, 2, '#b03a3a', ['longLunge', 'shove', 'bodyBlock']],
  ['PEARL', 'Pearl Onion Guard', 'pearl', 'WALL', 30, 4, 3, 2, '#e6d7b8', ['rootWall', 'bodyBlock', 'shoulderCheck']],
  ['JUNIPER', 'Juniper Ranger', 'juniper', 'CONTROL', 20, 3, 5, 1, '#2f6e5e', ['pinSnare', 'scoutMark', 'bounceShot']],
  ['MOSS', 'Moss Golem', 'moss', 'WALL', 34, 5, 2, 3, '#5e8e4a', ['shoulderCheck', 'bodyBlock', 'rootWall']],
].map((h, i) => ({
  id: h[0].toLowerCase(), name: h[0], title: h[1], species: h[2], role: h[3],
  maxHp: h[4], atk: h[5], move: h[6], shoveTiles: h[7], colour: h[8],
  abilities: h[9], unlockStage: Math.min(29, i * 2),
}));
const heroById = id => heroRoster.find(h => h.id === id);
// Specialist squads: two or three proven answers per biome and boss family.
const specialistSquads = {
  thornwall: [['bram', 'mira', 'tomas', 'gus'], ['hollis', 'ivy', 'poppy', 'moss'], ['wren', 'bea', 'nils', 'pearl']],
  pondside: [['otto', 'cob', 'sol', 'gus'], ['fern', 'uma', 'tomas', 'king'], ['rhea', 'mira', 'poppy', 'pearl']],
  hedgerow: [['bram', 'juniper', 'tomas', 'moss'], ['wren', 'ivy', 'nils', 'gus'], ['hollis', 'bea', 'sol', 'king']],
  shrine: [['bram', 'mira', 'poppy', 'gus'], ['otto', 'mira', 'tomas', 'pearl'], ['rhea', 'juniper', 'nils', 'moss']],
  boss: [['bram', 'mira', 'tomas', 'gus'], ['hollis', 'bea', 'poppy', 'moss'], ['wren', 'ivy', 'sol', 'pearl']],
};
const benchSwapHeroes = ['otto', 'rhea', 'poppy', 'fern', 'ivy', 'bea'];
const startingSquadIds = ['bram', 'mira', 'tomas', 'gus'];
