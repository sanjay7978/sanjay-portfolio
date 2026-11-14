"use client";

import type { MouseEvent, ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { closePortal, openPortal } from "@/lib/portal";
import { useApp } from "@/lib/store";

interface PortalLinkProps {
  href: string;
  /** "in" opens a project through the portal, "out" returns home through it. */
  direction: "in" | "out";
  slug?: string;
  className?: string;
  children: ReactNode;
}

/**
 * A real link (works with no JS, in plain mode, and for search engines)
 * that plays the portal transition in universe mode.
 */
export function PortalLink({ href, direction, slug, className, children }: PortalLinkProps) {
  const router = useRouter();
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const app = useApp.getState();
    const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
    if (app.mode !== "universe" || modified) return;
    event.preventDefault();
    if (direction === "in" && slug) openPortal(slug, () => router.push(href));
    else if (direction === "out") closePortal(() => router.push("/"));
  };
  return (
    <Link href={href} className={className} onClick={onClick}>
      {children}
    </Link>
  );
}
