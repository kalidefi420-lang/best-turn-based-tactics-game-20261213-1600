// Sproutguard hand-in program (v6, tiny calm improvement on the #204 entry).
// The game is the static site under game/ — plain ES modules, no network,
// keyboard and mouse. This program copies game/ and screenshots/ from beside
// itself into the output directory (/output in the grader, MAKEFUN_OUTPUT_DIR
// locally) and writes dossier.json with the vendored make.fun library, using
// this competition kit's own caps: dossier text 163840 bytes, at most 4
// screenshots of at most 262144 bytes, game/ at most 993 entries and
// 50331648 bytes, paths at most 1000 bytes. Run locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const kitCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(outputDir, kitCaps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log('sproutguard: dossier.json written (' + dossier.length + ' bytes)');
} catch (err) {
  if (err instanceof DossierError) {
    console.error('sproutguard: dossier refused — ' + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
