# Archiever’s Guardian

Latest update: six pages, including voice dictation, plus a renovated practical studio with 22 selectable activities, eight interactive 3D apparatus views, realistic reference imagery and practical-report writing. Existing colours and Male/Female settings are preserved. Read `LAB-AND-VOICE-RELEASE.md` for scope, checks and remaining verification. Speech recognition needs a supported browser and may use online processing; offline availability of revision content does not guarantee offline dictation.

The Female appearance now uses warm cream and peach-blush backgrounds across the header, navigation, cards, forms and all pages. Small sourced pink Labubu accents appear only in decorative areas. See ASSET-CREDITS.md for the sticker source. The presentation app includes this update and the sticker for offline use.

For the presentation, open the single file **Archievers-Guardian.html** in the project’s parent folder. It contains the complete app, photos, fonts and both appearances and needs no server or installation. The accompanying **PRESENTATION-START-HERE.txt** explains the demonstration. The live website remains the same product and URL.

The final appearance labels are **Female** and **Male**. Male now uses black, charcoal, warm gray and cream with restrained blue accents. `node build-presentation-app.mjs` rebuilds the single-file copy; `node check-presentation-app.mjs` checks its page and appearance logic.

A student-led, phone-friendly revision notebook for Ugandan Senior Four candidates. Brand spelling follows the founder’s choice. Submission target: 11 December 2026, 4 p.m. Africa/Kampala.

## Run and use

Requires Node.js for the local preview; the deployed app itself is static and has no runtime dependencies.

```powershell
cd "C:\Users\NIGHT BIRD\Desktop\S4-Revision-Notes-Agency\study-companion"
node server.mjs
```

Open http://127.0.0.1:4173. Run `node check.mjs` for development checks. Serve the `dist` directory over HTTPS for phone use and service-worker offline support. Opening index.html directly is not the supported offline-install route.

## Included

- Eight original starter lessons in Mathematics, Physics, Chemistry, Biology, English Language, Geography, and History & Political Education.
- Search, subject filters, bookmarks and downloadable scenario activities. Each activity starts with a situation, support information and a meaningful task, followed by guidance, a writing space, a model extended response and self-review criteria.
- Written drafts can be saved on this browser or downloaded. These drafts are visible to others using the same browser and can be cleared in settings.
- A helper that retrieves related scenario guidance and solves equations of the form ax + b = c. This is not a live AI tutor or automatic essay marker. A related activity is explicitly distinguished from an answer to a different situation.
- An ideal-resistor practical: voltage and resistance controls, a switch, V/I readings, a table, a graph, and a written interpretation task.
- A three-, five-, or seven-day plan with an on-device checklist.
- Offline cache after a successful connected first load. Saved progress stays in this browser; there is no cross-device account or backup.
- An official-resource shelf for the wider curriculum menu, clearly distinguished from original in-app lessons.

## First demonstration

1. Open Subjects and choose Mathematics, then Linear equations.
2. Read the class-supplies scenario and support data. Write a reasoned recommendation with calculations, save a draft and compare it with the model extended response.
3. Open Biology and explore the potato-strip investigation. Use Ask & learn to find related scenario guidance.
4. Open the practical lab. Keep R at 10 Ω; record readings at 2, 4 and 6 V. Compare V/I and the graph.
5. Create a revision plan and tick a session. Refresh to show persistence.
6. After the offline-ready message appears, test in the same browser without a connection. External source links still require internet.

## Content and release limits

This is a functioning starter product, not full coverage of every subject or topic. Teacher approval remains pending. References and alignment caveats appear in each lesson. Real apparatus practice remains necessary. The resource is independent of NCDC and UNEB.

The initial hosted Site is private to its owner. A teacher or assessor may not be able to open its link. The product lead must choose the sharing audience before submitting a hosted link. A separate ZIP contains the static app for local serving or another host.

## Visual direction and connecting tools

### Current page designs and appearance setting

Notebook, Subjects, Ask & Learn, Practical Lab and My Plan each have a photographic cover and task-specific layout. Use the **Girl style / Boy style** button at the top, or **Shared phone & settings**, to choose the appearance. Girl style uses pink, lilac and the supplied feminine study photos. Boy style uses black/navy, blue and the newly supplied dark study photos. Either is available to every learner. The preference is saved on the browser and changes the whole app without reloading or clearing work.

See [page and theme details](THEMES-AND-PAGES.md). Run `node check-themes.mjs` alongside `node check.mjs` for the added behaviour checks. A renewed browser review was attempted after the founder approved it, but a saved browser setting still denied the origin. The latest visual layout therefore needs a manual phone review.

The founder supplied three study-space references. The current interface uses all three founder-supplied photos as authorised backgrounds and moodboard imagery, pink and purple accents, rounded Nunito text and handwritten Caveat accents. The photos are copied unchanged; no image was AI-generated or restyled. See PHOTO-DESIGN-RELEASE.md for the current scope and verification.

Google Drive and Canva were recommended as authoring connections. Their installation/connection is not confirmed. Student-facing image generation requires a separate backend/API integration and is not enabled. See [integration options](INTEGRATIONS.md).

See [content review](CONTENT-REVIEW.md) and [product decisions](PRODUCT-DECISIONS.md).


## Student journey update — 11 December 2026

The existing design and academic text are preserved. The library now has URL-backed subject selection and search, explicit topic counts, search recovery, subject-specific empty states for the 28 wider subjects, and clear sample labels. Selecting a subject moves to its topic list. Notes are open by default and have a Read revision note shortcut plus return links at both ends. Downloads include the note introduction, formula and caution as well as the activity. `node check-student-journey.mjs` checks all eight notes, 35 subject entries, empty/saved/unknown states, search state and complete downloads in both appearances.

Before this update the core routes, notes, saving, downloads, drafts, planner and theme choice were functional. Gaps were search leaking between subjects, filter URLs not tracking the selected subject, hard-to-find collapsed notes and no in-library empty subject pages. Wider subject entries, guided-only lab activities, unrestricted tutoring, live image generation, accounts and full teacher-approved curriculum coverage remain explicitly limited.

Open the parent `Archievers-Guardian.html` directly for Windows use. For development, run `node server.mjs` in this directory and open http://127.0.0.1:4173/#home. The parent `PRESENTATION-START-HERE.txt` has exact opening and sharing steps. The hosted Site remains owner-private; public classroom access requires a chosen sharing audience or a separately hosted copy. A static host should publish only `dist/`.

Desktop Chrome navigation, reading, saving, real text download, another subject and search/clear were checked. Phone wrapping and touch navigation were reviewed in source, but responsive browser testing was interrupted by the window being minimised; a fresh phone-device check remains outstanding. Previous release notes describe earlier limitations and should not override this dated result.
