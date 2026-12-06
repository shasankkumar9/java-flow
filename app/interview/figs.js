// Hand-built walkthroughs for the questions where a picture really helps. Everything else gets the generic
// "answer path" diagram from build.js. FIGS[id] = { legend, steps }; the steps go between Answer and Trap.
// Scenes use the same diagram schema as the Java course (see figures.js): nodes on a grid, edges between them.

const B = (id, at, title, note, color = "neutral", x = {}) => ({ id, at, w: x.w || 150, title, note, color, state: x.lit ? "active" : x.ghost ? "ghost" : x.dim ? "dim" : "", rows: x.rows });
const R = (k, n, v, f = {}) => ({ k, n, v, ...f });
const S = (short, title, body, state, extra = {}) => ({ short, title, body, state, ...extra });

/* ---------- closures ---------- */
const closure = (() => {
  const var1 = (n, lit) => B("c", [0, 0], "c", "variable", "stack", { lit, w: 110 });
  const fn1 = (lit) => B("f1", [1, 0], "() => ++n", "inner function", "meta", { lit, w: 150 });
  const sc1 = (n, hot, lit) => B("s1", [2, 0], "Scope #1", "kept alive on the heap", "heap", { lit, w: 150, rows: [R("let", "n", String(n), { hot })] });
  const d = B("d", [0, 1], "d", "variable", "stack", { lit: true, w: 110 });
  const fn2 = B("f2", [1, 1], "() => ++n", "inner function", "meta", { lit: true, w: 150 });
  const sc2 = B("s2", [2, 1], "Scope #2", "separate copy", "heap", { lit: true, w: 150, rows: [R("let", "n", "0")] });
  return {
    legend: [["stack", "Variable / call"], ["meta", "Function"], ["heap", "Scope (heap)"]],
    steps: [
      S("Call", "counter() creates a scope holding n", "Calling `counter()` creates a fresh scope with `n = 0` and defines the inner arrow function inside it.",
        { grid: [3, 2], nodes: [B("call", [0, 0], "counter()", "running", "stack", { lit: true, w: 130 }), sc1(0, true, true)], edges: [{ from: "call", to: "s1", label: "creates", flow: true }] }),
      S("Return", "The returned function keeps its scope", "`counter()` returns the inner function and its frame is popped. But the function still **references** Scope #1, so the garbage collector can't free it. That reference is the closure.",
        { grid: [3, 2], nodes: [var1(), fn1(true), sc1(0, false, true)], edges: [{ from: "c", to: "f1", label: "holds" }, { from: "f1", to: "s1", label: "remembers", flow: true }] },
        { key: "Closure = function + the scope it was created in." }),
      S("Call c()", "Each call updates the same n", "`c()` three times increments the **same** `n` in Scope #1, so you see `1 2 3`.",
        { grid: [3, 2], nodes: [var1(), fn1(true), sc1(3, true, true)], edges: [{ from: "c", to: "f1" }, { from: "f1", to: "s1", flow: true }] }, { output: ["1 2 3"] }),
      S("Second counter", "A new call makes an independent scope", "`d = counter()` runs the outer function again, creating Scope #2 with its own `n = 0`. `d()` prints `1`, not `4`.",
        { grid: [3, 2], nodes: [var1(), fn1(), sc1(3), d, fn2, sc2], edges: [{ from: "c", to: "f1" }, { from: "f1", to: "s1" }, { from: "d", to: "f2" }, { from: "f2", to: "s2", flow: true }] }, { output: ["1 2 3", "1"] }),
    ],
  };
})();

