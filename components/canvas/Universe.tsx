"use client";

import { useEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { AsteroidField } from "@/components/scenes/AsteroidField";
import { AboutScene } from "@/components/scenes/AboutScene";
import { ContactScene } from "@/components/scenes/ContactScene";
import { HeroScene } from "@/components/scenes/HeroScene";
import { JourneyScene } from "@/components/scenes/JourneyScene";
import { LoaderScene } from "@/components/scenes/LoaderScene";
import { ParticleField } from "@/components/particles/ParticleField";
import { ProjectsScene } from "@/components/scenes/ProjectsScene";
import { SkillsScene } from "@/components/scenes/SkillsScene";
import { useApp } from "@/lib/store";
import { isOff } from "@/lib/perf";
import { detectTier, DPR_CAP } from "@/lib/tier";
import { palette } from "@/lib/tokens";
import { CameraRail } from "./CameraRail";
import { CompileGate } from "./CompileGate";
import { Dust } from "./Dust";
import { FrameProbe } from "./FrameProbe";
import { Lights } from "./Lights";
import { ScreenPass } from "./ScreenPass";
import { Surroundings } from "./Surroundings";

/** Debug access to the renderer, and the fallback when the GPU drops the context. */
function ContextWatch() {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    // ?debug exposes the renderer so draw calls and memory can be read.
    if (new URLSearchParams(window.location.search).has("debug")) {
      (window as unknown as { __gl?: typeof gl }).__gl = gl;
    }
    // If the GPU drops the context, fall back to the plain page rather
    // than leave a dead canvas. Not saved: the next visit tries again.
    const canvas = gl.domElement;
    const onLost = (event: Event) => {
      event.preventDefault();
      document.documentElement.dataset.mode = "plain";
      delete document.documentElement.dataset.loading;
      useApp.getState().setMode("plain");
    };
    canvas.addEventListener("webglcontextlost", onLost);
    return () => canvas.removeEventListener("webglcontextlost", onLost);
  }, [gl]);

  return null;
}

/** The one persistent canvas. Mounted once in the root layout. */
export default function Universe() {
  const tier = useApp((s) => s.tier);

  useEffect(() => {
    let alive = true;
    detectTier().then((detected) => {
      if (alive) useApp.getState().setTier(detected);
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <Canvas
      flat
      dpr={[1, DPR_CAP[tier]]}
      camera={{ fov: 45, near: 0.1, far: 220, position: [0, 0, 6.5] }}
      // No canvas anti-aliasing: mid and high draw the scene into their own
      // smoothed buffer (ScreenPass) and only a flat quad reaches the canvas,
      // so it cost 2.5 to 3.7 ms a frame at retina resolution for nothing.
      gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
      // The HTML layer sits above the canvas, so pointer events are read from
      // the page rather than from the canvas element.
      eventSource={document.body}
      eventPrefix="client"
    >
      <color attach="background" args={[palette.base]} />
      <fog attach="fog" args={[palette.base, 8, 34]} />
      <FrameProbe />
      <Lights />
      {!isOff("env") && <Surroundings />}
      <CameraRail />
      {!isOff("dust") && <Dust />}
      <ParticleField />
      <AsteroidField />
      <LoaderScene />
      <HeroScene />
      <AboutScene />
      {!isOff("nodes") && <ProjectsScene />}
      <SkillsScene />
      <JourneyScene />
      <ContactScene />
      <ScreenPass />
      <ContextWatch />
      <CompileGate />
    </Canvas>
  );
}
