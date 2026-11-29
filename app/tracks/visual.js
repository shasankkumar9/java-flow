// Visual-first rebuilds (second batch). Every step = one visible change.

const REG = (to = 3.06, pto = 6, sto = 0.95) => [
  { id: "stack", from: [0, 0], to: [1.05, to], pfrom: [0, 0], pto: [2, sto], label: "Stack", color: "stack" },
  { id: "heap", from: [1.08, 0], to: [4, to], pfrom: [0, sto + 0.1], pto: [2, pto], label: "Heap", color: "heap" },
];
const arr = (id, cap, at, pat, extra = {}) => ({ id, kind: "array", cap, at, pat, title: extra.title || `Node[${cap}]`, sub: extra.sub ?? `${cap} buckets`, color: extra.color || "heap", state: extra.state, hot: extra.hot, size: extra.size });

/* ---------- HashMap internals ---------- */

const hmFrame = { id: "f-main", at: [0.1, 1.25], pat: [0.5, 0], w: 150, title: "main()", color: "stack", state: "active", rows: [{ k: "Map", n: "ages" }] };
const hmObj = (size, cap, hot) => ({ id: "o-map", at: [1.6, 0.3], pat: [0.5, 1.55], w: 190, title: "HashMap", sub: "#1", color: "heap", rows: [{ k: "int", n: "size", v: String(size), hot }, { k: "Node[]", n: "table", v: "→" }] });
const hashBox = (text, state = "active") => ({ id: "hash", at: [3.25, 0.3], pat: [1, 2.45], w: 200, h: 40, label: text, mono: true, color: "engine", state });
const T4 = (extra = {}) => arr("t4", 4, [2.35, 1.05], [0.5, 3.45], extra);
const T8 = (extra = {}) => arr("t8", 8, [2.05, 1.05], [0.5, 3.45], extra);
const entry = (key, val, under, depth = 0, extra = {}) => ({ id: `n-${key}`, under, depth, wide: 104, label: `${key} → ${val}`, color: extra.color || "pool", state: extra.state });
const HM = (nodes, edges) => ({ grid: [4, 3], height: 620, pgrid: [2, 6], pch: 110, regions: REG(), nodes: [hmFrame, ...nodes], edges: [{ from: "f-main", to: "o-map" }, ...edges] });

