# Interview section: content audit

Scope: the `/frontend` section of Java Code Flow (`app/frontend/`); the Java bank on `/` is covered at the end. Numbers below come from the data files and the verifier (`node scripts/verify-interview.mjs`), not from estimates.

## What is in the bank

**367 questions** in 14 topics, ordered Basics → Core → Advanced → Tricky inside each topic.

| Topic | Questions | | Level | Questions |
|---|---|---|---|---|
| JavaScript fundamentals | 53 | | Basics | 102 |
| JavaScript output puzzles | 48 | | Core | 149 |
| Async & the event loop | 25 | | Advanced | 85 |
| Polyfills & utilities | 18 | | Tricky | 30 |
| Coding problems | 33 | | | |
| React fundamentals | 33 | | **Type** | |
| Hooks & effects | 26 | | Concept | 163 |
| React rendering & performance | 15 | | Code | 117 |
| React machine coding | 19 | | Output | 62 |
| Redux & Redux Toolkit | 24 | | Design | 17 |
| API handling & reliability | 21 | | Debug | 7 |
| Browser, security & performance | 21 | | | |
| TypeScript & testing | 14 | | | |
| Angular scenarios | 17 | | | |

## Sources, and what that label means

| Label | Count | Meaning |
|---|---|---|
| `pdf` | 184 | Based on a question in the supplied PDF ("232 Interview questions & Answers", 297 pages, text extracted with `pdftotext`). Each carries the PDF's section and number in `ref`. |
| `bank` | 138 | A topic named in your brief ("existing question bank": fundamentals, hooks, Redux/RTK, API handling, and so on). **Questions and answers were written by me from general knowledge. I did not have the text of your original bank.** |
| `research` | 45 | Added by me as commonly asked and missing from the PDF. **No web pages were fetched or cited**, so there are no source URLs or access dates for these. |

18 questions carry a `docs` link (React docs, Redux Toolkit `createAsyncThunk`, Angular templates/error handling). Those claims were checked against the official documentation through Context7 while writing. 15 questions carry a `ver` note for version-sensitive facts (for example React 19, Router v6, Angular standalone and `@if`, INP replacing FID).

## Answers, explanations and follow-ups

Every question has an answer, a "Why" explanation and follow-up questions (`node scripts/verify-text.mjs` fails otherwise). Explanations and follow-ups added on 2026-12-07 live in `app/frontend/data/more-*.js`, keyed by question id; they were written from general knowledge and not separately checked against documentation. Each follow-up has a short written answer (`app/frontend/data/answers-*.js`, in the same order as the follow-ups). These are also from general knowledge. `node scripts/verify-snippets.mjs` runs 66 of the plain-JavaScript snippets in them; JSX, TypeScript, Angular and browser-only snippets are not run.

On 2026-12-10 the React 19 and Angular answers were compared with react.dev and angular.dev (through Context7), which led to updates for React 19.3 Fragment refs, Angular's `@boundary` (developer preview), zoneless by default (v21), `OnPush` by default (v22) and the deprecation of `*ngIf` (v20). Other topics were not re-checked.

## Corrections to the PDF

32 questions record a correction in the `fix` field. Examples:

- Event pooling was removed in React 17 (PDF still describes it).
- `componentDidUnmount` should be `componentWillUnmount`.
- Prime check is O(√N), not O(N).
- Several coding answers had real bugs: an operator-precedence mistake in `same-frequency`, a `while (a || b)` loop that breaks on falsy `0` in `merge-sorted`, a wrong expected output in `char-count` and `flatten-stack`, and an arrow function "fix" for `this` that does not fix it.
- Objects are passed by *copy of the reference*, not "by reference".
- React Router sample uses the v5 API; the entry shows v6.

The full list is `grep -n "fix:" app/frontend/data/*.js`.

## Duplicates and variants

The PDF repeats some questions with small variations (for example the `var`/`setTimeout` loop with `i<=5` and with `i<3`). Where the mechanism is identical they are **merged into one question**, with the variants noted in the answer. Distinct mechanisms stay separate.

## Verification: what was actually run

- **162 examples were executed** in a Node `vm` sandbox and their printed output compared with the stored answer: **162 match, 0 mismatch**. Running them found and fixed several wrong expected outputs and timing-dependent examples in my own drafts (`flat`/`concat`, timer timing, Node's console formatting, cross-realm `Date`, `structuredClone`).
- **169 questions have a stored output**; 7 of those are skipped by the runner (browser-only or non-deterministic).
- **116 questions are marked `env: "browser"`** (React, DOM, Redux Toolkit, Angular, TypeScript) and **32 are marked `check: "skip"`**. Their code was **not executed**; it was reviewed by reading and, where listed above, checked against official docs.
- **132 questions have code but no stored output** (concept snippets). The runner does not check these.

The UI says nothing stronger than that: it does not claim that React/Angular snippets were run.

## Known gaps and uncertain items

1. **PDF coverage** was checked by comparing its numbered headings and topics with the bank; the two topics that were absent (React scenario 35, PropTypes; Angular 16, radio buttons) are now in. Duplicates are merged, so the count is not 1:1.
2. **Angular:** included only because it is in the PDF (scenarios 1–19); modern syntax (standalone, `@if`/`@for`, `input()`/`output()`) is shown beside the PDF's NgModule style.
3. **Hand-built diagrams:** 12 questions (11 diagrams; the request-race one serves both the async and API versions) have a custom step-by-step diagram: closure, `var` loop, prototype chain, two event-loop orderings, state snapshot, functional update, stale interval, Redux flow, `createAsyncThunk`, request race. The other 355 are a single page: answer, code, why, common mistake where there is one, and follow-ups.
4. **Interview-style details I could not verify offline:** real-world frequency (the `prio` field) is my judgement, not survey data. The page does not show it.

## Java bank (`app/java/questions.js`)

50 questions in 5 topics (JVM & memory 5, Java basics 12, Strings 13, Collections 3, Exceptions & final 17): every question in "The Ultimate Java Interview Goldmine" (120 slides), with answers, explanations and follow-ups rewritten. `ref` is the question number in that document.

- `node scripts/verify-java.mjs` compiles and runs the 40 examples that state an output (JDK 25): 40 match.
- Explanations and follow-up answers are from general knowledge and were not compared with the Java documentation.
- Corrections to the source are in the `fix` field: Java has no "global variables" (Q4); unreferenced literals can be collected (Q27); Errors are not hardware faults and can be caught (Q32); the Q37 output is one line, not two; an uncaught exception ends its thread, not necessarily the program (Q40); catch blocks match in order, not by specificity (Q43).

## Java topics beyond the PDF (`app/java/more/`)

81 questions for a candidate with about 5 years' experience, 63 of them with a step-by-step diagram: `core.js` (OOP, collections, Java 8+), `concurrency.js` (multithreading, JVM), `spring.js` (Spring Boot, SQL and transactions), `design.js` (microservices, design patterns and LLD, system design). The Java bank is 131 questions in total (`app/java/all.js` combines them).

- Written by AI agents from general knowledge, not from a source document. Three further agents reviewed the set (accuracy, senior-interviewer view, clarity) and their fixes were applied. That is a cross-check, not a documentation check.
- `node scripts/verify-java.mjs` compiles and runs every Java example that states an output (81 across both banks): all match. The Spring, JPA, Kafka, SQL and YAML snippets were never compiled or run.
- Not confirmed against official docs: `HashMap` internals, transaction propagation, JPA fetch defaults, isolation-level behaviour, virtual-thread pinning, the `@MockBean` removal version.
