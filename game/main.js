// Sproutguard v2 — main game: campaign tactics with telegraphed pests.
// Shove pests into thorns (+4), ponds (+3) and walls (+2). Every attack is
// forecast first (hit/crit/counter/damage arithmetic), every pest telegraphs
// its next hit, terrain is printed in the legend, and the battle log narrates
// the last three events. 16 heroes, 32 abilities, 24 stages, 16 pests,
// 4 bosses, boons between stages, ascension 0–10.

import { HEROES, heroById, unlockedHeroes, heroMaxHp, heroMoveRange, heroAttackPower, heroShoveDistance } from './units.js';
import { ABILITIES, BOONS, abilityById, draftBoons } from './abilities.js';
import { PESTS, pestById, pestMaxHp, pestAttackPower, bossPhaseTwoCheck, bossPhaseTwo } from './enemies.js';
import { STAGES, stageByNumber, buildStageMap, biomeById, objectiveText } from './maps.js';
import { GRID_W, GRID_H, terrainKindAt, legendStripText } from './terrain.js';
import { combatForecast, effectiveRange, applyDamage, rollHit, rollCrit, gradeForRun, thornsReflectDamage } from './combat.js';
import { allTelegraphedIntents, intentBadgeText } from './ai.js';
import { moveRangeTiles, attackRangeTiles, dangerZoneTiles, key, manhattan } from './pathfinding.js';
import { drawHeroSprite, drawPestSprite, drawSproutSprite, shade } from './art.js';
import * as UI from './ui.js';
import { loadSave, storeSave, recordStageClear, recordBoonChoice, campaignProgressText } from './save.js';

export const CONTENT_COUNTS = {
  heroes: HEROES.length, abilities: ABILITIES.length, stages: STAGES.length,
  pests: PESTS.length, bosses: PESTS.filter((p) => p.boss).length, boons: BOONS.length,
};
export const SIGNATURE_HEADLINE = 'SHOVE PESTS INTO THORNS +4 · POND +3 · WALL +2';

