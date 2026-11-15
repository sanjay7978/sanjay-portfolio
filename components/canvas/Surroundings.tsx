"use client";

import { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { BackSide, BoxGeometry, FrontSide, Color, Mesh, MeshBasicMaterial, PMREMGenerator, Scene } from "three";
import { palette } from "@/lib/tokens";

/** One glowing panel in the reflection studio: position, size, colour, strength. */
const PANELS: { at: [number, number, number]; size: [number, number, number]; color: string; power: number }[] = [
  // The key: a broad warm panel, upper right, matching the key light.
  { at: [7, 5, 3], size: [0.2, 6, 6], color: palette.glow, power: 3.2 },
  // A long cool strip on the far left, so polished edges get a second line.
  { at: [-8, 1, -1], size: [0.2, 1.2, 9], color: palette.muted, power: 1.1 },
  // Overhead fill.
  { at: [0, 9, 0], size: [7, 0.2, 7], color: palette.text, power: 0.5 },
  // A small ember low behind: the accent, seen only in reflections.
  { at: [-2, -5, -7], size: [2.2, 1.2, 0.2], color: palette.accent, power: 0.6 },
];

/**
 * What polished surfaces reflect. Built in code (a dark room with a few
 * glowing panels) and prefiltered once, so nothing is downloaded.
 */
export function Surroundings() {
  const gl = useThree((s) => s.gl);
  const target = useMemo(() => {
    const room = new Scene();
    const geometry = new BoxGeometry(1, 1, 1);
    const materials: MeshBasicMaterial[] = [];
    const add = (color: Color, at: [number, number, number], size: [number, number, number], back = false) => {
      const material = new MeshBasicMaterial({ color, side: back ? BackSide : FrontSide });
      materials.push(material);
      const mesh = new Mesh(geometry, material);
      mesh.position.set(...at);
      mesh.scale.set(...size);
      room.add(mesh);
    };
    add(new Color(palette.base), [0, 0, 0], [30, 30, 30], true);
    for (const panel of PANELS) add(new Color(panel.color).multiplyScalar(panel.power), panel.at, panel.size);

    const generator = new PMREMGenerator(gl);
    const result = generator.fromScene(room, 0.03);
    generator.dispose();
    geometry.dispose();
    for (const material of materials) material.dispose();
    return result;
  }, [gl]);
  useEffect(() => () => target.dispose(), [target]);

  return <primitive attach="environment" object={target.texture} />;
}
