import { About, Beat, Hero } from "@/components/dom/sections/Intro";
import { Contact, Dark, Journey, Skills } from "@/components/dom/sections/Outro";
import { Projects } from "@/components/dom/sections/Projects";

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <Beat />
      <Projects />
      <Skills />
      <Journey />
      <Dark />
      <Contact />
    </>
  );
}
