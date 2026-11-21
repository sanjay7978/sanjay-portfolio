// Builds the hand-made models with Blender and converts their baked maps.
//
//   node scripts/build-models.mjs              writes public/models/core-plate.*
//   node scripts/build-models.mjs --preview    also renders .cache/models/core-preview.png
//
// Needs Blender (brew install --cask blender), or BLENDER=/path/to/blender.
// The models themselves are written in Python in scripts/blender/.

import { execFileSync } from "node:child_process";
import { copyFile, mkdir, stat } from "node:fs/promises";
import sharp from "sharp";

const BLENDER = process.env.BLENDER ?? "/Applications/Blender.app/Contents/MacOS/Blender";
const CACHE = ".cache/models";
const OUT = "public/models";
const preview = process.argv.includes("--preview");

await mkdir(CACHE, { recursive: true });
execFileSync(
  BLENDER,
  [
    "--background",
    "--factory-startup",
    "--python-exit-code",
    "1",
    "--python",
    "scripts/blender/machined_core.py",
    "--",
    CACHE,
    ...(preview ? ["--preview"] : []),
  ],
  { stdio: "inherit" },
);

await copyFile(`${CACHE}/core-plate.bin`, `${OUT}/core-plate.bin`);
// Ambient occlusion is one channel; the site reads it from red.
await sharp(`${CACHE}/core-plate-ao.png`).greyscale().webp({ quality: 88 }).toFile(`${OUT}/core-plate-ao.webp`);
for (const file of ["core-plate.bin", "core-plate-ao.webp"]) {
  console.log(`${file}: ${Math.round((await stat(`${OUT}/${file}`)).size / 1024)} KB`);
}
