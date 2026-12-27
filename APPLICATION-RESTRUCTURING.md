# Achievers Guardian application restructuring

## Audit and integration approach

Work stayed on `feature/virtual-laboratory`. The starting tree contained 13 modified tracked files and the new LAB-IMPLEMENTATION.md from the preceding laboratory assignment. I inspected the diff and retained a separate local patch and report copy before editing. Recent history includes DianaTech67’s team and business documentation and dennis’s site and credential-exclusion changes. The existing lab, documentation and contributor history remain intact. No stash, commit, merge, remote push or deployment was performed.

The baseline `npm run check` passed, including 903 topic routes, 21 service checks and 30 practicals. The app uses classic JavaScript scripts loaded in order, hash routing, browser storage and a service worker. The generated Worker serves the free app and topic URLs and checks authenticated access before returning protected assets. The existing D1 schema covers private rooms, moderation, billing, entitlements, rate limits and a shared trial. The static preview has no account API. No database change, new runtime dependency, design system or frontend framework was needed.

The founder’s priorities were recovering study material, understanding explanations and practising without equipment. The learning specialist connected explanations and practice. The platform specialist reused protected dictation with explicit consent. The editorial specialist separated private drafts from public lessons. Integration covered study planning, private rooms, access controls, the laboratory and responsive QA. The founder retains release approval. This was software and internal content review, without independent teacher certification.

## Navigation and student experience

Previously the sidebar and mobile bar listed Home, Subjects, Ask & Learn, Practical lab, My plan, Voice dictation, Study rooms and Membership. Both now render the same four links. Established hashes stay valid so previously saved links need no migration.

| Destination | Routes and behaviour |
| --- | --- |
| Home | `#home` links the three core functions, the last three opened learning resources, a related investigation where mapped, reading and saved counts, and the next unfinished session. `#notebook` still opens the older notebook. |
| Learning Hub | `#library`, subject and saved collections, class and query filters, `#topic/ID`, `#lesson/ID`, `#ask` and new `#learn/ID`. The hub keeps the topic open when asking for help. |
| Practical Lab | `#lab` and `#lab?activity=density` use the existing access gate. The selected activity opens after access verification. Invalid IDs give a return link. |
| Study Hub | `#plan` for personal study and `#meetings` for group study. Existing `?room=` invitations still work. A `?topic=` link can append a session without replacing a plan or prefill a room objective. It never sends a message automatically. |

The header opens Account, with links to Membership, Appearance, Settings, installation and privacy. Membership is also in the desktop sidebar and footer. The old `#voice` URL remains a protected compatibility view without a primary navigation entry. The brand, photos, typography and Female/Male themes remain shared.

**Learning.** The 903 S1–S4 entries include 42 worked guides, 355 overviews and 506 indexes. Eight earlier scenario activities remain available under all classes because their exact year placement is unverified. There are seven new short numerical checks with hints and working. Open answers are for self-review. Existing illustrations, downloadable material, saved resources and supported local equation calculations remain available. An index is labelled and cannot be marked as a finished note. Guardian uses topic, lesson, class and subject context. Only consented live turns enter live history. Missing services and unsupported questions receive explicit feedback. S5–S6 remains future work.

**Lab.** The catalogue still contains 16 interactive activities, including the spreadsheet and three SVG investigations, plus 14 guided tasks across 12 subjects. The 12 Three.js modes, safety notes, calculations, plots, reports, exports and reset behaviour are retained. See [the earlier inventory](LAB-IMPLEMENTATION.md). Integration changes are confined to topic links, an invalid-link guard, the Ask Guardian shortcut and mounting inline dictation.

**Study.** The existing browser notebook key and saved task structure are unchanged. Goals and substantial notes save explicitly. Plans rotate across selected priorities over 3, 5 or 7 days. Sessions can also be added individually. Replacing a plan resets its checklist only when requested. The focus timer supports pause, resume and reset, keeps time across hub navigation and ends when the tab is reloaded or closed. Personal data stays in this browser. Shared-phone reset clears the new local fields too. Private room invitation codes, nicknames, two-hour expiry, text messages, host controls, reporting and separate Jitsi links retain their existing services.

## Publishing and dictation

The [editorial CLI](content/README.md) takes a source citation, permission record, authorised excerpt and existing topic ID. It prepares a structured template or accepts a structured proposal. An editor reviews and edits the private draft. Approval is tied to the exact revision, and publication is a separate action. Edits require renewed approval. Only the public lesson fields are exported. Source excerpts, permissions, drafts and reviewer identities stay outside the app. OS account permissions and repository publication rights control access. A reviewer identifier records the decision and does not authenticate a reviewer. There is no hosted editorial dashboard or live AI draft generator. AI-assisted proposals go through the same review. No teacher upload or general lesson access code is required.

Published lessons support objectives, prerequisites, explanation, real-world and worked examples, structured tables, exploration responses, checked options, remedial feedback, summary, source and review status. The renderer escapes text and never executes proposal code. The build validated **zero** new publications. Test fixtures were private and never entered the released catalogue. Existing public topic URLs remain canonical. The sitemap can include a published lesson’s topic while continuing to exclude provisional and shared-framework items.

