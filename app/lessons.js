import { patStrategy, patFactory, patObserver, patBuilder, patDecorator, patSingleton } from "./tracks/patterns";
import { msGateway, msDiscovery, msBreaker, msSaga, msOutbox } from "./tracks/micro";
import { lldParking, lldLimiter, lldLru } from "./tracks/lld";
import { hldScale, hldShortener, hldCache, hldData } from "./tracks/hld";
import { hashMap, loopsArrays, streams, sqlJoins, sqlViews } from "./tracks/visual";
import { collections, arrayList } from "./tracks/collections";
import { springMaven, springIoc, springBeans, springConfig, springJdbc, springOrm, springLayers, springJpaRepo, springRelations, springConditional, springSecurity, springLogging, springDeps, springTesting, springRequest, springJwt } from "./tracks/spring";
import { hashSet, erasure, executor, deadlock, memoryLeaks, records, optional, sealedTypes } from "./tracks/javaMore";
import { sqlCrud, sqlConstraints, sqlSequences, sqlFilter, sqlAggregates, sqlTransactions, sqlIsolation } from "./tracks/sql";
import { casting, strings, loopsMore, encapsulation, inheritance, overriding, interfaces, generics, functional, lambdas, consoleInput, fileIO } from "./tracks/java";

// Lesson content. Each step is a full snapshot of what the figure shows, so steps can be visited in any order.

/* ---------- Lesson 1: stack, heap, String pool ---------- */

const ada = { id: "s-ada", text: '"Ada"' };
const hi = { id: "s-hi", text: '"Hi"' };
const person = (garbage) => ({ id: "o-person", title: "Person", sub: "#1", fields: [{ t: "String", n: "name", ref: "s-ada" }], garbage });
const main = (...vars) => ({ id: "f-main", name: "main()", vars });
const age = { t: "int", n: "age", v: "25" };
const name = { t: "String", n: "name", ref: "s-ada" };
const p = { t: "Person", n: "p", ref: "o-person" };
const q = { t: "Person", n: "q", ref: "o-person" };

const memory = {
  id: "memory",
  tab: "Stack & heap",
  title: "Where does a variable live?",
  figure: "memory",
  legend: [["stack", "Call stack"], ["heap", "Heap"], ["pool", "String pool"], ["ref", "Reference"]],
  files: {
    source: {
      name: "Main.java",
      code: `public class Main {
  public static void main(String[] args) {
    int age = 25;
    String name = "Ada";
    Person p = new Person("Ada");
    Person q = p;
    greet(q);
  }

  static void greet(Person x) {
    String msg = "Hi";
    System.out.println(msg + ", " + x.name);
  }
}`,
    },
  },
  steps: [
    {
      short: "Call main",
      lines: [2],
      title: "Calling a method pushes a frame",
      body: "The JVM starts by calling `main`. Every method call gets its own **frame** on the call stack: a small box that holds that method's local variables. The frame for `main` is empty for now.",
      key: "One method call = one frame on the stack.",
      state: { frames: [main()], pool: [], objects: [] },
    },
    {
      short: "int",
      lines: [3],
      title: "A primitive lives inside the frame",
      body: "`int age = 25` reserves a slot in the `main` frame and writes the value **25** right into it. No object is created and nothing goes to the heap.",
      key: "Primitives (int, double, boolean…) store the value itself.",
      state: { frames: [main(age)], pool: [], objects: [] },
    },
    {
      short: "String",
      lines: [4],
      title: "A String literal goes to the String pool",
      body: "The text `\"Ada\"` is stored once in the **String pool**, a reserved part of the heap. The variable `name` does not hold the text: it holds a **reference**, an arrow to where the text lives.",
      key: "Object variables hold an arrow, not the object.",
      state: { frames: [main(age, name)], pool: [ada], objects: [] },
    },
    {
      short: "new",
      lines: [5],
      title: "new creates an object on the heap",
      body: "`new Person(\"Ada\")` builds a Person object on the **heap**. Its `name` field reuses the pooled `\"Ada\"`, so both arrows point at the same text. The variable `p` gets an arrow to the new object.",
      key: "`new` always means: make an object on the heap.",
      state: { frames: [main(age, name, p)], pool: [ada], objects: [person()] },
    },
    {
      short: "Copy ref",
      lines: [6],
      title: "Assigning copies the arrow, not the object",
      body: "`Person q = p` copies the reference. There is still **one** Person, now with two arrows pointing at it. Change a field through `q` and `p` sees the change too.",
      key: "Two variables, one object.",
      state: { frames: [main(age, name, p, q)], pool: [ada], objects: [person()] },
    },
    {
      short: "Call greet",
      lines: [7, 10],
      title: "Calling greet pushes a new frame on top",
      body: "`greet(q)` pushes a new frame **on top** of `main`. Only the top frame is running; `main` waits underneath. The parameter `x` receives a copy of the arrow in `q`, so it points at the same Person.",
      key: "The top frame is the method running right now.",
      state: { frames: [main(age, name, p, q), { id: "f-greet", name: "greet(Person x)", vars: [{ t: "Person", n: "x", ref: "o-person" }] }], pool: [ada], objects: [person()] },
    },
    {
      short: "Local",
      lines: [11],
      title: "greet gets its own local variables",
      body: "`msg` lives in the `greet` frame, not in `main`. Its text `\"Hi\"` joins `\"Ada\"` in the String pool. `main` cannot see `msg` at all: each frame has its own variables.",
      key: "Local variables belong to their frame.",
      state: { frames: [main(age, name, p, q), { id: "f-greet", name: "greet(Person x)", vars: [{ t: "Person", n: "x", ref: "o-person" }, { t: "String", n: "msg", ref: "s-hi" }] }], pool: [ada, hi], objects: [person()] },
    },
    {
      short: "Return",
      lines: [13],
      title: "Returning pops the frame",
      body: "When `greet` finishes, its frame is **popped** off the stack, and `x` and `msg` disappear with it. The Person is still on the heap because `p` and `q` in `main` still point at it.",
      key: "Frames vanish on return; heap objects stay while something points at them.",
      state: { frames: [main(age, name, p, q)], pool: [ada, hi], objects: [person()] },
    },
    {
      short: "End",
      lines: [8],
      title: "main returns: the Person becomes garbage",
      body: "`main` returns and the stack is empty. Nothing points at the Person any more, so it is **unreachable**. It still takes up heap space until the garbage collector removes it (see the Garbage collection lesson).",
      key: "No arrows pointing in = garbage.",
      state: { frames: [], pool: [ada, hi], objects: [person(true)] },
    },
  ],
};

