"use client";

import { lazy, Suspense } from "react";
import { useApp } from "@/lib/store";

// three.js and everything 3D live in this lazy chunk, never in the initial JS.
const Universe = lazy(() =>
  import("./Universe").then((module) => {
    useApp.getState().markLoaded("chunk");
    return module;
  }),
);

export function UniverseMount() {
  const mode = useApp((s) => s.mode);
  if (mode !== "universe") return null;
  return (
    <div className="universe" aria-hidden="true">
      <Suspense fallback={null}>
        <Universe />
      </Suspense>
    </div>
  );
}
