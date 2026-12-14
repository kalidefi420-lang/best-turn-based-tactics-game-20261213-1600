// Sproutguard v5 — campaign save, personal bests and trend lines. Average
// shoves and hazard damage per stage should trend up as the doctrine lands.
'use strict';
const SAVE_KEY = 'sproutguard-v5-save';
let personalBest = { hazard: 0, shoves: 0, chain: 0, fastestRounds: 9, ascensionCleared: -1 };
let stageHistory = []; // {stage, hazard, shoves, rounds, grade}
function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    personalBest = data.personalBest || personalBest;
    stageHistory = data.stageHistory || [];
    return data;
  } catch (e) { return null; }
}
function writeSave(state) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      stageIndex: state.stageIndex, ascension: state.ascension, boons: state.boons,
      squad: state.squadIds, personalBest, stageHistory,
    }));
  } catch (e) { /* offline play continues without storage */ }
}
function recordStageResult(state, grade) {
  const row = { stage: state.stageIndex + 1, hazard: hazardDamageTotal,
                shoves: shoveCountTotal, rounds: state.round, grade: grade.grade };
  stageHistory.push(row);
  personalBest.hazard = Math.max(personalBest.hazard, row.hazard);
  personalBest.shoves = Math.max(personalBest.shoves, row.shoves);
  personalBest.chain = Math.max(personalBest.chain, chainBest);
  personalBest.fastestRounds = Math.min(personalBest.fastestRounds, row.rounds);
  if (grade.grade === 'S') personalBest.ascensionCleared = Math.max(personalBest.ascensionCleared, state.ascension);
  return row;
}
function trendAverages() {
  if (!stageHistory.length) return { avgShoves: 0, avgHazard: 0, rising: false };
  const avg = k => stageHistory.reduce((s, r) => s + r[k], 0) / stageHistory.length;
  const half = Math.max(1, Math.floor(stageHistory.length / 2));
  const recent = stageHistory.slice(-half), early = stageHistory.slice(0, half);
  const mean = (rows, k) => rows.reduce((s, r) => s + r[k], 0) / rows.length;
  return { avgShoves: Math.round(avg('shoves') * 10) / 10, avgHazard: Math.round(avg('hazard')),
           rising: mean(recent, 'hazard') >= mean(early, 'hazard') };
}