/* ---------- Pass by value ---------- */

const pv = {
  ada: { id: "s-ada", text: '"Ada"' },
  bo: { id: "s-bo", text: '"Bo"' },
  cy: { id: "s-cy", text: '"Cy"' },
};
const pvMain = (countHot) => ({ id: "f-main", name: "main()", vars: [{ t: "int", n: "count", v: "1", hot: countHot }, { t: "Person", n: "p", ref: "o-p1" }] });
const p1 = (nameRef, hot) => ({ id: "o-p1", title: "Person", sub: "#1", fields: [{ t: "String", n: "name", ref: nameRef, hot }] });
const change = (c, xRef, hot = {}) => ({ id: "f-change", name: "change(int c, Person x)", vars: [{ t: "int", n: "c", v: c, hot: hot.c }, { t: "Person", n: "x", ref: xRef, hot: hot.x }] });

const passByValue = {
  id: "pass-by-value",
  tab: "Pass by value",
  title: "What does a method really receive?",
  figure: "memory",
  legend: [["stack", "Call stack"], ["heap", "Heap"], ["pool", "String pool"], ["hot", "Just changed"], ["ref", "Reference"]],
  files: {
    source: {
      name: "Main.java",
      code: `public static void main(String[] args) {
  int count = 1;
  Person p = new Person("Ada");
  change(count, p);
  // count is still 1, but p.name is now "Bo"
}

static void change(int c, Person x) {
  c = 99;
  x.name = "Bo";
  x = new Person("Cy");
}`,
    },
  },
  steps: [
    {
      short: "Setup",
      lines: [2, 3],
      title: "Two variables in main",
      body: "`count` holds the value **1**. `p` holds an arrow to a Person whose `name` points at `\"Ada\"` in the String pool.",
      key: "Watch what a method can and cannot change.",
      state: { frames: [pvMain()], pool: [pv.ada], objects: [p1("s-ada")] },
    },
    {
      short: "Call",
      lines: [4, 8],
      title: "Arguments are copied into the new frame",
      body: "`change(count, p)` pushes a frame. Java copies each argument: `c` gets a copy of the **value** 1, and `x` gets a copy of the **arrow** in `p`. So `x` and `p` point at the same Person.",
      key: "Java is always pass-by-value. For objects, the value copied is the reference.",
      state: { frames: [pvMain(), change("1", "o-p1", { c: true, x: true })], pool: [pv.ada], objects: [p1("s-ada")] },
    },
    {
      short: "c = 99",
      lines: [9],
      title: "Changing a primitive parameter stays local",
      body: "`c = 99` overwrites the copy in `change`'s frame. `count` in `main` is a different slot, so it still says **1**.",
      key: "Reassigning a primitive parameter never affects the caller.",
      state: { frames: [pvMain(), change("99", "o-p1", { c: true })], pool: [pv.ada], objects: [p1("s-ada")] },
    },
    {
      short: "x.name",
      lines: [10],
      title: "Changing the object is visible to the caller",
      body: "`x.name = \"Bo\"` follows the arrow to the shared Person and changes its field. `p` points at that same object, so `main` will see **\"Bo\"** too.",
      key: "Through a copied arrow you can change the object it points at.",
      state: { frames: [pvMain(), change("99", "o-p1")], pool: [pv.ada, pv.bo], objects: [p1("s-bo", true)] },
    },
    {
      short: "x = new",
      lines: [11],
      title: "Reassigning the parameter only moves the copy",
      body: "`x = new Person(\"Cy\")` creates a second Person and swings only `x` over to it. `p` in `main` still points at the first Person.",
      key: "Reassigning a reference parameter never changes the caller's variable.",
      state: { frames: [pvMain(), change("99", "o-p2", { x: true })], pool: [pv.ada, pv.bo, pv.cy], objects: [p1("s-bo"), { id: "o-p2", title: "Person", sub: "#2", fields: [{ t: "String", n: "name", ref: "s-cy" }] }] },
    },
    {
      short: "Return",
      lines: [5],
      title: "Back in main: count is 1, name is \"Bo\"",
      body: "The `change` frame is popped. `count` is untouched, the Person that `p` points at now says \"Bo\", and Person #2 has no arrows left, so it is garbage.",
      key: "Values are copied in; only changes made to shared objects come back out.",
      state: { frames: [pvMain()], pool: [pv.ada, pv.bo, pv.cy], objects: [p1("s-bo"), { id: "o-p2", title: "Person", sub: "#2", fields: [{ t: "String", n: "name", ref: "s-cy" }], garbage: true }] },
    },
  ],
};

/* ---------- Recursion ---------- */

