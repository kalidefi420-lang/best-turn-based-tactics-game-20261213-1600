// Pest AI: gnaw the sprouts, bite the gardeners, telegraph the big hits.
// Pests path around hazards when they can — until a shove says otherwise.
window.SG = window.SG || {};
SG.ai = (function () {
  function dist(a, b) { return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); }
  function nearestTarget(state, pest) {
    var def = SG.pests.pestDef(pest.kind), best = null, bestD = 99;
    state.units.forEach(function (u) {
      if (u.hp <= 0) return;
      var wanted = def.ai === 'hero' ? u.side === 'hero'
                 : (u.side === 'sprout' || u.side === 'hero');
      if (!wanted) return;
      var d = dist(pest, u) - (u.side === 'sprout' ? 2 : 0); // sprouts smell sweetest
      if (d < bestD) { bestD = d; best = u; }
    });
    return best;
  }
  function stepToward(state, pest, target) {
    var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]], best = null, bestScore = 99;
    dirs.forEach(function (d) {
      var nx = pest.x + d[0], ny = pest.y + d[1];
      if (!SG.combat.inBounds(nx, ny)) return;
      var kind = state.board[ny][nx];
      if (SG.terrain.blocksMove(kind) || SG.combat.unitAt(state, nx, ny)) return;
      var score = Math.abs(nx - target.x) + Math.abs(ny - target.y);
      if (SG.terrain.isHazard(kind)) score += 3; // pests fear the thorns too
      if (score < bestScore) { bestScore = score; best = [nx, ny]; }
    });
    if (best) { pest.x = best[0]; pest.y = best[1]; return true; }
    return false;
  }
  function pestTurn(state, pest, rand, log) {
    if (pest.hp <= 0) return;
    var target = nearestTarget(state, pest);
    if (!target) return;
    var def = SG.pests.pestDef(pest.kind), steps = def.move;
    while (steps-- > 0 && dist(pest, target) > 1) if (!stepToward(state, pest, target)) break;
    // Standing in a hazard at the start of its turn still hurts.
    var here = state.board[pest.y][pest.x];
    if (SG.terrain.isHazard(here)) {
      var hz = SG.combat.hazardFor(state, pest, here);
      if (hz.total) { SG.combat.damageUnit(state, pest, hz.total, here.toUpperCase(), log); state.hazardDmg += hz.total; }
      if (pest.hp <= 0) return;
    }
    if (dist(pest, target) === 1) {
      if (target.warded) { log.push(pest.name + ' gnaws the ward on ' + target.name + ' — <b>no damage</b>.'); return; }
      var dmg = def.dmg + (state.ascension > 0 ? 1 : 0);
      if (target.side === 'hero' && state.boons.thickskin) dmg = Math.max(1, dmg - 1);
      SG.combat.damageUnit(state, target, dmg, pest.name, log);
      log.push(pest.name + ' bites ' + target.name + ' for <b>' + dmg + '</b>.');
      if (target.side === 'hero' && target.hp === 0) state.heroDeaths++;
    } else if (def.boss) {
      log.push('<b>' + pest.name + '</b> telegraphs ' + def.dmg + ' on ' + target.name + '. Shove her first.');
    }
  }
  function runPestPhase(state, rand, log) {
    var pests = state.units.filter(function (u) { return u.side === 'pest' && u.hp > 0; })
      .sort(function (a, b) { return SG.pests.pestDef(b.kind).speed - SG.pests.pestDef(a.kind).speed; });
    pests.forEach(function (p) { pestTurn(state, p, rand, log); });
    state.units.forEach(function (u) { u.warded = false; });
  }
  function dangerTiles(state) {
    var set = {};
    state.units.forEach(function (p) {
      if (p.side !== 'pest' || p.hp <= 0) return;
      var reach = SG.pests.pestDef(p.kind).move + 1;
      for (var y = 0; y < SG.terrain.H; y++) for (var x = 0; x < SG.terrain.W; x++)
        if (Math.abs(x - p.x) + Math.abs(y - p.y) <= reach) set[x + ',' + y] = true;
    });
    return set;
  }
  return { pestTurn: pestTurn, runPestPhase: runPestPhase, dangerTiles: dangerTiles, nearestTarget: nearestTarget };
})();
