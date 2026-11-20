"use client";

import { useEffect } from "react";
import { pulseState } from "@/lib/store";

export function PulseBridge({ days }: { days: number[] }) {
  useEffect(() => {
    pulseState.days = days;
  }, [days]);
  return null;
}
