// Joins screenshots into one contact sheet: node scripts/contact-sheet.mjs <dir> <name> <name> ...
import sharp from "sharp";
const dir = process.argv[2];
const names = process.argv.slice(3);
const W = 480, Hh = 413;
const tiles = await Promise.all(names.map((n) => sharp(`${dir}/${n}.jpg`).resize(W, Hh).toBuffer()));
const cols = 3, rows = Math.ceil(names.length / cols);
await sharp({ create: { width: W * cols, height: Hh * rows, channels: 3, background: "#222" } })
  .composite(tiles.map((input, i) => ({ input, left: (i % cols) * W, top: Math.floor(i / cols) * Hh })))
  .jpeg({ quality: 85 }).toFile(`${dir}/sheet.jpg`);
