// React lessons: component trees, hooks, rendering, routing, state.

const B = (id, at, title, note, color = "neutral", extra = {}) => ({ id, at, w: extra.w || 150, title, note, color, sub: extra.sub, state: extra.lit ? "active" : extra.ghost ? "ghost" : "", rows: extra.rows });
const R = (k, n, v, f = {}) => ({ k, n, v, ...f });
const jsx = (name, text) => ({ source: { name, lang: "js", code: text } });

/* ---------- Components & JSX ---------- */

export const reactJsx = {
  id: "react-jsx",
  tab: "Components & JSX",
  title: "Components return JSX; JSX becomes objects; objects become DOM",
  figure: "diagram",
  legend: [["stack", "Component"], ["meta", "React element"], ["heap", "DOM node"]],
  files: jsx("App.jsx", `function Greeting({ name }) {
  return <h1 className="title">Hello, {name}!</h1>;
}

export default function App() {
  return (
    <main>
      <Greeting name="Ada" />
    </main>
  );
}

// JSX compiles to:  React.createElement("h1", { className: "title" }, "Hello, ", name, "!")`),
  steps: [
    {
      short: "Component",
      lines: [1, 2, 3],
      title: "A component is a function that returns UI",
      body: "`Greeting` is a plain JavaScript function. Its name starts with a capital letter, it receives **props** (`{ name }`) and returns JSX describing what to show.",
      key: "Component = function(props) → UI description.",
      state: { grid: [3, 2], nodes: [B("app", [0, 0.5], "<App>", "component", "stack", { lit: true }), B("greet", [1, 0.5], "<Greeting>", 'props: name="Ada"', "stack", { lit: true, w: 170 })], edges: [{ from: "app", to: "greet", label: "props" }] },
    },
    {
      short: "JSX",
      lines: [2, 13],
      title: "JSX is syntax for createElement calls",
      body: "The build tool turns `<h1 className=\"title\">` into `React.createElement(\"h1\", ...)`. The result is a small **object** (a React element) like `{ type: \"h1\", props: {...} }`, not real DOM yet. Note `className`, because `class` is a JS keyword, and `{name}` to embed JavaScript.",
      key: "JSX → plain objects describing the UI.",
      state: { grid: [3, 2], nodes: [B("greet", [0, 0.5], "<Greeting>", "returns JSX", "stack", { w: 160 }), B("el", [1.1, 0.5], "React element", "plain object", "meta", { lit: true, w: 170, rows: [R("type", '"h1"'), R("props", "className"), R("children", "Hello, Ada!")] })], edges: [{ from: "greet", to: "el", label: "createElement", flow: true }] },
    },
    {
      short: "Tree",
      lines: [5, 6, 7, 8, 9, 10],
      title: "Components nest into a tree",
      body: "`App` renders `<main>` containing `<Greeting>`, which renders `<h1>`. React calls each component function, top-down, building a tree of elements.",
      key: "The UI is a tree of components.",
      state: { grid: [3, 2], nodes: [B("app", [0, 0], "<App>", "", "stack"), B("main", [1, 0], "<main>", "element", "meta"), B("greet", [1, 1], "<Greeting>", "component", "stack"), B("h1", [2, 1], "<h1>", "element", "meta", { lit: true })], edges: [{ from: "app", to: "main" }, { from: "main", to: "greet" }, { from: "greet", to: "h1" }] },
    },
    {
      short: "DOM",
      lines: [2],
      title: "React DOM turns elements into real DOM nodes",
      body: "On the first render, React DOM creates matching DOM nodes and inserts them into the page (into `<div id=\"root\">`). From then on it only updates what changes.",
      key: "You describe; React makes the DOM match.",
      output: ["<main><h1 class=\"title\">Hello, Ada!</h1></main>"],
      state: { grid: [3, 2], nodes: [B("el", [0, 0.5], "elements", "what you want", "meta", { w: 150 }), B("rd", [1, 0.5], "React DOM", "renderer", "engine", { lit: true }), B("dom", [2, 0.5], "DOM", "what the browser shows", "heap", { lit: true, rows: [R("", "<main>"), R("", "  <h1>")] })], edges: [{ from: "el", to: "rd" }, { from: "rd", to: "dom", flow: true }] },
    },
  ],
};

/* ---------- Hooks & lifecycle ---------- */

