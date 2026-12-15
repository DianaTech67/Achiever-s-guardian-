# Additional-subject curriculum audit

Prepared for Archiever's Guardian's December 2026 upgrade. This is an internal source and content check, not independent approval by subject teachers or NCDC/UNEB.

## What the additional file contains

`dist/additional-curriculum.js` adds **586 source-linked entries for the 24 subjects outside the existing science/mathematics and humanities datasets**. There are **80 concise original overviews** and **506 index-only entries**. Index-only entries deliberately have `keyIdeas: []`, `response: []` and `coverage: "index"`; a missing lesson must not be disguised with a generic paragraph. The source and page remain available so a learner can locate the official topic.

These 586 entries are **not 586 complete notes or distinct official topics**. Repeated class filters, multi-term progression, shared language frameworks and assessment choices account for some entries. Together with the 317 earlier entries, the product can expose source-linked paths for all 35 subject-menu entries; it still cannot claim complete topic/subtopic lessons for every subject.

| Subject | Entries | Main source |
|---|---:|---|
| Art and Design | 44 | Individual syllabus, PDF pages 15–17 planner |
| Technology and Design | 32 | Individual syllabus, PDF pages 14–15 planner |
| Nutrition and Food Technology | 27 | Individual syllabus, PDF pages 14–15 planner |
| Performing Arts | 38 | Individual syllabus, PDF pages 15–16 planner |
| General Science | 41 | Textbook specifications, PDF pages 112–115 |
| Physical Education | 39 | Textbook specifications, PDF pages 89–92 |
| Islamic Religious Education | 12 | Individual syllabus, PDF pages 14–15 planner |
| Literature in English | 14 class-filter entries | Textbook specifications, PDF page 32; shared S1–S2 and S3–S4 stages |
| Kiswahili | 34 units, including one provisional locator | Current Kiswahili syllabus, PDF pages 12–45 |
| French / German | 16 each | Shared individual French/German syllabus, PDF pages 13–14 planner |
| Arabic | 16 | Textbook specifications, PDF pages 127–129 |
| Chinese | 30 | Textbook specifications, PDF pages 129–131 |
| Latin | 17 progression entries | Textbook specifications, PDF pages 131–134 |
| Ateso, Dhopadhola, Leb Acoli, Leblango, Luganda, Lugbarati, Lumasaaba, Lusoga, Runyoro-Rutooro, Runyankore-Rukiga | 21 common-framework entries each; 210 total | Textbook specifications, PDF pages 115–120; framework applicability explained below |

All page numbers in the data are **one-based PDF pages**, not the often different printed page numbers. Topic titles retain source wording, with whitespace, punctuation or letter-case normalisation where needed. The Physical Education practical-assessment titles include their original theme to distinguish the three otherwise identical assessment rows.

## Primary sources

