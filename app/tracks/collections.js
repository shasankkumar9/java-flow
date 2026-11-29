// Visual-first rebuilds: each step should be understandable from the figure alone.

/* ---------- The collection hierarchy: the full tree ---------- */

// Layout: depth runs left → right (root, Collection, family interface, middle class, leaf class).
// Rows: siblings 1 unit apart, families separated by an extra 0.7 gap so each family reads as a group.
// [id, kind, column, row, phone row, phone depth]
const TREE = [
  ["Iterable", "i", 0, 3.85, 0, 0],
  ["Collection", "i", 1, 3.85, 1, 1],
  ["List", "i", 2, 1, 2, 2],
  ["ArrayList", "c", 4, 0, 3, 3],
  ["LinkedList", "c", 4, 1, 4, 3],
  ["Vector", "c", 3, 2, 5, 3],
  ["Stack", "c", 4, 2, 6, 4],
  ["Set", "i", 2, 4.2, 7, 2],
  ["HashSet", "c", 3, 3.7, 8, 3],
  ["LinkedHashSet", "c", 4, 3.7, 9, 4],
  ["SortedSet", "i", 3, 4.7, 10, 3],
  ["TreeSet", "c", 4, 4.7, 11, 4],
  ["Queue", "i", 2, 6.9, 12, 2],
  ["PriorityQueue", "c", 4, 6.4, 13, 3],
  ["Deque", "i", 3, 7.4, 14, 3],
  ["ArrayDeque", "c", 4, 7.4, 15, 4],
  ["Map", "i", 0, 10.1, 16.6, 0],
  ["HashMap", "c", 3, 9.1, 17.6, 1],
  ["LinkedHashMap", "c", 4, 9.1, 18.6, 2],
  ["Hashtable", "c", 3, 10.1, 19.6, 1],
  ["SortedMap", "i", 2, 11.1, 20.6, 1],
  ["TreeMap", "c", 4, 11.1, 21.6, 2],
];
// child → parent; same kind = extends, class → interface = implements
const LINKS = [
  ["Collection", "Iterable"], ["List", "Collection"], ["Set", "Collection"], ["Queue", "Collection"],
  ["ArrayList", "List"], ["LinkedList", "List"], ["Vector", "List"], ["Stack", "Vector"],
  ["HashSet", "Set"], ["LinkedHashSet", "HashSet"], ["SortedSet", "Set"], ["TreeSet", "SortedSet"],
  ["PriorityQueue", "Queue"], ["Deque", "Queue"], ["ArrayDeque", "Deque"], ["LinkedList", "Deque"],
  ["HashMap", "Map"], ["LinkedHashMap", "HashMap"], ["Hashtable", "Map"], ["SortedMap", "Map"], ["TreeMap", "SortedMap"],
];
const kindOf = Object.fromEntries(TREE.map((t) => [t[0], t[1]]));

const BRANCH = {
  roots: ["Iterable", "Collection", "Map"],
  list: ["Iterable", "Collection", "List", "ArrayList", "LinkedList", "Vector", "Stack"],
  set: ["Iterable", "Collection", "Set", "HashSet", "LinkedHashSet", "SortedSet", "TreeSet"],
  queue: ["Iterable", "Collection", "Queue", "PriorityQueue", "Deque", "ArrayDeque", "LinkedList"],
  map: ["Map", "HashMap", "LinkedHashMap", "Hashtable", "SortedMap", "TreeMap"],
  all: TREE.map((t) => t[0]),
};

