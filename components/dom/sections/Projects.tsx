import { links, moreWork, projects, ui, type Project } from "@/data/content";
import { projectRange } from "@/lib/ranges";
import { PortalLink } from "../PortalLink";
import { isMissing, Slot } from "../Slot";
import { Stage } from "../Stage";

const pad = (n: number) => String(n).padStart(2, "0");

function ProjectLink({ label, href }: { label: string; href: string | null }) {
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

function ProjectStage({ project, index }: { project: Project; index: number }) {
  const titleId = `project-${project.slug}`;
  const side = index % 2 === 0 ? "left" : "right";
  // The full story, with the hardest problem, is on the project's own page.
  const detail: [string, string][] = [
    [ui.project.problem, project.problem],
    [ui.project.solution, project.solution],
    [ui.project.results, project.results],
  ];
  return (
    <Stage
      as="article"
      id={project.slug}
      range={projectRange(index, projects.length)}
      className={`project project-${side}`}
      labelledBy={titleId}
    >
      <p className="label project-index">
        {pad(index + 1)} / {pad(projects.length)}
      </p>
      <h3 id={titleId} className="display project-name">
        {project.name}
      </h3>
      <div className="project-body">
        <p className="body">
          <Slot value={project.oneLiner} />
        </p>
        <ul className="tech" aria-label={ui.project.tech}>
          {project.tech.map((item, i) => (
            <li key={i} className="label">
              <Slot value={item} />
            </li>
          ))}
        </ul>
        <dl className="project-detail plain-only">
          {detail.map(([term, value]) => (
            <div key={term}>
              <dt className="label">{term}</dt>
              <dd>
                <Slot value={value} />
              </dd>
            </div>
          ))}
        </dl>
        <p className="project-links">
          <PortalLink href={`/projects/${project.slug}`} direction="in" slug={project.slug} className="link">
            {ui.project.open}
          </PortalLink>
          <ProjectLink label={ui.project.github} href={project.github} />
          <ProjectLink label={ui.project.live} href={project.live} />
        </p>
      </div>
    </Stage>
  );
}

export function Projects() {
  return (
    <section id="projects" className="projects" aria-labelledby="projects-title">
      <h2 id="projects-title" className="label section-label projects-title">
        {ui.sections.projects}
      </h2>
      {projects.map((project, index) => (
        <ProjectStage key={project.slug} project={project} index={index} />
      ))}
      <div className="more-work plain-only">
        <h3 id="more-work-title" className="label more-work-title">
          {ui.moreWork.title}
        </h3>
        <ul className="more-work-list">
          {moreWork.map((item) => (
            <li key={item.name}>
              <a className="link" href={item.href} target="_blank" rel="noreferrer">
                {item.name}
              </a>
              <p className="body">{item.what}</p>
            </li>
          ))}
        </ul>
        <a className="link" href={links.github} target="_blank" rel="noreferrer">
          {ui.moreWork.all}
        </a>
      </div>
    </section>
  );
}
