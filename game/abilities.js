// abilities.js — forty hero abilities (two per hero) plus the boon draft
// that stacks the shove engine between stages. Ability effects resolve by
// `kind` in combat.js: shove, heal, mark, root, shield, pull, seed, rally,
// dash, splash, trap, slick. Costs are action points; cooldowns in rounds.

export const ABILITIES = {
  longLunge:   { name: 'Long Lunge',    kind: 'shove',  cost: 1, cooldown: 2, power: 2, blurb: 'Shove +1 extra tile. Chain it.' },
  thornToss:   { name: 'Thorn Toss',    kind: 'seed',   cost: 1, cooldown: 3, power: 1, blurb: 'Grow thorns on a soil tile.' },
  markShot:    { name: 'Mark Shot',     kind: 'mark',   cost: 1, cooldown: 2, power: 2, blurb: 'Marked pest takes +2 hazard.' },
  rootArrow:   { name: 'Root Arrow',    kind: 'root',   cost: 1, cooldown: 3, power: 1, blurb: 'Root a pest for a round.' },
  rallyBanner: { name: 'Rally Banner',  kind: 'rally',  cost: 1, cooldown: 3, power: 10, blurb: 'Squad +10 hit this round.' },
  layerShield: { name: 'Layer Shield',  kind: 'shield', cost: 1, cooldown: 2, power: 4, blurb: 'Shield an ally for 4.' },
  sporeHeal:   { name: 'Spore Heal',    kind: 'heal',   cost: 1, cooldown: 2, power: 5, blurb: 'Heal an ally for 5.' },
  dewdrop:     { name: 'Dewdrop',       kind: 'heal',   cost: 1, cooldown: 1, power: 3, blurb: 'Heal an ally for 3.' },
  bellyShove:  { name: 'Belly Shove',   kind: 'shove',  cost: 1, cooldown: 2, power: 2, blurb: 'Shove every adjacent pest.' },
  rindGuard:   { name: 'Rind Guard',    kind: 'shield', cost: 1, cooldown: 3, power: 6, blurb: 'Shield self for 6.' },
  tuberWall:   { name: 'Tuber Wall',    kind: 'shield', cost: 1, cooldown: 2, power: 5, blurb: 'Shield self and neighbours.' },
  earthSlam:   { name: 'Earth Slam',    kind: 'splash', cost: 1, cooldown: 3, power: 2, blurb: '2 damage to adjacent pests.' },
  dashShove:   { name: 'Dash Shove',    kind: 'dash',   cost: 1, cooldown: 2, power: 3, blurb: 'Dash 3, then shove.' },
  quickPrune:  { name: 'Quick Prune',   kind: 'shove',  cost: 1, cooldown: 1, power: 1, blurb: 'A fast extra shove.' },
  vinePull:    { name: 'Vine Pull',     kind: 'pull',   cost: 1, cooldown: 2, power: 2, blurb: 'Pull a pest 2 tiles closer.' },
  thornSeed:   { name: 'Thorn Seed',    kind: 'seed',   cost: 1, cooldown: 2, power: 1, blurb: 'Grow thorns on soil.' },
  royalDecree: { name: 'Royal Decree',  kind: 'rally',  cost: 1, cooldown: 4, power: 15, blurb: 'Squad +15 hit this round.' },
  kernelBurst: { name: 'Kernel Burst',  kind: 'splash', cost: 1, cooldown: 3, power: 3, blurb: '3 damage around the King.' },
  sunMend:     { name: 'Sun Mend',      kind: 'heal',   cost: 1, cooldown: 2, power: 6, blurb: 'Heal an ally for 6.' },
  solarMark:   { name: 'Solar Mark',    kind: 'mark',   cost: 1, cooldown: 2, power: 3, blurb: 'Marked pest takes +3 hazard.' },
  feintShove:  { name: 'Feint Shove',   kind: 'shove',  cost: 1, cooldown: 2, power: 1, blurb: 'Shove sideways, flank free.' },
  leafStep:    { name: 'Leaf Step',     kind: 'dash',   cost: 1, cooldown: 2, power: 4, blurb: 'Dash 4 tiles.' },
  wardAura:    { name: 'Ward Aura',     kind: 'shield', cost: 1, cooldown: 3, power: 3, blurb: 'Shield the whole squad.' },
  cloveBash:   { name: 'Clove Bash',    kind: 'shove',  cost: 1, cooldown: 2, power: 2, blurb: 'Bash and shove 2 tiles.' },
  sporeMark:   { name: 'Spore Mark',    kind: 'mark',   cost: 1, cooldown: 1, power: 2, blurb: 'Marked pest takes +2 hazard.' },
  snareSeed:   { name: 'Snare Seed',    kind: 'root',   cost: 1, cooldown: 3, power: 1, blurb: 'Root a pest for a round.' },
  suckerShove: { name: 'Sucker Shove',  kind: 'shove',  cost: 1, cooldown: 2, power: 2, blurb: 'Shove from hiding, +crit.' },
  berryBomb:   { name: 'Berry Bomb',    kind: 'splash', cost: 1, cooldown: 3, power: 3, blurb: 'Splash 3 in a cross.' },
  beetBroth:   { name: 'Beet Broth',    kind: 'heal',   cost: 1, cooldown: 3, power: 7, blurb: 'Heal an ally for 7.' },
  rootBlessing:{ name: 'Root Blessing', kind: 'shield', cost: 1, cooldown: 3, power: 5, blurb: 'Shield an ally for 5.' },
  springTrap:  { name: 'Spring Trap',   kind: 'trap',   cost: 1, cooldown: 3, power: 3, blurb: 'Trap: 3 + shove east.' },
  oilSlick:    { name: 'Oil Slick',     kind: 'slick',  cost: 1, cooldown: 3, power: 1, blurb: 'Slick tile slides pests +1.' },
  foresight:   { name: 'Foresight',     kind: 'rally',  cost: 1, cooldown: 3, power: 10, blurb: 'Squad +10 hit this round.' },
  leafVeil:    { name: 'Leaf Veil',     kind: 'shield', cost: 1, cooldown: 2, power: 4, blurb: 'Shield an ally for 4.' },
  pikePush:    { name: 'Pike Push',     kind: 'shove',  cost: 1, cooldown: 2, power: 2, blurb: 'Shove from 2 tiles away.' },
  braceWall:   { name: 'Brace Wall',    kind: 'shield', cost: 1, cooldown: 2, power: 4, blurb: 'Shield self for 4.' },
  pinningShot: { name: 'Pinning Shot',  kind: 'root',   cost: 1, cooldown: 2, power: 1, blurb: 'Root a pest for a round.' },
  gustStep:    { name: 'Gust Step',     kind: 'dash',   cost: 1, cooldown: 2, power: 3, blurb: 'Dash 3 tiles.' },
  yamSlam:     { name: 'Yam Slam',      kind: 'splash', cost: 1, cooldown: 3, power: 3, blurb: '3 damage to adjacent pests.' },
  starchSkin:  { name: 'Starch Skin',   kind: 'shield', cost: 1, cooldown: 3, power: 6, blurb: 'Shield self for 6.' },
};

