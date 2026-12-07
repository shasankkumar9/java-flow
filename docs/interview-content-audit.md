# Interview section: content audit

Scope: the `/interview` section of Java Code Flow (`app/interview/`). Numbers below come from the data files and the verifier (`node scripts/verify-interview.mjs`), not from estimates.

## What is in the bank

**366 questions** in 14 topics, ordered Basics → Core → Advanced → Tricky inside each topic.

| Topic | Questions | | Level | Questions |
|---|---|---|---|---|
| JavaScript fundamentals | 53 | | Basics | 102 |
| JavaScript output puzzles | 48 | | Core | 149 |
| Async & the event loop | 25 | | Advanced | 85 |
| Polyfills & utilities | 18 | | Tricky | 30 |
| Coding problems | 33 | | | |
| React fundamentals | 32 | | **Type** | |
| Hooks & effects | 26 | | Concept | 163 |
| React rendering & performance | 15 | | Code | 117 |
| React machine coding | 19 | | Output | 62 |
| Redux & Redux Toolkit | 24 | | Design | 17 |
| API handling & reliability | 21 | | Debug | 7 |
| Browser, security & performance | 21 | | | |
| TypeScript & testing | 14 | | | |
| Angular scenarios | 17 | | | |

197 questions are tagged for the "last 15 minutes" deck.

## Sources, and what that label means

| Label | Count | Meaning |
|---|---|---|
| `pdf` | 183 | Based on a question in the supplied PDF ("232 Interview questions & Answers", 297 pages, text extracted with `pdftotext`). Each carries the PDF's section and number in `ref`. |
| `bank` | 138 | A topic named in your brief ("existing question bank": fundamentals, hooks, Redux/RTK, API handling, and so on). **Questions and answers were written by me from general knowledge. I did not have the text of your original bank.** |
| `research` | 45 | Added by me as commonly asked and missing from the PDF. **No web pages were fetched or cited**, so there are no source URLs or access dates for these. |

18 questions carry a `docs` link (React docs, Redux Toolkit `createAsyncThunk`, Angular templates/error handling). Those claims were checked against the official documentation through Context7 while writing. 15 questions carry a `ver` note for version-sensitive facts (for example React 19, Router v6, Angular standalone and `@if`, INP replacing FID).

## Corrections to the PDF

32 questions record a correction in the `fix` field. Examples:

- Event pooling was removed in React 17 (PDF still describes it).
- `componentDidUnmount` should be `componentWillUnmount`.
- Prime check is O(√N), not O(N).
- Several coding answers had real bugs: an operator-precedence mistake in `same-frequency`, a `while (a || b)` loop that breaks on falsy `0` in `merge-sorted`, a wrong expected output in `char-count` and `flatten-stack`, and an arrow function "fix" for `this` that does not fix it.
- Objects are passed by *copy of the reference*, not "by reference".
- React Router sample uses the v5 API; the entry shows v6.

The full list is `grep -n "fix:" app/interview/data/*.js`.

## Duplicates and variants

The PDF repeats some questions with small variations (for example the `var`/`setTimeout` loop with `i<=5` and with `i<3`). Where the mechanism is identical they are **merged into one question**, with the variants noted in the answer. Distinct mechanisms stay separate.

## Verification: what was actually run

- **162 examples were executed** in a Node `vm` sandbox and their printed output compared with the stored answer: **162 match, 0 mismatch**. Running them found and fixed several wrong expected outputs and timing-dependent examples in my own drafts (`flat`/`concat`, timer timing, Node's console formatting, cross-realm `Date`, `structuredClone`).
- **169 questions have a stored output**; 7 of those are skipped by the runner (browser-only or non-deterministic).
- **116 questions are marked `env: "browser"`** (React, DOM, Redux Toolkit, Angular, TypeScript) and **32 are marked `check: "skip"`**. Their code was **not executed**; it was reviewed by reading and, where listed above, checked against official docs.
- **132 questions have code but no stored output** (concept snippets). The runner does not check these.

The UI says nothing stronger than that: it does not claim that React/Angular snippets were run.

## Known gaps and uncertain items

1. **No 1:1 mapping from the PDF's 232 numbered questions to the bank.** 183 questions reference the PDF; the difference is partly merged duplicates (above) and partly questions I did not carry over. I did not produce a question-by-question coverage table, so I cannot give an exact "omitted" count.
2. **Angular:** the PDF's contents page lists 20 scenario questions; the extracted text numbers 1–15 and 17–19 (no 16, no 20). 17 are in the bank. Angular is included only because it is in the PDF; modern syntax (standalone, `@if`/`@for`, `input()`/`output()`) is shown beside the PDF's NgModule style.
3. **Hand-built diagrams:** 12 questions (11 diagrams; the request-race one serves both the async and API versions) have a custom step-by-step diagram: closure, `var` loop, prototype chain, two event-loop orderings, state snapshot, functional update, stale interval, Redux flow, `createAsyncThunk`, request race. The other 354 have no diagram and use a single-column reading layout (Question → Answer → Why → Trap → Follow-ups).
4. **Interview-style details I could not verify offline:** real-world frequency ("most asked") is my judgement, not survey data. The "Last 15 minutes" deck is therefore a curated selection.
5. **Persistence is browser-local only** (`localStorage`): bookmarks, mastered/needs-revision and recently viewed do not sync between devices.