export const hashMap = {
  id: "hashmap",
  tab: "HashMap internals",
  title: "HashMap: buckets chosen by hash code",
  figure: "diagram",
  legend: [["heap", "Object / bucket array"], ["pool", "Entry (key → value)"], ["engine", "Hash calculation"], ["dead", "Checked, not a match"]],
  files: {
    source: {
      name: "Ages.java",
      code: `Map<String, Integer> ages = new HashMap<>(4);

ages.put("Ada", 36);   // hash → bucket 1
ages.put("Bo", 25);    // hash → bucket 3
ages.put("Cy", 41);    // hash → bucket 1 again: collision

ages.get("Cy");        // bucket 1, then walk the chain

ages.put("Di", 52);    // 4 entries > 0.75 × 4: resize to 8
// (bucket numbers are illustrative; real ones come from hashCode())`,
    },
  },
  steps: [
    {
      short: "Buckets",
      lines: [1],
      title: "A HashMap is an array of buckets",
      body: "Inside the HashMap object is an array of **buckets**, here 4 (the default is 16). Each bucket can hold a chain of entries.",
      key: "HashMap = bucket array + hash function.",
      state: HM([hmObj(0, 4), T4({ size: undefined })], [{ from: "o-map", to: "t4" }]),
    },
    {
      short: "put Ada",
      lines: [3],
      title: "The key's hash picks the bucket",
      body: "`\"Ada\".hashCode()` is reduced to a bucket number: **1**. The entry Ada → 36 is stored in bucket 1. No scanning of other buckets.",
      key: "bucket = hash(key) % capacity.",
      state: HM([hmObj(1, 4, true), hashBox('hash("Ada") % 4 = 1'), T4({ hot: 1 }), entry("Ada", 36, "t4#1")], [{ from: "o-map", to: "t4" }, { from: "hash", to: "t4#1", color: "engine", flow: true }, { from: "t4#1", to: "n-Ada" }]),
    },
    {
      short: "put Bo",
      lines: [4],
      title: "Another key, another bucket",
      body: "\"Bo\" hashes to bucket **3**. Different keys usually land in different buckets.",
      key: "A good hash spreads keys out.",
      state: HM([hmObj(2, 4, true), hashBox('hash("Bo") % 4 = 3'), T4({ hot: 3 }), entry("Ada", 36, "t4#1"), entry("Bo", 25, "t4#3")], [{ from: "o-map", to: "t4" }, { from: "hash", to: "t4#3", color: "engine", flow: true }, { from: "t4#1", to: "n-Ada" }, { from: "t4#3", to: "n-Bo" }]),
    },
    {
      short: "Collision",
      lines: [5],
      title: "Same bucket: the entries form a chain",
      body: "\"Cy\" also hashes to bucket 1. It is linked behind Ada through Ada's `next` pointer. This is a **collision**: normal, and cheap while chains stay short.",
      key: "Collisions make one bucket longer.",
      state: HM([hmObj(3, 4, true), hashBox('hash("Cy") % 4 = 1'), T4({ hot: 1 }), entry("Ada", 36, "t4#1"), entry("Cy", 41, "t4#1", 1), entry("Bo", 25, "t4#3")], [{ from: "o-map", to: "t4" }, { from: "hash", to: "t4#1", color: "engine", flow: true }, { from: "t4#1", to: "n-Ada" }, { from: "n-Ada", to: "n-Cy", label: "next" }, { from: "t4#3", to: "n-Bo" }]),
    },
    {
      short: "get Cy",
      lines: [7],
      title: "get(): jump to the bucket, then walk the chain",
      body: "`get(\"Cy\")` hashes to bucket 1, compares Ada with `equals()` (no, shown red), follows `next`, compares Cy (yes) and returns **41**.",
      key: "One jump + a very short walk = O(1) on average.",
      output: ["41"],
      state: HM([hmObj(3, 4), hashBox('hash("Cy") % 4 = 1'), T4({ hot: 1 }), entry("Ada", 36, "t4#1", 0, { color: "dead", state: "active" }), entry("Cy", 41, "t4#1", 1, { state: "active" }), entry("Bo", 25, "t4#3")], [{ from: "o-map", to: "t4" }, { from: "hash", to: "t4#1", color: "engine", flow: true }, { from: "t4#1", to: "n-Ada", flow: true }, { from: "n-Ada", to: "n-Cy", label: "next", flow: true }, { from: "t4#3", to: "n-Bo" }]),
    },
    {
      short: "Load factor",
      lines: [9],
      title: "Too many entries for the buckets",
      body: "Di hashes to bucket 3 and joins Bo's chain. Now there are 4 entries in 4 buckets, above the **load factor** limit (0.75 × 4 = 3). Chains would keep growing, so the map resizes.",
      key: "size > 0.75 × capacity triggers a resize.",
      state: HM([hmObj(4, 4, true), hashBox('hash("Di") % 4 = 3'), T4({ hot: 3, state: "full", sub: "4 > 0.75 × 4" }), entry("Ada", 36, "t4#1"), entry("Cy", 41, "t4#1", 1), entry("Bo", 25, "t4#3"), entry("Di", 52, "t4#3", 1)], [{ from: "o-map", to: "t4" }, { from: "hash", to: "t4#3", color: "engine", flow: true }, { from: "t4#1", to: "n-Ada" }, { from: "n-Ada", to: "n-Cy", label: "next" }, { from: "t4#3", to: "n-Bo" }, { from: "n-Bo", to: "n-Di", label: "next" }]),
    },
    {
      short: "Resize",
      lines: [9],
      title: "Resize: double the buckets and spread the entries",
      body: "A new array with **8** buckets replaces the old one and every entry is placed again by `hash % 8`. Ada and Bo stay put; Cy moves to bucket 5 and Di to 7. The chains are gone.",
      key: "Doubling keeps chains short; it is rare and amortised.",
      state: HM([hmObj(4, 8), T8({ sub: "8 buckets" }), entry("Ada", 36, "t8#1"), entry("Bo", 25, "t8#3"), entry("Cy", 41, "t8#5"), entry("Di", 52, "t8#7")], [{ from: "o-map", to: "t8" }, { from: "t8#1", to: "n-Ada" }, { from: "t8#3", to: "n-Bo" }, { from: "t8#5", to: "n-Cy", flow: true }, { from: "t8#7", to: "n-Di", flow: true }]),
    },
  ],
};

