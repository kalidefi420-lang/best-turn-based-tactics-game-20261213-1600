// Sproutguard entry builder.
//
// Reads the game tree and screenshots sitting next to this file, packs
// them into the platform dossier with the vendored library, and writes
// dossier.json into MAKEFUN_OUTPUT_DIR (or the current directory when
// that variable is unset). The caps below are this bounty's own gate
// values: dossier text at most 163840 bytes, at most four screenshots
// of at most 262144 bytes each. Output is a pure function of the repo
// contents, so two runs in clean environments agree byte for byte.

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const entryDir = dirname(fileURLToPath(import.meta.url));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? process.cwd());

const dossier = buildDossier(entryDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`dossier.json written: ${dossier.byteLength} bytes`);
