// Sproutguard save: campaign progress, ascension, boon stacks and personal
// bests (hazard damage / shoves / grade) in localStorage, fully offline.
export const BOON_STACK_ORDER_BARBED_LONGHAFT_KEEN = ['barbed', 'longhaft', 'keen'];

export const BOONS = [
  { id: 'barbed',   name: 'BARBED BEDS',   desc: 'Thorn / pond / wall hazard +1', sub: 'Scales every shove you land' },
  { id: 'longhaft', name: 'LONG HAFT',     desc: 'Every shove pushes +1 tile',    sub: 'Reach the deep thorn beds' },
  { id: 'keen',     name: 'KEEN PRUNERS',  desc: '+10% crit for the squad',       sub: 'Crits double the hazard too' },
  { id: 'roots',    name: 'DEEP ROOTS',    desc: 'Squad +4 max HP',               sub: 'Hold the line longer' },
  { id: 'boots',    name: 'SWIFT BOOTS',   desc: 'Squad +1 move',                 sub: 'Reach the shove angle' },
  { id: 'bark',     name: 'THICK BARK',    desc: 'Sprouts +6 HP',                 sub: 'A fourth sprout, almost' },
  { id: 'seed',     name: 'THORN SEED',    desc: 'Start with +2 thorn beds',      sub: 'More weapon on the board' },
  { id: 'pondweed', name: 'PONDWEED',      desc: 'Pond hazard +2 more',           sub: 'Drown them gently' },
  { id: 'wind',     name: 'SECOND WIND',   desc: 'Heal the squad to full',        sub: 'Fresh leaves, fresh round' },
];
export function boonById(id) { return BOONS.find(b => b.id === id); }
export function stackedBoonLine(boons) {
  const parts = [];
  if (boons.barbed) parts.push('THORNS +' + boons.barbed);
  if (boons.longhaft) parts.push('SHOVE +' + boons.longhaft + ' TILE');
  if (boons.keen) parts.push('CRIT +' + boons.keen * 10 + '%');
  return parts.join(' · ') || 'NO BOONS YET';
}

const KEY = 'sproutguard-save-v6';
export function defaultSave() {
  return { unlocked: 0, ascension: 0, boons: {}, squad: ['bram', 'mira', 'tomas', 'gus'],
           bestHazard: 0, bestShoves: 0, bestGrade: '-', clears: 0 };
}
export function loadSave() {
  try { return Object.assign(defaultSave(), JSON.parse(localStorage.getItem(KEY) || '{}')); }
  catch (e) { return defaultSave(); }
}
export function storeSave(save) {
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* offline play still works */ }
}
export function recordPersonalBest(save, hazard, shoves, grade) {
  save.bestHazard = Math.max(save.bestHazard, hazard);
  save.bestShoves = Math.max(save.bestShoves, shoves);
  if (grade === 'S' || save.bestGrade === '-') save.bestGrade = grade;
  return save;
}
