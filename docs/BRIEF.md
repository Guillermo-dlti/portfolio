# Brief

## Idea

The night before the game: an empty stadium, realistic and calm. Each part of the stadium has one job.

| Order | Section | Place | What it does |
| --- | --- | --- | --- |
| 1 | Home | The stadium at night | Says who Guillermo is and what he is looking for |
| 2 | Experience | The tunnel | AUMOVIO first, in four cases: need, work, outcome |
| 3 | Projects | The field and the big screen | The Smart Mirror assembles, then seven projects to choose from |
| 4 | Skills | A locker room | Finds the main skills with a flashlight, then writes them all on a board |
| 5 | Awards | A hall of display cases | Opens each certificate for a closer look |
| 6 | GitHub | The stands | Lights a block of seats for each day with commits |
| 7 | About | None | Photo and contact |

## Project pages

Each project has its own address, `/projects/<id>`, with the same parts: what it is, main video or image, result, what Guillermo did, how it works, gallery and code link.
Adding a project means adding one entry to the content file. It needs no new render.

## Copy to confirm

The "how it works" steps were checked against the code of each public repository in December 2026. Smart Mirror, Stack and Intelligent Logistics System were corrected to match it.

Confirmed by Guillermo: `ZeusTucZ/CourierAI` is the HackMTY 2026 repository, and the "how it works" steps of Ruta Consciente are right. The Intelligent Logistics System's "what" and result now say that it decides which delivery offers to take or skip, and that a deterministic engine decides while Gemini helps explain.

Still to confirm by Guillermo: the rest of the copy, as the roadmap asks.

## Material to add

A file in `src/assets/material/` shows up on the site as soon as it is added; until then nothing marks its place. A project without its main image reads as text alone, and the big screen shows its name. A certificate without its image keeps its card and plaque. Guillermo leaves the originals in `private/material/`, which is not committed, following `private/material/LEEME.md`.

A video needs a WebP still image with the same name, shown while it loads. Videos never play on their own.

- [x] Smart Mirror: `smart-mirror/prototype.webp`, `smart-mirror/team.webp`
- [x] Investment Research Assistant: `research-assistant/main.webp`, `research-assistant/sources.webp`, `research-assistant/typo.webp`. The interface with the answers saved in its repo (`reports/stage5_results.json`)
- [x] VoluntApp, with made-up data: `voluntapp/main.webp`, `voluntapp/volunteers.webp`, `voluntapp/attendance.webp`
- [x] Stack, with made-up data: `stack/main.webp`, `stack/budget.webp`, `stack/transactions.webp`
- [x] Intelligent Logistics System (HackMTY 2026): `logistics/main`, `logistics/routes.webp`, `logistics/decision.webp`
- [x] Ruta Consciente (HackMTY 2025): `ruta-consciente/main`, `ruta-consciente/customer.webp`, `ruta-consciente/admin.webp`
- [x] Certificates, in `awards/`, with birth dates and certificate numbers covered. The German one also has its four modules
- [x] Resume without a phone number: `resume.pdf`, which shows the "Resume" button in About. A new version replaces that file
- [x] AUMOVIO: what the resume and the site say can be public, including the 30+ locations (confirmed by Guillermo)

## Scenes

| File in `prototype/f` | Scene | Made by |
| --- | --- | --- |
| `start.webp`, `00` to `39`, `end.webp` | Flight to the Smart Mirror and its assembly | `blender/seq.py` |
| `tunnel1`, `tunnel2`, `screen` | Tunnel and big screen | `blender/views.py` |
| `hall` | Display case, tiles sideways | `blender/hall.py` |

`public/scenes/walk/` is the walk through the tunnel, made by `blender/walk.py` and then `blender/walk_post.py`. It takes the place of `tunnel2`.

`public/scenes/stands-dark.webp` is the stands with every seat off. Draw the lit seats over it, using the `days` positions from `VIEW` in `prototype/data.js`: 371 points, one per day, from the oldest week to the newest, as fractions of the image measured from its bottom left corner.

