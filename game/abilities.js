// Sproutguard v3 — abilities.js
// 32 hero abilities (two per hero) plus the boon draft. Boons are build
// identity: every boon in the pool scales the shove engine, none is
// defensive filler. Draft priority the squad screen teaches:
//   1. Barbed Beds  — thorn/pond/wall hazard +1, scales EVERY shove
//   2. Long Haft    — every shove pushes +1 tile (reach deeper hazards)
//   3. Keen Pruners — +10% crit for the whole squad
// Boons stack: two Barbed Beds picks read "THORNS +2" on the squad screen
// and add +2 to every hazard tile for the rest of the campaign.

export const abilityCount = 32;

// kind: shove (push + hazard), pin (snare, no move), mark (+hit taken),
// heal, blast (ranged damage, no push), rally (buff allies), plant (thorn tile)
export const ABILITIES = [
  { id: 'bram-lance',    hero: 'bram',  name: 'Lance Shove',    kind: 'shove', power: 1, range: 1, desc: 'Push 1 extra tile into hazard' },
  { id: 'bram-charge',   hero: 'bram',  name: 'Carrot Charge',  kind: 'shove', power: 2, range: 1, desc: '+2 dmg when shoving' },
  { id: 'mira-pin',      hero: 'mira',  name: 'Pea Pin',        kind: 'pin',   power: 2, range: 3, desc: 'Snare a pest: it cannot move' },
  { id: 'mira-mark',     hero: 'mira',  name: 'Mark Target',    kind: 'mark',  power: 20, range: 4, desc: 'Marked pests take +20 hit' },
  { id: 'tomas-guard',   hero: 'tomas', name: 'Onion Guard',    kind: 'rally', power: 2, range: 1, desc: 'Adjacent allies +2 DEF' },
  { id: 'tomas-peel',    hero: 'tomas', name: 'Peel Layers',   kind: 'heal',  power: 6, range: 1, desc: 'Heal an ally for 6' },
  { id: 'gus-slam',      hero: 'gus',   name: 'Pumpkin Slam',   kind: 'shove', power: 2, range: 1, desc: 'Huge shove, +2 hazard dmg' },
  { id: 'gus-root',      hero: 'gus',   name: 'Root Wall',      kind: 'plant', power: 1, range: 1, desc: 'Grow a thorn tile beside Gus' },
  { id: 'poppy-spore',   hero: 'poppy', name: 'Spore Mend',     kind: 'heal',  power: 8, range: 2, desc: 'Heal an ally for 8' },
  { id: 'poppy-daze',    hero: 'poppy', name: 'Daze Spores',    kind: 'pin',   power: 3, range: 2, desc: 'Daze: pest intent -3 dmg' },
  { id: 'otto-brace',    hero: 'otto',  name: 'Brace',          kind: 'rally', power: 3, range: 1, desc: 'Otto cannot be pushed, +3 DEF' },
  { id: 'otto-shove',    hero: 'otto',  name: 'Shield Shove',   kind: 'shove', power: 1, range: 1, desc: 'Push a pest off the sprouts' },
  { id: 'rhea-dash',     hero: 'rhea',  name: 'Rhubarb Dash',   kind: 'shove', power: 1, range: 1, desc: 'Move again after shoving' },
  { id: 'rhea-sweep',    hero: 'rhea',  name: 'Stalk Sweep',    kind: 'blast', power: 3, range: 1, desc: 'Hit every adjacent pest' },
  { id: 'ivy-thorn',     hero: 'ivy',   name: 'Thorn Kiss',     kind: 'blast', power: 5, range: 1, desc: 'Crits deal double' },
  { id: 'ivy-snare',     hero: 'ivy',   name: 'Vine Snare',     kind: 'pin',   power: 2, range: 2, desc: 'Root a pest in place' },
  { id: 'king-decree',   hero: 'king',  name: 'Royal Decree',   kind: 'mark',  power: 15, range: 3, desc: 'All pests take +15 hit' },
  { id: 'king-feast',    hero: 'king',  name: 'Cabbage Feast',  kind: 'heal',  power: 5, range: 2, desc: 'Heal the whole squad 5' },
  { id: 'sol-beam',      hero: 'sol',   name: 'Sunbeam',        kind: 'blast', power: 5, range: 3, desc: 'Burning ranged hit' },
  { id: 'sol-bloom',     hero: 'sol',   name: 'Bloom',          kind: 'heal',  power: 7, range: 3, desc: 'Heal an ally for 7' },
  { id: 'wren-flurry',   hero: 'wren',  name: 'Garlic Flurry',  kind: 'shove', power: 1, range: 1, desc: 'Shove twice, half dmg each' },
  { id: 'wren-duel',     hero: 'wren',  name: 'Duel',           kind: 'mark',  power: 25, range: 1, desc: '+25 hit on one pest' },
  { id: 'bea-hex',       hero: 'bea',   name: 'Beet Hex',       kind: 'mark',  power: 20, range: 3, desc: 'Hexed pests take +20 hit' },
  { id: 'bea-bolt',      hero: 'bea',   name: 'Root Bolt',      kind: 'blast', power: 4, range: 3, desc: 'Ranged root damage' },
  { id: 'cob-mortar',    hero: 'cob',   name: 'Kernel Mortar',  kind: 'blast', power: 5, range: 4, desc: 'Lobbed kernels, long range' },
  { id: 'cob-shove',     hero: 'cob',   name: 'Husk Blast',     kind: 'shove', power: 1, range: 2, desc: 'Ranged shove at range 2' },
  { id: 'fern-scout',    hero: 'fern',  name: 'Scout Ahead',    kind: 'rally', power: 2, range: 0, desc: '+2 move this round' },
  { id: 'fern-arrow',    hero: 'fern',  name: 'Fern Arrow',     kind: 'pin',   power: 2, range: 3, desc: 'Pin a pest from range' },
  { id: 'nils-fix',      hero: 'nils',  name: 'Field Repair',   kind: 'heal',  power: 6, range: 2, desc: 'Repair shrine or ally 6' },
  { id: 'nils-trap',     hero: 'nils',  name: 'Thorn Trap',     kind: 'plant', power: 1, range: 2, desc: 'Plant a thorn tile at range' },
  { id: 'uma-fate',      hero: 'uma',   name: 'Read Fate',      kind: 'mark',  power: 30, range: 3, desc: 'Next hit on target cannot miss' },
  { id: 'uma-void',      hero: 'uma',   name: 'Void Seed',      kind: 'blast', power: 6, range: 3, desc: 'Heavy oracle blast' },
];

