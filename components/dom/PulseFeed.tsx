import { getPulse } from "@/lib/github";
import { PulseBridge } from "./PulseBridge";

/** Hands the real GitHub activity to the 3D scene (the DevPulse node draws it). */
export async function PulseFeed() {
  const pulse = await getPulse();
  return pulse ? <PulseBridge days={pulse.days} /> : null;
}