const hooks = (count, extra = {}) => B("hooks", [1.2, 0.5], "React's memory", "hooks, by call order", "meta", { lit: extra.litHooks, w: 230, rows: [R("#0 useState", "count", String(count), { hot: extra.hot }), R("#1 useEffect", "deps", "[count]", { hot: extra.effect })] });
const comp = (note, lit) => B("comp", [0, 0.5], "<Counter>", note, "stack", { lit });
const out = (text, lit, ghost) => B("dom", [2.4, 0.5], "DOM", text, "heap", { lit, ghost });

export const reactHooks = {
  id: "react-hooks",
  tab: "Hooks & lifecycle",
  title: "Hooks: state that survives between renders",
  figure: "diagram",
  legend: [["stack", "Component render"], ["meta", "React's hook storage"], ["heap", "DOM"], ["hot", "Changed"]],
  files: jsx("Counter.jsx", `function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    document.title = \`Clicked \${count} times\`;
    return () => console.log("cleanup");      // runs before next effect / on unmount
  }, [count]);

  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}`),
  steps: [
    {
      short: "Mount",
      lines: [1, 2, 9],
      title: "First render: useState creates a slot",
      body: "A function's local variables vanish when it returns, so React stores state **outside** the component, in slots matched by call order. On the first render `useState(0)` creates slot #0 with 0.",
      key: "Hooks are matched by order: never call them inside if/loops.",
      state: { grid: [3, 1], nodes: [comp("render #1", true), hooks(0, { litHooks: true, hot: true }), out("<button>0</button>", true)], edges: [{ from: "comp", to: "hooks", flow: true }, { from: "comp", to: "dom" }] },
    },
    {
      short: "Effect",
      lines: [4, 5, 7],
      title: "useEffect runs after the DOM is updated",
      body: "Effects are for **side effects**: syncing with things outside React (document title, timers, fetching). React runs them after painting, and again whenever a value in the dependency array changes.",
      key: "Render must be pure; side effects go in useEffect.",
      state: { grid: [3, 1], nodes: [comp("render #1"), hooks(0, { effect: true, litHooks: true }), out("<button>0</button>")], edges: [{ from: "hooks", to: "dom", label: "effect", flow: true }] },
    },
    {
      short: "setState",
      lines: [9, 2],
      title: "setCount stores a new value and re-renders",
      body: "Clicking calls `setCount(1)`. React saves 1 in slot #0 and **calls Counter again**. This time `useState` ignores its `0` argument and returns the stored 1.",
      key: "Setting state = schedule a re-render with the new value.",
      state: { grid: [3, 1], nodes: [comp("render #2", true), hooks(1, { litHooks: true, hot: true }), out("<button>1</button>", true)], edges: [{ from: "hooks", to: "comp", flow: true }, { from: "comp", to: "dom", flow: true }] },
    },
    {
      short: "Cleanup",
      lines: [6],
      title: "Cleanup runs before the next effect and on unmount",
      body: "Because `count` changed, React first runs the previous effect's **cleanup**, then the new effect. When the component is removed (unmounted), the last cleanup runs: the place to clear timers and unsubscribe.",
      key: "Mount → update (cleanup + effect) → unmount (cleanup).",
      output: ["cleanup"],
      state: { grid: [3, 1], nodes: [comp("unmounted", false), hooks(1, { effect: true }), out("removed", false, true)], edges: [{ from: "hooks", to: "comp", label: "cleanup" }] },
    },
  ],
};

/* ---------- Props, rendering & the virtual DOM ---------- */

const vcol = (prefix) => (prefix === "new" ? 1 : 0);
const vtree = (prefix, at, total, changed, ghost) => [
  { ...B(`${prefix}-app`, [at, 0], "<App>", `total=${total}`, "stack", { ghost, w: 120 }), pat: [vcol(prefix), 0] },
  { ...B(`${prefix}-cart`, [at - 0.28, 1], "<Cart>", `total=${total}`, "stack", { lit: changed, ghost, w: 110 }), pat: [vcol(prefix), 1] },
  { ...B(`${prefix}-nav`, [at + 0.28, 1], "<Nav>", "no change", "stack", { ghost, w: 110 }), pat: [vcol(prefix), 2] },
];

