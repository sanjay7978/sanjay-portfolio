"use client";

import { useEffect, useMemo, useState } from "react";
import { useModel } from "@/components/models/useModel";
import { requestPrewarm } from "@/lib/prewarm";
import { useApp } from "@/lib/store";
import { makeMachinedMaterial, type MachinedSet } from "@/materials/machined";

/** Exported positions are divided by this (scripts/blender/monuments.py). */
const SCALE = 2;
/** Ember inlay at rest, and the extra while the visitor is at this project. */
const INLAY = { rest: 0.12, active: 0.38 };

/**
 * The project's monument: a machined plinth with its number engraved, and a
 * mount fitted to the project's piece (scripts/blender/monuments.py). Its
 * ember inlay brightens while the visitor is at this project. Fetched once
 * the hero has settled, one after another, and shown only once compiled.
 */
export function Monument({ slug, index }: { slug: string; index: number }) {
  const loaded = useApp((s) => s.loader.done);
  const [wanted, setWanted] = useState(false);
  useEffect(() => {
    if (!loaded) return;
    const id = window.setTimeout(() => setWanted(true), 1200 + index * 250);
    return () => window.clearTimeout(id);
  }, [loaded, index]);

  const model = useModel(`monument-${slug}`, wanted);
  const material = useMemo(() => (model ? makeMachinedMaterial(model.ao) : null), [model]);
  useEffect(() => () => material?.dispose(), [material]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!material) return;
    let alive = true;
    void requestPrewarm().then(() => {
      if (alive) setReady(true);
    });
    return () => {
      alive = false;
    };
  }, [material]);

  // NodeShell calls this every frame with how present the project is (0..1).
  const userData = useMemo(() => {
    if (!material) return {};
    const set = material.userData.set as MachinedSet;
    return { setActive: (active: number) => set(INLAY.rest + INLAY.active * active) };
  }, [material]);

  if (!model || !material) return null;
  return <mesh geometry={model.geometry} material={material} scale={SCALE} visible={ready} userData={userData} />;
}
