"use client";

import { useRef, type ComponentType } from "react";
import type { Group } from "three";
import { useRangeVisible } from "@/components/canvas/hooks";
import { CrystalNode } from "@/components/nodes/CrystalNode";
import { EnvelopeNode } from "@/components/nodes/EnvelopeNode";
import { NodeShell } from "@/components/nodes/NodeShell";
import { PacketNode } from "@/components/nodes/PacketNode";
import { PulseNode } from "@/components/nodes/PulseNode";
import { RadarNode } from "@/components/nodes/RadarNode";
import { RouterNode } from "@/components/nodes/RouterNode";
import { SplitterNode } from "@/components/nodes/SplitterNode";
import { projects } from "@/data/content";
import { rangeOf } from "@/lib/ranges";

/** Each project's node, and how fast it turns (flat ones barely turn). */
const NODES: Record<string, { Node: ComponentType; spin: number }> = {
  "smart-router": { Node: RouterNode, spin: 0.1 },
  "credit-risk-engine": { Node: CrystalNode, spin: 0.12 },
  "udp-ai-transfer": { Node: PacketNode, spin: 0.08 },
  "kernel-log-analyzer": { Node: RadarNode, spin: 0.03 },
  devpulse: { Node: PulseNode, spin: 0 },
  kelvin: { Node: SplitterNode, spin: 0.06 },
  "cdc-mail-tracker": { Node: EnvelopeNode, spin: 0.1 },
};

/** Scene 3. Seven nodes along the rail, one per project. */
export function ProjectsScene() {
  const group = useRef<Group>(null);
  useRangeVisible(group, rangeOf("projects"), 0.03);
  return (
    <group ref={group}>
      {projects.map((project, index) => {
        const entry = NODES[project.slug];
        if (!entry) return null;
        return (
          <NodeShell key={project.slug} index={index} spin={entry.spin}>
            <entry.Node />
          </NodeShell>
        );
      })}
    </group>
  );
}
