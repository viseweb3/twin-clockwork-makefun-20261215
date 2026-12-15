// Hand-in program for The Clockmaker's Double (Node 22, stdlib only).
// Copies game/ and screenshots/ into the output directory (/output in the
// grader, MAKEFUN_OUTPUT_DIR elsewhere) and writes dossier.json there with
// the kit's buildDossier from vendor/makefun-game.ts.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";

const repoDir = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outDir, { recursive: true });
for (const name of ["game", "screenshots"]) {
  const from = join(repoDir, name);
  if (existsSync(from)) cpSync(from, join(outDir, name), { recursive: true });
}
mkdirSync(join(outDir, "screenshots"), { recursive: true });

try {
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, "dossier.json"), dossier);
  console.log(`dossier.json written (${dossier.length} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: the entry was refused — ${err.message}`);
  } else {
    console.error(err);
  }
  process.exitCode = 1;
}
