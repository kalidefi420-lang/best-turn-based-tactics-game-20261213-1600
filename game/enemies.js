// enemies.js — twenty pest kinds, six of them bosses. Every pest telegraphs
// its intent before it moves (see ai.js). Bosses carry a terrain weakness:
// shove the boss into the thing it fears and hazard damage doubles.

export const PESTS = [
  { id: 'aphid',    name: 'Aphid',          hp: 6,  atk: 2, move: 3, shape: 'beetle', body: '#8fbf4d', trim: '#4e7d2a', blurb: 'Swarm fodder. Chains beautifully.' },
  { id: 'beetle',   name: 'Beetle',         hp: 10, atk: 3, move: 3, shape: 'beetle', body: '#5b4a8a', trim: '#2f2650', blurb: 'Armoured shell, soft in thorns.' },
  { id: 'snail',    name: 'Snail',          hp: 12, atk: 2, move: 2, shape: 'snail',  body: '#d9b380', trim: '#a63d5c', blurb: 'Slow, heavy, chews sprouts.' },
  { id: 'slug',     name: 'Slug',           hp: 8,  atk: 2, move: 2, shape: 'slug',   body: '#b8c46a', trim: '#7d8a3a', blurb: 'Leaves a slick trail.' },
  { id: 'cater',    name: 'Caterpillar',    hp: 9,  atk: 3, move: 3, shape: 'cater',  body: '#69b455', trim: '#e4572e', blurb: 'Many legs, one appetite.' },
  { id: 'moth',     name: 'Moth',           hp: 7,  atk: 3, move: 4, shape: 'moth',   body: '#d8c9a3', trim: '#8a6d3b', blurb: 'Flutters over hedges.' },
  { id: 'wasp',     name: 'Wasp',           hp: 8,  atk: 4, move: 4, shape: 'wasp',   body: '#f2c14e', trim: '#3a2f1a', blurb: 'Fast sting, fragile wings.' },
  { id: 'ant',      name: 'Ant Soldier',    hp: 9,  atk: 3, move: 4, shape: 'ant',    body: '#a63d2a', trim: '#5e2015', blurb: 'Marches straight at sprouts.' },
  { id: 'mite',     name: 'Mite',           hp: 5,  atk: 2, move: 4, shape: 'beetle', body: '#c0392b', trim: '#6e1a12', blurb: 'Tiny. Chain-shove ammunition.' },
  { id: 'earwig',   name: 'Earwig',         hp: 10, atk: 4, move: 3, shape: 'cater',  body: '#7a4a21', trim: '#3f2610', blurb: 'Pincers first, questions never.' },
  { id: 'weevil',   name: 'Weevil',         hp: 11, atk: 3, move: 3, shape: 'beetle', body: '#6e7f8a', trim: '#39434a', blurb: 'Long snout, longer grudges.' },
  { id: 'grub',     name: 'Grub',           hp: 13, atk: 3, move: 2, shape: 'slug',   body: '#e8dcc3', trim: '#b08968', blurb: 'Fat, slow, sprout-hungry.' },
  { id: 'locust',   name: 'Locust',         hp: 9,  atk: 4, move: 5, shape: 'wasp',   body: '#8a9a3a', trim: '#4e5c1e', blurb: 'Leaps the whole bed.' },
  { id: 'spider',   name: 'Garden Spider',  hp: 10, atk: 4, move: 4, shape: 'spider', body: '#4a4a5e', trim: '#22222e', blurb: 'Waits by the hedge.' },
  { id: 'bossVex',  name: 'VEXA, Thornmother',   hp: 34, atk: 5, move: 3, shape: 'spider', body: '#6e1a3a', trim: '#e4572e', boss: true, weakThorns: true, blurb: 'BOSS · WEAK: THORNS x2' },
  { id: 'bossMire', name: 'MIRE, Pond Tyrant',   hp: 38, atk: 5, move: 2, shape: 'slug',   body: '#2a5e6e', trim: '#7fd0d8', boss: true, weakPond: true, blurb: 'BOSS · WEAK: POND x2' },
  { id: 'bossHorn', name: 'HORNFALL, Beetle King', hp: 42, atk: 6, move: 3, shape: 'beetle', body: '#3a2f5e', trim: '#f2c14e', boss: true, weakThorns: true, blurb: 'BOSS · WEAK: THORNS x2' },
  { id: 'bossSilk', name: 'SILK, Moth Matriarch', hp: 30, atk: 5, move: 4, shape: 'moth',   body: '#8a6d9e', trim: '#e8d8f0', boss: true, weakPond: true, blurb: 'BOSS · WEAK: POND x2' },
  { id: 'bossGnaw', name: 'GNAW, Root Eater',    hp: 40, atk: 6, move: 2, shape: 'cater',  body: '#5e3a1a', trim: '#e4572e', boss: true, weakThorns: true, blurb: 'BOSS · WEAK: THORNS x2' },
  { id: 'bossWasp', name: 'VESPER, Wasp Queen',  hp: 36, atk: 6, move: 4, shape: 'wasp',   body: '#8a6d1a', trim: '#2a1f05', boss: true, weakPond: true, blurb: 'BOSS · WEAK: POND x2' },
];

export const PEST_BY_ID = Object.fromEntries(PESTS.map((p) => [p.id, p]));
export const BOSS_IDS = PESTS.filter((p) => p.boss).map((p) => p.id);

export function pestCounts() {
  return { pests: PESTS.length, bosses: BOSS_IDS.length };
}

export function makePest(id, x, y, ascension = 0) {
  const def = PEST_BY_ID[id];
  const hpBonus = ascension * (def.boss ? 4 : 2);
  return {
    side: 'pest', defId: id, name: def.name, kind: def.blurb, role: def.boss ? 'BOSS' : 'PEST',
    x, y, hp: def.hp + hpBonus, maxHp: def.hp + hpBonus,
    atk: def.atk + Math.floor(ascension / 2), move: def.move, range: 1,
    shape: def.shape, body: def.body, trim: def.trim, boss: !!def.boss,
    weakThorns: !!def.weakThorns, weakPond: !!def.weakPond,
    shield: 0, moved: false, acted: false, marked: 0, rooted: 0,
    intent: null,
  };
}
