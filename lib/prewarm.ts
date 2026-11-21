/**
 * Asks the canvas to compile shaders and upload textures again, because
 * something new has just been added to the scene (a model that finished
 * loading, a screenshot). Requests close together are merged.
 */
const listeners = new Set<() => void>();

export function requestPrewarm() {
  for (const listener of listeners) listener();
}

export function onPrewarmRequest(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
