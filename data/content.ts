// GENERATED FROM docs/CONTENT.md. That file is the single source of truth.
// Nothing here is invented. "[ADD]" marks a value Sanjay has not supplied yet;
// it is rendered as a visible placeholder (see components/dom/Slot.tsx).

export const ADD = "[ADD]";

export const identity = {
  name: "R Sanjay",
  role: "Aspiring AI Engineer / Data Scientist",
  education: "B.Tech Computer Science & Engineering, VIT Vellore, graduating May 2028",
  location: "Vellore / Chennai, India (IST)",
  oneLiner: ADD,
  bio: ADD,
  currentlyLearning: ADD,
  personal: ADD,
  /** Used for structured data; taken from the education line above. */
  school: "VIT Vellore",
  /** Path to a handwritten signature SVG in /public, e.g. "/signature.svg". */
  signature: "[ADD signature SVG]",
};

export const certification = {
  name: "Oracle Cloud Infrastructure 2025 Certified Generative AI Professional",
  year: "2025",
  verifyUrl: ADD,
};

export const links = {
  github: "https://github.com/sanjay7978",
  linkedin: ADD,
  email: ADD,
  resume: ADD,
};

export interface SkillCluster {
  id: string;
  name: string;
  items: string[];
}

export const skills: SkillCluster[] = [
  { id: "ai", name: "AI/ML", items: ["Python", "Machine Learning", "Scikit-learn", "PyTorch", "LLMs", ADD] },
  { id: "web", name: "Web", items: ["React", "Next.js", "Node.js", ADD] },
  { id: "data", name: "Data", items: ["Postgres", ADD] },
  { id: "cloud", name: "Cloud/DevOps", items: ["Docker", "AWS", "OCI", ADD] },
  { id: "net", name: "Networking", items: ["UDP/sockets", "packet analysis", ADD] },
];

const namedSkillCount = skills.reduce((n, c) => n + c.items.filter((i) => i !== ADD).length, 0);

export interface Project {
  slug: string;
  name: string;
  oneLiner: string;
  problem: string;
  solution: string;
  results: string;
  tech: string[];
  github: string;
  live: string | null;
  hardestBug: string;
  differently: string;
  media: string;
  /** Art direction for the 3D node (not shown as copy). */
  node: string;
}

export const projects: Project[] = [
  {
    slug: "smart-router",
    name: "Smart Router",
    oneLiner: "A learned router that sends each question to the cheapest LLM tier capable of answering it.",
    problem: ADD,
    solution: `Built entirely with free tools. ${ADD}`,
    results: ADD,
    tech: [ADD],
    github: ADD,
    live: ADD,
    hardestBug: ADD,
    differently: ADD,
    media: ADD,
    node: "branching light paths that choose a route",
  },
  {
    slug: "credit-risk-engine",
    name: "Credit Risk Engine",
    oneLiner: "Credit risk prediction with a website, API and Postgres, deployed live.",
    problem: ADD,
    solution: ADD,
    results: ADD,
    tech: [ADD, "Postgres"],
    github: ADD,
    live: ADD,
    hardestBug: ADD,
    differently: ADD,
    media: ADD,
    node: "a crystalline structure whose fractures show risk",
  },
  {
    slug: "udp-ai-transfer",
    name: "udp_ai_transfer",
    oneLiner: "Reliable file transfer over UDP with an ML-predicted retransmission timeout.",
    problem: ADD,
    solution: ADD,
    results: ADD,
    tech: [ADD],
    github: ADD,
    live: null,
    hardestBug: ADD,
    differently: ADD,
    media: ADD,
    node: "packets flying between twin nodes, some lost and retransmitted",
  },
  {
    slug: "nids",
    name: "NIDS: Network Intrusion Detection System",
    oneLiner: ADD,
    problem: ADD,
    solution: ADD,
    results: ADD,
    tech: [ADD],
    github: ADD,
    live: null,
    hardestBug: ADD,
    differently: ADD,
    media: ADD,
    node: "scanning radar pulses and intruder blips",
  },
  {
    slug: "devpulse",
    name: "DevPulse",
    oneLiner: `Developer analytics. ${ADD}`,
    problem: ADD,
    solution: ADD,
    results: ADD,
    tech: [ADD],
    github: "https://github.com/sanjay7978/DEV-PULSE",
    live: ADD,
    hardestBug: ADD,
    differently: ADD,
    media: ADD,
    node: "a heartbeat/commit-pulse waveform",
  },
  {
    slug: "power-splitter",
    name: "Power Splitter (India Edition)",
    oneLiner: "NILM that splits home electricity use by appliance.",
    problem: ADD,
    solution: ADD,
    results: ADD,
    tech: [ADD],
    github: ADD,
    live: null,
    hardestBug: ADD,
    differently: ADD,
    media: ADD,
    node: "one energy stream splitting into appliance streams",
  },
  {
    slug: "cdc-mail-tracker",
    name: "CDC Mail Tracker",
    oneLiner: "Helps VIT students never miss placement (CDC) mails and drives.",
    problem: ADD,
    solution: ADD,
    results: ADD,
    tech: [ADD],
    github: ADD,
    live: ADD,
    hardestBug: ADD,
    differently: ADD,
    media: ADD,
    node: "orbiting envelopes caught by a net",
  },
];

export const stats = [
  { label: "Projects", value: projects.length },
  { label: "Certifications", value: 1 },
  // CONTENT.md: "[ADD count, or Claude can count from the skills list]". Counted.
  { label: "Tech stack", value: namedSkillCount },
];

export const journey = [
  { when: ADD, what: "Joined B.Tech CSE at VIT Vellore" },
  { when: "2025", what: "Oracle OCI 2025 Certified Generative AI Professional" },
  { when: ADD, what: "Each project shipped" },
  { when: "May 2028", what: "Graduation (upcoming)" },
  { when: ADD, what: `Other milestones: ${ADD}` },
];

export const contact = {
  headline: ["Let's build", "something"],
  subLine: ADD,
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
    hardestBug: "Hardest bug I hit",
    differently: "What I'd do differently",
    github: "GitHub",
    live: "Live",
    media: "Screenshot",
    open: "Open project",
    back: "Back to projects",
    next: "Next project",
    enter: "Enter",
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
  certificationLabel: "Certification",
  locationLabel: "Location",
};

export const meta = {
  title: `${identity.name} · ${identity.role}`,
  description: `${identity.name}. ${identity.education}. ${identity.role}.`,
};
