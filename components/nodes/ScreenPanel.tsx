"use client";

import { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { DataTexture, type Group, type MeshBasicMaterial, SRGBColorSpace, type Texture, TextureLoader } from "three";
import { projects } from "@/data/content";
import { useDisposable } from "@/lib/dispose";
import { portalState } from "@/lib/portal";
import { requestPrewarm } from "@/lib/prewarm";
import { decoded } from "@/components/rocks/loadRock";
import { useApp } from "@/lib/store";
import { makeSteel } from "@/materials/solid";
import { nodePosition } from "@/lib/world";

// World units. The panel floats between the camera and the node, on the node's side of the frame.
const WIDTH = 0.46;
const REST_Y = -0.16;
const HEIGHT = WIDTH / 1.6;

const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/**
 * The project's real screenshot on a framed panel inside the node. It is
 * only there once the camera has flown in, and only for projects that have
 * a screenshot; the image is fetched the first time it is needed.
 */
export function ScreenPanel({ index }: { index: number }) {
  const media = projects[index].media ?? "";
  const has = media.startsWith("/");
  const group = useRef<Group>(null);
  const screen = useRef<MeshBasicMaterial>(null);
  const [wanted, setWanted] = useState(false);
  const [texture, setTexture] = useState<Texture | null>(null);
  const steel = useDisposable(() => makeSteel(0.35));
  // Stands in until the screenshot arrives. Same shader as the real image,
  // so the panel is compiled with everything else, not when it first shows.
  const blank = useDisposable(() => {
    const texture = new DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
    texture.colorSpace = SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  });
  const portal = useApp((s) => s.portal);
  const hovered = useApp((s) => s.hoveredProject === projects[index].slug);
  const side = Math.sign(nodePosition(index)[0]) || 1;

  // Fetch the image as soon as the visitor shows interest: hovering the node, or entering it.
  useEffect(() => {
    if (has && (hovered || (portal !== "idle" && portalState.nodeIndex === index))) {
      const id = window.setTimeout(() => setWanted(true), 0);
      return () => window.clearTimeout(id);
    }
  }, [has, hovered, portal, index]);

  useEffect(() => {
    if (!wanted) return;
    let alive = true;
    let loaded: Texture | null = null;
    new TextureLoader()
      .loadAsync(media)
      .then(async (result) => {
        await decoded(result);
        loaded = result;
        result.colorSpace = SRGBColorSpace;
        result.anisotropy = 8;
        if (!alive) {
          result.dispose();
          return;
        }
        setTexture(result);
        // Upload it now, while the camera is still flying in.
        requestPrewarm();
      })
      .catch(() => undefined);
    return () => {
      alive = false;
      loaded?.dispose();
    };
  }, [wanted, media]);

  useFrame((frame) => {
    const panel = group.current;
    if (!panel) return;
    const inside = portalState.nodeIndex === index ? smooth(0.6, 1, portalState.t) : 0;
    // A tall screen has no room beside the node: the page shows the image instead.
    // Not shown until the real image is in: the stand-in is only for compiling.
    const ready = screen.current?.map !== blank;
    panel.visible = ready && inside > 0.01 && frame.size.width >= frame.size.height;
    if (!panel.visible) return;
    panel.scale.setScalar(0.85 + 0.15 * inside);
    if (screen.current) screen.current.opacity = inside;
    const t = frame.clock.elapsedTime;
    panel.position.y = REST_Y + 0.005 * Math.sin(t * 0.6);
  });

  if (!has) return null;
  return (
    <group ref={group} position={[-side * 0.36, REST_Y, 1.38]} rotation={[0.02, side * 0.1, 0]} visible={false}>
      <mesh material={steel} position={[0, 0, -0.006]}>
        <boxGeometry args={[WIDTH + 0.014, HEIGHT + 0.014, 0.008]} />
      </mesh>
      <mesh>
        <planeGeometry args={[WIDTH, HEIGHT]} />
        {/* Unlit, so the screenshot reads as a screen; kept under the bloom threshold. */}
        <meshBasicMaterial ref={screen} map={texture ?? blank} color="#e2e2e2" transparent opacity={0} fog={false} />
      </mesh>
    </group>
  );
}