/* ---------- var in a loop with setTimeout ---------- */
const varLoop = (() => {
  const cbs = (target, lit, notes) => B("cbs", [1.3, 0.5], "3 timer callbacks", "scheduled by the loop", "meta", { lit, w: 190, rows: [0, 1, 2].map((n) => R("", `callback ${n}`, notes?.[n] ?? `→ ${target}`)) });
  return {
    legend: [["stack", "var binding"], ["meta", "Callbacks"], ["heap", "let bindings"]],
    steps: [
      S("var", "var gives one shared i", "`var i` lives in the surrounding function/global scope: there is **one** `i` for the whole loop, and each iteration just changes it.",
        { grid: [2, 1], nodes: [B("i", [0, 0.5], "i (var)", "one shared binding", "stack", { lit: true, w: 170, rows: [R("var", "i", "0", { hot: true })] })], edges: [] }),
      S("Queue", "Each timer callback captures the same i", "Every iteration schedules a callback. They all close over the **same** `i`, not a copy of its value.",
        { grid: [2, 1], nodes: [B("i", [0, 0.5], "i (var)", "shared", "stack", { w: 150, rows: [R("var", "i", "0→3")] }), cbs("i", true)], edges: [{ from: "cbs", to: "i", label: "all read", flow: true }] }),
      S("Fire", "The loop ends first, then timers run", "By the time any callback runs, the loop has finished and `i` is `3`. Every callback reads `3`.",
        { grid: [2, 1], nodes: [B("i", [0, 0.5], "i (var)", "loop finished", "stack", { lit: true, w: 150, rows: [R("var", "i", "3", { hot: true })] }), cbs("i", true, ["prints 3", "prints 3", "prints 3"])], edges: [{ from: "cbs", to: "i", flow: true }] }, { key: "var is function-scoped, so all callbacks share one i." }),
      S("let", "let creates a new binding per iteration", "With `let j`, each loop iteration gets its **own** `j` (0, 1, 2), and each callback closes over its own binding, so you see `0 1 2`.",
        { grid: [2, 1], nodes: [B("js", [0, 0.5], "j (let)", "one per iteration", "heap", { lit: true, w: 170, rows: [R("iter 0", "j", "0"), R("iter 1", "j", "1"), R("iter 2", "j", "2")] }), cbs("j", true, ["prints 0", "prints 1", "prints 2"])], edges: [{ from: "cbs", to: "js", label: "own j each", flow: true }] }),
    ],
  };
})();

/* ---------- prototype chain ---------- */
const proto = (() => {
  const chain = (hit, miss) => ({
    grid: [4, 2],
    nodes: [
      B("dog", [0, 0.5], "dog", "instance", "heap", { lit: hit === "dog", w: 150, rows: [R("own", "name", '"Rex"')] }),
      B("ap", [1.4, 0.5], "Animal.prototype", "shared methods", "meta", { lit: hit === "ap", w: 170, rows: [R("fn", "speak", "()")] }),
      B("op", [2.8, 0.5], "Object.prototype", "end of the chain", "engine", { lit: hit === "op", w: 170, rows: [R("fn", "toString", "()")] }),
      B("nul", [3.7, 0.5], "null", "", "dead", { lit: miss, w: 80 }),
    ],
    edges: [{ from: "dog", to: "ap", label: "[[Prototype]]", flow: hit === "ap" || hit === "op" || miss }, { from: "ap", to: "op", flow: hit === "op" || miss }, { from: "op", to: "nul", flow: miss }],
  });
  return {
    legend: [["heap", "Object"], ["meta", "Prototype"], ["engine", "Object.prototype"]],
    steps: [
      S("Own", "dog.name: found on the object itself", "Property lookup starts on the object. `name` is an **own** property, so the search stops there.", chain("dog")),
      S("Up one", "dog.speak(): found on the prototype", "`speak` isn't on `dog`, so JavaScript follows the hidden `[[Prototype]]` link to `Animal.prototype` and finds it. All animals share that one function.", chain("ap"), { key: "Lookup walks the chain until it finds the key." }),
      S("Up again", "dog.toString(): found on Object.prototype", "Not on `dog`, not on `Animal.prototype`, so the search continues to `Object.prototype`, where every object's basic methods live.", chain("op")),
      S("End", "dog.fly: reaches null, so undefined", "Nothing has `fly`; the chain ends at `null`, and the result is `undefined` (no error until you *call* it).", chain(null, true), { key: "Missing property → undefined; calling it → TypeError." }),
    ],
  };
})();

/* ---------- event loop: queues ---------- */
const loop = (stack, micro, macro, log, hl = {}) => ({
  grid: [4, 1],
  nodes: [
    B("macro", [0, 0], "Macrotasks", "timers", "engine", { lit: hl.macro, w: 150, rows: macro.map((t) => R("", t)) }),
    B("micro", [1, 0], "Microtasks", "promises", "meta", { lit: hl.micro, w: 150, rows: micro.map((t) => R("", t)) }),
    B("stack", [2, 0], "Call stack", "runs now", "stack", { lit: hl.stack, w: 150, rows: stack.map((t) => R("", t)) }),
    B("log", [3, 0], "Console", "output so far", "heap", { lit: hl.log, w: 150, rows: [R("", log.join(" ") || "…", undefined, { hot: hl.log })] }),
  ],
  edges: [{ from: "micro", to: "stack", flow: !!hl.micro }, { from: "stack", to: "log", flow: !!hl.log }],
});
const loopLegend = [["stack", "Call stack"], ["meta", "Microtasks"], ["engine", "Timers (macrotasks)"], ["heap", "Console"]];

