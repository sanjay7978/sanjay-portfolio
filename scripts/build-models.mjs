// Builds the hand-made models with Blender and converts their baked maps.
//
//   npm run models                         the machined core and the seven monuments
//   npm run models -- --only=core          one of them (core | monuments)
//   npm run models -- --preview            also renders previews into .cache/models/
//
// Needs Blender (brew install --cask blender), or BLENDER=/path/to/blender.
// The models themselves are written in Python in scripts/blender/.

import { execFileSync } from "node:child_process";
import { copyFile, mkdir, readdir, stat } from "node:fs/promises";
import sharp from "sharp";

const BLENDER = process.env.BLENDER ?? "/Applications/Blender.app/Contents/MacOS/Blender";
const CACHE = ".cache/models";
const OUT = "public/models";
const preview = process.argv.includes("--preview");
const only = process.argv.find((arg) => arg.startsWith("--only="))?.slice(7);

const SCRIPTS = { core: "machined_core.py", monuments: "monuments.py" };

await mkdir(CACHE, { recursive: true });
for (const [name, script] of Object.entries(SCRIPTS)) {
  if (only && only !== name) continue;
  execFileSync(
    BLENDER,
    [
      "--background",
      "--factory-startup",
      "--python-exit-code",
      "1",
      "--python",
      `scripts/blender/${script}`,
      "--",
      CACHE,
      ...(preview ? ["--preview"] : []),
    ],
    { stdio: "inherit" },
  );
}

// Every mesh is copied; every baked occlusion map becomes a one-channel WebP
// (the site reads ambient occlusion from red).
for (const file of await readdir(CACHE)) {
  if (file.endsWith(".bin")) {
    await copyFile(`${CACHE}/${file}`, `${OUT}/${file}`);
  } else if (file.endsWith("-ao.png")) {
    const target = `${OUT}/${file.replace(/\.png$/, ".webp")}`;
    await sharp(`${CACHE}/${file}`).greyscale().webp({ quality: 88 }).toFile(target);
  } else {
    continue;
  }
  const out = file.endsWith(".png") ? file.replace(/\.png$/, ".webp") : file;
  console.log(`${out}: ${Math.round((await stat(`${OUT}/${out}`)).size / 1024)} KB`);
}
