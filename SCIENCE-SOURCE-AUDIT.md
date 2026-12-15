# Science and Mathematics curriculum source audit

Checked 15 December 2026 for the Archiever's Guardian upgrade. This is an internal AI-assisted source and calculation review, not independent subject-teacher approval.

## What the data includes

`dist/science-curriculum.js` contains 133 topic records. Each has a stable ID, subject, year, term, title, source URL, one-based PDF page, three original key ideas and search aliases. There are 125 concise revision overviews (`coverage: "overview"`) and eight longer worked/scenario notes (`coverage: "notes"`). The latter contain an original contextual prompt and a connected model explanation. All topic headings being indexed does **not** mean every learning outcome has a full lesson, exercise bank or teacher approval.

| Subject | Indexed planner topic entries | S1 | S2 | S3 | S4 | Extended explanations |
|---|---:|---:|---:|---:|---:|---|
| Mathematics | 45 | 14 | 13 | 13 | 5 | Simultaneous equations |
| Physics | 31 | 8 | 8 | 8 | 7 | Measurement/density; motion |
| Biology | 31 | 6 | 7 | 9 | 9 | Cells; mammalian nutrition; animal transport/heart |
| Chemistry | 26 | 9 | 5 | 6 | 6 | Acids/alkalis; mole calculation |

S4 Mathematics also allocates Term 3 to revision; that is a programme period rather than another named content topic. Biology Classification occurs in both S1 Term 1 and Term 2, so the two records have distinct IDs and progressively different key ideas. The second covers the kingdom/virus material specified in the detailed syllabus. Learners can find subtopics such as density, heart/circulation, photosynthesis, digestion, osmosis and elimination through aliases, even when these are part of a broader official topic.

## Primary sources and checks

- [NCDC Mathematics syllabus](https://ncdc.go.ug/wp-content/uploads/2024/02/Mathematics_Syllabus_compressed.pdf): 70 PDF pages. Programme planner PDF pages 15–17; detailed topic pages 18–62. The local research copy is outside the deployable checkout at `../curriculum-sources/math-full.pdf`.
- [NCDC mainstream Physics syllabus](https://ncdc.go.ug/wp-content/uploads/2024/02/PHYSICS_Syllabus_compressed.pdf): 62 PDF pages. Programme planner PDF pages 15–16; detailed topics PDF pages 18–53. The local research copy is `../curriculum-sources/physics-full.pdf`.
- [NCDC Biology syllabus](https://ncdc.go.ug/wp-content/uploads/2024/02/Biology_Syllabus_compressed.pdf): official cached PDF text checked for current programme-planner entries and relevant detailed outcomes. Planner PDF pages 14–15 are referenced in the data. The current official text has Cells allocated 20 periods, not the 12-period older mirror; the current text is used here. Full direct download timed out; a partial local download is not evidence for additional content.
- [NCDC corrected Chemistry syllabus](https://ncdc.go.ug/wp-content/uploads/2024/03/CHEMISTRY-SYLLABUS_corrected_web-file.pdf): official cached PDF text checked. Planner PDF pages 15–16 (printed 13–14). Full direct download timed out; cached official topic tables were used, not a third-party notes site.
- [NCDC textbook specifications](https://www.ncdc.go.ug/wp-content/uploads/2024/02/TEXTBOOK_SPECIFICATION.pdf#page=74): the official Physics planner corroborates the mainstream topic list. This was used as a cross-check while the individual syllabus download was unavailable.

Only topic metadata and references are indexed. Key ideas, examples, numbers and explanations are original; no proprietary textbook chapters or full NCDC syllabus are bundled for learners. The source links lead to official documents rather than unauthorised copies of commercial books.

## Mapping ambiguities retained for teacher review

The official documents contain planner/detail inconsistencies. Data uses the planner for topic names and term placement, and a detailed-page link where available. For example, Physics Atomic models appears under S4 Term 2 in the planner but has a Term 1 detailed heading. Some topic periods differ as well. Mathematics Numerical concept 1/2 planner labels mention logarithms, while their detailed headings emphasise indices and surds. The overview introduces the basic logarithm relationship but does not claim a verified full logarithm outcome set. A teacher should reconcile these items against the school's approved scheme of work before presenting the index as an exact term-by-term teaching prescription. No AEP or A-level syllabus is substituted for mainstream S1–S4.

In particular, `https://ncdc.go.ug/wp-content/uploads/2024/03/PHYSICS_syllabus_1.pdf` is explicitly an **Accelerated Education Programme** document. It is not used as the mainstream mapping source. The official mainstream Physics URL above is the appropriate one.

## Academic checks and corrections

- Simultaneous-equations example: `2x + 3y = 9000`, `3x + 2y = 11000` gives `x = 3000`, `y = 1000`; both equations check and `5x + 4y = 19000`. Unique, inconsistent and dependent systems are distinguished.
- Density: `150 g / (70 - 50) cm³ = 7.5 g/cm³ = 7500 kg/m³`. The final cylinder reading is not treated as the object's volume.
- Motion: uniform acceleration from `4 m/s` to `16 m/s` in `6 s` gives `2 m/s²` and `60 m` displacement. Distance equals displacement magnitude only because this example has no reversal.
- Mole calculation: `10.0 g CaCO3 / (100 g/mol) = 0.100 mol`; theoretical carbon dioxide mass is `4.40 g`, calcium oxide `5.60 g`, under stated purity and completion assumptions.
- Plant cells are not all described as containing chloroplasts; onion bulb epidermis is specifically distinguished. Observed microscope drawings are separated from expected textbook structure.
- Pulmonary artery/vein oxygenation is distinguished from the away-from/toward-heart definitions of artery and vein. Double circulation, valves and left-ventricle structure are explained.
- Bile is not called an enzyme. Digestion, absorption, assimilation, egestion and excretion are separated.
- Acid strength is not confused with concentration. The ideal strong-acid/strong-base equivalence result is not generalised to every indicator endpoint or acid/base pair.
- Material selection, ecological claims and economic recommendations use stated assumptions and evidence. Simulations are not represented as real experimental observations.

## Remaining work

All 133 headings have a concise original overview, but these are revision starting points rather than full-topic courses. Every topic still needs teacher-led outcome-by-outcome review, more diagrams and exercises, misconception testing, classroom feedback and accessibility checking. Extended notes currently cover eight highlighted topic areas. Research metadata and internal tests cannot establish that an unrestricted live AI tutor is accurate, enabled or safe for every question.
