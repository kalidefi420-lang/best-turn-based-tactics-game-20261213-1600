// Sproutguard v2 — thirty-two hero abilities plus the boon pool.
// Each ability is executable: main.js resolves `kind` (shove / strike / heal /
// snare / buff / blast) with the numbers below, forecast through combat.js.
// Boons are the between-stage choice; every boon changes a real rule.

export const ABILITY_COUNT = 32;
export const BOON_COUNT = 9;

export function abilityById(id) { return ABILITIES.find((a) => a.id === id); }
export function abilitiesForHero(hero) { return hero.abilities.map(abilityById); }
export function abilityReady(unit, ability) {
  return (unit.cooldowns[ability.id] || 0) <= 0;
}
export function tickCooldowns(unit) {
  for (const id of Object.keys(unit.cooldowns)) {
    if (unit.cooldowns[id] > 0) unit.cooldowns[id] -= 1;
  }
}
export function boonById(id) { return BOONS.find((b) => b.id === id); }
export function draftBoons(seed, owned) {
  const pool = BOONS.filter((b) => !owned.includes(b.id));
  const out = [];
  let s = seed >>> 0;
  while (out.length < 3 && pool.length > 0) {
    s = (s * 1664525 + 1013904223) >>> 0;
    out.push(pool.splice(s % pool.length, 1)[0]);
  }
  return out;
}
export function hazardBonusWithBoons(base, boons) {
  return base + (boons.includes('barbed-beds') ? 1 : 0);
}
export function critChanceWithBoons(base, boons) {
  return base + (boons.includes('keen-pruners') ? 10 : 0);
}

