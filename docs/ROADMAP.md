# Roadmap

One phase, one branch, one pull request. Tick the boxes as they are done.

## Phase 1: Content and structure

- [x] Typed content in `src/content/`, taken from `prototype/`
- [x] All six sections and the seven project pages, with still backgrounds
- [x] Keyboard, phone layout and correct page titles
- [x] Direct links such as `/projects/routing` work on Vercel

Done when every text can be read on the live site, on a phone, with no animation.

> Empieza la fase 1 de docs/ROADMAP.md. Lee primero CLAUDE.md, docs/BRIEF.md y el prototipo. Propónme la estructura de componentes y espera mi visto bueno antes de escribir código.

## Phase 2: Scenes and motion

- [x] Tunnel walk
- [x] Smart Mirror flight and assembly
- [x] Big screen and project picker
- [x] Hall and certificate viewer
- [x] Reduced motion version

Done when it moves like the prototype and stays smooth on a real phone.

> Haz la fase 2, una escena a la vez, empezando por el túnel. Usa gsap-skills. Al terminar cada escena, revísala en computadora y celular y espera mi opinión antes de seguir.

## Phase 3: Real GitHub data

- [x] Daily GitHub Action that saves contributions and repositories to `src/content/github.json`
- [x] Seats lit from that file over `stands-dark.webp`
- [x] Only repositories with the `portfolio` topic are listed
- [x] Walk the days with the arrow keys, so the stands work by keyboard

Done when yesterday's commit shows up without touching the code.

> Haz la fase 3. Los datos se guardan una vez al día con una GitHub Action y ningún token debe llegar al navegador. Explícame qué permisos necesita antes de crearla.

## Phase 4: Real material

- [x] Spaces without material are hidden, and each file shows up once it is added to `src/assets/material/`
- [x] "How it works" checked against each public repository
- [x] `private/material/LEEME.md` lists every missing file, with its name and format
- [ ] Fill every space listed in docs/BRIEF.md
- [ ] Videos compressed, with a still image while they load (the site supports them; no video yet)
- [ ] Copy confirmed by Guillermo
- [x] Remove the temporary `noindex` meta tag from `index.html` (only when Guillermo says so)
- [ ] "Resume" button in About that opens the resume PDF (ready; it appears with `resume.pdf`)

> Vamos con la fase 4. Dime qué material falta y dónde ponerlo. Antes de publicar cada imagen, revisa que no muestre datos personales ni de AUMOVIO.

## Phase 5: Polish

- [x] Impeccable audit and fixes
- [x] Speed, accessibility and link preview image
- [x] Evaluate prerendering so each project page has its own link preview
- [ ] Tested by three people who had not seen it

> Haz la fase 5. Pasa la auditoría de Impeccable, enséñame los hallazgos por importancia y corrige solo los que yo apruebe.
