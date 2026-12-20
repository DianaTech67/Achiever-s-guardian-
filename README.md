# Achievers Guardian

A student-led Uganda S1–S4 revision app. The established Female/Male designs, supplied imagery and AG logo are retained. The founder approved public free access on 15 December 2026, with live AI and payments visibly inactive until real provider accounts are configured.

## Current academic scope

There are 903 source-linked curriculum entries across the 35-subject menu: 42 extended worked guides, 355 concise topic overviews and 506 syllabus-index entries. These are not 903 complete lessons or distinct official topics. The index includes 210 entries from a common local-language framework requiring language-specific adaptation; one Kiswahili heading is provisional. All classes/subjects/source pages are visible. Independent teacher approval and complete chapter/subtopic teaching material remain outstanding.

The official-source audits are SCIENCE-SOURCE-AUDIT.md, HUMANITIES-SOURCE-AUDIT.md and ADDITIONAL-SOURCE-AUDIT.md. Original earlier scenario activities are retained. No commercial textbooks were copied. The wider official resource links remain available.

## Functions and honest service states

- Subject and class selection, full catalogue search including aliases, source-linked topic pages, saved topics and original-guide downloads.
- Typed Guardian help: included guides plus checked linear/simultaneous calculations work locally. A server-side OpenAI Responses integration supports future open-ended conversation; no AI key is configured, so the app says it is inactive and never fabricates a live response.
- Invite-only study rooms use D1-backed text messages across devices, topic agendas, nicknames, host hide/remove/end controls and reports. Rooms expire after two hours; reports after one day through request-triggered cleanup. Voice/video opens Jitsi separately, with its own moderator sign-in and permissions.
- Laboratory: 37 activities, 12 Three.js apparatus modes, correct activity-specific setups and a working ICT readings/mean/chart/CSV workspace. Production assets require a server-verified entitlement. They are not included in the public offline cache.
- Laboratory and dictation are separate US$5/month plans. Real charging is disabled. The provider integration is not live-approved: merchant onboarding, current provider-schema confirmation, renewal/refund reconciliation and end-to-end sandbox tests remain mandatory before BILLING_ENABLED may be turned on.
- Sound settings and explicit read-aloud controls. Dictation support varies by browser and may require data; audio is not stored by this app.
- Installable HTTPS web-app manifest, 192/512PNG icons, installation page, offline caching of free material, public topic URLs, robots and sitemap. Google indexing and app-store listing are separate; neither is guaranteed.

## Run and build

On Windows, run `node server.mjs` here and open http://127.0.0.1:4173/#home for the free local preview. This static preview does not connect D1 services or payment providers. The parent Archievers-Guardian.html is a standalone free presentation copy; shared services require the hosted HTTPS app.

`npm install` installs the icon-export build dependency. `node render-app-icons.mjs` exports the existing vector/logo asset without AI generation. `node prepare-offline.mjs` prepares the public cache list. `node build-worker.mjs` embeds the static assets and server context into dist/server/index.js; `.openai/hosting.json` uses the existing Site ID and the logical DB D1 binding. There are no provider keys in the frontend or generated Worker source.

`node build-presentation-app.mjs` builds the free one-file presentation. `node build-founder-preview.mjs` builds a separate private founder-only lab/dictation review artifact outside dist. That review copy is not deployed and is not proof of a paid subscription.

## Verification

Run `node check-upgrade.mjs`, `node check-services.mjs`, `node check-lab-voice.mjs`, `node check.mjs`, `node check-themes.mjs`, `node check-built-worker.mjs` and `node check-presentation-app.mjs` after their relevant build steps. Service tests execute the real SQL in an isolated SQLite database; provider calls use clearly labelled fixtures. They do not prove live AI, merchant billing, browser microphone behaviour or actual WebGL output.

The Windows Computer Use native pipe was unavailable in this session even after the documented recovery attempt. Fresh desktop/phone visual QA must not be claimed. Hosted API and cross-client room checks are recorded separately in the final release record when completed.

Exact opening, installation and account-activation steps are in the parent PRESENTATION-START-HERE.txt and Business-Model-and-Launch-Checklist.txt.


## Welcome and seven-day trial update

Home now opens a three-slide photographic welcome with manual Previous/Next/dot controls, both existing appearances, free-topic/study-room/trial shortcuts, and a link to the retained notebook. It does not autoplay or intercept deep links.

A signed-in learner can explicitly start one shared seven-day laboratory/dictation trial. The new append-only 0001 migration stores start/end timestamps per account; repeated/concurrent starts, browser refresh and another device keep the same expiry. The trial does not collect payment details, start recurring billing, or unlock live AI. At seven days the server denies premium asset access; the open UI rechecks access at the deadline and stops dictation/3D. An active paid subscription remains independent. Trial records are not removed by clearing local notebook progress.

Automated checks cover authentication/origin, concurrent start idempotence, cross-device account status, exact expiry, expired-trial restart denial, paid-feature separation, carousel controls and open-workspace shutdown. Signed-in hosted trial activation still needs a real learner/account check; test fixtures do not consume anyone's real trial.
