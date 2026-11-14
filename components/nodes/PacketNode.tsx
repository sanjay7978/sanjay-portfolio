"use client";

import { useMemo } from "react";
import { BufferAttribute, BufferGeometry, Vector3 } from "three";
import { useDisposable } from "@/lib/dispose";
import { palette } from "@/lib/tokens";
import { additive, nodeUniforms, seedAttributes } from "@/materials/nodeMaterial";
import fragmentShader from "@/shaders/nodes/glow.frag.glsl";
import vertexShader from "@/shaders/nodes/packet.vert.glsl";

const A: [number, number, number] = [-1.25, 0, 0];
const B: [number, number, number] = [1.25, 0, 0];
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
  return (
    <>
      {[A, B].map((host, i) => (
        <mesh key={i} position={host}>
          <icosahedronGeometry args={[0.28, 1]} />
          <meshBasicMaterial color={palette.text} wireframe transparent opacity={0.4} fog={false} />
        </mesh>
      ))}
      <points geometry={geometry} frustumCulled={false}>
        <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={uniforms} {...additive} />
      </points>
    </>
  );
}
