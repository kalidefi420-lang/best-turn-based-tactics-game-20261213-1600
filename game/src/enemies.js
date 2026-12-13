// enemies.js — the pest horde: 10 pest kinds + 4 bosses, telegraphed intents.
// Pests announce exactly what they will do; positioning is the whole puzzle.
export const PESTS = [
  { id:'aphid',       name:'Aphid',       hp:4,  move:2, range:1, dmg:2, color:'#8bc34a', dark:'#4e7a24', trait:'swarm' },
  { id:'slug',        name:'Slug',        hp:8,  move:1, range:1, dmg:3, color:'#b8a88a', dark:'#7a6a4e', trait:'slimeTrail' },
  { id:'beetle',      name:'Beetle',      hp:7,  move:2, range:1, dmg:3, color:'#5b4a8a', dark:'#33265c', trait:'armoredFront' },
  { id:'caterpillar', name:'Caterpillar', hp:6,  move:2, range:1, dmg:2, color:'#43a047', dark:'#256b2a', trait:'munchSprout' },
  { id:'snail',       name:'Snail',       hp:10, move:1, range:1, dmg:2, color:'#e0a458', dark:'#9a6a2a', trait:'shellBlock' },
  { id:'wasp',        name:'Wasp',        hp:5,  move:3, range:1, dmg:3, color:'#f9d616', dark:'#8a6d00', trait:'fliesOverThorns' },
  { id:'mole',        name:'Mole',        hp:7,  move:2, range:1, dmg:4, color:'#7a5a44', dark:'#4a3527', trait:'burrowAmbush' },
  { id:'spider',      name:'Spider',      hp:6,  move:3, range:2, dmg:2, color:'#4a4a5a', dark:'#26262e', trait:'webRoot' },
  { id:'locust',      name:'Locust',      hp:5,  move:4, range:1, dmg:3, color:'#c0a030', dark:'#7a6214', trait:'leapStrike' },
  { id:'grub',        name:'Grub',        hp:9,  move:1, range:1, dmg:4, color:'#e8dcc0', dark:'#a89878', trait:'rootBiter' },
];
export const BOSSES = [
  { id:'slugking',  name:'SLUG KING',   hp:26, move:1, range:1, dmg:5, color:'#9a8a6a', dark:'#5e5140', trait:'bossPhaseTwoCheck', stage:6 },
  { id:'waspmother',name:'WASP MOTHER', hp:24, move:2, range:2, dmg:5, color:'#e8b400', dark:'#7a5c00', trait:'spawnsWasps', stage:12 },
  { id:'moletyrant',name:'MOLE TYRANT', hp:32, move:2, range:1, dmg:6, color:'#5e4633', dark:'#33241a', trait:'quakeTiles', stage:18 },
  { id:'locustgod', name:'LOCUST GOD',  hp:36, move:3, range:2, dmg:6, color:'#a88418', dark:'#5e4a0a', trait:'devourSprout', stage:24 },
];
export const PEST_COUNT = PESTS.length;   // 10
export const BOSS_COUNT = BOSSES.length;  // 4, one every 6 stages
export function pestById(id) { return PESTS.find(p => p.id === id) || BOSSES.find(p => p.id === id); }
export function bossForStage(stage) { return BOSSES.find(b => b.stage === stage) || null; }
export function bossPhaseTwoCheck(unit) { return unit.boss && unit.hp <= unit.maxHp / 2; }