function tree(focus, lit = []) {
  const on = new Set(BRANCH[focus]);
  const nodes = TREE.map(([id, k, col, row, prow, pdepth]) => ({
    id, at: [col, row], pat: [pdepth * 0.3, prow], w: 118, h: 32, label: id,
    color: k === "i" ? "meta" : "heap", state: lit.includes(id) ? "active" : on.has(id) ? "" : "dim",
  }));
  const edges = LINKS.map(([from, to]) => {
    // LinkedList's second parent (Deque) is the exception: dashed, so the main tree reads first
    const second = from === "LinkedList" && to === "Deque";
    return { from, to, elbow: !second, alt: second, color: kindOf[from] === kindOf[to] ? "ref" : "impl", dim: !(on.has(from) && on.has(to)) };
  });
  return { grid: [5, 12.1], height: 700, pgrid: [2.2, 22.6], pch: 46, nodes, edges };
}

export const collections = {
  id: "collections",
  tab: "The collection hierarchy",
  title: "The collection hierarchy, from Iterable down",
  figure: "diagram",
  legend: [["meta", "Interface"], ["heap", "Class"], ["ref", "extends"], ["impl", "implements"]],
  files: {
    source: {
      name: "Collections.java",
      code: `for (String s : names) { }          // anything Iterable

List<String> names  = new ArrayList<>();
Set<String>  tags   = new HashSet<>();
Queue<Task>  jobs   = new ArrayDeque<>();
Deque<Page>  history = new ArrayDeque<>();

Map<String, Integer> ages = new HashMap<>();
for (var e : ages.entrySet()) { }   // Map is not Iterable itself`,
    },
  },
  steps: [
    {
      short: "Roots",
      lines: [1, 8],
      title: "Two roots: Iterable and Map",
      body: "Everything you can loop over descends from **Iterable** → **Collection**. **Map** is a separate root: it stores key → value pairs and is not a Collection. Purple boxes are interfaces (promises), green boxes are classes (implementations).",
      key: "Arrows point from child to parent.",
      state: tree("roots", ["Iterable", "Collection", "Map"]),
    },
    {
      short: "List",
      lines: [3],
      title: "List: ordered, indexed, duplicates allowed",
      body: "**ArrayList** (a growable array, the default choice), **LinkedList** (a chain of nodes) and the old synchronized **Vector**, whose subclass **Stack** is legacy: use ArrayDeque instead.",
      key: "Default to ArrayList.",
      state: tree("list", ["List", "ArrayList"]),
    },
    {
      short: "Set",
      lines: [4],
      title: "Set: no duplicates",
      body: "**HashSet** (fast, no order), **LinkedHashSet** (keeps insertion order) and **TreeSet**, which implements **SortedSet** and keeps elements sorted.",
      key: "HashSet for speed, TreeSet for order.",
      state: tree("set", ["Set", "HashSet"]),
    },
    {
      short: "Queue · Deque",
      lines: [5, 6],
      title: "Queue and Deque: processing order",
      body: "**Queue** hands out elements in order; **PriorityQueue** by priority. **Deque** (double-ended queue) adds both ends, so it works as a queue or a stack. **LinkedList** has two parents: it is both a List and a Deque.",
      key: "ArrayDeque is the go-to queue and stack.",
      state: tree("queue", ["Queue", "Deque", "LinkedList", "ArrayDeque"]),
    },
    {
      short: "Map",
      lines: [8, 9],
      title: "Map: its own family",
      body: "**HashMap** (fast, no order), **LinkedHashMap** (insertion order), **TreeMap** via **SortedMap** (sorted keys) and the legacy synchronized **Hashtable**. Loop over a map with `entrySet()`, `keySet()` or `values()`.",
      key: "HashMap by default.",
      state: tree("map", ["Map", "HashMap"]),
    },
    {
      short: "Whole tree",
      lines: [3, 4, 5, 8],
      title: "Pick the interface, then the class",
      body: "Declare variables with the interface on the left (`List`, `Set`, `Map`) and choose the class once on the right. Swapping implementations later changes one word.",
      key: "Interface on the left, class on the right.",
      state: tree("all", ["List", "ArrayList", "Set", "HashSet", "Map", "HashMap", "Deque", "ArrayDeque"]),
    },
  ],
};

/* ---------- ArrayList internals: a strip of slots ---------- */