Dictate is available for Guardian questions, legacy and published lesson responses, workbench observations, report results and conclusions, and substantial study notes. It is absent from searches, invite codes, names, measurements, short goals and room chat. Opening a page never starts recognition. A deliberate start requires verified dictation access on the hosted app. Students can edit completed phrases before saving or sending. Permission denial, unsupported browsers, navigation, hidden pages and expiry are handled. The browser may process audio online. The app does not store audio.

## Commercial decision still open

The backend still models two separate US$5 monthly entitlements for lab and dictation, a shared one-time 72-hour trial and free general academic access. Charging remains disabled. The proposed individual UGX 12,000 monthly or 30,000 per term, family of three 28,000 or 72,000, family of four 35,000 or 90,000 and institutional 18,000 per learner per term are proposals only. They need product decisions on included features, term boundaries, account ownership, seat assignment and migration. Existing currency, amount, recurrence and feature checks cannot validate those offerings. No family or institutional account capability, live billing or successful transaction is claimed.

## Files and ownership

| Files | Responsibility |
| --- | --- |
| dist/index.html, dist/app.js, dist/welcome.js, dist/themes.js | Shared entry points, route ownership, four-link navigation, progress, reset and names |
| dist/hubs.js, dist/hubs.css, dist/page-layouts.js | Hub controls, account, lesson renderer, planner, timer, group links and responsive adjustments |
| dist/academic.js | Filters, content classifications, practice, contextual Guardian and lab mappings |
| dist/platform.js, dist/voice.js, dist/trial.js, dist/lab-workbench.js | Access states, opt-in dictation, fallback, lab links and mounting |
| content/editorial.mjs, content/README.md, dist/published-lessons.js | Private editorial workflow, instructions and reviewed public bundle |
| package.json, prepare-offline.mjs, dist/sw.js, build-worker.mjs, dist/server/index.js | Verification scripts, cache revision 24, public topic context, sitemap and generated Worker |
| build-presentation-app.mjs, build-founder-preview.mjs | Embedded hub styles and local file-only review support |
| check-hubs.mjs, check-learning.mjs, check-inline-voice.mjs, check-editorial.mjs, check-built-worker.mjs, check.mjs | Hub, learning, speech, editorial, asset and cache regression checks |
| README.md, APPLICATION-RESTRUCTURING.md | Current usage and integration record |

Other changes visible against Git HEAD in dist/lab3d.js, dist/practical-catalog.js, dist/practical-upgrade.css, check-lab-voice.mjs, check-services.mjs and LAB-IMPLEMENTATION.md belong to the preceding lab work. The two assignments share some integration and generated files. Review dist/app.js, dist/platform.js, dist/index.html, dist/lab-workbench.js and build scripts when combining branches. Regenerate the service worker and embedded Worker after integration. Keep the private founder file outside dist. Never deploy the raw static tree.

## Verification and local reproduction

Run from the repository root with Node.js, npm and Python 3 available. The service test runner accepts PYTHON when the executable has another name.

```sh
node prepare-offline.mjs
npm run check
npm run build
node check.mjs
node check-themes.mjs
node check-student-journey.mjs
node check-built-worker.mjs
node build-presentation-app.mjs
node check-presentation-app.mjs
node build-founder-preview.mjs
git diff --check
npm start
```

All listed checks and both standalone builders passed. The expanded suite includes 903 routes, both themes, 21/21 SQLite-backed service checks, 30 lab activity views and assessments, 12 scene constructions and disposal, speech lifecycle fixtures, lesson publication restrictions, learning context, data preservation, navigation, timer and plan checks. Worker tests verified premium denials and no-store responses. Offline preparation included 47 free entries. The production build emitted 56 embedded assets and 903 topic contexts, 9,642,474 bytes.

1. Open [the free preview](http://127.0.0.1:4173/#home). In Learning Hub choose S1 Physics, search density and open Measurements in Physics. Enter 3 for the density check, ask Guardian to explain this topic, save it and choose Plan revision.
2. Add a session, save notes, start and pause a timer, check off a task, reload and open Group study. Confirm that the topic is prefilled. Use Account to inspect Membership. The static server cannot verify accounts, start hosted trials or connect rooms.
3. On macOS run `open ../Achievers-Guardian-Founder-Review.html` or open that private file directly from disk. Follow the same topic’s lab link to Density. Record a reading, open the report and inspect optional dictation. The file-only review grants no hosted membership. The separate free presentation is `../Archievers-Guardian.html`.
4. After the first connected static load, set the browser offline and reload the saved collection. Confirm the free catalogue appears and the protected lab stays locked.

**Actual browser verification.** Isolated headless Chrome exercised desktop and tablet navigation at 1330 and 768 CSS pixels and phone navigation at 320 and 360 pixels, with both appearances represented. Inspected screenshots and tested all four destinations, subject/year/search filters, correct numerical feedback, inline local Guardian, unavailable dictation access, saved topics, goals and notes, timer pause, session completion, plan rebuild and reload, room prefilling, appearance and membership, offline reload, lab deep link, simulated measurement, report dictation placement, missing activity and Back/Forward. No uncaught page exceptions or measured horizontal page overflow in the tested views. The static server logged expected account API 404s and forced offline requests reported disconnection. Browser speech permission, recognition results, expiry and provider responses used automated fixtures. No physical microphone, hardware GPU, real merchant, hosted identity, live AI, real multi-device room or other browser certification.

**Git status.** The review tree on `feature/virtual-laboratory` contains 25 modified tracked files and 11 untracked files including this report and the earlier lab work. Nothing is staged. No remote changes.