const fact = (n, ret) => ({ id: `f-fact${n}`, name: `factorial(${n})`, vars: [{ t: "int", n: "n", v: String(n) }, ...(ret ? [{ t: "", n: "returns", v: ret, hot: true }] : [])] });
const recMain = (result, hot) => ({ id: "f-main", name: "main()", vars: [{ t: "int", n: "result", v: result, hot }] });

const recursion = {
  id: "recursion",
  tab: "Recursion",
  title: "Recursion: a method that calls itself",
  figure: "memory",
  legend: [["stack", "Call stack"], ["hot", "Value just set"]],
  files: {
    source: {
      name: "Factorial.java",
      code: `public static void main(String[] args) {
  int result = factorial(3);
  System.out.println(result);   // 6
}

static int factorial(int n) {
  if (n == 1) return 1;
  return n * factorial(n - 1);
}`,
    },
  },
  steps: [
    {
      short: "factorial(3)",
      lines: [2, 6],
      title: "main calls factorial(3)",
      body: "A new frame is pushed with its own `n` = **3**. `result` in `main` has no value yet: it is waiting for the call to return.",
      key: "Each call gets a fresh frame with its own copy of n.",
      state: { frames: [recMain("?"), fact(3)], objects: [] },
    },
    {
      short: "factorial(2)",
      lines: [8],
      title: "factorial(3) calls factorial(2)",
      body: "`n` is not 1, so the method calls **itself** with `n - 1`. Another frame goes on top. `factorial(3)` pauses halfway through `3 * …`.",
      key: "The same method can have several frames on the stack at once.",
      state: { frames: [recMain("?"), fact(3), fact(2)], objects: [] },
    },
    {
      short: "factorial(1)",
      lines: [8],
      title: "…and factorial(2) calls factorial(1)",
      body: "Now there are three `factorial` frames, each with a different `n`. Only the top one is running.",
      key: "Without a base case this would keep going until StackOverflowError.",
      state: { frames: [recMain("?"), fact(3), fact(2), fact(1)], objects: [] },
    },
    {
      short: "Base case",
      lines: [7],
      title: "The base case returns 1",
      body: "`n == 1` is true, so `factorial(1)` returns **1** without calling anything. This is where the stack stops growing and starts to unwind.",
      key: "The base case is what stops recursion.",
      state: { frames: [recMain("?"), fact(3), fact(2), fact(1, "1")], objects: [] },
    },
    {
      short: "2 × 1",
      lines: [8],
      title: "Pop: factorial(2) finishes 2 × 1",
      body: "The top frame is popped and its 1 is handed down. `factorial(2)` resumes, computes `2 * 1` and returns **2**.",
      key: "Each frame finishes in reverse order: last in, first out.",
      state: { frames: [recMain("?"), fact(3), fact(2, "2")], objects: [] },
    },
    {
      short: "3 × 2",
      lines: [8],
      title: "Pop: factorial(3) finishes 3 × 2",
      body: "`factorial(3)` gets 2 back, computes `3 * 2` and returns **6**.",
      key: "Results flow back down the stack.",
      state: { frames: [recMain("?"), fact(3, "6")], objects: [] },
    },
    {
      short: "result",
      lines: [2, 3],
      title: "main receives 6",
      body: "The last `factorial` frame is popped and `result` finally gets **6**. The stack is back to just `main`. The heap was never used: everything here was primitives.",
      key: "Recursion = push frames on the way in, pop them on the way out.",
      state: { frames: [recMain("6", true)], objects: [] },
    },
  ],
};

/* ---------- Lesson 2: from .java to running code ---------- */

const jvm = {
  id: "jvm",
  tab: "Inside the JVM",
  title: "From .java to running code",
  figure: "pipeline",
  legend: [["src", "Your files"], ["meta", "Class loading"], ["heap", "Memory areas"], ["engine", "Execution"]],
  files: {
    source: {
      name: "Main.java",
      code: `public class Main {
  public static void main(String[] args) {
    int age = 25;
    String name = "Ada";
    Person p = new Person("Ada");
    Person q = p;
    greet(q);
  }
}`,
    },
    bytecode: {
      name: "Main.class (javap -c)",
      code: `public static void main(String[]);
  Code:
     0: bipush        25
     2: istore_1          // age = 25
     3: ldc           "Ada"
     5: astore_2          // name = "Ada"
     6: new           Person
     9: dup
    10: ldc           "Ada"
    12: invokespecial Person.<init>
    15: astore_3          // p = new Person(...)
    16: aload_3
    17: astore        4   // q = p
    19: aload         4
    21: invokestatic  greet
    24: return`,
    },
  },
  steps: [
    {
      short: "Source",
      lines: [],
      title: "You write Main.java",
      body: "Your program starts as plain text in `Main.java`. The computer cannot run this text directly; it has to be translated first.",
      key: "Source code is for humans.",
      state: { show: ["java"], lit: ["java"], flow: [] },
    },
    {
      short: "javac",
      file: "bytecode",
      lines: [3, 4, 5, 6],
      title: "javac compiles it to bytecode",
      body: "`javac Main.java` produces `Main.class`, full of **bytecode**: small instructions like `bipush 25` and `istore_1` (\"store into local slot 1\"). Bytecode is the same on Windows, Linux and macOS.",
      key: "Write once, run anywhere: every OS has its own JVM that reads the same bytecode.",
      state: { show: ["java", "javac", "class"], lit: ["javac", "class"], flow: ["e-java", "e-javac"] },
    },
    {
      short: "Loader",
      file: "bytecode",
      lines: [1],
      title: "The class loader brings classes in",
      body: "`java Main` starts the JVM. The **class loader** finds `Main.class` and every class it uses (`Person`, `String`…), checks the bytecode is safe, and places class information, static fields and method code in the **method area**.",
      key: "Classes are loaded lazily, the first time they are needed.",
      state: { show: ["java", "javac", "class", "loader", "rt", "method"], lit: ["loader", "method"], flow: ["e-class", "e-loader"] },
    },
    {
      short: "Memory",
      file: "bytecode",
      lines: [3, 4, 6],
      title: "The runtime memory areas",
      body: "While running, the JVM uses the **heap** for objects (shared by all threads) and one **stack** per thread for frames, plus a **program counter** pointing at the current bytecode instruction. The next lessons zoom into the stack and the heap.",
      key: "Heap and method area are shared; each thread has its own stack.",
      state: { show: ["java", "javac", "class", "loader", "rt", "method", "heap", "stack"], lit: ["heap", "stack"], flow: [] },
    },
    {
      short: "Engine",
      file: "bytecode",
      lines: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
      title: "The execution engine runs the bytecode",
      body: "The **interpreter** starts running bytecode immediately, one instruction at a time. Methods that run often get compiled by the **JIT compiler** into native machine code, which the CPU runs much faster.",
      key: "Java starts fast (interpreter) and gets faster as it runs (JIT).",
      state: { show: ["java", "javac", "class", "loader", "rt", "method", "heap", "stack", "engine", "cpu"], lit: ["engine", "cpu"], flow: ["e-method", "e-stack", "e-cpu"] },
    },
  ],
};

