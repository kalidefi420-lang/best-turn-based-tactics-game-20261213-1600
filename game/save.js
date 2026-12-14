// Save + undo: campaign progress in localStorage (offline, no accounts),
// and a snapshot stack so every shove can be taken back with Z.
window.SG = window.SG || {};
SG.save = (function () {
  var KEY = 'sproutguard-save-v1';
  function loadProgress() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* file:// or private mode: play unsaved */ }
    return { stage: 1, ascension: 0, boons: {}, bestGrade: null, cleared: 0 };
  }
  function storeProgress(progress) {
    try { window.localStorage.setItem(KEY, JSON.stringify(progress)); } catch (e) { /* unsaved is fine */ }
  }
  function snapshot(state) {
    return JSON.stringify({ board: state.board, units: state.units, round: state.round,
      hazardDmg: state.hazardDmg, shoves: state.shoves, heroDeaths: state.heroDeaths,
      log: state.log, selectedId: state.selectedId });
  }
  function restore(state, snap) {
    var s = JSON.parse(snap);
    state.board = s.board; state.units = s.units; state.round = s.round;
    state.hazardDmg = s.hazardDmg; state.shoves = s.shoves;
    state.heroDeaths = s.heroDeaths; state.log = s.log; state.selectedId = s.selectedId;
    state.forecast = null; state.abilityId = null;
  }
  function pushUndo(state) {
    state.undoStack.push(snapshot(state));
    if (state.undoStack.length > 40) state.undoStack.shift();
  }
  function undoLast(state) {
    var snap = state.undoStack.pop();
    if (!snap) return false;
    restore(state, snap);
    state.log.push('Undone. The garden forgives.');
    return true;
  }
  return { loadProgress: loadProgress, storeProgress: storeProgress,
           snapshot: snapshot, restore: restore, pushUndo: pushUndo, undoLast: undoLast };
})();
