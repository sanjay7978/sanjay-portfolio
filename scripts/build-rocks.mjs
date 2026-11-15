// Converts Poly Haven's scanned moon rocks (CC0) into the compact files the
// site loads: one quantised geometry .bin and three WebP textures per rock.
// Usage: node scripts/build-rocks.mjs   (downloads sources into .cache/rocks)
import { mkdir, readFile, writeFile, access } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

/** id on polyhaven.com -> name in /public/models and texture size. */
const ROCKS = [
  { id: "moon_rock_05", name: "core", size: 1024 },
  { id: "moon_rock_02", name: "rock-a", size: 512 },
  { id: "moon_rock_07", name: "rock-b", size: 512 },
  { id: "moon_rock_03", name: "rock-c", size: 512 },
];
const CACHE = ".cache/rocks";
const OUT = "public/models";

const exists = (path) => access(path).then(() => true, () => false);

async function fetchSource(id) {
  const dir = join(CACHE, id);
  if (await exists(join(dir, `${id}.gltf`))) return dir;
  await mkdir(join(dir, "textures"), { recursive: true });
  const files = await (await fetch(`https://api.polyhaven.com/files/${id}`)).json();
  const gltf = files.gltf["1k"].gltf;
  const wanted = [[`${id}.gltf`, gltf.url], ...Object.entries(gltf.include).map(([name, f]) => [name, f.url])];
  for (const [name, url] of wanted) {
    await writeFile(join(dir, name), Buffer.from(await (await fetch(url)).arrayBuffer()));
  }
  return dir;
}

function accessor(gltf, bin, index) {
  const a = gltf.accessors[index];
  const view = gltf.bufferViews[a.bufferView];
  const offset = (view.byteOffset ?? 0) + (a.byteOffset ?? 0);
  const width = { SCALAR: 1, VEC2: 2, VEC3: 3 }[a.type];
  const Type = { 5126: Float32Array, 5123: Uint16Array, 5125: Uint32Array }[a.componentType];
  return new Type(bin.buffer.slice(bin.byteOffset + offset, bin.byteOffset + offset + a.count * width * Type.BYTES_PER_ELEMENT));
}

async function build({ id, name, size }) {
  const dir = await fetchSource(id);
  const gltf = JSON.parse(await readFile(join(dir, `${id}.gltf`), "utf8"));
  const bin = await readFile(join(dir, gltf.buffers[0].uri));
  const prim = gltf.meshes[0].primitives[0];
  // The scans were made on the ground, so each rock is open underneath
  // (-y). The site keeps that side turned away from the camera.
  const position = accessor(gltf, bin, prim.attributes.POSITION);
  const normal = accessor(gltf, bin, prim.attributes.NORMAL);
  const uv = accessor(gltf, bin, prim.attributes.TEXCOORD_0);
  const index = accessor(gltf, bin, prim.indices);
  const count = position.length / 3;
  if (count > 65535) throw new Error(`${id}: too many vertices for 16-bit indices`);

  // Centre on the bounding box and scale so the furthest vertex is at radius 1.
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < position.length; i++) {
    min[i % 3] = Math.min(min[i % 3], position[i]);
    max[i % 3] = Math.max(max[i % 3], position[i]);
  }
  const centre = min.map((v, k) => (v + max[k]) / 2);
  let radius = 0;
  for (let i = 0; i < count; i++) {
    radius = Math.max(radius, Math.hypot(...[0, 1, 2].map((k) => position[i * 3 + k] - centre[k])));
  }

  // Layout: uint32 vertexCount, uint32 indexCount, then
  // int16 xyz (normalised) | int8 normal xyz + pad | uint16 uv | uint16 indices.
  const header = new Uint32Array([count, index.length]);
  const pos = new Int16Array(count * 3);
  const nor = new Int8Array(count * 4);
  const tex = new Uint16Array(count * 2);
  for (let i = 0; i < count; i++) {
    for (let k = 0; k < 3; k++) {
      pos[i * 3 + k] = Math.round(((position[i * 3 + k] - centre[k]) / radius) * 32767);
      nor[i * 4 + k] = Math.round(normal[i * 3 + k] * 127);
    }
    tex[i * 2] = Math.round(Math.min(1, Math.max(0, uv[i * 2])) * 65535);
    tex[i * 2 + 1] = Math.round(Math.min(1, Math.max(0, uv[i * 2 + 1])) * 65535);
  }
  let posBytes = Buffer.from(pos.buffer);
  if (posBytes.length % 4) posBytes = Buffer.concat([posBytes, Buffer.alloc(4 - (posBytes.length % 4))]);
  const out = Buffer.concat([
    Buffer.from(header.buffer),
    posBytes,
    Buffer.from(nor.buffer),
    Buffer.from(tex.buffer),
    Buffer.from(Uint16Array.from(index).buffer),
  ]);
  await writeFile(join(OUT, `${name}.bin`), out);

  const maps = { diff: 78, nor_gl: 86, arm: 78 };
  let bytes = out.length;
  for (const [map, quality] of Object.entries(maps)) {
    const file = join(OUT, `${name}-${map.replace("_gl", "")}.webp`);
    await sharp(join(dir, "textures", `${id}_${map}_1k.jpg`)).resize(size, size).webp({ quality }).toFile(file);
    bytes += (await readFile(file)).length;
  }
  console.log(`${name}: ${count} vertices, ${index.length / 3} triangles, ${(bytes / 1024).toFixed(0)} KB`);
}

await mkdir(OUT, { recursive: true });
for (const rock of ROCKS) await build(rock);
