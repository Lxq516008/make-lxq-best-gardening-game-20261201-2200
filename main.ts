// Thimble Acre's hand-in (Node 22, standard library only). The game is game/, static files a
// desktop browser plays offline; the screenshots are screenshots/. This program copies both to
// the output directory and writes dossier.json there with the kit's buildDossier, the summary
// the judge reads. In the grader the output is /output; locally, set MAKEFUN_OUTPUT_DIR:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it locally with `node serve.ts` and open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: four screenshots of at most 256 KiB, a game of at most 993 entries and
// 48 MiB, paths of at most 1000 bytes, and 160 KiB of source text in the dossier.
const gardenCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntry(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  const shots = join(repoRoot, 'screenshots');
  if (existsSync(shots)) cpSync(shots, join(outputDir, 'screenshots'), { recursive: true });
}

function writeDossier(): void {
  try {
    writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, gardenCaps));
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    // buildDossier stops at its first refusal; the grader hides our output, so say it here.
    console.error(`main.ts: no dossier.json written for Thimble Acre: ${err.message}`);
    console.error('main.ts: check game/ (index.html at its root) and screenshots/ (3 or 4 PNG or JPEG, each at most 256 KiB)');
    process.exitCode = 1;
  }
}

copyEntry();
writeDossier();