export const reactVdom = {
  id: "react-vdom",
  tab: "Props, rendering & the virtual DOM",
  title: "Re-render, compare, patch only what changed",
  figure: "diagram",
  legend: [["stack", "Virtual DOM node"], ["heap", "Real DOM"], ["engine", "Diff"]],
  files: jsx("App.jsx", `function App() {
  const [total, setTotal] = useState(3);
  return (
    <>
      <Nav />
      <Cart total={total} />             {/* props flow down */}
      {total > 5 && <Banner />}           {/* conditional rendering */}
    </>
  );
}
const Reports = React.lazy(() => import("./Reports"));   // loaded on demand`),
  steps: [
    {
      short: "Props",
      lines: [5, 6],
      title: "Props flow down from parent to child",
      body: "`App` owns the state and passes `total` to `Cart` as a **prop**. Children can read props but never change them: data flows one way, down the tree.",
      key: "State lives in one place; props carry it down.",
      state: { grid: [3, 2], pgrid: [2, 3], pch: 110, nodes: vtree("old", 1, 3), edges: [{ from: "old-app", to: "old-cart", label: "total" }, { from: "old-app", to: "old-nav" }] },
    },
    {
      short: "Re-render",
      lines: [2],
      title: "A state change re-renders the component and its children",
      body: "`setTotal(4)` makes React call `App` again, producing a **new virtual tree** of elements. That is cheap: these are plain objects, not DOM nodes.",
      key: "Rendering = calling components to get a new tree.",
      state: { grid: [3, 2], pgrid: [2, 3], pch: 110, nodes: [...vtree("old", 0.3, 3, false, true), ...vtree("new", 1.9, 4, true)], edges: [{ from: "new-app", to: "new-cart", label: "total=4" }, { from: "new-app", to: "new-nav" }] },
    },
    {
      short: "Diff",
      lines: [6],
      title: "React diffs old and new trees",
      body: "React compares the trees node by node (reconciliation). Only `Cart`'s text changed, so only that one **DOM** node is touched. `Nav` is identical and its DOM is left alone. Keys on list items help React match them up.",
      key: "Virtual DOM = compute the minimum real DOM changes.",
      state: { grid: [3, 2], nodes: [B("diff", [1, 0], "diff", "Cart: 3 → 4", "engine", { lit: true }), B("dom-cart", [1, 1], "DOM: cart text", "updated", "heap", { lit: true, w: 160 }), B("dom-nav", [2.2, 1], "DOM: nav", "untouched", "heap", { w: 140 })], edges: [{ from: "diff", to: "dom-cart", flow: true }] },
    },
    {
      short: "Conditional",
      lines: [7, 11],
      title: "Conditional rendering and lazy loading",
      body: "`{total > 5 && <Banner />}` renders the banner only when the condition is true. `React.lazy` + `<Suspense>` downloads a component's code only when it first renders, keeping the initial bundle small. Passing props through many layers that don't use them is **prop drilling**; the next lesson fixes that.",
      key: "Render conditionally; load heavy parts lazily.",
      state: { grid: [3, 2], nodes: [B("app", [1, 0], "<App>", "total=6", "stack"), B("cart", [0.3, 1], "<Cart>", "", "stack", { w: 120 }), B("banner", [1.3, 1], "<Banner>", "appears: total > 5", "stack", { lit: true, w: 170 }), B("lazy", [2.4, 1], "<Reports>", "lazy: not loaded", "muted", { ghost: true, w: 150 })], edges: [{ from: "app", to: "cart" }, { from: "app", to: "banner", flow: true }] },
    },
  ],
};

/* ---------- Context API ---------- */

const ctxTree = (mode) => {
  const drill = mode === "drill";
  return [
    { ...B("app", [1, 0], "<App>", mode === "ctx" ? "ThemeContext.Provider" : "theme = dark", "stack", { lit: true, w: 200 }), pat: [0, 0] },
    { ...B("layout", [1, 1], "<Layout>", drill ? "passes theme (unused)" : "doesn't know", drill ? "dead" : "stack", { w: 200 }), pat: [0, 1] },
    { ...B("side", [1, 2], "<Sidebar>", drill ? "passes theme (unused)" : "doesn't know", drill ? "dead" : "stack", { w: 200 }), pat: [0, 2] },
    { ...B("avatar", [2.4, 2], "<Avatar>", mode === "ctx" ? "useContext → dark" : "uses theme", "heap", { lit: true, w: 200 }), pat: [0, 3] },
  ];
};

