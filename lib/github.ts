import { cacheLife } from "next/cache";
import { links } from "@/data/content";

export interface Pulse {
  /** Public events per day, oldest first, ending today. */
  days: number[];
  total: number;
  /** ISO date of the most recent public event. */
  lastAt: string;
  lastRepo: string;
}

const WINDOW = 30;
const DAY = 86_400_000;

interface GitHubEvent {
  created_at: string;
  repo: { name: string };
}

/**
 * Public GitHub activity, read from the unauthenticated public API (no keys).
 * Fetched at build time and refreshed about once a day. Any failure returns
 * null and the pulse is simply not shown; nothing is made up in its place.
 */
export async function getPulse(): Promise<Pulse | null> {
  "use cache";
  cacheLife("days");
  const user = links.github.split("/").filter(Boolean).pop();
  if (!user) return null;
  try {
    const response = await fetch(`https://api.github.com/users/${user}/events/public?per_page=100`, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!response.ok) return null;
    const events = (await response.json()) as GitHubEvent[];
    if (!Array.isArray(events) || events.length === 0) return null;

    const today = Math.floor(Date.now() / DAY);
    const days = new Array<number>(WINDOW).fill(0);
    for (const event of events) {
      const age = today - Math.floor(Date.parse(event.created_at) / DAY);
      if (age >= 0 && age < WINDOW) days[WINDOW - 1 - age] += 1;
    }
    return {
      days,
      total: days.reduce((sum, n) => sum + n, 0),
      lastAt: events[0].created_at,
      lastRepo: events[0].repo.name.split("/").pop() ?? events[0].repo.name,
    };
  } catch {
    return null;
  }
}
