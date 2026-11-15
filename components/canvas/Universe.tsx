"use client";

import { useEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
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
import { detectTier, DPR_CAP, lowerTier } from "@/lib/tier";
import { palette } from "@/lib/tokens";
import { CameraRail } from "./CameraRail";
import { Dust } from "./Dust";
import { Lights } from "./Lights";
import { ScreenPass } from "./ScreenPass";
import { Surroundings } from "./Surroundings";

/** Compiles every shader up front and reports it to the loader. */
function CompileGate() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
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

  useEffect(() => {
    let alive = true;
    gl.compileAsync(scene, camera)
      .catch(() => undefined)
      .then(() => {
        if (alive) useApp.getState().markLoaded("compile");
      });
    return () => {
      alive = false;
    };
  }, [gl, scene, camera]);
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

  const stepDown = () => {
    const app = useApp.getState();
    app.setTier(lowerTier(app.tier));
  };

  return (
    <Canvas
      flat
      dpr={[1, DPR_CAP[tier]]}
      camera={{ fov: 45, near: 0.1, far: 220, position: [0, 0, 6.5] }}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      // The HTML layer sits above the canvas, so pointer events are read from
      // the page rather than from the canvas element.
      eventSource={document.body}
      eventPrefix="client"
    >
      <color attach="background" args={[palette.base]} />
      <fog attach="fog" args={[palette.base, 8, 34]} />
      <PerformanceMonitor onDecline={stepDown} />
      <Lights />
      <Surroundings />
      <CameraRail />
      <Dust />
      <ParticleField />
      <AsteroidField />
      <LoaderScene />
      <HeroScene />
      <AboutScene />
      <ProjectsScene />
      <SkillsScene />
      <JourneyScene />
      <ContactScene />
      <ScreenPass />
      <CompileGate />
    </Canvas>
  );
}
