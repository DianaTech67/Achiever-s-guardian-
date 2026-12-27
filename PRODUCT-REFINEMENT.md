# Achievers Guardian product refinement

## Founder acceptance

1. Open [the private HTML file](../Achievers-Guardian-Founder-Review.html) directly in Chrome using File → Open File. Its exact path is `/Users/godfrey/Documents/kiwanuka/code_practice/digital_business/group_project/Achievers-Guardian-Founder-Review.html`.
2. Check for **Private founder review** above the header. Choose **Practical Lab** or **Open all practicals**. Use **Show all** or the investigation selector, choose Physics and Ohm’s law, record a reading, change the voltage, record again, then open the assessment and report.
3. Use **Account → View plans** for UGX pricing. In **Study Space**, try a focus session, minimise it, then return from Learn. Settings exports earlier notes, goals, responses, tasks and progress as JSON. Export practical reports separately inside the lab.
4. Keep this private file outside public hosting. The lab is bundled for local testing only. No payment or online entitlement is created. The separate `../Archievers-Guardian.html` is the free student copy. The local static server (`npm start`, [Home](http://127.0.0.1:4173/#home)) supports offline testing. Neither standalone copy nor the static server supplies shared rooms. Those need the Worker with its database.

## Audit and responsibilities

The initial branch was `feature/virtual-laboratory`. The working tree already contained the lab, restructuring, editorial tools and design changes. A patch and archive were taken outside the tree before editing. The baseline `npm run check` passed. The app remains a hash-routed JavaScript frontend with local progress, a service worker, a Worker API and SQL-backed rooms, entitlements and trials. Review covered the agency guides, product decisions, README, three implementation reports, route handlers, protected script loading, trial expiry, storage, publication tools and build outputs.

The founder sets priorities and signs off on releases. The curriculum specialist checked Mengo and preserved archived lessons. Focus engineering handled timekeeping and original audio. Room engineering handled shared state, invitations and moderation. Lab testing covered experiment selection through report export. Integration covered membership, student data, task consistency, phone usability and build isolation. These roles do not confer independent teacher approval.

### Why the lab appeared inaccessible

The free presentation intentionally omits premium scripts. A file cannot verify a hosted account, and the static server has no entitlement API. Both fall back to membership. The pre-change private file passed the experiment workflow, so a missing catalogue or a broken simulation was not reproduced. The exact file previously opened by the founder could not be established.

The rebuilt private file now identifies itself, links to the lab directly, uses a local loading state and replaces the gate with the bundled workbench under the file protocol. A regression check compares both HTML copies. The Worker checks identity and entitlement before delivering protected scripts. The public cache excludes them. No pilot grant, local flag, query bypass or hosted entitlement change was needed.

## Membership

The approved model supersedes the old feature prices in earlier guides. `dist/membership.js` is the single display configuration. Shared benefits appear once. The selector defaults to Termly.

| Package | Learners | Monthly UGX | Termly UGX | Three terms UGX |
|---|---:|---:|---:|---:|
| Individual | 1 | 12,000 | 30,000 | 90,000 |
| Family 3 | 3 | 28,000 | 72,000 | 216,000 |
| Family 4 | 4 | 35,000 | 90,000 | 270,000 |
| Institutional | Per learner | 6,000 equivalent | 18,000 | 54,000 |

Schools pay termly only. The proposed minimum of 100 learners corresponds to UGX 1,800,000 per term and UGX 5,400,000 for three terms. The enquiry action prepares editable text for manual sharing. It sends nothing. A selection grants no access. Checkout returns 503 even with old merchant settings. Historic USD payment verification, cancellation, revocation, trial history and entitlement records remain for existing accounts. New billing needs server-owned UGX product IDs, term dates, provider verification, entitlement mapping, refunds, renewal and cancellation tests. Family profiles and institution-managed seats need separate authenticated learners and provisioning before sales can begin.

## Study Space and local data

The old planner rebuilt its own list and separately painted a jump-button total and Home summary. It had no general task creation or deletion and omitted rows that failed lesson lookup while still counting them. Separate tabs could retain stale snapshots. The exact reported sequence was unavailable. All rows now render, with fallback text for older tasks. Home, remaining counts, checkboxes and progress derive from one `state.plan` array. Completion is the count of true flags, remaining is total minus completed and progress is zero when empty. Storage events refresh other tabs. Storage failures keep the session usable and warn the learner. No cloud task sync is claimed. Concurrent writes remain last-write-wins.

Home, Learn, Practical Lab and Study Space remain primary. The old notebook link opens Saved and the voice link opens Ask Guardian. Standalone notes, goal forms, planner replacement, notebook promotions and permanent connectivity badges are gone. Old keys remain intact. Earlier notes can be exported before clearing local data. Inline microphone controls are limited to long academic answers, questions, observations, results and conclusions.

Focus accepts 20, 30, 60 and 120 minute presets or 1–240 minutes through hours and minutes. The room offers pause, resume, end, minimise, supported fullscreen, progress and optional half-hour reminders. `guardian-focus-v1` stores the absolute deadline or paused remainder, last result and aggregate study milliseconds. Repainting uses elapsed time. Starting again returns to an active session. Ending early deducts unused time. Reload restores the clock silently. Background suspension can delay visible feedback and interrupt audio.

Silence is the default. Gentle rain, nature, brown noise, lo-fi and soft piano are original 16-second mono Web Audio loops generated locally. No recordings, external music licences or remote streams are required. See [asset credits](ASSET-CREDITS.md). Playback requires user interaction. Switching stops the previous source. Controls adjust local gain and mute. Ending releases the player.

## Private rooms

Apply `drizzle/0002_room_mode.sql` once after earlier migrations before deploying the updated Worker. The additive migration keeps existing rooms as Discussion and preserves expiry. Silent Study requires 1–120 minutes. Discussion allows the same range or an untimed two-hour lifetime. The server validates membership, mode, start and expiry. Clients derive time from server timestamps and poll about every six seconds for silent rooms or 3.5 seconds for discussion. Counts describe members, without live presence claims. The tab retains a temporary membership credential for reconnecting. Hosts can remove members and end rooms. Discussion supports chat, reporting and hiding messages. Silent Study rejects chat on the server. Audio stays local. External Jitsi is optional for Discussion and uses a separate meeting identifier.

## School catalogue

The [official Mengo O-Level list](https://www.mengoss.sc.ug/?q=OL) matched all 21 proposed subjects after normalising History and Entrepreneurship spellings, CRE and ICT. The available web snapshot was roughly four months old and did not establish class combinations. Class filters use the existing NCDC topic mappings. Confirm actual combinations with the school.

`curriculumProfiles.mengo` in `dist/academic.js` selects the pilot IDs. A new school can supply another profile using the same subject registry. Browse, search, subject shortcuts, Home totals and guidance use the active set. Of 612 entries, 42 are worked guides, 318 are overviews and 252 are indexes. All 903 original topic IDs remain accessible. No new full lessons were published. The S3 Business Planning exercise now uses stationery sales to avoid showing obsolete lab and voice offers. The worked calculation gives UGX 75,000 projected revenue and UGX 60,000 if five books remain unsold. The original syllabus reference remains. Teacher review is pending.

## Completion and evidence

| Requirement | Status | Evidence or limit |
|---|---|---|
| Audit, architecture, navigation and approved themes | Implemented and verified | Baseline checks, route checks, both modes and three widths |
| Four membership plans and period selector | Implemented and verified | Chrome checked every price, learner count, selection and enquiry state |
| Live payments and multi-learner administration | Blocked | No approved merchant integration, provisioning backend or institutional billing administration |
| Authorised private lab | Implemented and verified | All 30 selections rendered across 12 subjects, with 12 Three.js, three SVG, one spreadsheet and 14 guided activities |
| Lab workflows | Implemented and verified | Physics Ohm’s law, Chemistry chromatography, Biology diffusion, Mathematics probability and ICT spreadsheet. Controls, observations, assessment retry and success, report save, download contents, reload, reset and catalogue return passed |
| Task consistency and data recovery | Implemented and verified | Empty, create, repeat, reopen, both deletion cases, last deletion, progress, navigation, reload, cross-tab updates, simulated storage denial and legacy JSON export |
| Personal timing and summary | Implemented and verified | 20 minutes, invalid durations, custom 1 h 12 min, pause, reload, navigation, minimisation, early end and accelerated-clock completion |
| Generated audio | Implemented and verified | Five running Chrome audio contexts in sequence, nonzero samples, volume, gain fade to mute, unmute, silence after reload, manual restart and cleanup |
| Silent and discussion room logic | Implemented and verified | Two isolated Chrome clients, real Worker API logic and SQLite. Invitation, late join, clock agreement, reload, interruption and reconnect, separate sound, host removal, reporting, hiding, invalid invites, closure and accelerated database expiry |
| Hosted room behaviour | Implemented but not fully verified | A local route adapter exercised SQL and API logic. No production D1, physical cross-device or external meeting test |
| Mengo subject list and inactive resources | Implemented and verified | 21 active subjects, aliases, search, class filters, archive and saved links |
| Class-specific combinations and comprehensive new content | Intentionally deferred | School confirmation needed. Full lesson writing is outside this assignment |
| Inline speech, authentication and trials | Implemented but not fully verified | Fixture checks cover permission denial, consent, expiry, revocation and unsupported browsers. Physical microphone, live identity and provider checks remain |
| Responsive design and accessibility | Implemented but not fully verified | Chrome at 390, 768 and 1440 pixels, keyboard input, touch-sized controls and visual checks. No formal contrast or screen-reader audit, Safari or physical-device certification |
| Offline files and protected assets | Implemented and verified | Offline reload retained Dark Mode, portrait and Learn. Public lab stayed gated. Worker denied premium files and private/source paths |
| Production deployment | Intentionally deferred | No authorisation to publish, merge or push. SQL changes have only run against test databases |

### Commands and outputs

The following passed on the integrated working tree.

```sh
node prepare-offline.mjs
npm run check
npm run build
node check-built-worker.mjs
node check.mjs
node check-student-journey.mjs
node check-themes.mjs
node build-presentation-app.mjs
node build-founder-preview.mjs
node check-presentation-app.mjs
git diff --check
```

The suite includes 23 service checks using real SQLite with mocked external providers, scientific calculations, level filters, reports, scene disposal, editorial review, voice lifecycle, profile, membership, tasks and focus. Worker output contains 45 assets, 903 contexts and 7,003,530 bytes. Cache v26 lists 35 free assets. The free HTML is 1,244,106 bytes and the private copy is 2,049,097 bytes.

Chrome captured 48 screen and mode combinations plus setup, offline and room evidence. No page errors or document overflow were reported in the primary and lab runs. The room tests deliberately provoked rejection of invalid and expired access. Full-page captures can show the fixed mobile bar over the initial viewport boundary. The pages scroll beneath it.

Local evidence is in `/Users/godfrey/.codex/visualizations/2026/12/18/01a28a15-e428-7993-9a3d-37854a029441/refinement`. The browser scripts were temporary local QA tools. Rebuild both HTML files in order whenever the app changes. Coordinate edits to the shared route handlers, generated Worker, cache version, migration journal and existing uncommitted content before integration. Keep the private file outside the distribution directory.

## Files changed in this refinement

Compared with the working tree at assignment start. Plus signs identify new files.

```text
M ASSET-CREDITS.md
+ PRODUCT-REFINEMENT.md
M README.md
M build-founder-preview.mjs
M build-presentation-app.mjs
M check-built-worker.mjs
+ check-focus.mjs
M check-hubs.mjs
M check-inline-voice.mjs
M check-learning.mjs
M check-presentation-app.mjs
M check-services.mjs
M check-themes.mjs
M check-upgrade.mjs
M check.mjs
M dist/academic.js
M dist/app.js
+ dist/focus.css
+ dist/focus.js
M dist/hubs.css
M dist/hubs.js
M dist/humanities-curriculum.js
M dist/index.html
+ dist/membership.js
M dist/page-layouts.js
M dist/platform.js
+ dist/rooms.css
+ dist/rooms.js
M dist/scenario-ui.js
M dist/server/index.js
M dist/student-journey.js
M dist/sw.js
M dist/trial.js
M dist/welcome.js
+ drizzle/0002_room_mode.sql
M drizzle/meta/_journal.json
M package.json
M prepare-offline.mjs
M worker/core.mjs

```

## Final Git status

This includes prior contributors’ changes. Nothing was staged, committed, pushed or deployed.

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
 M dist/humanities-curriculum.js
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
 M dist/student-journey.js
 M dist/style.css
 M dist/sw.js
 M dist/themes.css
 M dist/themes.js
 M dist/trial.js
 M dist/voice.js
 M dist/welcome.js
 M drizzle/meta/_journal.json
 M package.json
 M prepare-offline.mjs
 M server.mjs
 M worker/core.mjs
?? APPLICATION-RESTRUCTURING.md
?? LAB-IMPLEMENTATION.md
?? PRODUCT-REFINEMENT.md
?? VISUAL-REDESIGN.md
?? check-editorial.mjs
?? check-focus.mjs
?? check-hubs.mjs
?? check-inline-voice.mjs
?? check-learning.mjs
?? content/README.md
?? content/editorial.mjs
?? dist/assets/guardian-student.webp
?? dist/focus.css
?? dist/focus.js
?? dist/fonts/Jakarta-LICENSE.txt
?? dist/fonts/jakarta.woff2
?? dist/hubs.css
?? dist/hubs.js
?? dist/learn.css
?? dist/membership.js
?? dist/published-lessons.js
?? dist/rooms.css
?? dist/rooms.js
?? drizzle/0002_room_mode.sql
```
