// The seven projects. Part of data/content.ts (split to stay under 300 lines);
// generated from docs/CONTENT.md like the rest. Facts come from each
// project's README, reports and docs. Null means not documented yet: not shown.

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
  /** Null: no public link; not shown. */
  github: string | null;
  live: string | null;
  /** Null: nothing documented yet; the section is not shown. */
  hardestBug: string | null;
  differently: string | null;
  media: string | null;
  /** Art direction for the 3D node (not shown as copy). */
  node: string;
}

export const projects: Project[] = [
  {
    slug: "credit-risk-engine",
    name: "Credit Risk Engine",
    oneLiner:
      "Scores a loan application, calibrates the probability of default, explains what drove it, applies a versioned policy, and keeps every decision on an audit record.",
    problem:
      "Credit models often fail in two ways. They are opaque: a gradient-boosted model gives a score with no auditable reason. They are also miscalibrated: a raw score of 0.66 does not mean a 66% chance of default.",
    solution:
      "The engine treats the steps of a credit decision as separate, testable parts. An XGBoost classifier ranks the applicant and beats a logistic-regression baseline (ROC-AUC 0.681 against 0.657). Platt scaling, fitted on validation data only, turns the score into a calibrated probability of default. TreeSHAP and reason codes explain it. A versioned decision policy returns approve, manual review or reject, and a PostgreSQL ledger records which model and policy made each decision. Fairness and drift are monitored with subgroup metrics, disparate-impact analysis and the Population Stability Index.",
    results:
      "On an untouched test split of 46,127 applications, the Brier score fell from 0.219 to 0.072 after calibration, expected calibration error is 0.0037, and the mean predicted default rate (8.02%) matches the observed rate (8.07%). A challenger model with 15 credit-history features under monotonic constraints lifts ROC-AUC from 0.681 to 0.731; it runs in shadow behind 5 automated promotion checks and is not promoted yet. The service runs live on Render as a Dockerized FastAPI app, and its drift monitor flags a simulated income and credit shock (PSI 0.59 against a 0.0002 baseline).",
    metrics: [
      { value: "\u221267%", label: "Brier score after calibration" },
      { value: "0.0037", label: "Expected calibration error" },
      { value: "0.681 \u2192 0.731", label: "ROC-AUC, champion to challenger" },
      { value: "431", label: "Tests passing" },
    ],
    tech: ["Python", "XGBoost", "SHAP", "FastAPI", "PostgreSQL", "React", "Docker"],
    github: "https://github.com/sanjay7978/credit-risk-engine",
    live: "https://credit-risk-web-23vi.onrender.com",
    hardestBug:
      "Weighting the rare defaults so XGBoost would learn them made it rank applicants well but broke its probabilities: the raw Brier score was 0.219. Re-fitting the scores with Platt scaling on the validation split's log-odds, never the test split, brought it to 0.072, and the mean predicted default rate now matches the observed one.",
    differently:
      "Train on real bureau data. Home Credit is a public proxy dataset with no currency, and the 10% and 20% approve and review thresholds are illustrative settings, not an approved credit policy.",
    media: "/projects/credit-risk-engine.webp",
    node: "a crystalline structure whose fractures show risk",
  },
  {
    slug: "devpulse",
    name: "DevPulse AI",
    oneLiner: "Turns a public GitHub profile into a structured, evidence-based developer report.",
    problem:
      "A GitHub profile is hard to judge quickly: forks, tutorial clones and keywords in READMEs make a profile look stronger than the code behind it.",
    solution:
      "Enter a GitHub username and DevPulse produces a recruiter-ready report. Its 0 to 100 score is deterministic and rule-based, with evidence for every point and no LLM involved in the number. Technologies are detected from code (dependencies, config files, CI workflows), not from README mentions. Forks, tutorial clones and bulk uploads are discounted, with the reason shown. In the AI insights, every strength cites the repositories that support it. A responsive React and Tailwind CSS dashboard shows the repository overview, the score breakdown and the insights.",
    results:
      "Live on Vercel. Across an 8-profile evaluation (median 14.1 s per report) it made 0 ungrounded technology claims: LLM output is validated against a schema and any claim not backed by detected code is dropped. An LLM eval harness raised resume skill-extraction precision from 84% to 98% and cut prompt-injected skills from 4 to 0. 600+ Vitest and 200+ Playwright tests run in CI.",
    metrics: [
      { value: "0", label: "Ungrounded technology claims in an 8-profile eval" },
      { value: "84 \u2192 98%", label: "Skill-extraction precision" },
      { value: "4 \u2192 0", label: "Prompt-injected skills" },
      { value: "800+", label: "Unit and end-to-end tests" },
    ],
    tech: ["Next.js", "React", "TypeScript", "Tailwind CSS", "PostgreSQL", "Prisma", "Gemini", "Vitest", "Playwright"],
    github: "https://github.com/sanjay7978/DEV-PULSE",
    live: "https://dev-pulse-alpha-nine.vercel.app",
    hardestBug:
      "Reading a whole profile from GitHub took about 120 REST calls and 300 raw file fetches per analysis. Rewriting the reads on GitHub\u2019s GraphQL API brought it down to 5 requests, and analyses are cached in Postgres.",
    differently: "Re-analyse stale reports in the background, so a saved report keeps up with the profile instead of staying as it was.",
    media: "/projects/devpulse.webp",
    node: "a heartbeat/commit-pulse waveform",
  },
  {
    slug: "ci-doctor",
    name: "CI Doctor",
    oneLiner:
      "A free, self-hosted AI agent that fixes failing GitHub Actions builds and proves each fix works before it opens a pull request.",
    problem:
      "When CI fails, someone has to read the log, reproduce the failure and patch it. Paid tools such as Copilot, Cursor and Devin do this; free ones rarely say how often they succeed, or whether the model “fixed” a build by tampering with its tests.",
    solution:
      "CI Doctor trims the failed run’s log to the failing error, classifies it, reproduces the failure in a Docker sandbox and asks an LLM (Gemini, Groq, or a local model through Ollama) for a patch. It then reruns the failing step and the full test suite. A passing patch becomes a pull request that states the cause and the verification; a failing one feeds its new error back, up to three attempts; any patch that deletes, skips or weakens tests is rejected. It never merges by itself. It ships as a reusable GitHub Action (v1.1) and a CLI.",
    results:
      "On JetBrains’ Long Code Arena CI-repair benchmark it fixed 13 of the 20 failures it could reproduce (65%), with a 0% cheat rate. A verified fix PR takes a median 88 s, and 9 of 10 LLM fixes land on the first attempt. It is reliable on mechanical failures (13 of 15 lint and format failures) and not yet on logic bugs (0 of 2 test failures).",
    metrics: [
      { value: "65%", label: "Reproduced CI failures fixed (13 of 20)" },
      { value: "0%", label: "Patches that tampered with tests" },
      { value: "88 s", label: "Median time to a verified fix PR" },
      { value: "1.1", label: "LLM attempts per fix" },
    ],
    tech: ["Python", "Docker", "GitHub Actions", "Gemini", "Groq", "Ollama"],
    github: "https://github.com/sanjay7978/ci-doctor",
    live: null,
    hardestBug:
      "Getting the benchmark to fail the way it originally did. Error fingerprinting did not handle formatter output, and old commits installed today’s packages, which broke them in new ways. Fixing the fingerprinting and pinning every dependency to its commit’s date raised the verified fixes from 9 to 13.",
    differently: null,
    media: "/projects/ci-doctor.webp",
    node: "failing builds caught by a net and sent back repaired",
  },
  {
    slug: "smart-router",
    name: "Smart Router",
    oneLiner: "A learned router that sends each question to the cheapest LLM tier likely to answer it correctly.",
    problem:
      "Sending every question to the largest model wastes money on easy questions; sending everything to the smallest fails the hard ones. A router has to predict, per question, which model is good enough.",
    solution:
      "Three Qwen3 models (0.6B, 4B and 8B, run with Ollama) answered 1,200 benchmark questions from GSM8K, ARC, TriviaQA and BoolQ, so any router can be scored without new model calls. Questions are embedded with MiniLM. The routers are calibrated classifiers per tier, LinUCB and Thompson-sampling bandits, and a cascade that escalates when confidence is low; each picks the tier that maximises the chance of a correct answer minus a cost penalty. Thumbs-up and thumbs-down feedback updates the router live.",
    results:
      "On a 360-question test split, the oracle shows what is possible: 79.2% accuracy at 38% of the large model\u2019s cost. The routers are calibrated (expected calibration error 0.034 to 0.047 per tier) and decide in 11.2 ms, but none beats simply always using the large model yet: the best reaches 61.1% against its 62.8%. Against the policy that logged the data, a learned bandit router does win (0.376 against 0.346 value), checked with IPS, SNIPS and doubly robust estimators.",
    metrics: [
      { value: "79.2%", label: "Oracle accuracy at 38% of the large model\u2019s cost" },
      { value: "\u22640.047", label: "Calibration error per tier" },
      { value: "11.2 ms", label: "Routing decision per question" },
    ],
    tech: ["Python", "Ollama", "scikit-learn", "FastAPI", "React"],
    github: null,
    live: null,
    hardestBug:
      "Transfer to unseen question types. Trained on three skills and tested on the fourth, the router matched the large model on ARC and BoolQ but fell short on GSM8K math (56.7% against 61.0%).",
    differently:
      "Price real models instead of the 1, 4 and 10 cost units, and mix model families: three sizes of Qwen3 may share the same blind spots.",
    media: "/projects/smart-router.webp",
    node: "branching light paths that choose a route",
  },
  {
    slug: "kelvin",
    name: "Kelvin",
    oneLiner:
      "A hand-written C++17 compiler that turns IoT automation rules, written in its own language or in plain English, into checked code for C, Arduino, Python and JavaScript.",
    problem:
      "Programming a smart device means writing C by hand, even for a rule as simple as \u201cif it\u2019s hotter than 30 and the door is open, turn on the fan\u201d. And when an LLM writes the rule from English, nothing checks that the code means what was asked.",
    solution:
      "A team of three; my part is the lexer, the parser, the syntax tree, the grammar analysis and the web Studio. All seven compiler phases are written from scratch, with no Lex, Yacc or compiler libraries: a 17-state DFA lexer, an LL(1) recursive-descent parser, semantic analysis, three-address code, an optimizer driven by liveness and available-expressions analysis, and code generation for four targets. Rule analysis finds logic bugs, not just syntax errors: impossible or always-true conditions, dead branches, and two rules fighting over the same device. English goes to a local model (Ollama), Groq or Gemini, and the compiler checks the draft for compilation and meaning, with one guided repair and an offline fallback.",
    results:
      "On 30 English rules, each judged by whether its compiled program behaves like a hand-written reference, the checked pipeline is right 96.7% of the time against 90.0% for the unchecked LLM, and 100% of its outputs compile. The grammar has 61 productions and 0 LL(1) conflicts, the optimizer shrinks the example program from 21 to 10 instructions, examples compile in under 1 ms, and 145 tests pass.",
    metrics: [
      { value: "0", label: "LL(1) conflicts in 61 grammar productions" },
      { value: "17", label: "States in the hand-written lexer DFA" },
      { value: "90.0 \u2192 96.7%", label: "English rules that behave correctly, unchecked LLM to the checked pipeline" },
      { value: "145", label: "Tests passing" },
    ],
    tech: ["C++17", "Python", "JavaScript", "Ollama", "Gemini", "Groq"],
    github: "https://github.com/sanjay7978/ai-iot-dsl-compiler",
    live: null,
    hardestBug:
      "Keeping the grammar LL(1). A condition like (temperature > 30) and arithmetic like (a + b) both start with a bracket, so separate grammars for them would need more than one token of lookahead. Conditions and arithmetic share one expression grammar, the way C does, and semantic analysis decides what is a number, a state or a truth value. The computed LL(1) table proves it: no cell holds two productions.",
    differently: null,
    media: "/projects/kelvin.webp",
    node: "one sentence splitting into four streams of code",
  },
  {
    slug: "kernel-log-analyzer",
    name: "Kernel Log Analyzer",
    oneLiner:
      "Reads a Linux kernel log and names the probable root cause, the subsystem and the severity, with a small LLM running on the device.",
    problem:
      "Kernel logs (dmesg, journalctl -k) are long and noisy. When memory runs out, a storage controller resets or a driver locks up, finding the cause during an incident takes deep kernel knowledge.",
    solution:
      "A pipeline that loads a log from a file, a paste or live collection, strips noise, fits it into the model\u2019s context and asks Qwen3 8B, running locally through Ollama, for a root cause, subsystem, severity, evidence and fixes as validated JSON. After the answer, every quoted evidence line is looked up in the log, and any command that could change the system is flagged for review. It runs as a Gradio web app or a CLI, and no data leaves the machine.",
    results:
      "Runs fully offline on qwen3:8b (about 7.8 GB of memory with a 16K context). 86 tests cover loading, preprocessing, prompts, parsing, the web app and live collection.",
    tech: ["Python", "Ollama", "Linux", "Gradio"],
    github: "https://github.com/sanjay7978/kernel-log-root-cause-analyzer",
    live: null,
    hardestBug:
      "Ollama reads only about half of the context window as prompt and silently drops the middle of a longer one, which removed the instructions at the top. The analyzer now fits the log into the budget before sending: the instructions and schema are never cut, lines around warnings and errors are kept, the earliest and latest events are favoured, and every gap is marked.",
    differently:
      "Build a labelled set of incidents, so the root cause is scored automatically. Today the evaluation checks evidence and subsystem, and a person judges the root cause.",
    media: null,
    node: "scanning radar pulses and intruder blips",
  },
  {
    slug: "udp-ai-transfer",
    name: "UDP AI Transfer",
    oneLiner: "Reliable file transfer over plain UDP, with a machine-learned retransmission timeout tested against TCP\u2019s formula.",
    problem:
      "TCP chooses its retransmission timeout with a fixed formula (RFC 6298). Can a model that learns from round-trip times choose better ones, and does a better prediction make a better protocol?",
    solution:
      "A reliability layer on UDP sockets: a Selective Repeat sliding window, per-packet timers, cumulative and selective ACKs, CRC-32 per packet and SHA-256 per file. A Random Forest, and later a recalibrated quantile-boosting model, predicts near-future round-trip times behind a safety policy that falls back to the formula. A deterministic proxy adds delay, jitter, loss, duplication, reordering and corruption, so every strategy faces the same network.",
    results:
      "420 transfers of 1 MiB across 7 network profiles, all SHA-256 verified. Averaged over the six lossy networks, the learned timeout combined with RACK loss detection is the only strategy both faster (+4.3% goodput) and less wasteful (0.88\u00d7 the unnecessary resends) than TCP\u2019s formula. Wilcoxon tests on paired trials back the comparison, and 136 tests cover the protocol.",
    metrics: [
      { value: "420", label: "Transfers, every file SHA-256 verified" },
      { value: "+4.3%", label: "Goodput against RFC 6298" },
      { value: "0.88\u00d7", label: "Unnecessary resends against RFC 6298" },
      { value: "136", label: "Tests" },
    ],
    tech: ["Python", "UDP sockets", "scikit-learn", "pandas"],
    github: null,
    live: null,
    hardestBug:
      "The timeout backoff compared levels instead of epochs, so a packet resent during an earlier backoff could push the timeout up again after it had been reset. On a 50 ms path it climbed to 1.9 s and a 3 MB transfer took 22 s. Logging the timeout trace exposed it; switching to epochs brought loss recovery from 460 ms to about 60 ms and the transfer to 4.3 s, and a regression test now guards it.",
    differently:
      "Evaluate in a closed loop from the start. Offline, the learned timeout was more accurate than the formula (5.7 against 10.0 ms error), yet online it caused more unnecessary resends: one short timeout during a slow period fires dozens of retransmissions at once.",
    media: "/projects/udp-ai-transfer.webp",
    node: "packets flying between twin nodes, some lost and retransmitted",
  },
];
