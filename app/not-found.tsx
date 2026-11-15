import type { Metadata } from "next";
import Link from "next/link";
import { LostPosition } from "@/components/dom/Lost";
import { ui } from "@/data/content";

export const metadata: Metadata = {
  title: ui.lost.metaTitle,
  robots: { index: false },
};

/** No loader here: clear the flag before the first paint. */
const clearLoader = `document.documentElement.removeAttribute("data-loading");document.documentElement.dataset.lost="1"`;

export default function NotFound() {
  return (
    <section className="lost" aria-labelledby="lost-title">
      <script dangerouslySetInnerHTML={{ __html: clearLoader }} />
      <p className="label lost-code">{ui.lost.code}</p>
      <h1 id="lost-title" className="display lost-title">
        {ui.lost.title.map((line) => (
          <span key={line}>{line} </span>
        ))}
      </h1>
      <p className="body">{ui.lost.body}</p>
      <p className="label">
        {ui.lost.position} {"// "}
        <LostPosition />
      </p>
      <p className="lost-links">
        <Link className="link" href="/">
          {ui.lost.home}
        </Link>
        <Link className="link" href="/#projects">
          {ui.lost.projects}
        </Link>
      </p>
    </section>
  );
}
