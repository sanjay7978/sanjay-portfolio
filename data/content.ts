// GENERATED FROM docs/CONTENT.md. That file is the single source of truth.
// Three projects (Credit Risk Engine, DevPulse, CDC Mail Tracker) take their
// text and numbers from their own repository READMEs, with Sanjay's approval.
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
  /** Headline numbers, each with what it measures. Only measured values. */
  metrics?: { value: string; label: string }[];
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
    oneLiner:
      "Scores a loan application, calibrates the probability of default, explains what drove it, applies a versioned policy, and keeps every decision on an audit record.",
    problem:
      "Credit models often fail in two ways. They are opaque: a gradient-boosted model gives a score with no auditable reason. They are also miscalibrated: a raw score of 0.66 does not mean a 66% chance of default.",
    solution:
      "The engine treats the steps of a credit decision as separate, testable parts. An XGBoost classifier ranks the applicant. Platt scaling, fitted on validation data only, turns the score into a calibrated probability of default. TreeSHAP and reason codes explain it. A versioned decision policy returns approve, manual review or reject, and a PostgreSQL ledger records which model and policy made each decision.",
    results:
      "On an untouched test split of 46,127 applications, the Brier score fell from 0.219 to 0.072 after calibration, expected calibration error is 0.0037, and the mean predicted default rate (8.02%) matches the observed rate (8.07%). A challenger model with credit history lifts ROC-AUC from 0.681 to 0.731; it runs in shadow and is not promoted yet.",
    metrics: [
      { value: "\u221267%", label: "Brier score after calibration" },
      { value: "0.0037", label: "Expected calibration error" },
      { value: "0.681 \u2192 0.731", label: "ROC-AUC, champion to challenger" },
      { value: "431", label: "Tests passing" },
    ],
    tech: ["Python 3.12", "XGBoost", "FastAPI", "PostgreSQL 16", "React 19"],
    github: "https://github.com/sanjay7978/credit-risk-engine",
    live: "https://credit-risk-web-23vi.onrender.com",
    hardestBug: ADD,
    differently: ADD,
    media: "/projects/credit-risk-engine.webp",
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
    oneLiner: "Turns a public GitHub profile into a structured, evidence-based developer report.",
    problem: ADD,
    solution:
      "Enter a GitHub username and DevPulse produces a recruiter-ready report. Its 0 to 100 score is deterministic and rule-based, with evidence for every point and no LLM involved in the number. Technologies are detected from code (dependencies, config files, CI workflows), not from README mentions. Forks, tutorial clones and bulk uploads are discounted, with the reason shown. In the AI insights, every strength cites the repositories that support it.",
    results: "437 unit tests and 91 end-to-end tests run in CI on every push.",
    metrics: [
      { value: "0\u2013100", label: "Rule-based score, evidence for every point" },
      { value: "437", label: "Unit tests" },
      { value: "91", label: "End-to-end tests" },
    ],
    tech: [
      "Next.js 15",
      "React 19",
      "TypeScript 5",
      "Tailwind CSS 4",
      "PostgreSQL (Neon)",
      "Prisma 6",
      "GitHub GraphQL API",
      "Google Gemini",
      "Vitest",
      "Playwright",
    ],
    github: "https://github.com/sanjay7978/DEV-PULSE",
    live: "https://dev-pulse-alpha-nine.vercel.app",
    hardestBug: ADD,
    differently: ADD,
    media: "/projects/devpulse.webp",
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
    solution:
      "The site reads CDC placement mails from a central inbox, extracts the details with AI, checks each student's eligibility (with the exact reason when they don't qualify), and shows a personal dashboard with deadlines, reminders and application tracking. Students never give the site access to their own Gmail.",
    results:
      "The interface, the working core and deadline alerts are built. It needs API keys to go live.",
    tech: ["Next.js", "FastAPI", "Supabase (Postgres)", "Gmail API", "Gemini, Groq fallback", "Telegram bot", "Web Push"],
    github: "https://github.com/sanjay7978/CDC-Placement-mail-Tracker",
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
  certificationLabel: "Certification",
  locationLabel: "Location",
};

export const meta = {
  title: `${identity.name} · ${identity.role}`,
  description: `${identity.name}. ${identity.education}. ${identity.role}.`,
};
