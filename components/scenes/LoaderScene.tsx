"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, ShaderMaterial, type Points } from "three";
import { identity } from "@/data/content";
import { dur, expoOut } from "@/lib/motion";
import { loaderState, useApp } from "@/lib/store";
import { LOADER_PARTICLES } from "@/lib/tier";
import { palette } from "@/lib/tokens";
import fragmentShader from "@/shaders/loader.frag.glsl";
import vertexShader from "@/shaders/loader.vert.glsl";
import { HERO_DISTANCE, HERO_OFFSET_X, HERO_OFFSET_Y_PORTRAIT } from "@/lib/world";

/** Draws the text on a 2D canvas and returns points that lie on the letters. */
async function sampleText(text: string, count: number, worldWidth: number, offsetX: number) {
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-clash").trim();
  const font = `600 220px ${family || "sans-serif"}`;
  await document.fonts.load(font, text).catch(() => undefined);

  const canvas = document.createElement("canvas");
  canvas.width = 1400;
  canvas.height = 320;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const measured = ctx.measureText(text).width;
  const fit = Math.min(1, (canvas.width - 40) / measured);
  ctx.setTransform(fit, 0, 0, fit, canvas.width / 2, canvas.height / 2);
  ctx.fillStyle = "#fff";
  ctx.fillText(text, 0, 0);

  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const filled: number[] = [];
  for (let y = 0; y < canvas.height; y += 2) {
    for (let x = 0; x < canvas.width; x += 2) {
      if (data[(y * canvas.width + x) * 4 + 3] > 128) filled.push(x, y);
    }
  }
  if (filled.length === 0) return null;

  const scale = worldWidth / (measured * fit);
  const targets = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const pick = Math.floor(Math.random() * (filled.length / 2)) * 2;
    targets[i * 3] = (filled[pick] - canvas.width / 2 + Math.random() * 2) * scale + offsetX;
    targets[i * 3 + 1] = -(filled[pick + 1] - canvas.height / 2 + Math.random() * 2) * scale;
    targets[i * 3 + 2] = (Math.random() - 0.5) * 0.06;
  }
  return targets;
}

/** Scene 0: noise that assembles into the name, then breaks outward. */
export function LoaderScene() {
  const done = useApp((s) => s.loader.done);
  const size = useThree((s) => s.size);
  const gl = useThree((s) => s.gl);
  const [geometry, setGeometry] = useState<BufferGeometry | null>(null);
  const [gone, setGone] = useState(false);
  const shatter = useRef(0);
  const points = useRef<Points>(null);
  // Fixed at mount: resizing mid-load should not rebuild the field.
  const initial = useRef({ aspect: size.width / size.height, tier: useApp.getState().tier });

  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: AdditiveBlending,
        fog: false,
        uniforms: {
          uTime: { value: 0 },
          uAssemble: { value: 0 },
          uShatter: { value: 0 },
          uSize: { value: 15 },
          uPixelRatio: { value: 1 },
          uColor: { value: new Color(palette.text) },
        },
      }),
    [],
  );

  useEffect(() => () => material.dispose(), [material]);

  useEffect(() => {
    let alive = true;
    let built: BufferGeometry | null = null;
    const { aspect, tier } = initial.current;
    const portrait = aspect < 1;
    const count = LOADER_PARTICLES[tier];
    // Visible size of the z=0 plane from the rail's starting camera.
    const distance = portrait ? HERO_DISTANCE.portrait : HERO_DISTANCE.landscape;
    const viewHeight = 2 * distance * Math.tan((45 * Math.PI) / 360);
    const viewWidth = viewHeight * aspect;
    const centreX = portrait ? 0 : HERO_OFFSET_X;
    const centreY = portrait ? HERO_OFFSET_Y_PORTRAIT : 0;
    const nameWidth = viewWidth * (portrait ? 0.84 : 0.56);
    const offsetX = centreX - (portrait ? 0 : viewWidth * 0.12);

    sampleText(identity.name.toUpperCase(), count, nameWidth, offsetX).then((targets) => {
      if (!alive || !targets) return;
      const noise = new Float32Array(count * 3);
      const seeds = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        noise[i * 3] = centreX + (Math.random() - 0.5) * viewWidth * 1.3;
        noise[i * 3 + 1] = centreY + (Math.random() - 0.5) * viewHeight * 1.3;
        noise[i * 3 + 2] = (Math.random() - 0.5) * 4;
        targets[i * 3 + 1] += centreY;
        seeds[i] = Math.random();
      }
      built = new BufferGeometry();
      built.setAttribute("position", new BufferAttribute(noise, 3));
      built.setAttribute("aTarget", new BufferAttribute(targets, 3));
      built.setAttribute("aSeed", new BufferAttribute(seeds, 1));
      setGeometry(built);
    });

    return () => {
      alive = false;
      built?.dispose();
    };
  }, []);

  useFrame((_, delta) => {
    const live = points.current?.material;
    if (!(live instanceof ShaderMaterial)) return;
    const u = live.uniforms;
    u.uTime.value += delta;
    u.uPixelRatio.value = gl.getPixelRatio();
    u.uAssemble.value = loaderState.display;
    if (!done || gone) return;
    shatter.current = Math.min(1, shatter.current + delta / dur.sceneMin);
    u.uShatter.value = expoOut(shatter.current);
    if (shatter.current >= 1) setGone(true);
  });

  if (gone || !geometry) return null;
  return <points ref={points} geometry={geometry} material={material} frustumCulled={false} renderOrder={10} />;
}
