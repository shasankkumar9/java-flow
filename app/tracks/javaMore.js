// Advanced Java: sets, erasure, pools, deadlock, leaks, modern syntax.
import { B, R, e, f, D, S, L } from "./make";

/* ---------- HashSet ---------- */
const set = (entries, lit, hot) => [
  B("set", [0, 0.5], "HashSet", "just wraps a map", "stack", { lit: lit === "set", rows: [R("field", "map", "→")] }),
  B("map", [1.2, 0.5], "HashMap", "keys = your elements", "heap", { lit: lit === "map", w: 200, rows: entries.length ? entries.map((k) => R("key", k, "PRESENT", { hot: k === hot })) : [R("", "(empty)")] }),
  B("p", [2.4, 0.5], "PRESENT", "one shared dummy Object", "pool", { lit: lit === "p", w: 190 }),
];
const setS = (entries, lit, hot, edges = []) => D([3.4, 1.4], set(entries, lit, hot), [e("set", "map"), ...edges]);

export const hashSet = L("hashset", "HashSet internals", "A HashSet is a HashMap that ignores the values",
  [["stack", "HashSet"], ["heap", "Backing HashMap"], ["pool", "Dummy value"]], "Tags.java", "java",
  `Set<String> tags = new HashSet<>();

System.out.println(tags.add("java"));       // true
System.out.println(tags.add("sql"));        // true
System.out.println(tags.add("java"));       // false: already there
System.out.println(tags.contains("sql"));   // true

// Inside the JDK:
// public boolean add(E e) { return map.put(e, PRESENT) == null; }`, [
    S("Wrapper", [1], "The set holds a map", "`new HashSet<>()` creates a **HashMap** and keeps it in a field. Everything a set does is delegated to that map.", "HashSet = HashMap keys.", setS([], "set")),
    S("add", [3, 4], "Elements become keys", "`add(\"java\")` calls `map.put(\"java\", PRESENT)`. The value is the same dummy object for every key, so each element costs one map entry.", "Your element is the key; the value is a placeholder.", setS(["\"java\"", "\"sql\""], "map", "\"sql\"", [f("map", "p", "value")]), ["true", "true"]),
    S("Duplicate", [5, 9], "A duplicate returns false", "`put` returns the **previous** value. For a new key that is `null`, so `add` returns `true`. For `\"java\"` again it returns `PRESENT`, so `add` returns `false` and the set does not grow.", "add() reports whether the set changed.", setS(["\"java\"", "\"sql\""], "map", "\"java\""), ["true", "true", "false"]),
    S("contains", [6], "Lookup is a hash lookup", "`contains` is `map.containsKey`: `hashCode()` picks the bucket and `equals()` confirms the match. That is why both methods must agree for your own classes.", "Override equals and hashCode together.", setS(["\"java\"", "\"sql\""], "map", "\"sql\""), ["true", "true", "false", "true"]),
  ]);

/* ---------- Type erasure ---------- */
const er = (lit, boxT, note) => D([3, 1.3], [
  B("src", [0, 0.15], "Source", "List<String> names", "src", { lit: lit === "src", w: 180 }),
  B("javac", [1, 0.15], "javac", note, "meta", { lit: lit === "javac", w: 170 }),
  B("run", [2, 0.15], "Runtime", boxT, "heap", { lit: lit === "run", w: 180 }),
], [lit === "javac" ? f("src", "javac", "checks") : e("src", "javac"), lit === "run" ? f("javac", "run", "erases") : e("javac", "run")]);

