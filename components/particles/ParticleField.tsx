"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Vector3, type Points } from "three";
import { identity } from "@/data/content";
import { fxState } from "@/lib/effects";
import { isOff } from "@/lib/perf";
import { dampFactor, orb as orbMotion, shatter } from "@/lib/motion";
import { rangeOf } from "@/lib/ranges";
import { loaderState, pointerState, scrollState, useApp } from "@/lib/store";
import { PARTICLE_TEXTURE } from "@/lib/tier";
import { DISK, heroLayout, ORB, ORB_RADIUS } from "@/lib/world";
import { ParticleSystem } from "./ParticleSystem";
import { makeDisk, makeOrb, makeOrigin, makeSynapses, sampleText } from "./targets";

const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** 0 in the hero, 1 once the dive is under way. Shared with AboutScene. */
export function synapseMix(progress: number) {
  const { start, end } = rangeOf("about");
  const width = end - start;
  return smooth(start + 0.05 * width, start + 0.6 * width, progress);
}

/** Scroll progress at which the field reappears to fall into the hole. */
// From the first moment of the approach: the dark before the hole is not empty.
const DISK_FROM = rangeOf("dark").start - 0.004;

/** 0 until the darkness before the contact scene, 1 once the disk has formed. */
export function diskMix(progress: number) {
  return smooth(DISK_FROM, rangeOf("contact").start + 0.07, progress);
}

/** 1 while the field is on screen, 0 from the end of the about scene on. */
export function fieldFade(progress: number) {
  const end = rangeOf("about").end;
  return 1 - smooth(end - 0.022, end - 0.002, progress);
}

const scratch = new Vector3();

/**
 * The one particle field. It is the loader's noise, then the name, then the
 * hero orb; only its target and forces change. Later milestones give it the
 * synapses, the dust and the accretion disk.
 */
export function ParticleField() {
  const gl = useThree((s) => s.gl);
  const size = useThree((s) => s.size);
  const tier = useApp((s) => s.tier);
  const [layout] = useState(() => heroLayout(size.width / size.height));
  const holder = useRef<Points>(null);
  const clock = useRef({ time: 0, sinceDone: -1, pointer: 0 });

  const system = useMemo(() => {
    const dimension = PARTICLE_TEXTURE[tier];
    const count = dimension * dimension;
    return new ParticleSystem(
      dimension,
      makeOrigin(count, layout),
      makeOrb(count, ORB_RADIUS),
      makeSynapses(count),
      makeDisk(count, DISK.inner, DISK.outer),
      [layout.nameX, layout.centreY, 0],
    );
  }, [tier, layout]);

  useEffect(() => {
    let alive = true;
    system.configure(gl);
    system.snap();
    sampleText(identity.name.toUpperCase(), system.count, layout).then((data) => {
      if (alive && data) system.setName(data);
    });
    return () => {
      alive = false;
      system.dispose();
    };
  }, [system, gl, layout]);

  useFrame((state, delta) => {
    const points = holder.current;
    const live = points?.userData.system as ParticleSystem | undefined;
    if (!points || !live) return;

    const c = clock.current;
    const dt = Math.min(delta, 1 / 30);
    const app = useApp.getState();
    const done = app.loader.done;
    const progress = scrollState.progress;

    // The field belongs to the hero and the dive. It is gone by the time the
    // quiet beat starts, so that beat really is type on black.
    // It returns at the very end, when everything falls into the black hole.
    const disk = done ? diskMix(progress) : 0;
    const fade = Math.max(fieldFade(progress), smooth(DISK_FROM, DISK_FROM + 0.02, progress));
    points.visible = fade > 0.001 && !(done && isOff("particles"));
    if (done && !points.visible) return;

    if (fxState.snapField) {
      fxState.snapField = false;
      live.snap();
    }
    c.time += dt;
    let assemble = 1;
    let orbMix = 1;
    let attract: number = orbMotion.attract;
    let curl: number = orbMotion.curl;
    let burst = 0;
    let flash = 0;
    let form = 1;

    if (!done) {
      assemble = loaderState.display;
      orbMix = 0;
      form = 0;
      attract = shatter.nameAttract;
      // Stillness as the name completes: the flow dies away.
      curl = shatter.noiseCurl * (1 - assemble);
    } else {
      if (c.sinceDone < 0) {
        c.sinceDone = 0;
        if (app.reducedMotion) live.snap();
      } else {
        c.sinceDone += dt;
      }
      if (!app.reducedMotion) {
        const t = c.sinceDone;
        burst = shatter.burst * Math.exp(-t * shatter.burstDecay);
        flash = Math.exp(-t * shatter.flashDecay);
        attract = orbMotion.attract * smooth(shatter.pullDelay, shatter.pullDelay + shatter.pullRamp, t);
        curl = orbMotion.curl * smooth(0, 1, t);
        form = smooth(orbMotion.formDelay, orbMotion.formDelay + orbMotion.formRamp, t);
      }
    }

    // About: as the camera dives, the orb unravels into synapse filaments.
    const synapse = done ? synapseMix(progress) : 0;
    form *= 1 - synapse;
    if (disk > 0) attract = orbMotion.attract;

    // Cursor ray, world space. Only acts on the settled orb, and lets go
    // once the camera starts its dive so the accent stays a small mark.
    const inHero = progress < rangeOf("hero").end;
    const wanted = done && inHero && pointerState.active && !app.reducedMotion && c.sinceDone > 1 ? 1 : 0;
    c.pointer += (wanted - c.pointer) * dampFactor(6, dt);
    live.rayOrigin.copy(state.camera.position);
    scratch.set(pointerState.x, pointerState.y, 0.5).unproject(state.camera);
    live.rayDir.copy(scratch).sub(state.camera.position).normalize();

    live.step(gl, {
      time: c.time,
      delta: dt,
      assemble,
      orbMix,
      attract,
      curl,
      pulse: orbMotion.pulse * (Math.sin(c.time * 1.2) + 0.4 * Math.sin(c.time * 3.1)),
      burst,
      pointerStrength: c.pointer,
      flash,
      form,
      focus: state.camera.position.distanceTo(scratch.set(...ORB)),
      radius: ORB_RADIUS,
      synapse,
      disk,
      filamentPulse: synapse * (1 - Math.min(1, disk * 4)),
      fade,
      pixelRatio: gl.getPixelRatio(),
    });
  });

  return <primitive ref={holder} object={system.points} />;
}
