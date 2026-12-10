# Five designed pages and a saved appearance setting

The founder requested dedicated photographic designs for Notebook, Subjects, Ask & Learn, Practical Lab and My Plan, plus clearly distinct Girl and Boy styles using her supplied pictures. These are appearance choices available to any learner, not personal gender data collected by the product.

## Page layouts

- **Notebook:** photographic cover, a pair of study photos and subject cards.
- **Subjects:** a classroom/book-themed cover, photographic subject buttons, topic search, saved filters and a study-photo rail.
- **Ask & Learn:** a photo cover, a writing workbench, suggested situations and a visual reasoning trail.
- **Practical Lab:** a photo cover, circuit workbench, readings, graph, preparation notes and a photo panel. Study photos are decorative; the labelled circuit remains the scientific illustration.
- **My Plan:** a photo cover, subject/time controls, day-by-day session cards, actual checklist progress and a study-photo rail.

Lesson reading pages also receive a photographic chapter strip and the selected palette. Settings exposes the same appearance controls as the persistent top-bar button.

## Girl style

Blush pink, lilac, rounded panels, handwritten accents and photo-card details. Uses the original pink/lilac study references, the newly supplied pink desk and the classroom photo. The supplied illustration was not used; no new imagery was generated.

## Boy style

Black/navy, blue accents, straighter panels, bold type and unrotated photo cards. Uses the supplied headphones/tablet setup, reader surrounded by books, library reader, laptop/notebook desk and close-up of reading/writing. Girl-style photos are replaced across the home page, covers, sidebar, subject cards and photo rails.

## Behaviour

The top-bar style button opens a two-option dialog. Settings also shows both choices. The preference is stored under a separate local browser key and is applied before the main styles render to reduce flashing. It applies to every route and survives refresh. It does not reload the page, clear drafts or reset the current simulator. Clearing notebook progress preserves the selected style.

The first connected load caches the complete app, both photo sets and local fonts. External source links still need internet. There are no live provider connections or paid image-generation requests in this update.

## Checks

`node check.mjs` passed for scenario records, writing UI, safe draft display, equations, selected calculations and offline assets. `node check-themes.mjs` passed for both preferences, matching photo sets, all page layouts, plan progress and no page reload on style changes. The founder approved a renewed browser check, but the saved browser origin permission still denied access. That setting was not bypassed; the current visual layout remains unverified in a browser. Static files total approximately 1.66 MB before transfer compression and are cached for offline access.
