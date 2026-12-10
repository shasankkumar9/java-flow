// Java interview questions. Same shape as the frontend bank (app/frontend/schema.js). Plain data, so scripts can import it:
// scripts/verify-java.mjs compiles and runs every example that has `out`.
// Source: "The Ultimate Java Interview Goldmine" (50 questions), answers rewritten; `ref` is its question number, `fix` what it got wrong.

export const TRACKS = [
  { id: "jvm", title: "JVM & memory" },
  { id: "basics", title: "Java basics" },
  { id: "str", title: "Strings" },
  { id: "coll", title: "Collections" },
  { id: "exc", title: "Exceptions & final" },
];

// q(ref, track, id, question, short, { why, code, out, trap, fix, ver, fu: [[question, answer], ...] })
const q = (n, track, id, question, short, { fu, why, ...o }) => ({
  id: `java-${id}`, track, ref: `Q${n}`, src: "pdf", lang: "java", question, short, why: o.ver ? `${why} ${o.ver}` : why, fu: fu.map((f) => f[0]), fa: fu.map((f) => f[1]), ...o,
});

// wraps statements in the usual class and main method
const main = (body) => `public class Main {\n    public static void main(String[] args) {\n${body.split("\n").map((l) => (l ? "        " + l : l)).join("\n")}\n    }\n}`;

