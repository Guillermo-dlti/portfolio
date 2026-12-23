# Portfolio of Guillermo de la Torre

Read `docs/BRIEF.md` for the design and `docs/ROADMAP.md` for the current phase before changing anything.
Talk to Guillermo in Spanish. The site, code, commits and docs in this repo are in English.

## What this is

A portfolio aimed at recruiters and engineers hiring for summer 2027 software internships.
`prototype/` is the approved design. Match its order, copy, look and behavior unless Guillermo asks for a change.
It is a reference only: never import from it, and do not edit it.

## Stack

React 19, TypeScript, Vite, GSAP (with `@gsap/react` and ScrollTrigger), React Router. Deployed on Vercel.
The stadium is made of pre-rendered images from `blender/`, not live 3D. Do not add three.js without asking.

## Commands

- `npm run dev`, `npm run build`, `npm run lint`
- `npm run prototype` serves the design reference on port 4000

## Workflow

1. Never work on `main`. Update it and branch from it: `git switch main && git pull && git switch -c <type>/<short-name>`.
   Types: `feat`, `fix`, `refactor`, `docs`, `chore`. One branch, one purpose.
2. Commit as you go: each step that works on its own is one commit, not everything at the end. Stage the files of that step, never everything blindly.
   Messages follow Conventional Commits, such as `feat(awards): open each piece up close`. The body says why when it is not obvious.
3. Every commit builds. Run `npm run build` and `npm run lint` before pushing.
4. Push the branch and open a pull request with `gh pr create`: what changed, why, how it was checked, and the Vercel preview link.
5. Something unrelated that needs fixing gets its own branch, or a mention in the pull request.
6. Merge only when Guillermo approves and the checks pass: `gh pr merge --merge --delete-branch`, which keeps the commits. Then update `main`.
7. Never force-push a shared branch, rewrite `main`, or skip checks.

Guillermo does not want to approve each step: do all of this in one go, and stop only for the merge.

## Rules

- Content lives in typed files in `src/content/`. Components never hold copy.
- Never invent facts, numbers, dates or results. If something is missing, show the "to add" space and tell Guillermo.
- Nothing internal from AUMOVIO: no code, screenshots, data or system names. Use only the approved copy.
- This repo is public. Never commit secrets, phone numbers, bank data, or anything from `private/`.
- People other than Guillermo appear in photos only with their permission.
- No team or league logos, and no copies of real uniforms.

## Design

- Colors: night `#0a121c`, ink `#eef2ee`, soft `#b9c4c6`, brass `#e0b377` for small accents.
- Type: Besley for headings and big numbers, Schibsted Grotesk for everything else.
- Plain labels: Projects, Awards, Contact. The stadium is seen, never explained with football words. The 404 page is the only exception.
- Avoid: gradients as decoration, rows of identical rounded cards, all-caps labels, fade-up on every section. Gradients are allowed when they help the text read.

## Quality floor

- Text is real HTML and readable before images arrive.
- Works at 390px wide with no sideways page scroll, and by keyboard.
- With `prefers-reduced-motion`, scenes are still images and nothing is lost.
- Check desktop and phone sizes in a browser before saying a visual change is done.

## Skills

Impeccable for design and review, gsap-skills for animation. Use one at a time, for the job it fits.
