import { useEffect, useState } from "react";
import { requestPrewarm } from "@/lib/prewarm";
import { loadRock, type Rock, type RockName } from "./loadRock";

/** Rocks are shared: two scenes asking for the same one get the same copy. */
const shared = new Map<RockName, { users: number; rock: Promise<Rock> }>();

function acquire(name: RockName): Promise<Rock> {
  let entry = shared.get(name);
  if (!entry) {
    entry = { users: 0, rock: loadRock(name) };
    shared.set(name, entry);
  }
  entry.users += 1;
  return entry.rock;
}

function release(name: RockName) {
  const entry = shared.get(name);
  if (!entry) return;
  entry.users -= 1;
  if (entry.users > 0) return;
  shared.delete(name);
  entry.rock.then((rock) => rock.dispose()).catch(() => undefined);
}

/** Loads a rock once and frees it when its last user unmounts. Null until it has arrived. */
export function useRock(name: RockName): Rock | null {
  const [rock, setRock] = useState<Rock | null>(null);
  useEffect(() => {
    let alive = true;
    acquire(name)
      .then((result) => {
        if (!alive) return;
        setRock(result);
        // Compile its materials and upload its textures now, not when it first comes into view.
        requestPrewarm();
      })
      // A missing model leaves the scene without it; nothing else depends on it.
      .catch(() => undefined);
    return () => {
      alive = false;
      release(name);
    };
  }, [name]);
  return rock;
}