const abcd = {
  legend: loopLegend,
  steps: [
    S("A", "Sync code runs first: A", "`console.log(\"A\")` runs straight away on the call stack.", loop(['log("A")'], [], [], ["A"], { stack: true, log: true })),
    S("Timer", "setTimeout hands B to the timer queue", "`setTimeout(..., 0)` doesn't run B now. The callback goes to the **macrotask** queue and waits its turn, even with 0 ms.", loop(["setTimeout(B)"], [], ["log B"], ["A"], { stack: true, macro: true })),
    S("Promise", "The promise callback joins the microtask queue", "`Promise.resolve().then(C)` queues C as a **microtask**.", loop(["then(C)"], ["log C"], ["log B"], ["A"], { stack: true, micro: true })),
    S("D", "More sync code: D", "`console.log(\"D\")` still runs on the stack; nothing queued can interrupt it.", loop(['log("D")'], ["log C"], ["log B"], ["A", "D"], { stack: true, log: true })),
    S("Microtasks", "Stack empty: microtasks drain first", "Once the stack is empty, the event loop runs **every** microtask before it picks the next macrotask. C prints.", loop(["log C"], [], ["log B"], ["A", "D", "C"], { micro: true, log: true }), { key: "Order: sync → all microtasks → one macrotask → microtasks again…" }),
    S("Timer fires", "Then the timer callback: B", "Finally the loop takes the macrotask and B prints. Result: `A D C B`.", loop(["log B"], [], [], ["A", "D", "C", "B"], { macro: true, log: true }), { output: ["A", "D", "C", "B"] }),
  ],
};

const order23541 = {
  legend: loopLegend,
  steps: [
    S("Timer", "setTimeout(1) is queued, not run", "The timer callback goes to the macrotask queue.", loop(["setTimeout(1)"], [], ["log 1"], [], { stack: true, macro: true })),
    S("2", "Sync: 2", "`console.log(2)` runs immediately.", loop(["log(2)"], [], ["log 1"], ["2"], { stack: true, log: true })),
    S("Executor", "The Promise executor is synchronous: 3", "`new Promise(executor)` runs the executor **immediately**, so `3` prints now. `.then(4)` only schedules a microtask.", loop(["executor: log(3)"], ["log 4"], ["log 1"], ["2", "3"], { stack: true, micro: true }), { key: "The executor is sync; only .then callbacks are async." }),
    S("5", "Sync: 5", "Still on the main script: `console.log(5)`.", loop(["log(5)"], ["log 4"], ["log 1"], ["2", "3", "5"], { stack: true, log: true })),
    S("Microtask", "Stack empty: microtask 4", "The microtask queue drains before any timer: 4 prints.", loop(["log(4)"], [], ["log 1"], ["2", "3", "5", "4"], { micro: true, log: true })),
    S("Timer fires", "Last: the timer, 1", "The macrotask finally runs: `2 3 5 4 1`.", loop(["log(1)"], [], [], ["2", "3", "5", "4", "1"], { macro: true, log: true }), { output: ["2", "3", "5", "4", "1"] }),
  ],
};

