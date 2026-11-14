import { useCallback, useSyncExternalStore, type RefObject } from "react";

const stageOf = (ref: RefObject<Element | null>) => ref.current?.closest("[data-stage]") ?? null;

/**
 * True while the stage that contains `ref` is the one on screen (universe
 * mode). In plain mode no stage is ever "active", so this stays false and
 * callers show their finished state.
 */
export function useStageActive(ref: RefObject<Element | null>): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const stage = stageOf(ref);
      if (!stage) return () => undefined;
      const observer = new MutationObserver(onChange);
      observer.observe(stage, { attributes: true, attributeFilter: ["data-active"] });
      return () => observer.disconnect();
    },
    [ref],
  );
  return useSyncExternalStore(
    subscribe,
    () => stageOf(ref)?.hasAttribute("data-active") ?? false,
    () => false,
  );
}
