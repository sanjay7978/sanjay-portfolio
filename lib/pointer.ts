import { pointerState } from "./store";

/** Tracks the pointer for the camera parallax, the particle field and the cursor. */
export function startPointer(): () => void {
  const onMove = (event: PointerEvent) => {
    pointerState.px = event.clientX;
    pointerState.py = event.clientY;
    pointerState.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointerState.y = -((event.clientY / window.innerHeight) * 2 - 1);
    pointerState.fine = event.pointerType === "mouse";
    pointerState.active = true;
  };
  // A lifted finger stops pushing the particles; a mouse leaving the window too.
  const onEnd = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") pointerState.active = false;
  };
  const onLeave = () => {
    pointerState.active = false;
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onMove, { passive: true });
  window.addEventListener("pointerup", onEnd, { passive: true });
  window.addEventListener("pointercancel", onEnd, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  return () => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerdown", onMove);
    window.removeEventListener("pointerup", onEnd);
    window.removeEventListener("pointercancel", onEnd);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    pointerState.active = false;
  };
}