/* ---------- Lesson 3: heap generations and the GC ---------- */

const order = (i, region, extra = {}) => ({ id: `o${i}`, title: `Order ${i}`, region, ...extra });

const gc = {
  id: "gc",
  tab: "Garbage collection",
  title: "Inside the heap: the garbage collector",
  figure: "generations",
  legend: [["stack", "GC roots (stack)"], ["heap", "Live object"], ["dead", "Unreachable"], ["ref", "Reference"]],
  files: {
    source: {
      name: "Orders.java",
      code: `Order keep1 = new Order(1);
Order temp  = new Order(2);
temp = new Order(3);   // Order 2 is now unreachable
Order keep2 = new Order(4);
temp = null;           // Order 3 too

// ... Eden fills up: minor GC
// ... many GCs later: promotion`,
    },
  },
  steps: [
    {
      short: "Eden",
      lines: [1],
      title: "Every new object starts in Eden",
      body: "The heap is split by object age. `new` puts objects in **Eden**, part of the young generation. Allocating there is very cheap: the JVM just bumps a pointer.",
      key: "New objects are born in Eden.",
      state: { roots: [{ n: "keep1", ref: "o1" }], objects: [order(1, "eden")] },
    },
    {
      short: "Unreachable",
      lines: [2, 3],
      title: "Reassigning a variable drops an object",
      body: "`temp` first points at Order 2, then is pointed at Order 3. Nothing points at Order 2 any more: it is **unreachable**, but it still occupies Eden until the collector runs.",
      key: "The GC starts from the stack (the roots) and follows arrows.",
      state: { roots: [{ n: "keep1", ref: "o1" }, { n: "temp", ref: "o3" }], objects: [order(1, "eden"), order(2, "eden", { garbage: true }), order(3, "eden")] },
    },
    {
      short: "More",
      lines: [4, 5],
      title: "Most objects die young",
      body: "Order 4 is kept by `keep2`. Setting `temp = null` cuts the last arrow to Order 3. Half of Eden is now garbage, which is typical: most objects are short-lived.",
      key: "Unreachable objects cost memory until a GC.",
      state: { roots: [{ n: "keep1", ref: "o1" }, { n: "temp", v: "null" }, { n: "keep2", ref: "o4" }], objects: [order(1, "eden"), order(2, "eden", { garbage: true }), order(3, "eden", { garbage: true }), order(4, "eden")] },
    },
    {
      short: "Minor GC",
      lines: [7],
      title: "Minor GC copies the survivors",
      body: "When Eden fills up, a **minor GC** follows the arrows from the roots, copies the reachable objects (Order 1 and Order 4) to a **Survivor** space, and wipes Eden in one go. The garbage is never even touched.",
      key: "Copying the few live objects is cheaper than deleting the many dead ones.",
      state: { roots: [{ n: "keep1", ref: "o1" }, { n: "temp", v: "null" }, { n: "keep2", ref: "o4" }], objects: [order(1, "survivor", { sub: "age 1" }), order(4, "survivor", { sub: "age 1" })] },
    },
    {
      short: "Promote",
      lines: [8],
      title: "Long-lived objects move to the old generation",
      body: "Each minor GC an object survives raises its age. Past a threshold (often 15) it is **promoted** to the **old generation**, which fills slowly and is cleaned by a rarer, slower major GC.",
      key: "Young gen: frequent, fast GCs. Old gen: rare, slower GCs.",
      state: { roots: [{ n: "keep1", ref: "o1" }, { n: "temp", v: "null" }, { n: "keep2", ref: "o4" }], objects: [order(1, "old", { sub: "age 15" }), order(4, "old", { sub: "age 15" })] },
    },
  ],
};

/* ---------- Exceptions ---------- */

const exObjs = (garbage) => [
  { id: "o-msg", title: '"/ by zero"', sub: garbage ? "unreachable" : "String", fields: [], garbage },
  { id: "o-ex", title: "ArithmeticException", sub: garbage ? "unreachable" : "", fields: [{ t: "String", n: "message", ref: "o-msg" }], garbage },
];
const exMain = (vars) => ({ id: "f-main", name: "main()", vars });
const tryRow = { t: "catch", n: "ArithmeticException" };
const report = (extra = [], status) => ({ id: "f-report", name: "report(10, 0)", status, vars: [{ t: "int", n: "total", v: "10" }, { t: "int", n: "count", v: "0" }, ...extra] });
const average = (extra = [], status) => ({ id: "f-average", name: "average(10, 0)", status, vars: [{ t: "int", n: "total", v: "10" }, { t: "int", n: "count", v: "0" }, ...extra] });
const throwing = { t: "", n: "throws", ref: "o-ex", hot: true };

