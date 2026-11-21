# Plan 6: ship it, test it on real devices, submit it

## Why
A site that only runs on one laptop cannot be compared with anything. Igloo is live, fast to first paint and recognised. This plan puts the site in the same arena.

## Steps
1. **Deploy** to Vercel's free tier from the GitHub repository. No environment variables are needed. Buy a short domain and set `NEXT_PUBLIC_SITE_URL`.
2. **Check what only a live site can show:** the share card in a link previewer, `/sitemap.xml`, `/robots.txt`, the 404 page, and a Lighthouse performance run on the real URL.
3. **Real devices.** At least one iPhone, one Android phone and one Windows laptop with integrated graphics. For each: the loader, the full scroll, entering and leaving a project, the black hole, tilt on phones, heat and battery after two minutes. Record results in `MEMORY.md`.
4. **Loading.** First view under 2.5 seconds on a throttled connection. Compress the remaining textures, preload the hero model, and check nothing blocks the text from appearing.
5. **Accessibility pass** with a screen reader and keyboard only, in both the 3D mode and recruiter mode.
6. **Make the repositories public** that the site links to, after checking their history for committed keys.
7. **Record it.** A 30-second screen capture of the full scroll for LinkedIn, the README and the resume.
8. **Submit** to Awwwards, FWA and CSS Design Awards once Plans 1 to 5 are done. Submission sites judge design, usability, creativity and content, so Plan 5 matters as much as Plans 2 and 3.
9. **Watch it.** Vercel's free analytics for real load times and where visitors stop scrolling; adjust pacing from that.

## Files
`README.md`, `MEMORY.md`, `lib/site.ts`, `app/opengraph-image.tsx`. Mostly settings and testing.

## Needs Sanjay
A Vercel account, a domain (the only cost in all six plans, about the price of a meal per year), access to real phones, and the decision to make repositories public.

## Done when
The site is live on its own domain, runs smoothly on three real devices, scores 90 or more in Lighthouse for performance, and has been submitted.

## Risk
Deploying before Plan 5 puts placeholders in front of the public. Deploy to a preview link first if the content is not ready.
