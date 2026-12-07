import { T } from "../schema.js";

const q = T("async");
const P = (ref, more = {}) => ({ src: "pdf", ref, ...more });

// shared helpers for examples that need controllable promises
const H = `const ok = (v, ms) => new Promise((r) => setTimeout(() => r(v), ms));
const no = (m, ms) => new Promise((_, j) => setTimeout(() => j(new Error(m)), ms));`;

export default [
  /* ---------------- Level 1 ---------------- */
  q("e", "concept", "sync-single-thread", "Is JavaScript synchronous or asynchronous, single- or multi-threaded?",
    "JavaScript runs your code on **one thread**, one statement at a time, so it is synchronous by nature. Asynchrony comes from the **host** (browser/Node), which does timers, network and I/O off-thread and then queues a callback; the **event loop** runs those callbacks when the call stack is empty. Workers are the way to get real parallelism.",
    { ...P("JS 67"), hint: "One call stack; the environment does the waiting; the event loop hands results back.", trap: "`async/await` doesn't create threads; it just lets the stack unwind while waiting.", fu: ["What blocks the event loop?", "Web Workers vs the main thread?"], tags: ["event-loop"], prio: 1 }),

  q("e", "concept", "call-stack", "What is the call stack?",
    "A LIFO structure of **execution contexts**: calling a function pushes a frame, returning pops it. The engine runs whatever is on top. When it's empty, the event loop can push the next queued callback. Infinite recursion fills it and throws `RangeError: Maximum call stack size exceeded`.",
    { ...P("JS 38"), code: `function a() { b(); }\nfunction b() { c(); }\nfunction c() { console.log("deep"); }\na();`, out: ["deep"], why: "Stack while `c` logs: `c` ← `b` ← `a` ← global.", fu: ["How does it relate to the event loop?"], tags: ["call-stack"] }),

  q("e", "concept", "timers", "setTimeout vs setInterval, and how do you stop them?",
    "`setTimeout(fn, ms)` runs `fn` **once** after *at least* `ms`; `setInterval(fn, ms)` repeats every `ms`. Both return an id for `clearTimeout`/`clearInterval`. The delay is a minimum: the callback waits until the stack is empty and may be clamped (≥ 4 ms when nested, throttled in background tabs).",
    { ...P("JS 34 + 35 + 63"), code: `let n = 0;
const id = setInterval(() => {
  console.log("tick");
  if (++n === 3) { clearInterval(id); console.log("stopped"); }
}, 10);`, out: ["tick", "tick", "tick", "stopped"], trap: "`setTimeout(fn, 0)` is not instant: it runs after the current code and all microtasks.", fu: ["`setTimeout` vs `requestAnimationFrame`?", "Why use recursive `setTimeout` instead of `setInterval`?"], tags: ["timers"] }),

  q("e", "concept", "callback-hell", "What is callback hell and how do you avoid it?",
    "Deeply nested callbacks for sequential async steps (\"pyramid of doom\"), where error handling must be repeated at every level. Avoid it with **Promises** (flat `.then` chains, one `.catch`) and **async/await** (reads top to bottom with `try/catch`), or by naming and extracting the steps.",
    { code: `// nested\ngetUser(id, (e, user) => {\n  getOrders(user, (e, orders) => {\n    getItems(orders[0], (e, items) => {});\n  });\n});\n// flat\nconst user = await getUser(id);\nconst orders = await getOrders(user);\nconst items = await getItems(orders[0]);`, tags: ["callbacks"] }),

  q("e", "concept", "promise-basics", "What is a Promise, and what states can it be in?",
    "An object representing the **eventual result** of an async operation. States: **pending** → **fulfilled** (with a value) or **rejected** (with a reason). Once settled it never changes. Consume with `.then(onFulfilled)`, `.catch(onRejected)`, `.finally(cleanup)`; each returns a *new* promise, which is what makes chaining work.",
    { ...P("JS 36"), code: `const p = new Promise((resolve, reject) => {\n  setTimeout(() => resolve("done"), 10);\n});\np.then((v) => console.log("then", v))\n  .catch((e) => console.log("catch", e))\n  .finally(() => console.log("finally"));`, out: ["then done", "finally"], hint: "pending → fulfilled | rejected. Settled = no longer pending.", trap: "The executor runs **synchronously**; only the `.then` callbacks are async (microtasks).", fu: ["How do you convert a callback API to a promise?", "What does `.finally` return?"], tags: ["promises"], prio: 1 }),

  q("e", "concept", "async-await", "What does async/await do?",
    "`async` makes a function **always return a promise**. `await` pauses *that function* until a promise settles (the rest of the program keeps running) and gives you the value, or throws the rejection so you can use `try/catch`. It is syntax over promises, not a different mechanism.",
    { code: `async function load() {\n  try {\n    const v = await Promise.resolve(42);\n    return v + 1;\n  } catch (e) {\n    return -1;\n  }\n}\nload().then(console.log);\nconsole.log("sync first");`, out: ["sync first", "43"], trap: "`await` only works inside an `async` function (or top-level in modules). A forgotten `await` gives you a pending Promise, not the value.", fu: ["What happens to a thrown error inside an async function?"], tags: ["async-await"], prio: 1 }),

  /* ---------------- Level 2 ---------------- */
  q("m", "output", "abcd", "Predict the output: A, setTimeout B, Promise C, D.",
    "`A D C B`. Synchronous code runs first (`A`, `D`). Then the event loop empties the **microtask** queue (promise callbacks → `C`) before taking the next **macrotask** (timer → `B`), even for a 0 ms timer.",
    { hint: "Order: sync → all microtasks → one macrotask → microtasks again → …", code: `console.log("A");\nsetTimeout(() => console.log("B"), 0);\nPromise.resolve().then(() => console.log("C"));\nconsole.log("D");`, out: ["A", "D", "C", "B"], why: "The `.then` callback is a microtask; `setTimeout` schedules a macrotask. Microtasks always drain before the next macrotask.", trap: "\"0 ms\" doesn't mean \"now\": a timer never runs before the current stack and microtasks finish.", fu: ["What if the promise callback itself schedules another microtask?", "Where do `await` continuations run?", "Where does `requestAnimationFrame` fit?"], tags: ["event-loop", "microtask"], prio: 1 }),

  q("m", "output", "order-2-3-5-4-1", "Predict: setTimeout 1, log 2, new Promise logging 3 then 4, log 5.",
    "`2 3 5 4 1`. `2` is sync. The **Promise executor runs synchronously**, so `3` is next, then `5`. After the stack empties, the microtask `4` runs, and finally the timer's `1`.",
    { ...P("Output 14"), code: `setTimeout(() => console.log(1), 0);\nconsole.log(2);\nnew Promise((res) => {\n  console.log(3);\n  res();\n}).then(() => console.log(4));\nconsole.log(5);`, out: ["2", "3", "5", "4", "1"], why: "Only the `.then` callback is deferred, not the executor.", trap: "Assuming `new Promise(...)` is itself async.", tags: ["event-loop", "promises"], prio: 1 }),

  q("m", "output", "dacbe-ordering", "Predict the output of an async function that awaits a resolved promise and a timer.",
    "`D A E B C`. `D` first. `foo()` runs synchronously until its first `await`, printing `A`, then returns to the caller, which prints `E`. The continuation after `await Promise.resolve()` is a **microtask** (`B`), and the one after the timer promise comes only after the timer fires (`C`).",
    { ...P("Output 15"), code: `async function foo() {\n  console.log("A");\n  await Promise.resolve();\n  console.log("B");\n  await new Promise((resolve) => setTimeout(resolve, 0));\n  console.log("C");\n}\nconsole.log("D");\nfoo();\nconsole.log("E");`, out: ["D", "A", "E", "B", "C"], why: "Code after `await` is like `.then(() => rest)`.", trap: "Thinking the caller waits for `foo()`: it only waits if the caller `await`s it.", fu: ["How many ticks does `await` take for a native promise vs a thenable?"], tags: ["event-loop", "async-await"], prio: 1 }),

  q("m", "output", "promise-chain-catch", "Predict: a rejected promise passing through .then, .catch and another .then.",
    "`3` then `4`. A rejection skips `.then` handlers until the next `.catch`. The `.catch` **handles** the error and returns normally, so the chain is fulfilled again and the following `.then` runs.",
    { ...P("Output 22"), code: `function job() {\n  return new Promise((resolve, reject) => reject());\n}\njob()\n  .then(() => console.log("1"))\n  .then(() => console.log("2"))\n  .catch(() => console.log("3"))\n  .then(() => console.log("4"));`, out: ["3", "4"], why: "`catch` returns a *new* promise resolved with the handler's return value (`undefined`).", trap: "To keep the error flowing, `throw` again (or `return Promise.reject(e)`) inside `catch`.", tags: ["promises", "errors"], prio: 1 }),

  q("m", "output", "missing-return-then", "Predict: a .then callback that forgets to return.",
    "`undefined`. The next `.then` receives whatever the previous callback **returned**; without `return`, that's `undefined`. Returning a promise makes the chain wait for it.",
    { code: `Promise.resolve(1)\n  .then((v) => { v + 1; })\n  .then((v) => console.log("lost:", v));\nPromise.resolve(1)\n  .then((v) => v + 1)\n  .then((v) => console.log("kept:", v));`, out: ["lost: undefined", "kept: 2"], trap: "The classic cause of \"my data is undefined\" in a chain, and of a chain not waiting for an inner fetch.", tags: ["promises"], prio: 1 }),

  q("m", "concept", "combinators", "Promise.all vs allSettled vs race vs any?",
    "`all`: waits for **all** to fulfil; rejects immediately on the **first rejection**. `allSettled`: waits for all to settle and never rejects, giving `{status, value|reason}` objects. `race`: settles with the **first settled** (fulfilled *or* rejected). `any`: fulfils with the **first fulfilled**; rejects with an `AggregateError` only if **all** reject.",
    { ...P("JS 37", { fix: "The PDF says `any` \"returns if any one fulfills or rejects when all are rejected\". Precisely: first *fulfilment*; `AggregateError` if all reject." }), code: `${H}\n(async () => {\n  console.log((await Promise.allSettled([ok("a", 5), no("boom", 5)])).map((r) => r.status));\n  try { await Promise.all([ok("a", 5), no("boom", 10)]); } catch (e) { console.log("all:", e.message); }\n  console.log(await Promise.race([ok("slow", 30), ok("fast", 5)]));\n  console.log(await Promise.any([no("x", 5), ok("y", 10)]));\n  try { await Promise.any([no("x", 5), no("z", 10)]); } catch (e) { console.log(e.constructor.name, e.errors.length); }\n})();`, out: ["[ 'fulfilled', 'rejected' ]", "all: boom", "fast", "y", "AggregateError 2"], trap: "`Promise.all` rejecting does **not** cancel the other promises; they keep running.", fu: ["How would you add a timeout using `race`?", "Run 100 requests, 5 at a time?"], tags: ["promises", "concurrency"], prio: 1 }),

  q("m", "code", "sequential-vs-concurrent", "await in a loop vs Promise.all: what's the difference?",
    "`await` inside a `for` loop runs the calls **one after another** (total ≈ sum of durations). Start them all first and await together with `Promise.all` to run them **concurrently** (total ≈ the slowest). Use sequential only when each step depends on the previous.",
    { code: `${H}\nconst t = Date.now();\n(async () => {\n  for (const ms of [30, 30, 30]) await ok(ms, ms);\n  const seq = Date.now() - t;\n  const t2 = Date.now();\n  await Promise.all([30, 30, 30].map((ms) => ok(ms, ms)));\n  const par = Date.now() - t2;\n  console.log(seq >= 85, par < 70);\n})();`, out: ["true true"], wait: 400, hint: "`Promise.all(items.map(async …))` for concurrency.", trap: "Unbounded concurrency can overwhelm an API; limit it with a pool or batches.", fu: ["Limit concurrency to N?", "What about `for await`?"], tags: ["async-await", "performance"], prio: 1 }),

  q("m", "output", "map-async", "What does array.map(async x => …) return, and how do you get the values?",
    "An **array of Promises**, not values. Wrap it in `await Promise.all(...)` to get the results (in the original order, even if they finish out of order).",
    { code: `const nums = [1, 2, 3];\nconst promises = nums.map(async (n) => {
  await null;           // pretend this is a fetch
  return n * 2;
});\nconsole.log(promises);\nPromise.all(promises).then(console.log);`, out: ["[ Promise { <pending> }, Promise { <pending> }, Promise { <pending> } ]", "[ 2, 4, 6 ]"], trap: "`forEach(async …)` cannot be awaited at all (it ignores the returned promises), so code after it runs first.", fu: ["Why does `forEach` with `await` inside not wait?"], tags: ["async-await", "arrays"] }),

  q("m", "output", "foreach-async", "Predict: forEach with an async callback, then a log after it.",
    "`done` first, then `1 2 3`. `forEach` ignores the promises its callback returns, so it never waits. Use `for...of` with `await` (sequential) or `Promise.all(arr.map(...))` (concurrent).",
    { code: `[1, 2, 3].forEach(async (n) => {\n  await null;\n  console.log(n);\n});\nconsole.log("done");`, out: ["done", "1", "2", "3"], tags: ["async-await", "arrays"], prio: 1 }),

  q("m", "concept", "async-errors", "How do errors propagate in promises and async functions?",
    "A throw inside `.then`/an async function **rejects** the returned promise; the rejection travels down the chain to the nearest `.catch` (or `try/catch` around `await`). If nobody handles it you get an **unhandled rejection** (a console error in browsers; a crash by default in modern Node). A `throw` in a *callback-style* async API (e.g. inside `setTimeout`) is **not** caught by an outer `try/catch`.",
    { code: `async function f() { throw new Error("bad"); }\nf().catch((e) => console.log("caught", e.message));\ntry {\n  setTimeout(() => { throw new Error("late"); }, 0);\n} catch (e) {\n  console.log("never runs");\n}`, check: "skip", trap: "`try { f() } catch` without `await` misses the rejection.", fu: ["How do you handle errors from `Promise.all`?", "`window.onunhandledrejection`?"], tags: ["errors", "promises"], prio: 1 }),

  /* ---------------- Level 3 ---------------- */
  q("h", "output", "async-start-end", "Predict the order: script, setTimeout, async/await and promise callbacks.",
    "`script start`, `a1 start`, `a2`, `p1`, `script end`, `a1 end`, `p2`, `setTimeout`. Everything synchronous first (including the code up to the first `await` and the promise executor). Then microtasks in the order they were queued (`a1 end` before `p2`), then the timer macrotask.",
    { code: `async function a1() { console.log("a1 start"); await a2(); console.log("a1 end"); }\nasync function a2() { console.log("a2"); }\nconsole.log("script start");\nsetTimeout(() => console.log("setTimeout"), 0);\na1();\nnew Promise((r) => { console.log("p1"); r(); }).then(() => console.log("p2"));\nconsole.log("script end");`, out: ["script start", "a1 start", "a2", "p1", "script end", "a1 end", "p2", "setTimeout"], hint: "`await x` ≈ `Promise.resolve(x).then(rest)`: the rest is a microtask.", trap: "Older engines (and old blog posts) give `p2` before `a1 end`; modern V8 takes one tick for `await` on a native promise.", tags: ["event-loop", "async-await"], prio: 1 }),

  q("h", "output", "microtask-interleave", "Predict: two independent promise chains.",
    "`1 3 2 4`. The chains take turns, one microtask each: both first handlers run (`1`, `3`), then both second handlers (`2`, `4`). Microtasks are FIFO.",
    { code: `Promise.resolve().then(() => console.log(1)).then(() => console.log(2));\nPromise.resolve().then(() => console.log(3)).then(() => console.log(4));`, out: ["1", "3", "2", "4"], why: "A `.then` callback is queued only when the previous promise in its chain resolves.", tags: ["event-loop", "microtask"], prio: 1 }),

  q("h", "concept", "race-condition", "What is a race condition in async UI code, and how do you fix it?",
    "When responses return **out of order** and an older, slower one overwrites the newer result (typing \"ab\" then \"abc\": the \"ab\" response arrives last and wins). Fixes: **cancel** the previous request with `AbortController`, **ignore stale** responses with a request id / an `ignore` flag in the effect cleanup, **debounce** input, or use a library (TanStack Query, RTK Query) that tracks the latest request.",
    { hint: "Latest wins: cancel or ignore anything that is not the most recent request.", code: `let latest = 0;\nasync function search(q) {\n  const id = ++latest;\n  const data = await fetch("/api?q=" + q).then((r) => r.json());\n  if (id !== latest) return;   // a newer request started: ignore this one\n  render(data);\n}`, env: "browser", trap: "Ignoring a stale response still wastes the request; aborting also saves bandwidth. Aborting doesn't undo a **write** that the server already processed.", fu: ["Where does React Strict Mode double-effect make this visible?", "Race conditions with `useEffect` and a changing `id`?"], tags: ["race", "fetch"], prio: 1 }),

  q("h", "code", "abort-controller", "How do you cancel a fetch (and a timeout) with AbortController?",
    "Create an `AbortController`, pass `controller.signal` to `fetch`, and call `controller.abort()` to cancel; the fetch promise rejects with an `AbortError` (a `DOMException`) that you should treat as *expected*, not as a failure. `AbortSignal.timeout(ms)` gives a ready-made timeout signal.",
    { code: `const controller = new AbortController();\nfetch("/api/slow", { signal: controller.signal })\n  .then((r) => r.json())\n  .catch((e) => {\n    if (e.name === "AbortError") return;   // cancelled on purpose\n    throw e;\n  });\nsetTimeout(() => controller.abort(), 3000);\n\n// or: a built-in timeout\nfetch("/api/slow", { signal: AbortSignal.timeout(3000) });`, env: "browser", trap: "A controller can only abort **once**; create a new one for each request. Aborting does not stop the server.", fu: ["Cancel in a React effect cleanup?", "Cancelling vs ignoring a result: when does each matter?"], tags: ["fetch", "cancellation"], prio: 1 }),

  q("h", "code", "timeout-race", "Implement a timeout for any promise.",
    "Race the work against a timer that rejects: `Promise.race([work, timeout])`. Clear the timer when the work finishes so it doesn't keep a Node process alive; note the underlying work is **not** cancelled unless you also abort it.",
    { code: `const withTimeout = (p, ms) => {\n  let t;\n  const timeout = new Promise((_, rej) => { t = setTimeout(() => rej(new Error("timeout")), ms); });\n  return Promise.race([p, timeout]).finally(() => clearTimeout(t));\n};\nconst slow = new Promise((r) => setTimeout(r, 100, "late"));\nwithTimeout(slow, 20).catch((e) => console.log(e.message));\nwithTimeout(Promise.resolve("fast"), 20).then(console.log);`, out: ["fast", "timeout"], trap: "A rejected timeout doesn't cancel the original request; pass an `AbortSignal` too.", tags: ["promises", "implementation"] }),

  q("h", "code", "retry-backoff", "Write a retry helper with exponential backoff.",
    "Loop up to N attempts; on failure wait `base * 2^attempt` (plus jitter) and retry; rethrow the last error. Only retry **idempotent** requests and transient errors (network, 5xx, 429), never 4xx validation failures.",
    { code: `const sleep = (ms) => new Promise((r) => setTimeout(r, ms));\nasync function retry(fn, { tries = 3, base = 10 } = {}) {\n  for (let i = 0; ; i++) {\n    try { return await fn(i); }\n    catch (e) {\n      if (i + 1 >= tries) throw e;\n      await sleep(base * 2 ** i);\n    }\n  }\n}\nretry(async (i) => { if (i < 2) throw new Error("flaky"); return "ok on try " + (i + 1); }).then(console.log);`, out: ["ok on try 3"], trap: "Retrying non-idempotent POSTs can double-charge. Add jitter so clients don't retry in lockstep.", tags: ["resilience"] }),

  /* ---------------- Level 4 ---------------- */
  q("t", "output", "then-returning-promise", "Predict: a then that returns a promise vs interleaved plain chains.",
    "`0 1 2 3 4 5`. Returning a **promise** from `.then` makes the outer promise wait for it to resolve, which costs extra microtask ticks (around 2–3), so the chain that returned `Promise.resolve(4)` finishes later than the plain chain.",
    { code: `Promise.resolve().then(() => { console.log(0); return Promise.resolve(4); }).then((r) => console.log(r));\nPromise.resolve().then(() => console.log(1)).then(() => console.log(2)).then(() => console.log(3)).then(() => console.log(5));`, out: ["0", "1", "2", "3", "4", "5"], why: "Resolving with a thenable schedules a `then` job on it, and another to resolve the outer promise.", trap: "Tick counts are an implementation detail of the spec; don't write code that depends on them.", tags: ["event-loop", "microtask"] }),

  q("t", "output", "microtask-starvation", "Can microtasks starve timers and rendering?",
    "Yes. The loop drains the **entire** microtask queue before moving on, so a microtask that keeps queuing another microtask never lets a timer or a paint happen. A recursive `setTimeout` loop, by contrast, yields between iterations.",
    { code: `let n = 0;\nsetTimeout(() => console.log("timer ran, microtasks:", n), 0);\nfunction spin() { if (++n < 5) queueMicrotask(spin); }\nqueueMicrotask(spin);`, out: ["timer ran, microtasks: 5"], trap: "To break up heavy work use `setTimeout`, `requestIdleCallback`, `scheduler.yield()` or a Worker, not microtasks.", fu: ["Where does rendering happen in the loop?"], tags: ["event-loop"] }),

  q("t", "output", "unhandled-vs-handled", "Predict: when is an error from an un-awaited async function lost?",
    "If nothing ever attaches a handler, the rejection is **unhandled** (`unhandledrejection` event in browsers, process crash in Node ≥ 15). Attaching `.catch` — even late, within the same tick — avoids it. `await` inside `try/catch` is the safe default.",
    { code: `async function bad() { throw new Error("x"); }\nasync function main() {\n  try { bad(); } catch { console.log("not caught (no await)"); }\n  try { await bad(); } catch (e) { console.log("caught", e.message); }\n}\nprocess.on?.("unhandledRejection", () => {});\nmain();`, out: ["caught x"], check: "skip", trap: "Fire-and-forget calls (`save()` with no await or catch) are silent bugs waiting to happen.", tags: ["errors", "promises"] }),
];
