# Learning Hub editorial workflow

This local tool is for authorised maintainers of the repository. Restrict workstation access and repository publication rights to the product lead and designated editors. The operating system and repository permissions provide access control. A reviewer identifier records accountability and does not authenticate a person. There is no public editing endpoint, automatic deployment or student access code.

## Prepare a draft

1. Use a private directory outside this project for source files, drafts and approvals. The default draft location is `~/.achievers-guardian-editorial`. Set `AG_EDITORIAL_HOME` to change it. Use owner-only permissions (0700 on Unix). Keep the directory out of shared student devices.
2. Prepare a JSON source record with the exact fields below. Use only authorised text. Check the rights to reproduce or adapt it, along with the current NCDC syllabus and page for the selected topic.

| Field | What to supply |
| --- | --- |
| `topicId` | Existing S1–S4 topic ID from the catalogue or topic URL |
| `source.title`, `source.url` | Public citation title and HTTPS address, without credentials or private query tokens |
| `permission` | Private record of authorisation, licence or ownership |
| `excerpt` | Private source text for editorial use |

3. Run `node content/editorial.mjs ingest /private/path/source.json`. The tool generates an editable lesson template classified by the selected curriculum topic. It prints its private path. Existing drafts are protected from accidental replacement.
4. Edit the `draft` object in that file. An editor with an existing structured proposal can instead provide its path as the last argument to `ingest`. This accepts a JSON lesson body only. No live generation service is configured. An externally prepared AI proposal must follow the same review process as original writing. Do not send source material to an external service without permission.

| Lesson body | Format |
| --- | --- |
| `title`, `objective`, `prerequisite` | Short, plain text for each |
| `explanation`, `example`, `worked`, `explore`, `summary` | Plain text for the explanation, real-world example, worked example, exploration prompt and recap |
| `practice` | Object with `question`, two to six distinct `options`, zero-based integer `correct`, `feedback` explaining the answer and `remedy` for retrying |
| Optional `visual` | Table object with `caption`, two to six text `columns` and one to sixteen equal-width `rows` of text cells |

## Review and publish

Run from the repository root. Replace the capitalised arguments with the topic ID, exact revision printed by review and the authorised reviewer's identifier.

```sh
node content/editorial.mjs review TOPIC
node content/editorial.mjs approve TOPIC REVISION REVIEWER
node content/editorial.mjs publish TOPIC
node content/editorial.mjs check
node check-editorial.mjs
```

The review command displays the private source record and full lesson. Use a private terminal. Check source rights, class and syllabus placement, factual accuracy, accessibility, worked calculations, visuals and both feedback paths. Revise and review again as needed. Issue approval only after actual academic review and product lead sign-off. Editing the draft or source record changes the revision and requires new approval.

Publication replaces only the selected topic's entry in `dist/published-lessons.js`. The bundle includes the lesson, topic ID, citation and internal review date. It is free public offline material. Never publish private or restricted content in it. The tool does not check rights or correctness automatically. Review the diff, coordinate concurrent edits, update the offline cache version for release, run the application checks and rebuild. Deployment is a separate decision. The automated workflow test uses temporary fixtures and never publishes them to the application.
