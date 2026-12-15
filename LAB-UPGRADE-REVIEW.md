# Practical upgrade review — 15 December 2026

## Student problem and changes

The founder reported that ICT practicals displayed chemical apparatus and that Physics appeared to offer only electricity. Inspection confirmed two defects: the same generic science-bench photograph was injected into every guided activity, and a search/filter with no matches retained the previously selected practical. Both are corrected.

The catalogue now contains 28 original activities. Physics has eight options, including density, pendulum, reflection, circuits, spring extension, turning effects, refraction and qualitative air expansion. There are six Biology options, four Chemistry options and subject-specific guided activities in Agriculture, Geography, ICT, food technology, design, art, PE and performing arts. This is a representative selection, not an exhaustive official practical list.

Twelve modes have solid Three.js apparatus views. The four new modes are spring/stand/load/ruler; pivot/beam/load; transparent boundary/light rays; and flask/balloon/warm-water bath. The apparatus arrangement and drawing references belong to the activity. Guided activities have their own checklist, method and report, with no claim that a 3D simulator exists for them. The shared AI science-bench photograph is no longer used as the practical reference or workspace.

ICT now has a working spreadsheet exercise: editable repeated readings, calculated means, a column chart, equivalent AVERAGE formulas and a calculated CSV download. It uses a computer-style workspace, not beakers. Blank/invalid values block chart/export rather than becoming zero. CSV exports values; it does not claim to preserve a spreadsheet workbook, formulas or chart objects. The focused exercise does not replace Excel or LibreOffice.

Changing subject clears the previous search. Searching synchronises the selected practical with the matching set, preserves the typing focus and shows a clear empty state when there are no matches. It never falls back to an unrelated old activity.

## Source checks and academic review

- [NCDC Physics syllabus](https://ncdc.go.ug/wp-content/uploads/2024/02/PHYSICS_Syllabus_compressed.pdf): PDF pp.19–20 support measurement/density; p.30 turning effects; p.33 Hooke's law; p.40 refraction; p.26 expansion. These are one-based PDF pages, not printed-page numbers.
- [NCDC ICT syllabus](https://ncdc.go.ug/wp-content/uploads/2024/02/ICT_Syllabus.pdf): PDF p.20 Spreadsheet I and p.25 Spreadsheet II support spreadsheet calculations and chart presentation. The interface focuses on a small original repeated-readings example rather than copying the syllabus's sample tables.
- The Physics source expressly keeps S1 gas expansion qualitative. An initial idea for a gas-law calculation was therefore rejected. The delivered air-expansion mode changes an illustrative balloon with a temperature setting; it does not calculate or predict an actual gas volume. A cooling-curve activity was also not delivered because syllabus guidance would make its placement uncertain.
- Spring extension uses ideal x = F/k within an explicitly assumed elastic region. The app does not establish the safe limit of a real spring.
- Turning effect uses force multiplied by perpendicular distance, in N m. The model represents one force's moment and does not pretend that this alone establishes beam balance.
- Refraction uses the stated air-to-higher-index ideal boundary and angles to the normal, not angles to the surface. It does not assert that rays always bend towards the normal when leaving a medium.
- Existing osmosis remains a percentage-change calculator from entered masses, not a prediction of tissue response to a made-up concentration. Onion-cell guidance does not invent chloroplasts in bulb epidermis.
- Added plant-water-loss and commercial-amylase activities are original guided extensions with explicit controls, no eating/tasting and teacher supervision. Their exact class/outcome mapping and independent Biology teacher approval are pending.

This is an internal AI-assisted review, not independent teacher approval or certification of complete UNEB practical coverage. Every real experiment still needs a school's approved apparatus, risk controls and subject-teacher protocol.

## Checks

`node check-lab-voice.mjs` passes all 28 activity/report renderings; ICT apparatus isolation; mean calculation, invalid/blank values and CSV export; subject/no-match selection invariants; spring/moment/refraction model values; twelve actual Three.js scene constructions with finite geometry and disposal; and the existing speech-recognition regression checks.

The geometry tests use a renderer stub. They do not establish the final appearance or WebGL support on physical phones. Those browser/device checks remain the owning agent's integration responsibility.

## Integration

The existing classic-script functions `virtualLab()`, `mountVirtualLab()` and `disposeLab3D()` remain callable. `dist/practical-upgrade.css` must be linked after the existing lab styles and included in the service-worker and standalone-builder CSS lists. There is no new JavaScript script dependency. This branch does not grant paid entitlements, configure payments or change the root palette.
