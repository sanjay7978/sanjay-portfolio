"use client";

import { useRef, type ReactNode } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Vector3, type Group, type IUniform, type Object3D } from "three";
import { projects } from "@/data/content";
import { dampFactor, enter as enterMotion, touch } from "@/lib/motion";
import { portalState } from "@/lib/portal";
import { projectRange } from "@/lib/ranges";
import { hudState, pointerState, scrollState, useApp } from "@/lib/store";
import { nodePosition } from "@/lib/world";
import { Monument } from "./Monument";
import { ScreenPanel } from "./ScreenPanel";

const HIT_RADIUS = 1.3;

const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

const centre = new Vector3();
const edge = new Vector3();

type WithUniforms = Object3D & {
  material?: { uniforms?: Record<string, IUniform> };
};

/**
 * Everything the seven nodes have in common: where the node sits, when it
 * exists (it grows in as the camera approaches and is gone once it leaves),
 * the shared shader clock, and hover.
 */
export function NodeShell({
  index,
  spin = 0.12,
  children,
}: {
  index: number;
  spin?: number;
  children: ReactNode;
}) {
  const shell = useRef<Group>(null);
  const inner = useRef<Group>(null);
  const state = useRef({ active: 0, time: 0, tiltX: 0, tiltY: 0 });
  const slug = projects[index].slug;
  const range = projectRange(index, projects.length);

  useFrame((frame, delta) => {
    const group = shell.current;
    if (!group || !inner.current) return;
    const p = scrollState.progress;
    const width = range.end - range.start;
    const arrive = smooth(
      range.start - 0.1 * width,
      range.start + 0.25 * width,
      p,
    );
    const leave =
      1 - smooth(range.end + 0.1 * width, range.end + 0.45 * width, p);
    // Entering a project: its node grows to take over the frame and stays
    // while the page is open; the others step back.
    const t = portalState.t;
    const entered = t > 0 && portalState.nodeIndex === index;
    const others = 1 - smooth(0, 0.45, t);
    const presence = entered
      ? Math.max(arrive * leave, smooth(0, 0.4, t))
      : arrive * leave * others;
    group.visible = presence > 0.001;
    if (!group.visible) return;

    const s = state.current;
    const dt = Math.min(delta, 1 / 30);
    s.time += dt;
    const visiting = p >= range.start && p < range.end ? 1 : 0;
    s.active += (visiting - s.active) * dampFactor(4, dt);
    group.scale.setScalar(
      presence * (entered ? 1 + (enterMotion.nodeScale - 1) * t : 1),
    );
    inner.current.rotation.y += dt * spin;
    // Inside the project the monument turns a few degrees toward the
    // pointer (or the phone's tilt), as if it noticed the visitor.
    const app = useApp.getState();
    const follow = entered && !app.reducedMotion ? t : 0;
    const [lookX, lookY] = pointerState.fine
      ? [pointerState.x, pointerState.y]
      : pointerState.tilt
        ? [pointerState.tiltX, pointerState.tiltY]
        : [0, 0];
    const tk = dampFactor(touch.monumentRate, dt);
    s.tiltY += (lookX * touch.monumentYaw * follow - s.tiltY) * tk;
    s.tiltX += (-lookY * touch.monumentPitch * follow - s.tiltX) * tk;
    group.rotation.set(s.tiltX, s.tiltY, 0);

    const px = frame.gl.getPixelRatio();
    inner.current.traverse((object: WithUniforms) => {
      const setActive = object.userData.setActive as ((active: number) => void) | undefined;
      if (setActive) setActive(s.active);
      const uniforms = object.material?.uniforms;
      if (!uniforms?.uTime) return;
      uniforms.uTime.value = s.time;
      uniforms.uActive.value = s.active;
      uniforms.uPx.value = px;
    });

    // While hovered, tell the HUD card where this node is on screen.
    if (app.hoveredProject === slug) {
      group.getWorldPosition(centre);
      edge
        .copy(centre)
        .addScaledVector(frame.camera.up, -HIT_RADIUS * presence);
      centre.project(frame.camera);
      edge.project(frame.camera);
      hudState.x = (centre.x * 0.5 + 0.5) * frame.size.width;
      hudState.y = (-edge.y * 0.5 + 0.5) * frame.size.height;
    }
  });

  const enter = (event: ThreeEvent<PointerEvent>) => {
    if (event.pointerType !== "mouse") return;
    const app = useApp.getState();
    if (state.current.active > 0.5 && app.loader.done && app.portal === "idle")
      app.setHoveredProject(slug);
  };
  const click = (event: ThreeEvent<MouseEvent>) => {
    // The page reads pointer events too: a click on a real link is the link's.
    const target = event.nativeEvent.target as Element | null;
    if (target?.closest?.("a, button")) return;
    const app = useApp.getState();
    if (state.current.active > 0.5 && app.loader.done && app.portal === "idle")
      app.requestEnter(slug);
  };
  const exit = () => {
    const app = useApp.getState();
    if (app.hoveredProject === slug) app.setHoveredProject(null);
  };

  return (
    <>
      {/* Outside the shell, so it keeps its own size while the node grows. */}
      <group position={nodePosition(index)}>
        <ScreenPanel index={index} />
      </group>
      <group ref={shell} position={nodePosition(index)} visible={false}>
        <group ref={inner}>
          <Monument slug={slug} index={index} />
          {children}
        </group>
        <mesh
          onPointerOver={enter}
          onPointerMove={enter}
          onPointerOut={exit}
          onClick={click}
        >
          <sphereGeometry args={[HIT_RADIUS, 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>
    </>
  );
}
