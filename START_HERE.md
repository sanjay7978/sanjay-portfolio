# Start Here: Portfolio Build Kit

This kit sets up your Claude Code project so every session has the same rules, the same memory and the same content.

## Files

```
portfolio/                  ← your project root (create this folder)
├── START_HERE.md           ← this file (you can delete it once set up)
├── PROMPT.md               ← the master brief. Paste it ONCE in the first session.
├── CLAUDE.md               ← standing rules. Claude Code auto-loads this every session.
├── MEMORY.md               ← living project memory. Claude reads it at the start of a session and updates it at the end.
└── docs/
    └── CONTENT.md          ← all your real content (bio, projects, links, metrics). YOU fill the [ADD] slots.
```

Claude Code will create more files during the build:
- `docs/PLAN.md`: architecture, scroll map, shader list, milestones (written in session 1)
- `docs/ART_DIRECTION.md`: palette options, type, motion tokens, storyboard (written in session 1)
- `data/content.ts`: generated from `docs/CONTENT.md`

## How to use it

1. Create an empty folder `portfolio/` and copy these files into it.
2. Fill every `[ADD]` in `docs/CONTENT.md`. Real numbers and links are what make the site feel human-made.
3. Open Claude Code in that folder.
4. **Session 1:** paste the contents of `PROMPT.md`. Claude writes `docs/PLAN.md` and `docs/ART_DIRECTION.md`, then STOPS for your approval. Choose a palette and push back on anything generic.
5. **Every later session:** start with a short message like:
   > Read MEMORY.md and continue with the next step. This session: M2 hero orb only.
6. Keep each session to **one milestone, or one part of a milestone**. Short focused sessions give the best polish.
7. When you like or dislike something, say so. Claude logs it under "Sanjay's feedback" in MEMORY.md so it is never forgotten.

## Useful phrases

- "Do the self-review loop on the hero and fix the 3 weakest things."
- "This frame looks AI-generated. Redesign it with the art direction doc."
- "Make only the portal transition perfect. Nothing else this session."
- "Update MEMORY.md and summarise what I should check in the browser."
