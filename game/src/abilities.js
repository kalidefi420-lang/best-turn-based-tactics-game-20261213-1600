// abilities.js — 18 abilities. The garden verbs: shove, flood, sunbeam, swap.
// Positioning is the puzzle: every ability moves a pest somewhere worse.
export const ABILITIES = [
  { id:'shieldSlam',  name:'Shield Slam',  icon:'SHOVE',  dmg:3, shove:2, range:1, text:'Hit + shove 2' },
  { id:'piercePush',  name:'Pierce Push',  icon:'PIERCE', dmg:3, shove:1, range:2, text:'Line hit + shove' },
  { id:'quakeShove',  name:'Quake Shove',  icon:'QUAKE',  dmg:2, shove:2, range:1, text:'All adjacent shoved' },
  { id:'peaVolley',   name:'Pea Volley',   icon:'VOLLEY', dmg:2, shove:0, range:3, text:'3 peas, 3 targets' },
  { id:'sunbeam',     name:'Sunbeam',      icon:'SUN',    dmg:4, shove:0, range:3, text:'Beam burns a row' },
  { id:'vineWall',    name:'Vine Wall',    icon:'WALL',   dmg:0, shove:0, range:2, text:'Grow blocking vines' },
  { id:'swapPlaces',  name:'Swap Places',  icon:'SWAP',   dmg:1, shove:0, range:3, text:'Trade tiles with pest' },
  { id:'healingRain', name:'Healing Rain', icon:'RAIN',   dmg:-4,shove:0, range:2, text:'Heal allies +4' },
  { id:'pepperBlast', name:'Pepper Blast', icon:'BLAST',  dmg:4, shove:1, range:2, text:'Splash + shove' },
  { id:'leafShield',  name:'Leaf Shield',  icon:'GUARD',  dmg:0, shove:0, range:1, text:'Ally takes half' },
  { id:'tearGas',     name:'Tear Gas',     icon:'STUN',   dmg:1, shove:0, range:2, text:'Cancel pest intent' },
  { id:'melonLob',    name:'Melon Lob',    icon:'LOB',    dmg:5, shove:2, range:3, text:'Arc hit, big shove' },
  { id:'wateringFlood',name:'Watering Flood',icon:'FLOOD',dmg:2, shove:2, range:3, text:'Flood pushes a row' },
  { id:'thornSeed',   name:'Thorn Seed',   icon:'THORN',  dmg:0, shove:0, range:2, text:'Plant thorn hazard' },
  { id:'rootSnare',   name:'Root Snare',   icon:'ROOT',   dmg:1, shove:0, range:2, text:'Root pest in place' },
  { id:'pollenBurst', name:'Pollen Burst', icon:'POLLEN', dmg:2, shove:1, range:2, text:'Confuse: hits ally' },
  { id:'compostBomb', name:'Compost Bomb', icon:'BOMB',   dmg:6, shove:1, range:2, text:'Huge splash damage' },
  { id:'secondWind',  name:'Second Wind',  icon:'AGAIN',  dmg:0, shove:0, range:0, text:'Hero acts again' },
];
export const ABILITY_COUNT = ABILITIES.length; // 18, truthful badge
export function abilityById(id) { return ABILITIES.find(a => a.id === id); }
export function abilityPreview(ability, hazardBonus) {
  return ability.dmg > 0 ? ability.dmg + (hazardBonus || 0) : ability.dmg;
}
export function shoveAbilities() { return ABILITIES.filter(a => a.shove > 0); }
export function gardenVerbs() { return ['shoveIntoThorns', 'wateringFlood', 'sunbeam', 'swapPlaces', 'thornSeed']; }
