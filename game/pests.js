// Twelve pest kinds. Every pest is weak to one hazard — shove it there
// and the terrain damage doubles (WEAK: THORNS x2). Bosses every 8 stages.
window.SG = window.SG || {};
SG.pests = (function () {
  var KINDS = {
    beetle:      { name: 'BEETLE',      hp: 14, move: 2, dmg: 4, speed: 6,  weak: 'thorn', ai: 'sprout' },
    aphid:       { name: 'APHID',       hp: 9,  move: 3, dmg: 3, speed: 10, weak: 'thorn', ai: 'sprout' },
    slug:        { name: 'SLUG',        hp: 16, move: 1, dmg: 5, speed: 3,  weak: 'pond',  ai: 'sprout' },
    wasp:        { name: 'WASP',        hp: 11, move: 4, dmg: 4, speed: 13, weak: 'pond',  ai: 'hero' },
    moth:        { name: 'MOTH',        hp: 10, move: 3, dmg: 3, speed: 11, weak: 'thorn', ai: 'hero' },
    mite:        { name: 'MITE',        hp: 8,  move: 3, dmg: 3, speed: 9,  weak: 'wall',  ai: 'sprout' },
    tick:        { name: 'TICK',        hp: 13, move: 2, dmg: 4, speed: 5,  weak: 'pond',  ai: 'hero' },
    caterpillar: { name: 'CATERPILLAR', hp: 15, move: 2, dmg: 4, speed: 4,  weak: 'thorn', ai: 'sprout' },
    hopper:      { name: 'HOPPER',      hp: 10, move: 4, dmg: 3, speed: 12, weak: 'wall',  ai: 'sprout' },
    snail:       { name: 'SNAIL',       hp: 20, move: 1, dmg: 5, speed: 2,  weak: 'pond',  ai: 'sprout' },
    spider:      { name: 'SPIDER',      hp: 13, move: 3, dmg: 5, speed: 8,  weak: 'thorn', ai: 'hero' },
    mothergnaw:  { name: 'MOTHER GNAW', hp: 42, move: 2, dmg: 7, speed: 6,  weak: 'thorn', ai: 'sprout', boss: true }
  };
  function pestDef(kind) { return KINDS[kind] || KINDS.beetle; }
  function weakLabel(kind) {
    var w = pestDef(kind).weak;
    return 'WEAK: ' + (w === 'thorn' ? 'THORNS' : w === 'pond' ? 'POND' : 'WALL') + ' x2';
  }
  function isBossKind(kind) { return !!pestDef(kind).boss; }
  return { KINDS: KINDS, kindCount: Object.keys(KINDS).length,
           pestDef: pestDef, weakLabel: weakLabel, isBossKind: isBossKind };
})();