const exceptions = {
  id: "exceptions",
  tab: "Exceptions",
  title: "Exceptions unwind the call stack",
  figure: "memory",
  legend: [["stack", "Call stack"], ["dead", "Throwing"], ["heap", "Heap"], ["hot", "Just changed"], ["ref", "Reference"]],
  files: {
    source: {
      name: "Divide.java",
      code: `public static void main(String[] args) {
  try {
    report(10, 0);
  } catch (ArithmeticException e) {
    System.out.println("Caught: " + e.getMessage());
  }
  System.out.println("Program continues");
}

static void report(int total, int count) {
  int avg = average(total, count);
  System.out.println(avg);
}

static int average(int total, int count) {
  return total / count;   // count is 0!
}`,
    },
  },
  steps: [
    {
      short: "try",
      lines: [2, 3, 10],
      title: "main sets up a catch, then calls report",
      body: "Entering the `try` block registers a **handler**: if an `ArithmeticException` escapes from anything called inside it, jump to the `catch`. Then `report(10, 0)` pushes its frame.",
      key: "A try/catch is a safety net attached to a frame.",
      state: { frames: [exMain([tryRow]), report()], objects: [] },
    },
    {
      short: "average",
      lines: [11, 15],
      title: "report calls average",
      body: "A third frame goes on top. Nothing has gone wrong yet: `count` is 0, but no one has divided by it.",
      key: "Exceptions happen at a specific line in a specific frame.",
      state: { frames: [exMain([tryRow]), report(), average()], objects: [] },
    },
    {
      short: "throw",
      lines: [16],
      title: "10 / 0 throws an exception object",
      body: "Integer division by zero is impossible, so the JVM creates an **ArithmeticException object** on the heap, with the message `\"/ by zero\"`, and **throws** it. Normal execution of `average` stops right here.",
      key: "An exception is an ordinary object, created with new like any other.",
      state: { frames: [exMain([tryRow]), report(), average([throwing], "throwing")], objects: exObjs() },
    },
    {
      short: "Unwind",
      lines: [11],
      title: "No catch in average: its frame is popped",
      body: "`average` has no `catch`, so the JVM **pops** its frame and hands the exception to the caller. `report` was waiting for a return value at line 11; it gets the exception instead.",
      key: "Unhandled exceptions travel down the stack, one frame at a time.",
      state: { frames: [exMain([tryRow]), report([throwing], "throwing")], objects: exObjs() },
    },
    {
      short: "Caught",
      lines: [4, 5],
      title: "main's catch matches: e points at the exception",
      body: "`report` has no `catch` either, so its frame is popped too and line 12 never runs. `main` has a matching handler: the exception is stored in `e` and the `catch` block prints `Caught: / by zero`.",
      key: "The first frame with a matching catch stops the unwinding.",
      state: { frames: [exMain([{ t: "ArithmeticException", n: "e", ref: "o-ex", hot: true }])], objects: exObjs() },
    },
    {
      short: "Continue",
      lines: [7],
      title: "The program carries on",
      body: "After the `catch` block, `e` goes out of scope and the exception object becomes garbage. `main` continues normally. Without the try/catch, `main` would have been popped as well and the program would crash with a stack trace.",
      key: "A stack trace is a printout of exactly these frames.",
      state: { frames: [exMain([])], objects: exObjs(true) },
    },
  ],
};

/* ---------- Threads ---------- */

const counter = (count, { hot, sub } = {}) => ({ id: "o-counter", title: "Counter", sub, fields: [{ t: "int", n: "count", v: count, hot }] });
const threadObj = { id: "o-thread", title: "Thread", sub: "t", fields: [] };
const mainT = (withT, ...more) => [{ id: "f-main", name: "main()", vars: [{ t: "Counter", n: "c", ref: "o-counter" }, ...(withT ? [{ t: "Thread", n: "t", ref: "o-thread" }] : [])] }, ...more];
const runT = (...more) => [{ id: "f-run", name: "run()  lambda", vars: [{ t: "Counter", n: "c", ref: "o-counter" }] }, ...more];
const inc = (id, tmp, { hot, status } = {}) => ({ id, name: "increment()", status, vars: [{ t: "Counter", n: "this", ref: "o-counter" }, ...(tmp != null ? [{ t: "int", n: "tmp", v: tmp, hot }] : [])] });

