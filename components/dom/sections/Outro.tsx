import { contact, identity, journey, links, ui } from "@/data/content";
import { rangeOf } from "@/lib/ranges";
import { CopyEmail, Magnetic } from "../ContactExtras";
import { GitHubPulse } from "../GitHubPulse";
import { isMissing, Slot } from "../Slot";
import { Stage } from "../Stage";
import { SkillsPanel } from "./SkillsPanel";

export function Skills() {
  return (
    <Stage id="skills" range={rangeOf("skills")} className="skills" labelledBy="skills-title">
      <h2 id="skills-title" className="label section-label">
        {ui.sections.skills}
      </h2>
      <SkillsPanel />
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

/** The handwritten signature. Drawn as a mask so any SVG takes the text colour. */
function Signature() {
  if (isMissing(identity.signature)) {
    return (
      <p className="label">
        {ui.signatureLabel} <Slot value={identity.signature} />
      </p>
    );
  }
  const mask = `url("${identity.signature}")`;
  return (
    <span
      className="signature"
      role="img"
      aria-label={`${ui.signatureLabel}: ${identity.name}`}
      style={{ maskImage: mask, WebkitMaskImage: mask }}
    />
  );
}

export function Contact() {
  const hasEmail = !isMissing(links.email);
  const mailto = hasEmail ? `mailto:${links.email}` : links.email;
  const headline = contact.headline.map((line) => (
    <span key={line} className="display contact-line">
      {line}{" "}
    </span>
  ));
  return (
    <Stage id="contact" range={rangeOf("contact")} className="contact" labelledBy="contact-title">
      <p className="label section-label">{ui.sections.contact}</p>
      <h2 id="contact-title" className="contact-title">
        <Magnetic>
          {hasEmail ? (
            <a className="contact-cta" href={mailto}>
              {headline}
            </a>
          ) : (
            headline
          )}
        </Magnetic>
      </h2>
      <div className="contact-body">
        <p className="body">
          <Slot value={contact.subLine} />
        </p>
        <p className="contact-copy">
          {hasEmail ? (
            <CopyEmail email={links.email} />
          ) : (
            <span className="label">
              {ui.contactLabels.copy} <Slot value={links.email} />
            </span>
          )}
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
        <GitHubPulse />
        <Signature />
      </div>
    </Stage>
  );
}
