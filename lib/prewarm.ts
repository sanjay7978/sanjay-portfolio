/**
 * Asks the canvas to compile shaders and upload textures again, because
 * something new has just been added to the scene (a model that finished
 * loading, a screenshot). Requests close together are merged into one run.
 * The returned promise settles when that run has finished, so a component
 * can wait before showing something that would otherwise compile on sight.
 */
type Runner = () => Promise<unknown>;

let runner: Runner | null = null;
let pending: Promise<void> | null = null;

/** Called by CompileGate with the function that does the work. */
export function setPrewarmRunner(next: Runner | null) {
  runner = next;
}

export function requestPrewarm(): Promise<void> {
  if (!pending) {
    pending = new Promise((resolve) => {
      window.setTimeout(async () => {
        pending = null;
        try {
          await runner?.();
        } finally {
          resolve();
        }
      }, 120);
    });
  }
  return pending;
}