const threads = {
  id: "threads",
  tab: "Threads",
  title: "Threads: one stack each, one shared heap",
  figure: "memory",
  legend: [["stack", "Call stack (per thread)"], ["meta", "Blocked"], ["heap", "Shared heap"], ["hot", "Just changed"], ["ref", "Reference"]],
  files: {
    source: {
      name: "Race.java",
      code: `Counter c = new Counter();
Thread t = new Thread(() -> c.increment());
t.start();
c.increment();
t.join();
System.out.println(c.count);   // 2? sometimes 1!

class Counter {
  int count = 0;
  void increment() {             // fix: synchronized void increment()
    int tmp = count;   // read
    count = tmp + 1;   // write
  }
}`,
    },
  },
  steps: [
    {
      short: "One thread",
      lines: [1],
      title: "Every program starts with one thread",
      body: "The **main thread** runs `main` on its own call stack. `c` points at a Counter on the heap with `count` = 0.",
      key: "A thread = an independent path of execution with its own stack.",
      state: { threads: [{ id: "main", frames: mainT(false) }], objects: [counter("0")] },
    },
    {
      short: "start()",
      lines: [2, 3],
      title: "t.start() creates a second stack",
      body: "`new Thread(...)` is just an object on the heap. `t.start()` gives it a **brand-new call stack** that runs the lambda. Both stacks now point at the **same** Counter: stacks are private, the heap is shared.",
      key: "Each thread has its own stack; all threads share one heap.",
      state: { threads: [{ id: "main", frames: mainT(true) }, { id: "t", frames: runT() }], objects: [counter("0"), threadObj] },
    },
    {
      short: "Both read",
      lines: [4, 11],
      title: "Both threads call increment() at the same time",
      body: "Each thread pushes its own `increment()` frame, with `this` pointing at the shared Counter. Both read `count` into their own local `tmp`, and **both see 0**.",
      key: "Local variables are safe: each thread has its own copy.",
      state: { threads: [{ id: "main", frames: mainT(true, inc("f-inc-main", "0", { hot: true })) }, { id: "t", frames: runT(inc("f-inc-t", "0", { hot: true })) }], objects: [counter("0"), threadObj] },
    },
    {
      short: "Both write",
      lines: [12],
      title: "Both write 1: one increment is lost",
      body: "Each thread writes `tmp + 1` = **1** into the shared field. Two increments ran, but `count` is 1, not 2. This is a **race condition**: the result depends on timing.",
      key: "Shared, changing data on the heap is where threads collide.",
      state: { threads: [{ id: "main", frames: mainT(true, inc("f-inc-main", "0")) }, { id: "t", frames: runT(inc("f-inc-t", "0")) }], objects: [counter("1", { hot: true, sub: "should be 2" }), threadObj] },
    },
    {
      short: "Lock",
      lines: [10],
      title: "synchronized: one thread at a time",
      body: "Mark the method `synchronized`. Now a thread must hold the Counter's **lock** to run `increment()`. Main gets it first; thread t is **blocked** at the door and has not read anything yet.",
      key: "A lock turns read-then-write into one indivisible step.",
      state: { threads: [{ id: "main", frames: mainT(true, inc("f-inc-main", "0", { hot: true })) }, { id: "t", frames: runT(inc("f-inc-t", null, { status: "blocked" })) }], objects: [counter("0", { sub: "locked by main" }), threadObj] },
    },
    {
      short: "Release",
      lines: [11, 12],
      title: "Main finishes, t gets the lock",
      body: "Main writes 1 and returns, releasing the lock. Only then does t enter: it reads **1**, writes **2**, and returns.",
      key: "With the lock, count ends at 2 every time.",
      state: { threads: [{ id: "main", frames: mainT(true) }, { id: "t", frames: runT(inc("f-inc-t", "1", { hot: true })) }], objects: [counter("2", { hot: true, sub: "locked by t" }), threadObj] },
    },
    {
      short: "join()",
      lines: [5, 6],
      title: "join() waits for t to finish",
      body: "Thread t's stack empties and the thread ends. `t.join()` makes main wait for that moment before printing, so it reliably prints **2**.",
      key: "join() = wait here until that thread is done.",
      state: { threads: [{ id: "main", frames: mainT(true) }, { id: "t", frames: [], done: true }], objects: [counter("2"), threadObj] },
    },
  ],
};

/* ---------- Conditions & switch ---------- */

const userNull = { t: "User", n: "user", v: "null" };
const condMain = (...vars) => ({ id: "f-main", name: "main()", vars: [userNull, ...vars] });

const conditions = {
  id: "conditions",
  tab: "Conditions & switch",
  title: "Conditions: what actually gets evaluated",
  figure: "memory",
  legend: [["stack", "Call stack"], ["muted", "Never called"], ["pool", "String pool"], ["hot", "Just evaluated"], ["ref", "Reference"]],
  files: {
    source: {
      name: "Access.java",
      code: `public static void main(String[] args) {
  User user = null;
  if (user != null && user.isActive()) {
    System.out.println("Welcome back");
  }
  String role = (user == null) ? "guest" : user.role;
  String label = switch (role) {
    case "admin" -> "Full access";
    case "guest" -> {
      yield "Read only";
    }
    default -> "No access";
  };
}`,
    },
  },
  steps: [
    {
      short: "null",
      lines: [2],
      title: "A reference can point at nothing",
      body: "`user` is a reference variable holding **null**: no arrow, no object. Calling a method on it, like `user.isActive()`, would throw a `NullPointerException`.",
      key: "null = a reference with no object behind it.",
      state: { frames: [condMain()], pool: [], objects: [] },
    },
    {
      short: "Left side",
      lines: [3],
      title: "&& evaluates the left side first",
      body: "Java evaluates `user != null` first and gets **false**. The result is a temporary boolean; the figure shows it as a slot so you can see it.",
      key: "Conditions are evaluated left to right.",
      state: { frames: [condMain({ t: "boolean", n: "user != null", v: "false", hot: true })], pool: [], objects: [] },
    },
    {
      short: "Short-circuit",
      lines: [3],
      title: "Short-circuit: the right side never runs",
      body: "`false && anything` is false, so Java **skips** `user.isActive()` entirely. No frame is pushed, so there is no NullPointerException. With a single `&` both sides would run and the program would crash.",
      key: "&& stops at the first false; || stops at the first true.",
      state: { frames: [condMain({ t: "boolean", n: "user != null", v: "false" }), { id: "f-skip", name: "isActive()", status: "never called", vars: [] }], pool: [], objects: [] },
    },
    {
      short: "Ternary",
      lines: [6],
      title: "The ternary picks one of two values",
      body: "`(user == null) ? \"guest\" : user.role` is a compact if/else that produces a value. The condition is true, so `role` gets an arrow to **\"guest\"** in the String pool, and `user.role` is never evaluated.",
      key: "condition ? valueIfTrue : valueIfFalse",
      state: { frames: [condMain({ t: "String", n: "role", ref: "s-guest", hot: true })], pool: [{ id: "s-guest", text: '"guest"' }], objects: [] },
    },
    {
      short: "switch",
      lines: [7, 9, 10],
      title: "The new switch is an expression",
      body: "`switch (role)` compares against each `case` and jumps straight to `\"guest\"`, with no fall-through. Arrow cases (`->`) give a value directly; a block uses **yield** to hand its value back. `label` gets **\"Read only\"**.",
      key: "switch expressions return a value; yield returns it from a block.",
      state: { frames: [condMain({ t: "String", n: "role", ref: "s-guest" }, { t: "String", n: "label", ref: "s-ro", hot: true })], pool: [{ id: "s-guest", text: '"guest"' }, { id: "s-ro", text: '"Read only"' }], objects: [] },
    },
  ],
};

