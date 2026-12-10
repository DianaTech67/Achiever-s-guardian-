# Five designed pages and a saved appearance setting

## Final presentation polish

The Female theme was subsequently softened from near-white to warm cream/peach-blush. This includes the header, sidebar, bottom navigation, page backgrounds, reading cards, forms and photo frames. Small decorative Labubu cutouts were added to the header, banners and sidebar, away from interactive controls and lesson text. They are hidden in Male appearance. The cutout was sourced rather than generated; see ASSET-CREDITS.md.

The visible options are now **Female** and **Male**. Male uses a charcoal/black base, warm-gray gradients, stone surfaces, cream buttons and restrained blue-gray accents. It no longer uses navy as its main surface colour. The existing saved appearance preference is preserved. Female retains the pink/lilac design.

`node build-presentation-app.mjs` creates `../Archievers-Guardian.html`: a single-file, offline presentation copy embedding all photos, fonts, styles and scripts. `node check-presentation-app.mjs` runs its page and theme logic without a server. The portable copy does not need live account connections; external source links still require internet. Browser visuals remain unverified because of the saved permission restriction.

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