const REG = [
  { id: "stack", from: [0, 0], to: [1.05, 3.06], pfrom: [0, 0], pto: [2, 0.95], label: "Stack", color: "stack" },
  { id: "heap", from: [1.08, 0], to: [4, 3.06], pfrom: [0, 1.05], pto: [2, 5.3], label: "Heap", color: "heap" },
];
const frame = { id: "f-main", at: [0.1, 1.4], pat: [0.5, 0], w: 150, title: "main()", color: "stack", state: "active", rows: [{ k: "List", n: "names" }] };
const listObj = (size, cap, hot) => ({ id: "o-list", at: [1.75, 0.38], pat: [0.5, 1.55], w: 190, title: "ArrayList", sub: "#1", color: "heap", rows: [{ k: "int", n: "size", v: String(size), hot }, { k: "Object[]", n: "elementData", v: "→" }] });
const arr = (id, cap, size, at, pat, extra = {}) => ({ id, kind: "array", cap, size, at, pat, title: `Object[${cap}]`, sub: extra.sub || `capacity ${cap}`, color: extra.color || "heap", state: extra.state, hot: extra.hot });
const A4 = (size, extra) => arr("a4", 4, size, [2.35, 1.2], [0.5, 2.6], extra);
const A6 = (size, extra) => arr("a6", 6, size, [2.35, 2.35], [0.5, 3.85], extra);
const el = (name, where, extra = {}) => ({ id: `e-${name}`, in: where, label: name, color: "pool", state: extra.state });
const base = (extra = []) => [frame, ...extra];
const S = (nodes, edges, more = {}) => ({ grid: [4, 3], height: 620, pgrid: [2, 5.3], pch: 120, regions: REG, nodes, edges, ...more });
const toList = { from: "f-main", to: "o-list" };
const data = (arrId) => ({ from: "o-list", to: arrId, label: "elementData" });

