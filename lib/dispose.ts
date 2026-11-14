import { useEffect, useState } from "react";

/**
 * Creates a three.js resource once and disposes of it on unmount.
 * Use for every geometry, texture or material built by hand.
 */
export function useDisposable<T extends { dispose: () => void }>(factory: () => T): T {
  const [resource] = useState(factory);
  useEffect(() => () => resource.dispose(), [resource]);
  return resource;
}
