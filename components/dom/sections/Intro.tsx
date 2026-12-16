import { achievements, certifications, identity, stats, ui } from "@/data/content";
import { rangeOf } from "@/lib/ranges";
import { isMissing, Slot } from "../Slot";
import { CountUp, Scramble } from "../TextEffects";
import { Stage } from "../Stage";

export function Hero() {
  return (
    <Stage id="top" range={rangeOf("hero")} className="hero" labelledBy="hero-title">
      <h1 id="hero-title" className="hero-title">
        <span className="label hero-kicker">
          {identity.name} <span aria-hidden="true">{"// "}</span>
          <span className="sr-only">: </span>
          {identity.role}
          <span className="sr-only">. </span>
        </span>
        {ui.heroHeadline.map((line) => (
          <span key={line} className="display hero-line">
            <span className="sr-only">{line} </span>
            <span aria-hidden="true">
              {Array.from(line).map((letter, i) => (
                <span key={i} data-letter="">
                  {letter}
                </span>
              ))}
            </span>
          </span>
        ))}
      </h1>
      <p className="label hero-meta">
        {identity.education}
        <span className="hero-status">{identity.lookingFor}</span>
      </p>
      <p className="label scroll-hint uni-only" aria-hidden="true">
        {ui.scrollHint}
      </p>
    </Stage>
  );
}

export function About() {
  return (
    <Stage id="about" range={rangeOf("about")} className="about" labelledBy="about-title">
      <h2 id="about-title" className="label section-label">
        {ui.sections.about}
      </h2>
      <div className="about-bio">
        <p className="body">
          {isMissing(identity.bio) ? <Slot value={identity.bio} /> : <Scramble text={identity.bio} />}
        </p>
        <dl className="facts">
          <div>
            <dt className="label">{ui.certificationLabel}</dt>
            {certifications.map((cert) => (
              <dd key={cert.name}>
                <Scramble text={cert.when ? `${cert.name} (${cert.when})` : cert.name} />
              </dd>
            ))}
          </div>
          <div>
            <dt className="label">{ui.achievementsLabel}</dt>
            {achievements.map((item) => (
              <dd key={item}>
                <Scramble text={item} />
              </dd>
            ))}
          </div>
          <div>
            <dt className="label">{ui.locationLabel}</dt>
            <dd>
              <Scramble text={identity.location} />
            </dd>
          </div>
        </dl>
      </div>
      <dl className="stats">
        {stats.map((stat) => (
          <div key={stat.label}>
            <dd className="display stat-value">
              <CountUp value={stat.value} />
            </dd>
            <dt className="label">{stat.label}</dt>
          </div>
        ))}
      </dl>
    </Stage>
  );
}

/** The almost-empty moment: one line of type on black. */
export function Beat() {
  return (
    <Stage as="div" range={rangeOf("beat")} className="beat">
      <p className="display beat-line">
        <span className="rise">
          <Slot value={identity.oneLiner} />
        </span>
      </p>
    </Stage>
  );
}