export function abilitiesForHero(heroId) {
  return ABILITIES.filter((a) => a.hero === heroId);
}

// ---- boons: the shove-engine draft -------------------------------------
export const BOON_BARBED_BEDS = 'barbedBeds';
export const BOON_LONG_HAFT = 'longHaft';
export const BOON_KEEN_PRUNERS = 'keenPruners';

export const BOONS = [
  { id: BOON_BARBED_BEDS,  rank: 1, name: 'BARBED BEDS',  desc: 'Thorn / pond / wall hazard +1', detail: 'Scales every shove you land' },
  { id: BOON_LONG_HAFT,    rank: 2, name: 'LONG HAFT',    desc: 'Every shove pushes +1 tile',    detail: 'Reach the deep thorn beds' },
  { id: BOON_KEEN_PRUNERS, rank: 3, name: 'KEEN PRUNERS', desc: '+10% crit for the squad',       detail: 'Crits double the hazard too' },
  { id: 'heavyHeads',  rank: 4, name: 'HEAVY HEADS',  desc: 'Shove damage +1',              detail: 'Bigger bodies, harder pushes' },
  { id: 'thornSeeds',  rank: 5, name: 'THORN SEEDS',  desc: 'Start each stage: +3 thorn tiles', detail: 'The garden fights back' },
  { id: 'secondShove', rank: 6, name: 'SECOND SHOVE', desc: 'First shove each round is free', detail: 'Chain two pests into one bed' },
];

export function emptyBoonStacks() {
  return { barbedBeds: 0, longHaft: 0, keenPruners: 0, heavyHeads: 0, thornSeeds: 0, secondShove: 0 };
}

// Cumulative effect of every stacked pick — the squad screen prints this.
export function boonStackEffect(boons) {
  return {
    hazardBonus: boons.barbedBeds,          // +1 hazard dmg per Barbed Beds
    shoveTiles: 1 + boons.longHaft,         // base push 1, +1 per Long Haft
    critBonus: boons.keenPruners * 10,      // +10% crit per Keen Pruners
    shoveDamageBonus: boons.heavyHeads,
    bonusThornTiles: boons.thornSeeds * 3,
    freeFirstShove: boons.secondShove > 0,
  };
}

export function boonStackSummary(boons) {
  const fx = boonStackEffect(boons);
  const parts = [];
  if (boons.barbedBeds > 0) parts.push('THORNS +' + boons.barbedBeds);
  if (boons.longHaft > 0) parts.push('SHOVE +' + boons.longHaft + ' TILE');
  if (boons.keenPruners > 0) parts.push('CRIT +' + fx.critBonus + '%');
  if (boons.heavyHeads > 0) parts.push('SHOVE DMG +' + boons.heavyHeads);
  return parts.length ? parts.join(' · ') : 'NO BOONS YET — WIN A STAGE';
}

// The three cards the draft offers, best first (priority order is the lesson).
export function boonDraftChoices(boons) {
  const sorted = [...BOONS].sort((a, b) => a.rank - b.rank);
  return sorted.slice(0, 3).map((b) => ({ ...b, stacks: boons[b.id] || 0 }));
}