- [NCDC textbook specifications](https://ncdc.go.ug/wp-content/uploads/2024/02/TEXTBOOK_SPECIFICATION.pdf): full 146-page PDF downloaded and parsed as `../curriculum-sources/additional/textbook.pdf`, with extracted `.json` and `.txt` research copies. This is an official curriculum-material specification containing programme planners; it is not a textbook teaching every topic.
- [Art and Design syllabus](https://ncdc.go.ug/wp-content/uploads/2024/02/Art_and_Design_syllabus_compressed.pdf): full 70-page PDF parsed.
- [Technology and Design syllabus](https://ncdc.go.ug/wp-content/uploads/2024/02/TECHNOLOGY_AND_DESIGN_compressed.pdf): full 48-page PDF parsed.
- [Nutrition and Food Technology syllabus](https://ncdc.go.ug/wp-content/uploads/2024/02/FOOD__NUTRITION_compressed.pdf): full 50-page PDF parsed.
- [Performing Arts syllabus](https://ncdc.go.ug/wp-content/uploads/2024/02/PERFORMING_ARTS_compressed.pdf): full 70-page PDF parsed.
- [Islamic Religious Education syllabus](https://ncdc.go.ug/wp-content/uploads/2024/02/IRE_syllabus.pdf): official cached PDF text checked for the twelve-topic planner and relevant outcomes. The local parser could not decrypt the downloaded document without an additional cryptography dependency; the successful official cached text, rather than the failed local extraction, is the evidence used.
- [Kiswahili syllabus](https://ncdc.go.ug/wp-content/uploads/2024/02/KISWAHILI_Syllabus_compressed.pdf): full 52-page PDF parsed. Its current Swahili chapter headings are used instead of the older/different English Kiswahili planner in the textbook-specification document.
- [French/German syllabus](https://ncdc.go.ug/wp-content/uploads/2024/03/Foreign_Languages_Syllabus_compressed.pdf): full 60-page PDF parsed. It explicitly shares the French/German programme. Repeated period rows are consolidated and the first listed term retained; topics commonly continue into later terms.
- [Local Languages framework](https://www.ncdc.go.ug/wp-content/uploads/2024/02/Local_Language_Framework_compressed.pdf): official cached PDF confirmed as lower-secondary framework. The textbook specifications' explicit explanation and common-topic table provide the mapped index pages.
- [Current NCDC subject menu](https://ncdc.go.ug/directorates/): used to check the product's 35-subject menu and language names.

Research PDFs remain outside the deployable checkout. The app links to official sources; it does not republish complete NCDC or commercial textbooks. The key-idea overviews are original prose, not copied textbook passages.

## Important boundaries and unresolved items

**Local languages:** the source explicitly describes the Local Language syllabus as a common framework that may apply across Ugandan languages and must be customised to each language and community. Consequently the 21 framework topics are exposed for each of the product's ten local-language entries with `framework: true` and an explicit review warning. No target-language translation, orthography, pronunciation rule, grammatical paradigm or community-specific custom is claimed to have been verified. These are common-framework index paths, not 210 independent language lessons. Family, naming, clans and traditional ceremonies must be taught with the specific community's evidence and the source's “where applicable” qualification; customs must not be invented or universalised.

**Kiswahili:** current individual-syllabus headings differ materially from the English planner in the textbook-specification document. For example the actual S1 units include `Watu wa nyumbani`, `Jamii` and `Hesabu`; the current individual source takes precedence. PDF page 29 contains body-parts language outcomes but no recoverable numbered heading in the extracted text. One record is therefore explicitly `provisional: true`, titled `Body-parts language unit (heading not recoverable)`. This descriptive locator is **not claimed as an exact official heading** and should not be counted as verified-title coverage. A Kiswahili teacher must inspect the rendered page. No made-up translation was inserted to conceal that gap.

**Literature:** the planner groups S1–S2 and S3–S4 rather than assigning a different complete list to each year. Shared stage entries are exposed in each corresponding class filter, with `stage` and `framework` fields. Four original genre overviews are reused at the relevant stages; this is not a set-book guide. No current UNEB prescribed text list, invented quotation or text-specific interpretation is asserted.

**Foreign languages:** French/German share an explicit source; Arabic, Chinese and Latin have their own labelled planners in the official textbook specifications. These are not inferred by copying the French topics into every language. Most are source-index entries. A few elementary French, German and Latin overviews are original and still require language-teacher review. Target-language full courses, pronunciation support and translation quality have not been independently checked.

**Practical and creative subjects:** Physical Education includes school-selected game and aesthetics choices, repeated skills progression and assessment periods. Its 39 entries must not be represented as 39 separate compulsory sports courses. Art and Performing Arts involve evaluation, interpretation, practice and design choices; a scientific hypothesis is not imposed on every creative task. Practical food, tool, sporting and construction activities still require suitable supervision and appropriate safety procedures.

**General Science and PE source granularity:** the programme planners in the official textbook-specification document were available in full. Some term labels straddle rows/pages in extraction. Year/topic mapping is clear, but a subject teacher should reconcile precise delivery term and current school scheme of work before treating the index as a compulsory teaching sequence. Individual General Science and PE source fetches/parsers did not provide a complete independently parsed replacement during this pass; they are not falsely claimed as additional validation.

## Overview content checks

The 80 concise overviews address specific concepts rather than generic “revise this topic” filler: design criteria and prototyping; orthographic views; material choice; renewable-energy trade-offs; visual composition, perspective and portfolio evidence; meal planning and food functions; yeast fermentation; notation and performance; inclusion and media in sport; religious ethics and respectful comparison; literary analysis; and selected General Science concepts. Reused General Science explanations are the original internally checked science overviews, matched to relevant official General Science topics. They are not copied NCDC prose and do not expand every topic's full learning outcomes.

Religious descriptions are framed respectfully and do not invent scriptural quotations or verse references. Literary guidance requires evidence from the actual text or performance. Food guidance does not prescribe clinical diets. First-aid, nutritional-disorder and other specialist index entries without adequate reviewed explanatory material remain index-only rather than supplying unsafe instructions.

## Validation and remaining work

Check the JS file's syntax, unique IDs, subject-menu membership, valid year/page references and the separation between 80 overviews and 506 indexes. Combined totals should be described as source-linked entries, not “903 complete verified lessons.” Teacher review, full topic/subtopic lessons, richer worked applications, target-language content, current prescribed-book confirmation and independent phone/readability checks remain to be completed.
