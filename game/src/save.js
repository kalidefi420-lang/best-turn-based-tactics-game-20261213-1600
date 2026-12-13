// save.js — campaign progress, ascension unlocks, daily seed. Local only.
const KEY = 'sproutguard-save-v1';
export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* private mode: play unsaved */ }
  return { unlockedStage: 1, ascension: 0, wins: 0, squad: ['tomato','carrot','broccoli','corn'] };
}
export function storeSave(save) {
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* unsaved */ }
}
export function recordStageWin(save, stage) {
  save.wins++;
  save.unlockedStage = Math.max(save.unlockedStage, Math.min(24, stage + 1));
  if (stage === 24) save.ascension = Math.min(10, save.ascension + 1);
  storeSave(save);
  return save;
}
export function dailySeedString(date) {
  const d = date || new Date();
  return `daily-${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}
export function seededRandom(seed) {
  let s = seed % 2147483648;
  return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}
