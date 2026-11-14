"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import {
  BufferAttribute,
  BufferGeometry,
  DynamicDrawUsage,
  Plane,
  Raycaster,
  Vector2,
  Vector3,
  type Group,
  type LineSegments,
  type Points,
  type ShaderMaterial,
} from "three";
import { useRangeVisible } from "@/components/canvas/hooks";
import { useDisposable } from "@/lib/dispose";
import { ForceGraph } from "@/lib/forceGraph";
import { dampFactor } from "@/lib/motion";
import { localProgress, rangeOf } from "@/lib/ranges";
import { graphLinks, graphNodes, graphState, neighbours, skillIndex } from "@/lib/skills";
import { scrollState, useApp } from "@/lib/store";
import { additive, nodeUniforms } from "@/materials/nodeMaterial";
import vertexShader from "@/shaders/graph.vert.glsl";
import fragmentShader from "@/shaders/nodes/glow.frag.glsl";
import { SKILLS_CENTER } from "@/lib/world";

const N = graphNodes.length;
const L = graphLinks.length;
const REST = { hub: 0.5, skill: 0.72, dim: 0.1 };

const raycaster = new Raycaster();
const plane = new Plane();
const ndc = new Vector2();
const world = new Vector3();
const normal = new Vector3();

const dynamic = (array: Float32Array, size: number) => new BufferAttribute(array, size).setUsage(DynamicDrawUsage);

/**
 * Scene 4. A force-directed graph of skills. Nodes can be dragged; a node
 * and everything linked to it light up together. Positions are projected to
 * the screen each frame so real HTML labels can follow them.
 */
export function SkillsScene() {
  const group = useRef<Group>(null);
  const spin = useRef<Group>(null);
  const points = useRef<Points>(null);
  const lines = useRef<LineSegments>(null);
  const [graph] = useState(() => new ForceGraph(graphNodes, graphLinks));
  const lit = useRef(new Float32Array(N).fill(REST.skill));
  const range = rangeOf("skills");
  useRangeVisible(group, range, 0.012);

  const nodeGeometry = useDisposable(() => {
    const g = new BufferGeometry();
    g.setAttribute("position", dynamic(new Float32Array(N * 3), 3));
    g.setAttribute("aSize", new BufferAttribute(Float32Array.from(graphNodes, (n) => (n.hub ? 0.55 : 1)), 1));
    g.setAttribute("aLit", dynamic(new Float32Array(N), 1));
    g.setAttribute("aAccent", dynamic(new Float32Array(N), 1));
    return g;
  });
  const linkGeometry = useDisposable(() => {
    const g = new BufferGeometry();
    g.setAttribute("position", dynamic(new Float32Array(L * 6), 3));
    g.setAttribute("aLit", dynamic(new Float32Array(L * 2), 1));
    return g;
  });
  const nodeUniform = useMemo(() => nodeUniforms({ uSize: { value: 64 }, uFade: { value: 0 }, uPoint: { value: 1 } }), []);
  const linkUniform = useMemo(() => nodeUniforms({ uSize: { value: 0 }, uFade: { value: 0 }, uPoint: { value: 0 } }), []);

  useFrame((state, delta) => {
    const screen = graphState.screen;
    const pts = points.current;
    const lns = lines.current;
    if (!group.current?.visible || !spin.current || !pts || !lns) {
      for (let i = 0; i < N; i++) screen[i * 4 + 2] = 0;
      return;
    }
    const dt = Math.min(delta, 1 / 30);
    const { camera, size, gl } = state;
    const drag = graphState.drag;

    // Drag: hold the node on a camera-facing plane under the pointer.
    let pinned = -1;
    if (drag.index >= 0) {
      world.fromArray(graph.position, drag.index * 3);
      spin.current.localToWorld(world);
      camera.getWorldDirection(normal);
      plane.setFromNormalAndCoplanarPoint(normal, world);
      ndc.set((drag.x / size.width) * 2 - 1, -(drag.y / size.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.ray.intersectPlane(plane, world)) {
        spin.current.worldToLocal(world);
        pinned = drag.index;
      }
    }
    graph.step(dt, pinned, world.x, world.y, world.z);
    if (drag.index < 0 && graphState.hover < 0) spin.current.rotation.y += dt * 0.05;

    // A focused node lights itself and its neighbours; the rest recede.
    const selected = skillIndex(useApp.getState().activeSkill);
    const focus = graphState.hover >= 0 ? graphState.hover : selected;
    const near = focus >= 0 ? neighbours(focus) : null;
    const k = dampFactor(8, dt);
    const position = pts.geometry.attributes.position as BufferAttribute;
    const aLit = pts.geometry.attributes.aLit as BufferAttribute;
    const aAccent = pts.geometry.attributes.aAccent as BufferAttribute;
    const local = localProgress(range, scrollState.progress);
    const fade = Math.min(1, local / 0.12) * Math.min(1, (1 - local) / 0.08);

    for (let i = 0; i < N; i++) {
      const rest = graphNodes[i].hub ? REST.hub : REST.skill;
      const target = focus < 0 ? rest : i === focus || near?.has(i) ? 1 : REST.dim;
      lit.current[i] += (target - lit.current[i]) * k;
      aLit.setX(i, lit.current[i]);
      aAccent.setX(i, i === selected ? 1 : 0);
      position.setXYZ(i, graph.position[i * 3], graph.position[i * 3 + 1], graph.position[i * 3 + 2]);

      world.fromArray(graph.position, i * 3);
      spin.current.localToWorld(world).project(camera);
      screen[i * 4] = (world.x * 0.5 + 0.5) * size.width;
      screen[i * 4 + 1] = (-world.y * 0.5 + 0.5) * size.height;
      screen[i * 4 + 2] = world.z < 1 ? fade : 0;
      screen[i * 4 + 3] = lit.current[i];
    }
    position.needsUpdate = aLit.needsUpdate = aAccent.needsUpdate = true;

    const linkPosition = lns.geometry.attributes.position as BufferAttribute;
    const linkLit = lns.geometry.attributes.aLit as BufferAttribute;
    for (let l = 0; l < L; l++) {
      const [a, b] = graphLinks[l];
      linkPosition.setXYZ(l * 2, graph.position[a * 3], graph.position[a * 3 + 1], graph.position[a * 3 + 2]);
      linkPosition.setXYZ(l * 2 + 1, graph.position[b * 3], graph.position[b * 3 + 1], graph.position[b * 3 + 2]);
      // A link is as bright as its dimmer end, so only lit pairs join up.
      const strength = Math.min(lit.current[a], lit.current[b]) * 0.55;
      linkLit.setX(l * 2, strength);
      linkLit.setX(l * 2 + 1, strength);
    }
    linkPosition.needsUpdate = linkLit.needsUpdate = true;

    for (const object of [pts, lns]) {
      const uniforms = (object.material as ShaderMaterial).uniforms;
      uniforms.uFade.value = fade;
      uniforms.uPx.value = gl.getPixelRatio();
    }
  });

  return (
    <group ref={group} position={SKILLS_CENTER}>
      <group ref={spin}>
        <lineSegments ref={lines} geometry={linkGeometry} frustumCulled={false}>
          <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={linkUniform} {...additive} />
        </lineSegments>
        <points ref={points} geometry={nodeGeometry} frustumCulled={false}>
          <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={nodeUniform} {...additive} />
        </points>
      </group>
    </group>
  );
}
