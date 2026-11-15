import type { Metadata } from "next";
import { isMissing } from "@/components/dom/Slot";
import { identity, links, meta, skills } from "@/data/content";
import { siteUrl } from "@/lib/site";
import { OrbitLinks } from "@/components/dom/ContactExtras";
import { HeadlineKinetics } from "@/components/dom/HeadlineKinetics";
import { JourneyLights } from "@/components/dom/JourneyLights";
import { SkillLabels } from "@/components/dom/SkillLabels";
import { About, Beat, Hero } from "@/components/dom/sections/Intro";
import { Contact, Dark, Journey, Skills } from "@/components/dom/sections/Outro";
import { Projects } from "@/components/dom/sections/Projects";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/** Person schema for search engines. Only fields that have real values. */
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: identity.name,
  url: siteUrl,
  description: meta.description,
  affiliation: { "@type": "CollegeOrUniversity", name: identity.school },
  knowsAbout: skills.flatMap((cluster) => cluster.items).filter((item) => !isMissing(item)),
  sameAs: [links.github, links.linkedin].filter((link) => !isMissing(link)),
  ...(isMissing(links.email) ? {} : { email: `mailto:${links.email}` }),
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      <Hero />
      <HeadlineKinetics />
      <About />
      <Beat />
      <Projects />
      <Skills />
      <Journey />
      <Dark />
      <Contact />
      <SkillLabels />
      <JourneyLights />
      <OrbitLinks />
    </>
  );
}
