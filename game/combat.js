// Combat: shoves, chain shoves and hazard landings. A shoved pest shoves
// the pest behind it; the last one in the line lands in terrain and the
// terrain deals the real damage — doubled when the pest is weak to it.
window.SG = window.SG || {};
SG.combat = (function () {
  function unitAt(state, x, y) {
    for (var i = 0; i < state.units.length; i++) {
      var u = state.units[i];
      if (u.hp > 0 && u.x === x && u.y === y) return u;
    }
    return null;
  }
  function inBounds(x, y) { return x >= 0 && y >= 0 && x < SG.terrain.W && y < SG.terrain.H; }
  function sign(n) { return n > 0 ? 1 : n < 0 ? -1 : 0; }

  // The line of pests a shove will move, nearest first, plus where the
  // last one lands. This is the CHAIN SHOVE xN the forecast advertises.
  function chainLine(state, target, dx, dy, push) {
    var line = [target], cx = target.x, cy = target.y, guard = 0;
    while (guard++ < 8) {
      var nx = cx + dx, ny = cy + dy;
      var next = inBounds(nx, ny) ? unitAt(state, nx, ny) : null;
      if (next && next.side === 'pest' && line.indexOf(next) < 0) { line.push(next); cx = nx; cy = ny; }
      else break;
    }
    var landX = cx + dx * push, landY = cy + dy * push;
    return { line: line, landX: landX, landY: landY };
  }
  function landingTerrain(state, chain) {
    if (!inBounds(chain.landX, chain.landY)) return 'wall'; // shoved off the bed = wall bounce
    return state.board[chain.landY][chain.landX];
  }
  function hazardFor(state, pest, terrainKind) {
    var base = SG.terrain.hazardDamage(terrainKind, state.boons);
    if (!base) return { base: 0, total: 0, weak: false };
    var weak = SG.pests.pestDef(pest.kind).weak === terrainKind;
    var total = weak ? base * 2 : base;
    if (pest.marked) total += 2;
    return { base: base, total: total, weak: weak };
  }
  // Full forecast for one shove: hit%, crit%, and the arithmetic line
  // DMG + CHAIN + THORNS WEAK x2 = TOTAL, with LETHAL when it kills.
  function forecastShove(state, hero, ability, target) {
    var dx = sign(target.x - hero.x), dy = sign(target.y - hero.y);
    if (Math.abs(target.x - hero.x) >= Math.abs(target.y - hero.y)) dy = 0; else dx = 0;
    var push = ability.push + (state.boons.longhaft ? 1 : 0);
    var chain = chainLine(state, target, dx, dy, push);
    var last = chain.line[chain.line.length - 1];
    var terrainKind = landingTerrain(state, chain);
    var hazard = hazardFor(state, last, terrainKind);
    var chainDmg = (chain.line.length - 1) * 1; // each extra body in the line adds 1
    if (chain.line.length >= 3) chainDmg = 2;
    var hit = 85, crit = 20;
    if (state.board[hero.y][hero.x] === 'high') hit += 5;
    if (Math.abs(target.x - hero.x) + Math.abs(target.y - hero.y) === 1) hit += 10; // point blank
    var flanked = state.units.some(function (u) {
      return u.side === 'hero' && u.hp > 0 && u !== hero && chain.line.some(function (p) {
        return Math.abs(u.x - p.x) + Math.abs(u.y - p.y) === 1; });
    });
    if (flanked) hit += 15; // a second gardener on the line steadies the shove
    if (state.boons.keen) { hit += 10; crit += 15; }
    if (state.boons.highbeds && state.board[hero.y][hero.x] === 'high') hit = 100;
    hit = Math.min(100, hit);
    var total = ability.dmg + chainDmg + hazard.total;
    return { hero: hero, target: target, ability: ability, dx: dx, dy: dy, push: push,
             chain: chain, chainCount: chain.line.length, last: last,
             terrainKind: terrainKind, hazard: hazard, chainDmg: chainDmg,
             hit: hit, crit: crit, total: total, lethal: total >= last.hp,
             weakLabel: hazard.weak ? SG.pests.weakLabel(last.kind) : '' };
  }
  function damageUnit(state, unit, amount, sourceLabel, log) {
    if (amount <= 0 || unit.hp <= 0) return 0;
    var dealt = amount;
    if (unit.shield > 0) { var absorbed = Math.min(unit.shield, dealt); unit.shield -= absorbed; dealt -= absorbed; }
    unit.hp = Math.max(0, unit.hp - dealt);
    if (unit.hp === 0) log.push('<b>' + unit.name + '</b> is composted by ' + sourceLabel + '.');
    return dealt;
  }
  // Resolve a forecast: move the whole line, then terrain pays out.
  function resolveShove(state, fc, rand, log) {
    var i, u;
    state.shoves++;
    if (rand() * 100 >= fc.hit) { log.push(fc.hero.name + ' shoves — <b>MISS</b>. ' + fc.target.name + ' sidesteps.'); return { hit: false }; }
    var crit = rand() * 100 < fc.crit;
    // Momentum: weapon + chain damage slam into the last pest in the line,
    // exactly as the forecast arithmetic promises. Bodies in between take 1.
    var momentumDmg = fc.ability.dmg + fc.chainDmg + (crit ? 2 : 0);
    damageUnit(state, fc.last, momentumDmg, fc.hero.name, log);
    for (i = fc.chain.line.length - 1; i >= 0; i--) {
      u = fc.chain.line[i];
      var nx = u.x + fc.dx * fc.push, ny = u.y + fc.dy * fc.push;
      if (inBounds(nx, ny) && !SG.terrain.blocksMove(state.board[ny][nx]) && !unitAt(state, nx, ny)) { u.x = nx; u.y = ny; }
      else if (i === fc.chain.line.length - 1) { /* last pest stays: bounce */ }
    }
    var hazardDealt = 0;
    if (fc.hazard.total > 0 && fc.last.hp > 0) {
      hazardDealt = damageUnit(state, fc.last, fc.hazard.total, fc.terrainKind.toUpperCase(), log);
      state.hazardDmg += hazardDealt;
    }
    for (i = 0; i < fc.chain.line.length - 1; i++)
      damageUnit(state, fc.chain.line[i], 1, 'the chain', log);
    log.push(fc.hero.name + (fc.chainCount > 1 ? ' <b>CHAIN SHOVES x' + fc.chainCount + '</b> ' : ' shoves ') +
      fc.last.name + ' into ' + fc.terrainKind.toUpperCase() +
      (fc.hazard.total ? ' for <b>' + fc.hazard.total + '</b>' : '') + (crit ? ' (CRIT)' : '') + '.');
    return { hit: true, crit: crit, hazardDealt: hazardDealt };
  }
  function ringPush(state, hero, ability, rand, log) { // bell toll / ground slam
    var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]], moved = 0;
    dirs.forEach(function (d) {
      var u = unitAt(state, hero.x + d[0], hero.y + d[1]);
      if (u && u.side === 'pest') {
        var fc = forecastShove(state, hero, { dmg: ability.dmg, push: 1 }, u);
        resolveShove(state, fc, rand, log); moved++;
      }
    });
    if (!moved) log.push(hero.name + ' rings out — no pest in reach.');
    return moved;
  }
  return { unitAt: unitAt, inBounds: inBounds, chainLine: chainLine,
           forecastShove: forecastShove, resolveShove: resolveShove,
           damageUnit: damageUnit, ringPush: ringPush, hazardFor: hazardFor };
})();
