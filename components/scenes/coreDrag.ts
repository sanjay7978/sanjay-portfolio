"use client";

import { useEffect, useRef } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import { type Camera, Quaternion, Vector3 } from "three";
import { touch } from "@/lib/motion";
import { useApp } from "@/lib/store";

const UP = new Vector3(0, 1, 0);
const right = new Vector3();
const yawTurn = new Quaternion();
const pitchTurn = new Quaternion();
const limit = (angle: number) => Math.max(-touch.coreMax, Math.min(touch.coreMax, angle));

/**
 * Dragging the hero core with the mouse. It turns with the pointer as if
 * held by its surface; let go, it swings back a little past rest on a spring
 * and settles. Touch keeps scrolling the page, and reduced motion turns it
 * off. `usable` says whether the core can be taken hold of right now.
 */
export function useCoreDrag(usable: () => boolean) {
  const grab = useRef({
    dragging: false,
    x: 0,
    y: 0,
    time: 0,
    yaw: 0,
    pitch: 0,
    vYaw: 0,
    vPitch: 0,
    release: null as (() => void) | null,
  });

  useEffect(() => () => grab.current.release?.(), []);

  const onPointerOver = (event: ThreeEvent<PointerEvent>) => {
    const app = useApp.getState();
    if (event.pointerType === "mouse" && usable() && app.cursorHint === null) app.setCursorHint("drag");
  };
  const onPointerOut = () => {
    const app = useApp.getState();
    if (app.cursorHint === "drag") app.setCursorHint(null);
  };
  const onPointerDown = (event: ThreeEvent<PointerEvent>) => {
    const native = event.nativeEvent;
    if (native.pointerType !== "mouse" || native.button !== 0 || !usable()) return;
    // The page lies over the canvas: a press on a real control is the control's.
    if ((native.target as Element | null)?.closest?.("a, button, input, textarea, select")) return;
    // R3F listens passively, so the press cannot be cancelled; `data-grabbing`
    // turns text selection off instead, before the browser would start one.
    const g = grab.current;
    g.release?.();
    Object.assign(g, { dragging: true, x: native.clientX, y: native.clientY, time: performance.now() });
    const root = document.documentElement;
    root.toggleAttribute("data-grabbing", true);
    useApp.getState().setCursorHint("dragging");

    const move = (e: PointerEvent) => {
      const now = performance.now();
      const dt = Math.max(1, now - g.time) / 1000;
      const yaw = (e.clientX - g.x) * touch.coreDrag;
      const pitch = (e.clientY - g.y) * touch.coreDrag;
      g.yaw = limit(g.yaw + yaw);
      g.pitch = limit(g.pitch + pitch);
      // Kept for the throw: let go while moving and the core swings on.
      g.vYaw += (yaw / dt - g.vYaw) * 0.5;
      g.vPitch += (pitch / dt - g.vPitch) * 0.5;
      Object.assign(g, { x: e.clientX, y: e.clientY, time: now });
    };
    const up = () => g.release?.();
    g.release = () => {
      g.dragging = false;
      g.release = null;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      root.removeAttribute("data-grabbing");
      const app = useApp.getState();
      if (app.cursorHint === "dragging") app.setCursorHint(null);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  /** Advances the spring and writes the drag's turn into `out`. Call every frame. */
  const step = (camera: Camera, dt: number, reduced: boolean, out: Quaternion) => {
    const g = grab.current;
    if (reduced) {
      g.release?.();
      Object.assign(g, { yaw: 0, pitch: 0, vYaw: 0, vPitch: 0 });
    } else if (!g.dragging) {
      const { stiffness, damping } = touch.coreSpring;
      g.vYaw += (-stiffness * g.yaw - damping * g.vYaw) * dt;
      g.vPitch += (-stiffness * g.pitch - damping * g.vPitch) * dt;
      g.yaw += g.vYaw * dt;
      g.pitch += g.vPitch * dt;
    }
    right.set(1, 0, 0).applyQuaternion(camera.quaternion);
    return out.copy(yawTurn.setFromAxisAngle(UP, g.yaw)).multiply(pitchTurn.setFromAxisAngle(right, g.pitch));
  };

  return { handlers: { onPointerOver, onPointerOut, onPointerDown }, step };
}
