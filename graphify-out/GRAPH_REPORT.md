# Graph Report - java-flow  (2026-11-30)

## Corpus Check
- Corpus is ~42,047 words - fits in a single context window. You may not need a graph.

## Summary
- 303 nodes · 443 edges · 10 communities
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 6 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Java Basics Track
- Lesson Registry & Core Java
- Memory Visualizer Track
- Spring Track
- Web HTML/CSS Track
- Figure Rendering Engine
- React Track
- Next.js Shell & Config
- SQL Track
- Collections Track

## God Nodes (most connected - your core abstractions)
1. `B()` - 12 edges
2. `B()` - 12 edges
3. `Page()` - 8 edges
4. `T()` - 7 edges
5. `main()` - 6 edges
6. `B()` - 6 edges
7. `link()` - 5 edges
8. `memoryScene()` - 5 edges
9. `R()` - 5 edges
10. `tRows()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `Page()` --calls--> `buildScene()`  [EXTRACTED]
  app/page.js → app/figures.js
- `Page()` --calls--> `Figure()`  [EXTRACTED]
  app/page.js → app/figures.js

## Import Cycles
- None detected.

## Communities (10 total, 0 thin omitted)

### Community 0 - "Java Basics Track"
Cohesion: 0.05
Nodes (32): accMain(), animalClass, anonC, baseC, casting, castVars, circle, consoleInput (+24 more)

### Community 1 - "Lesson Registry & Core Java"
Cohesion: 0.05
Nodes (22): ada, age, classes, conditions, ctor, exceptions, gc, hi (+14 more)

### Community 2 - "Memory Visualizer Track"
Cohesion: 0.07
Nodes (24): arr(), EMP, hashMap, HM(), hmFrame, L(), loopsArrays, NAMES (+16 more)

### Community 3 - "Spring Track"
Cohesion: 0.09
Nodes (28): B(), bean(), chip(), ent(), entity(), jdbc(), layers(), LEVELS (+20 more)

### Community 4 - "Web HTML/CSS Track"
Cohesion: 0.08
Nodes (22): arr(), B(), box(), cell(), dom(), domEdges, elt(), FLEX (+14 more)

### Community 5 - "Figure Rendering Engine"
Cohesion: 0.12
Nodes (26): buildScene(), diagramScene(), Figure(), frameH(), generationsScene(), LAYOUTS, link(), linkNodes() (+18 more)

### Community 6 - "React Track"
Cohesion: 0.14
Nodes (21): action(), B(), comp(), ctxTree(), hooks(), out(), R(), reactContext (+13 more)

### Community 7 - "Next.js Shell & Config"
Cohesion: 0.09
Nodes (18): metadata, mono, sans, viewport, dependencies, next, react, react-dom (+10 more)

### Community 8 - "SQL Track"
Cohesion: 0.15
Nodes (14): cOrders(), cUsers(), dim(), EMP, hot(), res(), sqlAggregates, sqlConstraints (+6 more)

### Community 9 - "Collections Track"
Cohesion: 0.12
Nodes (12): A4(), A6(), arr(), arrayList, BRANCH, collections, frame, kindOf (+4 more)

## Knowledge Gaps
- **1 isolated node(s):** `react-dom`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 138 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Next.js Shell & Config` to `Figure Rendering Engine`?**
  _High betweenness centrality (0.130) - this node is a cross-community bridge._
- **What connects `react-dom` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Java Basics Track` be split into smaller, more focused modules?**
  _Cohesion score 0.04902867715078631 - nodes in this community are weakly interconnected._
- **Should `Lesson Registry & Core Java` be split into smaller, more focused modules?**
  _Cohesion score 0.045454545454545456 - nodes in this community are weakly interconnected._
- **Should `Memory Visualizer Track` be split into smaller, more focused modules?**
  _Cohesion score 0.07301587301587302 - nodes in this community are weakly interconnected._
- **Should `Spring Track` be split into smaller, more focused modules?**
  _Cohesion score 0.08712121212121213 - nodes in this community are weakly interconnected._
- **Should `Web HTML/CSS Track` be split into smaller, more focused modules?**
  _Cohesion score 0.08387096774193549 - nodes in this community are weakly interconnected._