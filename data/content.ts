// GENERATED FROM docs/CONTENT.md. That file is the single source of truth.
// Every fact comes from Sanjay's resumes (Desktop/rsumes), his GitHub
// repositories and the READMEs and reports of his projects, with his approval.
// Nothing here is invented. A field that is null has no source yet and is not
// shown; "[ADD]" still renders as a visible placeholder (components/dom/Slot.tsx).

export const ADD = "[ADD]";

export const identity = {
  name: "R Sanjay",
  role: "AI/ML and software engineering student",
  education: "B.Tech Computer Science & Engineering, VIT Vellore, graduating May 2028",
  location: "Vellore / Chennai, India (IST)",
  oneLiner: "I'm learning AI/ML to become an AI engineer, and I learn it by building systems that measure themselves.",
  bio: "I'm a pre-final-year B.Tech Computer Science student at VIT Vellore (CGPA 8.59), graduating in May 2028. I build AI and software systems end to end and test them honestly: an AI agent that fixes failing CI builds and proves each fix, a credit-risk model calibrated to real default rates, and a compiler that checks what an LLM writes.",
  /** What Sanjay is looking for (his words, 2026-12-16). */
  lookingFor: "Looking for a Summer 2027 internship in AI/ML or software engineering",
  currentlyLearning: "AI/ML, on the way to becoming an AI engineer",
  /** Used for structured data; taken from the education line above. */
  school: "VIT Vellore",
  /** Path to a handwritten signature SVG in /public, e.g. "/signature.svg". Null: none yet, not shown. */
  signature: null as string | null,
};

export interface Certification {
  name: string;
  issuer: string;
  /** When it was earned, if known. */
  when: string | null;
}

export const certifications: Certification[] = [
  { name: "OCI 2025 Certified Generative AI Professional", issuer: "Oracle", when: "Aug 2026" },
  { name: "Machine Learning Specialization", issuer: "DeepLearning.AI & Stanford Online", when: "Aug 2026" },
  { name: "OCI 2025 Certified AI Foundations Associate", issuer: "Oracle", when: null },
  { name: "AWS Certified Cloud Practitioner", issuer: "Amazon Web Services", when: null },
];

/** From the resumes. Only specific, checkable claims. */
export const achievements = ["200+ LeetCode problems, focused on data structures and algorithms"];

/** Smaller public work, listed in recruiter mode under the projects. */
export const moreWork = [
  {
    name: "F.R.I.D.A.Y.",
    what: "An offline voice assistant: Faster-Whisper listens, Qwen3 8B on Ollama answers, Piper speaks, all on the device.",
    href: "https://github.com/sanjay7978/voice-assistant",
  },
  {
    name: "FitMart",
    what: "A full-stack MERN fitness store with an admin dashboard, Razorpay payments and a workout tracker, live on Vercel.",
    href: "https://fitmart-omega.vercel.app",
  },
];

export const links = {
  github: "https://github.com/sanjay7978",
  linkedin: "https://www.linkedin.com/in/r-sanjay-561805374/",
  email: "repakasanju2006@gmail.com",
  resume: "/resume.pdf",
};

export interface SkillCluster {
  id: string;
  name: string;
  items: string[];
}

// Only skills shown by a project or a certification. Names match the
// projects' tech lists exactly, so the graph can link them.
export const skills: SkillCluster[] = [
  { id: "ai", name: "AI/ML", items: ["Python", "scikit-learn", "XGBoost", "SHAP", "Ollama", "Gemini", "Groq"] },
  { id: "web", name: "Web", items: ["TypeScript", "React", "Next.js", "FastAPI"] },
  { id: "data", name: "Data", items: ["PostgreSQL", "pandas"] },
  { id: "cloud", name: "Cloud/DevOps", items: ["Docker", "GitHub Actions", "AWS", "OCI"] },
  { id: "sys", name: "Systems", items: ["C++17", "UDP sockets", "Linux"] },
];

const namedSkillCount = skills.reduce((n, c) => n + c.items.filter((i) => i !== ADD).length, 0);

import { projects } from "./projects";

export { projects, type Project } from "./projects";

