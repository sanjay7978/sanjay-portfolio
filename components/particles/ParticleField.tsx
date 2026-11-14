"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Vector3, type Points } from "three";
import { identity } from "@/data/content";
import { dampFactor, orb as orbMotion, shatter } from "@/lib/motion";
import { rangeOf } from "@/lib/ranges";
import { loaderState, pointerState, scrollState, useApp } from "@/lib/store";
import { PARTICLE_TEXTURE } from "@/lib/tier";
import { heroLayout, ORB, ORB_RADIUS } from "@/lib/world";
import { ParticleSystem } from "./ParticleSystem";
import { makeOrb, makeOrigin, sampleText } from "./targets";

const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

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

    // The orb belongs to the hero and the dive into it; after that it is gone.
    const fadeFrom = rangeOf("about").end;
    const fade = 1 - smooth(fadeFrom, fadeFrom + 0.035, progress);
    points.visible = fade > 0.001;
    if (done && !points.visible) return;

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
      fade,
      pixelRatio: gl.getPixelRatio(),
    });
  });

  return <primitive ref={holder} object={system.points} />;
}