/* ---------- Loops & arrays ---------- */

const loopFrame = (sum, i, hot) => ({ id: "f-main", at: [0.1, 1.2], pat: [0.5, 0], w: 150, title: "main()", color: "stack", state: "active",
  rows: [{ k: "int[]", n: "nums" }, { k: "int", n: "sum", v: sum ?? "", hot: hot === "sum" }, ...(i != null ? [{ k: "int", n: "i", v: String(i), hot: hot === "i" }] : [])] });
const nums = (hot) => ({ id: "nums", kind: "array", cap: 3, at: [2.4, 1.0], pat: [0.5, 2.2], title: "int[3]", sub: "length 3", color: "heap", hot });
const val = (v, i, state) => ({ id: `v${i}`, in: `nums#${i}`, label: String(v), color: "pool", state });
const ptr = (i) => ({ id: "ptr", under: `nums#${i}`, label: "i", color: "stack", state: "active", h: 28 });
const vals = (activeI) => [3, 5, 7].map((v, i) => val(v, i, i === activeI ? "active" : ""));
const L = (nodes, edges = []) => ({ grid: [4, 2.4], height: 460, pgrid: [2, 3.9], pch: 110, regions: REG(2.46, 3.9, 1.25), nodes, edges: [{ from: "f-main", to: "nums" }, ...edges] });

export const loopsArrays = {
  id: "arrays",
  tab: "Loops & arrays",
  title: "Arrays live on the heap, loops run in the frame",
  figure: "diagram",
  legend: [["stack", "Stack frame / index i"], ["heap", "Array"], ["pool", "Element"], ["hot", "Value moving into sum"]],
  files: {
    source: {
      name: "Sum.java",
      code: `public static void main(String[] args) {
  int[] nums = {3, 5, 7};
  int sum = 0;
  for (int i = 0; i < nums.length; i++) {
    sum += nums[i];
  }
  System.out.println(sum);   // 15
}`,
    },
  },
  steps: [
    {
      short: "Array",
      lines: [2],
      title: "An array is a row of slots on the heap",
      body: "`{3, 5, 7}` creates an `int[]` with three numbered slots, side by side. The variable `nums` holds an arrow to it, even though the elements are primitives.",
      key: "Every array is an object.",
      state: L([loopFrame(null), nums(), ...vals()]),
    },
    {
      short: "sum = 0",
      lines: [3],
      title: "sum starts at 0 in the frame",
      body: "`sum` is a plain `int` slot in `main`'s frame.",
      key: "Primitives stay in the frame.",
      state: L([loopFrame("0", null, "sum"), nums(), ...vals()]),
    },
    {
      short: "i = 0",
      lines: [4, 5],
      title: "i = 0: read slot 0, add it to sum",
      body: "The pointer `i` sits on slot 0. `nums[i]` reads **3** and adds it to `sum`.",
      key: "nums[i] = follow the arrow, then pick slot i.",
      state: L([loopFrame("3", 0, "sum"), nums(0), ...vals(0), ptr(0)], [{ from: "nums#0", to: "f-main@1", label: "+3", color: "hot", flow: true }]),
    },
    {
      short: "i = 1",
      lines: [4, 5],
      title: "i = 1: the pointer moves, sum grows",
      body: "`i++` moves the pointer to slot 1. **5** is added: sum is **8**. The same two frame slots are reused every pass.",
      key: "A loop updates slots; it doesn't add new ones.",
      state: L([loopFrame("8", 1, "sum"), nums(1), ...vals(1), ptr(1)], [{ from: "nums#1", to: "f-main@1", label: "+5", color: "hot", flow: true }]),
    },
    {
      short: "i = 2",
      lines: [4, 5],
      title: "i = 2: last slot",
      body: "**7** is added: sum is **15**. Next `i++` makes `i` 3, and `3 < nums.length` is false, so the loop stops.",
      key: "Valid indexes: 0 to length − 1.",
      state: L([loopFrame("15", 2, "sum"), nums(2), ...vals(2), ptr(2)], [{ from: "nums#2", to: "f-main@1", label: "+7", color: "hot", flow: true }]),
    },
    {
      short: "Scope",
      lines: [6, 7],
      title: "The loop ends; i disappears",
      body: "`i` was declared inside the `for`, so it leaves the frame when the loop ends. `sum` survives and is printed.",
      key: "A variable lives inside the braces where it was declared.",
      output: ["15"],
      state: L([loopFrame("15"), nums(), ...vals()]),
    },
  ],
};

