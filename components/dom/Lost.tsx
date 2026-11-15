"use client";

import { useEffect, useRef } from "react";
import { useApp } from "@/lib/store";

/** Tells the world it is on the 404 page, and prints the address that failed. */
export function LostPosition() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.textContent = window.location.pathname;
    document.documentElement.dataset.lost = "1";
    useApp.getState().setLost(true);
    return () => {
      delete document.documentElement.dataset.lost;
      useApp.getState().setLost(false);
    };
  }, []);
  return <span ref={ref} className="lost-path" />;
}