function seededRng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function createGame(save, rngSeed = 20261214) {
  const game = {
    save, rng: seededRng(rngSeed), screen: 'battle',
    stage: null, map: null, heroes: [], pests: [], sprouts: [],
    round: 1, selected: null, previewTarget: null, abilityMode: null,
    cursor: { x: 2, y: 4 }, dangerOn: true, log: [], intents: [],
    undoSnapshot: null, stats: { shoves: 0, hazardDamage: 0, heroesDown: 0 },
    banner: '', boonDraft: [], lastGrade: '', message: '',
  };
  game.allUnits = () => [...game.heroes, ...game.pests, ...game.sprouts];
  game.livingPests = () => game.pests.filter((p) => p.hp > 0);
  game.livingHeroes = () => game.heroes.filter((h) => h.hp > 0);
  game.pushLog = (line) => { game.log.push(line); if (game.log.length > 30) game.log.shift(); };

  game.startStage = (stageNumber) => {
    const stage = stageByNumber(stageNumber);
    game.stage = stage;
    game.map = buildStageMap(stage);
    game.sprouts = game.map.sprouts.map((s) => ({ ...s, side: 'sprout', id: `sprout-${s.x}-${s.y}`, speed: 0 }));
    game.heroes = save.squad.map((id, i) => {
      const h = heroById(id);
      const spawn = game.map.heroSpawns[i];
      return {
        ...h, side: 'hero', x: spawn.x, y: spawn.y,
        maxHp: heroMaxHp(h, save.boons), hp: heroMaxHp(h, save.boons),
        move: heroMoveRange(h, save.boons), atk: heroAttackPower(h, save.boons),
        shove: heroShoveDistance(h, save.boons),
        cooldowns: {}, acted: false, moved: false, guarding: false,
        thornVeil: false, taunting: false,
      };
    });
    game.pests = stage.pests.map((pestId, i) => {
      const p = pestById(pestId);
      const spawn = game.map.pestSpawns[i];
      const maxHp = pestMaxHp(p, stage.n, save.ascension);
      return {
        ...p, id: `${pestId}-${i}`, pestId, side: 'pest',
        x: spawn.x, y: spawn.y, hp: maxHp, maxHp,
        atk: pestAttackPower(p, save.ascension), crit: 5, shove: 0,
        snared: false, marked: false, phase2: false, guarding: false,
      };
    });
    game.round = 1;
    game.selected = null; game.previewTarget = null; game.abilityMode = null;
    game.undoSnapshot = null;
    game.stats = { shoves: 0, hazardDamage: 0, heroesDown: 0 };
    game.log = [`STAGE ${stage.n} — ${stage.name}`, objectiveText(stage) + ` · ${stage.rounds} ROUNDS`];
    game.screen = 'battle';
    game.refreshIntents();
    return game;
  };

  game.refreshIntents = () => {
    game.intents = allTelegraphedIntents(game.map, game.pests, game.heroes, game.sprouts, game.allUnits());
  };
  game.intentFor = (pest) => game.intents.find((i) => i.pest === pest);

  game.moveTilesFor = (hero) =>
    hero && !hero.moved && !hero.acted
      ? moveRangeTiles(game.map, hero, game.allUnits(), hero.move) : new Map();
  game.attackTilesFor = (hero) =>
    hero && !hero.acted ? attackRangeTiles(hero.x, hero.y, effectiveRange(game.map, hero)) : [];
  game.dangerTiles = () => dangerZoneTiles(game.map, game.pests, game.allUnits());

  game.forecastFor = (hero, target, ability) => {
    const opts = {};
    let power = hero.atk, shove = hero.shove;
    if (ability) {
      power = ability.power; shove = ability.shove;
      if (ability.id === 'feint-step') opts.forceFlank = true;
      if (ability.id === 'kernel-mortar' || ability.id === 'sunbeam') opts.ignoreCover = true;
      if (ability.id === 'fate-omen') opts.cannotMiss = true;
      if (ability.id === 'backstab-vine') opts.doubleCrit = true;
      if (ability.id === 'charge-shove') power += hero.movedTiles || 0;
    }
    return combatForecast(game.map, hero, target, game.heroes, game.allUnits(), save.boons,
      { ...opts, power, shove });
  };

  game.selectHero = (hero) => {
    game.selected = hero; game.previewTarget = null; game.abilityMode = null;
  };

  game.moveHero = (hero, x, y) => {
    const tiles = game.moveTilesFor(hero);
    if (!tiles.has(key(x, y))) return false;
    game.undoSnapshot = { hero, x: hero.x, y: hero.y };
    hero.movedTiles = manhattan(hero, { x, y });
    hero.x = x; hero.y = y; hero.moved = true;
    game.pushLog(`${hero.name} advances to ${terrainKindAt(game.map, x, y).toUpperCase()}`);
    game.refreshIntents();
    return true;
  };

  game.undoMove = () => {
    const snap = game.undoSnapshot;
    if (!snap || snap.hero.acted) return false;
    snap.hero.x = snap.x; snap.hero.y = snap.y;
    snap.hero.moved = false; snap.hero.movedTiles = 0;
    game.undoSnapshot = null;
    game.pushLog(`${snap.hero.name} undoes the move`);
    game.refreshIntents();
    return true;
  };

  game.waitHero = (hero) => {
    hero.acted = true; hero.moved = true;
    game.pushLog(`${hero.name} waits, guard up`);
    hero.guarding = true;
    game.selected = null;
    game.checkEnd();
  };

  // Resolve one hero attack/ability against a pest. Returns forecast used.
  game.attackPest = (hero, target, ability) => {
    const forecast = game.forecastFor(hero, target, ability);
    hero.acted = true; hero.moved = true;
    if (ability) hero.cooldowns[ability.id] = ability.cooldown;
    game.stats.shoves += forecast.dest.moved > 0 || forecast.hazard > 0 ? 1 : 0;
    if (!rollHit(game.rng, forecast)) {
      game.pushLog(`${hero.name} misses ${target.name} (${forecast.hit}% hit)`);
      game.afterHeroAction(hero);
      return forecast;
    }
    const crit = rollCrit(game.rng, forecast);
    const amount = crit ? forecast.critTotal : forecast.total;
    const dealt = applyDamage(target, amount, { fromHero: true });
    game.stats.hazardDamage += Math.min(forecast.hazard, dealt);
    game.pushLog(`${hero.name}${crit ? ' CRITS' : ''} hits ${target.name} for ${dealt}` +
      (forecast.hazard > 0 ? ` (${forecast.damageLine})` : ''));
    if (ability?.kind === 'snare') { target.snared = true; game.pushLog(`${target.name} is snared`); }
    if (ability?.id === 'mark-prey') target.marked = true;
    if (target.hp > 0 && (forecast.dest.x !== target.x || forecast.dest.y !== target.y)) {
      target.x = forecast.dest.x; target.y = forecast.dest.y;
      game.pushLog(`${target.name} shoved into ${forecast.hazardName || 'open soil'}`);
    }
    if (ability?.kind === 'blast') {
      for (const other of game.livingPests()) {
        if (other !== target && manhattan(other, target) === 1) {
          applyDamage(other, Math.ceil(amount / 2), { fromHero: true });
          game.pushLog(`Blast splashes ${other.name}`);
        }
      }
    }
    if (target.hp <= 0) game.pushLog(`${target.name} is composted!`);
    else if (bossPhaseTwoCheck(target)) game.pushLog(bossPhaseTwo(target));
    else if (forecast.counter.can) {
      const back = applyDamage(hero, target.atk);
      game.pushLog(`${target.name} counters ${hero.name} for ${back}`);
      const reflect = thornsReflectDamage(hero);
      if (reflect) applyDamage(target, reflect);
    }
    game.afterHeroAction(hero);
    return forecast;
  };

  game.useSupportAbility = (hero, ability, target) => {
    hero.acted = true; hero.moved = true;
    hero.cooldowns[ability.id] = ability.cooldown;
    if (ability.kind === 'heal') {
      const t = target || hero;
      t.hp = Math.min(t.maxHp, t.hp + ability.power);
      game.pushLog(`${hero.name} heals ${t.name} for ${ability.power}`);
    } else if (ability.id === 'hedge-slip' || ability.id === 'stalk-vault') {
      hero.moved = false; hero.acted = false;
      game.pushLog(`${hero.name} slips through the hedge — move again`);
    } else if (ability.id === 'royal-decree') {
      for (const h of game.livingHeroes()) { h.acted = false; h.moved = false; }
      game.pushLog('ROYAL DECREE — squad acts again!');
    } else if (ability.id === 'leaf-armour') {
      for (const h of game.livingHeroes()) h.guarding = true;
      game.pushLog('Leaf armour over the whole squad');
    } else if (ability.id === 'taunt-root') {
      hero.taunting = true; hero.guarding = true;
      game.pushLog(`${hero.name} taunts — pests target them`);
    } else if (ability.id === 'thorn-veil') {
      hero.thornVeil = true;
      game.pushLog(`${hero.name} grows a thorn veil`);
    } else {
      hero.guarding = true;
      game.pushLog(`${hero.name} guards (${ability.name})`);
    }
    game.afterHeroAction(hero);
  };

  game.afterHeroAction = (hero) => {
    if (hero.hp <= 0) game.stats.heroesDown += 1;
    game.selected = null; game.previewTarget = null; game.abilityMode = null;
    game.refreshIntents();
    game.checkEnd();
  };

  game.endPlayerPhase = () => {
    // Pests execute their telegraphed intents, in speed order.
    const ordered = [...game.livingPests()].sort((a, b) => b.speed - a.speed);
    for (const pest of ordered) {
      const intent = game.intentFor(pest);
      if (!intent) continue;
      if (pest.snared) {
        game.pushLog(`${pest.name} strains against the snare`);
        pest.snared = false;
        continue;
      }
      pest.x = intent.moveTo.x; pest.y = intent.moveTo.y;
      const target = intent.target;
      if (target && target.hp > 0 && manhattan(pest, target) <= pest.range && manhattan(pest, target) >= 1) {
        const dealt = applyDamage(target, pest.atk);
        game.pushLog(`${pest.name} hits ${target.name} for ${dealt} (telegraphed !${pest.atk})`);
        if (target.hp <= 0 && target.side === 'hero') game.stats.heroesDown += 1;
      } else {
        game.pushLog(`${pest.name} scuttles closer`);
      }
    }
    game.round += 1;
    for (const hero of game.heroes) {
      hero.acted = false; hero.moved = false; hero.guarding = false; hero.movedTiles = 0;
      for (const id of Object.keys(hero.cooldowns)) {
        if (hero.cooldowns[id] > 0) hero.cooldowns[id] -= 1;
      }
    }
    if (save.boons.includes('second-sun')) {
      for (const s of game.sprouts) if (s.hp > 0) s.hp = Math.min(s.maxHp, s.hp + 2);
    }
    game.selected = null; game.previewTarget = null; game.undoSnapshot = null;
    game.refreshIntents();
    game.checkEnd();
  };

  game.objectiveLines = () => {
    const foes = game.livingPests().length;
    const sproutsAlive = game.sprouts.filter((s) => s.hp > 0).length;
    return [
      { text: objectiveText(game.stage), done: foes === 0 },
      { text: `FOES LEFT ${foes}/${game.pests.length}`, done: foes === 0 },
      { text: `SPROUTS ${sproutsAlive}/${game.sprouts.length} · ROUND ${Math.min(game.round, game.stage.rounds)}/${game.stage.rounds}`, done: false },
    ];
  };

  game.checkEnd = () => {
    if (game.screen !== 'battle') return;
    const foes = game.livingPests().length;
    const shrine = game.sprouts.find((s) => s.kind === 'shrine');
    const sproutsAlive = game.sprouts.filter((s) => s.hp > 0 && s.kind === 'sprout').length;
    const surviveDone = game.stage.objective === 'survive' && game.round > game.stage.rounds;
    if (foes === 0 || surviveDone) {
      const sproutsSaved = game.sprouts.filter((s) => s.hp > 0).length;
      game.lastGrade = gradeForRun(Math.min(game.round, game.stage.rounds), game.stage.rounds,
        sproutsSaved, game.sprouts.length, game.stats.heroesDown);
      game.banner = game.stats.hazardDamage >= 8
        ? `BOSS SHOVED INTO THORNS −${Math.max(8, game.stats.hazardDamage)}` : 'GARDEN HELD!';
      game.boonDraft = draftBoons(game.stage.n * 131 + save.cleared, save.boons);
      game.screen = 'victory';
      recordStageClear(save, game.stats);
      storeSave(save);
      return;
    }
    const lost = game.livingHeroes().length === 0 || sproutsAlive === 0 ||
      (shrine && shrine.hp <= 0) ||
      (game.stage.objective !== 'survive' && game.round > game.stage.rounds);
    if (lost) {
      game.screen = 'defeat';
      game.banner = 'THE PESTS TAKE THE BED';
    }
  };

  game.chooseBoon = (boonId) => {
    recordBoonChoice(save, boonId);
    storeSave(save);
    game.boonDraft = [];
    game.screen = 'squad';
  };

  return game;
}

