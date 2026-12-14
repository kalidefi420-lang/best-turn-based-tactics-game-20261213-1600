// Sproutguard main: state, input (mouse + full keyboard), stage flow.
// Shove pests into thorns — chain shoves through the whole line win beds.
window.SG = window.SG || {};
SG.game = (function () {
  var progress = SG.save.loadProgress();
  var state = null, rand = SG.terrain.rng(20261214), nextId = 1;

  function makeUnit(kind, name, side, x, y, hp, speed, abilities, move) {
    return { id: nextId++, kind: kind, name: name, side: side, x: x, y: y,
             hp: hp, maxHp: hp, speed: speed, abilities: abilities || [],
             move: move || 2, ap: 2, shield: 0, marked: false, warded: false };
  }
  function addSquad(units, spots) {
    SG.heroes.SQUAD.forEach(function (h, i) {
      units.push(makeUnit(h.kind, h.name, 'hero', spots[i][0], spots[i][1], h.hp, h.speed, h.abilities.slice(), h.move));
    });
  }
  function addSprouts(units, board) {
    for (var y = 0; y < SG.terrain.H; y++) for (var x = 0; x < SG.terrain.W; x++)
      if (board[y][x] === 'sprout') units.push(makeUnit('sprout', 'SPROUT', 'sprout', x, y, 12, 0));
  }
  function addPest(units, kind, x, y, hpOverride) {
    var d = SG.pests.pestDef(kind);
    var u = makeUnit(kind, d.name, 'pest', x, y, hpOverride || d.hp + state.ascension, d.speed);
    units.push(u); return u;
  }
  function freshState(stageN) {
    return { stage: SG.stages.stageDef(stageN), board: null, units: [], round: 1, roundLimit: 9,
             hazardDmg: 0, shoves: 0, heroDeaths: 0, boons: progress.boons || {},
             ascension: progress.ascension || 0, selectedId: null, abilityId: null,
             forecast: null, moveTiles: {}, targetTiles: {}, cursor: { x: 2, y: 2 },
             showDanger: false, log: [], undoStack: [], over: false };
  }
  function startStage(stageN) {
    state = freshState(stageN);
    state.board = SG.terrain.generatedBoard(stageN, state.stage.seed);
    addSprouts(state.units, state.board);
    addSquad(state.units, [[1, 1], [1, 2], [2, 4], [1, 4]]);
    var roster = SG.stages.pestRoster(state.stage, SG.terrain.rng(state.stage.seed));
    var spots = [[6, 0], [7, 1], [5, 2], [6, 3], [7, 4], [5, 5], [4, 1], [4, 4], [7, 5], [6, 5]];
    roster.forEach(function (kind, i) {
      var s = spots[i % spots.length];
      if (!SG.combat.unitAt(state, s[0], s[1]) && !SG.terrain.blocksMove(state.board[s[1]][s[0]]))
        addPest(state.units, kind, s[0], s[1]);
    });
    state.log = ['Stage ' + stageN + ': ' + state.stage.name + '. Shove pests into thorns.'];
    selectHero(state.units.filter(function (u) { return u.side === 'hero'; })[0]);
    SG.ui.hideScreen(); SG.ui.renderAll(state);
  }
  // The staged Thornwall Shrine moment: Bram lines up beetle → aphid →
  // Mother Gnaw → thorn wall. CHAIN SHOVE x3, forecast = 18 LETHAL.
  function stageCoverMoment() {
    state = freshState(24);
    state.board = SG.terrain.coverBoard();
    state.round = 3; state.hazardDmg = 57; state.shoves = 18;
    addSprouts(state.units, state.board);
    addSquad(state.units, [[2, 2], [3, 1], [2, 4], [2, 5]]);
    addPest(state.units, 'beetle', 3, 2);
    addPest(state.units, 'aphid', 4, 2);
    addPest(state.units, 'mothergnaw', 5, 2, 17); // already gnawed down to 17/42
    state.units[state.units.length - 1].maxHp = 42;
    addPest(state.units, 'wasp', 3, 0);
    addPest(state.units, 'hopper', 4, 3);
    addPest(state.units, 'slug', 3, 4);
    addPest(state.units, 'mite', 5, 4);
    addPest(state.units, 'caterpillar', 4, 5);
    addPest(state.units, 'spider', 6, 4);
    state.log = ['Mira lines up beetle → aphid → <b>Mother Gnaw</b> → thorns.',
                 'Tomas shoved Sluggo pondward. Sprouts 3/3.',
                 'Forecast 100% for <b>18</b> — click again to shove.'];
    var bram = state.units.filter(function (u) { return u.kind === 'bram'; })[0];
    selectHero(bram);
    chooseAbility('shove');
    var beetle = state.units.filter(function (u) { return u.kind === 'beetle'; })[0];
    state.forecast = SG.combat.forecastShove(state, bram, SG.heroes.abilityById('shove'), beetle);
    SG.ui.hideScreen(); SG.ui.renderAll(state);
  }
  function selectedHero() {
    var u = state.units.filter(function (x) { return x.id === state.selectedId; })[0];
    if (u && u.side === 'hero' && u.hp > 0) return u;
    return state.units.filter(function (x) { return x.side === 'hero' && x.hp > 0; })[0];
  }
  function computeMoveTiles(hero) {
    var tiles = {};
    if (!hero || hero.ap < 1) return tiles;
    var seen = {}, queue = [[hero.x, hero.y, 0]];
    seen[hero.x + ',' + hero.y] = true;
    while (queue.length) {
      var c = queue.shift();
      if (c[2] >= hero.move) continue;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var nx = c[0] + d[0], ny = c[1] + d[1], key = nx + ',' + ny;
        if (!SG.combat.inBounds(nx, ny) || seen[key]) return;
        if (SG.terrain.blocksMove(state.board[ny][nx]) || SG.combat.unitAt(state, nx, ny)) return;
        seen[key] = true; tiles[key] = true; queue.push([nx, ny, c[2] + 1]);
      });
    }
    return tiles;
  }
  function selectHero(hero) {
    if (!hero) return;
    state.selectedId = hero.id; state.abilityId = null; state.forecast = null;
    state.targetTiles = {}; state.moveTiles = computeMoveTiles(hero);
    state.cursor = { x: hero.x, y: hero.y };
  }
  function chooseAbility(id) {
    var hero = selectedHero();
    if (id === 'wait') { SG.save.pushUndo(state); hero.ap = 0; state.log.push(hero.name + ' waits, guard up.'); advanceSelection(); SG.ui.renderAll(state); return; }
    var ability = SG.heroes.abilityById(id);
    if (hero.ap < ability.ap) { state.log.push(hero.name + ' is out of AP.'); SG.ui.renderAll(state); return; }
    if (ability.kind === 'self') {
      SG.save.pushUndo(state); hero.ap -= ability.ap; hero.shield += 4;
      state.log.push(hero.name + ' roots down: <b>+4 shield</b>.'); selectHero(hero); SG.ui.renderAll(state); return;
    }
    if (ability.kind === 'ring') {
      SG.save.pushUndo(state); hero.ap -= ability.ap;
      SG.combat.ringPush(state, hero, ability, rand, state.log);
      afterAction(hero); return;
    }
    state.abilityId = id; state.forecast = null; state.moveTiles = {};
    state.targetTiles = {};
    for (var y = 0; y < SG.terrain.H; y++) for (var x = 0; x < SG.terrain.W; x++) {
      var d = Math.abs(x - hero.x) + Math.abs(y - hero.y);
      if (d === 0 || d > ability.range) continue;
      var u = SG.combat.unitAt(state, x, y), kind = state.board[y][x];
      var ok = (ability.kind === 'shove' || ability.kind === 'mark') ? (u && u.side === 'pest')
             : ability.kind === 'grow' ? (!u && (kind === 'soil' || kind === 'grass' || kind === 'pond' || kind === 'hedge'))
             : ability.kind === 'heal' ? (u && u.side !== 'pest')
             : ability.kind === 'ward' ? (u && u.side === 'sprout') : false;
      if (ok) state.targetTiles[x + ',' + y] = true;
    }
    SG.ui.renderAll(state);
  }
  function afterAction(hero) {
    checkEnd();
    if (state.over) return;
    if (hero.ap <= 0) advanceSelection(); else selectHero(hero);
    SG.ui.renderAll(state);
  }
  function advanceSelection() {
    var heroes = state.units.filter(function (u) { return u.side === 'hero' && u.hp > 0 && u.ap > 0; });
    if (heroes.length) selectHero(heroes[0]); else selectHero(selectedHero());
  }
  function executeForecast() {
    var fc = state.forecast, hero = fc.hero;
    SG.save.pushUndo(state);
    hero.ap -= fc.ability.ap;
    SG.combat.resolveShove(state, fc, rand, state.log);
    state.forecast = null; state.abilityId = null; state.targetTiles = {};
    afterAction(hero);
  }
  function onHover(x, y) {
    if (!state.abilityId || state.over) return;
    var ability = SG.heroes.abilityById(state.abilityId);
    if (ability.kind !== 'shove') return;
    var u = SG.combat.unitAt(state, x, y);
    if (u && u.side === 'pest' && state.targetTiles[x + ',' + y]) {
      state.forecast = SG.combat.forecastShove(state, selectedHero(), ability, u);
      SG.ui.renderAll(state);
    }
  }
  function onTile(x, y) {
    if (state.over) return;
    state.cursor = { x: x, y: y };
    var u = SG.combat.unitAt(state, x, y), hero = selectedHero();
    if (state.abilityId && state.targetTiles[x + ',' + y]) {
      var ability = SG.heroes.abilityById(state.abilityId);
      if (ability.kind === 'shove' && u) {
        if (state.forecast && state.forecast.target === u) { executeForecast(); return; }
        state.forecast = SG.combat.forecastShove(state, hero, ability, u);
        SG.ui.renderAll(state); return;
      }
      SG.save.pushUndo(state); hero.ap -= ability.ap;
      if (ability.kind === 'mark' && u) { u.marked = true; SG.combat.damageUnit(state, u, 2, hero.name, state.log);
        state.log.push(hero.name + ' marks ' + u.name + ': <b>+2 hazard dmg</b> when it lands.'); }
      if (ability.kind === 'grow') { state.board[y][x] = 'thorn';
        state.log.push(hero.name + ' grows a <b>thorn bed</b>. New trap, same garden.'); }
      if (ability.kind === 'heal' && u) { u.hp = Math.min(u.maxHp, u.hp + 6);
        state.log.push(hero.name + ' mends ' + u.name + ' for <b>6</b>.'); }
      if (ability.kind === 'ward' && u) { u.warded = true;
        state.log.push(hero.name + ' wards the sprout. It cannot be gnawed this round.'); }
      state.abilityId = null; state.targetTiles = {};
      afterAction(hero); return;
    }
    if (u && u.side === 'hero') { selectHero(u); SG.ui.renderAll(state); return; }
    if (state.moveTiles[x + ',' + y]) {
      SG.save.pushUndo(state); hero.x = x; hero.y = y; hero.ap -= 1;
      state.log.push(hero.name + ' steps to a better angle.');
      afterAction(hero); return;
    }
    SG.ui.renderAll(state);
  }
  function endTurn() {
    if (state.over) return;
    SG.save.pushUndo(state);
    SG.ai.runPestPhase(state, rand, state.log);
    state.round++;
    state.units.forEach(function (u) { if (u.side === 'hero') u.ap = 2; });
    if (state.boons.sproutheart) state.units.forEach(function (u) {
      if (u.side === 'sprout' && u.hp > 0) u.hp = Math.min(u.maxHp, u.hp + 2); });
    state.forecast = null; state.abilityId = null;
    checkEnd();
    if (!state.over) { advanceSelection(); SG.ui.renderAll(state); }
  }
  function checkEnd() {
    var pests = state.units.filter(function (u) { return u.side === 'pest' && u.hp > 0; }).length;
    var sprouts = state.units.filter(function (u) { return u.side === 'sprout' && u.hp > 0; }).length;
    var heroes = state.units.filter(function (u) { return u.side === 'hero' && u.hp > 0; }).length;
    if (pests === 0) {
      state.over = true;
      progress.cleared = Math.max(progress.cleared || 0, state.stage.n);
      progress.stage = Math.min(24, state.stage.n + 1);
      SG.save.storeProgress(progress);
      SG.ui.renderAll(state); SG.ui.showVictory(state);
    } else if (sprouts === 0 || heroes === 0 || state.round > state.roundLimit) {
      state.over = true;
      state.log.push('<b>The bed is lost.</b> Undo (Z) or press R to retry the stage.');
      SG.ui.renderAll(state);
    }
  }
  function undo() { if (SG.save.undoLast(state)) { state.over = false; SG.ui.hideScreen(); selectHero(selectedHero()); SG.ui.renderAll(state); } }
  function toggleDanger() { state.showDanger = !state.showDanger; SG.ui.renderAll(state); }
  function showBoons() { SG.ui.showSquadBoons(state); }
  function takeBoon(id) {
    state.boons[id] = true; progress.boons = state.boons; SG.save.storeProgress(progress);
    startStage(Math.min(24, state.stage.n + 1));
  }
  function onKey(e) {
    var k = e.key.toLowerCase();
    if (k === 'arrowup' || k === 'w') state.cursor.y = Math.max(0, state.cursor.y - 1);
    else if (k === 'arrowdown' || k === 's') state.cursor.y = Math.min(SG.terrain.H - 1, state.cursor.y + 1);
    else if (k === 'arrowleft' || k === 'a') state.cursor.x = Math.max(0, state.cursor.x - 1);
    else if (k === 'arrowright') state.cursor.x = Math.min(SG.terrain.W - 1, state.cursor.x + 1);
    else if (k === 'enter' || k === ' ') { onTile(state.cursor.x, state.cursor.y); return; }
    else if (k === 'tab') { e.preventDefault();
      var heroes = state.units.filter(function (u) { return u.side === 'hero' && u.hp > 0; });
      var i = heroes.indexOf(selectedHero());
      selectHero(heroes[(i + 1) % heroes.length]); }
    else if (k >= '1' && k <= '4') { var hero = selectedHero();
      chooseAbility(k === '4' ? 'wait' : hero.abilities[+k - 1]); return; }
    else if (k === 'z') { undo(); return; }
    else if (k === 'd') { toggleDanger(); return; }
    else if (k === 'e') { endTurn(); return; }
    else if (k === 'm') { SG.ui.showMap(state); return; }
    else if (k === 'r') { startStage(state.stage.n); return; }
    else if (k === 'escape') { SG.ui.hideScreen(); }
    else return;
    onHover(state.cursor.x, state.cursor.y);
    SG.ui.renderAll(state);
  }
  document.addEventListener('keydown', onKey);

  function boot() {
    var shot = (window.location.search.match(/shot=(\w+)/) || [])[1];
    if (shot === 'cover') stageCoverMoment();
    else if (shot === 'victory') { stageCoverMoment(); state.units.forEach(function (u) { if (u.side === 'pest') u.hp = 0; }); SG.ui.showVictory(state); }
    else if (shot === 'squad') { stageCoverMoment(); SG.ui.showSquadBoons(state); }
    else if (shot === 'map') { stageCoverMoment(); SG.ui.showMap(state); }
    else if (shot === 'test') { // headless playtest: full stage, greedy shoves
      startStage(1);
      var result = autoPlay(30);
      document.title = 'PLAYTEST ' + JSON.stringify(result);
      state.log.push('PLAYTEST ' + JSON.stringify(result));
      SG.ui.renderAll(state);
    }
    else if (shot === 'chain') { // headless check: fire the staged chain shove
      stageCoverMoment();
      onTile(3, 2); // forecast already set: this click executes it
      var mother = state.units.filter(function (u) { return u.kind === 'mothergnaw'; })[0];
      document.title = 'CHAIN motherHp=' + mother.hp + ' hazard=' + state.hazardDmg + ' shoves=' + state.shoves;
    }
    else startStage(progress.stage || 1);
  }
  // Headless playtest hook: greedy shoves + end turns until the bed resolves.
  function autoPlay(maxRounds) {
    var guard = 0;
    while (!state.over && guard++ < (maxRounds || 30)) {
      var heroes = state.units.filter(function (u) { return u.side === 'hero' && u.hp > 0; });
      heroes.forEach(function (hero) {
        var tries = 0;
        while (hero.ap > 0 && !state.over && tries++ < 4) {
          selectHero(hero);
          var shoveId = hero.abilities.filter(function (id) { return SG.heroes.abilityById(id).kind === 'shove'; })[0];
          if (!shoveId) break;
          chooseAbility(shoveId);
          var targetKey = Object.keys(state.targetTiles)[0];
          if (!targetKey) { // walk toward nearest pest
            var pests = state.units.filter(function (u) { return u.side === 'pest' && u.hp > 0; });
            if (!pests.length) break;
            selectHero(hero);
            var best = null, bestD = 99;
            Object.keys(state.moveTiles).forEach(function (key) {
              var p = key.split(',').map(Number);
              var d = Math.min.apply(null, pests.map(function (u) { return Math.abs(u.x - p[0]) + Math.abs(u.y - p[1]); }));
              if (d < bestD) { bestD = d; best = p; }
            });
            if (best) onTile(best[0], best[1]); else break;
          } else {
            var tp = targetKey.split(',').map(Number);
            onTile(tp[0], tp[1]); onTile(tp[0], tp[1]); // forecast, then shove
          }
        }
      });
      if (!state.over) endTurn();
    }
    return { over: state.over, round: state.round, hazardDmg: state.hazardDmg, shoves: state.shoves,
             pestsLeft: state.units.filter(function (u) { return u.side === 'pest' && u.hp > 0; }).length,
             sprouts: state.units.filter(function (u) { return u.side === 'sprout' && u.hp > 0; }).length };
  }
  boot();
  return { onTile: onTile, onHover: onHover, chooseAbility: chooseAbility, endTurn: endTurn,
           undo: undo, toggleDanger: toggleDanger, showBoons: showBoons, takeBoon: takeBoon,
           selectedHero: selectedHero, startStage: startStage, stageCoverMoment: stageCoverMoment,
           autoPlay: autoPlay, getState: function () { return state; } };
})();