export const erasure = L("type-erasure", "Type erasure", "Generic types exist only until compile time",
  [["src", "What you write"], ["meta", "Compiler"], ["heap", "What the JVM runs"]], "Erasure.java", "java",
  `List<String> names = new ArrayList<>();
List<Integer> ages = new ArrayList<>();

System.out.println(names.getClass() == ages.getClass());   // true

names.add("Ada");
String first = names.get(0);     // compiled as: (String) names.get(0)

List raw = names;                // raw type: the checks are gone
raw.add(42);                     // compiles (with a warning) and runs
String second = names.get(1);    // ClassCastException`, [
    S("Check", [1, 2], "The compiler checks the types", "While compiling, `javac` makes sure only a `String` goes into `names`. `names.add(42)` would be a **compile error**.", "Generics are a compile-time safety net.", er("javac", "ArrayList", "type checks")),
    S("Erase", [4], "Then the type argument is removed", "In the bytecode both lists are plain `ArrayList` holding `Object`. A `<T>` becomes `Object`, or its bound for `<T extends Number>`.", "List<String> and List<Integer> are one class at runtime.", er("run", "ArrayList of Object", "T → Object"), ["true"]),
    S("Casts", [7], "Casts are inserted for you", "Where you read a value, the compiler writes the cast you would have written by hand in old Java.", "get() returns Object; the compiler casts.", er("javac", "(String) get(0)", "adds casts"), ["true"]),
    S("Pollution", [9, 10, 11], "A raw type can poison the list", "The JVM cannot reject `42`, because it no longer knows this list was for strings. The failure appears later, at the inserted cast. This is also why `new T()` and `instanceof List<String>` are not allowed.", "The error shows up where you read, not where you wrote.", er("run", "holds \"Ada\" and 42", "no checks on raw"), ["true", "Exception: ClassCastException"]),
  ]);

/* ---------- Thread pool ---------- */
const pool = (queue, w1, w2, fut, flows = [], lit) => D([3, 2], [
  B("q", [0, 0.5], "Task queue", "waiting", "pool", { lit: lit === "q", w: 160, rows: queue.length ? queue.map((t) => R("", t)) : [R("", "(empty)")] }),
  B("w1", [1.1, 0], "worker-1", w1, "stack", { lit: w1 !== "idle", w: 160 }),
  B("w2", [1.1, 1], "worker-2", w2, "stack", { lit: w2 !== "idle", w: 160 }),
  B("fut", [2.2, 0.5], "Future", fut, "heap", { lit: lit === "fut", ghost: !fut, w: 160 }),
], [["q", "w1"], ["q", "w2"], ["w1", "fut"], ["w2", "fut"]].map(([a, b]) => ({ from: a, to: b, flow: flows.includes(`${a}>${b}`) })));

export const executor = L("executor", "Thread pools & Future", "ExecutorService: a few threads, many tasks",
  [["pool", "Queued work"], ["stack", "Worker threads"], ["heap", "Result handle"]], "Pool.java", "java",
  `ExecutorService pool = Executors.newFixedThreadPool(2);

Future<Integer> a = pool.submit(() -> slowSum(1, 100));
Future<?> b = pool.submit(() -> sendEmail());
Future<?> c = pool.submit(() -> writeReport());

System.out.println("submitted");
System.out.println(a.get());   // blocks until task a is done

pool.shutdown();`, [
    S("Create", [1], "Two threads, created once", "Starting a thread per task is expensive and unbounded. A fixed pool reuses **2** threads and queues the rest.", "Pool size limits concurrency.", pool([], "idle", "idle", "")),
    S("Submit", [3, 4, 5], "submit() returns immediately", "The two idle workers take tasks **a** and **b**. There is no free thread for **c**, so it waits in the queue.", "Submitting is not running.", pool(["task c"], "running a", "running b", "a: not done", ["q>w1", "q>w2"]), ["submitted"]),
    S("get", [8], "get() blocks for the result", "A `Future` is a handle to a value that does not exist yet. `get()` parks the calling thread until it does, and rethrows a task failure as `ExecutionException`.", "Call get() as late as you can.", pool(["task c"], "running a", "running b", "a: waiting…", ["w1>fut"], "fut"), ["submitted"]),
    S("Reuse", [8], "A finished worker picks up the next task", "worker-1 completes **a**, which unblocks `get()`, then takes **c** from the queue. The thread itself never dies between tasks.", "Threads are reused.", pool([], "running c", "running b", "a: 5050", ["q>w1"], "fut"), ["submitted", "5050"]),
    S("Shutdown", [10], "Shut the pool down", "`shutdown()` accepts no new work, finishes what is queued, then ends the threads. Without it the JVM stays alive.", "Always shut down an executor you created.", pool([], "idle", "idle", "a: 5050"), ["submitted", "5050"]),
  ]);

