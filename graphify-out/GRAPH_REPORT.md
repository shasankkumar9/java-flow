# Graph Report - java-flow  (2026-12-07)

## Corpus Check
- 44 files · ~103,554 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .css 2, (none) 1, .ico 1)

## Summary
- 505 nodes · 852 edges · 18 communities (15 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 7 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5a5251a0`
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
- Home.js
- sql.js
- collections.js
- javaMore.js
- Player.js
- index.js
- figs.js
- verify-interview.mjs
- Interview section: content audit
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
9. `S()` - 10 edges
10. `e()` - 10 edges

## Surprising Connections (you probably didn't know these)
- `tokens()` --calls--> `splitRich()`  [EXTRACTED]
  scripts/verify-text.mjs → app/text.js
- `Page()` --calls--> `Player()`  [EXTRACTED]
  app/page.js → app/Player.js
- `par()` --calls--> `e()`  [EXTRACTED]
  app/tracks/devops.js → app/tracks/make.js
- `df()` --calls--> `B()`  [EXTRACTED]
  app/tracks/devops.js → app/tracks/make.js
- `cont()` --calls--> `B()`  [EXTRACTED]
  app/tracks/devops.js → app/tracks/make.js

## Import Cycles
- None detected.

## Communities (18 total, 3 thin omitted)

### Community 0 - "java.js"
Cohesion: 0.05
Nodes (32): accMain(), animalClass, anonC, baseC, casting, castVars, circle, consoleInput (+24 more)

### Community 1 - "lessons.js"
Cohesion: 0.04
Nodes (33): ada, age, classes, conditions, ctor, exceptions, gc, hi (+25 more)

### Community 2 - "visual.js"
Cohesion: 0.07
Nodes (24): arr(), EMP, hashMap, HM(), hmFrame, L(), loopsArrays, NAMES (+16 more)

### Community 3 - "spring.js"
Cohesion: 0.07
Nodes (38): B(), bean(), chip(), cycle(), dep(), ent(), entity(), jdbc() (+30 more)

### Community 4 - "tracks/web.js"
Cohesion: 0.08
Nodes (22): arr(), B(), box(), cell(), dom(), domEdges, elt(), FLEX (+14 more)

### Community 5 - "figures.js"
Cohesion: 0.18
Nodes (18): diagramScene(), frameH(), generationsScene(), LAYOUTS, link(), linkNodes(), memoryScene(), needW() (+10 more)

### Community 6 - "tracks/react.js"
Cohesion: 0.13
Nodes (23): action(), api(), B(), comp(), ctxTree(), hooks(), out(), R() (+15 more)

### Community 7 - "Home.js"
Cohesion: 0.08
Nodes (24): Home(), useColumns(), weight(), metadata, mono, sans, viewport, course (+16 more)

### Community 8 - "sql.js"
Cohesion: 0.12
Nodes (19): acct(), cOrders(), cUsers(), dim(), EMP, hot(), Q(), res() (+11 more)

### Community 9 - "collections.js"
Cohesion: 0.12
Nodes (12): A4(), A6(), arr(), arrayList, BRANCH, collections, frame, kindOf (+4 more)

### Community 10 - "javaMore.js"
Cohesion: 0.14
Nodes (31): base(), C(), cont(), db(), df(), dockerNetwork, host(), img() (+23 more)

### Community 11 - "Player.js"
Cohesion: 0.10
Nodes (29): buildScene(), Figure(), all, course, haystack(), lessons, Dash(), ITEMS (+21 more)

### Community 12 - "index.js"
Cohesion: 0.05
Nodes (33): ./about.component, ./admin/admin.routes, q, q, R, q, q, R (+25 more)

### Community 15 - "figs.js"
Cohesion: 0.33
Nodes (16): abcd, B(), closure, functional, loop(), loopLegend, order23541, proto (+8 more)

### Community 20 - "Interview section: content audit"
Cohesion: 0.25
Nodes (7): Corrections to the PDF, Duplicates and variants, Interview section: content audit, Known gaps and uncertain items, Sources, and what that label means, Verification: what was actually run, What is in the bank

## Knowledge Gaps
- **3 isolated node(s):** `./admin/admin.routes`, `./about.component`, `react-dom`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 212 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Home.js` to `Player.js`, `figures.js`?**
  _High betweenness centrality (0.161) - this node is a cross-community bridge._
- **What connects `./admin/admin.routes`, `./about.component`, `react-dom` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `java.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04902867715078631 - nodes in this community are weakly interconnected._
- **Why does `Player()` connect `Player.js` to `Home.js`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `lessons.js` be split into smaller, more focused modules?**
  _Cohesion score 0.03636363636363636 - nodes in this community are weakly interconnected._
- **Should `visual.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07301587301587302 - nodes in this community are weakly interconnected._
- **Should `spring.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06866002214839424 - nodes in this community are weakly interconnected._