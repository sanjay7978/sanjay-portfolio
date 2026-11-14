import { Fragment } from "react";

const PLACEHOLDER = /(\[ADD[^\]]*\])/g;

/**
 * Renders content text. Any "[ADD]" stays visible as a marked placeholder so
 * missing content is obvious and nothing is ever invented to fill it.
 */
export function Slot({ value }: { value: string }) {
  const parts = value.split(PLACEHOLDER).filter(Boolean);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("[ADD") ? (
          <span key={i} className="slot">
            {part}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

export const isMissing = (value: string | null) => value === null || value.includes("[ADD");