/* ---------- Deadlock ---------- */
const dead = (t1, t2, a, b, edges) => ({ grid: [3, 2], pgrid: [2, 2], pch: 150, edges, nodes: [
  { ...B("t1", [0, 0], "Thread 1", t1, "stack", { lit: true }), pat: [0, 0] },
  { ...B("A", [2, 0], "Lock A", a, a === "free" ? "neutral" : "pool", { lit: a !== "free" }), pat: [1, 0] },
  { ...B("t2", [2, 1], "Thread 2", t2, "meta", { lit: true }), pat: [1, 1] },
  { ...B("B", [0, 1], "Lock B", b, b === "free" ? "neutral" : "pool", { lit: b !== "free" }), pat: [0, 1] },
] });
const holds1 = e("t1", "A"), holds2 = e("t2", "B");
const wants = (from, to, flow) => ({ from, to, flow, color: "dead" });

export const deadlock = L("deadlock", "Deadlock", "Two threads, two locks, a cycle",
  [["stack", "Thread 1"], ["meta", "Thread 2"], ["pool", "Held lock"], ["ref", "Holds"], ["dead", "Waiting for"]], "Transfer.java", "java",
  `// Thread 1                       // Thread 2
synchronized (lockA) {            synchronized (lockB) {
  synchronized (lockB) {            synchronized (lockA) {
    move(a, b);                       move(b, a);
  }                                 }
}                                 }

// Fix: every thread takes lockA first, then lockB.`, [
    S("First lock", [2], "Each thread takes one lock", "Thread 1 gets **A** while Thread 2 gets **B**. So far nothing is wrong.", "Holding one lock is fine.", dead("running", "running", "owned by T1", "owned by T2", [holds1, holds2])),
    S("T1 waits", [3], "Thread 1 asks for B", "B belongs to Thread 2, so Thread 1 blocks. It keeps holding A while it waits.", "A blocked thread keeps its locks.", dead("BLOCKED", "running", "owned by T1", "owned by T2", [holds1, holds2, wants("t1", "B", true)])),
    S("Cycle", [3], "Thread 2 asks for A: deadlock", "Each waits for the lock the other holds. Neither can ever continue, and no exception is thrown. A thread dump (`jstack`) reports it.", "A cycle of waits never resolves.", dead("BLOCKED", "BLOCKED", "owned by T1", "owned by T2", [holds1, holds2, wants("t1", "B"), wants("t2", "A", true)])),
    S("Fix", [8], "Take locks in one global order", "If Thread 2 also asks for **A** first, it simply waits while it holds nothing. Thread 1 finishes, releases both, and Thread 2 proceeds.", "Same lock order everywhere = no cycle.", dead("has both", "waiting for A", "owned by T1", "owned by T1", [holds1, e("t1", "B"), wants("t2", "A", true)])),
  ]);

/* ---------- Memory leaks ---------- */
const leak = (rows, note, req, extra = {}) => D([3, 1.5], [
  B("root", [0, 0.25], "static CACHE", "a GC root", "meta", { lit: extra.root }),
  B("map", [1.1, 0.25], "Map", note, extra.bad ? "dead" : "heap", { lit: true, w: 180, rows }),
  B("obj", [2.3, 0.25], "Report", req, "pool", { ghost: extra.gone, w: 160 }),
], [e("root", "map"), extra.gone ? e("map", "obj", "evicted", { dim: true }) : f("map", "obj", "reference")]);

