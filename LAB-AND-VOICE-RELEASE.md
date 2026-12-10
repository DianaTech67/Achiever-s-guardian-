# Lab and voice update — 10 December 2026

The notebook greeting in both appearances is now **Hey, ready to get those A's.** Existing appearance settings and colour values are preserved.

The sixth page, **Voice dictation**, has a Female Labubu treatment and a Male real-microphone treatment. A learner explicitly starts speech recognition, reviews the editable transcript, and sends it into the Ask & learn question box. No microphone starts on page load. Leaving the page or hiding the app aborts recognition. Audio is not recorded or stored by this app; a browser speech provider may process audio online. Browser support, microphone permission and network access vary. Typing and device-keyboard dictation remain available. The existing Ask & learn helper retrieves included scenarios; this update does not add an unrestricted live AI tutor.

The lab offers 22 original activities in 11 subjects. Eight have locally bundled Three.js apparatus scenes: circuits, pendulums, density, osmosis, microscopy, filtration, neutralisation and chromatography. These are solid mesh models with rotation, zoom and apparatus identification. Pendulum motion responds to length and can be paused. Neutralisation illustrates a specifically defined ideal strong-acid/strong-alkali system. Other controls provide model readouts or calculations beside the apparatus arrangement; they are not full fluid, tissue or optical simulations. Osmosis calculates percentage change from entered example masses rather than inventing a concentration that predicts zero change in actual potato tissue.

Fourteen activities are explicitly marked **Guided**. They include additional science investigations, Agriculture, Geography, ICT, Nutrition and Food Technology, Technology and Design, Art and Design, Physical Education and Performing Arts. This catalogue is representative, not exhaustive or an official UNEB practical list. Exact class/outcome mapping and independent subject-teacher approval remain pending. Each activity links its NCDC subject syllabus. Activities begin with scenarios and support aims, predictions, variables/design choices, methods, observations, evidence-based conclusions and evaluation. Creative tasks use appropriate design/performance criteria rather than mandatory science hypotheses.

The report page keeps editing in memory, offers explicit saving to browser storage and text download, and includes a clear-draft action. Shared-phone progress reset clears practical reports too. Simulated trial tables are separate from real observations and do not award marks. Drawing guides are simplified apparatus references; actual specimen drawings must follow observation. A realistic AI-generated bench image provides an illustrative reference, labelled as such.

## Checks

Automated checks cover all 22 activity/report views, scientific model calculations, actual Three.js scene construction and disposal for all eight models, speech opt-in, final transcripts, denied permission, unsupported browsers, six-page routing in both appearances, saved appearance switching, standalone scripts and offline asset dependencies. Three.js scene tests use a renderer stub: they do not verify WebGL output. Microphone hardware, real speech-provider behaviour and final visual appearance have not been verified. A previously saved browser permission blocked preview access; it has not been bypassed.

## Assignment team and responsibilities

- Student founder / product lead: defines the learning problem, chooses the style and reviews the product.
- Student Needs Researcher: turns the founder's lost-notes, difficult-explanations, shared-phone and data-cost concerns into priorities.
- Revision Content Writer: develops scenario activities, report prompts and accessible instructions.
- Subject Content Reviewer: checks calculations, scientific meaning, syllabus references and unresolved teacher-review needs. This release has internal AI-assisted checks, not independent teacher approval. The separately referenced Biology specialist guide is absent.
- Digital Learning Designer: organises subject selection, 3D controls, apparatus checklists, drawings and report fields for phone use. Final visual phone testing remains outstanding.

## Sources and dependency

- NCDC subject syllabus links are recorded per activity in `dist/practical-catalog.js`.
- Speech support and online-processing limitations: https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition
- Three.js 0.160.1 is bundled locally under the MIT licence; no CDN is contacted during use.
- Image sources and generation brief: `ASSET-CREDITS.md`.