export const arrayList = {
  id: "arraylist",
  tab: "ArrayList internals",
  title: "ArrayList: an array that grows itself",
  figure: "diagram",
  legend: [["heap", "Object / array"], ["pool", "Element"], ["hot", "size marker"], ["dead", "Full"]],
  files: {
    source: {
      name: "Names.java",
      code: `List<String> names = new ArrayList<>(4);   // capacity 4

names.add("Ada");
names.add("Bo");  names.add("Cy");  names.add("Di");

names.add("Eve");        // full: grow to 4 + 4/2 = 6

names.get(2);            // jump straight to slot 2

names.add(1, "Al");      // insert: shift right
names.remove(0);         // remove: shift left`,
    },
  },
  steps: [
    {
      short: "Create",
      lines: [1],
      title: "An ArrayList is an object holding an array",
      body: "`names` points to an ArrayList object. Inside it: a `size` counter and `elementData`, a plain array with 4 empty slots. The orange bar marks `size`: slots left of it are in use.",
      key: "ArrayList = array + size.",
      state: S(base([listObj(0, 4), A4(0)]), [toList, data("a4")]),
    },
    {
      short: "add",
      lines: [3],
      title: "add() writes into slot [size]",
      body: "\"Ada\" goes into slot 0 and the size bar moves to 1. No searching: the next free slot is always `size`.",
      key: "add at the end: O(1).",
      state: S(base([listObj(1, 4, true), A4(1, { hot: 0 }), el("Ada", "a4#0")]), [toList, data("a4")]),
    },
    {
      short: "Full",
      lines: [4],
      title: "Four adds later the array is full",
      body: "Bo, Cy and Di fill slots 1 to 3. Now `size == capacity`: there is no free slot left.",
      key: "Arrays never grow in place.",
      state: S(base([listObj(4, 4, true), A4(4, { state: "full", sub: "full", hot: 3 }), ...["Ada", "Bo", "Cy", "Di"].map((n, i) => el(n, `a4#${i}`))]), [toList, data("a4")]),
    },
    {
      short: "Grow",
      lines: [6],
      title: "Full? Make a bigger array and copy everything",
      body: "Adding \"Eve\" triggers a grow: a new array 1.5× the size (6 slots) is allocated and every element is copied across, slot for slot.",
      key: "Growing costs one copy of every element.",
      state: S(base([listObj(4, 4), A4(4, { state: "full", sub: "full" }), A6(4), ...["Ada", "Bo", "Cy", "Di"].map((n, i) => el(`old${n}`, `a4#${i}`, { state: "ghost" })).map((c) => ({ ...c, label: c.label.replace("old", "") })), ...["Ada", "Bo", "Cy", "Di"].map((n, i) => el(n, `a6#${i}`))]),
        [toList, data("a4"), ...[0, 1, 2, 3].map((i) => ({ from: `a4#${i}`, to: `a6#${i}`, color: "hot", flow: true, label: i === 0 ? "copy" : undefined }))]),
    },
    {
      short: "Switch",
      lines: [6],
      title: "Eve goes in; the old array becomes garbage",
      body: "`elementData` now points to the new array, Eve lands in slot 4 and size is 5. Nothing points to the old array any more, so the garbage collector will reclaim it.",
      key: "Capacity 4 → 6 → 9 → 13…: growth is rare.",
      state: S(base([listObj(5, 6, true), A4(4, { state: "dim", sub: "garbage", color: "dead" }), A6(5, { hot: 4 }), ...["Ada", "Bo", "Cy", "Di", "Eve"].map((n, i) => el(n, `a6#${i}`))]), [toList, data("a6")]),
    },
    {
      short: "get(2)",
      lines: [8],
      title: "get(i) jumps directly to slot i",
      body: "Slots sit side by side in memory, so the JVM computes slot 2's address in one step. Slot 2 or slot 2,000,000: same speed.",
      key: "Index access: O(1).",
      output: ["Cy"],
      state: S(base([listObj(5, 6), { id: "get", at: [1.45, 1.2], pat: [0.5, 2.6], w: 150, h: 40, label: "get(2)", mono: true, color: "hot", state: "active" }, A6(5, { hot: 2 }), ...["Ada", "Bo", "Cy", "Di", "Eve"].map((n, i) => el(n, `a6#${i}`, { state: i === 2 ? "active" : "" }))]),
        [toList, data("a6"), { from: "get", to: "a6#2", color: "hot", flow: true }]),
    },
    {
      short: "Insert",
      lines: [10],
      title: "Inserting in the middle shifts everything after it",
      body: "`add(1, \"Al\")` must open a gap: Eve, Di, Cy and Bo each move one slot right (last first), then Al drops into slot 1. Now the array is full again.",
      key: "Insert in the middle: O(n) moves.",
      state: S(base([listObj(6, 6, true), A6(6, { state: "full", sub: "full", hot: 1 }), ...["Ada", "Al", "Bo", "Cy", "Di", "Eve"].map((n, i) => el(n, `a6#${i}`, { state: n === "Al" ? "active" : "" }))]),
        [toList, data("a6"), ...[1, 2, 3, 4].map((i) => ({ from: `a6#${i}`, to: `a6#${i + 1}`, arc: true }))]),
    },
    {
      short: "remove(0)",
      lines: [11],
      title: "Removing from the front shifts everything left",
      body: "`remove(0)` deletes Ada and closes the gap: every later element moves one slot left and the last slot is cleared. With a million elements that is a million moves. For frequent front removals use ArrayDeque.",
      key: "Remove from the front: O(n). From the end: O(1).",
      state: S(base([listObj(5, 6, true), A6(5, { hot: 0 }), ...["Al", "Bo", "Cy", "Di", "Eve"].map((n, i) => el(n, `a6#${i}`))]),
        [toList, data("a6"), ...[1, 2, 3, 4, 5].map((i) => ({ from: `a6#${i}`, to: `a6#${i - 1}`, arc: true }))]),
    },
  ],
};
