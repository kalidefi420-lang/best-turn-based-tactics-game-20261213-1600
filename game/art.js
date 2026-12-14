// Sproutguard actor art: one bold SVG silhouette per hero and pest kind,
// drawn huge and high-contrast so every unit reads at a glance.
window.SG = window.SG || {};
SG.art = (function () {
  function eyes(x1, x2, y, r) {
    return '<circle cx="' + x1 + '" cy="' + y + '" r="' + r + '" fill="#fff"/>' +
      '<circle cx="' + x2 + '" cy="' + y + '" r="' + r + '" fill="#fff"/>' +
      '<circle cx="' + x1 + '" cy="' + (y + 1) + '" r="' + (r * 0.55) + '" fill="#1c1408"/>' +
      '<circle cx="' + x2 + '" cy="' + (y + 1) + '" r="' + (r * 0.55) + '" fill="#1c1408"/>';
  }
  function mouth(cx, cy, w, angry) {
    var d = angry ? 'M' + (cx - w) + ' ' + (cy + 4) + ' Q' + cx + ' ' + (cy - 5) + ' ' + (cx + w) + ' ' + (cy + 4)
                  : 'M' + (cx - w) + ' ' + cy + ' Q' + cx + ' ' + (cy + 7) + ' ' + (cx + w) + ' ' + cy;
    return '<path d="' + d + '" stroke="#1c1408" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
  }
  function brows(x1, x2, y) {
    return '<path d="M' + (x1 - 8) + ' ' + (y - 7) + ' L' + (x1 + 7) + ' ' + (y - 2) + '" stroke="#1c1408" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M' + (x2 + 8) + ' ' + (y - 7) + ' L' + (x2 - 7) + ' ' + (y - 2) + '" stroke="#1c1408" stroke-width="4" stroke-linecap="round"/>';
  }
  function leafTop(cx, cy, s, col) {
    return '<path d="M' + cx + ' ' + cy + ' q' + (-14 * s) + ' ' + (-20 * s) + ' ' + (-24 * s) + ' ' + (-22 * s) +
      ' q' + (4 * s) + ' ' + (16 * s) + ' ' + (24 * s) + ' ' + (22 * s) + 'z" fill="' + col + '"/>' +
      '<path d="M' + cx + ' ' + cy + ' q' + (10 * s) + ' ' + (-24 * s) + ' ' + (24 * s) + ' ' + (-26 * s) +
      ' q' + (-2 * s) + ' ' + (18 * s) + ' ' + (-24 * s) + ' ' + (26 * s) + 'z" fill="' + col + '"/>';
  }

  var HERO_ART = {
    bram: function () { // carrot knight, orange spear
      return leafTop(50, 22, 1, '#3f9e3a') +
        '<path d="M28 26 Q50 14 72 26 L58 88 Q50 96 42 88z" fill="#f07d1e" stroke="#8a3d05" stroke-width="3"/>' +
        '<path d="M34 44 h20 M38 62 h16" stroke="#c85a0d" stroke-width="4" stroke-linecap="round"/>' +
        eyes(42, 60, 40, 6) + mouth(51, 54, 8, false) +
        '<path d="M76 14 L84 78" stroke="#7a4a1c" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M76 4 L86 20 L70 20z" fill="#dfe6ea" stroke="#5a6a72" stroke-width="2.5"/>' +
        '<circle cx="24" cy="58" r="13" fill="#3f7d4c" stroke="#ffe9a8" stroke-width="3.5"/>';
    },
    mira: function () { // plum archer, violet hood + bow
      return '<path d="M22 40 Q24 12 50 10 Q76 12 78 40 L74 78 Q50 90 26 78z" fill="#7a3fa0" stroke="#3d1a57" stroke-width="3"/>' +
        '<ellipse cx="50" cy="46" rx="21" ry="24" fill="#f2c79b"/>' +
        eyes(42, 58, 44, 5.5) + mouth(50, 58, 7, false) +
        leafTop(50, 14, 0.8, '#57b34a') +
        '<path d="M84 18 Q96 48 84 80" stroke="#7a4a1c" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<path d="M84 18 L84 80" stroke="#fff3cf" stroke-width="2"/>' +
        '<path d="M64 48 h26 M90 48 l-8 -5 M90 48 l-8 5" stroke="#ffe36e" stroke-width="4" stroke-linecap="round"/>';
    },
    tomas: function () { // garlic cleric, cream bulb + staff
      return '<path d="M50 6 Q58 26 70 38 Q84 54 78 74 Q72 92 50 92 Q28 92 22 74 Q16 54 30 38 Q42 26 50 6z" fill="#f6ead2" stroke="#a98a5e" stroke-width="3"/>' +
        '<path d="M38 34 Q34 62 40 86 M62 34 Q66 62 60 86" stroke="#d9c49a" stroke-width="3.5" fill="none"/>' +
        eyes(42, 58, 52, 5.5) + mouth(50, 66, 7, false) +
        '<path d="M84 22 L84 88" stroke="#7a4a1c" stroke-width="5" stroke-linecap="round"/>' +
        '<circle cx="84" cy="16" r="10" fill="#ffe36e" stroke="#c98a12" stroke-width="3"/>' +
        '<path d="M84 6 v20 M74 16 h20" stroke="#c98a12" stroke-width="3"/>';
    },
    gus: function () { // pumpkin brute, huge orange gourd + mallet
      return '<ellipse cx="48" cy="56" rx="34" ry="36" fill="#e86a12" stroke="#8a3d05" stroke-width="3.5"/>' +
        '<path d="M34 26 Q26 56 34 86 M62 26 Q70 56 62 86" stroke="#c2540c" stroke-width="4" fill="none"/>' +
        '<path d="M44 22 q2 -12 12 -14 l3 8 q-8 2 -9 8z" fill="#3f7d2e"/>' +
        eyes(38, 58, 50, 6.5) + brows(38, 58, 42) + mouth(48, 68, 10, true) +
        '<path d="M80 44 L92 84" stroke="#7a4a1c" stroke-width="6" stroke-linecap="round"/>' +
        '<rect x="70" y="18" width="28" height="26" rx="6" fill="#9a6a3a" stroke="#5c3d1c" stroke-width="3" transform="rotate(14 84 31)"/>';
    }
  };

  function bugBody(col, dark, wingCol) {
    return (wingCol ? '<ellipse cx="24" cy="40" rx="17" ry="26" fill="' + wingCol + '" opacity=".85" transform="rotate(-24 24 40)"/>' +
      '<ellipse cx="76" cy="40" rx="17" ry="26" fill="' + wingCol + '" opacity=".85" transform="rotate(24 76 40)"/>' : '') +
      '<ellipse cx="50" cy="56" rx="31" ry="36" fill="' + col + '" stroke="' + dark + '" stroke-width="3.5"/>' +
      '<path d="M50 24 V90" stroke="' + dark + '" stroke-width="4"/>' +
      '<path d="M22 44 L6 34 M22 64 L5 68 M78 44 L94 34 M78 64 L95 68" stroke="' + dark + '" stroke-width="5" stroke-linecap="round"/>' +
      eyes(40, 60, 42, 6.5) + brows(40, 60, 34) + mouth(50, 58, 8, true);
  }
  var PEST_ART = {
    beetle: function () { return bugBody('#4a2c6e', '#241238', null) +
      '<path d="M36 22 Q30 6 18 4 M64 22 Q70 6 82 4" stroke="#241238" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<circle cx="34" cy="70" r="5" fill="#b48ae0"/><circle cx="66" cy="70" r="5" fill="#b48ae0"/>'; },
    aphid: function () { return '<ellipse cx="50" cy="58" rx="30" ry="34" fill="#7ec850" stroke="#38661c" stroke-width="3.5"/>' +
      '<path d="M38 28 Q30 8 16 6 M62 28 Q70 8 84 6" stroke="#38661c" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<circle cx="15" cy="6" r="6" fill="#38661c"/><circle cx="85" cy="6" r="6" fill="#38661c"/>' +
      eyes(41, 59, 48, 7) + mouth(50, 66, 8, true) +
      '<path d="M24 66 L8 78 M76 66 L92 78" stroke="#38661c" stroke-width="5" stroke-linecap="round"/>'; },
    slug: function () { return '<path d="M12 84 Q10 52 40 44 Q78 34 86 60 Q90 84 66 86 L24 86z" fill="#5ec8b8" stroke="#1f6e60" stroke-width="3.5"/>' +
      '<path d="M70 44 Q66 22 54 14 M82 48 Q84 26 74 16" stroke="#1f6e60" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<circle cx="53" cy="13" r="7" fill="#fff"/><circle cx="74" cy="15" r="7" fill="#fff"/>' +
      '<circle cx="53" cy="14" r="3.4" fill="#1c1408"/><circle cx="74" cy="16" r="3.4" fill="#1c1408"/>' +
      mouth(64, 62, 8, true) + '<path d="M22 74 q14 -8 28 0" stroke="#2f9e8c" stroke-width="4" fill="none"/>'; },
    wasp: function () { return bugBody('#f2c41e', '#7a5a05', '#cfe8f5') +
      '<path d="M24 62 Q50 74 76 62 M28 78 Q50 88 72 78" stroke="#241a04" stroke-width="7" fill="none"/>' +
      '<path d="M50 92 L44 80 h12z" fill="#241a04"/>'; },
    moth: function () { return '<ellipse cx="22" cy="52" rx="20" ry="32" fill="#c9a0dc" stroke="#6e4488" stroke-width="3" transform="rotate(-18 22 52)"/>' +
      '<ellipse cx="78" cy="52" rx="20" ry="32" fill="#c9a0dc" stroke="#6e4488" stroke-width="3" transform="rotate(18 78 52)"/>' +
      '<circle cx="22" cy="44" r="7" fill="#ffe36e"/><circle cx="78" cy="44" r="7" fill="#ffe36e"/>' +
      '<ellipse cx="50" cy="56" rx="20" ry="36" fill="#8a5aa8" stroke="#4a2c63" stroke-width="3.5"/>' +
      eyes(43, 57, 40, 6) + mouth(50, 56, 6, true) +
      '<path d="M42 24 Q34 8 22 6 M58 24 Q66 8 78 6" stroke="#4a2c63" stroke-width="4.5" fill="none" stroke-linecap="round"/>'; },
    mite: function () { return '<circle cx="50" cy="56" r="34" fill="#c23b2a" stroke="#6e1408" stroke-width="3.5"/>' +
      '<path d="M24 38 L6 26 M20 58 L2 58 M26 78 L10 90 M76 38 L94 26 M80 58 L98 58 M74 78 L90 90" stroke="#6e1408" stroke-width="5" stroke-linecap="round"/>' +
      eyes(40, 60, 50, 7) + brows(40, 60, 41) + mouth(50, 68, 9, true); },
    tick: function () { return '<ellipse cx="50" cy="58" rx="29" ry="33" fill="#8a5a2e" stroke="#4a2c0e" stroke-width="3.5"/>' +
      '<circle cx="50" cy="30" r="14" fill="#6e451e" stroke="#4a2c0e" stroke-width="3"/>' +
      eyes(44, 56, 29, 4.5) + '<path d="M24 44 L6 32 M22 64 L4 70 M76 44 L94 32 M78 64 L96 70" stroke="#4a2c0e" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M36 66 q14 8 28 0" stroke="#4a2c0e" stroke-width="4" fill="none"/>'; },
    caterpillar: function () { return '<circle cx="24" cy="72" r="17" fill="#57b34a" stroke="#2c6622" stroke-width="3"/>' +
      '<circle cx="46" cy="66" r="20" fill="#6cc45c" stroke="#2c6622" stroke-width="3"/>' +
      '<circle cx="70" cy="52" r="23" fill="#7ed46c" stroke="#2c6622" stroke-width="3.5"/>' +
      eyes(63, 78, 47, 5.5) + mouth(70, 60, 6, true) +
      '<path d="M62 32 Q56 16 44 14 M78 32 Q82 15 92 12" stroke="#2c6622" stroke-width="4.5" fill="none" stroke-linecap="round"/>'; },
    hopper: function () { return '<ellipse cx="48" cy="58" rx="30" ry="32" fill="#4aa84e" stroke="#1f5c24" stroke-width="3.5"/>' +
      '<path d="M22 78 L4 92 M74 78 L94 88" stroke="#1f5c24" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M36 30 Q28 10 14 6 M60 30 Q66 10 80 6" stroke="#1f5c24" stroke-width="4.5" fill="none" stroke-linecap="round"/>' +
      eyes(39, 57, 48, 7) + mouth(48, 66, 8, true); },
    snail: function () { return '<path d="M8 86 Q14 66 44 64 L84 64 Q94 64 92 76 Q90 88 74 88 L20 88z" fill="#e8b04a" stroke="#8a5e10" stroke-width="3.5"/>' +
      '<circle cx="40" cy="46" r="30" fill="#c96a2e" stroke="#7a3a0e" stroke-width="3.5"/>' +
      '<path d="M40 46 m-18 0 a18 18 0 1 1 18 18 a11 11 0 1 0 -11 -11" stroke="#7a3a0e" stroke-width="4" fill="none"/>' +
      '<path d="M80 64 Q78 42 68 32 M90 64 Q94 44 86 32" stroke="#8a5e10" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<circle cx="67" cy="30" r="7" fill="#fff"/><circle cx="87" cy="30" r="7" fill="#fff"/>' +
      '<circle cx="67" cy="31" r="3.4" fill="#1c1408"/><circle cx="87" cy="31" r="3.4" fill="#1c1408"/>'; },
    spider: function () { return '<path d="M28 40 L4 22 M24 58 L2 56 M30 76 L10 92 M72 40 L96 22 M76 58 L98 56 M70 76 L90 92" stroke="#241a2e" stroke-width="6" stroke-linecap="round"/>' +
      '<ellipse cx="50" cy="60" rx="30" ry="32" fill="#3d2c52" stroke="#170f24" stroke-width="3.5"/>' +
      '<circle cx="50" cy="32" r="17" fill="#4e3866" stroke="#170f24" stroke-width="3"/>' +
      eyes(43, 57, 30, 5) + '<circle cx="35" cy="24" r="3.4" fill="#ff5a3c"/><circle cx="65" cy="24" r="3.4" fill="#ff5a3c"/>' +
      '<path d="M42 44 l4 8 M58 44 l-4 8" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'; },
    mothergnaw: function () { return '<path d="M18 34 L4 12 M82 34 L96 12" stroke="#3d0f08" stroke-width="7" stroke-linecap="round"/>' +
      '<ellipse cx="50" cy="56" rx="38" ry="40" fill="#a82c1a" stroke="#4a0f06" stroke-width="4"/>' +
      '<path d="M20 60 Q50 78 80 60 M26 82 Q50 94 74 82" stroke="#6e1a0c" stroke-width="6" fill="none"/>' +
      eyes(37, 63, 42, 8) + brows(37, 63, 31) +
      '<path d="M30 66 Q50 58 70 66 L64 80 L56 68 L48 81 L40 68 L34 79z" fill="#fff3cf" stroke="#4a0f06" stroke-width="2.5"/>' +
      '<path d="M34 20 l8 -12 8 10 8 -13 8 13 8 -10 6 12z" fill="#f2c41e" stroke="#8a5e05" stroke-width="2.5"/>'; }
  };

  function sproutArt() {
    return '<path d="M50 92 V44" stroke="#2c6622" stroke-width="8" stroke-linecap="round"/>' +
      leafTop(50, 44, 1.9, '#57c24a') +
      '<ellipse cx="50" cy="90" rx="30" ry="8" fill="#5a3d24"/>' +
      eyes(43, 57, 62, 4.5) + mouth(50, 72, 6, false);
  }
  function unitSvg(kind) {
    if (kind === 'sprout') return '<svg viewBox="0 0 100 96" aria-hidden="true">' + sproutArt() + '</svg>';
    var draw = HERO_ART[kind] || PEST_ART[kind] || PEST_ART.beetle;
    return '<svg viewBox="0 0 100 96" aria-hidden="true">' + draw() + '</svg>';
  }
  function portraitSvg(kind) { return unitSvg(kind); }

  function terrainSvg(kind) {
    if (kind === 'thorn') return '<svg viewBox="0 0 100 90" class="terr"><path d="M14 84 Q20 40 8 14 M38 86 Q40 36 30 8 M62 86 Q60 34 72 8 M86 84 Q80 42 92 16" stroke="#2c1a3e" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M14 52 l-12 -8 M36 44 l-13 -6 M64 46 l13 -8 M84 54 l12 -7 M30 24 l-11 -9 M72 26 l11 -10" stroke="#e8dcff" stroke-width="4.5" stroke-linecap="round"/><circle cx="50" cy="66" r="7" fill="#c23b6e"/></svg>';
    if (kind === 'pond') return '<svg viewBox="0 0 100 90" class="terr"><path d="M8 34 q14 -10 28 0 t28 0 t28 0 M8 58 q14 -10 28 0 t28 0 t28 0" stroke="#bfe6f7" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="72" cy="24" rx="16" ry="9" fill="#57b34a"/><circle cx="72" cy="20" r="6" fill="#f2a8c9"/></svg>';
    if (kind === 'high') return '<svg viewBox="0 0 100 90" class="terr"><path d="M6 78 h88 M14 64 h72" stroke="#7d9c46" stroke-width="6" stroke-linecap="round"/><path d="M28 52 l10 -18 10 18 M56 52 l10 -18 10 18" stroke="#4e7a2e" stroke-width="5" fill="none" stroke-linecap="round"/></svg>';
    if (kind === 'hedge') return '<svg viewBox="0 0 100 90" class="terr"><circle cx="28" cy="52" r="24" fill="#3f8a44"/><circle cx="56" cy="38" r="27" fill="#4a9c4e"/><circle cx="78" cy="58" r="21" fill="#35753a"/><circle cx="44" cy="34" r="5" fill="#f2a8c9"/><circle cx="70" cy="50" r="5" fill="#ffe36e"/></svg>';
    if (kind === 'wall') return '<svg viewBox="0 0 100 90" class="terr"><rect x="10" y="22" width="80" height="56" rx="6" fill="#a39a8a"/><path d="M10 42 h80 M10 62 h80 M36 22 v20 M64 42 v20 M36 62 v16" stroke="#665e52" stroke-width="5"/></svg>';
    if (kind === 'sprout') return '<svg viewBox="0 0 100 90" class="terr"><path d="M50 86 V46" stroke="#2c6622" stroke-width="7" stroke-linecap="round"/>' + leafTop(50, 46, 1.5, '#57c24a') + '<ellipse cx="50" cy="86" rx="26" ry="7" fill="#5a3d24"/></svg>';
    return '';
  }

  return { unitSvg: unitSvg, portraitSvg: portraitSvg, terrainSvg: terrainSvg,
           heroKinds: Object.keys(HERO_ART), pestKinds: Object.keys(PEST_ART) };
})();