// Boons draft between stages and stack for the whole run. Priority is the
// build: Barbed Beds scales every shove, Long Haft extends every chain,
// Keen Pruners sharpens every forecast.
export const BOONS = {
  barbedBeds:  { name: 'Barbed Beds',  icon: 'thorns', priority: 1, blurb: 'Thorn / Pond / Bounce +1. Scales every shove you ever make.' },
  longHaft:    { name: 'Long Haft',    icon: 'lance',  priority: 2, blurb: 'Every shove pushes +1 tile. Longer chains, deeper ponds.' },
  keenPruners: { name: 'Keen Pruners', icon: 'shears', priority: 3, blurb: '+10% crit on every attack. Forecasts get lethal.' },
  deepRoots:   { name: 'Deep Roots',   icon: 'root',   priority: 4, blurb: 'Sprouts +2 HP. A little insurance for the beds.' },
  thickRind:   { name: 'Thick Rind',   icon: 'shield', priority: 5, blurb: 'Squad +2 max HP, healed now.' },
  swiftBoots:  { name: 'Swift Boots',  icon: 'boot',   priority: 6, blurb: 'Squad +1 move. Angles get easier.' },
};

export function abilityCount() { return Object.keys(ABILITIES).length; }
export function boonCount() { return Object.keys(BOONS).length; }

export function emptyBoons() {
  return { barbedBeds: 0, longHaft: 0, keenPruners: 0, deepRoots: 0, thickRind: 0, swiftBoots: 0 };
}

export function stackedBoonSummary(boons) {
  const rows = [];
  if (boons.barbedBeds) rows.push(`THORNS +${boons.barbedBeds} · POND +${boons.barbedBeds} · BOUNCE +${boons.barbedBeds}`);
  if (boons.longHaft) rows.push(`SHOVE +${boons.longHaft} TILE${boons.longHaft > 1 ? 'S' : ''}`);
  if (boons.keenPruners) rows.push(`CRIT +${boons.keenPruners * 10}%`);
  if (boons.deepRoots) rows.push(`SPROUTS +${boons.deepRoots * 2} HP`);
  if (boons.thickRind) rows.push(`SQUAD +${boons.thickRind * 2} HP`);
  if (boons.swiftBoots) rows.push(`MOVE +${boons.swiftBoots}`);
  return rows;
}
