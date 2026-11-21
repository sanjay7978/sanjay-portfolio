# Plan 5: the part igloo does not have

## Why
Igloo.inc is a brand page: a few sentences and three portfolio items. Matching its craft makes this site its equal. Showing real, measured work in depth is what can make it better, because a visitor leaves knowing what Sanjay can actually do.

## Steps
1. **Finish the seven projects.**
   - Three are filled from their own READMEs (Credit Risk Engine, DevPulse, CDC Mail Tracker).
   - Four are still placeholders: Smart Router, udp_ai_transfer, NIDS and Power Splitter. Sanjay says where each lives; they get the same treatment: text and numbers only from the project's own README, sources recorded in `docs/CONTENT.md`.
   - For all seven, Sanjay writes two or three sentences each on the hardest bug and what he would do differently. These cannot come from a README.
2. **One deep case study.** Credit Risk Engine has the strongest material. A longer page: the problem, the four decisions that mattered, the calibration and SHAP charts already in the repo's `reports/` folder, the champion and challenger comparison, what is not solved. Reached from the project page.
3. **Motion instead of stills.** A 10-second loop per project on the panel inside the node (`components/nodes/ScreenPanel.tsx`), encoded small. Credit Risk Engine's repo already has a tour clip.
4. **Live proof where it is honest.**
   - DevPulse already draws real GitHub activity.
   - Credit Risk Engine: a "try it" link to the live demo, with a note that the free host takes up to a minute to wake.
   - No simulated demos. A node shows a real screenshot, a measured number or live data, or nothing.
5. **The person.** Bio, one line on what he is learning now, the Oracle certification's verify link, a signature, email, LinkedIn and a resume PDF.
6. **A 30-second path.** At the top of recruiter mode: three projects with one result each, then contact. For the reader who gives the site half a minute.
7. **Outside evidence.** A line from a professor or teammate, a hackathon result, or contribution numbers. One or two, with permission.

## Files
`docs/CONTENT.md`, `data/content.ts`, `app/projects/[slug]/page.tsx`, a new case-study route, `components/nodes/ScreenPanel.tsx`, `components/dom/sections/*`, `public/projects/*`.

## Needs Sanjay
Most of this plan: the four missing projects, the bug stories, bio, contact details, resume, and permission for any quote.

## Done when
No `[ADD]` remains on the site, and a recruiter can answer "what did he build, how well does it work, and how do I reach him" in under a minute.

## Risk
None technical. The only risk is leaving it for last. This plan can run in parallel with all the others.
