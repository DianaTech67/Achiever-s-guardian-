# Achievers Guardian visual redesign

## Open the application

Open `../Achievers-Guardian-Founder-Review.html` directly in Chrome for the private lab and dictation review. Keep it private. This file checks the file protocol and is outside the deployed directory. Open `../Archievers-Guardian.html` for the standalone free student experience. The spelling of that filename is retained for compatibility.

For the local free app run `npm start` from the repository and visit [Home](http://127.0.0.1:4173/#home). Allow the first load to finish online before testing offline. Stop the server with Ctrl+C. This development server serves files directly. Use the Worker for production access control.

To regenerate the outputs with the project dependencies installed, run these commands from the repository. The last two write the HTML copies in its parent directory.

```sh
node prepare-offline.mjs
npm run build
node build-presentation-app.mjs
node build-founder-preview.mjs
```

## Reference and design decisions

The reference uses a broad white canvas on a grey ground, generous margins, compact navigation, a three-line headline with orange emphasis, and a violet action opposite a portrait. Overlapping circles and two floating cards give the image depth. Short, colourful cards lead directly into browsing.

Our desktop layout follows that composition. The title reads “Learn. Experiment. Achieve.” The portrait shows a fictional learner with books. The cards show study levels and a chart calculated from guide and overview counts. The two totals refer to 35 subjects and 30 practical activities. The catalogue includes syllabus indexes. A topic entry alone does not imply lesson completion or teacher approval. Three shortcuts reflect the three student tasks. Pink accents appear in the chart and subject choices. The original reference image is not embedded.

The first Chrome review showed tight headline spacing and a fourth lab filter on a separate line. The final version relaxes the headline tracking, deepens the orange and violet for contrast, removes the conflicting lab rule and uses consistent SVG icons in the mobile bar.

| Element | Light Mode | Dark Mode |
| --- | --- | --- |
| Outer canvas | #f2f0f5 | #110f1b |
| Panel | #ffffff | #201d30 |
| Text | #16142d | #faf8ff |
| Secondary text | #615f73 | #c6bfd9 |
| Strong accent | #6240c6 | #c0acff |
| Hero emphasis | #d65e13 | #ffb467 |

Plus Jakarta Sans is a local variable WOFF2 with Arial and system fallbacks. Body text starts at 16px with 1.65 line height. Fluid headings, rounded panels, soft shadows, violet pill actions, line icons, visible focus outlines, a skip link and active navigation states are shared across screens. The logo is an original open book with a star. CSS variables carry both palettes through the same layouts. No new runtime framework is required.

## Navigation and screens

| Previous | Current | Preserved destination and changes |
| --- | --- | --- |
| Home | Home | `#home` manual welcome slides, Start Learning, study tools and notebook links |
| Learning Hub | Learn | `#library` search, year and subject filters, subject cards, saved material and Ask Guardian |
| Practical Lab | Practical Lab | `#lab` investigation cards, apparatus, readings, evidence, report and assessment tabs |
| Study Hub | Study Space | `#plan` personal goals, notes, focus timer, plan and checklist alongside group study access |

Learn includes topic and scenario workspaces, diagrams, response areas, contextual assistance and inline dictation where supported. Group study retains invitations, joining and hosting through `#meetings`. Account leads to membership, appearance, settings and privacy. Existing `#ask`, `#voice`, `#membership`, `#settings`, lesson, topic and investigation links remain available. Installation, service notices, offline and locked states inherit the shared shell and form styles. The tablet and phone layouts move the four destinations into a bottom bar with safe-area spacing. Account and the mode toggle stay in the header.

Before the first render, the existing `archievers-guardian-look` value maps Female (`girl`) to `light` and Male (`boy`) to `dark`. Missing or unknown values default to light. The sun/moon control and settings update the root data attribute, labels, browser colour and stored choice without reloading or resetting work. No other storage key is migrated. Historical files remain in the repository for contributors. Retired decorations, styles and fonts are excluded from the Worker and free offline cache.

## Team and review responsibilities

The student founder sets priorities and approves release. Student needs research informs the phone-first workflow. Digital learning design covers legibility and touch navigation. Curriculum audit, subject reviewers, science and humanities tutors and revision writers distinguish syllabus listings, explanations and assessed work. Practical engineering covers apparatus and readings. Platform engineering covers browser speech, consent, offline use and access. Discussion facilitation covers invitations and moderation. Subscription review covers trial terms and billing. These are responsibilities, without any claim of independent teacher or merchant approval. Implementation work was divided across learning, study and account screens, and practicals, then integrated and checked together.

## Verification

- `npm run check` passed. Coverage includes 903 topic routes, legacy navigation, learning, planner and invitations, editorial checks, inline voice, 30 practical views and assessments, 12 Three.js scene constructions and disposal, and 21 service checks with SQLite and mocked external providers.
- `node check.mjs`, `node check-themes.mjs`, `node check-student-journey.mjs`, `node check-presentation-app.mjs` and `node check-built-worker.mjs` passed. Checks include both modes, migration, unrelated storage, expiry, the embedded portrait and font, retired asset exclusions, premium denials and offline dependencies.
- `npm run build` passed. The Worker contains 40 assets and 903 topic contexts in 6,972,574 bytes. The structured editorial pipeline has zero new published lessons. Both HTML copies were regenerated. Cache v25 includes 30 free resources. `git diff --check` passed.
- Headless Chrome with software WebGL captured Home, Learn, topic, Ask Guardian, personal study, rooms, account, membership, settings, lesson, lab and report at 390×844, 768×1024 and 1440×1024 in both modes. No page errors, console errors or document-width overflow were reported in the 72 captures. A reflection reading survived a mode change and study notes survived reload.
- A separate localhost test loaded the service worker, disconnected the browser, reloaded in Dark Mode, verified the portrait and Learn search, and confirmed the lab gate. The built Worker separately denied protected downloads.

Local screenshots are in `/Users/godfrey/.codex/visualizations/2026/12/18/01a28a15-e428-7993-9a3d-37854a029441/screenshots`. Use `{width}-{light|dark}-{screen}.png`, for example `1440-light-home.png` or `390-dark-lab.png`. The first design pass is `first.png`. The phone viewport with the fixed bar is `offline.png`. Screenshots are outside the source tree.

### Limits

The browser run used simulated widths and software graphics. Physical phones, Safari, Firefox, microphone hardware, assistive technology and every possible long-content state still need independent checks. Live hosted authentication, cross-device rooms, AI and merchant transactions were not exercised. The founder copy cannot verify those services. The generated portrait and new icon are design choices for founder review. No deployment, push or merge was performed.

## Portrait provenance

Built-in image generation produced the local transparent portrait, optimised to `dist/assets/guardian-student.webp` at 768×960. The generation prompt follows.

> A standalone premium photorealistic studio photograph cutout of one Ugandan Black female secondary school student age 17, warm broad genuine joyful smile looking directly into camera, confident, simple small silver stud earrings, beautiful natural black hair in neat braids pulled up into a high rounded braided bun, wearing a crisp white short sleeve school shirt and navy blue striped school tie, both backpack straps of a modern dark navy backpack visible. One hand on the strap on viewer's left, holding a bright golden yellow notebook and a couple lavender and peach books against her chest on viewer's right with other arm. Framed upright waist up, slight 3/4 angle, natural relaxed friendly posture, not fashion, warm polished educational campaign photography, vivid accurate skin tones with soft bright studio lighting. Entire hair and both elbows and books fully inside frame, little empty margin, bottom crop just below waist. Extremely sharp lifelike details. Genuine transparent alpha background, no scenery or backdrop, no shadow, NO additional elements, no typography, no writing, no logos or badges. This is a single isolated photographic asset for a website hero.

## File inventory and final Git status

The following snapshot includes the earlier laboratory and restructuring work in the shared working tree. M denotes an unstaged modification and ?? denotes a new untracked file. The redesign touches the shell, layouts, shared components, assets, test and build scripts and documentation. The Worker and service worker are generated outputs.

```text
## feature/virtual-laboratory
 M ASSET-CREDITS.md
 M README.md
 M build-founder-preview.mjs
 M build-presentation-app.mjs
 M build-worker.mjs
 M check-built-worker.mjs
 M check-lab-voice.mjs
 M check-presentation-app.mjs
 M check-services.mjs
 M check-themes.mjs
 M check-upgrade.mjs
 M check.mjs
 M dist/academic.js
 M dist/app.js
 M dist/assets/app-icon-192.png
 M dist/assets/app-icon-512.png
 M dist/icon.svg
 M dist/index.html
 M dist/lab-voice.css
 M dist/lab-workbench.js
 M dist/lab3d.js
 M dist/manifest.webmanifest
 M dist/page-layouts.js
 M dist/platform.js
 M dist/practical-catalog.js
 M dist/practical-upgrade.css
 M dist/scenario-ui.js
 M dist/server/index.js
 M dist/style.css
 M dist/sw.js
 M dist/themes.css
 M dist/themes.js
 M dist/trial.js
 M dist/voice.js
 M dist/welcome.js
 M package.json
 M prepare-offline.mjs
 M server.mjs
?? APPLICATION-RESTRUCTURING.md
?? LAB-IMPLEMENTATION.md
?? VISUAL-REDESIGN.md
?? check-editorial.mjs
?? check-hubs.mjs
?? check-inline-voice.mjs
?? check-learning.mjs
?? content/README.md
?? content/editorial.mjs
?? dist/assets/guardian-student.webp
?? dist/fonts/Jakarta-LICENSE.txt
?? dist/fonts/jakarta.woff2
?? dist/hubs.css
?? dist/hubs.js
?? dist/learn.css
?? dist/published-lessons.js
```