export const reactContext = {
  id: "react-context",
  tab: "Context API",
  title: "Context: share data without passing it through every layer",
  figure: "diagram",
  legend: [["stack", "Component"], ["dead", "Drilling through"], ["heap", "Consumer"]],
  files: jsx("Theme.jsx", `const ThemeContext = createContext("light");

function App() {
  return (
    <ThemeContext.Provider value="dark">
      <Layout />
    </ThemeContext.Provider>
  );
}

function Avatar() {
  const theme = useContext(ThemeContext);   // "dark"
  return <img className={theme} />;
}`),
  steps: [
    {
      short: "Drilling",
      lines: [3],
      title: "Prop drilling: passing data through layers that don't care",
      body: "`Avatar` needs the theme, so `App` passes it to `Layout`, which passes it to `Sidebar`, which passes it to `Avatar`. The middle components only forward it, and every one of them must change if the prop changes.",
      key: "Drilling couples unrelated components.",
      state: { grid: [3, 3], pgrid: [1, 4], pch: 104, nodes: ctxTree("drill"), edges: [{ from: "app", to: "layout", label: "theme" }, { from: "layout", to: "side", label: "theme" }, { from: "side", to: "avatar", label: "theme" }] },
    },
    {
      short: "Provider",
      lines: [1, 5, 6, 7],
      title: "A Provider makes a value available to the whole subtree",
      body: "`createContext` creates a context; `<ThemeContext.Provider value=\"dark\">` puts the value at the top of a subtree. The components in between no longer mention it.",
      key: "Provide once, high in the tree.",
      state: { grid: [3, 3], pgrid: [1, 4], pch: 104, nodes: ctxTree("ctx"), edges: [{ from: "app", to: "layout" }, { from: "layout", to: "side" }, { from: "side", to: "avatar" }] },
    },
    {
      short: "useContext",
      lines: [11, 12],
      title: "useContext reads it directly",
      body: "`Avatar` calls `useContext(ThemeContext)` and gets \"dark\" straight from the nearest Provider above it. When the Provider's value changes, every consumer re-renders.",
      key: "Consumers read from the nearest Provider.",
      state: { grid: [3, 3], pgrid: [1, 4], pch: 104, nodes: ctxTree("ctx"), edges: [{ from: "app", to: "avatar", label: "context", flow: true }, { from: "app", to: "layout" }, { from: "layout", to: "side" }, { from: "side", to: "avatar" }] },
    },
    {
      short: "When",
      lines: [1],
      title: "Use context for app-wide values",
      body: "Context suits values many components need: theme, signed-in user, language. For data that changes very often or complex update logic, a state library such as Redux scales better.",
      key: "Context = dependency injection for components.",
      state: { grid: [3, 3], pgrid: [1, 4], pch: 104, nodes: ctxTree("ctx"), edges: [{ from: "app", to: "avatar", label: "context" }] },
    },
  ],
};

/* ---------- React Router ---------- */

const router = (url, match, extra = {}) => [
  B("url", [0, 0.5], "Address bar", url, "src", { lit: extra.litUrl, w: 160 }),
  B("routes", [1.2, 0.5], "<Routes>", "matches the path", "meta", { w: 170, rows: [R("/", "<Home>", undefined, { hot: match === "home" }), R("/users/:id", "<User>", undefined, { hot: match === "user" }), R("*", "<NotFound>", undefined, { hot: match === "nf" })] }),
  B("page", [2.4, 0.5], { home: "<Home>", user: "<User>", nf: "<NotFound>" }[match], extra.note || "rendered", "heap", { lit: true, w: 150 }),
];