/* ---------- Streams ---------- */

const NAMES = ["Ada", "Jo", "Bob", "Cy", "Dee"];
const stg = (id, col, title, note, lit, rows) => ({ id, at: [col, 0.5], pat: [0, col], w: 132, title, note, color: lit ? "engine" : "neutral", state: lit ? "active" : "", rows });
const elt = (name, label, col, extra = {}) => ({ id: `e-${name}`, at: [col, 1.55], pat: [1, col], w: 80, h: 36, label, mono: true, color: extra.color || "pool", state: extra.state });
const queue = (skip, ghost) => NAMES.filter((n) => !skip.includes(n)).map((n, i) => ({ id: `e-${n}`, at: [0, 1.4 + i * 0.3], pat: [1, (i) * 0.45], w: 70, h: 32, label: n, mono: true, color: ghost ? "muted" : "pool", state: ghost ? "ghost" : "" }));
const pipe = (lit, count, result, extra) => [
  stg("src", 0, "names", "source", lit === "src"),
  stg("filter", 1, "filter", "length == 3", lit === "filter"),
  stg("map", 2, "map", "toUpperCase", lit === "map"),
  stg("limit", 3, "limit(2)", `passed ${count} of 2`, lit === "limit"),
  { ...stg("out", 4, "toList()", "result", lit === "out"), color: "heap", rows: result.map((r) => ({ n: r })) },
  ...extra,
];
const pipeEdges = (flowFrom) => [["src", "filter"], ["filter", "map"], ["map", "limit"], ["limit", "out"]].map(([from, to]) => ({ from, to, flow: from === flowFrom }));
const SS = (nodes, flowFrom) => ({ grid: [5, 2.6], height: 420, pgrid: [2, 5], pch: 112, nodes, edges: pipeEdges(flowFrom) });

export const streams = {
  id: "streams",
  tab: "Streams",
  title: "Streams: elements flow through a pipeline, one at a time",
  figure: "diagram",
  legend: [["neutral", "Stage"], ["engine", "Active stage"], ["pool", "Element"], ["dead", "Filtered out"], ["heap", "Result"]],
  files: {
    source: {
      name: "Streams.java",
      code: `List<String> names = List.of("Ada", "Jo", "Bob", "Cy", "Dee");

List<String> out = names.stream()
    .filter(n -> n.length() == 3)
    .map(String::toUpperCase)
    .limit(2)
    .toList();          // [ADA, BOB]`,
    },
  },
  steps: [
    {
      short: "Lazy",
      lines: [3, 4, 5, 6],
      title: "A pipeline does nothing until it is asked",
      body: "`filter`, `map` and `limit` only describe the steps. Every element still waits in the source until the terminal `toList()` starts pulling.",
      key: "Intermediate operations are lazy.",
      state: SS(pipe(null, 0, [], queue([])), null),
    },
    {
      short: "Ada: filter",
      lines: [4],
      title: "The first element enters the filter",
      body: "\"Ada\" has 3 letters, so it passes.",
      key: "One element at a time.",
      state: SS(pipe("filter", 0, [], [...queue(["Ada"]), elt("Ada", "Ada ✓", 1, { state: "active" })]), "src"),
    },
    {
      short: "Ada: map",
      lines: [5],
      title: "map transforms it",
      body: "The same element moves on and becomes \"ADA\".",
      key: "map changes each element.",
      state: SS(pipe("map", 0, [], [...queue(["Ada"]), elt("Ada", "ADA", 2, { state: "active" })]), "filter"),
    },
    {
      short: "Ada: done",
      lines: [6, 7],
      title: "limit counts it; it lands in the result",
      body: "limit has now passed 1 of 2, and \"ADA\" is collected. Only then does the next element start.",
      key: "Each element goes all the way before the next begins.",
      state: SS(pipe("out", 1, ["ADA"], queue(["Ada"])), "limit"),
    },
    {
      short: "Jo: rejected",
      lines: [4],
      title: "\"Jo\" fails the filter and stops there",
      body: "Two letters: the filter drops it. It never reaches map or limit.",
      key: "filter removes elements early.",
      state: SS(pipe("filter", 1, ["ADA"], [...queue(["Ada", "Jo"]), elt("Jo", "Jo ✗", 1, { color: "dead", state: "active" })]), "src"),
    },
    {
      short: "Bob",
      lines: [4, 5, 6],
      title: "\"Bob\" passes all the way: limit is satisfied",
      body: "\"Bob\" → \"BOB\" → limit passes 2 of 2 → result.",
      key: "The count reaches the limit.",
      state: SS(pipe("limit", 2, ["ADA", "BOB"], queue(["Ada", "Jo", "Bob"])), "map"),
    },
    {
      short: "Stop",
      lines: [6, 7],
      title: "limit stops the stream: Cy and Dee are never read",
      body: "With 2 results, the stream stops pulling. \"Cy\" and \"Dee\" are never filtered or mapped. On a million elements this saves almost all the work.",
      key: "Short-circuiting stops the stream early.",
      output: ["[ADA, BOB]"],
      state: SS(pipe("out", 2, ["ADA", "BOB"], queue(["Ada", "Jo", "Bob"], true)), null),
    },
  ],
};

