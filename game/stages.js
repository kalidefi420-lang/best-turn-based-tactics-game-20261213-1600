// Campaign: 24 stages across 6 garden biomes, a boss every 8 stages,
// ascension 0-5 for repeat clears. Stage 24 is the Thornwall Shrine.
window.SG = window.SG || {};
SG.stages = (function () {
  var BIOMES = ['SEEDLING ROWS', 'POND TERRACES', 'HEDGE MAZE', 'THORN BEDS', 'WASP ROOF', 'THORNWALL SHRINE'];
  var NAMES = ['First Gnaw', 'Wet Feet', 'Aphid Weather', 'The Low Hedge',
    'Pond Current', 'Slug Crossing', 'Terrace Steps', 'BOSS: Old Gnaw',
    'Hedge Maze', 'Mite Hollow', 'Tick Season', 'The Long Bed',
    'Thorn Nursery', 'Barbed Rows', 'Caterpillar Road', 'BOSS: Sister Gnaw',
    'Wasp Roof', 'High Beds', 'Spider Eaves', 'The Dry Wall',
    'Thornwall Gate', 'Deep Ponds', 'Last Sprouts', 'BOSS: Mother Gnaw'];
  var PEST_POOL = ['beetle', 'aphid', 'slug', 'wasp', 'moth', 'mite',
                   'tick', 'caterpillar', 'hopper', 'snail', 'spider'];
  var STAGES = NAMES.map(function (name, i) {
    return { n: i + 1, name: name, biome: BIOMES[Math.floor(i / 4)],
             boss: (i + 1) % 8 === 0, pests: 5 + Math.floor(i / 3),
             rounds: 9, seed: 1000 + i * 37 };
  });
  function stageDef(n) { return STAGES[Math.max(1, Math.min(24, n)) - 1]; }
  function pestRoster(stage, rand) {
    var out = [], i;
    for (i = 0; i < stage.pests; i++) out.push(PEST_POOL[Math.floor(rand() * Math.min(PEST_POOL.length, 4 + stage.n))]);
    if (stage.boss) out.push('mothergnaw');
    return out;
  }
  function ascensionLabel(a) { return 'ASCENSION ' + a + (a > 0 ? ' — pests +' + a + ' HP, hazards +1' : ' — the garden as it was'); }
  function gradeFor(sproutsAlive, heroDeaths, roundsUsed, roundLimit) {
    if (sproutsAlive >= 3 && heroDeaths === 0 && roundsUsed <= roundLimit) return 'S';
    if (sproutsAlive >= 3 && heroDeaths <= 1) return 'A';
    if (sproutsAlive >= 2) return 'B';
    if (sproutsAlive >= 1) return 'C';
    return 'D';
  }
  return { STAGES: STAGES, BIOMES: BIOMES, stageCount: STAGES.length, biomeCount: BIOMES.length,
           bossCount: 3, ascensionMax: 5, stageDef: stageDef, pestRoster: pestRoster,
           ascensionLabel: ascensionLabel, gradeFor: gradeFor };
})();