/* ---------- React state snapshots ---------- */
const snapshot = (() => {
  const r = (id, at, n, lit) => B(id, at, `Render #${id === "r1" ? 1 : 2}`, "a fresh function call", "stack", { lit, w: 160, rows: [R("const", "n", String(n), { hot: lit })] });
  const h = (id, at, n, lit) => B(id, at, id === "h1" ? "handler (render 1)" : "handler (render 2)", "closes over its own n", "meta", { lit, w: 170, rows: [R("sees", "n", String(n))] });
  return {
    legend: [["stack", "Render"], ["meta", "Handler"], ["heap", "State store"]],
    steps: [
      S("Render 1", "Render 1 gets n = 0 and creates a handler", "Every render is a function call with its **own** `n`. The handler created in it can only see that render's value.",
        { grid: [3, 2], nodes: [r("r1", [0, 0.5], 0, true), h("h1", [1.3, 0.5], 0, true)], edges: [{ from: "r1", to: "h1", flow: true }] }),
      S("Click", "setN(n + 1) schedules a new render", "The setter doesn't change the `n` variable. It stores `1` in React and asks for another render. `console.log(n)` right after still prints `0`.",
        { grid: [3, 2], nodes: [r("r1", [0, 0.5], 0), h("h1", [1.3, 0.5], 0, true), B("store", [2.4, 0.5], "React state", "next value", "heap", { lit: true, w: 140, rows: [R("", "n", "1", { hot: true })] })], edges: [{ from: "h1", to: "store", label: "setN(1)", flow: true }] }, { output: ["0"] }),
      S("Render 2", "Render 2 sees n = 1, but the old handler doesn't", "React calls the component again: a new `n = 1` and a **new** handler. A timer created in render 1 still holds the old handler, so it alerts `0`.",
        { grid: [3, 2], nodes: [r("r1", [0, 0], 0), h("h1", [1.3, 0], 0), r("r2", [0, 1], 1, true), h("h2", [1.3, 1], 1, true)], edges: [{ from: "r1", to: "h1" }, { from: "r2", to: "h2", flow: true }] }, { key: "State is a snapshot per render, not a live variable." }),
    ],
  };
})();

const functional = (() => {
  const handler = (note) => B("h", [0, 0.5], "handler", note, "stack", { lit: true, w: 150, rows: [R("snapshot", "count", "0")] });
  return {
    legend: [["stack", "Handler"], ["meta", "Update queue"], ["heap", "Next state"]],
    steps: [
      S("Three calls", "setCount(count + 1) three times", "All three calls read the **same snapshot** `count = 0`, so each queues the same value: `1`.",
        { grid: [3, 2], nodes: [handler("setCount(count + 1) ×3"), B("q", [1.3, 0.5], "Queue", "values", "meta", { lit: true, w: 150, rows: [R("", "set 1"), R("", "set 1"), R("", "set 1")] }), B("n", [2.5, 0.5], "Next count", "", "heap", { w: 110, rows: [R("", "count", "1", { hot: true })] })], edges: [{ from: "h", to: "q" }, { from: "q", to: "n", flow: true }] }),
      S("Updater", "setCount(c => c + 1) three times", "Each call queues a **function**. React runs them in order, passing the latest pending value: 0 → 1 → 2 → 3.",
        { grid: [3, 2], nodes: [B("h", [0, 0.5], "handler", "setCount(c => c + 1) ×3", "stack", { lit: true, w: 150 }), B("q", [1.3, 0.5], "Queue", "updaters", "meta", { lit: true, w: 150, rows: [R("", "c => c + 1"), R("", "c => c + 1"), R("", "c => c + 1")] }), B("n", [2.5, 0.5], "Next count", "", "heap", { lit: true, w: 110, rows: [R("", "count", "3", { hot: true })] })], edges: [{ from: "h", to: "q" }, { from: "q", to: "n", flow: true }] }, { key: "Next state depends on previous → use the updater form." }),
    ],
  };
})();