/* ---------- SQL joins (row to row) ---------- */

const tRows = (rows, mark = {}) => rows.map((r, i) => ({ k: String(r[0]), n: String(r[1] ?? ""), v: r[2] != null ? String(r[2]) : undefined, hot: mark[i] === "hot", dim: mark[i] === "dim" }));
const users = (mark) => ({ id: "users", at: [0, 0.5], pat: [0.5, 0], w: 150, title: "users", note: "id · name", color: "heap", rows: tRows([[1, "Ada"], [2, "Bo"], [3, "Cy"]], mark) });
const orders = (mark) => ({ id: "orders", at: [1.3, 0.5], pat: [0.5, 1], w: 190, title: "orders", note: "id · user_id · item", color: "heap", rows: tRows([[10, 1, "Book"], [11, 1, "Pen"], [12, 2, "Mug"]], mark) });
const result = (rows, note, mark) => ({ id: "res", at: [2.6, 0.5], pat: [0.5, 2], w: 170, title: "result", note, color: "pool", rows: tRows(rows, mark) });
const match = (o, u, extra = {}) => ({ from: `orders@${o}`, to: `users@${u}`, color: "hot", ...extra });
const J = (nodes, edges) => ({ grid: [3.4, 2], height: 420, pgrid: [1, 3], pch: 170, nodes, edges });