// ---------------- browser shell ----------------
const isBrowser = typeof document !== 'undefined';
if (isBrowser) {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const save = loadSave();
  const game = createGame(save);
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  if (shot === '2') game.startStage(6);
  else if (shot === '3') { game.startStage(save.stage); game.screen = 'squad'; game.boonDraft = draftBoons(42, []); }
  else if (shot === '4') {
    game.startStage(6); game.screen = 'victory'; game.lastGrade = 'S';
    game.banner = 'BOSS SHOVED INTO THORNS −8';
    game.stats = { shoves: 14, hazardDamage: 41, heroesDown: 0 };
    game.boonDraft = draftBoons(7, []);
  } else game.startStage(save.stage);

  const buttons = [
    { id: 'ability', label: 'ABILITY', enabled: true },
    { id: 'undo', label: 'UNDO', enabled: true },
    { id: 'wait', label: 'WAIT', enabled: true },
    { id: 'danger', label: 'DANGER', enabled: true },
    { id: 'end', label: 'END TURN', enabled: true },
    { id: 'squad', label: 'SQUAD', enabled: true },
  ];

  function terrainTile(x, y) {
    const kind = terrainKindAt(game.map, x, y);
    const px = UI.BOARD_X + x * UI.TILE, py = UI.BOARD_Y + y * UI.TILE;
    const biome = biomeById(game.stage.biome);
    ctx.fillStyle = (x + y) % 2 ? biome.soilA : biome.soilB;
    if (kind === 'pond') ctx.fillStyle = '#2e9fd8';
    if (kind === 'thorns') ctx.fillStyle = '#2f6b33';
    if (kind === 'wall') ctx.fillStyle = '#8d99a6';
    if (kind === 'bed') ctx.fillStyle = '#a9743f';
    if (kind === 'hedge') ctx.fillStyle = '#1e5c2e';
    ctx.fillRect(px, py, UI.TILE, UI.TILE);
    ctx.strokeStyle = 'rgba(18,61,36,0.35)'; ctx.lineWidth = 1;
    ctx.strokeRect(px + 0.5, py + 0.5, UI.TILE - 1, UI.TILE - 1);
    const cx = px + UI.TILE / 2, cy = py + UI.TILE / 2;
    if (kind === 'thorns') {
      ctx.strokeStyle = '#d7e8b0'; ctx.lineWidth = 3;
      for (const [dx, dy] of [[-18, 12], [0, -14], [18, 10], [-8, -2], [12, -6]]) {
        ctx.beginPath(); ctx.moveTo(cx + dx - 7, cy + dy + 12); ctx.lineTo(cx + dx, cy + dy - 12);
        ctx.lineTo(cx + dx + 7, cy + dy + 12); ctx.stroke();
      }
      UI.text(ctx, '+4', px + UI.TILE - 14, py + 14, 16, '#ffe082', 'center');
    } else if (kind === 'pond') {
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3;
      for (const dy of [-14, 2, 18]) {
        ctx.beginPath(); ctx.arc(cx - 8, cy + dy, 16, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      }
      UI.text(ctx, '+3', px + UI.TILE - 14, py + 14, 16, '#ffffff', 'center');
    } else if (kind === 'wall') {
      ctx.strokeStyle = '#5d6d7e'; ctx.lineWidth = 3;
      ctx.strokeRect(px + 5, py + 8, UI.TILE - 10, 24);
      ctx.strokeRect(px + 5, py + 38, UI.TILE - 10, 24);
      UI.text(ctx, '+2', cx, cy, 18, '#263238', 'center');
    } else if (kind === 'bed') {
      ctx.strokeStyle = '#6d4c1f'; ctx.lineWidth = 5;
      ctx.strokeRect(px + 6, py + 6, UI.TILE - 12, UI.TILE - 12);
      UI.text(ctx, 'HIGH', cx, py + 16, 14, '#ffe0b2', 'center');
    } else if (kind === 'hedge') {
      for (const [dx, dy, r] of [[-16, 8, 18], [14, 6, 20], [0, -14, 18], [-4, 18, 16]]) {
        ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2);
        ctx.fillStyle = '#2e7d32'; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = '#123d24'; ctx.stroke();
      }
      UI.text(ctx, '−20', cx, cy + 2, 16, '#e8f5d8', 'center');
    }
  }

  function drawBattle() {
    const biome = biomeById(game.stage.biome);
    ctx.fillStyle = biome.frame; ctx.fillRect(0, 0, UI.VIEW_W, UI.VIEW_H);
    UI.headlineStrip(ctx, 'SPROUTGUARD', SIGNATURE_HEADLINE,
      `ROUND ${Math.min(game.round, game.stage.rounds)}/${game.stage.rounds}`, biome.frame);
    for (let y = 0; y < GRID_H; y++) for (let x = 0; x < GRID_W; x++) terrainTile(x, y);
    if (game.dangerOn) {
      ctx.fillStyle = UI.DANGER_RED;
      for (const k of game.dangerTiles()) {
        const [x, y] = k.split(',').map(Number);
        ctx.fillRect(UI.BOARD_X + x * UI.TILE + 3, UI.BOARD_Y + y * UI.TILE + 3, UI.TILE - 6, UI.TILE - 6);
      }
    }
    const hero = game.selected;
    if (hero) {
      ctx.fillStyle = UI.MOVE_BLUE;
      for (const k of game.moveTilesFor(hero).keys()) {
        const [x, y] = k.split(',').map(Number);
        ctx.fillRect(UI.BOARD_X + x * UI.TILE + 4, UI.BOARD_Y + y * UI.TILE + 4, UI.TILE - 8, UI.TILE - 8);
      }
      ctx.strokeStyle = '#ff3b2f'; ctx.lineWidth = 4;
      for (const t of game.attackTilesFor(hero)) {
        ctx.strokeRect(UI.BOARD_X + t.x * UI.TILE + 3, UI.BOARD_Y + t.y * UI.TILE + 3, UI.TILE - 6, UI.TILE - 6);
      }
    }
    for (const s of game.sprouts) {
      if (s.hp <= 0) continue;
      const { cx, cy } = UI.tileCenter(s.x, s.y);
      drawSproutSprite(ctx, cx, cy, 58, s.kind === 'shrine');
      UI.nameplate(ctx, { name: s.name, hp: s.hp, maxHp: s.maxHp, side: 'hero' }, cx, cy + 6);
    }
    for (const p of game.livingPests()) {
      const { cx, cy } = UI.tileCenter(p.x, p.y);
      drawPestSprite(ctx, p, cx, cy, 56);
      UI.nameplate(ctx, p, cx, cy);
      const intent = game.intentFor(p);
      if (intent) UI.intentBadge(ctx, intentBadgeText(intent) || '→', cx, cy, p.snared);
    }
    for (const h of game.livingHeroes()) {
      const { cx, cy } = UI.tileCenter(h.x, h.y);
      if (h === hero) {
        ctx.beginPath(); ctx.arc(cx, cy, 36, 0, Math.PI * 2);
        ctx.lineWidth = 5; ctx.strokeStyle = UI.GOLD; ctx.stroke();
      }
      drawHeroSprite(ctx, h, cx, cy, 58);
      UI.nameplate(ctx, h, cx, cy);
      if (h.acted) UI.text(ctx, 'DONE', cx, cy + 34, 14, '#cfd8dc', 'center');
    }
    const cur = UI.tileCenter(game.cursor.x, game.cursor.y);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
    ctx.strokeRect(cur.cx - UI.TILE / 2 + 2, cur.cy - UI.TILE / 2 + 2, UI.TILE - 4, UI.TILE - 4);

    UI.turnOrderPanel(ctx, [...game.heroes, ...game.pests], hero?.id);
    let forecast = null, title = '';
    if (hero && game.previewTarget) {
      forecast = game.forecastFor(hero, game.previewTarget, game.abilityMode);
      title = `${hero.name} → ${game.previewTarget.name}`;
    }
    UI.forecastPanel(ctx, title, forecast, hero ? [
      `${hero.name} · ${hero.cls}`,
      `HP ${hero.hp}/${hero.maxHp} · MOVE ${hero.move} · ATK ${hero.atk}`,
      'Blue = move · Red frame = attack',
      'Click a pest to forecast, again to shove',
      game.abilityMode ? `ABILITY: ${game.abilityMode.name}` : 'A = ability · U undo · W wait',
    ] : [
      `STAGE ${game.stage.n} ${game.stage.name}`,
      objectiveText(game.stage),
      'Click a hero to move + shove',
      'Red tiles = pest danger zone',
      '!n = telegraphed pest damage',
    ]);
    UI.objectivesPanel(ctx, game.objectiveLines());
    UI.battleLogPanel(ctx, game.log);
    UI.actionButtons(ctx, buttons);
    UI.legendStrip(ctx, legendStripText(), biome.frame);
    if (game.banner && game.screen === 'battle') UI.consequenceBanner(ctx, game.banner);
  }

  function drawSquad() {
    ctx.fillStyle = '#123d24'; ctx.fillRect(0, 0, UI.VIEW_W, UI.VIEW_H);
    UI.headlineStrip(ctx, 'SQUAD + BOONS', '16 HEROES · 32 ABILITIES · 24 STAGES', campaignProgressText(save), '#123d24');
    const unlocked = unlockedHeroes(save.cleared).map((h) => h.id);
    HEROES.forEach((h, i) => {
      const x = 24 + (i % 8) * 154, y = 76 + Math.floor(i / 8) * 232;
      const inSquad = save.squad.includes(h.id);
      const locked = !unlocked.includes(h.id);
      UI.roundRect(ctx, x, y, 144, 218, 14, locked ? '#37474f' : inSquad ? '#fff6dd' : '#1e5c36',
        inSquad ? UI.GOLD : '#2e6b42');
      drawHeroSprite(ctx, h, x + 72, y + 74, 92);
      UI.text(ctx, h.name, x + 72, y + 140, 24, locked ? '#90a4ae' : inSquad ? '#17301e' : UI.CREAM, 'center');
      UI.text(ctx, h.cls, x + 72, y + 166, 15, locked ? '#90a4ae' : inSquad ? '#4a5d4f' : '#c8e6c9', 'center');
      UI.text(ctx, locked ? `STAGE ${h.unlockStage}` : `HP ${h.hp} ATK ${h.atk} MOV ${h.move}`,
        x + 72, y + 192, 15, locked ? '#90a4ae' : inSquad ? '#17301e' : UI.GOLD, 'center');
    });
    if (game.boonDraft.length > 0) {
      UI.text(ctx, 'CHOOSE A BOON', 640, 566, 30, UI.GOLD, 'center');
      game.boonDraft.forEach((b, i) => {
        const x = 170 + i * 330, y = 596;
        b.rect = { x, y, w: 300, h: 128 };
        UI.roundRect(ctx, x, y, 300, 128, 14, '#fff6dd', UI.GOLD);
        UI.text(ctx, b.name, x + 150, y + 36, 26, '#17301e', 'center');
        UI.text(ctx, b.text, x + 150, y + 78, 17, '#4a5d4f', 'center');
      });
    } else {
      UI.text(ctx, '16 PESTS · 4 BOSSES · ASCENSION 0–10 — CLICK 4 HEROES, ENTER TO FIGHT',
        640, 620, 28, UI.CREAM, 'center');
    }
    UI.legendStrip(ctx, legendStripText(), '#123d24');
  }

  function drawEnd(victory) {
    drawBattle();
    ctx.fillStyle = 'rgba(10,30,18,0.82)'; ctx.fillRect(0, 52, UI.VIEW_W, 678);
    UI.text(ctx, victory ? 'VICTORY' : 'DEFEAT', 640, 170, 92, victory ? UI.GOLD : '#ff8a75', 'center');
    if (victory) {
      UI.consequenceBanner(ctx, game.banner, 240);
      const sproutsSaved = game.sprouts.filter((s) => s.hp > 0).length;
      UI.text(ctx, `GRADE ${game.lastGrade}`, 640, 380, 72, '#ffffff', 'center');
      UI.text(ctx, `ROUNDS ${Math.min(game.round, game.stage.rounds)}/${game.stage.rounds} · SPROUTS ${sproutsSaved}/${game.sprouts.length} · SHOVES ${game.stats.shoves} · HAZARD DMG ${game.stats.hazardDamage}`,
        640, 460, 30, UI.CREAM, 'center');
      UI.text(ctx, '16 HEROES · 32 ABILITIES · 24 STAGES · 16 PESTS · 4 BOSSES', 640, 530, 30, UI.GOLD, 'center');
      UI.text(ctx, 'ENTER — CHOOSE BOON + SQUAD', 640, 620, 28, '#ffffff', 'center');
    } else {
      UI.text(ctx, game.banner, 640, 330, 40, '#ffffff', 'center');
      UI.text(ctx, 'ENTER — RETRY STAGE · S — SQUAD', 640, 440, 30, UI.CREAM, 'center');
    }
  }

  function render() {
    if (game.screen === 'squad') drawSquad();
    else if (game.screen === 'victory') drawEnd(true);
    else if (game.screen === 'defeat') drawEnd(false);
    else drawBattle();
  }

  function clickTile(tile) {
    game.cursor = tile;
    const heroAt = game.livingHeroes().find((h) => h.x === tile.x && h.y === tile.y);
    const pestAt = game.livingPests().find((p) => p.x === tile.x && p.y === tile.y);
    const hero = game.selected;
    if (hero && pestAt && !hero.acted &&
        manhattan(hero, pestAt) <= (game.abilityMode?.range ?? effectiveRange(game.map, hero)) &&
        manhattan(hero, pestAt) >= 1) {
      if (game.previewTarget === pestAt) {
        const ability = game.abilityMode;
        if (ability && (ability.kind === 'heal' || ability.kind === 'buff')) game.useSupportAbility(hero, ability, pestAt);
        else game.attackPest(hero, pestAt, ability);
      } else game.previewTarget = pestAt;
      return;
    }
    if (hero && game.abilityMode && (game.abilityMode.kind === 'heal' || game.abilityMode.kind === 'buff')) {
      const allyAt = heroAt || game.sprouts.find((s) => s.x === tile.x && s.y === tile.y && s.hp > 0);
      game.useSupportAbility(hero, game.abilityMode, allyAt || hero);
      return;
    }
    if (heroAt && !heroAt.acted) { game.selectHero(heroAt); return; }
    if (hero && game.moveHero(hero, tile.x, tile.y)) return;
    if (pestAt) game.message = `${pestAt.name} HP ${pestAt.hp}/${pestAt.maxHp}`;
  }

  function pressButton(id) {
    const hero = game.selected;
    if (id === 'end') game.endPlayerPhase();
    else if (id === 'danger') game.dangerOn = !game.dangerOn;
    else if (id === 'undo') game.undoMove();
    else if (id === 'wait' && hero) game.waitHero(hero);
    else if (id === 'squad') game.screen = 'squad';
    else if (id === 'ability' && hero) {
      const ready = hero.abilities.map(abilityById).filter((a) => (hero.cooldowns[a.id] || 0) <= 0);
      if (ready.length === 0) { game.pushLog('Abilities on cooldown'); return; }
      const idx = game.abilityMode ? ready.indexOf(game.abilityMode) : -1;
      game.abilityMode = ready[(idx + 1) % ready.length];
      game.previewTarget = null;
      game.pushLog(`Ability ready: ${game.abilityMode.name} — ${game.abilityMode.text}`);
    }
  }

  canvas.addEventListener('click', (ev) => {
    const rect = canvas.getBoundingClientRect();
    const px = (ev.clientX - rect.left) * (UI.VIEW_W / rect.width);
    const py = (ev.clientY - rect.top) * (UI.VIEW_H / rect.height);
    if (game.screen === 'squad') {
      for (const b of game.boonDraft) {
        if (b.rect && px >= b.rect.x && px <= b.rect.x + b.rect.w && py >= b.rect.y && py <= b.rect.y + b.rect.h) {
          game.chooseBoon(b.id); render(); return;
        }
      }
      const unlocked = unlockedHeroes(save.cleared).map((h) => h.id);
      HEROES.forEach((h, i) => {
        const x = 24 + (i % 8) * 154, y = 76 + Math.floor(i / 8) * 232;
        if (px >= x && px <= x + 144 && py >= y && py <= y + 218 && unlocked.includes(h.id)) {
          if (save.squad.includes(h.id)) {
            if (save.squad.length > 1) save.squad = save.squad.filter((id) => id !== h.id);
          } else if (save.squad.length < 4) save.squad.push(h.id);
          storeSave(save);
        }
      });
      render(); return;
    }
    if (game.screen !== 'battle') return;
    for (const b of buttons) {
      if (b.rect && px >= b.rect.x && px <= b.rect.x + b.rect.w && py >= b.rect.y && py <= b.rect.y + b.rect.h) {
        pressButton(b.id); render(); return;
      }
    }
    const tile = UI.pixelToTile(px, py);
    if (tile) clickTile(tile);
    render();
  });

  canvas.addEventListener('mousemove', (ev) => {
    if (game.screen !== 'battle' || !game.selected) return;
    const rect = canvas.getBoundingClientRect();
    const px = (ev.clientX - rect.left) * (UI.VIEW_W / rect.width);
    const py = (ev.clientY - rect.top) * (UI.VIEW_H / rect.height);
    const tile = UI.pixelToTile(px, py);
    if (!tile) return;
    game.cursor = tile;
    const pestAt = game.livingPests().find((p) => p.x === tile.x && p.y === tile.y);
    if (pestAt && manhattan(game.selected, pestAt) <= effectiveRange(game.map, game.selected)) {
      game.previewTarget = pestAt;
    }
    render();
  });

  document.addEventListener('keydown', (ev) => {
    const k = ev.key.toLowerCase();
    if (game.screen === 'victory' && k === 'enter') { game.screen = 'squad'; render(); return; }
    if (game.screen === 'defeat' && k === 'enter') { game.startStage(game.stage.n); render(); return; }
    if (game.screen === 'squad' && k === 'enter') {
      if (save.squad.length === 4 && game.boonDraft.length === 0) game.startStage(save.stage);
      render(); return;
    }
    if (game.screen !== 'battle') return;
    if (k === 'arrowleft') game.cursor.x = Math.max(0, game.cursor.x - 1);
    else if (k === 'arrowright') game.cursor.x = Math.min(GRID_W - 1, game.cursor.x + 1);
    else if (k === 'arrowup') game.cursor.y = Math.max(0, game.cursor.y - 1);
    else if (k === 'arrowdown') game.cursor.y = Math.min(GRID_H - 1, game.cursor.y + 1);
    else if (k === 'enter' || k === ' ') clickTile({ ...game.cursor });
    else if (k === 'e') pressButton('end');
    else if (k === 'u') pressButton('undo');
    else if (k === 'w') pressButton('wait');
    else if (k === 'a') pressButton('ability');
    else if (k === 'd') pressButton('danger');
    else if (k === 's') pressButton('squad');
    else if (k === 'r') game.startStage(game.stage.n);
    else if (k === 'escape') { game.selected = null; game.previewTarget = null; game.abilityMode = null; }
    render();
  });

  render();
}
