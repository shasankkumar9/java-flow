# TODO (next session)

Work is on branch `js-interview`. Interview prep is at `/frontend` (`npm run dev`).

## Waiting on you

- [ ] **Java & backend interview section.** Provide the source (Java, Spring Boot, microservices). Add it to the Java page (`/`) after the lessons, laid out like the frontend questions: answer, why, follow-ups with answers. `app/frontend/build.js` and `app/frontend/data/` are the pattern to follow.
- [ ] **Merge `js-interview` into `main`.** Until then, anything deployed from `main` has none of this.

## Content

- [ ] Check the explanations (`app/frontend/data/more-*.js`) and follow-up answers (`answers-*.js`) against official docs. They are mostly from general knowledge; start with React 19 and Angular.
- [ ] Run the code snippets inside follow-up answers; only a handful were run.
- [ ] Fix `ref` numbers that do not match the PDF's numbering, mostly in `app/frontend/data/web.js` (not shown on the page).
- [ ] Drop the hints in brackets from follow-up questions such as "Practical uses? (private state, ...)": the answer below now says the same.

## UI

- [ ] One-line code answers wrap awkwardly on phones (for example `redux-middleware`). Show long snippets as a code block.
- [ ] Large diagrams get small on short laptop screens (collection hierarchy at 1280x650).

## Note

Stop `npm run dev` before `npm run build`: both write to `.next`, and building underneath a running dev server breaks it.