/* ---------- Classes, constructors & this ---------- */

const personObj = (name, age, hot = {}) => ({ id: "o-person", title: "Person", sub: "#1", fields: [{ t: "String", n: "name", ...(name ? { ref: name } : { v: "null" }), hot: hot.name }, { t: "int", n: "age", v: age, hot: hot.age }] });
const ctor = { id: "f-ctor", name: "Person(String, int)", vars: [{ t: "Person", n: "this", ref: "o-person" }, { t: "String", n: "name", ref: "s-ada" }, { t: "int", n: "age", v: "36" }] };

const classes = {
  id: "classes",
  tab: "Classes & constructors",
  title: "Classes, constructors and this",
  figure: "memory",
  legend: [["stack", "Call stack"], ["heap", "Heap"], ["pool", "String pool"], ["hot", "Just changed"], ["ref", "Reference"]],
  files: {
    source: {
      name: "Person.java",
      code: `class Person {
  String name;
  int age;

  Person(String name, int age) {
    this.name = name;
    this.age = age;
  }
}

Person ada = new Person("Ada", 36);`,
    },
  },
  steps: [
    {
      short: "Allocate",
      lines: [11],
      title: "new first allocates an empty object",
      body: "A class is a blueprint: it lists the fields every Person has. `new Person(...)` first reserves space on the heap and fills every field with its **default**: `null` for references, `0` for numbers, `false` for booleans.",
      key: "Fields always start with a default value, never garbage.",
      state: { frames: [{ id: "f-main", name: "main()", vars: [] }], pool: [], objects: [personObj(null, "0")] },
    },
    {
      short: "Constructor",
      lines: [5],
      title: "Then the constructor runs in its own frame",
      body: "The constructor is called like a method. Its frame gets the arguments `name` and `age`, plus a hidden parameter **this**: an arrow to the object being built.",
      key: "this = the object the code is currently working on.",
      state: { frames: [{ id: "f-main", name: "main()", vars: [] }, ctor], pool: [{ id: "s-ada", text: '"Ada"' }], objects: [personObj(null, "0")] },
    },
    {
      short: "this.name",
      lines: [6],
      title: "this.name = name copies into the field",
      body: "There are two things called `name`: the **parameter** in the frame and the **field** in the object. `this.name` means the field, so the parameter's arrow is copied into the object.",
      key: "this.x = the field; plain x = the nearest local variable.",
      state: { frames: [{ id: "f-main", name: "main()", vars: [] }, ctor], pool: [{ id: "s-ada", text: '"Ada"' }], objects: [personObj("s-ada", "0", { name: true })] },
    },
    {
      short: "this.age",
      lines: [7],
      title: "this.age = age copies the number",
      body: "The value **36** is copied from the frame into the object's `age` field.",
      key: "Constructors exist to put the object in a valid starting state.",
      state: { frames: [{ id: "f-main", name: "main()", vars: [] }, ctor], pool: [{ id: "s-ada", text: '"Ada"' }], objects: [personObj("s-ada", "36", { age: true })] },
    },
    {
      short: "Assign",
      lines: [11],
      title: "The finished object's reference lands in ada",
      body: "The constructor frame is popped. Only now does `new` hand back the reference, and `ada` gets its arrow to a fully built Person.",
      key: "new = allocate, run the constructor, return the reference.",
      state: { frames: [{ id: "f-main", name: "main()", vars: [{ t: "Person", n: "ada", ref: "o-person", hot: true }] }], pool: [{ id: "s-ada", text: '"Ada"' }], objects: [personObj("s-ada", "36")] },
    },
  ],
};

/* ---------- static vs instance ---------- */

const counterClass = (total, hot) => ({ id: "c-counter", title: "Counter.class", sub: "static", tone: "meta", fields: [{ t: "int", n: "total", v: total, hot }] });
const ctr = (id, label, mine, hot) => ({ id, title: "Counter", sub: label, fields: [{ t: "int", n: "mine", v: mine, hot }] });
const stMain = (...more) => [{ id: "f-main", name: "main()", vars: [{ t: "Counter", n: "a", ref: "o-a" }, { t: "Counter", n: "b", ref: "o-b" }] }, ...more];

