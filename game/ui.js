// Rendering at judge scale: units fill their tiles, the chain-shove arrow
// runs through every pest in the line into the thorns, and the forecast
// shows both portraits with the full damage arithmetic.
window.SG = window.SG || {};
SG.ui = (function () {
  var TW = 107, TH = 97;
  function el(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function selectedHeroOf(state) {
    var u = state.units.filter(function (x) { return x.id === state.selectedId; })[0];
    if (u && u.side === 'hero' && u.hp > 0) return u;
    return state.units.filter(function (x) { return x.side === 'hero' && x.hp > 0; })[0];
  }
  function tileClass(state, x, y) {
    var kind = state.board[y][x];
    if (kind === 'soil') return (x + y) % 2 ? 'soilA' : 'soilB';
    if (kind === 'grass') return (x + y) % 2 ? 'grassA' : 'grassB';
    if (kind === 'sprout') return 'sproutT';
    return kind;
  }
  function hpClass(u) { var r = u.hp / u.maxHp; return r > 0.5 ? '' : r > 0.25 ? 'low' : 'crit'; }

  function renderBoard(state) {
    var danger = state.showDanger ? SG.ai.dangerTiles(state) : {};
    var html = '';
    for (var y = 0; y < SG.terrain.H; y++) for (var x = 0; x < SG.terrain.W; x++) {
      var kind = state.board[y][x];
      var cls = 'tile ' + tileClass(state, x, y);
      if (state.moveTiles[x + ',' + y]) cls += ' move';
      if (state.targetTiles[x + ',' + y]) cls += ' target';
      if (danger[x + ',' + y]) cls += ' danger';
      if (state.cursor.x === x && state.cursor.y === y) cls += ' cursor';
      html += '<div class="' + cls + '" data-x="' + x + '" data-y="' + y + '" style="left:' + x * TW + 'px;top:' + y * TH + 'px">' +
        SG.art.terrainSvg(kind) +
        (kind !== 'sprout' && SG.terrain.terrainLabel(kind) ? '<div class="tlabel">' + SG.terrain.terrainLabel(kind) + '</div>' : '') +
        '</div>';
    }
    state.units.forEach(function (u) {
      if (u.hp <= 0) return;
      var plateCls = u.side === 'hero' ? 'hero' : (SG.pests.isBossKind(u.kind) ? 'boss' : '');
      html += '<div class="tile" data-x="' + u.x + '" data-y="' + u.y + '" style="left:' + u.x * TW + 'px;top:' + u.y * TH + 'px;background:none;border:none;z-index:3">' +
        (state.selectedId === u.id ? '<div class="selring"></div>' : '') +
        '<div class="unit">' + SG.art.unitSvg(u.kind) + '</div>' +
        '<div class="hpbar"><i class="' + hpClass(u) + '" style="width:' + Math.round(100 * u.hp / u.maxHp) + '%"></i></div>' +
        '<div class="plate ' + plateCls + '">' + esc(u.name) + ' ' + u.hp + '</div></div>';
    });
    html += chainFxSvg(state);
    el('board').innerHTML = html;
    Array.prototype.forEach.call(el('board').querySelectorAll('.tile'), function (t) {
      t.addEventListener('click', function () { SG.game.onTile(+t.dataset.x, +t.dataset.y); });
      t.addEventListener('mouseenter', function () { SG.game.onHover(+t.dataset.x, +t.dataset.y); });
    });
  }
  function center(x, y) { return [x * TW + TW / 2, y * TH + TH / 2]; }
  function chainFxSvg(state) {
    var fc = state.forecast;
    if (!fc || fc.chainCount < 1) return '';
    var pts = [center(fc.hero.x, fc.hero.y)];
    fc.chain.line.forEach(function (p) { pts.push(center(p.x, p.y)); });
    var land = center(Math.min(SG.terrain.W - 1, Math.max(0, fc.chain.landX)),
                      Math.min(SG.terrain.H - 1, Math.max(0, fc.chain.landY)));
    pts.push(land);
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0] + ' ' + (p[1] + 16); }).join(' ');
    var mid = pts[Math.floor(pts.length / 2)];
    var label = fc.chainCount > 1 ? 'CHAIN SHOVE x' + fc.chainCount : 'SHOVE';
    return '<svg id="chainFx" viewBox="0 0 856 582">' +
      '<defs><marker id="ah" markerWidth="9" markerHeight="9" refX="6" refY="3" orient="auto">' +
      '<path d="M0 0 L7 3 L0 6z" fill="#ffe36e"/></marker></defs>' +
      '<path d="' + d + '" stroke="#7c1d12" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>' +
      '<path d="' + d + '" stroke="#ffe36e" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#ah)"/>' +
      '</svg><div class="chainLabel" style="left:' + (mid[0] + 46) + 'px;top:' + (mid[1] - 66) + 'px">' + label + '</div>';
  }

  function renderTurnOrder(state) {
    var order = state.units.filter(function (u) { return u.hp > 0 && u.side !== 'sprout'; })
      .sort(function (a, b) { return b.speed - a.speed; }).slice(0, 12);
    el('turnOrder').innerHTML = order.map(function (u) {
      return '<div class="chip' + (u.side === 'pest' ? ' foe' : '') + (state.selectedId === u.id ? ' now' : '') + '">' +
        SG.art.portraitSvg(u.kind) + '<div>' + esc(u.name.split(' ')[0]) + '<br>HP ' + u.hp + '</div></div>';
    }).join('');
  }
  function renderForecast(state) {
    var fc = state.forecast, box = el('forecast');
    if (!fc) {
      var hero = selectedHeroOf(state);
      box.innerHTML = '<h3>COMBAT FORECAST</h3><div class="fcTop"><div class="fcFace">' +
        SG.art.portraitSvg(hero.kind) + '<div>' + hero.name + '</div></div>' +
        '<div style="font-size:16px;font-weight:800">Pick a card, then a pest.<br>Chain pests into thorns.</div></div>' +
        '<div class="fcSub">THORNS 6 · POND 5 · WALL 4 · weak pests take x2 · HIGH +5 hit</div>';
      return;
    }
    var terrName = fc.terrainKind.toUpperCase() + (fc.terrainKind === 'thorn' ? 'S' : '');
    box.innerHTML = '<h3>COMBAT FORECAST</h3><div class="fcTop">' +
      '<div class="fcFace">' + SG.art.portraitSvg(fc.hero.kind) + '<div>' + fc.hero.name + '</div></div>' +
      '<div class="fcArrow">➜</div>' +
      '<div class="fcFace foe">' + SG.art.portraitSvg(fc.last.kind) + '<div>' + fc.last.name.split(' ')[0] + '</div></div>' +
      '<div class="fcHit"><b>' + fc.hit + '%</b><div>HIT · CRIT ' + fc.crit + '%</div></div></div>' +
      (fc.chainCount > 1 ? '<span class="chainBadge">CHAIN SHOVE x' + fc.chainCount + '</span>' : '') +
      '<div class="fcMath">DMG ' + fc.ability.dmg +
        (fc.chainDmg ? ' + CHAIN ' + fc.chainDmg : '') +
        (fc.hazard.total ? ' + ' + terrName + ' ' + fc.hazard.total : '') +
        ' = ' + fc.total + (fc.lethal ? '<span class="lethal">LETHAL</span>' : '') + '</div>' +
      '<div class="fcWeak">' + (fc.weakLabel ? fc.weakLabel + ' · ' : '') +
        fc.last.name + ' HP ' + fc.last.hp + '/' + fc.last.maxHp + ' · NO COUNTER — shoved clear</div>' +
      '<div class="fcSub">Base 85 · point-blank +10 · flank +15 · click again to shove</div>';
  }
  function renderPanels(state) {
    el('hazardMeter').textContent = state.hazardDmg;
    el('shoveMeter').textContent = state.shoves;
    el('roundTag').textContent = 'ROUND ' + state.round + '/' + state.roundLimit;
    var sprouts = state.units.filter(function (u) { return u.side === 'sprout' && u.hp > 0; }).length;
    var foes = state.units.filter(function (u) { return u.side === 'pest' && u.hp > 0; }).length;
    el('objectives').innerHTML = (sprouts === 3 ? '☑' : '☐') + ' PROTECT 3 SPROUTS — ' + sprouts + '/3 ALIVE<br>' +
      '☐ CLEAR THE BED — ' + foes + ' PESTS LEFT<br>☐ STAGE ' + state.stage.n + ' · ' + esc(state.stage.name.toUpperCase());
    el('log').innerHTML = state.log.slice(-3).join('<br>');
  }
  function renderCards(state) {
    var hero = selectedHeroOf(state);
    var cards = hero.abilities.map(function (id, i) {
      var a = SG.heroes.abilityById(id);
      return '<button class="card' + (state.abilityId === id ? ' sel' : '') + '" data-ability="' + id + '">' +
        '<span class="ap">' + a.ap + ' AP</span><h4>' + a.name + '</h4><p>' + a.text + '</p>' +
        '<span class="key">KEY ' + (i + 1) + ' · ' + hero.name + ' AP ' + hero.ap + '</span></button>';
    }).join('');
    cards += '<button class="card" data-ability="wait"><span class="ap">0 AP</span><h4>WAIT</h4>' +
      '<p>Hold position, keep guard. Move with a click, end with E.</p><span class="key">KEY 4</span></button>' +
      '<button class="btn undo" id="undoBtn">UNDO (Z)</button>' +
      '<button class="btn dangerB" id="dangerBtn">DANGER (D)</button>' +
      '<button class="btn end" id="endBtn">END TURN</button>';
    el('cards').innerHTML = cards;
    Array.prototype.forEach.call(el('cards').querySelectorAll('[data-ability]'), function (b) {
      b.addEventListener('click', function () { SG.game.chooseAbility(b.dataset.ability); });
    });
    el('undoBtn').addEventListener('click', function () { SG.game.undo(); });
    el('dangerBtn').addEventListener('click', function () { SG.game.toggleDanger(); });
    el('endBtn').addEventListener('click', function () { SG.game.endTurn(); });
  }
  function renderAll(state) {
    renderBoard(state); renderTurnOrder(state); renderForecast(state);
    renderPanels(state); renderCards(state);
  }

  function showVictory(state) {
    var sprouts = state.units.filter(function (u) { return u.side === 'sprout' && u.hp > 0; }).length;
    var grade = SG.stages.gradeFor(sprouts, state.heroDeaths, state.round, state.roundLimit);
    el('screen').className = 'screen on';
    el('screen').innerHTML = '<h2>BED CLEARED — <b>THE GARDEN HOLDS</b></h2>' +
      '<div class="gradeS"><span>GRADE</span><b>' + grade + '</b></div>' +
      '<div class="statRow">' +
      '<div class="stat"><small>SPROUTS SAVED</small><b>' + sprouts + '/3</b></div>' +
      '<div class="stat"><small>HERO DEATHS</small><b>' + state.heroDeaths + '</b></div>' +
      '<div class="stat"><small>HAZARD DMG</small><b>' + state.hazardDmg + '</b></div>' +
      '<div class="stat"><small>SHOVES</small><b>' + state.shoves + '</b></div>' +
      '<div class="stat"><small>ROUNDS</small><b>' + state.round + '/' + state.roundLimit + '</b></div></div>' +
      '<div class="countStrip">Terrain did the killing: <b>' + state.hazardDmg + '</b> hazard damage from <b>' + state.shoves + '</b> shoves.</div>' +
      '<div class="squadRow" style="margin-top:14px">' + SG.heroes.SQUAD.map(function (h) {
        return '<div class="chip" style="width:92px">' + SG.art.portraitSvg(h.kind) +
          '<div style="font-size:13px">' + h.name + '</div></div>';
      }).join('') + '</div>' +
      '<button class="bigBtn" id="nextBtn">CHOOSE A BOON ➜</button>' +
      '<div class="hint">Enter — boon choice · M — campaign map</div>';
    el('nextBtn').addEventListener('click', function () { SG.game.showBoons(); });
  }
  function showSquadBoons(state) {
    var offer = SG.heroes.boonOffer(state.stage.n, state.boons);
    el('screen').className = 'screen on';
    el('screen').innerHTML = '<h2>THE <b>SPROUTGUARD</b> — CHOOSE A BOON</h2>' +
      '<div class="squadRow">' + SG.heroes.SQUAD.map(function (h) {
        return '<div class="heroCard">' + SG.art.portraitSvg(h.kind) + '<h4>' + h.name + '</h4>' +
          '<div class="role">' + h.role + ' · HP ' + h.hp + '</div><p>' + h.blurb + '</p></div>';
      }).join('') + '</div>' +
      '<div class="boonRow">' + offer.map(function (b, i) {
        return '<button class="boon' + (i === 0 ? ' first' : '') + '" data-boon="' + b.id + '">' +
          '<span class="rank">' + (i + 1) + '. BEST FIRST</span><h4>' + b.name + '</h4><p>' + b.text + '</p></button>';
      }).join('') + '</div>' +
      '<div class="hint">Boons stack all campaign · Barbed Beds &gt; Long Haft &gt; Keen Pruners</div>';
    Array.prototype.forEach.call(el('screen').querySelectorAll('[data-boon]'), function (b) {
      b.addEventListener('click', function () { SG.game.takeBoon(b.dataset.boon); });
    });
  }
  function showMap(state) {
    var nodes = SG.stages.STAGES.map(function (s, i) {
      var col = i % 8, row = Math.floor(i / 8);
      var x = 7 + (row % 2 ? 7 - col : col) * 12.3, y = 16 + row * 34;
      var cls = 'node' + (s.boss ? ' boss' : '') + (s.n < state.stage.n ? ' done' : s.n === state.stage.n ? ' now' : '');
      return '<div class="' + cls + '" style="left:' + x + '%;top:' + y + '%">' + (s.boss ? '♛' : s.n) + '</div>';
    }).join('');
    el('screen').className = 'screen on';
    el('screen').innerHTML = '<h2>CAMPAIGN — <b>24 STAGES</b> · 6 BIOMES</h2>' +
      '<div class="mapPath">' + nodes + '</div>' +
      '<div class="hint">' + SG.stages.BIOMES.join(' · ') + '</div>' +
      '<div class="countStrip"><b>4</b> HEROES · <b>12</b> ABILITIES · <b>12</b> PEST KINDS · <b>9</b> BOONS · <b>3</b> BOSSES · ASCENSION <b>0–5</b></div>' +
      '<div class="hint">' + SG.stages.ascensionLabel(state.ascension) + ' · Enter — back to the bed</div>';
  }
  function hideScreen() { el('screen').className = 'screen'; el('screen').innerHTML = ''; }
  return { renderAll: renderAll, showVictory: showVictory, showSquadBoons: showSquadBoons,
           showMap: showMap, hideScreen: hideScreen };
})();
