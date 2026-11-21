import { useEffect, useState } from "react";
import { type BufferGeometry, type Texture, TextureLoader } from "three";
import { decoded, parseGeometry } from "@/components/rocks/loadRock";
import { requestPrewarm } from "@/lib/prewarm";

/**
 * A model built in Blender by scripts/blender/*.py: a mesh in the site's
 * compact format (with the seam mask) and its baked ambient occlusion.
 */
export interface Model {
  geometry: BufferGeometry;
  ao: Texture;
  dispose: () => void;
}

async function loadModel(name: string): Promise<Model> {
  const [buffer, ao] = await Promise.all([
    fetch(`/models/${name}.bin`).then((response) => {
      if (!response.ok) throw new Error(`${name}: ${response.status}`);
      return response.arrayBuffer();
    }),
    new TextureLoader().loadAsync(`/models/${name}-ao.webp`),
  ]);
  await decoded(ao);
  // The export flips v, as glTF does.
  ao.flipY = false;
  const geometry = parseGeometry(buffer, true);
  return {
    geometry,
    ao,
    dispose: () => {
      geometry.dispose();
      ao.dispose();
    },
  };
}

/** Loads a model once `enabled`, and frees it on unmount. Null until it has arrived. */
export function useModel(name: string, enabled = true): Model | null {
  const [model, setModel] = useState<Model | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    let loaded: Model | null = null;
    loadModel(name)
      .then((result) => {
        loaded = result;
        if (!alive) {
          result.dispose();
          return;
        }
        setModel(result);
        requestPrewarm();
      })
      // Without the model the scene simply goes without it; nothing depends on it.
      .catch(() => undefined);
    return () => {
      alive = false;
      loaded?.dispose();
    };
  }, [name, enabled]);
  return model;
}
