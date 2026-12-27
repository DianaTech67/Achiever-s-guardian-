# Achievers Guardian

A student-led Uganda S1–S4 revision app. Use the sun or moon in the header to switch between Light Mode and Dark Mode. See [the redesign report](VISUAL-REDESIGN.md) for previews and verification. The founder approved public free access on 15 December 2026, with live AI and payments visibly inactive until real provider accounts are configured.

## Four destinations

Home connects Learn, Practical Lab and Study Space. Use Account for membership, appearance, settings and privacy. Dictation is optional on substantial responses. [Product refinement and acceptance testing](PRODUCT-REFINEMENT.md) supersedes earlier design and commercial notes.

The internal team prepares authorised material, reviews a specific draft and publishes it through the [editorial workflow](content/README.md). Students do not need a teacher-issued code. There are currently no publications in the new structured format. The earlier guides and practice activities remain available.

## Current academic scope

Learn starts with the 21-subject [Mengo O-Level profile](https://www.mengoss.sc.ug/?q=OL). Its 612 entries include 42 worked guides, 318 overviews and 252 syllabus indexes. Class combinations need school confirmation. Archived topics and earlier saved work remain available by link.

There are 903 source-linked curriculum entries across the 35-subject menu: 42 extended worked guides, 355 concise topic overviews and 506 syllabus-index entries. These are not 903 complete lessons or distinct official topics. The index includes 210 entries from a common local-language framework requiring language-specific adaptation; one Kiswahili heading is provisional. All classes/subjects/source pages are visible. Independent teacher approval and complete chapter/subtopic teaching material remain outstanding.

The official-source audits are SCIENCE-SOURCE-AUDIT.md, HUMANITIES-SOURCE-AUDIT.md and ADDITIONAL-SOURCE-AUDIT.md. Original earlier scenario activities are retained. No commercial textbooks were copied. The wider official resource links remain available.

## Functions and honest service states

- Subject and class selection, full catalogue search including aliases, source-linked topic pages, saved topics and original-guide downloads.
- Typed Guardian help: included guides plus checked linear/simultaneous calculations work locally. A server-side OpenAI Responses integration supports future open-ended conversation; no AI key is configured, so the app says it is inactive and never fabricates a live response.
- Invite-only study rooms use D1-backed text messages across devices, topic agendas, nicknames, host hide/remove/end controls and reports. Timed rooms last 1–120 minutes. Untimed Discussion expires after two hours. Reports expire after one day through request-triggered cleanup. Voice/video opens Jitsi separately, with its own moderator sign-in and permissions.
- Laboratory: 30 activities (see [integration review](LAB-IMPLEMENTATION.md)), 12 Three.js apparatus modes, correct activity-specific setups and a working ICT readings/mean/chart/CSV workspace. Production assets require a server-verified entitlement. They are not included in the public offline cache.
- The four integrated UGX plans are defined in `dist/membership.js`. Termly is the default. A year means three terms. Schools pay termly only. New checkout is disabled even if historical billing credentials are configured. Legacy records, verification, revocation and cancellation remain separate. Seat provisioning, institutional administration and UGX merchant validation are pending.
- Sound settings and explicit read-aloud controls. Dictation support varies by browser and may require data; audio is not stored by this app.
- Installable HTTPS web-app manifest, 192/512PNG icons, installation page, offline caching of free material, public topic URLs, robots and sitemap. Google indexing and app-store listing are separate; neither is guaranteed.

## Run and build

Run `npm start` and open [the local app](http://127.0.0.1:4173/). Select Practical Lab directly. The loopback development server loads lab and dictation assets without changing account records. Use a current Node version with `node:sqlite` for temporary local study rooms. Room state disappears on restart. Never expose the development server publicly.

`npm install` installs the icon-export build dependency. `node render-app-icons.mjs` exports the existing vector/logo asset without AI generation. `node prepare-offline.mjs` prepares the public cache list. `npm run build` validates the published lesson bundle and embeds the static assets and server context into dist/server/index.js; `.openai/hosting.json` uses the existing Site ID and the logical DB D1 binding. There are no provider keys in the frontend or generated Worker source.

`node build-presentation-app.mjs` builds the free one-file presentation. `node build-founder-preview.mjs` builds a separate private founder-only lab/dictation review artifact outside dist. That review copy is not deployed and is not proof of a paid subscription.

## Verification

Run `npm run check` (Node and Python 3), `node check.mjs`, `node check-themes.mjs`, `node check-built-worker.mjs` and `node check-presentation-app.mjs` after their relevant build steps. Service tests execute the real SQL in an isolated SQLite database; provider calls use clearly labelled fixtures. They do not prove live AI, merchant billing, browser microphone behaviour or actual WebGL output.

Chrome viewport checks covered desktop, tablet and phone layouts in the integrated build. Hosted account checks, physical-device microphone behaviour and live payment verification remain separate release tasks.

## Welcome and three-day trial update

Home includes a six-second carousel with pause and reduced-motion support, three study shortcuts, recent learning and live task counts. Earlier notes and goals are included in the local progress export in Settings.

A signed-in learner can explicitly start one shared 72-hour laboratory/dictation trial. The new append-only 0001 migration stores start/end timestamps per account; repeated/concurrent starts, browser refresh and another device keep the same expiry. The trial does not collect payment details, start recurring billing, or unlock live AI. At 72 hours the server denies premium asset access; the open UI rechecks access at the deadline and stops dictation/3D. An active paid subscription remains independent. Trial records are not removed by clearing local data.

Automated checks cover authentication/origin, concurrent start idempotence, cross-device account status, exact expiry, expired-trial restart denial, paid-feature separation, carousel controls and open-workspace shutdown. Signed-in hosted trial activation still needs a real learner/account check; test fixtures do not consume anyone's real trial.

## Current review workflow

Run `node prepare-offline.mjs`, `npm run check` and `npm run build`. The shared lab totals are generated from the protected catalogue at startup and build. The Worker still checks access on every protected asset. For optional standalone presentations run `node build-presentation-app.mjs` then `node build-founder-preview.mjs`. Keep the founder file private.

Study Space keeps tasks and personal timers in this browser. Hosted Study Rooms requires the connected Worker and database. Apply pending migrations in order, including `drizzle/0002_room_mode.sql`, before releasing the room changes. Do not reapply previously installed migrations. See the current report for test boundaries.
