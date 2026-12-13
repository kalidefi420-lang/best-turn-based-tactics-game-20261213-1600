// units.js — the 12 veggie heroes of Sproutguard, one clear job: hero data.
// Every hero is a distinct silhouette, a distinct verb, and a distinct shove.
export const HEROES = [
  { id:'tomato',   name:'Toma',    title:'Tomato Knight',  hp:14, move:3, range:1, dmg:3, shove:1, color:'#e83a2e', dark:'#9c1f16', ability:'shieldSlam',   role:'SHOVE +1' },
  { id:'carrot',   name:'Caro',    title:'Carrot Lancer',  hp:10, move:4, range:2, dmg:3, shove:1, color:'#f5821f', dark:'#a34e08', ability:'piercePush',   role:'PIERCE' },
  { id:'broccoli', name:'Brock',   title:'Broccoli Brute', hp:18, move:2, range:1, dmg:4, shove:2, color:'#2e9e4f', dark:'#176b32', ability:'quakeShove',   role:'SHOVE 2' },
  { id:'pea',      name:'Pea',     title:'Pea Archer',     hp:9,  move:3, range:3, dmg:3, shove:0, color:'#7ed321', dark:'#4a8a12', ability:'peaVolley',    role:'RANGE 3' },
  { id:'corn',     name:'Corna',   title:'Corn Mage',      hp:9,  move:3, range:2, dmg:2, shove:1, color:'#ffc61a', dark:'#b8860b', ability:'sunbeam',      role:'SUNBEAM' },
  { id:'pumpkin',  name:'Pum',     title:'Pumpkin Tank',   hp:20, move:2, range:1, dmg:3, shove:1, color:'#ff7a1a', dark:'#b34d00', ability:'vineWall',     role:'WALL' },
  { id:'radish',   name:'Rada',    title:'Radish Rogue',   hp:10, move:5, range:1, dmg:4, shove:1, color:'#ff5f8f', dark:'#c22a5a', ability:'swapPlaces',   role:'SWAP' },
  { id:'beet',     name:'Bea',     title:'Beet Healer',    hp:11, move:3, range:2, dmg:1, shove:1, color:'#b03a7a', dark:'#701f4e', ability:'healingRain',  role:'HEAL' },
  { id:'pepper',   name:'Pep',     title:'Pepper Pyro',    hp:10, move:3, range:2, dmg:4, shove:1, color:'#d7263d', dark:'#8f1426', ability:'pepperBlast',  role:'BLAST' },
  { id:'cabbage',  name:'Cab',     title:'Cabbage Guard',  hp:16, move:2, range:1, dmg:2, shove:2, color:'#58b368', dark:'#2f7a42', ability:'leafShield',   role:'GUARD' },
  { id:'onion',    name:'Oni',     title:'Onion Bard',     hp:11, move:3, range:2, dmg:2, shove:1, color:'#c9a7eb', dark:'#7d5ba6', ability:'tearGas',      role:'STUN' },
  { id:'melon',    name:'Mela',    title:'Melon Catapult', hp:12, move:2, range:3, dmg:5, shove:2, color:'#1faa6b', dark:'#0d6e42', ability:'melonLob',     role:'LOB +SHOVE' },
];
export const HERO_COUNT = HEROES.length; // 12 unit types, truthful badge
export function heroById(id) { return HEROES.find(h => h.id === id); }
export function heroPowerScore(hero) { return hero.hp + hero.move * 2 + hero.range * 3 + hero.dmg * 3 + hero.shove * 4; }
export function startingSquad() { return ['tomato', 'carrot', 'broccoli', 'corn']; }
export function squadShoveTotal(ids) { return ids.reduce((s, id) => s + heroById(id).shove, 0); }
