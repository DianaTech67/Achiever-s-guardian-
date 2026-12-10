# Connecting tools and reference-led images

## What the founder requested

Use teacher-like guidance suited to Uganda’s new lower-secondary curriculum: realistic situations, meaningful tasks, reasoning from support information and extended written responses. Avoid making isolated definitions and recall quizzes the main experience. Use human references for visual direction; use the founder’s supplied Pinterest references for visual direction. Scientific images must serve the requested subject and view, with accurate, readable labels.

## Recommended connections for building the product

| Tool | Useful work | Confirmed status at this revision |
| --- | --- | --- |
| Google Drive plugin | Locate teacher-provided notes and syllabuses, manage reviewed drafts and collect subject-teacher comments in source documents. | Available in the plugin directory; not installed or connected at time of recommendation. |
| Canva plugin | Refine a reference-led visual style, edit designs and prepare diagram layouts. It exposes design-editing and image-generation tools. | Available; not installed or connected at time of recommendation. Requires a Canva account; image/design generation can use Canva credits. |
| Native image-generation tool in this chat | Generate or edit a visual using the founder’s references when she provides them and requests the asset. | Available for authoring; no generated imagery used. The founder authorised publication of all three original photos as backgrounds and design assets; no generated images were used. |
| Sites | Build and host the working website. | Already in use. Audience remains private to the owner. |

Installing an authoring plugin in Codex does not automatically expose its capabilities to students on the website. A plugin connection and a production app integration have different credentials, permissions and runtime requirements.

## Image generation inside the student app

An image API such as the [OpenAI Image API](https://developers.openai.com/api/docs/guides/image-generation) can support generation or editing from references. This requires a server endpoint with protected credentials, an authorised API account, usage limits, cost decisions and error handling. It is not configured in the current static product. Do not place an API key in a student’s browser or ask a learner to supply one.

Recommended sequence:

1. Build a small library of subject-teacher-reviewed diagrams, with a labelled view and a practice view where useful. Serve the relevant reviewed asset when it exists.
2. Accept a precise request: subject, topic, required view, labels, learner level and purpose. For a heart, distinguish a schematic blood-flow diagram from a sectional anatomical drawing.
3. Use supplied references for style and scientific sources for structure. Do not assume a Pinterest reference is anatomically correct or available for republication.
4. Generate or edit only when a suitable checked asset is unavailable. Keep the output clearly labelled as a draft until reviewed; no automatic “teacher approved” badge.
5. Check anatomy, connections, orientation, arrows and label positions. Use separately editable labels where possible; generated text placement can be unreliable. A scientific illustration is not verified merely because it looks plausible.
6. Show a text explanation and accessible alternative alongside the diagram. Cache approved compressed assets to reduce repeated data use.

A fully automatic, scientifically reliable diagram generator is not promised. Unreviewed generated diagrams must not silently replace a checked learning resource.

## Teaching integration

Teacher-supplied documents should be checked for programme, subject, date and applicable learning outcomes before informing lessons. Student-facing explanations should use the selected scenario’s actual data, identify uncertainty, and avoid fabricated citations. Responses should be assessed against meaningful criteria by a teacher or a tested feedback system. The current app offers self-review, not automated essay grading.

## Documentation checked

- [ChatGPT/Codex plugins](https://learn.chatgpt.com/docs/plugins): authoring tools and workflows.
- [OpenAI API quickstart](https://developers.openai.com/api/docs/quickstart): API setup and credential requirements.
- [Image generation guide](https://developers.openai.com/api/docs/guides/image-generation): generation, edits, reference images and limitations in text placement and composition.
- [NCDC Biology sample assessment guidance](https://www.ncdc.go.ug/wp-content/uploads/2024/02/NCDC-Biology-Sample-Assessment-Items-S1-S2-2022.pdf): examples of context, task, support information and extended-response criteria. This is S1–S2 design guidance, not a universal S4 examination template.
- [UNEB sample-paper release](https://uneb.ac.ug/2024/03/26/nlsc_sample_papers/): official lower-secondary sample materials. Linked RAR downloads could not be opened by the browsing tool in this revision, so no claim is made that their internal papers were inspected.

## Current decision

The founder stated she does not have the service accounts and asked to leave connections aside. No external account connections or student-facing image-generation service is enabled. The current release focuses on her authorised photo backgrounds, typography and existing learning features.
