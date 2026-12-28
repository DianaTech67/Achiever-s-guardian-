# Guided laboratory integration review · 18 December 2026

## What changed

The clean starting branch was feature/virtual-laboratory. The starting catalogue had 28 activities and 12 Three.js scenes. The earlier subject/no-match and ICT isolation fixes worked. The static server has no account API, so the existing access gate correctly kept the lab closed. The first npm run check stopped at spawn python ENOENT on macOS. The service test runner now defaults to python3 on Unix and accepts a PYTHON executable override.

Previously all scenes animated continuously, chromatography paper missed the solvent, several objects stayed fixed, a circuit diagram shorted meter symbols, and changing views reset inputs and removed the access banner. Saving one report could also save other in-memory drafts. The new workflow preserves the banner and controls, scopes explicit saves to the chosen activity, includes evidence in reports and provides separate experiment reset and saved-draft removal. Saved drafts are browser-local and visible to others using that browser profile. Download and clear them on shared devices.

## Inventory

There are 15 interactive model or calculation activities, one editable ICT workspace and 14 guided investigations. Three-dimensional setups are schematic. The three new or upgraded diagrams use SVG. Guided tasks use student observations, comparisons and report prompts. No automatic essay marks or live services are implied.

| Subject | Interactive work and assumptions | Guided activities |
| --- | --- | --- |
| Physics | Resistor current I = V/R at constant temperature, small-angle pendulum T = 2π√(L/9.81), density m/ΔV under full immersion, plane mirror i = r (SVG), spring x = F/k below proportional limit, moment Fd perpendicular, air-to-medium refraction r = asin(sin i/n), qualitative air expansion | — |
| Chemistry | Sand filtration stages, paper chromatography with assigned purple Rf = 0.65, ideal 1:1 strong acid and alkali at 25 °C using excess moles divided by total volume and neutral pH 7 at equivalence | Salt crystallisation |
| Biology | Potato osmosis percentage mass change from entered masses, onion microscope total magnification from objective × eyepiece, diffusion by simultaneous 20% exchange between equal volumes (SVG, illustrative steps) | Starch, reducing sugars, leafy shoot water loss, amylase and starch |
| Mathematics | Fair six-sector spinner with probability equal to marked sectors divided by six (SVG, exact enumeration) | — |
| ICT | Repeated readings, arithmetic means, column chart and CSV export | — |
| Agriculture | — | Seed germination and soil drainage |
| Geography | — | School transect and route map scale |
| Nutrition and Food Technology | — | School lunch |
| Technology and Design | — | Paper bridge |
| Art and Design | — | Observational drawing |
| Physical Education | — | Passing accuracy |
| Performing Arts | — | Ensemble rhythm |

Every activity has a two-choice check and contextual written prompts. Compare conclusions with the expandable interpretation. Plots use model values and warn when a second setting changes. Calculations and illustrations supplement supervised learning. Filtration progress is not purity, balloon dimensions are not measured volumes, and microscopy does not synthesize specimen observations.

## Academic review

The level selector covers 15 topic matches. The remaining 15 are searchable under Awaiting review. Pages below are one-based PDF locations, including the Biology planner. Topic matches do not establish approved assessments or safe school protocols.

- [NCDC Physics](https://ncdc.go.ug/wp-content/uploads/2024/02/PHYSICS_Syllabus_compressed.pdf) covers S1 measurements on p. 19, expansion on p. 26 and reflection on p. 27. S2 turning effects and Hooke’s law appear on pp. 30 and 33. S3 refraction is on p. 40 and S4 Ohm’s law on p. 48.
- [NCDC Biology](https://ncdc.go.ug/wp-content/uploads/2024/02/Biology_Syllabus_compressed.pdf) lists S1 cells on p. 14 and S2 plant transport on p. 30. The numerical exchange exercise extends the basic diffusion concept.
- [NCDC Chemistry](https://ncdc.go.ug/wp-content/uploads/2024/03/CHEMISTRY-SYLLABUS_corrected_web-file.pdf) includes S1 separation methods on p. 18.
- [NCDC Mathematics](https://ncdc.go.ug/wp-content/uploads/2024/02/Mathematics_Syllabus_compressed.pdf) gives S3 Term 3 probability on p. 54.

The founder sets priorities and signs off. Student needs research prioritises phone access, limited apparatus and shared-device privacy. The practical engineer handles equipment and interaction. Science, mathematics and other subject tutors check disciplinary reasoning. The writer prepares prompts, the curriculum auditor traces sources and the subject reviewer checks calculations and flags unresolved content. The digital designer checks mobile readability and the platform engineer protects access and storage. These are workflow roles. This review is AI-assisted. The founder should obtain independent teacher checks of remaining levels, procedures, numerical enrichment and assessment keys before claiming classroom approval.

## Local review

From the repository root with Node and Python 3 available, run

```sh
node prepare-offline.mjs
npm run build
node build-presentation-app.mjs
node build-founder-preview.mjs
open ../Achievers-Guardian-Founder-Review.html
```

On macOS the last command opens the private file. Elsewhere open that file directly in a browser. Select Practical lab and check for the founder review notice. Keep the file outside dist and private. The builder embeds restricted code and its review entry runs only on file URLs. It does not grant a trial. The separate free file is named Archievers-Guardian.html.

Choose Physics and S4, search ohm, record 3 V across 10 Ω, then 6 V at the same resistance. Expect 0.300 and 0.600 A. Review the plot, add an observation, save, reload and download the report. Check understanding, reset the experiment and clear the saved copy separately. Try an unmatched search and clear all filters. For a gate check run npm start and open http://127.0.0.1:4173/#lab. Static /api/me returns 404 and offline requests fail as expected. Only the hosted Worker verifies real accounts. Never publish the raw dist tree.

## Files and verification

- dist/practical-catalog.js owns definitions, topic links and checks. dist/lab-workbench.js owns navigation, diagrams, reports, assessments and storage. dist/lab3d.js owns calculations, graphics and cleanup. dist/practical-upgrade.css scopes layout and touch changes.
- dist/app.js integrates notebook clearing and cache version detection. prepare-offline.mjs generates dist/sw.js with the matching v23 cache. dist/server/index.js is the generated Worker. Regenerate these outputs after integrating concurrent changes. Avoid manually merging embedded assets.
- check-lab-voice.mjs extends model, report, filtering, assessment and scene checks. check-built-worker.mjs checks direct and premium asset denials. check.mjs tracks the cache revision. check-services.mjs selects Python for SQLite.

Passed npm run check (903 topic routes, 21/21 service checks using SQLite and provider fixtures, 30 activities and 12 scene constructions), node check.mjs, node check-themes.mjs, node check-student-journey.mjs, node check-built-worker.mjs and node check-presentation-app.mjs. The build embedded 53 assets and 903 topic contexts. Offline preparation included 44 free entries. Both HTML builders succeeded.

Headless Chrome with software WebGL exercised desktop reports, save/reload, downloads, reset, assessment, filters, spreadsheet validation and CSV. All 30 choices were selected at 768 px Female and 360 px Male with no page-width overflow. Representative screenshots were reviewed. Reduced motion, pause, changed chromatography graphics, guided persistence, deliberate WebGL denial, offline free library and restricted lab gate were checked. Expected console failures occurred on forced WebGL denial and unavailable static/offline account requests. No physical device, hardware GPU, hosted account, billing or cross-browser certification. No deployment or remote Git action.