export const memoryLeaks = L("memory-leaks", "Memory leaks", "A leak is a reference you forgot about",
  [["meta", "GC root"], ["heap", "Collection"], ["pool", "Retained object"], ["dead", "Grows forever"]], "Reports.java", "java",
  `static final Map<Long, Report> CACHE = new HashMap<>();

Report load(long requestId) {
  Report r = build(requestId);        // big object
  CACHE.put(requestId, r);            // never removed
  return r;
}

// Also leaks: listeners you add and never remove,
//             ThreadLocals left set on pooled threads.
// Fix: remove entries, or use a size-bounded cache.`, [
    S("Reachable", [1], "The GC only frees unreachable objects", "A `static` field lives as long as its class does. Everything reachable from it stays alive.", "Reachable = kept.", leak([R("", "(empty)")], "empty", "not built yet", { root: true, gone: true })),
    S("Retain", [4, 5], "Each request adds an entry", "The caller is done with the `Report` when the request ends, but the map still points at it, so the GC must keep it.", "Done with it is not the same as unreferenced.", leak([R("1", "Report")], "1 entry", "request finished")),
    S("Grow", [5], "It only ever grows", "After many requests the heap fills with old reports. GC runs more often, frees little, and the app ends with `OutOfMemoryError`.", "Unbounded collections are the classic leak.", leak([R("1", "Report"), R("2", "Report"), R("3", "Report"), R("…", "100 000 more")], "never shrinks", "all still alive", { bad: true })),
    S("Other forms", [9, 10], "Same bug, other disguises", "Event listeners never unregistered, `ThreadLocal` values left on pool threads, and keys with a broken `hashCode` that can never be found again.", "Ask: who still points at it?", leak([R("", "listeners"), R("", "ThreadLocals"), R("", "bad keys")], "anything long-lived", "still reachable", { bad: true })),
    S("Fix", [11], "Give entries a way out", "Remove them when finished, or cap the cache (for example `LinkedHashMap.removeEldestEntry` or Caffeine). A heap dump shows which root is holding the objects.", "Every cache needs an eviction rule.", leak([R("", "max 100 entries")], "bounded", "can be collected", { gone: true })),
  ]);

/* ---------- Modern Java ---------- */
const rec = (lit) => D([3, 1.4], [
  B("decl", [0, 0.2], "record Point", "one line", "src", { lit: lit === 0, rows: [R("int", "x"), R("int", "y")] }),
  B("gen", [1.2, 0.2], "Generated", "by the compiler", "meta", { lit: lit === 1, w: 180, rows: [R("", "constructor"), R("", "x()  y()"), R("", "equals / hashCode"), R("", "toString")] }),
  B("obj", [2.4, 0.2], "p", "immutable value", "heap", { lit: lit === 2, rows: [R("final", "x", "1"), R("final", "y", "2")] }),
], [e("decl", "gen"), e("gen", "obj")]);

export const records = L("records", "Records", "record: a value class in one line",
  [["src", "You write"], ["meta", "Compiler adds"], ["heap", "Object"]], "Point.java", "java",
  `record Point(int x, int y) {}

Point p = new Point(1, 2);
System.out.println(p.x());                          // 1
System.out.println(p);                              // Point[x=1, y=2]
System.out.println(p.equals(new Point(1, 2)));      // true`, [
    S("Declare", [1], "State the data, nothing else", "The header lists the components. A record is `final` and its fields are `private final`.", "Records are for carrying data.", rec(0)),
    S("Generated", [1], "The boilerplate is written for you", "Canonical constructor, one accessor per component (`x()`, not `getX()`), and value-based `equals`, `hashCode` and `toString`.", "No hand-written equals.", rec(1)),
    S("Use", [3, 4, 5, 6], "Compared by value", "Two points with the same components are **equal** even though they are different objects. To change one, create a new record.", "Immutable, equal by content.", rec(2), ["1", "Point[x=1, y=2]", "true"]),
  ]);