const staleInterval = (() => {
  const timer = (cb, lit) => B("t", [1.2, 0.5], "setInterval", cb, "engine", { lit, w: 170 });
  const render = (id, at, n, lit) => B(id, at, id === "a" ? "Render 1" : "Render 2", "count", "stack", { lit, w: 120, rows: [R("", "count", String(n), { hot: lit })] });
  return {
    legend: [["stack", "Render"], ["engine", "Interval"], ["meta", "Callback"]],
    steps: [
      S("Mount", "The effect creates the interval during render 1", "`useEffect(..., [])` runs once. The callback it passes to `setInterval` closes over render 1's `count = 0`.",
        { grid: [3, 2], nodes: [render("a", [0, 0.5], 0, true), timer("tick: setCount(0 + 1)", true), B("cb", [2.4, 0.5], "callback", "frozen count = 0", "meta", { lit: true, w: 150 })], edges: [{ from: "a", to: "t" }, { from: "t", to: "cb", flow: true }] }),
      S("Tick", "First tick sets count to 1", "`setCount(count + 1)` with the stale `count = 0` gives `1`, so React re-renders with `count = 1`.",
        { grid: [3, 2], nodes: [render("a", [0, 0], 0), render("b", [0, 1], 1, true), timer("tick: setCount(0 + 1)"), B("cb", [2.4, 0.5], "callback", "still count = 0", "meta", { lit: true, w: 150 })], edges: [{ from: "t", to: "cb", flow: true }] }),
      S("Stuck", "Later ticks keep setting 1", "The interval was **not** recreated, so it still calls the render-1 callback. It computes `0 + 1` again and again: the counter appears stuck at `1`.",
        { grid: [3, 2], nodes: [render("b", [0, 0.5], 1), timer("same callback every tick", true), B("cb", [2.4, 0.5], "callback", "count = 0 forever", "dead", { lit: true, w: 150 })], edges: [{ from: "t", to: "cb", flow: true }] }, { key: "The effect captured a snapshot, so the callback is stale." }),
      S("Fix", "Use setCount(c => c + 1)", "The updater doesn't read `count` from the closure: React passes the latest value, so a single interval counts correctly. Alternatives: add `count` to the deps (re-creates the interval) or keep the latest value in a ref.",
        { grid: [3, 2], nodes: [render("b", [0, 0.5], "latest", true), timer("tick: setCount(c => c + 1)", true), B("cb", [2.4, 0.5], "callback", "no stale value", "meta", { lit: true, w: 150 })], edges: [{ from: "t", to: "cb", flow: true }] }),
    ],
  };
})();

/* ---------- Redux ---------- */
const reduxFlow = (() => {
  const g = (lit, note) => ({
    grid: [4, 2],
    nodes: [
      B("ui", [0, 0.5], "UI", note.ui || "component", "stack", { lit: lit === "ui" || lit === "ui2", w: 130 }),
      B("mw", [1.1, 0.5], "Middleware", "thunk, logger…", "engine", { lit: lit === "mw", w: 140 }),
      B("rd", [2.2, 0.5], "Reducer", "(state, action) → new state", "meta", { lit: lit === "rd", w: 160 }),
      B("st", [3.3, 0.5], "Store", note.st || (lit === "ui2" ? "notified subscribers" : "state tree"), "heap", { lit: lit === "st", w: 130, rows: note.rows }),
    ],
    edges: [{ from: "ui", to: "mw", label: note.ed1, flow: lit === "mw" }, { from: "mw", to: "rd", flow: lit === "rd" }, { from: "rd", to: "st", flow: lit === "st" }],
  });
  return {
    legend: [["stack", "UI"], ["engine", "Middleware"], ["meta", "Reducer"], ["heap", "Store"]],
    steps: [
      S("Dispatch", "The UI dispatches an action", "A click calls `dispatch({ type: \"cart/add\", payload: item })`. An action is a plain object that describes **what happened**.", g("ui", { ed1: "dispatch(action)" })),
      S("Middleware", "Middleware sees it first", "The action passes through the middleware chain: thunks run here, loggers record it, anything async can happen. Then it moves on with `next(action)`.", g("mw", { ed1: "action" })),
      S("Reducer", "The reducer computes the next state", "A **pure** function receives the current state and the action and returns a **new** state object. It never mutates, calls APIs or reads the clock.", g("rd", {}), { key: "Same state + same action → same result." }),
      S("Store", "The store saves the new state", "The store swaps in the new state tree and then tells its subscribers.", g("st", { rows: [R("", "cart", "[item]", { hot: true })] })),
      S("Re-render", "useSelector re-renders what changed", "Each `useSelector` re-runs its selector; components whose selected value changed (by `===`) re-render. The loop is complete.", g("ui2", { ui: "re-rendered" })),
    ],
  };
})();

