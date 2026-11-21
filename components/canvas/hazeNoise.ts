import { Data3DTexture, LinearFilter, RedFormat, RepeatWrapping, UnsignedByteType } from "three";

const SIZE = 32;
const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/**
 * Tileable value noise for the haze's density: two octaves with smooth
 * interpolation, 32³ single-byte texels (32 KB). Built at start-up instead
 * of downloaded; the same field on every visit.
 */
export function makeHazeNoise(): Data3DTexture {
  let seed = 11;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const octaves = [4, 8].map((period, i) => ({
    period,
    weight: i === 0 ? 0.62 : 0.38,
    grid: Float32Array.from({ length: period ** 3 }, rand),
  }));
  const data = new Uint8Array(SIZE ** 3);
  for (let z = 0; z < SIZE; z++) {
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        let value = 0;
        for (const { period: p, weight, grid } of octaves) {
          const [fx, fy, fz] = [x, y, z].map((c) => (c * p) / SIZE);
          const [x0, y0, z0] = [Math.floor(fx), Math.floor(fy), Math.floor(fz)];
          const [tx, ty, tz] = [fade(fx - x0), fade(fy - y0), fade(fz - z0)];
          const at = (i: number, j: number, k: number) =>
            grid[(((z0 + k) % p) * p + ((y0 + j) % p)) * p + ((x0 + i) % p)];
          const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
          const plane = (k: number) => lerp(lerp(at(0, 0, k), at(1, 0, k), tx), lerp(at(0, 1, k), at(1, 1, k), tx), ty);
          value += weight * lerp(plane(0), plane(1), tz);
        }
        data[(z * SIZE + y) * SIZE + x] = Math.round(value * 255);
      }
    }
  }
  const texture = new Data3DTexture(data, SIZE, SIZE, SIZE);
  texture.format = RedFormat;
  texture.type = UnsignedByteType;
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.wrapR = RepeatWrapping;
  texture.unpackAlignment = 1;
  texture.needsUpdate = true;
  return texture;
}
