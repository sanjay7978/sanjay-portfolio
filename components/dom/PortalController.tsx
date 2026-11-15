"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { closePortal, openPortal, projectIndex, syncPortal } from "@/lib/portal";
import { nodePosition } from "@/lib/world";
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
    const root = document.documentElement;
    root.dataset.route = slug ? "project" : "home";
    // Which side the node is on, so the page can take the other one.
    const index = slug ? projectIndex(slug) : -1;
    if (index >= 0) root.dataset.nodeSide = nodePosition(index)[0] > 0 ? "right" : "left";
    else delete root.dataset.nodeSide;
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
