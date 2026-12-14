// Sproutguard squad: Bram, Mira, Tomas and Gus — four gardeners whose
// weapons move pests; the terrain does the killing. 12 abilities in all.
window.SG = window.SG || {};
SG.heroes = (function () {
  var ABILITIES = {
    shove:      { id: 'shove',      name: 'SHOVE',       ap: 1, range: 1, push: 1, dmg: 4, kind: 'shove',
                  text: 'Push a pest 1 tile. Chains into hazards.' },
    lanceShove: { id: 'lanceShove', name: 'LANCE SHOVE', ap: 1, range: 2, push: 1, dmg: 3, kind: 'shove',
                  text: 'Shove from 2 tiles away. +1 hazard dmg when it lands.' },
    rootStance: { id: 'rootStance', name: 'ROOT STANCE', ap: 1, range: 0, push: 0, dmg: 0, kind: 'self',
                  text: 'Gain 4 shield and hold this tile. Pests cannot push you.' },
    thornToss:  { id: 'thornToss',  name: 'THORN TOSS',  ap: 1, range: 3, push: 0, dmg: 0, kind: 'grow',
                  text: 'Grow a thorn bed on any soil tile within 3. New hazard, new trap.' },
    markPrey:   { id: 'markPrey',   name: 'MARK PREY',   ap: 1, range: 4, push: 0, dmg: 2, kind: 'mark',
                  text: 'Mark a pest: +2 hazard dmg whenever it lands in terrain.' },
    gustArrow:  { id: 'gustArrow',  name: 'GUST ARROW',  ap: 1, range: 3, push: 1, dmg: 3, kind: 'shove',
                  text: 'A pushing arrow from 3 tiles. Chains like any shove.' },
    mendSprout: { id: 'mendSprout', name: 'MEND',        ap: 1, range: 3, push: 0, dmg: -6, kind: 'heal',
                  text: 'Heal an ally or sprout for 6. Gardeners mend what pests gnaw.' },
    bellToll:   { id: 'bellToll',   name: 'BELL TOLL',   ap: 1, range: 2, push: 1, dmg: 2, kind: 'ring',
                  text: 'Ring the hand-bell: every adjacent pest is pushed 1 tile away.' },
    wardRoot:   { id: 'wardRoot',   name: 'WARD ROOT',   ap: 1, range: 3, push: 0, dmg: 0, kind: 'ward',
                  text: 'Ward a sprout: it takes no damage until your next turn.' },
    heavyShove: { id: 'heavyShove', name: 'HEAVY SHOVE', ap: 1, range: 1, push: 2, dmg: 5, kind: 'shove',
                  text: 'Push a pest 2 tiles. Long chains, deep hazards, big numbers.' },
    groundSlam: { id: 'groundSlam', name: 'GROUND SLAM', ap: 1, range: 1, push: 1, dmg: 3, kind: 'ring',
                  text: 'Slam the bed: adjacent pests bounce 1 tile into whatever waits.' },
    compost:    { id: 'compost',    name: 'COMPOST',     ap: 1, range: 2, push: 0, dmg: 0, kind: 'grow',
                  text: 'Turn a pond or hedge tile into rich soil — or soil into thorns.' }
  };
  var SQUAD = [
    { kind: 'bram',  name: 'BRAM',  role: 'CARROT KNIGHT', hp: 22, move: 3, speed: 9,
      blurb: 'First into the bed. His lance starts every chain shove.',
      abilities: ['shove', 'lanceShove', 'rootStance'] },
    { kind: 'mira',  name: 'MIRA',  role: 'PLUM ARCHER', hp: 16, move: 4, speed: 12,
      blurb: 'Marks the boss, then watches the thorns do the work.',
      abilities: ['gustArrow', 'markPrey', 'thornToss'] },
    { kind: 'tomas', name: 'TOMAS', role: 'GARLIC CLERIC', hp: 24, move: 3, speed: 7,
      blurb: 'Mends sprouts and rings pests straight off the terrace.',
      abilities: ['bellToll', 'mendSprout', 'wardRoot'] },
    { kind: 'gus',   name: 'GUS',   role: 'PUMPKIN BRUTE', hp: 30, move: 2, speed: 5,
      blurb: 'Two-tile heavy shoves. The deepest chains start with Gus.',
      abilities: ['heavyShove', 'groundSlam', 'compost'] }
  ];
  var BOONS = [
    { id: 'barbed',  name: 'BARBED BEDS',  rank: 1, text: 'Thorns deal +2 (6 → 8, weak pests take 16). The best boon in the garden — take it first.' },
    { id: 'longhaft',name: 'LONG HAFT',    rank: 2, text: 'Every shove pushes +1 tile. Chains reach hazards they never could before.' },
    { id: 'keen',    name: 'KEEN PRUNERS', rank: 3, text: '+10% hit and +15% crit on every shove. Reliable, never spectacular.' },
    { id: 'deeppond',name: 'DEEP PONDS',   rank: 4, text: 'Ponds deal +3 and drag pests 1 extra tile with the current.' },
    { id: 'highbeds',name: 'HIGH BEDS',    rank: 5, text: 'Shoving from high ground deals +3 and cannot miss.' },
    { id: 'secondwind',name:'SECOND WIND', rank: 6, text: 'The squad heals 6 after every stage. Sprouts heal 4.' },
    { id: 'thickskin',name:'THICK SKIN',   rank: 7, text: 'Heroes take 1 less damage from every pest bite.' },
    { id: 'swiftboots',name:'SWIFT BOOTS', rank: 8, text: '+1 move for the whole squad. Better angles, longer chains.' },
    { id: 'sproutheart',name:'SPROUT HEART',rank:9, text: 'Sprouts gain +6 max HP and mend 2 each round.' }
  ];
  function abilityById(id) { return ABILITIES[id]; }
  function heroDef(kind) { for (var i = 0; i < SQUAD.length; i++) if (SQUAD[i].kind === kind) return SQUAD[i]; return SQUAD[0]; }
  function boonOffer(seed, owned) { // best-first draft: the three strongest boons not yet taken
    return BOONS.filter(function (b) { return !(owned && owned[b.id]); }).slice(0, 3);
  }
  return { SQUAD: SQUAD, ABILITIES: ABILITIES, BOONS: BOONS,
           abilityCount: Object.keys(ABILITIES).length,
           abilityById: abilityById, heroDef: heroDef, boonOffer: boonOffer };
})();
