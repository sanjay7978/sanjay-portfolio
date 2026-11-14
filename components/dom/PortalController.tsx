"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { closePortal, openPortal, syncPortal } from "@/lib/portal";
import { useApp } from "@/lib/store";

export const slugFromPath = (pathname: string) =>
  pathname.startsWith("/projects/") ? (pathname.split("/")[2] ?? null) : null;

/**
 * Connects the portal to the router: opens it when a node is clicked, closes
 * it on Escape, and keeps it in step with the browser's back and forward.
 */
export function PortalController() {
  const router = useRouter();
  const slug = slugFromPath(usePathname());
  const request = useApp((s) => s.enterRequest);
  const hovered = useApp((s) => s.hoveredProject);

  useEffect(() => {
    document.documentElement.dataset.route = slug ? "project" : "home";
    syncPortal(slug);
  }, [slug]);

  // A node was clicked inside the canvas.
  useEffect(() => {
    if (!request) return;
    useApp.getState().requestEnter(null);
    openPortal(request, () => router.push(`/projects/${request}`));
  }, [request, router]);

  // Warm the page while the visitor is still deciding.
  useEffect(() => {
    if (hovered) router.prefetch(`/projects/${hovered}`);
  }, [hovered, router]);

  useEffect(() => {
    if (!slug) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && useApp.getState().mode === "universe") closePortal(() => router.push("/"));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [slug, router]);

  return null;
}
