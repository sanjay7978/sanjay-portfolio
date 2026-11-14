import { OrbitLinks } from "@/components/dom/ContactExtras";
import { HeadlineKinetics } from "@/components/dom/HeadlineKinetics";
import { JourneyLights } from "@/components/dom/JourneyLights";
import { SkillLabels } from "@/components/dom/SkillLabels";
import { About, Beat, Hero } from "@/components/dom/sections/Intro";
import { Contact, Dark, Journey, Skills } from "@/components/dom/sections/Outro";
import { Projects } from "@/components/dom/sections/Projects";

export default function Home() {
  return (
    <>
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