const thunkFlow = (() => {
  const g = (lit, status, extra = {}) => ({
    grid: [3, 2],
    nodes: [
      B("ui", [0, 0], "Component", "dispatch(fetchUser(1))", "stack", { lit: lit === "ui", w: 170 }),
      B("th", [1.2, 0], "Thunk", "createAsyncThunk", "engine", { lit: lit === "th", w: 150 }),
      B("api", [2.3, 0], "API", extra.api || "fetch(/users/1)", "src", { lit: lit === "api", w: 140 }),
      B("sl", [1.2, 1], "Slice state", "extraReducers", "heap", { lit: lit === "sl", w: 190, rows: [R("", "status", status, { hot: true }), ...(extra.rows || [])] }),
    ],
    edges: [{ from: "ui", to: "th", flow: lit === "th" }, { from: "th", to: "api", flow: lit === "api" }, { from: "th", to: "sl", label: extra.act, flow: lit === "sl" }],
  });
  return {
    legend: [["stack", "Component"], ["engine", "Thunk"], ["src", "Network"], ["heap", "Slice state"]],
    steps: [
      S("Pending", "Dispatching dispatches `pending` immediately", "Before any await, RTK dispatches `fetchUser.pending`. The slice sets `status = \"loading\"` so the UI can show a spinner.", g("sl", '"loading"', { act: "pending" })),
      S("Request", "Your payload creator runs the request", "The async function runs with `(arg, thunkAPI)`. Pass `thunkAPI.signal` to `fetch` so the request can be aborted, and check `response.ok`.", g("api", '"loading"')),
      S("Fulfilled", "Success: `fulfilled` carries the payload", "The returned value becomes `action.payload`. The slice stores it and sets `status = \"succeeded\"`.", g("sl", '"succeeded"', { act: "fulfilled", rows: [R("", "data", "{ id: 1 }")] })),
      S("Rejected", "Failure: `rejected`", "A thrown error becomes `action.error`. Use `rejectWithValue(data)` to send your own `action.payload` (like server validation errors). The slice sets `status = \"failed\"`. `dispatch(...).unwrap()` rethrows it in the component.", g("sl", '"failed"', { act: "rejected", rows: [R("", "error", '"HTTP 500"')] }), { key: "dispatch() never throws; .unwrap() does." }),
    ],
  };
})();

/* ---------- request race condition ---------- */
const race = (() => {
  const req = (id, at, title, note, color, lit) => B(id, at, title, note, color, { lit, w: 170 });
  const ui = (txt, hot, lit) => B("ui", [2.3, 0.5], "UI shows", "", hot ? "dead" : "heap", { lit, w: 130, rows: [R("", txt, undefined, { hot })] });
  return {
    legend: [["meta", "Request"], ["heap", "UI"], ["dead", "Wrong data"]],
    steps: [
      S("Two requests", "Typing sends two requests", "The user types `ab`, then `abc`. Request A (for `ab`) is slow; request B (for `abc`) is fast. Both are in flight.",
        { grid: [3, 2], nodes: [req("a", [0, 0], "Request A", 'q = "ab" (slow)', "meta", true), req("b", [0, 1], "Request B", 'q = "abc" (fast)', "meta", true), ui("…")], edges: [] }),
      S("B returns", "B arrives first and renders", "The newest request answers first, so the UI shows results for `abc`. So far, so good.",
        { grid: [3, 2], nodes: [req("a", [0, 0], "Request A", "still loading", "meta"), req("b", [0, 1], "Request B", "done", "meta", true), ui("results for abc", false, true)], edges: [{ from: "b", to: "ui", flow: true }] }),
      S("A returns", "A arrives late and overwrites it", "Responses can arrive out of order. The stale answer for `ab` calls `setResults` and **replaces** the correct one. The input says `abc`, the list shows `ab`.",
        { grid: [3, 2], nodes: [req("a", [0, 0], "Request A", "done (late)", "meta", true), req("b", [0, 1], "Request B", "done", "meta"), ui("results for ab", true, true)], edges: [{ from: "a", to: "ui", flow: true }] }, { key: "Order of responses ≠ order of requests." }),
      S("Fix", "Cancel or ignore the older request", "In the effect cleanup, call `controller.abort()` (or set `ignore = true`) so the previous request can never update state. Libraries like React Query / RTK Query key results by arguments and do this for you.",
        { grid: [3, 2], nodes: [req("a", [0, 0], "Request A", "aborted in cleanup", "dead"), req("b", [0, 1], "Request B", "done", "meta", true), ui("results for abc", false, true)], edges: [{ from: "b", to: "ui", flow: true }] }),
    ],
  };
})();

export const FIGS = {
  "js-closure": closure,
  "out-var-loop-timeout": varLoop,
  "js-prototype": proto,
  "async-abcd": abcd,
  "async-order-2-3-5-4-1": order23541,
  "hooks-state-snapshot": snapshot,
  "hooks-functional-update": functional,
  "hooks-stale-closure-interval": staleInterval,
  "redux-redux-flow": reduxFlow,
  "redux-create-async-thunk": thunkFlow,
  "async-race-condition": race,
  "api-race-condition": race,
};
