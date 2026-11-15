import { useEffect, useState } from "react";
import { loadRock, type Rock, type RockName } from "./loadRock";

/** Loads a rock once and frees it on unmount. Null until it has arrived. */
export function useRock(name: RockName): Rock | null {
  const [rock, setRock] = useState<Rock | null>(null);
  useEffect(() => {
    let alive = true;
    let loaded: Rock | null = null;
    loadRock(name)
      .then((result) => {
        loaded = result;
        if (alive) setRock(result);
        else result.dispose();
      })
      // A missing model leaves the scene without it; nothing else depends on it.
      .catch(() => undefined);
    return () => {
      alive = false;
      loaded?.dispose();
    };
  }, [name]);
  return rock;
}
