# TODO: new lessons (next session)

Requested topics, checked against existing lessons. Only the gaps need new lessons.

## Already covered (skip)
- ArrayList internals (`tracks/collections.js`), HashMap internals (`tracks/visual.js`)
- Streams (`tracks/visual.js`), lambdas (`tracks/java.js`)
- Threads, race condition, lock, join (`threads` in `lessons.js`)
- GC generations (`gc` in `lessons.js`)
- Maven basics + lifecycle (`springMaven`), IoC/DI (`springIoc`), layers (`springLayers`)
- Spring Security filter basics (`springSecurity`)
- Indexes with a B-tree (`sqlViews` in `tracks/visual.js`)
- React state/re-render (`reactHooks`, `reactVdom`)

## To build
| Lesson | File | Course placement |
|---|---|---|
| HashSet internals (backed by HashMap, `PRESENT`, add returns false on duplicate) | new `tracks/javaMore.js` | Advanced Java › Collections & generics |
| Type erasure | `tracks/javaMore.js` | Advanced Java › Collections & generics |
| Thread pools & ExecutorService / Future | `tracks/javaMore.js` | Advanced Java › Memory & concurrency |
| Deadlock (two threads, two locks, cycle) | `tracks/javaMore.js` | Advanced Java › Memory & concurrency |
| Memory leaks (static list, listeners, caches) | `tracks/javaMore.js` | Advanced Java › Memory & concurrency |
| Modern Java: record, Optional, sealed | `tracks/javaMore.js` | Advanced Java › new module "Modern Java" |
| Git: commits & branches | new `tracks/devops.js` | new track "Git" |
| Git: merge vs rebase | `tracks/devops.js` | track "Git" |
| Dependency tree, scopes & Gradle | append `tracks/spring.js` | Spring Boot › Foundations |
| JUnit 5 & Mockito (unit vs integration) | append `tracks/spring.js` | Spring Boot › Production |
| Request lifecycle (Tomcat → filters → DispatcherServlet → converters) | append `tracks/spring.js` | Spring Boot › Foundations |
| JWT authentication | append `tracks/spring.js` | Spring Boot › Production |
| Transactions & isolation (BEGIN/COMMIT/ROLLBACK, lost update) | append `tracks/sql.js` | SQL › new module "Transactions" |
| Fetching from an API (useEffect fetch, loading/error, abort) | append `tracks/react.js` | React › App architecture |
| Docker: images & containers (Dockerfile layers) | `tracks/devops.js` | new track "Docker" |
| Docker: container networking (bridge, DNS by name, ports, compose) | `tracks/devops.js` | track "Docker" |

## Notes for implementation
- Lesson shape: `{ id, tab, title, figure: "diagram", legend, files, steps[{ short, lines, title, body, key, output?, state }] }`.
- Diagram state: `{ grid: [cols, rows], height?, pgrid?, pch?, regions?, nodes, edges }`; see `diagramScene` in `app/figures.js`.
- Node states: `active`, `ghost`, `dim`, `idle`, `garbage`, `full`. Colors: stack, heap, pool, meta, engine, src, dead, ref, hot, neutral.
- Arrays: `kind: "array", cap`; chips with `in: "arr#i"`, chains with `under: "arr#i", depth`. Copy the `hashMap` helpers in `tracks/visual.js` for HashSet.
- Register every new lesson in `course` in `app/lessons.js` (import + module entry).
- Code highlighter in `app/page.js` (`LANGS`) has no shell/Dockerfile/YAML: add `sh` and `yml` rules for Git and Docker lessons.
- `next build` fails in the sandbox (Google Fonts fetch); check syntax with Next's SWC `transform` instead, then test with `npm run dev`.