export const ITEMS = [
  /* ---------------- JVM & memory ---------------- */
  q(1, "jvm", "compile", "What happens when you compile a Java program?",
    "`javac` turns your **source code** (`.java` files) into **bytecode** (`.class` files). The JVM cannot run source code; bytecode is the form it understands.",
    {
      why: "Bytecode is a middle step that does not depend on the CPU or operating system. You compile once, and any machine with a JVM can run the same `.class` file.",
      code: `// Main.java\n${main(`System.out.println("Hello");`)}\n\n// javac Main.java   ->   Main.class (bytecode)\n// java Main         ->   Hello`,
      out: ["Hello"],
      fu: [
        ["Which errors are caught at compile time?", "Syntax errors, type mismatches, missing symbols and uninitialised local variables. Things like dividing an `int` by zero only fail at run time."],
        ["Can you run a `.java` file without compiling it yourself?", "Yes. Since Java 11, `java Main.java` compiles it in memory and runs it."],
      ],
    }),
  q(2, "jvm", "run", "What happens when you run a Java program?",
    "The JVM loads the `.class` files, checks the bytecode, and executes it by translating it into **machine code** for your CPU, which produces the output.",
    {
      why: "The JVM starts by interpreting the bytecode. Methods that run often are compiled to native code by the **JIT compiler**, which is why Java gets faster after warming up.",
      fu: [
        ["What does the class loader do?", "Finds and loads classes when they are first needed, from the JDK, the classpath or the module path."],
        ["What is the difference between the interpreter and the JIT compiler?", "The interpreter runs bytecode one instruction at a time; the JIT compiles hot code to machine code once and reuses it."],
      ],
    }),
  q(3, "jvm", "jdk-jre-jvm", "What is the difference between JDK, JRE and JVM?",
    "The **JVM** runs bytecode. The **JRE** is the JVM plus the core class libraries (`java.lang`, `java.util`, `java.io`) needed to run programs. The **JDK** is the JRE plus development tools: `javac`, `javadoc`, `jar`, `jdb`.",
    {
      why: "They nest: JDK contains JRE, which contains JVM. To only run a program you need the runtime; to build one you need the JDK.",
      ver: "Since Java 11 there is no separate JRE download from Oracle; `jlink` builds a trimmed runtime instead.",
      fu: [
        ["Is the JVM platform independent?", "No. Each operating system has its own JVM. The bytecode is what is portable."],
        ["Which tool packages classes into one file?", "`jar`, which produces a `.jar` archive."],
      ],
    }),
  q(4, "jvm", "memory-areas", "Which memory areas does the JVM have?",
    "Five: the **heap** (objects and their instance fields, shared by all threads), a **stack** per thread (one frame per method call, holding local variables and references), the **method area** (class metadata, method code and static variables, shared), a **PC register** per thread (the instruction being executed) and the **native method stack** (for methods written in C or C++).",
    {
      why: "Split them by who shares them. Heap and method area are shared, so they need synchronisation; stacks and PC registers belong to one thread, so local variables are automatically thread-safe.",
      code: `class Employee {\n    String name;                          // instance field: heap\n    int age;                              // instance field: heap\n    static String company = "Acme";       // static: method area\n\n    void workHours() {\n        int hours = 8;                    // local: stack\n        System.out.println(hours);\n    }\n}\n\n${main(`Employee e1 = new Employee();     // reference on the stack, object on the heap\ne1.name = "Asha";\nEmployee e2 = new Employee();     // a second, separate object\ne2.name = "Ravi";\ne2.workHours();                   // pushes a new stack frame`)}`,
      out: ["8"],
      trap: "Saying objects live on the stack. The variable holding the reference is on the stack; the object is on the heap.",
      fix: "The PDF calls instance fields 'global variables'. Java has no global variables.",
      ver: "In HotSpot since Java 8 the method area is implemented as Metaspace, and static field values are stored with the Class object on the heap.",
      fu: [
        ["Which error do you get when the stack or the heap is full?", "`StackOverflowError` for the stack, usually from deep recursion; `OutOfMemoryError` for the heap."],
        ["Which of these areas does the garbage collector clean?", "Mainly the heap. Class metadata is freed only when its class loader is unloaded."],
      ],
    }),
  q(17, "jvm", "garbage-collection", "What is garbage collection in Java?",
    "The JVM automatically frees objects that are **no longer reachable** from the running program. Setting the last reference to `null` makes an object *eligible*; the JVM decides when to actually collect it.",
    {
      why: "Reachability starts from roots such as local variables on thread stacks and static fields. Anything not reachable can never be used again, so its memory is safe to reclaim.",
      code: main(`StringBuilder name = new StringBuilder("Asha");\nSystem.out.println(name);\n\nname = null;   // the object is now eligible for collection`),
      out: ["Asha"],
      trap: "Expecting the object to disappear immediately, or relying on `System.gc()`, which is only a request.",
      fu: [
        ["Can Java still have memory leaks?", "Yes: objects that stay reachable but are never used again, such as entries left in a static map."],
        ["What is the generational idea?", "Most objects die young, so new objects are collected often and cheaply, and survivors move to an older generation that is collected less often."],
      ],
    }),

  /* ---------------- Java basics ---------------- */
  q(48, "basics", "main-signature", "Explain each part of public static void main(String[] args).",
    "`main` is where the JVM starts the program. **public**: callable from outside the class. **static**: callable without creating an object. **void**: returns nothing. **String[] args**: the command-line arguments.",
    {
      why: "When the program starts no objects exist yet, so the entry point has to be something the JVM can call on the class itself.",
      code: main(`System.out.println(args.length);   // run with no arguments`),
      out: ["0"],
      ver: "Java 25 also allows a simpler instance `main` with no `public static` and no parameters. Interviews usually expect the classic form.",
      fu: [
        ["How does a program return an exit code if main is void?", "By calling `System.exit(code)`. A normal finish exits with 0."],
        ["Can `String[] args` be written differently?", "Yes: `String... args` is also accepted, and the parameter name can be anything."],
      ],
    }),
  q(49, "basics", "overload-main", "Can a class have more than one main() method?",
    "**Yes**, if the parameter lists differ (overloading). The JVM only starts the program with `main(String[] args)`; the others are ordinary methods.",
    {
      why: "Methods are identified by name plus parameter types, so `main(int)` and `main(String[])` are two different methods.",
      code: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("main(String[])");\n    }\n\n    public static void main(int x) {\n        System.out.println("main(int)");\n    }\n}`,
      out: ["main(String[])"],
      fu: [
        ["How would you run the other main?", "Call it yourself, for example `main(5);` from inside the first one."],
        ["Can two methods differ only by return type?", "No. That is a compile error."],
      ],
    }),
  q(50, "basics", "multiple-main-classes", "Can several classes each have their own main() method?",
    "**Yes.** Each class can have one, and you choose which to run by naming that class: `java A` or `java B`.",
    {
      why: "`main` is only special to the launcher for the class you ask it to run. In the others it is a normal static method.",
      code: `class A {\n    public static void main(String[] args) {\n        System.out.println("Main of A");\n    }\n}\n\nclass B {\n    public static void main(String[] args) {\n        System.out.println("Main of B");\n    }\n}`,
      fu: [
        ["How does a JAR know which one to run?", "The `Main-Class` entry in its manifest."],
        ["Why might a project keep several main methods?", "For small tools or manual checks next to the application's real entry point."],
      ],
    }),
  q(5, "basics", "static-access", "Can a static method access non-static variables?",
    "**Not directly.** A static method belongs to the class, so there is no object whose instance fields it could read. It can use its own local variables, and instance fields through an object reference.",
    {
      why: "Each object has its own copy of an instance field. Without saying which object, the name has no meaning.",
      code: `public class Main {\n    int a = 10;\n\n    public static void main(String[] args) {\n        // System.out.println(a);          // does not compile\n        int b = 20;                         // a local variable is fine\n        System.out.println(b);\n        System.out.println(new Main().a);   // through an object\n    }\n}`,
      out: ["20", "10"],
      fu: [
        ["Can an instance method access static variables?", "Yes. Static members are shared by the class and visible to every instance."],
        ["Can you use `this` in a static method?", "No. There is no current object."],
      ],
    }),
  q(6, "basics", "fully-oop", "Is Java completely object-oriented?",
    "**No.** It has eight **primitive types** (`byte`, `short`, `int`, `long`, `float`, `double`, `char`, `boolean`) that are not objects.",
    {
      why: "Primitives were kept for speed and memory: they hold the value directly, with no object header and no reference to follow.",
      fu: [
        ["What else is not tied to an object?", "Static fields and methods belong to a class, not to any instance."],
        ["How do you treat a primitive as an object?", "Use its wrapper class, for example `Integer` for `int`."],
      ],
    }),
  q(7, "basics", "wrapper-classes", "What are wrapper classes and why do we need them?",
    "Each primitive has a class that holds it as an object: `Byte`, `Short`, `Integer`, `Long`, `Float`, `Double`, `Character`, `Boolean`. They are needed wherever only objects work, such as collections and generics.",
    {
      why: "Generic types are erased to `Object`, and a primitive is not an `Object`. So `ArrayList<int>` is illegal but `ArrayList<Integer>` works.",
      code: `import java.util.ArrayList;\nimport java.util.List;\n\n${main(`List<Integer> numbers = new ArrayList<>();\nnumbers.add(5);\nSystem.out.println(numbers.get(0) + 1);\nSystem.out.println(Integer.parseInt("42"));`)}`,
      out: ["6", "42"],
      fu: [
        ["Can a wrapper be `null`?", "Yes, which is why unboxing one can throw `NullPointerException`."],
        ["Are wrapper objects mutable?", "No. Every change creates a new object."],
      ],
    }),
  q(8, "basics", "boxing", "What are boxing and unboxing?",
    "**Boxing** converts a primitive into its wrapper object; **unboxing** converts it back. Java does both automatically.",
    {
      why: "The compiler inserts `Integer.valueOf(n)` and `obj.intValue()` for you, so the code reads as if primitives and wrappers were the same.",
      code: main(`int num = 10;\nInteger boxed = num;      // boxing\nint back = boxed;         // unboxing\nSystem.out.println(back);\n\nInteger a = 127, b = 127, c = 128, d = 128;\nSystem.out.println(a == b);\nSystem.out.println(c == d);\nSystem.out.println(c.equals(d));`),
      out: ["10", "true", "false", "true"],
      trap: "Comparing wrappers with `==`. Small values (-128 to 127) are cached, so it appears to work until the numbers get bigger. Use `equals`.",
      fu: [
        ["What happens when you unbox `null`?", "A `NullPointerException`."],
        ["Why avoid boxed types in a hot loop?", "Each boxing may allocate an object, which costs memory and garbage collection."],
      ],
    }),
  q(9, "basics", "default-values", "What are the default values of Java's data types?",
    "`byte`, `short`, `int`: `0`. `long`: `0L`. `float`: `0.0f`. `double`: `0.0d`. `char`: `'\\u0000'`. `boolean`: `false`. Any reference, including `String`: `null`.",
    {
      why: "Defaults apply to **fields** (instance and static) and array elements, because the JVM zeroes that memory when it allocates it. Local variables get none.",
      code: `public class Main {\n    static int i;\n    static long l;\n    static double d;\n    static boolean b;\n    static String s;\n\n    public static void main(String[] args) {\n        System.out.println(i);\n        System.out.println(l);\n        System.out.println(d);\n        System.out.println(b);\n        System.out.println(s);\n    }\n}`,
      out: ["0", "0", "0.0", "false", "null"],
      fu: [
        ["What does `new int[3]` contain?", "Three zeros."],
        ["What is the default of an `Integer` field?", "`null`, not 0, because it is a reference."],
      ],
    }),
  q(10, "basics", "uninitialised-local", "What is wrong with printing a local variable that was never assigned?",
    "It **does not compile**: *variable b might not have been initialized*. Local variables have no default value.",
    {
      why: "The compiler checks that every path assigns a local before it is read, which catches the bug before the program runs.",
      code: main(`int b;\nSystem.out.println(b);   // b was never assigned`),
      out: ["Compilation Error"],
      fu: [
        ["Does an instance field need initialising?", "No. It gets a default value."],
        ["Would assigning inside an `if` be enough?", "Only if every path assigns it, for example with an `else` branch."],
      ],
    }),
  q(11, "basics", "break-continue-return", "What is the difference between break, continue and return?",
    "`break` leaves the loop. `continue` skips to the next iteration. `return` leaves the whole method and goes back to the caller.",
    {
      why: "In the example, 2 is skipped by `continue`, the loop ends at 4 because of `break`, and the line after the loop still runs. A `return` in its place would have skipped that too.",
      code: main(`for (int i = 1; i <= 5; i++) {\n    if (i == 2) continue;\n    if (i == 4) break;\n    System.out.println(i);\n}\nSystem.out.println("Hello");`),
      out: ["1", "3", "Hello"],
      fu: [
        ["How do you break out of two nested loops?", "Label the outer loop (`outer:`) and use `break outer;`, or move the loops into a method and `return`."],
        ["What does `break` do inside a `switch`?", "Ends the switch, so execution does not fall through to the next case."],
      ],
    }),
  q(12, "basics", "object-class", "What is the parent class of all classes in Java?",
    "**`Object`**. Every class extends it implicitly, which gives all objects methods such as `equals()`, `hashCode()` and `toString()` that you can override.",
    {
      why: "A single root means any object can be passed, stored or compared through the same basic methods.",
      code: main(`Object o = new StringBuilder("hi");\nSystem.out.println(o);\nSystem.out.println(o instanceof Object);`),
      out: ["hi", "true"],
      fu: [
        ["What does the default `equals` compare?", "References, the same as `==`."],
        ["If you override `equals`, what else must you override?", "`hashCode`, so equal objects have equal hash codes and work in hash-based collections."],
      ],
    }),
  q(13, "basics", "mixed-array", "Can one array hold different data types?",
    "An array holds one declared type. Declaring it as **`Object[]`** lets it hold any object, and primitives are boxed on the way in.",
    {
      why: "Every class is a subtype of `Object`, so every reference fits. You lose type safety and need `instanceof` or a cast to use the items.",
      code: main(`Object[] arr = new Object[3];\narr[0] = 1;          // boxed to Integer\narr[1] = "two";\narr[2] = 3.0;\nfor (Object o : arr) System.out.println(o.getClass().getSimpleName());`),
      out: ["Integer", "String", "Double"],
      fu: [
        ["What happens if you store a String in an `Integer[]` through an `Object[]` variable?", "It compiles but throws `ArrayStoreException` at run time."],
        ["What is a better design than `Object[]`?", "A class or record with named, typed fields."],
      ],
    }),

  /* ---------------- Collections ---------------- */
  q(14, "coll", "hashmap-hashtable", "What is the difference between HashMap and Hashtable?",
    "`HashMap` allows **one null key** and many null values, is **not thread-safe** and is faster. `Hashtable` allows **no nulls**, is thread-safe and slower.",
    {
      why: "`Hashtable` locks the whole table on every method call. It is a legacy class; new code uses `HashMap`, or `ConcurrentHashMap` when threads share it.",
      code: `import java.util.HashMap;\nimport java.util.Hashtable;\n\n${main(`var map = new HashMap<String, String>();\nmap.put(null, null);\nSystem.out.println(map.size());\n\nvar table = new Hashtable<String, String>();\ntry {\n    table.put(null, "x");\n} catch (NullPointerException e) {\n    System.out.println("NPE");\n}`)}`,
      out: ["1", "NPE"],
      fu: [
        ["How do you make a `HashMap` thread-safe?", "Use `ConcurrentHashMap`; `Collections.synchronizedMap` also works but locks the whole map."],
        ["What happens when two keys have the same hash bucket?", "They are chained in that bucket, and a long chain becomes a balanced tree (Java 8 and later)."],
      ],
    }),
  q(15, "coll", "hashmap-linkedhashmap", "What is the difference between HashMap and LinkedHashMap?",
    "`HashMap` guarantees **no order**. `LinkedHashMap` keeps **insertion order**, at the cost of slightly more memory and time. Neither is thread-safe.",
    {
      why: "`LinkedHashMap` is a `HashMap` whose entries are also joined in a doubly linked list, and iteration follows that list.",
      code: `import java.util.LinkedHashMap;\n\n${main(`var map = new LinkedHashMap<String, Integer>();\nmap.put("banana", 2);\nmap.put("apple", 1);\nmap.put("cherry", 3);\nSystem.out.println(map);`)}`,
      out: ["{banana=2, apple=1, cherry=3}"],
      fu: [
        ["Which map keeps keys sorted?", "`TreeMap`."],
        ["How can `LinkedHashMap` make an LRU cache?", "Create it with access order `true` and override `removeEldestEntry`."],
      ],
    }),
  q(16, "coll", "hashmap-concurrenthashmap", "What is the difference between HashMap and ConcurrentHashMap?",
    "`HashMap` is **not thread-safe** and allows one null key and null values. `ConcurrentHashMap` is safe for many threads to read and write at once, and allows **no null** keys or values.",
    {
      why: "It locks only the bucket being updated instead of the whole map. Nulls are banned because `get` returning `null` could not tell 'absent' from 'stored null' while other threads are writing.",
      code: `import java.util.concurrent.ConcurrentHashMap;\n\n${main(`var counts = new ConcurrentHashMap<String, Integer>();\ncounts.merge("a", 1, Integer::sum);\ncounts.merge("a", 1, Integer::sum);\nSystem.out.println(counts.get("a"));`)}`,
      out: ["2"],
      trap: "`if (!map.containsKey(k)) map.put(k, v)` is still a race. Use `putIfAbsent`, `computeIfAbsent` or `merge`.",
      fu: [
        ["What happens if you modify a `HashMap` while iterating it?", "It usually throws `ConcurrentModificationException`; `ConcurrentHashMap` iterators do not."],
        ["Is `size()` exact on a `ConcurrentHashMap`?", "Only as a snapshot; it may already be out of date while other threads write."],
      ],
    }),

  /* ---------------- Strings ---------------- */
  q(18, "str", "string-builder-buffer", "How do String, StringBuilder and StringBuffer differ?",
    "**String** is immutable, so it is thread-safe. **StringBuilder** is mutable and **not** thread-safe. **StringBuffer** is mutable and thread-safe because its methods are synchronized.",
    {
      why: "Mutable means the same object can change; immutable means every change makes a new object. Synchronisation costs time, so `StringBuilder` is the default choice for building text.",
      code: main(`var sb = new StringBuilder();\nfor (int i = 0; i < 3; i++) sb.append(i);\nSystem.out.println(sb.toString());`),
      out: ["012"],
      fu: [
        ["Why is `+=` in a loop slow?", "Each step creates a new String and copies all the earlier characters."],
        ["When would you use `StringBuffer`?", "Rarely: only when several threads really append to the same buffer."],
      ],
    }),
  q(19, "str", "concat-vs-append", "Predict the output: concat on a String, append on a StringBuilder and a StringBuffer.",
    "`Hello`, `HelloWorld`, `HelloWorld`. `concat` returns a **new** String and leaves `s1` unchanged; `append` changes the existing object.",
    {
      why: "`s1` still points at the original `\"Hello\"` because the returned `\"HelloWorld\"` was thrown away. The builder and buffer are mutable, so their own contents changed.",
      code: main(`String s1 = "Hello";\ns1.concat("World");\n\nStringBuilder s2 = new StringBuilder("Hello");\ns2.append("World");\n\nStringBuffer s3 = new StringBuffer("Hello");\ns3.append("World");\n\nSystem.out.println(s1);\nSystem.out.println(s2);\nSystem.out.println(s3);`),
      out: ["Hello", "HelloWorld", "HelloWorld"],
      fu: [
        ["How do you make `s1` become HelloWorld?", "Assign the result: `s1 = s1.concat(\"World\");`"],
        ["Which other String methods return a new object?", "All that appear to change it, such as `toUpperCase`, `trim`, `replace` and `substring`."],
      ],
    }),
  q(20, "str", "concat-reassign", "Predict the output after s1 = s1.concat(\"World\").",
    "`HelloWorld`. The reference `s1` now points to the new String.",
    {
      why: "The original `\"Hello\"` is still unchanged in the pool. Only the variable moved, so immutability is not broken.",
      code: main(`String s1 = "Hello";\ns1 = s1.concat("World");\nSystem.out.println(s1);`),
      out: ["HelloWorld"],
      fu: [
        ["Would `final String s1` allow this?", "No. A `final` variable cannot be reassigned, so it does not compile."],
        ["Is `s1 + \"World\"` different from `concat`?", "The result is the same for non-null Strings, but `+` also accepts `null` and other types."],
      ],
    }),
  q(21, "str", "string-pool", "What is the String constant pool?",
    "A special area **inside the heap** that keeps one shared copy of each String literal. `\"abc\"` comes from the pool; `new String(\"abc\")` creates an extra object on the heap outside it.",
    {
      why: "Programs repeat the same text constantly. Sharing one copy saves memory, and it is safe only because Strings cannot change.",
      code: main(`String a = "java";                // from the pool\nString b = new String("java");    // new object on the heap\nSystem.out.println(a == b);\nSystem.out.println(a == b.intern());   // intern() returns the pooled one`),
      out: ["false", "true"],
      fu: [
        ["What does `intern()` do?", "Returns the pooled copy of the String, adding it to the pool if needed."],
        ["Are Strings built at run time pooled automatically?", "No. Only literals and compile-time constants are."],
      ],
    }),
  q(22, "str", "pool-literals", "Three variables are assigned the literal \"Java\". How many copies exist?",
    "**One**, in the String pool. All three variables point to it and no separate heap object is created.",
    {
      why: "The pool does not store duplicates, so the second and third literal reuse the first.",
      code: main(`String s1 = "Java";\nString s2 = "Java";\nString s3 = "Java";\nSystem.out.println(s1 == s2 && s2 == s3);`),
      out: ["true"],
      fu: [
        ["What about `\"Ja\" + \"va\"`?", "The compiler joins constants, so it is the same pooled String."],
        ["What if one part is a non-final variable?", "The result is built at run time and is a different object."],
      ],
    }),
  q(23, "str", "pool-new", "Three variables are created with new String(\"Java\"). How many copies exist?",
    "**Four**: three separate objects on the heap, plus one in the pool for the literal `\"Java\"`.",
    {
      why: "`new` always creates a new object, even when an equal String already exists. The literal in the brackets is what lives in the pool.",
      code: main(`String s1 = new String("Java");\nString s2 = new String("Java");\nString s3 = new String("Java");\nSystem.out.println(s1 == s2);\nSystem.out.println(s2 == s3);\nSystem.out.println(s1.equals(s3));`),
      out: ["false", "false", "true"],
      fu: [
        ["Is there a reason to write `new String(\"...\")`?", "Almost never. It only wastes memory."],
        ["How do you get all three to share one object?", "Use the literal directly, or call `intern()`."],
      ],
    }),
  q(24, "str", "why-immutable", "Why are Strings immutable?",
    "So they can be **shared safely**. Several variables can point to the same pooled String; if one could change it, all of them would change.",
    {
      why: "Immutability also makes Strings thread-safe, lets them cache their hash code as map keys, and stops a file path or user name from being altered after it has been checked.",
      code: main(`String city1 = "Delhi";\nString city2 = "Delhi";\ncity1 = "Pune";               // moves city1; the "Delhi" String is untouched\nSystem.out.println(city1);\nSystem.out.println(city2);`),
      out: ["Pune", "Delhi"],
      fu: [
        ["Why is String `final`?", "So no subclass can add mutable behaviour and break these guarantees."],
        ["Why prefer `char[]` for passwords?", "You can wipe it after use; a String stays in memory until it is collected."],
      ],
    }),
  q(25, "str", "equals-literals", "Predict == and equals() for two String literals with the same text.",
    "`true`, `true`. Both variables point to the same pooled object, and the text matches.",
    {
      why: "`==` compares references; `equals` compares characters. With literals both happen to be true.",
      code: main(`String s1 = "Hello";\nString s2 = "Hello";\nSystem.out.println(s1 == s2);\nSystem.out.println(s1.equals(s2));`),
      out: ["true", "true"],
      trap: "Concluding that `==` compares text. It works here only because of the pool.",
      fu: [
        ["How do you compare ignoring case?", "`equalsIgnoreCase`."],
        ["How do you compare safely when one side may be `null`?", "`Objects.equals(a, b)`."],
      ],
    }),
  q(26, "str", "equals-objects", "Predict == and equals() for two Strings created with new.",
    "`false`, `true`. They are two different objects with the same text.",
    {
      why: "`new` creates separate objects, so the references differ, while `equals` still sees identical characters.",
      code: main(`String s1 = new String("Hello");\nString s2 = new String("Hello");\nSystem.out.println(s1 == s2);\nSystem.out.println(s1.equals(s2));`),
      out: ["false", "true"],
      fu: [
        ["What does `s1.intern() == s2.intern()` print?", "`true`: both return the pooled String."],
        ["Do they have the same `hashCode`?", "Yes. Equal Strings always have equal hash codes."],
      ],
    }),
  q(27, "str", "string-gc", "Are unreferenced String literals and String objects garbage collected?",
    "A String created with **`new`** is an ordinary heap object and is collected once nothing references it. A **literal** stays in the pool as long as the class that declares it is loaded, so in normal applications it is effectively kept and reused.",
    {
      why: "The class itself holds a reference to its literals. Pooled Strings live in the heap, so they can be reclaimed once nothing, including a loaded class, refers to them.",
      fix: "The PDF says unreferenced literals are never garbage collected. Since Java 7 pooled Strings are in the heap and can be collected when their class is unloaded; interned run-time Strings can be collected too.",
      fu: [
        ["Where is the String pool stored?", "In the heap since Java 7; before that in the permanent generation."],
        ["When is a class unloaded?", "When its class loader becomes unreachable, which mostly happens in application servers and plugin systems."],
      ],
    }),
  q(28, "str", "reference-compare", "Predict == for two literals, two StringBuffers and two StringBuilders with the same text.",
    "`true`, `false`, `false`. The literals share one pooled object; each `new` buffer or builder is its own object.",
    {
      why: "Only String literals are pooled. `StringBuffer` and `StringBuilder` are always created on the heap.",
      code: main(`String s1 = "Hello";\nString s2 = "Hello";\nSystem.out.println(s1 == s2);\n\nStringBuffer sb1 = new StringBuffer("Hello");\nStringBuffer sb2 = new StringBuffer("Hello");\nSystem.out.println(sb1 == sb2);\n\nStringBuilder sbd1 = new StringBuilder("Hello");\nStringBuilder sbd2 = new StringBuilder("Hello");\nSystem.out.println(sbd1 == sbd2);`),
      out: ["true", "false", "false"],
      fu: [
        ["How do you compare the text of two builders?", "`a.toString().equals(b.toString())`, or `a.compareTo(b) == 0` since Java 11."],
        ["Does `sb1 == s1` compile?", "No. The types are unrelated."],
      ],
    }),
  q(29, "str", "equals-builders", "Predict equals() for two Strings, two StringBuffers and two StringBuilders with the same text.",
    "`true`, `false`, `false`. `String` overrides `equals` to compare characters; `StringBuffer` and `StringBuilder` do **not**.",
    {
      why: "Without an override they inherit `Object.equals`, which is just `this == obj`, and the two objects are different.",
      code: main(`String s1 = "Hello";\nString s2 = "Hello";\nSystem.out.println(s1.equals(s2));\n\nStringBuffer sb1 = new StringBuffer("Hello");\nStringBuffer sb2 = new StringBuffer("Hello");\nSystem.out.println(sb1.equals(sb2));\n\nStringBuilder sbd1 = new StringBuilder("Hello");\nStringBuilder sbd2 = new StringBuilder("Hello");\nSystem.out.println(sbd1.equals(sbd2));`),
      out: ["true", "false", "false"],
      fu: [
        ["Why do builders not override `equals`?", "They are mutable, so their value and hash code could change while stored in a collection."],
        ["What does `s1.contentEquals(sb1)` return?", "`true`: it compares the characters."],
      ],
    }),
  q(30, "str", "plus-order", "Predict: 10 + 10 + \"Age\", \"Age\" + 10 + 10 and \"Age\" + (10 + 10).",
    "`20Age`, `Age1010`, `Age20`. `+` is evaluated left to right: it adds while both sides are numbers and concatenates once a String is involved. Brackets are evaluated first.",
    {
      why: "In the first line `10 + 10` happens before any String appears. In the second, `\"Age\" + 10` is already a String, so the next 10 is appended as text.",
      code: main(`String s1 = 10 + 10 + "Age";\nString s2 = "Age" + 10 + 10;\nString s3 = "Age" + (10 + 10);\nSystem.out.println(s1);\nSystem.out.println(s2);\nSystem.out.println(s3);`),
      out: ["20Age", "Age1010", "Age20"],
      fu: [
        ["What does `'a' + 'b'` print?", "`195`: chars are added as numbers."],
        ["What does `\"\" + 'a' + 'b'` print?", "`ab`."],
      ],
    }),

  /* ---------------- Exceptions & final ---------------- */
  q(31, "exc", "final-finally-finalize", "What is the difference between final, finally and finalize?",
    "**final** is a keyword: a final variable cannot be reassigned, a final method cannot be overridden, a final class cannot be extended. **finally** is a block after `try` that runs whether or not an exception occurred. **finalize()** is a method of `Object` that the garbage collector may call before reclaiming an object.",
    {
      why: "Only the names are alike. One restricts changes, one guarantees cleanup code runs, one is an old cleanup hook.",
      code: main(`final int age = 25;\ntry {\n    int result = 10 / 0;\n} catch (ArithmeticException e) {\n    System.out.println("Exception occurred");\n} finally {\n    System.out.println("Cleanup code");\n}`),
      out: ["Exception occurred", "Cleanup code"],
      ver: "`finalize()` has been deprecated since Java 9 and is marked for removal: it may run late or never. Use try-with-resources or `Cleaner`.",
      fu: [
        ["What is try-with-resources?", "`try (var in = ...) { }` closes the resource automatically when the block ends."],
        ["Is a `final` list immutable?", "No. The variable cannot be reassigned, but the list can still be changed."],
      ],
    }),
  q(32, "exc", "error-vs-exception", "What is the difference between an Error and an Exception?",
    "An **Exception** is a problem your program can reasonably handle, such as a missing file or bad input. An **Error** is a serious problem in the JVM itself, such as `OutOfMemoryError` or `StackOverflowError`, that you normally should not try to recover from.",
    {
      why: "Both extend `Throwable`. The split tells you what is yours to handle and what means the runtime is in trouble.",
      fix: "The PDF calls Errors hardware problems that cannot be handled. They come from the JVM or its resources, and they can be caught; it is just rarely useful.",
      fu: [
        ["What is the difference between checked and unchecked exceptions?", "Checked exceptions must be caught or declared; unchecked ones (`RuntimeException` and its subclasses) need not be."],
        ["Is `NullPointerException` checked?", "No. It is a `RuntimeException`."],
      ],
    }),
  q(33, "exc", "throwable-root", "Which class is the parent of all exceptions in Java?",
    "**`Throwable`**. It has two direct subclasses: `Exception` (with `RuntimeException` under it) and `Error`.",
    {
      why: "Only a `Throwable` can be thrown or caught.",
      fu: [
        ["Should you write `catch (Throwable t)`?", "Usually not: it also catches Errors. Catch the exceptions you can handle."],
        ["How do you create your own exception?", "Extend `Exception` for a checked one or `RuntimeException` for an unchecked one."],
      ],
    }),
  q(40, "exc", "uncaught", "What happens if an exception is not handled?",
    "It travels up the call stack. If nothing catches it, the thread's **default uncaught exception handler** prints the exception with its stack trace and that thread ends. In a single-threaded program that ends the program.",
    {
      why: "Each method without a matching `catch` is popped off the stack until one is found or the stack is empty.",
      fix: "The PDF says the program terminates. Only the thread that threw it ends; other non-daemon threads keep running.",
      fu: [
        ["Can you change what happens to uncaught exceptions?", "Yes, with `Thread.setDefaultUncaughtExceptionHandler`."],
        ["Do `finally` blocks still run on the way up?", "Yes, each one runs as its frame is unwound."],
      ],
    }),
  q(41, "exc", "finally-purpose", "What is the purpose of the finally block?",
    "To hold **cleanup code** that must run whether the `try` succeeded, threw a handled exception or threw an unhandled one, typically closing files and connections.",
    {
      why: "Without it, an early return or an exception would skip the cleanup and leak the resource.",
      fu: [
        ["What is usually better than closing in `finally`?", "Try-with-resources, which closes automatically."],
        ["Can `finally` appear without `catch`?", "Yes: `try { } finally { }`."],
      ],
    }),
  q(42, "exc", "finally-skipped", "Which of these stops a finally block from running: an exception, a return, System.exit() or a caught exception?",
    "Only **`System.exit()`**. It shuts down the JVM immediately, so `finally` never runs.",
    {
      why: "Exceptions, returns and catches are all ordinary ways of leaving the block, and `finally` runs on each. `exit` does not leave the block at all.",
      code: main(`try {\n    System.out.println("Try");\n    System.exit(0);\n} finally {\n    System.out.println("Finally");\n}`),
      out: ["Try"],
      fu: [
        ["What else can prevent `finally`?", "The JVM crashing or being killed, or the `try` block never finishing."],
        ["Does `System.exit` run shutdown hooks?", "Yes."],
      ],
    }),
  q(34, "exc", "try-finally", "Predict the output of try and finally with no catch.",
    "`Try`, `Finally`, `End`. `try` with only `finally` is valid, and execution carries on normally.",
    {
      why: "Nothing was thrown, so the blocks run in order and the method continues.",
      code: main(`try {\n    System.out.println("Try");\n} finally {\n    System.out.println("Finally");\n}\nSystem.out.println("End");`),
      out: ["Try", "Finally", "End"],
      fu: [
        ["What changes if the try block throws?", "`Finally` still prints, then the exception propagates and `End` never prints."],
        ["Is `try` alone allowed?", "No. It needs `catch` or `finally`, unless it declares resources."],
      ],
    }),
  q(35, "exc", "return-with-finally", "Predict the output: try returns 10 and finally prints.",
    "`Finally`, then `10`. The `finally` block runs **before** the method actually returns.",
    {
      why: "The value 10 is set aside, `finally` runs, then the caller receives it and prints it.",
      code: `public class Main {\n    static int test() {\n        try {\n            return 10;\n        } finally {\n            System.out.println("Finally");\n        }\n    }\n\n    public static void main(String[] args) {\n        System.out.println(test());\n    }\n}`,
      out: ["Finally", "10"],
      fu: [
        ["If `finally` changes a local variable that was returned, does the result change?", "No for a primitive: the value was already copied."],
        ["And if it changes the contents of a returned object?", "Yes, the caller sees the change, because both hold the same reference."],
      ],
    }),
  q(36, "exc", "return-in-finally", "Predict the output when both try and finally return a value.",
    "`20`. A `return` in `finally` **replaces** the one in `try`.",
    {
      why: "`finally` runs last, and returning there ends the method with its own value.",
      code: `public class Main {\n    @SuppressWarnings("finally")\n    static int test() {\n        try {\n            return 10;\n        } finally {\n            return 20;\n        }\n    }\n\n    public static void main(String[] args) {\n        System.out.println(test());\n    }\n}`,
      out: ["20"],
      trap: "Returning from `finally` also silently discards any exception being thrown.",
      fu: [
        ["What happens to an exception thrown in `try` here?", "It is lost; the method returns 20 normally."],
        ["Should you ever return from `finally`?", "No. Compilers and linters warn about it."],
      ],
    }),
  q(37, "exc", "return-in-catch-finally", "Predict the output: try throws, catch prints and returns 10, finally returns 20.",
    "`Exception Caught20` on one line. The `catch` runs and prints, then the `return` in `finally` replaces its 10.",
    {
      why: "`print` does not add a line break, so the returned 20 appears right after the message.",
      code: `public class Main {\n    @SuppressWarnings("finally")\n    static int test() {\n        try {\n            throw new RuntimeException();\n        } catch (Exception e) {\n            System.out.print("Exception Caught");\n            return 10;\n        } finally {\n            return 20;\n        }\n    }\n\n    public static void main(String[] args) {\n        System.out.println(test());\n    }\n}`,
      out: ["Exception Caught20"],
      fix: "The PDF shows the output on two lines, but its code uses print, not println.",
      fu: [
        ["What if `finally` had no return?", "The method would return 10."],
        ["What if `catch` threw a new exception?", "The `return` in `finally` would swallow it and return 20."],
      ],
    }),
  q(38, "exc", "valid-combinations", "Which is not a valid combination: try-catch, try-finally, try-catch-finally or catch-finally?",
    "**catch-finally.** Neither can exist without a `try`.",
    {
      why: "`catch` and `finally` describe what happens when leaving a `try` block, so there has to be one.",
      fu: [
        ["Can there be several `catch` blocks?", "Yes, ordered from most specific to most general."],
        ["How do you catch two unrelated types in one block?", "`catch (IOException | SQLException e)`."],
      ],
    }),
  q(39, "exc", "finally-before-try", "What happens if finally is written before try?",
    "It **does not compile**.",
    {
      why: "The grammar is `try`, then any `catch` blocks, then `finally`. A `finally` on its own has nothing to belong to.",
      code: main(`finally {\n    System.out.println("Finally");\n}\ntry {\n    System.out.println("Try");\n}`),
      out: ["Compilation Error"],
      fu: [
        ["Can a `catch` come after `finally`?", "No. `finally` must be last."],
        ["Can `try` blocks be nested?", "Yes, inside `try`, `catch` or `finally`."],
      ],
    }),
  q(43, "exc", "multiple-catch", "Predict the output with catch blocks for NullPointerException, ArithmeticException and Exception.",
    "`Arithmetic Exception`. Catch blocks are checked **top to bottom** and the first one that matches handles the exception.",
    {
      why: "Dividing an int by zero throws `ArithmeticException`. It is not a `NullPointerException`, so the second block is the first match, and only one block runs.",
      code: main(`try {\n    int x = 10 / 0;\n} catch (NullPointerException e) {\n    System.out.println("NPE");\n} catch (ArithmeticException e) {\n    System.out.println("Arithmetic Exception");\n} catch (Exception e) {\n    System.out.println("Exception");\n}`),
      out: ["Arithmetic Exception"],
      fix: "The PDF says the most specific block wins. Java takes the first match; the compiler only forces specific types to come first.",
      fu: [
        ["What does `10.0 / 0` do?", "No exception: the result is `Infinity`."],
        ["Does the `Exception` block also run?", "No. At most one catch block runs."],
      ],
    }),
  q(44, "exc", "catch-order", "Predict what happens when catch (Exception e) comes before catch (ArithmeticException e).",
    "It **does not compile**: the second block can never be reached.",
    {
      why: "`ArithmeticException` is a subclass of `Exception`, so the first block would always catch it. The compiler rejects the dead code.",
      code: main(`try {\n    int x = 10 / 0;\n} catch (Exception e) {\n    System.out.println("Exception");\n} catch (ArithmeticException e) {\n    System.out.println("ArithmeticException");\n}`),
      out: ["Compilation Error"],
      fu: [
        ["How do you fix it?", "Put the `ArithmeticException` block first."],
        ["Can you write `catch (ArithmeticException | Exception e)`?", "No. Types in a multi-catch cannot be subclasses of one another."],
      ],
    }),
  q(45, "exc", "final-array-element", "Predict: change an element of a final array, then print it.",
    "`10`. `final` fixes the **reference**, not the contents of the array.",
    {
      why: "`arr` must keep pointing at the same array, but the array's slots are ordinary mutable variables.",
      code: main(`final int[] arr = {1, 2, 3};\narr[0] = 10;\nSystem.out.println(arr[0]);`),
      out: ["10"],
      fu: [
        ["How do you get a read-only list?", "`List.of(1, 2, 3)` creates an unmodifiable list."],
        ["Is there a way to make array elements final?", "No. Wrap the array and expose only reads, or use an unmodifiable list."],
      ],
    }),
  q(46, "exc", "final-array-reassign", "Predict: assign a new array to a final array variable.",
    "It **does not compile**: a `final` variable cannot be reassigned.",
    {
      why: "Assigning `new int[]{4, 5, 6}` would change which array `arr` refers to, which is exactly what `final` forbids.",
      code: main(`final int[] arr = {1, 2, 3};\narr = new int[]{4, 5, 6};\nSystem.out.println(arr[0]);`),
      out: ["Compilation Error"],
      fu: [
        ["Can a `final` parameter be reassigned inside the method?", "No."],
        ["What is 'effectively final'?", "A local that is never reassigned, so lambdas and inner classes may use it without the keyword."],
      ],
    }),
  q(47, "exc", "blank-final", "Predict: print a static final int that is never assigned.",
    "It **does not compile**: a `final` field must be initialised.",
    {
      why: "A normal field would default to 0, but a final one could never be changed afterwards, so Java requires you to give it a value: at the declaration or in a static block.",
      code: `public class Main {\n    static final int x;\n\n    public static void main(String[] args) {\n        System.out.println(x);\n    }\n}`,
      out: ["Compilation Error"],
      fu: [
        ["Where can a `static final` field be assigned?", "In its declaration or in a `static { }` block."],
        ["And a non-static `final` field?", "In its declaration, an instance initialiser or every constructor."],
      ],
    }),
];