const statics = {
  id: "static",
  tab: "static vs instance",
  title: "static: one copy for the whole class",
  figure: "memory",
  legend: [["stack", "Call stack"], ["meta", "Class (static)"], ["heap", "Objects"], ["hot", "Just changed"], ["ref", "Reference"]],
  files: {
    source: {
      name: "Counter.java",
      code: `class Counter {
  static int total = 0;   // one copy, shared
  int mine = 0;           // one copy per object

  void hit() {
    mine++;
    total++;
  }
}

Counter a = new Counter();
Counter b = new Counter();
a.hit();
b.hit();
b.hit();`,
    },
  },
  steps: [
    {
      short: "Class",
      lines: [1, 2],
      title: "Static fields belong to the class",
      body: "When `Counter` is first used, the JVM loads the class and creates its **static** field `total`, once. It exists even before any Counter object does.",
      key: "static = belongs to the class, not to any object.",
      state: { frames: [{ id: "f-main", name: "main()", vars: [] }], objects: [counterClass("0")] },
    },
    {
      short: "Objects",
      lines: [11, 12],
      title: "Each object gets its own instance fields",
      body: "Two objects, two separate `mine` fields. Neither object contains `total`: there is only the one copy in the class.",
      key: "Instance fields: one per object.",
      state: { frames: stMain(), objects: [counterClass("0"), ctr("o-a", "a", "0"), ctr("o-b", "b", "0")] },
    },
    {
      short: "a.hit()",
      lines: [13, 6, 7],
      title: "a.hit() changes a's field and the shared one",
      body: "`hit()` runs with `this` pointing at `a`. `mine++` changes **a's** field; `total++` changes the class's single shared field.",
      key: "Instance methods get this; static data is reached through the class.",
      state: { frames: stMain({ id: "f-hit", name: "hit()", vars: [{ t: "Counter", n: "this", ref: "o-a" }] }), objects: [counterClass("1", true), ctr("o-a", "a", "1", true), ctr("o-b", "b", "0")] },
    },
    {
      short: "b.hit() ×2",
      lines: [14, 15],
      title: "b.hit() twice: b counts 2, total counts 3",
      body: "Now `this` points at `b`. b's `mine` reaches **2**, while `total` keeps counting every hit from every object: **3**.",
      key: "Use static for data shared by all objects, like a counter or a constant.",
      state: { frames: stMain({ id: "f-hit", name: "hit()", vars: [{ t: "Counter", n: "this", ref: "o-b" }] }), objects: [counterClass("3", true), ctr("o-a", "a", "1"), ctr("o-b", "b", "2", true)] },
    },
    {
      short: "No this",
      lines: [2],
      title: "Static methods have no this",
      body: "A `static` method runs without an object, so it has no `this` and cannot touch `mine`. Add **final** and a static field becomes a constant: `static final int MAX = 10;` can never change.",
      key: "static final = a class-wide constant.",
      state: { frames: stMain(), objects: [counterClass("3"), ctr("o-a", "a", "1"), ctr("o-b", "b", "2")] },
    },
  ],
};

/* ---------- Course outline ----------
   Topics from the study plan, reordered by dependency: each lesson only uses ideas taught before it.
   Strings are planned topics, shown in the sidebar as "Soon". */

export const course = [
  {
    title: "Java fundamentals",
    modules: [
      { title: "How Java runs", lessons: [jvm] },
      { title: "Data & memory", lessons: [memory, passByValue, casting, strings] },
      { title: "Control flow", lessons: [conditions, loopsArrays, loopsMore] },
      { title: "Methods", lessons: [recursion, exceptions] },
    ],
  },
  {
    title: "Object-oriented Java",
    modules: [
      { title: "Classes & objects", lessons: [classes, statics, encapsulation] },
      { title: "Inheritance & polymorphism", lessons: [inheritance, overriding, interfaces] },
    ],
  },
  {
    title: "Advanced Java",
    modules: [
      { title: "Collections & generics", lessons: [collections, arrayList, hashMap, hashSet, generics, erasure] },
      { title: "Functional Java", lessons: [functional, lambdas, streams] },
      { title: "Input & output", lessons: [consoleInput, fileIO] },
      { title: "Memory & concurrency", lessons: [gc, memoryLeaks, threads, executor, deadlock] },
      { title: "Modern Java", lessons: [records, optional, sealedTypes] },
    ],
  },
  {
    title: "SQL with PostgreSQL",
    modules: [
      { title: "Tables & data", lessons: [sqlCrud, sqlConstraints, sqlSequences] },
      { title: "Queries", lessons: [sqlFilter, sqlAggregates, sqlJoins, sqlViews] },
      { title: "Transactions", lessons: [sqlTransactions, sqlIsolation] },
    ],
  },
  {
    title: "Spring Boot",
    modules: [
      { title: "Foundations", lessons: [springMaven, springDeps, springIoc, springBeans, springConfig, springRequest] },
      { title: "Data access", lessons: [springJdbc, springOrm, springLayers, springJpaRepo, springRelations] },
      { title: "Production", lessons: [springConditional, springSecurity, springJwt, springTesting, springLogging] },
    ],
  },
  {
    title: "Design patterns",
    modules: [
      { title: "Creating objects", lessons: [patSingleton, patFactory, patBuilder] },
      { title: "Behaviour & structure", lessons: [patStrategy, patObserver, patDecorator] },
    ],
  },
  {
    title: "Microservices",
    modules: [
      { title: "Communication", lessons: [msGateway, msDiscovery] },
      { title: "Resilience & data", lessons: [msBreaker, msSaga, msOutbox] },
    ],
  },
  {
    title: "Low-level design",
    modules: [{ title: "Classic problems", lessons: [lldParking, lldLimiter, lldLru] }],
  },
  {
    title: "System design (HLD)",
    modules: [
      { title: "Building blocks", lessons: [hldScale, hldCache, hldData] },
      { title: "Case studies", lessons: [hldShortener] },
    ],
  },
];

export const lessons = course.flatMap((t) => t.modules.flatMap((m) => m.lessons.filter((l) => typeof l !== "string")));
