import { useEffect, useState } from "react";
import { type BufferGeometry, type Texture, TextureLoader } from "three";
import { decoded, parseGeometry } from "@/components/rocks/loadRock";
import { requestPrewarm } from "@/lib/prewarm";

/** One plate of the machined core (scripts/blender/machined_core.py), drawn six times. */
export interface CorePlate {
  geometry: BufferGeometry;
  /** Ambient occlusion baked in Blender with the other five plates in place. */
  ao: Texture;
  dispose: () => void;
}

async function loadCorePlate(): Promise<CorePlate> {
  const [buffer, ao] = await Promise.all([
    fetch("/models/core-plate.bin").then((response) => {
      if (!response.ok) throw new Error(`core plate: ${response.status}`);
      return response.arrayBuffer();
    }),
    new TextureLoader().loadAsync("/models/core-plate-ao.webp"),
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

/** Loads the plate once and frees it on unmount. Null until it has arrived. */
export function useCorePlate(): CorePlate | null {
  const [plate, setPlate] = useState<CorePlate | null>(null);
  useEffect(() => {
    let alive = true;
    let loaded: CorePlate | null = null;
    loadCorePlate()
      .then((result) => {
        loaded = result;
        if (!alive) {
          result.dispose();
          return;
        }
        setPlate(result);
        requestPrewarm();
      })
      // Without the model the hero is the particle orb alone; nothing else depends on it.
      .catch(() => undefined);
    return () => {
      alive = false;
      loaded?.dispose();
    };
  }, []);
  return plate;
}
