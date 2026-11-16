# CONTENT.md: Single source of truth for site content

> Sanjay: fill every `[ADD]`. Real numbers, links and stories are what make the site feel human-made.
> Claude Code: generate `data/content.ts` from this file. Never invent facts or metrics; keep `[ADD]` visible as placeholders.

## Identity
- **Name:** R Sanjay
- **Role line:** Aspiring AI Engineer / Data Scientist
- **Education:** B.Tech Computer Science & Engineering, VIT Vellore, graduating May 2028
- **Location:** Vellore / Chennai, India (IST)
- **One-liner (my voice):** [ADD, e.g. "I build systems that decide things, then make them cheaper, faster, and honest about it."]
- **Short bio (2–3 sentences, first person):** [ADD]
- **Currently learning:** [ADD]
- **Something personal / a strong opinion:** [ADD, e.g. a hot take on AI, a hobby, where I'm from]

## Certification
- Oracle Cloud Infrastructure 2025 Certified Generative AI Professional (2025). Verification link: [ADD]

## Links
- GitHub: https://github.com/sanjay7978
- LinkedIn: [ADD]
- Email: [ADD]
- Resume PDF: [ADD, put the file at /public/resume.pdf]

## Stats (for the counter)
- Projects: 7
- Certifications: 1
- Tech stack size: [ADD count, or Claude can count from the skills list]

## Skills (for the force graph; group into clusters)
- **AI/ML:** Python, Machine Learning, Scikit-learn, PyTorch, LLMs, [ADD]
- **Web:** React, Next.js, Node.js, [ADD]
- **Data:** Postgres, [ADD]
- **Cloud/DevOps:** Docker, AWS, OCI, [ADD]
- **Networking:** UDP/sockets, packet analysis, [ADD]
- Connections (which skills link together): [optional, Claude can infer from the projects]

## Projects
For each project: summary, problem → solution → results, tech, links, a metric, the hardest bug, what I'd do differently, and media. Fill what you can; leave `[ADD]` where you can't.

### 1. Smart Router
- **One-liner:** A learned router that sends each question to the cheapest LLM tier capable of answering it.
- **Problem:** [ADD]
- **Solution:** Built entirely with free tools. [ADD details]
- **Results / metric:** [ADD, e.g. % cost saved vs always using the largest model, routing accuracy]
- **Tech:** [ADD]
- **Links:** GitHub [ADD] · Live [ADD]
- **Hardest bug:** [ADD]
- **What I'd do differently:** [ADD]
- **Media:** [ADD screenshot/video path]
- **Node personality:** branching light paths that choose a route

### 2. Credit Risk Engine
- **One-liner:** Credit risk prediction with a website, API and Postgres, deployed live.
- **Problem:** [ADD]
- **Solution:** [ADD]
- **Results / metric:** [ADD, e.g. AUC / F1, API latency]
- **Tech:** [ADD] · Postgres
- **Links:** GitHub [ADD] · Live [ADD]
- **Hardest bug:** [ADD]
- **What I'd do differently:** [ADD]
- **Media:** [ADD]
- **Node personality:** a crystalline structure whose fractures show risk

### 3. udp_ai_transfer
- **One-liner:** Reliable file transfer over UDP with an ML-predicted retransmission timeout.
- **Problem:** [ADD]
- **Solution:** [ADD]
- **Results / metric:** [ADD, e.g. throughput or retransmission reduction vs a fixed timeout]
- **Tech:** [ADD]
- **Links:** GitHub [ADD]
- **Hardest bug:** [ADD]
- **What I'd do differently:** [ADD]
- **Media:** [ADD]
- **Node personality:** packets flying between twin nodes, some lost and retransmitted

### 4. NIDS: Network Intrusion Detection System
- **One-liner:** [ADD]
- **Problem:** [ADD]
- **Solution:** [ADD]
- **Results / metric:** [ADD, e.g. detection accuracy, false-positive rate]
- **Tech:** [ADD]
- **Links:** GitHub [ADD]
- **Hardest bug:** [ADD]
- **What I'd do differently:** [ADD]
- **Media:** [ADD]
- **Node personality:** scanning radar pulses and intruder blips

### 5. DevPulse
- **One-liner:** Developer analytics. [ADD more]
- **Problem:** [ADD]
- **Solution:** [ADD]
- **Results / metric:** [ADD]
- **Tech:** [ADD]
- **Links:** GitHub https://github.com/sanjay7978/DEV-PULSE · Live [ADD]
- **Hardest bug:** [ADD]
- **What I'd do differently:** [ADD]
- **Media:** [ADD]
- **Node personality:** a heartbeat/commit-pulse waveform

### 6. Power Splitter (India Edition)
- **One-liner:** NILM that splits home electricity use by appliance.
- **Problem:** [ADD]
- **Solution:** [ADD]
- **Results / metric:** [ADD]
- **Tech:** [ADD]
- **Links:** GitHub [ADD]
- **Hardest bug:** [ADD]
- **What I'd do differently:** [ADD]
- **Media:** [ADD]
- **Node personality:** one energy stream splitting into appliance streams

### 7. CDC Mail Tracker
- **One-liner:** Helps VIT students never miss placement (CDC) mails and drives.
- **Problem:** [ADD]
- **Solution:** [ADD]
- **Results / metric:** [ADD, e.g. users, mails processed]
- **Tech:** [ADD]
- **Links:** GitHub [ADD] · Live [ADD]
- **Hardest bug:** [ADD]
- **What I'd do differently:** [ADD]
- **Media:** [ADD]
- **Node personality:** orbiting envelopes caught by a net

## Journey / timeline (in order)
- [ADD year]: Joined B.Tech CSE at VIT Vellore
- 2025: Oracle OCI 2025 Certified Generative AI Professional
- [ADD dates]: each project shipped
- May 2028: Graduation (upcoming)
- [ADD other milestones: internships, hackathons, talks]

## Contact section copy
- Headline: LET'S BUILD SOMETHING
- Sub-line (my voice): [ADD, e.g. "Open to AI/ML internships for 2027–28. I reply fast."]

---

## Filled from the project READMEs (2026-11-16, approved by Sanjay)

The text and numbers below were taken from each repository's own README, not written fresh. `data/content.ts` carries them. Still missing for all three: the hardest bug and what you would do differently.

### Credit Risk Engine (`sanjay7978/credit-risk-engine`)
- **Problem, solution, results:** from "Why this project" and "Results".
- **Numbers:** Brier 0.219 to 0.072 (minus 67%), expected calibration error 0.0037, mean predicted default 8.02% against 8.07% observed, ROC-AUC 0.681 to 0.731 for the shadow challenger, 431 tests, all on 46,127 held-out applications.
- **Tech:** Python 3.12, XGBoost, FastAPI, PostgreSQL 16, React 19.
- **Live:** https://credit-risk-web-23vi.onrender.com
- **Screenshot:** `docs/images/overview-dark.png`, saved as `public/projects/credit-risk-engine.webp`.

### DevPulse (`sanjay7978/DEV-PULSE`)
- **Solution:** from "What it does". **Problem:** not stated in the README, still `[ADD]`.
- **Numbers:** 437 unit tests, 91 end-to-end tests.
- **Tech:** from the "Tech stack" table.
- **Live:** https://dev-pulse-alpha-nine.vercel.app
- **Screenshot:** `docs/screenshots/report-dark.png`, saved as `public/projects/devpulse.webp`.

### CDC Mail Tracker (`sanjay7978/CDC-Placement-mail-Tracker`)
- **Solution:** the README's opening description. **Results:** the status table (phases 0 to 2 done; needs keys to go live).
- **Tech:** Next.js, FastAPI, Supabase, Gmail API, Gemini with Groq fallback, Telegram bot, Web Push.
- **Screenshot, live link, problem:** not in the repository, still `[ADD]`.

**All three repositories are private.** Their GitHub links on the site will show "not found" to visitors until the repositories are made public or the links are removed.