export const reactRouter = {
  id: "react-router",
  tab: "React Router",
  title: "React Router: the URL picks the component",
  figure: "diagram",
  legend: [["src", "URL"], ["meta", "Router"], ["heap", "Rendered page"]],
  files: jsx("main.jsx", `<BrowserRouter>
  <nav><Link to="/users/7">Ada</Link></nav>
  <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/users/:id" element={<User />} />
    <Route path="*" element={<NotFound />} />
  </Routes>
</BrowserRouter>

function User() {
  const { id } = useParams();     // "7"
}`),
  steps: [
    {
      short: "Match",
      lines: [1, 3, 4],
      title: "Routes compare the URL with each path",
      body: "At `/`, `<Routes>` finds the matching `<Route>` and renders its element, `<Home>`. Only one page component is shown at a time.",
      key: "URL → matching route → component.",
      state: { grid: [3, 1], nodes: router("/", "home"), edges: [{ from: "url", to: "routes" }, { from: "routes", to: "page", flow: true }] },
    },
    {
      short: "Link",
      lines: [2],
      title: "<Link> changes the URL without reloading",
      body: "Clicking a `<Link>` updates the address bar through the History API and React swaps the component. No request for a new HTML page, so the app keeps its state and feels instant.",
      key: "Client-side routing: no full page reload.",
      state: { grid: [3, 1], nodes: router("/users/7", "user", { litUrl: true }), edges: [{ from: "url", to: "routes", flow: true }, { from: "routes", to: "page", flow: true }] },
    },
    {
      short: "Params",
      lines: [5, 10, 11],
      title: "useParams reads the dynamic part",
      body: "`/users/:id` matches `/users/7`, and inside `<User>` the hook `useParams()` returns `{ id: \"7\" }`, which you can use to fetch that user's data.",
      key: ":name in a path becomes a parameter.",
      state: { grid: [3, 1], nodes: router("/users/7", "user", { note: "useParams → id 7" }), edges: [{ from: "url", to: "routes" }, { from: "routes", to: "page", flow: true }] },
    },
    {
      short: "Fallback",
      lines: [6],
      title: "A * route catches everything else",
      body: "Any URL that matches nothing, like `/oops`, falls through to `path=\"*\"` and shows `<NotFound>`. Order your routes from specific to general.",
      key: "Always provide a catch-all route.",
      state: { grid: [3, 1], nodes: router("/oops", "nf", { litUrl: true }), edges: [{ from: "url", to: "routes", flow: true }, { from: "routes", to: "page", flow: true }] },
    },
  ],
};

/* ---------- Redux ---------- */

const store = (count, hot) => ({ ...B("store", [1, 0], "Store", "single state tree", "meta", { lit: true, w: 170, rows: [R("state", "count", String(count), { hot })] }), pat: [0.5, 0] });
const view = (count, lit) => ({ ...B("view", [0, 1], "<Counter>", `shows ${count}`, "stack", { lit }), pat: [0, 1] });
const action = (lit) => ({ ...B("action", [1, 2], "action", '{ type: "increment" }', "src", { lit, w: 180 }), pat: [0.5, 2] });
const reducer = (lit) => ({ ...B("reducer", [2, 1], "reducer", "(state, action) → new state", "engine", { lit, w: 190 }), pat: [1, 1] });

export const reactRedux = {
  id: "react-redux",
  tab: "Redux",
  title: "Redux: one store, changed only by actions",
  figure: "diagram",
  legend: [["meta", "Store"], ["src", "Action"], ["engine", "Reducer"], ["stack", "Component"]],
  files: jsx("counterSlice.js", `const counterSlice = createSlice({
  name: "counter",
  initialState: { count: 0 },
  reducers: {
    increment: (state) => { state.count += 1; },   // Immer makes this immutable
  },
});
const store = configureStore({ reducer: { counter: counterSlice.reducer } });

function Counter() {
  const count = useSelector((s) => s.counter.count);
  const dispatch = useDispatch();
  return <button onClick={() => dispatch(increment())}>{count}</button>;
}`),
  steps: [
    {
      short: "Store",
      lines: [8, 11],
      title: "All shared state lives in one store",
      body: "The **store** holds the app's state as one object. Components read the parts they need with `useSelector`. No component owns this state, so any component can use it.",
      key: "Single source of truth.",
      state: { grid: [3, 3], pgrid: [2, 3], pch: 150, nodes: [store(0), view(0, true), action(false), reducer(false)], edges: [{ from: "store", to: "view", label: "useSelector" }] },
    },
    {
      short: "Dispatch",
      lines: [13],
      title: "Components dispatch actions, never edit state",
      body: "A click calls `dispatch(increment())`, sending an **action**: a plain object describing what happened. The component doesn't change the state itself.",
      key: "Actions describe events, not changes.",
      state: { grid: [3, 3], pgrid: [2, 3], pch: 150, nodes: [store(0), view(0), action(true), reducer(false)], edges: [{ from: "view", to: "action", label: "dispatch", flow: true }, { from: "action", to: "store" }] },
    },
    {
      short: "Reducer",
      lines: [4, 5],
      title: "The reducer computes the next state",
      body: "The store passes the current state and the action to the **reducer**, a pure function that returns the new state: count 0 → 1. Same input, same output, no side effects, which makes every change predictable and replayable.",
      key: "Reducers are pure: (state, action) → newState.",
      state: { grid: [3, 3], pgrid: [2, 3], pch: 150, nodes: [store(1, true), view(0), action(false), reducer(true)], edges: [{ from: "store", to: "reducer", flow: true }, { from: "reducer", to: "store", label: "new state", flow: true }] },
    },
    {
      short: "Re-render",
      lines: [11],
      title: "Subscribed components re-render",
      body: "`useSelector` notices `count` changed and re-renders `Counter`, which now shows 1. The loop is always the same: view → action → reducer → store → view. Redux Toolkit (`createSlice`) removes most of the boilerplate.",
      key: "One-way data flow, every time.",
      state: { grid: [3, 3], pgrid: [2, 3], pch: 150, nodes: [store(1), view(1, true), action(false), reducer(false)], edges: [{ from: "store", to: "view", label: "useSelector", flow: true }] },
    },
  ],
};

