import { contact, identity, journey, links, skills, ui } from "@/data/content";
import { rangeOf } from "@/lib/ranges";
import { isMissing, Slot } from "../Slot";
import { Stage } from "../Stage";

export function Skills() {
  return (
    <Stage id="skills" range={rangeOf("skills")} className="skills" labelledBy="skills-title">
      <h2 id="skills-title" className="label section-label">
        {ui.sections.skills}
      </h2>
      <dl className="clusters">
        {skills.map((cluster) => (
          <div key={cluster.id}>
            <dt className="label">{cluster.name}</dt>
            <dd>
              <ul className="cluster-items">
                {cluster.items.map((item, i) => (
                  <li key={i}>
                    <Slot value={item} />
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </Stage>
  );
}

export function Journey() {
  return (
    <Stage id="journey" range={rangeOf("journey")} className="journey" labelledBy="journey-title">
      <h2 id="journey-title" className="label section-label">
        {ui.sections.journey}
      </h2>
      <ol className="milestones">
        {journey.map((item, i) => (
          <li key={i}>
            <span className="label milestone-when">
              <Slot value={item.when} />
            </span>
            <span className="milestone-what">
              <Slot value={item.what} />
            </span>
          </li>
        ))}
      </ol>
    </Stage>
  );
}

/** Three scroll-percent of darkness before the collapse. Nothing to read. */
export function Dark() {
  return <Stage as="div" range={rangeOf("dark")} className="dark" hidden />;
}

function ContactLink({ label, href }: { label: string; href: string }) {
  if (isMissing(href)) {
    return (
      <li className="label">
        {label} <Slot value={href} />
      </li>
    );
  }
  return (
    <li>
      <a className="link" href={href} target="_blank" rel="noreferrer">
        {label}
      </a>
    </li>
  );
}

export function Contact() {
  const mailto = isMissing(links.email) ? links.email : `mailto:${links.email}`;
  return (
    <Stage id="contact" range={rangeOf("contact")} className="contact" labelledBy="contact-title">
      <p className="label section-label">{ui.sections.contact}</p>
      <h2 id="contact-title" className="contact-title">
        {contact.headline.map((line) => (
          <span key={line} className="display contact-line">
            {line}{" "}
          </span>
        ))}
      </h2>
      <div className="contact-body">
        <p className="body">
          <Slot value={contact.subLine} />
        </p>
        <ul className="contact-links">
          <ContactLink label={ui.contactLabels.email} href={mailto} />
          <ContactLink label={ui.contactLabels.github} href={links.github} />
          <ContactLink label={ui.contactLabels.linkedin} href={links.linkedin} />
          <ContactLink label={ui.contactLabels.resume} href={links.resume} />
        </ul>
        <p className="label">
          {ui.contactLabels.learning}: <Slot value={identity.currentlyLearning} />
        </p>
      </div>
    </Stage>
  );
}
