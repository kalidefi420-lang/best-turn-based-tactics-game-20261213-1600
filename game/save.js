// Sproutguard v2 — campaign save: stage, squad, boons, ascension.
// Stored in localStorage; a fresh save starts at stage 1 with the first four
// heroes. Clearing stage 24 raises ascension (0–10), which scales pest HP
// and attack in enemies.js and is printed on the squad screen.

const SAVE_KEY = 'sproutguard-v2-save';

export function freshSave() {
  return {
    stage: 1, cleared: 0, ascension: 0,
    squad: ['bram', 'mira', 'tomas', 'poppy'],
    boons: [], wins: 0, shovesTotal: 0, hazardDamageTotal: 0,
  };
}
export function loadSave(storage) {
  try {
    const raw = (storage || globalThis.localStorage)?.getItem(SAVE_KEY);
    if (!raw) return freshSave();
    return { ...freshSave(), ...JSON.parse(raw) };
  } catch { return freshSave(); }
}
export function storeSave(save, storage) {
  try { (storage || globalThis.localStorage)?.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* offline play still works */ }
  return save;
}
export function recordStageClear(save, stats) {
  save.cleared = Math.max(save.cleared, save.stage);
  save.wins += 1;
  save.shovesTotal += stats.shoves || 0;
  save.hazardDamageTotal += stats.hazardDamage || 0;
  if (save.stage >= 24) {
    save.ascension = Math.min(10, save.ascension + 1);
    save.stage = 1;
    save.boons = [];
  } else {
    save.stage += 1;
  }
  return save;
}
export function recordBoonChoice(save, boonId) {
  if (!save.boons.includes(boonId)) save.boons.push(boonId);
  return save;
}
export function setSquad(save, heroIds) {
  save.squad = heroIds.slice(0, 4);
  return save;
}
export function ascensionLabel(save) {
  return save.ascension > 0 ? `ASCENSION ${save.ascension}` : 'ASCENSION 0';
}
export function campaignProgressText(save) {
  return `STAGE ${save.stage}/24 · ${ascensionLabel(save)} · ${save.boons.length} BOONS`;
}
