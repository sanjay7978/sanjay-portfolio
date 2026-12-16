import type { CSSProperties, ReactNode } from "react";
import type { Range } from "@/lib/ranges";

interface StageProps {
  as?: "section" | "article" | "div";
  id?: string;
  range: Range;
  className?: string;
  labelledBy?: string;
  hidden?: boolean;
  children?: ReactNode;
}

/**
 * One beat of the scroll. In universe mode the outer element is a tall spacer
 * that owns a slice of the scroll and the inner element is pinned to the
 * screen while that slice is active. In plain mode it is an ordinary block.
 */
export function Stage({ as: Tag = "section", id, range, className, labelledBy, hidden, children }: StageProps) {
  const style = { "--span": (range.end - range.start).toFixed(5) } as CSSProperties;
  return (
    <Tag
      id={id}
      data-stage=""
      data-start={range.start.toFixed(5)}
      data-end={range.end.toFixed(5)}
      data-last={range.end >= 1 ? "" : undefined}
      aria-labelledby={labelledBy}
      aria-hidden={hidden || undefined}
      className="stage-spacer"
      style={style}
      // lib/scroll.ts toggles data-active; on a reload mid-page it can run
      // before this section hydrates, which is expected.
      suppressHydrationWarning
    >
      <div className={`stage ${className ?? ""}`}>{children}</div>
    </Tag>
  );
}