/* ---------- MUI components ---------- */

const theme = (primary, lit) => B("theme", [0, 0.5], "Theme", "createTheme()", "meta", { lit, w: 160, rows: [R("primary", primary), R("spacing", "8px"), R("radius", "8px")] });

export const reactMui = {
  id: "react-mui",
  tab: "MUI components",
  title: "MUI: ready-made components driven by a theme",
  figure: "diagram",
  legend: [["meta", "Theme"], ["heap", "MUI component"], ["stack", "Your component"]],
  files: jsx("App.jsx", `const theme = createTheme({ palette: { primary: { main: "#1976d2" } } });

<ThemeProvider theme={theme}>
  <Card sx={{ p: 2, maxWidth: 360 }}>
    <TextField label="Email" fullWidth />
    <Button variant="contained" sx={{ mt: 2 }}>Sign up</Button>
  </Card>
</ThemeProvider>`),
  steps: [
    {
      short: "Components",
      lines: [4, 5, 6],
      title: "MUI ships accessible, styled components",
      body: "`<Button>`, `<TextField>`, `<Card>`, `<Dialog>`, `<Grid>`… come with keyboard support, focus states and ARIA already done. You compose them like any React component.",
      key: "Don't rebuild the basics; compose them.",
      state: { grid: [3, 2], nodes: [B("card", [1.5, 0], "<Card>", "container", "heap", { lit: true }), B("field", [1, 1], "<TextField>", "label + input", "heap", { lit: true }), B("btn", [2, 1], "<Button>", "contained", "heap", { lit: true })], edges: [{ from: "card", to: "field" }, { from: "card", to: "btn" }] },
    },
    {
      short: "Theme",
      lines: [1, 3],
      title: "A theme sets colours, spacing and shapes once",
      body: "`createTheme` defines the palette, typography, spacing unit and corner radius. `<ThemeProvider>` hands it down through React context, so every MUI component reads the same design decisions.",
      key: "Change the theme, change the whole app.",
      state: { grid: [3, 2], nodes: [theme("#1976d2", true), B("card", [1.5, 0], "<Card>", "", "heap"), B("field", [1, 1], "<TextField>", "", "heap"), B("btn", [2, 1], "<Button>", "uses primary", "heap", { lit: true })], edges: [{ from: "theme", to: "card", label: "context" }, { from: "theme", to: "btn", flow: true }] },
    },
    {
      short: "sx",
      lines: [4, 6],
      title: "The sx prop for one-off styles",
      body: "`sx={{ p: 2, mt: 2 }}` adds padding and margin using **theme units** (2 × 8px = 16px), so spacing stays consistent. It accepts any CSS plus theme shortcuts and breakpoints.",
      key: "sx = CSS that knows your theme.",
      state: { grid: [3, 2], nodes: [theme("#1976d2"), B("card", [1.5, 0], "<Card>", "sx p: 2 → 16px", "heap", { lit: true, w: 170 }), B("field", [1, 1], "<TextField>", "", "heap"), B("btn", [2, 1], "<Button>", "sx mt: 2 → 16px", "heap", { lit: true, w: 170 })], edges: [{ from: "theme", to: "card" }, { from: "theme", to: "btn" }] },
    },
    {
      short: "Rebrand",
      lines: [1],
      title: "One theme change restyles everything",
      body: "Change `primary.main` to purple and every button, link and focus ring that uses the primary colour updates. Wrap MUI pieces in your own components (a `SignupForm`) to keep app code clean.",
      key: "Theme first, overrides rarely.",
      state: { grid: [3, 2], nodes: [theme("#7b1fa2", true), B("card", [1.5, 0], "<SignupForm>", "your component", "stack", { w: 170 }), B("field", [1, 1], "<TextField>", "purple focus", "heap", { lit: true }), B("btn", [2, 1], "<Button>", "purple", "heap", { lit: true })], edges: [{ from: "theme", to: "field", flow: true }, { from: "theme", to: "btn", flow: true }, { from: "card", to: "field" }, { from: "card", to: "btn" }] },
    },
  ],
};

