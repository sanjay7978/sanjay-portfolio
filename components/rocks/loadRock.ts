import {
  BufferAttribute,
  BufferGeometry,
  SRGBColorSpace,
  Sphere,
  TextureLoader,
  Vector3,
  type Texture,
} from "three";

export type RockName = "rock-a" | "rock-b" | "rock-c";

/** A scanned rock: geometry scaled to radius 1, plus its three texture maps. */
export interface Rock {
  geometry: BufferGeometry;
  /** About 15% of the triangles, same placement: for rocks deep in the fog and for pebbles. Null if it failed to load. */
  low: BufferGeometry | null;
  map: Texture;
  normalMap: Texture;
  /** Ambient occlusion (r), roughness (g), metalness (b). */
  armMap: Texture;
  dispose: () => void;
}

/**
 * Reads the layout written by scripts/build-rocks.mjs (and by
 * scripts/blender/machined_core.py). With `withSeam`, the fourth byte of each
 * normal becomes a `seam` attribute.
 */
export function parseGeometry(buffer: ArrayBuffer, withSeam = false): BufferGeometry {
  const [vertices, indices] = new Uint32Array(buffer, 0, 2);
  let offset = 8;
  const position = new Int16Array(buffer, offset, vertices * 3);
  offset += Math.ceil((vertices * 6) / 4) * 4;
  const packed = new Int8Array(buffer, offset, vertices * 4);
  offset += vertices * 4;
  const uv = new Uint16Array(buffer, offset, vertices * 2);
  offset += vertices * 4;
  const index = new Uint16Array(buffer, offset, indices);

  const normal = new Int8Array(vertices * 3);
  for (let i = 0; i < vertices; i++) normal.set(packed.subarray(i * 4, i * 4 + 3), i * 3);

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3, true));
  geometry.setAttribute("normal", new BufferAttribute(normal, 3, true));
  geometry.setAttribute("uv", new BufferAttribute(uv, 2, true));
  geometry.setIndex(new BufferAttribute(index, 1));
  if (withSeam) {
    const seam = new Int8Array(vertices);
    for (let i = 0; i < vertices; i++) seam[i] = packed[i * 4 + 3];
    geometry.setAttribute("seam", new BufferAttribute(seam, 1, true));
  }
  geometry.boundingSphere = new Sphere(new Vector3(), 1);
  return geometry;
}

/** Waits for the browser to decode a loaded image off the main thread. */
export function decoded(texture: Texture): Promise<void> {
  const image = texture.image as HTMLImageElement | undefined;
  return image?.decode ? image.decode().catch(() => undefined) : Promise.resolve();
}

export async function loadRock(name: RockName): Promise<Rock> {
  const loader = new TextureLoader();
  const texture = async (map: string, srgb = false) => {
    const t = await loader.loadAsync(`/models/${name}-${map}.webp`);
    // Decoded by the browser in the background now, rather than on the main
    // thread in the middle of the frame that first uploads it.
    await decoded(t);
    // The scans use glTF's convention: the image's first row is v = 0.
    t.flipY = false;
    t.anisotropy = 4;
    if (srgb) t.colorSpace = SRGBColorSpace;
    return t;
  };
  const bin = (file: string) =>
    fetch(`/models/${file}.bin`).then((response) => {
      if (!response.ok) throw new Error(`rock ${file}: ${response.status}`);
      return response.arrayBuffer();
    });
  const [buffer, lowBuffer, map, normalMap, armMap] = await Promise.all([
    bin(name),
    bin(`${name}-lo`).catch(() => null),
    texture("diff", true),
    texture("nor"),
    texture("arm"),
  ]);
  const geometry = parseGeometry(buffer);
  const low = lowBuffer ? parseGeometry(lowBuffer) : null;
  return {
    geometry,
    low,
    map,
    normalMap,
    armMap,
    dispose: () => {
      geometry.dispose();
      low?.dispose();
      map.dispose();
      normalMap.dispose();
      armMap.dispose();
    },
  };
}
