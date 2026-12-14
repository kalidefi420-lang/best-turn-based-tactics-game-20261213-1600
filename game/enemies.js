// Sproutguard v3 — enemies.js
// 16 pest kinds, 4 of them bosses. Bosses are WEAK TO THORNS x2: their
// huge bodies tear worse in the beds, which is exactly why the cover
// forecast reads "3 + THORNS 12 = 15 LETHAL" — hazard damage, multiplied,
// is how a 3-attack carrot kills a 34-HP boss. Every pest telegraphs its
// next hit (intent damage + target) a full round ahead: perfect
// information, the tactics promise. You lose to angles, never to surprises.

export const pestKindCount = 16;
export const bossCount = 4;

// shape: sprite family in art.js. weakThorns: hazard multiplier in thorns.
export const PEST_KINDS = [
  { id: 'aphid',    name: 'APHID',    hp: 8,  atk: 2, mov: 3, range: 1, shape: 'aphid',   body: '#7fae2e', dark: '#4c6b16', boss: false, weakThorns: 1 },
  { id: 'mite',     name: 'MITE',     hp: 6,  atk: 2, mov: 4, range: 1, shape: 'mite',    body: '#c0392b', dark: '#7b241c', boss: false, weakThorns: 1 },
  { id: 'slug',     name: 'SLUGGO',   hp: 14, atk: 3, mov: 2, range: 1, shape: 'slug',    body: '#9aa860', dark: '#626e38', boss: false, weakThorns: 1 },
  { id: 'wasp',     name: 'WASP',     hp: 9,  atk: 3, mov: 4, range: 1, shape: 'wasp',    body: '#e6b800', dark: '#2b2b2b', boss: false, weakThorns: 1 },
  { id: 'cater',    name: 'CATERPILLAR', hp: 11, atk: 3, mov: 2, range: 1, shape: 'caterpillar', body: '#4caf50', dark: '#2e6b30', boss: false, weakThorns: 1 },
  { id: 'gnaw',     name: 'GNAW',     hp: 12, atk: 3, mov: 3, range: 1, shape: 'gnaw',    body: '#5d4037', dark: '#33231d', boss: false, weakThorns: 1 },
  { id: 'spitter',  name: 'SPITTER',  hp: 9,  atk: 3, mov: 3, range: 3, shape: 'spitter', body: '#26a69a', dark: '#14665e', boss: false, weakThorns: 1 },
  { id: 'beetle',   name: 'BEETLE',   hp: 16, atk: 4, mov: 2, range: 1, shape: 'gnaw',    body: '#37474f', dark: '#1c262b', boss: false, weakThorns: 1 },
  { id: 'moth',     name: 'MOTH',     hp: 10, atk: 3, mov: 4, range: 2, shape: 'moth',    body: '#b39ddb', dark: '#6a4c93', boss: false, weakThorns: 1 },
  { id: 'snail',    name: 'SNAIL',    hp: 18, atk: 2, mov: 2, range: 1, shape: 'slug',    body: '#d7a05a', dark: '#8f6224', boss: false, weakThorns: 1 },
  { id: 'hopper',   name: 'HOPPER',   hp: 10, atk: 4, mov: 5, range: 1, shape: 'aphid',   body: '#66bb6a', dark: '#35703a', boss: false, weakThorns: 1 },
  { id: 'tick',     name: 'TICK',     hp: 7,  atk: 4, mov: 3, range: 1, shape: 'mite',    body: '#8e44ad', dark: '#55246b', boss: false, weakThorns: 1 },
  { id: 'mother-gnaw',  name: 'MOTHER GNAW',  hp: 34, atk: 5, mov: 3, range: 1, shape: 'gnaw',  body: '#6d2b1f', dark: '#3d150d', boss: true, weakThorns: 2, title: 'WEAK: THORNS x2' },
  { id: 'elder-slug',   name: 'ELDER SLUG',   hp: 40, atk: 4, mov: 2, range: 1, shape: 'slug',  body: '#7d8c4a', dark: '#47522a', boss: true, weakThorns: 2, title: 'WEAK: THORNS x2' },
  { id: 'queen-wasp',   name: 'QUEEN WASP',   hp: 30, atk: 6, mov: 4, range: 1, shape: 'wasp',  body: '#f0a500', dark: '#26221a', boss: true, weakThorns: 2, title: 'WEAK: THORNS x2' },
  { id: 'king-locust',  name: 'KING LOCUST',  hp: 36, atk: 5, mov: 4, range: 1, shape: 'aphid', body: '#8a6d1f', dark: '#54400e', boss: true, weakThorns: 2, title: 'WEAK: THORNS x2' },
];

export function pestKindById(id) {
  return PEST_KINDS.find((p) => p.id === id) || PEST_KINDS[0];
}

let pestSerial = 0;
export function makePestInstance(kindId, x, y, hpScale) {
  const base = pestKindById(kindId);
  pestSerial += 1;
  const hp = Math.round(base.hp * (hpScale || 1));
  return {
    uid: 'pest-' + kindId + '-' + pestSerial, kind: 'pest', refId: kindId,
    name: base.name, species: base.boss ? 'BOSS' : 'PEST', role: 'PEST',
    x, y, hp, maxHp: hp, atk: base.atk, mov: base.mov, range: base.range,
    crit: 5, acted: false, moved: false, boss: base.boss,
    weakThorns: base.weakThorns, intent: null, snared: 0, marked: 0,
  };
}

export function isBossKind(kindId) {
  return pestKindById(kindId).boss;
}
