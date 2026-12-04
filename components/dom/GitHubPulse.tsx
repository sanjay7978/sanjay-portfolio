import { ui } from "@/data/content";
import { getPulse } from "@/lib/github";

const BAR = 3;
const GAP = 2;
const HEIGHT = 18;
/** Below this, a quiet month (most work is in private repos) would read as inactivity: show nothing. */
const MIN_EVENTS = 10;

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

/** Thirty days of public GitHub activity as a small trace. Real data or nothing. */
export async function GitHubPulse() {
  const pulse = await getPulse();
  if (!pulse || pulse.total < MIN_EVENTS) return null;
  const peak = Math.max(1, ...pulse.days);
  const width = pulse.days.length * (BAR + GAP) - GAP;
  return (
    <div className="pulse">
      <svg className="pulse-chart" width={width} height={HEIGHT} viewBox={`0 0 ${width} ${HEIGHT}`} role="img">
        <title>{ui.pulse.chartAlt}</title>
        {pulse.days.map((count, i) => {
          const h = count === 0 ? 1 : 2 + (count / peak) * (HEIGHT - 2);
          return <rect key={i} className={count ? "on" : undefined} x={i * (BAR + GAP)} y={HEIGHT - h} width={BAR} height={h} />;
        })}
      </svg>
      <p className="label">
        {ui.pulse.label} {"// "}
        {ui.pulse.last} {dateFormat.format(new Date(pulse.lastAt))} · {pulse.lastRepo} · {pulse.total} {ui.pulse.count}
      </p>
    </div>
  );
}
