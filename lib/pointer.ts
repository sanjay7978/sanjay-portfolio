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

type OrientationPermission = { requestPermission?: () => Promise<"granted" | "denied"> };

const clamp = (v: number) => Math.min(1, Math.max(-1, v));

/**
 * Phone tilt for parallax. iOS only hands out orientation data after the
 * visitor agrees to a system prompt, and only lets us ask from inside a
 * tap, so the request is made on the first touch. Android needs no prompt.
 */
export function startTilt(): () => void {
  if (typeof DeviceOrientationEvent === "undefined") return () => undefined;
  let listening = false;

  const onTilt = (event: DeviceOrientationEvent) => {
    if (event.gamma === null || event.beta === null) return;
    pointerState.tilt = true;
    pointerState.tiltX = clamp(event.gamma / 30);
    // A phone held naturally leans back about 45 degrees.
    pointerState.tiltY = clamp((45 - event.beta) / 30);
  };
  const listen = () => {
    if (listening) return;
    listening = true;
    window.addEventListener("deviceorientation", onTilt);
  };
  const onFirstTouch = (event: PointerEvent) => {
    if (event.pointerType !== "touch") return;
    window.removeEventListener("pointerup", onFirstTouch);
    const ask = (DeviceOrientationEvent as unknown as OrientationPermission).requestPermission;
    if (!ask) return listen();
    ask()
      .then((answer) => {
        if (answer === "granted") listen();
      })
      .catch(() => undefined);
  };
  window.addEventListener("pointerup", onFirstTouch);
  return () => {
    window.removeEventListener("pointerup", onFirstTouch);
    window.removeEventListener("deviceorientation", onTilt);
    pointerState.tilt = false;
  };
}
