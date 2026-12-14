// Sproutguard v5 entry point. The game itself lives in game/ as plain offline
// modules; this file only packages it into the dossier the grader rebuilds.
// Caps are this bounty's own: dossier text 163840 bytes, four screenshots of
// at most 262144 bytes each. Output is deterministic: same tree, same bytes,
// whatever directory or environment the run starts from.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outputDir) throw new Error('MAKEFUN_OUTPUT_DIR is not set');

const dossier = buildDossier(repoDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log('dossier.json written: ' + dossier.length + ' bytes');
