// Terrace board: calm flat soil and grass, dense clusters of thorn beds,
// ponds and raised high ground. No hatching, no noise — hazards cluster so
// chain shoves always have somewhere lethal to land.
window.SG = window.SG || {};
SG.terrain = (function () {
  var W = 8, H = 6;
  var DEFS = {
    soil:   { label: '',        hazard: 0, blocks: false },
    grass:  { label: '',        hazard: 0, blocks: false },
    thorn:  { label: 'THORNS 6', hazard: 6, blocks: false },
    pond:   { label: 'POND 5',   hazard: 5, blocks: false },
    wall:   { label: 'WALL 4',   hazard: 4, blocks: true },
    hedge:  { label: 'HEDGE',    hazard: 0, blocks: true },
    high:   { label: 'HIGH +5 HIT', hazard: 0, blocks: false, high: true },
    sprout: { label: 'SPROUT',   hazard: 0, blocks: false }
  };
  // Hand-built cover board (stage 24, Thornwall Shrine): a thorn wall on the
  // east, pond cluster south-west, high terraces north-west, sprouts west.
  var COVER_ROWS = [
    'HH..TTtT',
    'sg..hTTt',
    'g.....Tt',
    'ss.h.TTt',
    'pp..h.gT',
    'pp.g.hTT'
  ];
  var CHAR = { H: 'high', h: 'hedge', '.': 'soil', g: 'grass', T: 'thorn', t: 'thorn',
               p: 'pond', s: 'sprout', w: 'wall' };
  function rowsToBoard(rows) {
    var board = [];
    for (var y = 0; y < H; y++) { board.push([]);
      for (var x = 0; x < W; x++) board[y].push(CHAR[rows[y][x]] || 'soil'); }
    return board;
  }
  function coverBoard() { return rowsToBoard(COVER_ROWS); }

  function rng(seed) { var s = seed >>> 0 || 1;
    return function () { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
  // Clustered generation: pick cluster seeds, grow each hazard as a blob so
  // the board reads as calm ground with dense lethal pockets.
  function generatedBoard(stageIndex, seed) {
    var rand = rng(seed * 7919 + stageIndex * 104729 + 13);
    var board = [], x, y;
    for (y = 0; y < H; y++) { board.push([]);
      for (x = 0; x < W; x++) board[y].push(rand() < 0.4 ? 'grass' : 'soil'); }
    function blob(kind, cx, cy, size) {
      var cells = [[cx, cy]], placed = 0, guard = 0;
      while (placed < size && cells.length && guard++ < 60) {
        var c = cells.splice(Math.floor(rand() * cells.length), 1)[0];
        if (c[0] < 1 || c[1] < 0 || c[0] >= W || c[1] >= H) continue;
        if (board[c[1]][c[0]] === kind) continue;
        board[c[1]][c[0]] = kind; placed++;
        cells.push([c[0] + 1, c[1]], [c[0] - 1, c[1]], [c[0], c[1] + 1], [c[0], c[1] - 1]);
      }
    }
    blob('thorn', 5 + Math.floor(rand() * 2), Math.floor(rand() * 4), 6 + (stageIndex % 4));
    blob('thorn', 3 + Math.floor(rand() * 3), 4 + Math.floor(rand() * 2), 4);
    blob('pond', 1 + Math.floor(rand() * 2), 3 + Math.floor(rand() * 3), 4);
    blob('pond', 6, Math.floor(rand() * 2), 3);
    blob('high', Math.floor(rand() * 2), Math.floor(rand() * 2), 4);
    blob('high', 3 + Math.floor(rand() * 3), Math.floor(rand() * 2), 3);
    blob('hedge', 2 + Math.floor(rand() * 4), 1 + Math.floor(rand() * 4), 3);
    blob('wall', 6 + Math.floor(rand() * 2), 2 + Math.floor(rand() * 3), 2);
    board[1][0] = 'sprout'; board[3][0] = 'sprout'; board[5][0] = 'sprout';
    return board;
  }
  function hazardDamage(kind, boons) {
    var base = DEFS[kind] ? DEFS[kind].hazard : 0;
    if (kind === 'thorn' && boons && boons.barbed) base += 2;
    if (kind === 'pond' && boons && boons.deeppond) base += 3;
    return base;
  }
  function isHazard(kind) { return hazardDamage(kind, null) > 0; }
  function blocksMove(kind) { return !!(DEFS[kind] && DEFS[kind].blocks); }
  function terrainLabel(kind) { return DEFS[kind] ? DEFS[kind].label : ''; }
  return { W: W, H: H, DEFS: DEFS, coverBoard: coverBoard, generatedBoard: generatedBoard,
           hazardDamage: hazardDamage, isHazard: isHazard, blocksMove: blocksMove,
           terrainLabel: terrainLabel, rng: rng };
})();
