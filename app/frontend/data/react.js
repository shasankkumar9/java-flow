import { T, DOCS } from "../schema.js";

const q = T("react");
const P = (ref, more = {}) => ({ src: "pdf", ref, ...more });

export default [
  /* ---------------- Level 1 ---------------- */
  q("e", "concept", "what-is-react", "What is React, and what are its key features?",
    "A JavaScript library for building user interfaces from **components**. Key ideas: a **declarative** model (describe the UI for a state, React updates the DOM), **JSX**, a **virtual DOM** and reconciliation, **one-way data flow**, component reuse and composition, hooks, and server rendering/Server Components via frameworks.",
    { ...P("React 1 + 2"), hint: "Declarative · component-based · one-way data flow.", fu: ["Library vs framework?", "Why one-way data binding?"], tags: ["basics"] }),

  q("e", "concept", "jsx", "What is JSX?",
    "A syntax extension that lets you write markup-like code in JavaScript. A build tool (Babel/SWC/TypeScript) compiles each tag into a function call (`jsx(\"div\", {…})`) that returns a plain object describing the element. JSX is not HTML: `className`, `htmlFor`, camelCase events, self-closing tags, and **one root** element (or a Fragment).",
    { ...P("React 3"), code: `const el = <h1 className="title">Hello {name}</h1>;\n// compiles to roughly:\nconst el2 = jsx("h1", { className: "title", children: ["Hello ", name] });`, trap: "Expressions go in `{ }`; statements (`if`, `for`) don't, so use ternaries and `map`.", fu: ["Why can't you return two siblings without a wrapper?", "What does the compiled output look like?"], tags: ["jsx"] }),

  q("e", "concept", "dom-vs-vdom", "What is the DOM, and what is the Virtual DOM?",
    "The **DOM** is the browser's tree of page elements; touching it is comparatively expensive. The **virtual DOM** is a lightweight JavaScript description of the UI that React builds on each render. React compares (diffs) the new tree with the previous one and applies only the **minimal real-DOM changes** in the commit phase.",
    { ...P("React 4 + 5", { fix: "\"The entire UI is re-rendered in a virtual DOM\" is only half right: React re-runs the affected *component functions* to produce new elements, diffs them, then patches the DOM. The virtual DOM isn't inherently faster than hand-written DOM updates; it makes declarative UI practical." }), hint: "Render (compute) → reconcile (diff) → commit (patch the DOM).", trap: "Saying \"the virtual DOM makes React fast\" invites follow-ups. The honest answer: it makes declarative updates affordable.", fu: ["What is reconciliation?", "What is the Fiber architecture?"], tags: ["virtual-dom", "rendering"], prio: 1 }),

  q("e", "concept", "props-state", "What are props and state, and how do they differ?",
    "**Props** are read-only inputs passed from parent to child (like function arguments). **State** is data a component owns and can change over time; calling its setter schedules a re-render. Props flow down; to change parent data a child calls a function the parent passed as a prop.",
    { ...P("React 6 + 8 + 9"), code: `function Parent() {\n  const [name, setName] = useState("Ada");      // state: owned here\n  return <Child name={name} onRename={setName} />; // props: given down\n}\nfunction Child({ name, onRename }) {\n  return <button onClick={() => onRename("Grace")}>{name}</button>;\n}`, trap: "Never mutate props. A change to state **or** props re-renders the component (and, by default, all its children).", fu: ["Where should shared state live? (lift it up)", "Can a component change its own props?"], tags: ["state", "props"], prio: 1 }),

  q("e", "concept", "functional-vs-class", "Functional vs class components?",
    "Both render UI. Class components use `this.state`/`setState` and lifecycle methods; function components use **Hooks** (`useState`, `useEffect`, …) and are shorter, easier to reuse logic from (custom hooks) and the modern default. Classes are still supported and **error boundaries must be classes**.",
    { hint: "Hooks replaced the need for classes; the only remaining class-only feature is error boundaries.", tags: ["components"], fu: ["Why were hooks introduced?", "Map lifecycle methods to hooks."] }),

  q("e", "concept", "fragments", "What are Fragments?",
    "`<>…</>` (or `<Fragment key=…>`) groups children without adding an extra DOM node, so you can return multiple elements without a wrapper div that breaks layout (tables, flex/grid).",
    { ...P("React 19"), code: `return (\n  <>\n    <dt>Name</dt>\n    <dd>Ada</dd>\n  </>\n);`, trap: "Only the long form `<Fragment key={id}>` accepts a `key` (needed when mapping).", tags: ["jsx"] }),

  q("e", "concept", "keys", "Why do list items need keys?",
    "A `key` is a stable identity React uses to match items between renders, so it can **reorder, add and remove** items instead of recreating or mismatching them. Use a unique, stable id from your data, not the array index when the list can change, and not `Math.random()`.",
    { ...P("React 18"), code: `{todos.map((t) => <li key={t.id}>{t.text}</li>)}`, trap: "Index keys cause bugs on insert/delete/reorder: component state (inputs, focus) sticks to the *position*, not the item. Random keys remount every item every render.", fu: ["What does changing a `key` on a component do? (resets it)", "Do keys need to be globally unique?"], tags: ["keys", "reconciliation"], prio: 1 }),

  q("e", "concept", "controlled-uncontrolled", "Controlled vs uncontrolled components?",
    "**Controlled**: React state is the single source of truth; the input shows `value` and updates through `onChange`. **Uncontrolled**: the DOM holds the value and you read it when needed through a `ref` (`defaultValue` for the initial value). Controlled gives instant validation and formatting; uncontrolled is simpler for one-off reads and file inputs.",
    { ...P("React 21 + Scenario 22"), code: `const [name, setName] = useState("");\n<input value={name} onChange={(e) => setName(e.target.value)} />;   // controlled\n\nconst ref = useRef(null);\n<input ref={ref} defaultValue="Ada" />;                             // uncontrolled\nref.current.value;`, trap: "`value` without `onChange` makes a read-only input; switching `value` from `undefined` to a string triggers the controlled/uncontrolled warning (initialise with `\"\"`).", fu: ["When must you use uncontrolled? (`<input type=\"file\">`)", "React Hook Form: which style?"], tags: ["forms"], prio: 1 }),

  q("e", "concept", "synthetic-events", "What are synthetic events?",
    "React wraps native browser events in a cross-browser **SyntheticEvent** with the same interface (`preventDefault`, `stopPropagation`, `target`…). React attaches listeners at the root container and dispatches to your handlers (event delegation).",
    { ...P("React 35", { fix: "The PDF says synthetic events optimise performance through \"event pooling\". Event pooling was **removed in React 17**: you can safely use the event object asynchronously now." }), trap: "Handlers get `onClick={fn}` (a function), not `onClick={fn()}` (which calls it during render).", fu: ["Event bubbling vs capturing in React?", "`e.stopPropagation()` and delegated events?"], tags: ["events"] }),

  q("e", "concept", "conditional-rendering", "How do you render conditionally in React?",
    "Use ordinary JavaScript: an `if` that returns different JSX, a ternary `cond ? <A/> : <B/>`, `cond && <A/>`, or compute the element in a variable. For *attributes*, use the same expressions (`className={on ? \"on\" : \"\"}`).",
    { ...P("Scenario 6 + 33"), code: `{isLoggedIn ? <Welcome /> : <Login />}\n{items.length > 0 && <List items={items} />}\n<div className={active ? "card active" : "card"} style={{ opacity: disabled ? 0.5 : 1 }} />`, trap: "`count && <X />` renders the number **0** when `count` is `0`. Use `count > 0 && …`.", tags: ["jsx"], prio: 1 }),

  /* ---------------- Level 2 ---------------- */
  q("m", "concept", "prop-drilling", "What is prop drilling and how do you avoid it?",
    "Passing data through many intermediate components that don't use it, just to reach a deep child. It makes code verbose and brittle. Avoid it with **composition** (pass the child as `children`/a slot), **Context** for low-frequency app-wide data (theme, user, locale), or a **state library** (Redux, Zustand) for shared client state.",
    { ...P("React 10 + 11", { fix: "The PDF says prop drilling \"makes every component re-render and the app slower\". Drilling itself isn't a performance problem; the main costs are maintainability and coupling. (Context value changes can cause broad re-renders, a different issue.)" }), hint: "Composition first, Context second, a store third.", fu: ["What are the downsides of Context for frequently changing state?", "Composition example with `children`?"], tags: ["context", "architecture"], prio: 1 }),

  q("m", "code", "context", "How does Context work? Show Provider, createContext and useContext.",
    "`createContext(default)` makes a context; a **Provider** above supplies a `value`; any descendant calls `useContext(Ctx)` to read the nearest value, and re-renders when it changes. Good for stable, rarely changing data, and a poor fit for rapidly updating state without splitting or memoising.",
    { ...P("React 29 + 30 + Scenario 25", { fix: "The PDF's consumer example calls `useContext(UserConsumer)`. `useContext` takes the **context object** (`UserContext`), not `Context.Consumer`." }), code: `const UserContext = createContext(null);\n\nfunction App() {\n  const [user, setUser] = useState({ name: "Ada" });\n  const value = useMemo(() => ({ user, setUser }), [user]);\n  return <UserContext.Provider value={value}><Navbar /></UserContext.Provider>;\n}\nfunction Navbar() {\n  const { user } = useContext(UserContext);\n  return <p>Welcome, {user.name}</p>;\n}`, trap: "A new object in `value={{ user, setUser }}` on every render re-renders **all** consumers; memoise it. Every consumer re-renders when the value changes, even if it uses only part of it.", fu: ["Context vs Redux?", "How do you avoid unnecessary consumer re-renders?"], tags: ["context"], prio: 1 }),

  q("m", "design", "context-vs-redux", "Context API or Redux: how do you choose?",
    "Context is a **dependency-injection mechanism**: great for theme, auth user, locale. Redux (Toolkit) is a **state-management tool**: predictable updates through actions/reducers, devtools time travel, middleware, selectors with fine-grained subscriptions. Choose Redux (or Zustand) for complex, frequently updated, widely shared client state; use Context for small stable values; use a server-state library for API data.",
    { hint: "Context re-renders every consumer; Redux selectors re-render only what changed.", trap: "\"Redux is dead\" and \"Context replaces Redux\" are both too simple. Most apps need less global state than they think, and server data belongs in RTK Query/TanStack Query.", fu: ["Where does React Query / RTK Query fit?", "What is server state vs client state?"], tags: ["context", "redux", "architecture"], prio: 1 }),

  q("m", "code", "child-to-parent", "How does a child send data to its parent?",
    "The parent passes a **callback prop**; the child calls it with the data. React data flows down, events flow up. Alternatives: lift the state up so both share it, Context, a store, or (rarely) a ref.",
    { ...P("React 32 + 41 + 42, Scenario 1 + 2"), code: `function Parent() {\n  const [msg, setMsg] = useState("");\n  return (<>\n    <Child onSend={setMsg} />\n    <p>From child: {msg}</p>\n  </>);\n}\nfunction Child({ onSend }) {\n  return <button onClick={() => onSend("hello")}>Send</button>;\n}`, trap: "Storing a child value in a `ref` doesn't notify the parent or re-render it, so it's only valid for read-on-demand (e.g. on submit).", fu: ["When to lift state up instead?", "What does `useImperativeHandle` do?"], tags: ["props", "communication"], prio: 1 }),

  q("m", "concept", "lift-state-up", "What does \"lifting state up\" mean?",
    "When two components need the same state, move it to their **closest common parent** and pass it down as props (plus setter callbacks). The parent becomes the single source of truth, avoiding duplicated, out-of-sync state.",
    { hint: "Share state → move it to the lowest common ancestor.", trap: "Lift only as high as needed; over-lifting causes prop drilling and wide re-renders. Don't copy a prop into state (derived state).", fu: ["What is derived state, and why avoid storing it?", "State colocation?"], tags: ["state", "architecture"] }),

  q("m", "concept", "error-boundaries", "What are error boundaries?",
    "Class components with `static getDerivedStateFromError` (switch to a fallback UI) and/or `componentDidCatch` (log). They catch errors thrown **while rendering**, in lifecycle methods and constructors of their descendants, and show a fallback instead of unmounting the whole tree.",
    { ...P("React 24 + Scenario 17"), code: `class ErrorBoundary extends React.Component {\n  state = { hasError: false };\n  static getDerivedStateFromError() { return { hasError: true }; }\n  componentDidCatch(error, info) { logError(error, info.componentStack); }\n  render() { return this.state.hasError ? this.props.fallback : this.props.children; }\n}`, trap: "They do **not** catch errors in event handlers, async code (`setTimeout`, promises), SSR, or the boundary itself. Use `try/catch` there. Libraries like `react-error-boundary` give a function-component API.", fu: ["Where would you place boundaries? (route and widget level)", "How do you reset after an error?"], tags: ["errors"], prio: 1 }),

  q("m", "concept", "portals", "What are Portals and when do you use them?",
    "`createPortal(children, domNode)` renders children into a **different DOM node** (e.g. `document.body`) while keeping them in the same *React* tree. Use it for modals, tooltips, dropdowns and toasts that must escape a parent's `overflow: hidden`, `z-index` stacking or `transform`.",
    { ...P("React 34 + Scenario 27", { fix: "The PDF says portals \"improve the performance of the application\". They don't; the purpose is escaping DOM/CSS containment." }), code: `import { createPortal } from "react-dom";\nfunction Modal({ children }) {\n  return createPortal(<div className="overlay">{children}</div>, document.body);\n}`, trap: "Events still **bubble through the React tree** to React ancestors, not the DOM parents. Focus trapping and `aria-modal` are on you.", tags: ["portals"] }),

  q("m", "concept", "refs", "What are refs and what are they for?",
    "A ref holds a mutable `.current` value that **persists across renders without triggering one**. Use it to reach a **DOM node** (focus, scroll, measure, media control), or to store a mutable non-render value (timer id, previous value, \"is mounted\" flag).",
    { ...P("React 22 + Scenario 34"), code: `const inputRef = useRef(null);\nuseEffect(() => inputRef.current.focus(), []);\nreturn <input ref={inputRef} />;`, trap: "Don't read or write `ref.current` during render (except lazy init); do it in handlers/effects. Changing a ref doesn't update the UI.", fu: ["Ref vs state?", "What is a callback ref?"], tags: ["refs"], prio: 1 }),

  q("m", "concept", "forward-ref", "What is forwardRef, and what changed in React 19?",
    "`forwardRef` lets a component pass the `ref` it receives down to one of its own DOM elements, so a parent can focus or measure it. **In React 19, `ref` is a normal prop for function components**, so `forwardRef` is no longer needed (it is slated for deprecation).",
    { ...P("React 23"), ver: "React 19: `ref` as a prop. React ≤ 18 still needs `forwardRef`.", docs: [DOCS.forwardRef], code: `// React 18\nconst Input = forwardRef((props, ref) => <input ref={ref} {...props} />);\n// React 19\nfunction Input({ ref, ...props }) { return <input ref={ref} {...props} />; }`, trap: "A plain function component in React 18 never receives `ref` as a prop; it silently gets `undefined` plus a warning.", tags: ["refs", "react19"] }),

  q("m", "concept", "hoc", "What is a Higher-Order Component, and how does it compare to a custom hook?",
    "A HOC is a **function that takes a component and returns an enhanced component** (`withAuth(Page)`), used to inject props or behavior (logging, permissions, theming). Custom **hooks** now cover most reuse needs with less nesting and clearer data flow; HOCs remain for wrapping class components or cross-cutting rendering concerns.",
    { ...P("React 25 + Scenario 38"), code: `function withPropsLogger(Wrapped) {\n  return function Logged(props) {\n    useEffect(() => console.log(Wrapped.name, props), [props]);\n    return <Wrapped {...props} />;\n  };\n}\nconst LoggedButton = withPropsLogger(Button);`, trap: "Creating the HOC result *inside* render remounts the component on every render. Static methods and refs aren't forwarded automatically (\"wrapper hell\" in DevTools).", fu: ["HOC vs render props vs hooks?", "Why not create HOC results in render?"], tags: ["hoc", "patterns"] }),

  q("m", "concept", "patterns", "Name common React design patterns.",
    "**Container/Presentational** (data/logic vs rendering), **Compound components** (e.g. `<Tabs><Tabs.Tab/></Tabs>` sharing state through Context), **Render props** (a prop whose value is a function returning UI), **HOC**, **Custom hooks** (reusable stateful logic), **Controlled components**, and composition via `children`.",
    { ...P("React 47–50"), hint: "Today: composition + custom hooks first; the others are variations on sharing logic or state.", tags: ["patterns"], fu: ["Show a compound component.", "Why did hooks replace render props?"] }),

  q("m", "concept", "react-router", "How does React Router work (routes, links, protected routes)?",
    "A router matches the current URL to a route tree and renders the matching element without a page reload (History API). `<Link>`/`<NavLink>` navigate client-side; `useNavigate`, `useParams`, `useSearchParams` read and change the location. **Protected routes** wrap a route in a guard that redirects unauthenticated users.",
    { ...P("React 38 + 39", { fix: "The PDF shows the v5 API (`Switch`, `component={Home}`). Since v6: `<Routes>`, `<Route element={<Home />} />`, with `Navigate` instead of `Redirect`. v7 consolidates packages under `react-router`." }), code: `<Routes>\n  <Route path="/" element={<Home />} />\n  <Route element={<RequireAuth />}>      {/* guard layout */}\n    <Route path="/dashboard" element={<Dashboard />} />\n  </Route>\n</Routes>\n\nfunction RequireAuth() {\n  const { user } = useAuth();\n  return user ? <Outlet /> : <Navigate to="/login" replace />;\n}`, trap: "A client-side route guard is **UX only**. Real authorisation must be enforced by the API.", fu: ["Lazy-load routes?", "Data routers: loaders and actions?"], tags: ["routing"], prio: 1 }),

  q("m", "concept", "strict-mode", "What does React.StrictMode do?",
    "A development-only wrapper that surfaces bugs: it **re-renders** components an extra time to catch impure rendering, and **re-runs Effects** (setup → cleanup → setup) on mount to catch missing cleanup. It also warns about deprecated APIs. It has **no effect in production** and renders nothing visible.",
    { ...P("React 31"), docs: [DOCS.strict], hint: "Double effects in dev = your cleanup is missing or wrong.", trap: "Don't suppress the double-run with a `useRef` guard; fix the cleanup. Two fetches in dev is expected, and the first should be cancelled/ignored.", tags: ["strict-mode", "effects"], prio: 1 }),

  q("m", "concept", "class-lifecycle", "Explain the class component lifecycle and its hook equivalents.",
    "**Mounting**: constructor → render → `componentDidMount`. **Updating** (props/state change): render → `componentDidUpdate`. **Unmounting**: `componentWillUnmount`. Hooks: `useEffect(fn, [])` ≈ didMount (+ cleanup = willUnmount); `useEffect(fn, [deps])` ≈ didUpdate for those deps. `shouldComponentUpdate` ≈ `React.memo`; `getDerivedStateFromProps` is rarely needed.",
    { ...P("React 17 + 16", { fix: "The PDF says \"componentDidUnmount\"; the method is `componentWillUnmount`." }), hint: "Render phase is pure and may run more than once; commit phase has the side effects.", trap: "`useEffect(fn, [])` is not a perfect didMount: it runs after paint and, in Strict Mode dev, twice.", tags: ["lifecycle", "class"] }),

  q("m", "concept", "react19", "What is new in React 19?",
    "**Actions** and form handling (`<form action={fn}>`, `useActionState`, `useFormStatus`), **`useOptimistic`**, the **`use`** API (read a promise or context during render, with Suspense), **`ref` as a prop** (no `forwardRef`), cleanup functions for **ref callbacks**, document metadata tags (`<title>`, `<meta>`) hoisted automatically, **Server Components/Actions** stable, and better hydration error messages.",
    { src: "research", docs: [DOCS.action, DOCS.forwardRef], ver: "Verified against react.dev reference pages for useActionState and forwardRef on 2026-12-06; other items from the React 19 release notes.", hint: "Say: Actions, `use`, `useOptimistic`, `ref` as a prop.", trap: "Features like Server Components need a framework/bundler support (Next.js, etc.), not just `react@19`.", fu: ["What does `useActionState` return?", "`use` vs `await` vs `useEffect` for data?"], tags: ["react19"], prio: 1 }),

  /* ---------------- Level 3 ---------------- */
  q("h", "concept", "reconciliation", "How does React's reconciliation (diffing) work?",
    "React compares the previous and next element trees using two heuristics: **elements of different types produce different trees** (it unmounts the old subtree and mounts a new one), and **keys** identify which children are the same across renders. For same-type elements it updates only the changed props/children, preserving DOM nodes and component state.",
    { hint: "Same type + same position/key → update. Different type or key → remount (state lost).", code: `// state resets when the type at the same position changes\n{isAdmin ? <Panel /> : <Dashboard />}\n// state resets when the key changes\n<Profile key={userId} userId={userId} />`, trap: "Defining a component *inside* another component makes a new type every render → remount → lost state and focus.", fu: ["How do you reset a component's state? (`key`)", "What is Fiber?"], tags: ["reconciliation", "keys"], prio: 1 }),

  q("h", "concept", "state-preservation", "When does React preserve or reset a component's state?",
    "State belongs to a component's **position in the tree**. It is preserved while the same component type stays at the same position (even if props change) and is **reset** when the component unmounts, its type at that position changes, or its `key` changes. Hence `key` is the official way to reset state.",
    { hint: "State lives in the tree position, not in the JSX.", code: `// Same position, same type: input text is kept when `+"`isFancy`"+` flips\n{isFancy ? <Counter style="fancy" /> : <Counter />}\n// Different position: state resets\n{isFancy && <Counter />}\n{!isFancy && <Counter />}`, trap: "Rendering the same component in two branches (`cond && <A/>` then `!cond && <A/>`) are *separate* positions, so state is lost.", tags: ["state", "reconciliation"] }),

  q("h", "concept", "derived-state", "Why is copying props into state an anti-pattern, and what do you do instead?",
    "State initialised from props is only read **once**, so it silently goes out of sync when the prop changes. Instead, **compute** values during render (derived data), keep a single source of truth (lift state up), or reset with a `key`. Use `useMemo` only if the computation is expensive.",
    { code: `// bug: ignores later changes to `+"`price`"+`\nconst [total, setTotal] = useState(price * qty);\n// fix: derive it\nconst total2 = price * qty;`, trap: "\"Mirroring\" a prop in an effect (`useEffect(() => setX(prop), [prop])`) causes an extra render and flicker; derive it instead.", fu: ["When is it OK to initialise state from a prop? (explicit \"initial\" prop)"], tags: ["state"], prio: 1 }),

  q("h", "concept", "ssr-csr", "CSR vs SSR (vs SSG): what are the differences?",
    "**CSR**: the browser downloads JS and renders on the client: slower first paint and weaker SEO, but cheap hosting and rich interactivity. **SSR**: the server renders HTML per request: fast first paint, good SEO, then the page is **hydrated** to become interactive; costs server time. **SSG**: HTML built at build time and served from a CDN.",
    { ...P("React 37"), hint: "TTFB / FCP / SEO vs server cost. Hydration makes server HTML interactive.", trap: "SSR doesn't make a page interactive sooner: until hydration finishes, buttons don't work (the gap is TTI/INP).", fu: ["What is hydration, and what is a hydration mismatch?", "ISR / streaming SSR?", "What are Server Components?"], tags: ["ssr", "hydration"], prio: 1 }),

  q("h", "concept", "hydration-mismatch", "What is a hydration mismatch, and how do you fix it?",
    "On the client, React attaches to server-rendered HTML and expects its first render to produce **identical markup**. If it differs (`Date.now()`, `Math.random()`, `window`/`localStorage` reads, locale/timezone formatting, invalid HTML nesting), React warns and may discard and re-render the subtree. Fix: render the same thing initially, then set browser-only values in an **effect**; or use `suppressHydrationWarning` for unavoidable single text nodes.",
    { src: "research", code: `// mismatch: server and client render different text\n<p>{new Date().toLocaleTimeString()}</p>\n// fix: same first render, then update on the client\nconst [time, setTime] = useState(null);\nuseEffect(() => setTime(new Date().toLocaleTimeString()), []);\n<p>{time ?? "…"}</p>`, trap: "`typeof window !== \"undefined\"` branches in render *cause* mismatches.", tags: ["hydration", "ssr"] }),

  /* ---------------- Level 4 ---------------- */
  q("t", "concept", "component-in-component", "Why is defining a component inside another component a bug?",
    "Each render of the outer component creates a **new function**, which React sees as a **different component type**, so it unmounts the old subtree and mounts a new one every render: input focus and local state are lost, effects re-run and performance suffers. Define components at module level and pass data through props.",
    { code: `function Form() {\n  const [v, setV] = useState("");\n  function Field() {                      // new type every render\n    return <input value={v} onChange={(e) => setV(e.target.value)} />;\n  }\n  return <Field />;   // loses focus after every keystroke\n}`, hint: "Same position, but a different type each time → remount.", fu: ["How do you spot it in the Profiler or DevTools?"], tags: ["reconciliation", "bug"], prio: 1 }),

  q("t", "concept", "setstate-callback", "How do you run code after state has updated (class setState callback vs hooks)?",
    "Class: `this.setState(update, callback)` runs `callback` after the update is applied and committed. Function components: there is no callback; use `useEffect(() => {…}, [state])` to react to the new value, or compute from the new value you already have (`const next = …; setX(next); doSomething(next)`).",
    { ...P("React 7 + Scenario 28"), trap: "Reading state right after `setState` returns the **old** value (it's a snapshot), so don't write `setCount(count + 1); console.log(count)` and expect the new number.", tags: ["state", "effects"] }),

  q("m", "code", "prop-types", "How do you type-check props with the prop-types package, and is it still used?",
    "Assign a `propTypes` object to the component, using validators such as `PropTypes.string.isRequired`; a wrong prop logs a **console warning in development** only. **React 19 ignores `propTypes`**, so new code uses TypeScript.",
    { ...P("Scenario 35"), env: "browser", check: "skip", lang: "jsx", code: `import PropTypes from "prop-types";

function User({ name, age }) {
  return <p>{name} ({age})</p>;
}

// checked up to React 18; ignored by React 19
User.propTypes = {
  name: PropTypes.string.isRequired,
  age: PropTypes.number,
};`, why: "It checks values while the app runs, after the mistake is already made. A static type system reports the same mistake before the code runs.", trap: "A failed check does not throw or stop rendering; it only warns.", fu: ["How do you give a prop a default value in a function component?", "When do you still need runtime validation with TypeScript?"], ver: "Removed in React 19." }),
];