## GitHub data

`.github/workflows/github-snapshot.yml` runs `scripts/github-snapshot.mjs` every day at 09:17 UTC, and by hand from the Actions tab. It saves `src/content/github.json` and commits it as `github-actions[bot]` only when it changed. If GitHub fails or answers with nothing, the previous file stays and the run fails, so GitHub sends an email.

- It uses only the workflow's own `GITHUB_TOKEN`, with `contents: write` to commit the file. No personal token, and nothing reaches the browser: the site reads the file at build time.
- The stands count commits to public repositories, not every contribution, as their text says. Days are those of the GitHub profile's time zone.
- A day lights 1 commit dimly, then 2 to 3, 4 to 9, and 10 or more at full brightness, matching the rendered stands of the prototype.
- The repository list shows public repositories with the `portfolio` topic. Shorter descriptions for them live in `src/content/github.ts`; a new repository uses its description from GitHub until one is added there.
- The window is 53 weeks, Sunday to Saturday, ending with the current week. Seats after today stay off and show nothing.

## Motion

Every scene follows the scroll or a click, as in the prototype. With `prefers-reduced-motion` each one is a still image and all its text is in view.

| Scene | With motion | With reduced motion |
| --- | --- | --- |
| Between scenes | From the home to the big screen, each view stays in place and the next one comes in over it while the text scrolls (`src/lib/dissolve.ts`). The big screen goes dark on the way to the skills. On phones the big screen is a plain block, so it scrolls in | Each section ends where the next begins |
| Tunnel | The 193 frames in `public/scenes/walk/` (every other one on phones) walk down the tunnel and out to the field. The last one is the first of the flight to the mirror, so the two run as one camera | `tunnel1`, still |
| Smart Mirror | The 189 frames in `public/scenes/flight/` (every other one on phones) play on a canvas while the view stays in place; the text comes in as the mirror takes shape | `end.webp`, one screen tall, no frame is loaded |
| Big screen | Moves to the next project every 6 seconds while it is in view, until the visitor picks one, swipes or stops it; it waits while pointed at. The line over each name fills up as its time runs. The picture breaks up into the lights of an LED wall, and its modules switch to the next project one after another | It stays on the chosen project and switches at once |
| Skills | A flashlight finds ten skills in dark lockers; then the view turns right to the board, where all of them are written in chalk. Picking one shows where it was used; the board first circles three on its own as an example. On phones the light wanders on its own | The board, already written |
| Hall | The buttons and arrow keys glide one case at a time; a case leans closer on hover or focus. The first time it is seen the hall slides a little and back, to show it goes on. A chosen piece leaves its case and grows, with its description below, and goes back when closed | It jumps; nothing leans, slides or grows |
| Not found page | A field goal sails wide right, over `public/scenes/kick/`; kicking again makes it, and so on in turns | The ball stands beside the post |

The flight frames load in the background at low priority, and the first frame stands in until one is ready.

To render again, install `bpy` and OpenCV for Python 3.13 and run a script from the root of the repo, such as `python blender/hall.py`. `blender/post.py` adds the glow around the lights.

## Pages and link previews

`npm run build` writes one HTML file per page after the Vite build (`scripts/prerender.mjs`, reading `src/pages.ts`). Each has its own title, description and link preview image, and preloads its own code and largest image. The content is still drawn by the app in the browser. The same page list makes `sitemap.xml` and `robots.txt`, so a new project is included on its own.

- Any other address gets `404.html`, with a real 404 status, and the app shows "Page not found".
- Preview images are in `public/og/`, 1200 by 630, taken from the site itself by `scripts/og-images.mjs`: the home's first screen, and the big screen showing each project. Take them again when a project's main image changes or a project is added.
- `site.url` in `src/content/site.ts` is the address used in previews. Change it if the site moves to its own domain.
- Each page loads only its own code: project pages skip GSAP and the scenes.