export const sqlJoins = {
  id: "sql-joins",
  tab: "Joins & unions",
  title: "Joins match rows side by side; UNION stacks results",
  figure: "diagram",
  legend: [["heap", "Table"], ["hot", "Matching rows"], ["pool", "Result"], ["dead", "No match → NULL"]],
  files: {
    source: {
      name: "joins.sql",
      lang: "sql",
      code: `SELECT u.name, o.item
FROM users u
INNER JOIN orders o ON o.user_id = u.id;

SELECT u.name, o.item
FROM users u
LEFT JOIN orders o ON o.user_id = u.id;

SELECT name FROM customers
UNION
SELECT name FROM suppliers;`,
    },
  },
  steps: [
    {
      short: "Keys",
      lines: [2, 3],
      title: "Each order row points at a user row",
      body: "`orders.user_id` holds the `id` of a user. Book and Pen point at Ada; Mug points at Bo. Nobody points at Cy.",
      key: "Joins follow these links.",
      state: J([users(), orders()], [match(0, 0), match(1, 0), match(2, 1)]),
    },
    {
      short: "INNER",
      lines: [1, 2, 3],
      title: "INNER JOIN: one result row per matching pair",
      body: "Every link becomes a result row: Ada–Book, Ada–Pen, Bo–Mug. Cy has no link, so Cy is left out.",
      key: "INNER JOIN = only rows with a match.",
      state: J([users({ 2: "dim" }), orders({ 0: "hot", 1: "hot", 2: "hot" }), result([["Ada", "Book"], ["Ada", "Pen"], ["Bo", "Mug"]], "name · item")], [match(0, 0), match(1, 0), match(2, 1), { from: "orders", to: "res", flow: true }]),
    },
    {
      short: "LEFT",
      lines: [5, 6, 7],
      title: "LEFT JOIN: every left row appears, even without a match",
      body: "Cy now appears too, with **NULL** for the order columns. RIGHT JOIN keeps every right row; FULL JOIN keeps both.",
      key: "LEFT JOIN = all left rows + matches, NULL otherwise.",
      state: J([users({ 2: "hot" }), orders({ 0: "hot", 1: "hot", 2: "hot" }), result([["Ada", "Book"], ["Ada", "Pen"], ["Bo", "Mug"], ["Cy", "NULL"]], "name · item", { 3: "hot" })], [match(0, 0), match(1, 0), match(2, 1), { from: "users@2", to: "res@3", color: "dead", flow: true }]),
    },
    {
      short: "UNION",
      lines: [9, 10, 11],
      title: "UNION stacks rows from two queries",
      body: "A join adds columns; **UNION** adds rows. Duplicates (Bo) appear once; `UNION ALL` keeps them.",
      key: "Join: wider. Union: longer.",
      state: { grid: [3.4, 2], height: 420, pgrid: [1, 3], pch: 150, nodes: [
        { id: "cust", at: [0, 0], pat: [0.5, 0], w: 150, title: "customers", note: "name", color: "heap", rows: tRows([["Ada"], ["Bo"]]) },
        { id: "supp", at: [0, 1], pat: [0.5, 1], w: 150, title: "suppliers", note: "name", color: "heap", rows: tRows([["Bo"], ["Dee"]]) },
        { id: "res", at: [2.2, 0.5], pat: [0.5, 2], w: 170, title: "result", note: "name", color: "pool", rows: tRows([["Ada"], ["Bo"], ["Dee"]]) },
      ], edges: [{ from: "cust@0", to: "res@0", color: "hot" }, { from: "cust@1", to: "res@1", color: "hot" }, { from: "supp@0", to: "res@1", color: "dead", label: "duplicate" }, { from: "supp@1", to: "res@2", color: "hot" }] },
    },
  ],
};

/* ---------- Views & indexes (with a real B-tree) ---------- */

const EMP = [["Ada", "Eng", 90], ["Bo", "Ops", 40], ["Cy", "Eng", 60], ["Di", "Ops", 55], ["Eve", "Eng", 45]];
const emp = (mark = {}, at = [1.6, 0.5], pat = [0.5, 2.2]) => ({ id: "emp", at, pat, w: 210, title: "employees", note: "name · dept · salary", color: "heap", rows: tRows(EMP, mark) });
const bnode = (id, at, pat, keys, lit, extra = {}) => ({ id, at, pat, w: 120, title: extra.title || "", note: undefined, color: "meta", state: lit ? "active" : extra.dim ? "dim" : "", rows: keys.map((k) => ({ n: k, hot: extra.hotKey === k })) });

