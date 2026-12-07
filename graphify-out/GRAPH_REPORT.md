# Graph Report - java-flow  (2026-12-07)

## Corpus Check
- 47 files · ~106,691 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .css 2, (none) 1, .ico 1)

## Summary
- 534 nodes · 943 edges · 24 communities (22 shown, 2 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 7 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f54a1bd1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- java.js
- lessons.js
- visual.js
- spring.js
- tracks/web.js
- figures.js
- tracks/react.js
- package.json
- sql.js
- collections.js
- javaMore.js
- Player.js
- schema.js
- interview/page.js
- ng.js
- figs.js
- Dash.js
- B
- index.js
- Revise.js
- Interview section: content audit
- rmach.js
- interview/layout.js
- verify-lessons.mjs

## God Nodes (most connected - your core abstractions)
1. `B()` - 18 edges
2. `B()` - 16 edges
3. `T()` - 15 edges
4. `Player()` - 13 edges
5. `B()` - 13 edges
6. `D()` - 12 edges
7. `B()` - 11 edges
8. `R()` - 11 edges
9. `Rich()` - 10 edges
10. `S()` - 10 edges

## Surprising Connections (you probably didn't know these)
- `tokens()` --calls--> `splitRich()`  [EXTRACTED]
  scripts/verify-text.mjs → app/text.js
- `Row()` --calls--> `Rich()`  [EXTRACTED]
  app/interview/Dash.js → app/Player.js
- `Revise()` --calls--> `Rich()`  [EXTRACTED]
  app/interview/Revise.js → app/Player.js
- `Revise()` --calls--> `Prose()`  [EXTRACTED]
  app/interview/Revise.js → app/Player.js
- `InterviewPage()` --calls--> `Player()`  [EXTRACTED]
  app/interview/page.js → app/Player.js

## Import Cycles
- None detected.

## Communities (24 total, 2 thin omitted)

### Community 0 - "java.js"
Cohesion: 0.05
Nodes (32): accMain(), animalClass, anonC, baseC, casting, castVars, circle, consoleInput (+24 more)

### Community 1 - "lessons.js"
Cohesion: 0.05
Nodes (22): ada, age, classes, conditions, ctor, exceptions, gc, hi (+14 more)

### Community 2 - "visual.js"
Cohesion: 0.07
Nodes (24): arr(), EMP, hashMap, HM(), hmFrame, L(), loopsArrays, NAMES (+16 more)

### Community 3 - "spring.js"
Cohesion: 0.08
Nodes (23): chip(), dep(), layers(), LEVELS, lifeEdges, springBeans, springConditional, springConfig (+15 more)

### Community 4 - "tracks/web.js"
Cohesion: 0.08
Nodes (22): arr(), B(), box(), cell(), dom(), domEdges, elt(), FLEX (+14 more)

### Community 5 - "figures.js"
Cohesion: 0.17
Nodes (19): diagramScene(), Figure(), frameH(), generationsScene(), LAYOUTS, link(), linkNodes(), memoryScene() (+11 more)

### Community 6 - "tracks/react.js"
Cohesion: 0.13
Nodes (23): action(), api(), B(), comp(), ctxTree(), hooks(), out(), R() (+15 more)

### Community 7 - "package.json"
Cohesion: 0.10
Nodes (17): metadata, mono, sans, viewport, dependencies, next, react, react-dom (+9 more)

### Community 8 - "sql.js"
Cohesion: 0.12
Nodes (19): acct(), cOrders(), cUsers(), dim(), EMP, hot(), Q(), res() (+11 more)

### Community 9 - "collections.js"
Cohesion: 0.12
Nodes (12): A4(), A6(), arr(), arrayList, BRANCH, collections, frame, kindOf (+4 more)

### Community 10 - "javaMore.js"
Cohesion: 0.09
Nodes (42): base(), C(), cont(), db(), df(), dockerImages, dockerNetwork, gitCommits (+34 more)

### Community 11 - "Player.js"
Cohesion: 0.12
Nodes (23): buildScene(), Bar(), Check(), Home(), useColumns(), weight(), course, lessons (+15 more)

### Community 12 - "schema.js"
Cohesion: 0.09
Nodes (14): q, q, R, q, q, q, q, q (+6 more)

### Community 13 - "interview/page.js"
Cohesion: 0.21
Nodes (16): haystack(), cache, Chip(), emptyFilter(), FilterPanel(), hay(), isActive(), matchFilter() (+8 more)

### Community 14 - "ng.js"
Cohesion: 0.10
Nodes (10): ./about.component, ./admin/admin.routes, q, R, N, q, q, q (+2 more)

### Community 15 - "figs.js"
Cohesion: 0.30
Nodes (17): abcd, B(), closure, FIGS, functional, loop(), loopLegend, order23541 (+9 more)

### Community 16 - "Dash.js"
Cohesion: 0.21
Nodes (13): byId, course, lessons, PROMPT, toLesson(), Bar(), byId, Dash() (+5 more)

### Community 17 - "B"
Cohesion: 0.15
Nodes (15): B(), bean(), cycle(), ent(), entity(), jdbc(), jwt(), life() (+7 more)

### Community 18 - "index.js"
Cohesion: 0.16
Nodes (7): all, ITEMS, order(), seen, B, q, failures

### Community 19 - "Revise.js"
Cohesion: 0.27
Nodes (10): Actions(), Icon(), buildDeck(), PRESETS, RANK, Revise(), Select(), shuffle() (+2 more)

### Community 20 - "Interview section: content audit"
Cohesion: 0.25
Nodes (7): Corrections to the PDF, Duplicates and variants, Interview section: content audit, Known gaps and uncertain items, Sources, and what that label means, Verification: what was actually run, What is in the bank

### Community 21 - "rmach.js"
Cohesion: 0.50
Nodes (3): mk(), q, R

## Knowledge Gaps
- **3 isolated node(s):** `./admin/admin.routes`, `./about.component`, `react-dom`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 214 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `interview/page.js` to `Revise.js`, `Player.js`, `figures.js`, `package.json`?**
  _High betweenness centrality (0.199) - this node is a cross-community bridge._
- **What connects `./admin/admin.routes`, `./about.component`, `react-dom` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `java.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04902867715078631 - nodes in this community are weakly interconnected._
- **Why does `Player()` connect `Player.js` to `figures.js`, `Revise.js`, `interview/page.js`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Should `lessons.js` be split into smaller, more focused modules?**
  _Cohesion score 0.045454545454545456 - nodes in this community are weakly interconnected._
- **Should `visual.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07301587301587302 - nodes in this community are weakly interconnected._
- **Should `spring.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07671957671957672 - nodes in this community are weakly interconnected._