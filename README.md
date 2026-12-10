# Archiever’s Guardian

A student-led, phone-friendly revision notebook for Ugandan Senior Four candidates. Brand spelling follows the founder’s choice. Submission target: 11 December 2026, 4 p.m. Africa/Kampala.

## Run and use

Requires Node.js for the local preview; the deployed app itself is static and has no runtime dependencies.

```powershell
cd "C:\Users\NIGHT BIRD\Desktop\S4-Revision-Notes-Agency\study-companion"
node server.mjs
```

Open http://127.0.0.1:4173. Run `node check.mjs` for development checks. Serve the `dist` directory over HTTPS for phone use and service-worker offline support. Opening index.html directly is not the supported offline-install route.

## Included

- Eight original starter lessons in Mathematics, Physics, Chemistry, Biology, English Language, Geography, and History & Political Education.
- Search, subject filters, bookmarks, downloadable text notes, worked examples and sixteen multiple-choice self-check questions.
- A helper that retrieves related included lessons and solves equations of the form ax + b = c. This is not a live AI tutor. Unsupported questions are not given fabricated answers.
- An ideal-resistor practical: voltage and resistance controls, a switch, V/I readings, a table, a graph, and a written interpretation task.
- A three-, five-, or seven-day plan with an on-device checklist.
- Offline cache after a successful connected first load. Saved progress stays in this browser; there is no cross-device account or backup.
- An official-resource shelf for the wider curriculum menu, clearly distinguished from original in-app lessons.

## First demonstration

1. Open Subjects and choose Mathematics, then Linear equations.
2. Save the lesson, read the worked example, and answer the two questions.
3. Open Ask & learn and enter `3x + 5 = 20`.
4. Open the practical lab. Keep R at 10 Ω; record readings at 2, 4 and 6 V. Compare V/I and the graph.
5. Create a revision plan and tick a session. Refresh to show persistence.
6. After the offline-ready message appears, test in the same browser without a connection. External source links still require internet.

## Content and release limits

This is a functioning starter product, not full coverage of every subject or topic. Teacher approval remains pending. References and alignment caveats appear in each lesson. Real apparatus practice remains necessary. The resource is independent of NCDC and UNEB.

The initial hosted Site is private to its owner. A teacher or assessor may not be able to open its link. The product lead must choose the sharing audience before submitting a hosted link. A separate ZIP contains the static app for local serving or another host.

See [content review](CONTENT-REVIEW.md) and [product decisions](PRODUCT-DECISIONS.md).