export const stats = [
  { label: "Projects", value: projects.length },
  { label: "Certifications", value: certifications.length },
  { label: "Tech stack", value: namedSkillCount },
];

export const journey = [
  { when: "Jul 2024", what: "Joined B.Tech CSE at VIT Vellore" },
  { when: "Jun 2026", what: "Started DevPulse, now live on Vercel" },
  { when: "Aug 2026", what: "Oracle OCI Generative AI Professional and the Machine Learning Specialization" },
  { when: "Sep 2026", what: "Started the Credit Risk Engine and the Kernel Log Analyzer" },
  { when: "Oct 2026", what: "Built Kelvin with a team of three, UDP AI Transfer and Smart Router" },
  { when: "Nov 2026", what: "Built CI Doctor, an AI agent that fixes failing CI builds" },
  { when: "Summer 2027", what: "Next: an internship in AI/ML or software engineering" },
  { when: "May 2028", what: "Graduation (upcoming)" },
];

export const contact = {
  headline: ["Let's build", "something"],
  subLine: "Looking for a Summer 2027 internship in AI/ML or software engineering. The fastest way to reach me is email.",
};

/** Interface copy. Kept here so components hold no strings of their own. */
export const ui = {
  heroHeadline: ["Building", "Intelligent", "Systems"],
  scrollHint: "Scroll",
  skipToProjects: "Skip to projects",
  toPlain: "Skip / Recruiter mode",
  toUniverse: "Enter the universe",
  soundOn: "Sound on",
  soundOff: "Sound off",
  coords: "12.97°N 79.15°E",
  timezoneLabel: "IST",
  sections: {
    about: "About",
    projects: "Projects",
    skills: "Skills",
    journey: "Journey",
    contact: "Contact",
  },
  sceneLabels: {
    hero: "Signal",
    about: "Inside",
    beat: "Drift",
    projects: "Systems",
    skills: "Graph",
    journey: "Beam",
    dark: "Approach",
    contact: "Singularity",
  },
  project: {
    problem: "Problem",
    solution: "Solution",
    results: "Results",
    tech: "Tech",
    hardestBug: "Hardest problem",
    differently: "What I'd do differently",
    github: "GitHub",
    live: "Live",
    media: "Screenshot",
    open: "Open project",
    back: "Back to projects",
    next: "Next project",
    enter: "Enter",
  },
  cursor: {
    drag: "Drag",
  },
  contactLabels: {
    github: "GitHub",
    linkedin: "LinkedIn",
    email: "Email",
    resume: "Resume",
    learning: "Currently learning",
    copy: "Copy email",
    copied: "Copied",
  },
  hud: { node: "NODE", stack: "Stack" },
  skills: {
    usedIn: "Used in",
    none: "No project lists this skill yet.",
    hint: "Pick a skill to see where it was used.",
    drag: "Drag",
  },
  signatureLabel: "Signature",
  awayTitle: "come back to the universe \u21BA",
  consoleGreeting: {
    title: "R SANJAY // SIGNAL ACQUIRED",
    body: "You opened the console, so you are my kind of visitor. Type \"sanjay\" anywhere on the page.",
  },
  pulse: {
    label: "GitHub pulse",
    last: "Last public activity",
    count: "events in the last 30 days",
    chartAlt: "Public GitHub activity per day over the last 30 days",
    nodeNote: "The front trace beside this page is my real public GitHub activity over the last 30 days.",
  },
  lost: {
    code: "ERR_404 // NO SIGNAL",
    title: ["Lost in", "space"],
    body: "Nothing orbits at this address.",
    position: "Last known position",
    home: "Back to the start",
    projects: "See the projects",
    metaTitle: "404 · Lost in space",
  },
  og: { alt: "R Sanjay: a white ring with an ember core on black, the mark of the portfolio." },
  certificationLabel: "Certifications",
  achievementsLabel: "Achievements",
  moreWork: { title: "More on GitHub", all: "All public repositories" },
  locationLabel: "Location",
};

export const meta = {
  title: `${identity.name} · ${identity.role}`,
  description: `${identity.name}. ${identity.education}. ${identity.role}. ${identity.lookingFor}.`,
};
