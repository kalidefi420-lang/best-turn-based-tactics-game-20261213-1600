// Sproutguard v5 — forty-one abilities. Every verb either shoves a pest toward a
// hazard, pins it inside one, or protects a sprout. No defensive boons, ever.
'use strict';
const abilityBook = {};
function defineAbility(id, name, ap, range, kind, blurb) {
  abilityBook[id] = { id, name, ap, range, kind, blurb };
}
// Core shove verbs — terrain is the weapon.
defineAbility('shove', 'Shove', 1, 1, 'shove', 'Push into hazards. Chains through pests.');
defineAbility('longLunge', 'Long Lunge', 1, 2, 'shove', 'Shove from 2 tiles. +1 push tile.');
defineAbility('dashShove', 'Dash Shove', 1, 3, 'shove', 'Move then shove in one action.');
defineAbility('shoulderCheck', 'Shoulder Check', 1, 1, 'shove', 'Heavy shove: +2 damage on impact.');
defineAbility('pondPush', 'Pond Push', 1, 2, 'shove', 'Shove toward water; current carries +1.');
defineAbility('bounceShot', 'Bounce Shot', 1, 3, 'shove', 'Ranged shove; wall bounce deals +4.');
// Setup and pin verbs — hold the target inside the hazard.
defineAbility('pinSnare', 'Pin Snare', 1, 3, 'pin', 'Pin a pest in place for 1 round. It takes hazard damage again.');
defineAbility('markThorns', 'Thorn Mark', 1, 3, 'mark', 'Marked pest takes +2 from every hazard.');
defineAbility('scoutMark', 'Scout Mark', 0, 4, 'mark', 'Reveal intent; +10 hit against it.');
defineAbility('rootWall', 'Root Wall', 1, 2, 'wall', 'Grow a hedge that blocks escape routes.');
defineAbility('thornToss', 'Thorn Toss', 1, 3, 'terrain', 'Grow thorns on a soil tile.');
defineAbility('volley', 'Pea Volley', 1, 3, 'strike', 'Ranged hit; flank bonus applies.');
// Support verbs — perfect protection is non-negotiable.
defineAbility('flankCut', 'Flank Cut', 1, 1, 'strike', 'Melee hit; +2 damage from the flank.');
defineAbility('mendSprout', 'Mend Sprout', 1, 2, 'heal', 'Restore 6 HP to a sprout or the shrine.');
defineAbility('pureHeal', 'Pure Heal', 1, 3, 'heal', 'Restore 8 HP to an ally.');
defineAbility('rally', 'Rally', 1, 0, 'buff', 'Squad +5 hit and +5 crit this round.');
defineAbility('sporeVeil', 'Spore Veil', 1, 2, 'buff', 'Ally takes half damage this round.');
defineAbility('bodyBlock', 'Body Block', 0, 0, 'wall', 'Stand in the lane: pests must go through you.');
defineAbility('swapStep', 'Swap Step', 0, 3, 'move', 'Swap places with an ally.');
// The wider book: twenty-two more verbs unlocked across the campaign.
[
  ['hookDrag', 'Hook Drag', 1, 2, 'shove', 'Drag a pest 1 tile toward you, into hazard.'],
  ['sweepArc', 'Sweep Arc', 2, 1, 'shove', 'Shove every adjacent pest outward.'],
  ['catapultVine', 'Catapult Vine', 2, 2, 'shove', 'Launch a pest 3 tiles over the beds.'],
  ['thornLash', 'Thorn Lash', 1, 2, 'pin', 'Pin and drag 1 tile into thorns.'],
  ['mudTrap', 'Mud Trap', 1, 2, 'pin', 'Pest loses its move next round.'],
  ['netCanopy', 'Net Canopy', 2, 3, 'pin', 'Pin two adjacent pests at once.'],
  ['briarSeed', 'Briar Seed', 1, 3, 'terrain', 'Thorns spread to a second tile.'],
  ['floodGate', 'Flood Gate', 2, 3, 'terrain', 'Turn soil into pond for 2 rounds.'],
  ['stoneRaise', 'Stone Raise', 1, 2, 'terrain', 'Raise a wall: bounce pests off it.'],
  ['highBed', 'High Bed', 1, 2, 'terrain', 'Raise a bed: +5 hit from the top.'],
  ['sunLance', 'Sun Lance', 1, 4, 'strike', 'Long-range hit; crits in daylight.'],
  ['seedMortar', 'Seed Mortar', 2, 4, 'strike', 'Splash hit that also shoves.'],
  ['pruneStrike', 'Prune Strike', 1, 1, 'strike', 'Hit; +3 if target stands in hazard.'],
  ['guardianStance', 'Guardian Stance', 1, 0, 'wall', 'Adjacent sprouts cannot be targeted.'],
  ['funnelRoots', 'Funnel Roots', 2, 3, 'wall', 'Two hedges funnel pests to thorns.'],
  ['secondWind', 'Second Wind', 1, 0, 'heal', 'Heal self 6 and refresh move.'],
  ['dewBlessing', 'Dew Blessing', 1, 3, 'heal', 'Heal ally and cleanse pin.'],
  ['shrineWard', 'Shrine Ward', 2, 0, 'buff', 'Shrine takes no damage this round.'],
  ['thornChorus', 'Thorn Chorus', 2, 0, 'buff', 'All hazards +2 this round.'],
  ['critFocus', 'Crit Focus', 1, 0, 'buff', '+20 crit this round. Crits spike hazards.'],
  ['tempoStep', 'Tempo Step', 0, 0, 'move', 'Move 2 extra tiles this round.'],
  ['leapBed', 'Leap Bed', 0, 3, 'move', 'Leap over a bed or hedge.'],
].forEach(a => defineAbility(a[0], a[1], a[2], a[3], a[4], a[5]));
const abilityCount = Object.keys(abilityBook).length; // 41
// Boon draft priority is fixed by doctrine: Barbed Beds first, always.
const boonDraft = [
  { id: 'barbedBeds', name: 'BARBED BEDS', priority: 1, text: 'Thorn / pond / wall hazard +2 per stack', sub: 'Stacks to x3: thorns +6 cumulative' },
  { id: 'longHaft', name: 'LONG HAFT', priority: 2, text: 'Every shove pushes +1 tile', sub: 'Reach the deep thorn beds' },
  { id: 'keenPruners', name: 'KEEN PRUNERS', priority: 3, text: '+10% crit for the squad', sub: 'Crits spike the hazard too' },
  { id: 'thornSpread', name: 'THORN SPREAD', priority: 4, text: 'Pests dying in thorns grow new thorns', sub: 'The bed feeds itself' },
  { id: 'pinMastery', name: 'PIN MASTERY', priority: 5, text: 'Pins last +1 round', sub: 'Hold them in the hazard' },
  { id: 'chainLinks', name: 'CHAIN LINKS', priority: 6, text: 'Chain shoves deal +1 per link', sub: 'Collisions compound' },
];
const boonById = id => boonDraft.find(b => b.id === id);