/* ---------- Fetching from an API ---------- */

const api = (view, note, extra = {}) => ({ grid: [3, 1.5], nodes: [
  B("comp", [0, 0.25], "<User>", `id = ${extra.id || 1}`, "stack", { lit: extra.lit === "comp" }),
  B("ui", [1.1, 0.25], "Screen", view, extra.bad ? "engine" : "heap", { lit: extra.lit === "ui", w: 180, rows: [R("loading", String(extra.loading ?? false)), R("error", extra.error || "null"), R("user", note)] }),
  B("server", [2.3, 0.25], "API", extra.server || "/users/:id", "meta", { lit: extra.lit === "server", w: 170 }),
], edges: extra.edges || [] });

export const reactFetch = {
  id: "react-fetch",
  tab: "Fetching from an API",
  title: "Loading, error, data and cancelling",
  figure: "diagram",
  legend: [["stack", "Component"], ["heap", "What the user sees"], ["meta", "Server"], ["engine", "Error"]],
  files: jsx("User.jsx", `function User({ id }) {
  const [state, setState] = useState({ loading: true });

  useEffect(() => {
    const ctrl = new AbortController();
    setState({ loading: true });
    fetch(\`/users/\${id}\`, { signal: ctrl.signal })
      .then((res) => { if (!res.ok) throw new Error(res.status); return res.json(); })
      .then((user) => setState({ user }))
      .catch((error) => { if (error.name !== "AbortError") setState({ error }); });
    return () => ctrl.abort();
  }, [id]);

  if (state.loading) return <p>Loading…</p>;
  if (state.error) return <p>Could not load the user.</p>;
  return <h1>{state.user.name}</h1>;
}`),
  steps: [
    { short: "Loading", lines: [2, 14], title: "First render shows loading", body: "There is no data yet, so the component says so. The effect runs **after** this render.", key: "Render first, fetch after.", state: api("Loading…", "–", { loading: true, lit: "ui" }) },
    { short: "Request", lines: [4, 5, 7], title: "The effect starts the request", body: "It runs on mount and whenever `id` changes. The `AbortController` is kept so this exact request can be cancelled.", key: "[id] = refetch when id changes.", state: api("Loading…", "–", { loading: true, lit: "server", edges: [{ from: "comp", to: "ui" }, { from: "ui", to: "server", flow: true, label: "GET" }] }) },
    { short: "Data", lines: [8, 9, 16], title: "The answer arrives", body: "Setting state re-renders with the name. Check `res.ok`: `fetch` only rejects on network failure, not on `404` or `500`.", key: "A 404 is not a rejected promise.", state: api("Ada", "Ada", { lit: "ui", server: "200 OK", edges: [{ from: "server", to: "ui", flow: true }] }) },
    { short: "Error", lines: [10, 15], title: "Failures have their own screen", body: "A bad status or a network problem ends in the error branch, not a spinner that never stops.", key: "Always handle loading, error and data.", state: api("Could not load", "–", { lit: "ui", bad: true, error: "500", server: "500", edges: [{ from: "server", to: "ui", flow: true, color: "dead" }] }) },
    { short: "Abort", lines: [11, 12], title: "A new id cancels the old request", body: "Before the effect runs again, React calls the cleanup. Without it, a slow answer for user 1 could overwrite user 2.", key: "Clean up to avoid race conditions.", state: api("Loading…", "–", { id: 2, loading: true, lit: "comp", server: "request 1 aborted", edges: [{ from: "comp", to: "ui" }, { from: "ui", to: "server", flow: true, label: "GET 2" }] }) },
  ],
};
