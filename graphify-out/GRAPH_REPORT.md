# Graph Report - java-flow  (2026-12-07)

## Corpus Check
- 58 files · ~128,869 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .css 2, (none) 1, .ico 1)

## Summary
- 624 nodes · 1091 edges · 32 communities (25 shown, 7 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 7 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6c6f8912`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- java.js
- lessons.js
- visual.js
- spring.js
- build.js
- scene.js
- patterns.js
- package.json
- sql.js
- collections.js
- javaMore.js
- Player.js
- micro.js
- hld.js
- figs.js
- B
- hooks.js
- T
- index.js
- ng.js
- Interview section: content audit
- rperf.js
- rmach.js
- verify-figures.mjs
- verify-interview.mjs
- out.js
- data/web.js
- async.js
- schema.js
- TODO (next session)
- frontend/layout.js

## God Nodes (most connected - your core abstractions)
1. `n()` - 21 edges
2. `n()` - 21 edges
3. `n()` - 19 edges
4. `B()` - 19 edges
5. `D()` - 19 edges
6. `B()` - 16 edges
7. `T()` - 15 edges
8. `Player()` - 13 edges
9. `B()` - 13 edges
10. `n()` - 12 edges

## Surprising Connections (you probably didn't know these)
- `tokens()` --calls--> `splitRich()`  [EXTRACTED]
  scripts/verify-text.mjs → app/text.js
- `us()` --calls--> `D()`  [EXTRACTED]
  app/tracks/hld.js → app/tracks/make.js
- `chain()` --calls--> `D()`  [EXTRACTED]
  app/tracks/patterns.js → app/tracks/make.js
- `st()` --calls--> `D()`  [EXTRACTED]
  app/tracks/patterns.js → app/tracks/make.js
- `Player()` --calls--> `Figure()`  [EXTRACTED]
  app/Player.js → app/figures.js

## Import Cycles
- None detected.

## Communities (32 total, 7 thin omitted)

### Community 0 - "java.js"
Cohesion: 0.05
Nodes (32): accMain(), animalClass, anonC, baseC, casting, castVars, circle, consoleInput (+24 more)

### Community 1 - "lessons.js"
Cohesion: 0.04
Nodes (25): ada, age, classes, conditions, ctor, exceptions, gc, hi (+17 more)

### Community 2 - "visual.js"
Cohesion: 0.07
Nodes (24): arr(), EMP, hashMap, HM(), hmFrame, L(), loopsArrays, NAMES (+16 more)

### Community 3 - "spring.js"
Cohesion: 0.08
Nodes (23): chip(), dep(), layers(), LEVELS, lifeEdges, springBeans, springConditional, springConfig (+15 more)

### Community 4 - "build.js"
Cohesion: 0.06
Nodes (47): cache, questions, action(), api(), B(), comp(), ctxTree(), hooks() (+39 more)

### Community 5 - "scene.js"
Cohesion: 0.13
Nodes (29): Figure(), Node(), anchors(), bez(), box(), buildLesson(), diagramScene(), frameH() (+21 more)

### Community 6 - "patterns.js"
Cohesion: 0.11
Nodes (30): bus(), caller(), card(), chain(), checkout(), client(), email(), factory() (+22 more)

### Community 7 - "package.json"
Cohesion: 0.09
Nodes (18): metadata, mono, sans, viewport, dependencies, next, react, react-dom (+10 more)

### Community 8 - "sql.js"
Cohesion: 0.12
Nodes (19): acct(), cOrders(), cUsers(), dim(), EMP, hot(), Q(), res() (+11 more)

### Community 9 - "collections.js"
Cohesion: 0.12
Nodes (12): A4(), A6(), arr(), arrayList, BRANCH, collections, frame, kindOf (+4 more)

### Community 10 - "javaMore.js"
Cohesion: 0.11
Nodes (39): dead(), er(), erasure, executor, holds1, holds2, leak(), memoryLeaks (+31 more)

### Community 11 - "Player.js"
Cohesion: 0.10
Nodes (29): course, haystack(), lessons, matches(), topics, FrontendHome(), FrontendPage(), SearchBox() (+21 more)

### Community 12 - "micro.js"
Cohesion: 0.13
Nodes (27): all(), app(), call(), cb(), comp(), consumer(), db(), fb() (+19 more)

### Community 13 - "hld.js"
Cohesion: 0.14
Nodes (23): api(), app(), cache(), cl(), data(), gen(), hldCache, hldData (+15 more)

### Community 14 - "figs.js"
Cohesion: 0.30
Nodes (17): abcd, B(), closure, FIGS, functional, loop(), loopLegend, order23541 (+9 more)

### Community 15 - "B"
Cohesion: 0.15
Nodes (15): B(), bean(), cycle(), ent(), entity(), jdbc(), jwt(), life() (+7 more)

### Community 16 - "hooks.js"
Cohesion: 0.18
Nodes (6): q, R, q, q, R, DOCS

### Community 17 - "T"
Cohesion: 0.20
Nodes (6): q, q, R, q, TS, T()

### Community 18 - "index.js"
Cohesion: 0.13
Nodes (7): all, answers, explain(), ITEMS, more, order(), seen

### Community 19 - "ng.js"
Cohesion: 0.33
Nodes (4): ./about.component, ./admin/admin.routes, N, q

### Community 20 - "Interview section: content audit"
Cohesion: 0.22
Nodes (8): Answers, explanations and follow-ups, Corrections to the PDF, Duplicates and variants, Interview section: content audit, Known gaps and uncertain items, Sources, and what that label means, Verification: what was actually run, What is in the bank

### Community 22 - "rmach.js"
Cohesion: 0.50
Nodes (3): mk(), q, R

### Community 23 - "verify-figures.mjs"
Cohesion: 0.20
Nodes (5): all, bad, kinds, bad, lessons

### Community 28 - "schema.js"
Cohesion: 0.18
Nodes (6): q, q, LEVELS, LVL, SOURCES, TRACKS

### Community 29 - "TODO (next session)"
Cohesion: 0.33
Nodes (5): Content, Note, TODO (next session), UI, Waiting on you

## Knowledge Gaps
- **3 isolated node(s):** `./admin/admin.routes`, `./about.component`, `react-dom`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 237 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `package.json` to `Player.js`, `scene.js`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **What connects `./admin/admin.routes`, `./about.component`, `react-dom` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `java.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04902867715078631 - nodes in this community are weakly interconnected._
- **Why does `Player()` connect `Player.js` to `scene.js`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._
- **Should `lessons.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0425531914893617 - nodes in this community are weakly interconnected._
- **Should `visual.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07301587301587302 - nodes in this community are weakly interconnected._
- **Should `spring.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07671957671957672 - nodes in this community are weakly interconnected._