// kind: shove (damage + push), strike, heal, snare (no move next phase),
// buff (self/ally guard), blast (target + neighbours, half shove)
export const ABILITIES = [
  { id: 'lance-shove',    name: 'LANCE SHOVE',    kind: 'shove',  power: 3, shove: 2, range: 1, cooldown: 2, text: 'Push 2 tiles. Hazard bonus applies twice over.' },
  { id: 'thorn-lunge',    name: 'THORN LUNGE',    kind: 'strike', power: 5, shove: 1, range: 1, cooldown: 3, text: '+2 damage if the pest ends in thorns.' },
  { id: 'pinning-pod',    name: 'PINNING POD',    kind: 'snare',  power: 2, shove: 0, range: 3, cooldown: 2, text: 'Pest cannot move next phase.' },
  { id: 'ricochet-pea',   name: 'RICOCHET PEA',   kind: 'blast',  power: 3, shove: 1, range: 3, cooldown: 3, text: 'Bounces to pests beside the target.' },
  { id: 'shield-bash',    name: 'SHIELD BASH',    kind: 'shove',  power: 2, shove: 2, range: 1, cooldown: 2, text: 'Low damage, huge push. Walls hurt.' },
  { id: 'layer-guard',    name: 'LAYER GUARD',    kind: 'buff',   power: 0, shove: 0, range: 0, cooldown: 3, text: 'Guard: take half damage until next round.' },
  { id: 'spore-mend',     name: 'SPORE MEND',     kind: 'heal',   power: 8, shove: 0, range: 2, cooldown: 2, text: 'Heal an ally (or a sprout) for 8.' },
  { id: 'sleep-spores',   name: 'SLEEP SPORES',   kind: 'snare',  power: 0, shove: 0, range: 2, cooldown: 3, text: 'Pest skips its telegraphed attack.' },
  { id: 'ground-slam',    name: 'GROUND SLAM',    kind: 'blast',  power: 4, shove: 1, range: 1, cooldown: 3, text: 'Every pest beside Gus is shoved outward.' },
  { id: 'belly-bounce',   name: 'BELLY BOUNCE',   kind: 'shove',  power: 4, shove: 3, range: 1, cooldown: 3, text: 'Push 3 tiles. Pond is a long way down.' },
  { id: 'feint-step',     name: 'FEINT STEP',     kind: 'strike', power: 4, shove: 1, range: 1, cooldown: 2, text: 'Always counts as flanking (+15 hit).' },
  { id: 'garlic-fume',    name: 'GARLIC FUME',    kind: 'blast',  power: 2, shove: 1, range: 1, cooldown: 2, text: 'Pests beside Wren recoil one tile.' },
  { id: 'root-snare',     name: 'ROOT SNARE',     kind: 'snare',  power: 3, shove: 0, range: 2, cooldown: 2, text: 'Roots hold the pest in place.' },
  { id: 'beet-burst',     name: 'BEET BURST',     kind: 'blast',  power: 5, shove: 1, range: 2, cooldown: 3, text: 'Staining blast, neighbours splashed.' },
  { id: 'kernel-mortar',  name: 'KERNEL MORTAR',  kind: 'blast',  power: 5, shove: 1, range: 4, cooldown: 3, text: 'Lobbed shot ignores hedge cover.' },
  { id: 'popcorn-blast',  name: 'POPCORN BLAST',  kind: 'shove',  power: 3, shove: 2, range: 3, cooldown: 2, text: 'Explosive kernels push at range.' },
  { id: 'hedge-slip',     name: 'HEDGE SLIP',     kind: 'buff',   power: 0, shove: 0, range: 0, cooldown: 2, text: 'Move again after acting this round.' },
  { id: 'mark-prey',      name: 'MARK PREY',      kind: 'snare',  power: 1, shove: 0, range: 3, cooldown: 2, text: 'Marked pest takes +2 from every hit.' },
  { id: 'sunbeam',        name: 'SUNBEAM',        kind: 'strike', power: 6, shove: 0, range: 3, cooldown: 3, text: 'No shove, just light. Ignores cover.' },
  { id: 'photosynthesis', name: 'PHOTOSYNTHESIS', kind: 'heal',   power: 6, shove: 0, range: 0, cooldown: 3, text: 'Heal self 6 standing in the sun.' },
  { id: 'charge-shove',   name: 'CHARGE SHOVE',   kind: 'shove',  power: 4, shove: 2, range: 1, cooldown: 2, text: '+1 damage per tile moved this round.' },
  { id: 'stalk-vault',    name: 'STALK VAULT',    kind: 'buff',   power: 0, shove: 0, range: 0, cooldown: 2, text: 'Leap: ignore terrain cost this move.' },
  { id: 'earthwall',      name: 'EARTHWALL',      kind: 'buff',   power: 0, shove: 0, range: 0, cooldown: 3, text: 'Raise a wall tile beside Otto (shove target).' },
  { id: 'taunt-root',     name: 'TAUNT ROOT',     kind: 'buff',   power: 0, shove: 0, range: 0, cooldown: 3, text: 'Pests telegraph Otto instead of sprouts.' },
  { id: 'backstab-vine',  name: 'BACKSTAB VINE',  kind: 'strike', power: 6, shove: 1, range: 1, cooldown: 3, text: 'Double crit chance from behind.' },
  { id: 'thorn-veil',     name: 'THORN VEIL',     kind: 'buff',   power: 0, shove: 0, range: 0, cooldown: 3, text: 'Attackers take 3 thorn damage back.' },
  { id: 'sprinkler-trap', name: 'SPRINKLER TRAP', kind: 'blast',  power: 3, shove: 1, range: 2, cooldown: 2, text: 'Soaks a tile: pests there count as in pond.' },
  { id: 'patch-up',       name: 'PATCH UP',       kind: 'heal',   power: 7, shove: 0, range: 1, cooldown: 2, text: 'Tinker repairs ally or sprout for 7.' },
  { id: 'fate-omen',      name: 'FATE OMEN',      kind: 'strike', power: 5, shove: 1, range: 3, cooldown: 2, text: 'Foreseen: this attack cannot miss.' },
  { id: 'void-bloom',     name: 'VOID BLOOM',     kind: 'blast',  power: 6, shove: 2, range: 2, cooldown: 4, text: 'Bloom pulls then throws pests outward.' },
  { id: 'royal-decree',   name: 'ROYAL DECREE',   kind: 'buff',   power: 0, shove: 0, range: 0, cooldown: 4, text: 'Every hero may act again this round.' },
  { id: 'leaf-armour',    name: 'LEAF ARMOUR',    kind: 'buff',   power: 0, shove: 0, range: 0, cooldown: 3, text: 'Whole squad guards until next round.' },
];

// 32 ability definitions ship, two per hero across all sixteen heroes.
export const BOONS = [
  { id: 'barbed-beds',   name: 'BARBED BEDS',   text: 'Thorn/pond/wall hazard bonus +1.',        icon: 'thorns' },
  { id: 'deep-roots',    name: 'DEEP ROOTS',    text: 'Every hero +4 max HP.',                   icon: 'root' },
  { id: 'swift-sap',     name: 'SWIFT SAP',     text: 'Every hero +1 move.',                     icon: 'leaf' },
  { id: 'iron-trowel',   name: 'IRON TROWEL',   text: 'Every hero +1 attack damage.',            icon: 'trowel' },
  { id: 'long-haft',     name: 'LONG HAFT',     text: 'Every shove pushes +1 tile.',             icon: 'haft' },
  { id: 'keen-pruners',  name: 'KEEN PRUNERS',  text: '+10% crit chance for the squad.',         icon: 'pruner' },
  { id: 'second-sun',    name: 'SECOND SUN',    text: 'Sprouts heal 2 at each round start.',     icon: 'sun' },
  { id: 'hedge-ward',    name: 'HEDGE WARD',    text: 'Heroes in hedge cover take −2 damage.',   icon: 'hedge' },
  { id: 'seed-vault',    name: 'SEED VAULT',    text: 'Revive one fallen hero per stage.',       icon: 'seed' },
];
