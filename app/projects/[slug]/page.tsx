import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PortalLink } from "@/components/dom/PortalLink";
import { isMissing, Slot } from "@/components/dom/Slot";
import { identity, projects, ui } from "@/data/content";
import { getPulse } from "@/lib/github";

type Params = Promise<{ slug: string }>;

const shareImage = { url: "/opengraph-image", width: 1200, height: 630, alt: ui.og.alt };

const pad = (n: number) => String(n).padStart(2, "0");

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};
  // A placeholder one-liner must not leak into search results.
  const description = isMissing(project.oneLiner) ? `${project.name}, a project by ${identity.name}.` : project.oneLiner;
  const title = `${project.name} · ${identity.name}`;
  const url = `/projects/${project.slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    // Setting openGraph here replaces the root's, so the share card is named again.
    openGraph: { type: "article", siteName: identity.name, title, description, url, locale: "en_IN", images: [shareImage] },
    twitter: { card: "summary_large_image", title, description, images: [shareImage] },
  };
}

function ExternalLink({ label, href }: { label: string; href: string | null }) {
  if (href === null) return null;
  if (isMissing(href)) {
    return (
      <span className="label">
        {label} <Slot value={href} />
      </span>
    );
  }
  return (
    <a className="link" href={href} target="_blank" rel="noreferrer">
      {label}
    </a>
  );
}

export default async function ProjectPage({ params }: { params: Params }) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  // DevPulse's node draws real data; say so, but only when the data exists.
  const live = slug === "devpulse" && (await getPulse()) !== null;
  const story: [string, string][] = [
    [ui.project.problem, project.problem],
    [ui.project.solution, project.solution],
    [ui.project.results, project.results],
  ];
  // Only what is documented; a missing note is left out, not shown empty.
  const notes = (
    [
      [ui.project.hardestBug, project.hardestBug],
      [ui.project.differently, project.differently],
    ] as const
  ).filter((note): note is readonly [string, string] => note[1] !== null);

  return (
    <article className="project-page" aria-labelledby="project-title" data-read>
      <p className="project-page-back">
        <PortalLink href={`/#${project.slug}`} direction="out" className="link">
          {ui.project.back}
        </PortalLink>
      </p>

      <header className="project-page-head">
        <p className="label">
          {pad(index + 1)} / {pad(projects.length)}
        </p>
        <h1 id="project-title" className="display project-page-title">
          {project.name}
        </h1>
        <p className="body project-page-lede">
          <Slot value={project.oneLiner} />
        </p>
      </header>

      {project.metrics && (
        <dl className="project-metrics">
          {project.metrics.map((metric) => (
            <div key={metric.label}>
              <dt className="label">{metric.label}</dt>
              <dd className="display">{metric.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {live && (
        <p className="label uni-only">
          <Slot value={ui.pulse.nodeNote} />
        </p>
      )}

      <div className="project-page-grid">
        <div className="project-page-story">
          {story.map(([heading, text], i) => (
            <section key={heading}>
              <h2 className="label story-heading">
                <span aria-hidden="true">{pad(i + 1)} </span>
                {heading}
              </h2>
              <p className="body">
                <Slot value={text} />
              </p>
            </section>
          ))}
        </div>

        <aside className="project-page-side">
          {project.media && (
            <figure className="media-slot">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={project.media} alt={`${project.name}: ${ui.project.media}`} />
            </figure>
          )}
          <section>
            <h2 className="label">{ui.project.tech}</h2>
            <ul className="tech">
              {project.tech.map((item, i) => (
                <li key={i} className="label">
                  <Slot value={item} />
                </li>
              ))}
            </ul>
          </section>
          <p className="project-links">
            <ExternalLink label={ui.project.github} href={project.github} />
            <ExternalLink label={ui.project.live} href={project.live} />
          </p>
        </aside>
      </div>

      {notes.length > 0 && (
        <div className="project-page-notes">
          {notes.map(([heading, text]) => (
            <section key={heading}>
              <h2 className="label">{heading}</h2>
              <p className="body">
                <Slot value={text} />
              </p>
            </section>
          ))}
        </div>
      )}

      <footer className="project-page-foot">
        <PortalLink href={`/#${project.slug}`} direction="out" className="link">
          {ui.project.back}
        </PortalLink>
        {/* A client navigation: the canvas persists, so the camera travels from this node to the next. */}
        <Link className="project-page-next" href={`/projects/${next.slug}`}>
          <span className="label">{ui.project.next}</span>
          <span className="display">{next.name}</span>
        </Link>
      </footer>
    </article>
  );
}
