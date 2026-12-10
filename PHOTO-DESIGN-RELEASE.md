# Photo moodboard design update

The founder explicitly authorised using her three supplied photographs as backgrounds and design imagery in Archiever’s Guardian. The current design includes all three original images, copied without AI generation or restyling:

- `assets/pink-study.jfif`: the pink notebook and desk photograph, used as the home hero background and decorative card covers.
- `assets/lilac-desk.jfif`: the lilac notebooks and headphones photograph, used in the moodboard, sidebar and practical panel.
- `assets/study-mood.jfif`: the learner at a study desk photograph, used in a taped photo card and decorative subject covers.

The typography now uses locally bundled Nunito for rounded, readable UI and Caveat for handwritten accents. Font licences are included under `dist/fonts`. The design uses pink, purple and dark accents, a photo collage, tape details and a study-mode sticker. Reading and writing panels remain readable over the photographic page background.

All seven starter subject cards are visible on the home page. Scenario activities, saved writing, downloads, the practical and revision planner remain available. No API keys, paid image-generation requests or connected-app account operations were added.

## Current connections scope

The founder said she does not have the provider accounts and then instructed us to leave connections aside for now. The app therefore does not claim that Google Drive, Canva or Higgsfield is connected. A Higgsfield authentication check returned not connected; no generation was submitted. The Sites connector-eligibility tool was unavailable in this session, so hosted plugin integration could not be established. This work was deferred at the founder’s request.

## Validation

The development checks pass for all eight scenario records, model responses, writing UI, draft escaping, equation calculations, selected scenario calculations, circuit calculations, manifest and offline dependencies. The three photos and three font files are included in the offline cache. Static files total approximately 1.02 MB before transfer compression; the photos and fonts are cached after the first connected load.

A browser preview was attempted but origin permission was declined. No alternative browser route or screenshot tool was used to bypass that decision. Consequently the updated photo layout has not received a fresh visual browser inspection. Previous revisions received phone checks; those do not certify this new layout. The founder should review the current live version on her phone.
