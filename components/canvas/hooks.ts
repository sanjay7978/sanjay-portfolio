import { useFrame } from "@react-three/fiber";
import type { RefObject } from "react";
import type { Object3D } from "three";
import type { Range } from "@/lib/ranges";
import { scrollState, useApp } from "@/lib/store";

/**
 * Shows a scene's group only while scroll is in (or near) its range and the
 * loader has finished. Returns nothing; scenes read `ref.current.visible`
 * to skip their own per-frame work.
 */
export function useRangeVisible(ref: RefObject<Object3D | null>, range: Range, margin = 0.05) {
  useFrame(() => {
    const group = ref.current;
    if (!group) return;
    const p = scrollState.progress;
    const inRange = p >= range.start - margin && p <= range.end + margin;
    group.visible = inRange && useApp.getState().loader.done;
  });
}