export const sqlViews = {
  id: "sql-views",
  tab: "Views & indexes",
  title: "Views save queries; indexes make lookups fast",
  figure: "diagram",
  legend: [["heap", "Table"], ["meta", "View / index"], ["hot", "Rows touched"], ["pool", "Result"]],
  files: {
    source: {
      name: "speed.sql",
      lang: "sql",
      code: `CREATE VIEW engineers AS
  SELECT name, salary FROM employees WHERE dept = 'Eng';

SELECT * FROM engineers WHERE salary > 50;

-- without an index: check every row
SELECT * FROM employees WHERE name = 'Di';

CREATE INDEX idx_emp_name ON employees(name);
SELECT * FROM employees WHERE name = 'Di';   -- index scan`,
    },
  },
  steps: [
    {
      short: "View",
      lines: [1, 2],
      title: "A view is a saved query, not a copy",
      body: "The view stores only the query. Each read runs it against the live table: here it selects the Eng rows.",
      key: "View = named query.",
      state: { grid: [3, 2], height: 420, pgrid: [1, 3], pch: 160, nodes: [{ id: "view", at: [0.2, 0.5], pat: [0.5, 0.5], w: 170, title: "engineers", sub: "view", note: "dept = 'Eng'", color: "meta", state: "active" }, emp({ 0: "hot", 2: "hot", 4: "hot", 1: "dim", 3: "dim" }, [1.6, 0.5], [0.5, 1.7])], edges: [0, 2, 4].map((r) => ({ from: "view", to: `emp@${r}`, color: "hot" })) },
    },
    {
      short: "Query view",
      lines: [4],
      title: "Query it like a table",
      body: "`WHERE salary > 50` is applied on top of the view's own condition: Ada and Cy.",
      key: "Views simplify; they don't speed things up by themselves.",
      state: { grid: [3, 2], height: 420, pgrid: [1, 3.4], pch: 150, nodes: [{ id: "view", at: [0.2, 0.5], pat: [0.5, 0.4], w: 170, title: "engineers", sub: "view", note: "dept = 'Eng'", color: "meta" }, emp({ 0: "hot", 2: "hot", 1: "dim", 3: "dim", 4: "dim" }, [1.2, 0.5], [0.5, 1.5]), { id: "res", at: [2.4, 0.5], pat: [0.5, 2.8], w: 150, title: "result", note: "name · salary", color: "pool", rows: tRows([["Ada", "", 90], ["Cy", "", 60]]) }], edges: [{ from: "emp@0", to: "res@0", color: "hot" }, { from: "emp@2", to: "res@1", color: "hot" }] },
    },
    {
      short: "Seq scan",
      lines: [6, 7],
      title: "No index: every row is checked",
      body: "To find Di the database reads all 5 rows in order (a sequential scan). With 5 million rows that is 5 million checks.",
      key: "No index = full table scan.",
      state: { grid: [3, 2], height: 420, pgrid: [1, 3], pch: 160, nodes: [{ id: "scan", at: [0.2, 0.5], pat: [0.5, 0.5], w: 160, h: 40, label: "checks 5 of 5", mono: true, color: "engine", state: "active" }, emp({ 3: "hot" }, [1.6, 0.5], [0.5, 1.7])], edges: [0, 1, 2, 3, 4].map((r) => ({ from: "scan", to: `emp@${r}`, color: r === 3 ? "hot" : "neutral", flow: r === 3 })) },
    },
    {
      short: "B-tree",
      lines: [9],
      title: "An index is a sorted tree of keys",
      body: "`CREATE INDEX` builds a **B-tree**: the root splits names at Cy, and each leaf points at the table rows. It stays sorted as data changes.",
      key: "Index = sorted keys + pointers to rows.",
      state: { grid: [4, 3], height: 520, pgrid: [2, 4.4], pch: 120, nodes: [bnode("root", [0.05, 1.3], [0.5, 0], ["< Cy  |  ≥ Cy"], true, { title: "root" }), bnode("l1", [1.25, 0.6], [0, 1.1], ["Ada", "Bo"], false, { title: "leaf" }), bnode("l2", [1.25, 1.95], [1, 1.1], ["Cy", "Di", "Eve"], false, { title: "leaf" }), emp({}, [2.75, 1.3], [0.5, 2.9])], edges: [{ from: "root", to: "l1" }, { from: "root", to: "l2" }, { from: "l1@0", to: "emp@0", color: "impl" }, { from: "l1@1", to: "emp@1", color: "impl" }, { from: "l2@0", to: "emp@2", color: "impl" }, { from: "l2@1", to: "emp@3", color: "impl" }, { from: "l2@2", to: "emp@4", color: "impl" }] },
    },
    {
      short: "Index scan",
      lines: [10],
      title: "Lookup: root → leaf → row",
      body: "Di ≥ Cy, so go right at the root, find Di in the leaf, follow its pointer to the one row. Three hops instead of reading every row; on millions of rows still only a handful.",
      key: "Indexed lookup: O(log n).",
      state: { grid: [4, 3], height: 520, pgrid: [2, 4.4], pch: 120, nodes: [bnode("root", [0.05, 1.3], [0.5, 0], ["< Cy  |  ≥ Cy"], true, { title: "root" }), bnode("l1", [1.25, 0.6], [0, 1.1], ["Ada", "Bo"], false, { title: "leaf", dim: true }), bnode("l2", [1.25, 1.95], [1, 1.1], ["Cy", "Di", "Eve"], true, { title: "leaf", hotKey: "Di" }), emp({ 3: "hot", 0: "dim", 1: "dim", 2: "dim", 4: "dim" }, [2.75, 1.3], [0.5, 2.9])], edges: [{ from: "root", to: "l1", dim: true }, { from: "root", to: "l2", color: "hot", flow: true, label: "≥ Cy" }, { from: "l2@1", to: "emp@3", color: "hot", flow: true }] },
    },
  ],
};
