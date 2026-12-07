import { T, DOCS } from "../schema.js";

const q = T("rperf");
const P = (ref, more = {}) => ({ src: "pdf", ref, ...more });
const R = { env: "browser" };

export default [
  /* ---------------- Level 1 ---------------- */
  q("e", "concept", "what-rerenders", "What causes a React component to re-render?",
    "(1) Its own **state** changes (setter called with a different value); (2) its **parent re-renders** (children re-render by default, even with identical props); (3) a **Context** it consumes changes value; (4) a store subscription it uses changes (`useSelector`). Props changing is just a consequence of (2).",
    { ...R, hint: "Re-rendering is cheap and normal; it only becomes a problem when it is slow or visible.", trap: "A component re-renders when its parent does, not just when *its* props change. `React.memo` is what adds the props check.", fu: ["How do you find unnecessary re-renders? (React DevTools Profiler, highlight updates)"], tags: ["rendering"], prio: 1 }),

  q("e", "concept", "react-memo", "What is React.memo?",
    "A higher-order component that **skips re-rendering** a function component when its props are **shallowly equal** to the previous ones. It caches the last rendered output. Wrap components that are expensive or re-render often with the same props.",
    { ...P("React 51"), ...R, code: `const Row = React.memo(function Row({ item, onSelect }) {\n  console.log("render row", item.id);\n  return <li onClick={() => onSelect(item.id)}>{item.name}</li>;\n});`, trap: "Shallow compare means a new object/array/function prop each render defeats it. Pair with `useMemo`/`useCallback`, or don't bother.", fu: ["How does `PureComponent` relate?", "Custom comparison function?"], tags: ["memo", "performance"], prio: 1 }),

  q("e", "concept", "lazy-suspense", "What are lazy loading and Suspense?",
    "`React.lazy(() => import('./Heavy'))` splits a component into its own **chunk** that downloads only when first rendered. `<Suspense fallback={<Spinner />}>` shows the fallback while that code (or other suspending data) is loading. Use it for routes and rarely-used heavy widgets.",
    { ...P("React 26 + 27 + Scenario 4"), ...R, code: `const Chart = lazy(() => import("./Chart"));\nfunction Page() {\n  return (\n    <Suspense fallback={<p>Loading chart…</p>}>\n      <Chart />\n    </Suspense>\n  );\n}`, trap: "`lazy` needs a **default export** and must be called at module level. A rejected import (network failure) needs an error boundary.", fu: ["Where do you split? (routes first)", "Prefetching a chunk?"], tags: ["code-splitting", "suspense"], prio: 1 }),

  /* ---------------- Level 2 ---------------- */
  q("m", "concept", "optimization-checklist", "How do you optimise a slow React application?",
    "**Measure first** (React Profiler, Lighthouse, Web Vitals). Then: avoid unnecessary renders (`memo`, stable props, **state colocation**), memoise expensive computations, **virtualise** long lists, **code-split** routes, lazy-load heavy components and images, keep bundles small (analyse, tree-shake), use stable `key`s, debounce expensive handlers, move work to the server (SSR/RSC), and cache server data.",
    { ...P("React 33"), hint: "Measure → find the real bottleneck → fix → measure again.", trap: "Wrapping everything in `memo`/`useMemo` \"just in case\" adds comparison cost and bugs; fix the structure (move state down) first.", fu: ["State colocation example?", "How would you reduce the bundle?"], tags: ["performance"], prio: 1 }),

  q("m", "concept", "memo-reference-equality", "Why does React.memo still re-render when I pass an object or function prop?",
    "`memo` compares props with `Object.is`. A prop created inline (`style={{…}}`, `onClick={() => …}`, `items={items.filter(…)}`) is a **new reference every render**, so the comparison fails and the child re-renders. Stabilise it with `useMemo`/`useCallback`, lift it to module level, or pass primitives.",
    { ...R, code: `const Child = React.memo(({ onSave, config }) => …);\nfunction Parent() {\n  const [n, setN] = useState(0);\n  const config = useMemo(() => ({ theme: "dark" }), []);\n  const onSave = useCallback(() => save(), []);\n  return <Child onSave={onSave} config={config} />;   // skips when only n changes\n}`, trap: "Passing `children` JSX also creates a new element each render and breaks `memo`.", tags: ["memo", "reference-equality"], prio: 1 }),

  q("m", "concept", "pure-component", "What is a PureComponent?",
    "A class component base that implements `shouldComponentUpdate` with a **shallow comparison** of props and state, so it re-renders only when they changed. The function-component equivalent is `React.memo`.",
    { ...P("React 20 + Scenario 21"), trap: "Mutating state/props (e.g. `this.state.items.push(x)`) won't be detected by the shallow compare, so the UI doesn't update.", tags: ["class", "memo"] }),

  q("m", "concept", "virtualization", "What is list virtualisation (windowing)?",
    "Render only the rows **visible in the viewport** (plus a small buffer) and reposition them with a spacer or transform as you scroll, rather than mounting thousands of DOM nodes. Libraries: `react-window`, `react-virtuoso`, TanStack Virtual. Needs known or measured row heights.",
    { hint: "DOM nodes are the cost: keep them constant (~tens), not proportional to data.", trap: "Breaks Ctrl+F in-page search and needs a11y care (roles, announcements). Pagination or infinite scroll is sometimes simpler.", fu: ["How do variable-height rows work?", "Pagination vs infinite scroll vs virtualisation?"], tags: ["lists", "performance"] }),

  q("m", "concept", "context-perf", "How do you stop Context from re-rendering everything?",
    "Every consumer re-renders when the Provider's `value` changes (by reference). Mitigate: **memoise the value**, **split contexts** (state vs dispatch, or by domain), keep rapidly changing data out of Context, wrap consumers' expensive children in `memo`, or use a store with selectors (Redux, Zustand) for fine-grained subscriptions.",
    { ...R, code: `const value = useMemo(() => ({ user, logout }), [user, logout]);\n<AuthContext.Provider value={value}>{children}</AuthContext.Provider>`, trap: "There's no selector for `useContext`: a consumer of a big object re-renders for changes to any field.", tags: ["context", "performance"] }),

  q("m", "concept", "web-vitals", "What are Core Web Vitals and how do they relate to React apps?",
    "**LCP** (loading: largest content paint), **INP** (responsiveness: replaced FID), **CLS** (visual stability). In React: shrink JS and defer non-critical code (LCP/INP), SSR or streaming for faster first content, avoid long main-thread tasks and heavy hydration, and reserve space for images/embeds (CLS). Measure with Lighthouse, `web-vitals`, and real-user monitoring.",
    { src: "research", ver: "INP replaced FID as a Core Web Vital in March 2024.", tags: ["web-vitals", "performance"], fu: ["What would you do about a poor INP?", "Lab vs field data?"] }),

  /* ---------------- Level 3 ---------------- */
  q("h", "concept", "memo-trade-offs", "When is memoisation (memo/useMemo/useCallback) *not* worth it?",
    "When the computation is cheap, the child isn't `memo`-ised (a stable callback is useless to an unmemoised child), props change on almost every render anyway, or dependencies are unstable. Memoisation costs memory and comparison time and clutters code. Use it for **expensive calculations**, **referential stability** needed by effects/memoised children, and long lists.",
    { hint: "Profile first. Memoise at the boundary where re-rendering is actually expensive.", ver: "React Compiler can add memoisation automatically at build time; check whether your project uses it before hand-memoising.", trap: "Hand-written `useCallback` everywhere is the classic over-optimisation.", fu: ["What does React Compiler change?"], tags: ["memoization", "performance"], prio: 1 }),

  q("h", "concept", "state-colocation", "What is state colocation and how does it improve performance?",
    "Keep state in the **lowest component that needs it**. State in a high parent re-renders its entire subtree on every change; moving it down (or extracting the changing part into its own component) limits renders to that branch, often removing the need for `memo` at all.",
    { ...R, code: `// slow: typing re-renders <ExpensiveTree/>\nfunction Page() {\n  const [q, setQ] = useState("");\n  return <><input value={q} onChange={(e) => setQ(e.target.value)} /><ExpensiveTree /></>;\n}\n// fast: the input owns its state\nfunction Page2() { return <><SearchBox /><ExpensiveTree /></>; }`, trap: "Passing `<ExpensiveTree />` as `children` to the stateful wrapper also avoids re-rendering it.", tags: ["state", "performance"], prio: 1 }),

  q("h", "concept", "profiling", "How do you profile and debug React performance?",
    "Use **React DevTools Profiler** to record interactions and see which components rendered and why (and how long); enable \"highlight updates\"; use `console.count`/`why-did-you-render` for suspected re-renders; the browser **Performance** panel for long tasks and layout/paint; **Lighthouse** and `web-vitals` for loading metrics; and bundle analyzers for JS size.",
    { src: "research", hint: "Record → find the slow commit → identify the cause (state placement, new references, expensive render) → fix.", trap: "Always profile a **production build**; development builds are much slower and Strict Mode doubles renders.", tags: ["profiling"] }),

  q("h", "concept", "bundle-size", "How do you reduce JavaScript bundle size?",
    "Analyse with a bundle visualiser; **code-split** routes and heavy features; **tree-shake** (ESM imports, `sideEffects: false`, import only what you use, e.g. `lodash-es`); replace heavy libraries (moment → date-fns/Temporal); lazy-load below-the-fold widgets; compress (gzip/brotli); drop unused dependencies and polyfills; use modern output targets.",
    { ...P("JS 57"), trap: "Barrel files and CommonJS packages can defeat tree shaking.", tags: ["bundle", "tree-shaking"] }),

  /* ---------------- Level 4 ---------------- */
  q("t", "debug", "memo-children", "Why doesn't memo stop this component re-rendering?",
    "Because its parent passes **`children`** (or another JSX prop), and JSX creates a **new element object every render**; `memo`'s shallow comparison sees a changed prop. Fix by memoising the element (`useMemo(() => <X />, [])`) or restructuring so the changing state lives in a wrapper that receives the children (the element identity is then preserved).",
    { ...R, code: `const Card = React.memo(({ children }) => { console.log("Card"); return <div>{children}</div>; });\nfunction App() {\n  const [n, setN] = useState(0);\n  return <Card><b>static</b></Card>;   // <b> is a new element each render → Card re-renders\n}`, trap: "This is the most common reason \"memo doesn't work\" in interviews.", tags: ["memo", "children"] }),

  q("t", "concept", "effect-vs-render-cost", "Where does the cost come from in a re-render: render, commit or effects?",
    "**Render** phase: calling your component functions and diffing: pure JS, can be interrupted in concurrent mode. **Commit** phase: applying DOM changes (and layout effects), synchronous. **Effects** run after paint. A slow \"render\" is usually expensive computation or too many components; a slow \"commit\" is large DOM updates or layout thrash; slow effects delay interactivity.",
    { src: "research", hint: "Profiler flame graph = render cost; Performance panel = commit/layout/paint.", tags: ["rendering", "profiling"] }),
];