const opt = (found, lit) => D([3, 1.2], [
  B("find", [0, 0.1], "findUser(id)", found ? "id 1" : "id 9", "stack", { lit: lit === 0 }),
  B("box", [1.1, 0.1], "Optional<User>", found ? "holds a User" : "empty", found ? "heap" : "dead", { lit: lit === 1, w: 180 }),
  B("out", [2.3, 0.1], "Result", found ? "\"Ada\"" : "\"guest\"", "pool", { lit: lit === 2 }),
], [lit === 1 ? f("find", "box") : e("find", "box"), lit === 2 ? f("box", "out", "map / orElse") : e("box", "out", "map / orElse")]);

export const optional = L("optional", "Optional", "Optional makes “maybe nothing” visible",
  [["stack", "Lookup"], ["heap", "Present"], ["dead", "Empty"], ["pool", "Result"]], "Users.java", "java",
  `Optional<User> findUser(int id) {
  return Optional.ofNullable(db.get(id));
}

String a = findUser(1).map(User::name).orElse("guest");   // "Ada"
String b = findUser(9).map(User::name).orElse("guest");   // "guest"`, [
    S("Return", [1, 2], "The return type warns the caller", "Returning `Optional<User>` says there may be no user. A plain `User` that is sometimes `null` hides that.", "Use it for return values, not fields or parameters.", opt(true, 1)),
    S("Present", [5], "map runs only if there is a value", "For id 1 the box holds a user, so `map` extracts the name and `orElse` returns it.", "Chain instead of null checks.", opt(true, 2)),
    S("Empty", [6], "Empty skips straight to the default", "For id 9 the box is empty: `map` does nothing and `orElse` supplies `\"guest\"`. Calling `get()` here would throw `NoSuchElementException`.", "Prefer orElse / orElseThrow over get().", opt(false, 2)),
  ]);

const seal = (lit) => D([3, 2], [
  B("shape", [0, 0.5], "Shape", "sealed interface", "meta", { lit: lit === "shape" }),
  B("circle", [1.1, 0], "Circle", "record", "heap", { lit: lit === "circle" || lit === "sw" }),
  B("square", [1.1, 1], "Square", "record", "heap", { lit: lit === "square" || lit === "sw" }),
  B("sw", [2.3, 0.5], "switch", "covers every case", "stack", { lit: lit === "sw", ghost: !lit.startsWith("sw") && lit !== "circle", w: 170 }),
], [e("circle", "shape", "permitted"), e("square", "shape", "permitted"), lit === "circle" ? f("circle", "sw") : e("circle", "sw"), e("square", "sw")]);

export const sealedTypes = L("sealed", "Sealed types & switch", "sealed: a closed list of subtypes",
  [["meta", "Sealed parent"], ["heap", "Allowed subtypes"], ["stack", "Exhaustive switch"]], "Shapes.java", "java",
  `sealed interface Shape permits Circle, Square {}
record Circle(double r) implements Shape {}
record Square(double side) implements Shape {}

static double area(Shape s) {
  return switch (s) {                       // Java 21
    case Circle c -> Math.PI * c.r() * c.r();
    case Square q -> q.side() * q.side();
  };                                        // no default needed
}`, [
    S("Seal", [1], "Name who may implement it", "`permits` lists the only allowed subtypes. Any other class trying to implement `Shape` fails to compile.", "The hierarchy is closed.", seal("shape")),
    S("Match", [6, 7], "Switch on the type", "Pattern matching tests the type and binds a typed variable in one go: no `instanceof` plus cast.", "case Circle c gives you c.", seal("circle")),
    S("Exhaustive", [8, 9], "The compiler knows the list is complete", "No `default` is needed. Add a `Triangle` to `permits` and this switch stops compiling until you handle it.", "Missing cases become compile errors.", seal("sw")),
  ]);
