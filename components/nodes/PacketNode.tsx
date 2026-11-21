"use client";

import { useMemo } from "react";
import { BufferAttribute, BufferGeometry, Vector3 } from "three";
import { useDisposable } from "@/lib/dispose";
import { additive, nodeUniforms, seedAttributes } from "@/materials/nodeMaterial";
import fragmentShader from "@/shaders/nodes/glow.frag.glsl";
import vertexShader from "@/shaders/nodes/packet.vert.glsl";

// The ports of the two transceivers on the monument (scripts/blender/monuments.py).
const A: [number, number, number] = [-1.12, 0, 0];
const B: [number, number, number] = [1.12, 0, 0];
const PACKETS = 70;

/** udp_ai_transfer: packets between twin hosts, some lost and resent. */
export function PacketNode() {
  const geometry = useDisposable(() => {
    const { positions, seeds } = seedAttributes(PACKETS);
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(positions, 3));
    g.setAttribute("aSeed", new BufferAttribute(seeds, 1));
    return g;
  });
  const uniforms = useMemo(
    () =>
      nodeUniforms({
        uA: { value: new Vector3(...A) },
        uB: { value: new Vector3(...B) },
        uSize: { value: 26 },
        uPoint: { value: 1 },
      }),
    [],
  );
  // The two hosts are the transceivers on the project's monument (Monument.tsx).
  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={uniforms} {...additive} />
    </points>
  );
}
