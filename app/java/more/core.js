// OOP, Collections and Java 8+ questions. scripts/verify-java.mjs runs every example that has `out`.
import { B, R, S } from "./draw.js";

// q(track, id, question, short, { why, trap, code, out, fu: [[question, answer], ...] })
const q = (track, id, question, short, { fu, ...o }) => ({
  id: `java-${id}`, track, lang: "java", src: "bank", question, short, fu: fu.map((f) => f[0]), fa: fu.map((f) => f[1]), ...o,
});

// a complete Main.java: imports, other types, then the body of main
const program = (body, types = "", imports = "import java.util.*;") =>
  [imports, types, `public class Main {\n    public static void main(String[] args) {\n${body.split("\n").map((l) => (l ? "        " + l : l)).join("\n")}\n    }\n}`].filter(Boolean).join("\n\n");

export const ITEMS = [
  /* ---------------- OOP ---------------- */
  q("oop", "oop-pillars", "Explain the four pillars of OOP with one real example.",
    "Take payments. **Encapsulation**: a card object keeps its data private and exposes `pay()`. **Abstraction**: checkout only knows a `Payment` interface. **Inheritance**: `CardPayment` is a kind of `Payment`. **Polymorphism**: the same `pay()` call does something different for card and UPI.",
    {
      why: "Each pillar protects checkout from change. It only sees `Payment`, so it does not care how paying works. `Card` hides its data, so you can rework it freely. A new class that is also a `Payment` fits straight in and runs its own `pay()`. The payoff: you add a new payment type without touching checkout.",
      trap: "Reciting four definitions with four unrelated examples. Use one example and show how the pillars work together.",
      code: program(`for (Payment p : List.of(new Card(), new Upi())) {\n    System.out.println(p.pay(100));\n}`,
        `interface Payment { String pay(int amount); }\n\nclass Card implements Payment {\n    private int spent;                       // hidden state\n    public String pay(int amount) {\n        spent += amount;\n        return "card " + amount;\n    }\n}\n\nclass Upi implements Payment {\n    public String pay(int amount) { return "upi " + amount; }\n}`),
      out: ["card 100", "upi 100"],
      fu: [
        ["What is the difference between abstraction and encapsulation?", "Abstraction decides what callers see (the interface). Encapsulation protects how it is done (private state, changed only through methods)."],
        ["Are getters and setters for every field encapsulation?", "Not really. If anyone can set anything, the object protects nothing. Expose operations such as `withdraw()` that keep the data valid."],
      ],
    }),
  q("oop", "oop-abstract-vs-interface", "Abstract class vs interface: what is the difference today, when interfaces can have method bodies?",
    "An **interface** has no instance fields and no constructor, and a class can implement many. An **abstract class** can hold state and a constructor, but a class can extend only one. Use an interface for **what something can do**, an abstract class to **share state and code** between close relatives.",
    {
      why: "Since Java 8 interfaces can have `default` and `static` methods, and since Java 9 `private` ones. So \"which one can have code\" is no longer the difference. The real difference is **state**: an interface cannot remember anything per object.",
      trap: "Saying \"interfaces cannot have method implementations\". That stopped being true in Java 8.",
      code: program(`new Report().export();`,
        `interface Exportable {\n    default void export() { System.out.println("exporting " + name()); }\n    String name();\n}\n\nabstract class Document {\n    private final String title;              // state: only a class can do this\n    Document(String title) { this.title = title; }\n    public String name() { return title; }\n}\n\nclass Report extends Document implements Exportable {\n    Report() { super("report"); }\n}`, ""),
      out: ["exporting report"],
      fu: [
        ["Why were default methods added?", "So an interface can gain a method without breaking every class that already implements it. `List.sort` and `Collection.stream` arrived that way."],
        ["Two interfaces give the same default method. What happens?", "The class will not compile until it overrides the method. It can pick one with `InterfaceName.super.method()`."],
      ],
    }),
  q("oop", "oop-composition", "Why is composition often preferred over inheritance?",
    "Inheritance means **is-a** and ties the child to the parent's internals. Composition means **has-a**: the class holds another object and calls it. You can swap that part, even at run time, and a change inside it is less likely to break you.",
    {
      why: "A car **has** an engine; it is not a kind of engine. If `ElectricCar extends PetrolCar` to reuse code, it also inherits `refuel()`. With an `Engine` field you just plug in a different engine.",
      trap: "Extending a class only to reuse a few methods. The classic JDK mistake is `Stack extends Vector`, so you can insert into the middle of a stack.",
      code: program(`System.out.println(new Car(new Petrol()).start());\nSystem.out.println(new Car(new Electric()).start());`,
        `interface Engine { String run(); }\nclass Petrol implements Engine { public String run() { return "vroom"; } }\nclass Electric implements Engine { public String run() { return "hum"; } }\n\nclass Car {\n    private final Engine engine;             // has-a\n    Car(Engine engine) { this.engine = engine; }\n    String start() { return engine.run(); }  // delegate\n}`, ""),
      out: ["vroom", "hum"],
      fu: [
        ["When is inheritance still the right choice?", "When the child really can be used everywhere the parent is expected, and the parent was designed to be extended."],
        ["Which design pattern is this?", "Passing behaviour in as an object is the Strategy pattern."],
      ],
    }),
  q("oop", "oop-overload-override", "What is the difference between overloading and overriding? Which one is decided at run time?",
    "**Overloading**: same name, different parameters; the **compiler** picks one using the declared types. **Overriding**: a subclass replaces a method with the same signature; the **JVM** picks one at run time using the real object. That run-time choice is **dynamic dispatch**.",
    {
      why: "The variable's type decides which method signature is called. The object's type decides which body runs. In `Animal a = new Dog()`, `a.sound()` runs the Dog version, but `greet(a)` chooses `greet(Animal)`.",
      trap: "Expecting overloads to follow the real object. Static methods and fields do not follow it either: they are hidden, not overridden.",
      code: program(`Animal a = new Dog();\nSystem.out.println(a.sound());     // object decides\nSystem.out.println(greet(a));      // declared type decides`,
        `class Animal { String sound() { return "..."; } }\nclass Dog extends Animal {\n    @Override String sound() { return "Woof"; }\n}`, "").replace("public class Main {", `public class Main {\n    static String greet(Animal a) { return "hello animal"; }\n    static String greet(Dog d)    { return "hello dog"; }\n`),
      out: ["Woof", "hello animal"],
      fu: [
        ["Can an overriding method change the return type or access level?", "It may return a subtype (covariant return) and may be more visible, never less. It cannot throw broader checked exceptions."],
        ["Why use `@Override`?", "The compiler then fails if you did not actually override anything, for example after a typo or a wrong parameter type."],
      ],
    }),
  q("oop", "oop-equals-hashcode", "What is the contract between equals() and hashCode()? What breaks if you ignore it?",
    "If two objects are **equal**, they must have the **same hash code**. The reverse is not required. Override only `equals` and a `HashSet` or `HashMap` can fail to find an object that is logically there.",
    {
      why: "A hash collection is a wall of numbered lockers. `hashCode` picks the locker, `equals` checks the items inside it. If two equal objects give different numbers, you search the wrong locker.",
      trap: "Using a mutable field in `hashCode` and changing it after the object is in a set. The object stays in the old bucket and `contains` returns false.",
      code: program(`Set<Bad> bad = new HashSet<>();\nbad.add(new Bad(1));\nSystem.out.println(new Bad(1).equals(new Bad(1)));\nSystem.out.println(bad.contains(new Bad(1)));   // almost surely false\n\nSet<Good> good = new HashSet<>();\ngood.add(new Good(1));\nSystem.out.println(good.contains(new Good(1)));`,
        `class Bad {\n    final int id;\n    Bad(int id) { this.id = id; }\n    @Override public boolean equals(Object o) {\n        return o instanceof Bad b && b.id == id;\n    }                                    // no hashCode!\n}\n\nrecord Good(int id) {}                   // gets both`),
      out: ["true", "false", "true"],
      fu: [
        ["Can two unequal objects have the same hash code?", "Yes, that is a collision. The collection still works because `equals` tells them apart; it is just slower."],
        ["What if `hashCode` always returns 1?", "Legal, but every key lands in one bucket and lookups degrade badly."],
      ],
    }),
  q("oop", "oop-immutable", "How do you make a class immutable?",
    "Make the class `final`, make every field `private final`, set them only in the constructor, give no setters, and **copy mutable inputs** such as lists so nobody outside holds a reference to your internals.",
    {
      why: "Like a printed receipt: you can photocopy it, but nobody can edit yours. Immutable objects are safe to share between threads and safe to use as map keys.",
      trap: "Thinking `final List<String> tags` is enough. `final` stops reassigning the field, not changing the list.",
      code: program(`List<String> input = new ArrayList<>(List.of("a"));\nUser u = new User(input);\ninput.add("b");                    // does not reach inside\nSystem.out.println(u.tags());`,
        `final class User {\n    private final List<String> tags;\n\n    User(List<String> tags) {\n        this.tags = List.copyOf(tags);   // unmodifiable copy (Java 10+)\n    }\n\n    List<String> tags() { return tags; }\n}`),
      out: ["[a]"],
      fu: [
        ["Is a record immutable?", "Its fields are final, but only shallowly. A list component can still be changed unless you copy it in the constructor."],
        ["How do you \"change\" an immutable object?", "Return a new one with the change, the way `String.replace` or `LocalDate.plusDays` do."],
      ],
    }),
  q("oop", "oop-pass-by-value", "Is Java pass-by-value or pass-by-reference?",
    "Always **pass-by-value**. For an object, the value being copied is the **reference**. So a method can change the object you passed, but it cannot make your variable point to a different object.",
    {
      why: "You give a friend a copy of your house address. They can go there and paint the door. If they cross out the address on their copy and write another, yours is unchanged.",
      trap: "Saying \"objects are passed by reference\". Then reassigning the parameter would change the caller's variable, and it does not.",
      code: program(`StringBuilder name = new StringBuilder("Asha");\nchange(name);\nSystem.out.println(name);\nreplace(name);\nSystem.out.println(name);`, "", "")
        .replace("public class Main {", `public class Main {\n    static void change(StringBuilder s)  { s.append("!"); }\n    static void replace(StringBuilder s) { s = new StringBuilder("Ravi"); }\n`),
      out: ["Asha!", "Asha!"],
      fu: [
        ["Can you write a `swap(a, b)` method for two variables?", "No. The method only gets copies. Swap elements of an array or fields of an object instead."],
        ["What happens with primitives?", "The number itself is copied, so the caller never sees a change."],
      ],
    }),
  q("oop", "oop-solid", "What are the SOLID principles? Give a Java example.",
    "**S**ingle responsibility: one reason to change. **O**pen/closed: add behaviour by adding code, not editing it. **L**iskov: a subtype must work wherever its parent does. **I**nterface segregation: small interfaces. **D**ependency inversion: depend on an interface, not a concrete class. For example, `OrderService` takes a `Notifier` interface, so I can add SMS without touching it.",
    {
      why: "One example covers most of it: `OrderService` takes a `Notifier` interface in its constructor. It only handles orders (S), you add SMS by writing a new class (O), any notifier can stand in for any other (L), `Notifier` has just one method so nobody implements things they do not need (I), and the service never names a concrete sender (D).",
      trap: "Listing the five names without an example, or adding an interface for every class and calling it SOLID.",
      code: `interface Notifier { void send(String message); }          // small: I\n\nclass EmailNotifier implements Notifier {\n    public void send(String message) { /* SMTP */ }\n}\n\nclass SmsNotifier implements Notifier {                    // new class: O\n    public void send(String message) { /* SMS gateway */ }\n}\n\nclass OrderService {                                       // only orders: S\n    private final Notifier notifier;                       // interface: D\n\n    OrderService(Notifier notifier) { this.notifier = notifier; }\n\n    void place(String id) {\n        notifier.send("Order " + id + " placed");          // any one works: L\n    }\n}`,
      fu: [
        ["Give an example that breaks Liskov.", "A `Square extends Rectangle` where setting the width also changes the height. Code written for rectangles now gets wrong areas."],
        ["How does Spring relate to dependency inversion?", "You ask for an interface in the constructor and Spring injects the implementation."],
      ],
    }),

  /* ---------------- Collections ---------------- */
  q("coll", "coll-hashmap-internals", "How does HashMap work internally?",
    "It is an **array of buckets**. `put` takes the key's `hashCode`, turns it into an array index, and stores the entry there. If other keys are already in that bucket, it uses `equals` to find a match: replace the value if found, otherwise add to the chain.",
    {
      why: "Like a coat check: your ticket number sends the attendant straight to one hook instead of searching every coat. That is why `get` is O(1) on average.",
      trap: "Saying a collision overwrites the old value. Only an **equal key** overwrites; a different key in the same bucket is chained.",
      code: program(`Map<String, Integer> m = new HashMap<>();\nm.put("Aa", 1);\nm.put("BB", 2);                    // same hashCode as "Aa"\nSystem.out.println("Aa".hashCode() == "BB".hashCode());\nSystem.out.println(m.get("Aa") + " " + m.get("BB"));\nSystem.out.println(m.put("Aa", 3));   // returns the old value`),
      out: ["true", "1 2", "1"],
      fu: [
        ["How is the index calculated?", "`(n - 1) & (h ^ (h >>> 16))`, where `n` is the array length, always a power of two. The shift mixes the high bits into the low ones."],
        ["Where does a `null` key go?", "Its hash is treated as 0, so bucket 0. Only one `null` key is allowed."],
        ["How does HashSet work?", "It is a HashMap inside: your element is the key, and every value is the same dummy object."],
      ],
    }),
  q("coll", "coll-hashmap-resize", "What happens when a HashMap gets full? What is treeification?",
    "When the map gets more than 75% full (the **load factor**; with the default 16 slots that is 12 entries), the array **doubles** and entries are redistributed. Separately, since Java 8, when one bucket grows past **8** entries (and the table has at least 64 slots), that bucket's list becomes a **red-black tree**.",
    {
      why: "Doubling keeps the chains short, like opening more checkout counters when queues build up. The tree is the safety net for bad hashes: searching that bucket goes from O(n) to O(log n).",
      trap: "Saying the whole map turns into a tree, or that it happens at 8 entries in total. It is per bucket, and a table smaller than 64 is resized instead.",
      fu: [
        ["Is every hash recalculated during a resize?", "No. The stored hash is reused: each entry either stays at its index or moves by exactly the old capacity."],
        ["You know you will store 1,000 entries. What do you do?", "Size it up front to avoid repeated resizing: `HashMap.newHashMap(1000)` on Java 19+, or a capacity of at least 1000 / 0.75."],
        ["Does a tree bucket ever become a list again?", "Yes, when it shrinks to about 6 entries."],
      ],
    }),
  q("coll", "coll-arraylist-linkedlist", "ArrayList vs LinkedList: which would you use and why?",
    "**ArrayList** almost always. It is a resizable array, so `get(i)` is O(1) and the data sits together in memory. **LinkedList** is a chain of nodes: `get(i)` has to walk, O(n). For a queue or stack, use `ArrayDeque`.",
    {
      why: "ArrayList is a row of numbered seats: jump to seat 500. LinkedList is a treasure hunt: each clue only tells you where the next one is.",
      trap: "Saying LinkedList is faster for inserting in the middle. The link change is O(1), but **finding** the spot is O(n), and shifting an array is very fast in practice.",
      fu: [
        ["How does an ArrayList grow?", "When full, it copies everything into an array about 1.5 times bigger. Adding at the end is O(1) amortised."],
        ["When does LinkedList actually win?", "When you remove or insert many elements while already iterating over it. That is rare."],
      ],
    }),
  q("coll", "coll-fail-fast", "Why do you get ConcurrentModificationException, even with a single thread?",
    "You changed the collection **while iterating** over it, other than through the iterator. The iterator remembers a modification count; if the count changes, it throws on its next step. Use `iterator.remove()` or `removeIf`.",
    {
      why: "Imagine counting people in a queue while someone pulls one out: your count is now meaningless, so the iterator stops loudly instead of giving a wrong result.",
      trap: "Thinking it needs two threads. Also relying on it: the check is best effort and sometimes does not fire.",
      code: program(`List<Integer> list = new ArrayList<>(List.of(1, 2, 3, 4));\ntry {\n    for (Integer n : list) {\n        if (n == 1) list.remove(n);    // changes the list mid-loop\n    }\n} catch (ConcurrentModificationException e) {\n    System.out.println("CME");\n}\n\nlist.removeIf(n -> n % 2 == 0);        // the safe way\nSystem.out.println(list);`),
      out: ["CME", "[3]"],
      fu: [
        ["Which collections do not throw it?", "The concurrent ones. `ConcurrentHashMap` iterators are weakly consistent, and `CopyOnWriteArrayList` iterates over a snapshot."],
        ["What does `remove(int)` vs `remove(Object)` mean for a `List<Integer>`?", "`list.remove(1)` removes the element at index 1. `list.remove(Integer.valueOf(1))` removes the value 1."],
      ],
    }),
  q("coll", "coll-concurrenthashmap-internals", "How does ConcurrentHashMap stay thread-safe without locking the whole map?",
    "It locks **one bucket at a time**. An empty bucket is filled with an atomic **compare-and-set**, with no lock. A non-empty bucket is locked on its first node with `synchronized`. Reads normally take **no lock**.",
    {
      why: "A bank with one lock on the front door serves one customer at a time. One lock per counter lets many be served at once; you only wait if you need the same counter. This is the Java 8+ design; Java 7 used a fixed set of segment locks.",
      trap: "Thinking that makes `get` followed by `put` safe. Each call is atomic, the pair is not. Use `merge`, `compute` or `putIfAbsent`.",
      code: program(`var m = new ConcurrentHashMap<String, Integer>();\nvar threads = new ArrayList<Thread>();\nfor (int t = 0; t < 4; t++) {\n    var th = new Thread(() -> {\n        for (int i = 0; i < 1000; i++) m.merge("hits", 1, Integer::sum);\n    });\n    threads.add(th);\n    th.start();\n}\nfor (var th : threads) {\n    try { th.join(); } catch (InterruptedException e) { throw new RuntimeException(e); }\n}\nSystem.out.println(m.get("hits"));`, "", "import java.util.*;\nimport java.util.concurrent.*;"),
      out: ["4000"],
      fu: [
        ["Why are `null` keys and values not allowed?", "`get` returning `null` must mean \"not there\". With other threads changing the map you could not double check with `containsKey`."],
        ["Is `size()` exact?", "Only when nothing else is writing. During concurrent updates treat it as an estimate."],
      ],
    }),
  q("coll", "coll-comparable-comparator", "What is the difference between Comparable and Comparator?",
    "**Comparable** is the class's own natural order: it implements `compareTo`. **Comparator** is a separate rule you pass in: `compare(a, b)`. A class has one natural order but you can write as many comparators as you like.",
    {
      why: "A library has a default shelf order (Comparable). A reader who wants the books by year brings their own sorting rule (Comparator) without rearranging the library's definition.",
      trap: "Writing `return a.age - b.age`, which overflows for large values. Use `Integer.compare` or `Comparator.comparingInt`.",
      code: program(`var list = new ArrayList<>(List.of(\n    new Emp("Ravi", 30), new Emp("Asha", 35), new Emp("Meena", 30)));\n\nCollections.sort(list);                          // natural: by name\nSystem.out.println(list.get(0).name());\n\nlist.sort(Comparator.comparingInt(Emp::age)      // age, then name\n                    .thenComparing(Emp::name));\nfor (Emp e : list) System.out.println(e.name() + " " + e.age());`,
        `record Emp(String name, int age) implements Comparable<Emp> {\n    public int compareTo(Emp o) { return name.compareTo(o.name); }\n}`),
      out: ["Asha", "Meena 30", "Ravi 30", "Asha 35"],
      fu: [
        ["What does the returned number mean?", "Negative: the first comes before. Zero: same position. Positive: it comes after."],
        ["What if `compareTo` returns 0 for objects that are not equal?", "A `TreeSet` treats them as duplicates and keeps only one."],
      ],
    }),
  q("coll", "coll-choose", "How do you decide which collection to use?",
    "Ask what you need. Lookup by key: `HashMap`. Unique values: `HashSet`. An ordered list with access by position: `ArrayList`. Sorted keys or ranges: `TreeMap`. Queue or stack: `ArrayDeque`. Always the smallest first: `PriorityQueue`. Shared between threads: the `java.util.concurrent` ones.",
    {
      why: "Start from the operation you will do most. A phone book is looked up by name (map), a guest list must not repeat (set), a to-do pile is taken from one end (deque).",
      trap: "Expecting a `PriorityQueue` to iterate in sorted order. Only `poll()` gives elements in order.",
      code: program(`var pq = new PriorityQueue<>(List.of(5, 1, 4));\nSystem.out.println(pq.poll() + " " + pq.poll() + " " + pq.poll());\n\nvar tree = new TreeMap<>(Map.of(30, "c", 10, "a", 20, "b"));\nSystem.out.println(tree);\nSystem.out.println(tree.ceilingKey(15));`),
      out: ["1 4 5", "{10=a, 20=b, 30=c}", "20"],
      fu: [
        ["What do TreeMap's operations cost?", "O(log n) for get, put and remove, because it is a red-black tree."],
        ["How would you build an LRU cache?", "A `LinkedHashMap` in access order, overriding `removeEldestEntry`."],
      ],
    }),

  /* ---------------- Java 8 and later ---------------- */
  q("j8", "j8-streams-lazy", "What does it mean that streams are lazy?",
    "**Intermediate** operations like `filter` and `map` only describe the work. Nothing runs until a **terminal** operation such as `toList` or `findFirst` is called. Then elements flow through one at a time, and the stream can stop early.",
    {
      why: "It is a recipe, not cooking. And when you cook, you take one item through all the steps before the next, so `findFirst` can stop as soon as it has an answer.",
      trap: "Thinking `filter` processes the whole list, then `map` processes the result. Also reusing a stream: a second terminal operation throws `IllegalStateException`.",
      code: program(`var s = Stream.of(1, 2, 3, 4)\n    .filter(n -> { System.out.println("filter " + n); return n % 2 == 0; })\n    .map(n -> { System.out.println("map " + n); return n * 10; });\n\nSystem.out.println("nothing ran yet");\nSystem.out.println(s.findFirst().get());`, "", "import java.util.stream.*;"),
      out: ["nothing ran yet", "filter 1", "filter 2", "map 2", "20"],
      fu: [
        ["Which operations cannot work one element at a time?", "Stateful ones such as `sorted`: it must see everything before it can pass anything on."],
        ["Does a stream change the source list?", "No. It reads from it and produces a new result."],
      ],
    }),
  q("j8", "j8-map-flatmap", "What is the difference between map and flatMap?",
    "`map` turns each element into **one** result. `flatMap` turns each element into a **stream** of results and joins those streams into one. Use `flatMap` when you would otherwise get a list of lists.",
    {
      why: "Three boxes of chocolates. `map` can tell you something about each box, so you get three answers. `flatMap` empties all the boxes onto one tray.",
      trap: "Using `map` with a function that returns an `Optional` or a stream, and ending up with `Optional<Optional<T>>`.",
      code: program(`var orders = List.of(List.of("pen", "ink"), List.of("pad"));\n\nSystem.out.println(orders.stream().map(List::size).toList());\nSystem.out.println(orders.stream().flatMap(List::stream).toList());`),
      out: ["[2, 1]", "[pen, ink, pad]"],
      fu: [
        ["What does `flatMap` do on an Optional?", "The same idea: if your function already returns an Optional, it avoids wrapping it twice."],
        ["`toList()` vs `collect(Collectors.toList())`?", "`toList()` (Java 16+) returns an unmodifiable list. The collector makes no promise, though today it gives an ArrayList."],
      ],
    }),
  q("j8", "j8-functional-interfaces", "What is a functional interface? Name the common ones.",
    "An interface with exactly **one abstract method**, so a lambda can implement it. The main four: `Function<T,R>` takes one and returns one, `Predicate<T>` returns true or false, `Consumer<T>` takes one and returns nothing, `Supplier<T>` takes nothing and returns one.",
    {
      why: "A lambda is just a method body with no name. The interface gives it the name and types. Think of the four as shapes: in→out, in→yes/no, in→nothing, nothing→out.",
      trap: "Saying it can have only one method. It can have any number of `default` and `static` methods; only the abstract count matters.",
      code: program(`Function<String, Integer> length = s -> s.length();\nPredicate<Integer> big = n -> n > 3;\nSupplier<String> name = () -> "Asha";\nConsumer<Object> print = System.out::println;\n\nprint.accept(length.apply(name.get()));\nprint.accept(big.test(4));`, "", "import java.util.function.*;"),
      out: ["4", "true"],
      fu: [
        ["Is `@FunctionalInterface` required?", "No. It just makes the compiler fail if someone adds a second abstract method."],
        ["Can a lambda use a local variable?", "Only if it is effectively final, meaning never reassigned."],
      ],
    }),
  q("j8", "j8-optional", "What is Optional for, and how do you use it well?",
    "It is a **return type** that says \"there may be no value\", so the caller has to deal with it. Chain `map`, then finish with `orElse`, `orElseGet` or `orElseThrow`. Do not use it for fields or parameters.",
    {
      why: "It is a box that may be empty, with the label on the outside. A plain `null` looks like a real value until it blows up.",
      trap: "Calling `get()` without checking, which is just a null pointer with another name. Also `orElse(expensive())`: the argument is evaluated even when a value is present.",
      code: program(`Optional<String> user = Optional.of("asha");\n\nSystem.out.println(user.map(String::toUpperCase).orElse("guest"));\nuser.orElse(load());               // load() still runs\nSystem.out.println("---");\nuser.orElseGet(() -> load());      // not called\nSystem.out.println("done");`, "").replace("public class Main {", `public class Main {\n    static String load() {\n        System.out.println("loading default");\n        return "guest";\n    }\n`),
      out: ["ASHA", "loading default", "---", "done"],
      fu: [
        ["What is the difference between `of` and `ofNullable`?", "`of(null)` throws `NullPointerException`; `ofNullable(null)` gives an empty Optional."],
        ["What should a method returning a list do when there is nothing?", "Return an empty list, not an Optional and not `null`."],
      ],
    }),
  q("j8", "j8-parallel-streams", "When would you use a parallel stream, and what can go wrong?",
    "Only for **CPU-heavy** work on a **large** set of independent items, after measuring. All parallel streams share one pool, the **common ForkJoinPool**, so a blocking call in one slows the others. Shared mutable state gives wrong results.",
    {
      why: "Splitting work among cooks helps if there is a lot of chopping. For three sandwiches the coordination costs more than the work, and if one cook waits on a delivery, the shared kitchen backs up.",
      trap: "Adding `.parallel()` to database or HTTP calls to \"make it faster\", or adding to a plain `ArrayList` from `forEach`.",
      code: program(`// unsafe: many threads add to one ArrayList\n// IntStream.range(0, 10_000).parallel().forEach(list::add);\n\n// safe: let the stream build the result, order is kept\nList<Integer> list = IntStream.range(0, 10_000)\n    .parallel().boxed().toList();\n\nSystem.out.println(list.size() + " " + list.get(9_999));`, "", "import java.util.*;\nimport java.util.stream.*;"),
      out: ["10000 9999"],
      fu: [
        ["How many threads does it use?", "By default about one per CPU core: the common pool has cores minus one workers, and the calling thread helps."],
        ["Which sources split well?", "Arrays, `ArrayList` and number ranges. A `LinkedList` or an I/O source splits poorly."],
      ],
    }),
  q("j8", "j8-records", "What is a record, and when would you use one?",
    "A short way to declare a class that just **carries data** (Java 16+). From `record Point(int x, int y)` you get final fields, a constructor, accessors `x()` and `y()`, `equals`, `hashCode` and `toString`. Good for DTOs and map keys.",
    {
      why: "It replaces forty lines of boilerplate with one, and it cannot drift: add a component and `equals` and `hashCode` include it automatically.",
      trap: "Calling it deeply immutable. A `List` inside a record can still be changed. It also cannot be a JPA entity, which needs a no-argument constructor and a non-final class.",
      code: program(`Range a = new Range(1, 5);\nSystem.out.println(a);\nSystem.out.println(a.equals(new Range(1, 5)));\nSystem.out.println(a.hi());\ntry {\n    new Range(5, 1);\n} catch (IllegalArgumentException e) {\n    System.out.println(e.getMessage());\n}`,
        `record Range(int lo, int hi) {\n    Range {                              // compact constructor: validate\n        if (lo > hi) throw new IllegalArgumentException("lo > hi");\n    }\n}`, ""),
      out: ["Range[lo=1, hi=5]", "true", "5", "lo > hi"],
      fu: [
        ["Can a record extend a class?", "No. It already extends `java.lang.Record`. It can implement interfaces."],
        ["Can you add methods or fields?", "Methods and static fields yes; extra instance fields no."],
      ],
    }),
  q("j8", "j8-sealed-pattern", "What are sealed types and pattern matching in switch?",
    "A **sealed** interface lists exactly which types may implement it (Java 17). A **pattern matching switch** (Java 21) branches on the type and gives you the variable already cast. Together, the compiler checks you handled **every** case.",
    {
      why: "Like a form with a fixed set of tick boxes. Add a new shape later and every switch that forgot it stops compiling, so you find out before your users do.",
      trap: "Adding a `default` branch. It silences exactly the compile error that would have told you about a new subtype.",
      code: program(`System.out.println(area(new Square(3)));\nSystem.out.println(area(new Rect(2, 5)));`,
        `sealed interface Shape permits Square, Rect {}\nrecord Square(int side) implements Shape {}\nrecord Rect(int w, int h) implements Shape {}`, "")
        .replace("public class Main {", `public class Main {\n    static int area(Shape s) {\n        return switch (s) {                       // no default needed\n            case Square q -> q.side() * q.side();\n            case Rect(int w, int h) -> w * h;     // takes the record apart\n        };\n    }\n`),
      out: ["9", "10"],
      fu: [
        ["What can a permitted subclass be?", "It must be `final`, `sealed` or `non-sealed`. Records are already final."],
        ["How is this different from an enum?", "An enum is a fixed set of single objects. A sealed type is a fixed set of classes, each with its own data."],
      ],
    }),
];

/* ================= diagrams ================= */
export const FIGS = {};
const fig = (id, legend, steps) => (FIGS[`java-${id}`] = { legend, steps });
const G = (grid, nodes, edges = []) => ({ grid, nodes, edges });
const E = (from, to, label, flow = false) => ({ from, to, label, flow });

{
  const co = (lit) => B("co", [0, 0.5], "Checkout", "calls pay()", "stack", { lit });
  const pay = (lit) => B("p", [1, 0.5], "Payment", "interface", "meta", { lit });
  const card = (lit, rows) => B("c", [2, 0], "Card", "pays by card", "heap", { lit, rows });
  const upi = (lit) => B("u", [2, 1], "Upi", "pays by UPI", "heap", { lit });
  fig("oop-pillars", [["stack", "Caller"], ["meta", "Contract"], ["heap", "Implementations"]], [
    S("Abstraction", "Checkout sees only the contract", "**Abstraction**: checkout knows there is a `pay()`, nothing about how.", G([3, 2], [co(true), pay(true)], [E("co", "p", "uses", true)])),
    S("Encapsulation", "Each class hides its own data", "**Encapsulation**: `Card` keeps `spent` private. Only its own methods change it.", G([3, 2], [co(), pay(), card(true, [R("private", "spent")])], [E("co", "p", "uses"), E("c", "p", "is a")])),
    S("Inheritance", "Card and Upi are both Payments", "**Inheritance**: both take on the `Payment` type, so either can be used where a `Payment` is expected.", G([3, 2], [co(), pay(true), card(false), upi(true)], [E("co", "p", "uses"), E("c", "p", "is a", true), E("u", "p", "is a", true)])),
    S("Polymorphism", "One call, different behaviour", "**Polymorphism**: the same line `p.pay(100)` runs the card code or the UPI code, depending on the object.", G([3, 2], [co(true), pay(), card(true), upi(true)], [E("co", "p", "pay()", true), E("c", "p"), E("u", "p")])),
  ]);
}
{
  const car = (lit, type = "Car") => B("car", [0, 0.5], type, "has an engine", "stack", { lit });
  const eng = (lit) => B("e", [1, 0.5], "Engine", "interface", "meta", { lit });
  const petrol = (lit) => B("p", [2, 0], "Petrol", "run(): vroom", "heap", { lit });
  const el = (lit) => B("el", [2, 1], "Electric", "run(): hum", "heap", { lit });
  fig("oop-composition", [["stack", "Owner"], ["meta", "Interface"], ["heap", "Parts"], ["dead", "Problem"]], [
    S("Inheritance", "Inheritance drags everything along", "`ElectricCar extends PetrolCar` to reuse code, and now an electric car has `refuel()`.", G([3, 2], [B("pc", [0, 0.5], "PetrolCar", "refuel()", "dead"), B("ec", [1.5, 0.5], "ElectricCar", "refuel() ??", "dead", { lit: true })], [E("ec", "pc", "extends", true)])),
    S("Has-a", "Hold an Engine instead", "The car keeps a field of type `Engine` and **delegates** to it.", G([3, 2], [car(true), eng(true)], [E("car", "e", "has", true)])),
    S("Plug in", "Pass the part in", "`new Car(new Petrol())`: the car does not care which engine it got.", G([3, 2], [car(), eng(), petrol(true)], [E("car", "e", "has"), E("p", "e", "is a", true)])),
    S("Swap", "Swap without touching Car", "A new engine is a new class. `Car` does not change.", G([3, 2], [car(), eng(true), petrol(), el(true)], [E("car", "e", "has"), E("p", "e"), E("el", "e", "is a", true)])),
  ]);
}
{
  const v = (lit) => B("v", [0, 0.5], "a", "type: Animal", "stack", { lit, w: 130 });
  const obj = (lit) => B("o", [1, 0.5], "Dog object", "real type: Dog", "heap", { lit });
  const am = (lit) => B("am", [2, 0], "Animal.sound()", "\"...\"", "meta", { lit });
  const dm = (lit) => B("dm", [2, 1], "Dog.sound()", "\"Woof\"", "meta", { lit });
  fig("oop-overload-override", [["stack", "Variable"], ["heap", "Object"], ["meta", "Methods"]], [
    S("Two types", "One variable, two types", "`Animal a = new Dog();` The variable is declared `Animal`; the object really is a `Dog`.", G([3, 2], [v(true), obj(true)], [E("v", "o", "points", true)])),
    S("Compile", "Compiler looks at the variable", "For **overloads**, `greet(a)` picks `greet(Animal)` because that is all the compiler knows.", G([3, 2], [v(true), obj(), B("g", [1, 1.5], "greet(Animal)", "chosen early", "meta", { lit: true })], [E("v", "o"), E("v", "g", "compile", true)])),
    S("Run time", "JVM looks at the object", "For **overrides**, `a.sound()` runs the method of the real object: `Dog.sound()`.", G([3, 2], [v(), obj(true), am(), dm(true)], [E("v", "o", "a.sound()", true), E("o", "dm", "runs", true)])),
  ]);
}
{
  const key = (id, at, t, note, lit) => B(id, at, t, note, "stack", { lit });
  const bk = (id, at, n, items, lit, color = "heap") => B(id, at, `Bucket ${n}`, "", color, { lit, rows: items.map((i) => R("", i)) });
  fig("oop-equals-hashcode", [["stack", "Key"], ["heap", "Bucket"], ["dead", "Wrong bucket"]], [
    S("Add", "hashCode picks the bucket", "`set.add(user1)`: the hash code decides where it is stored.", G([2, 2], [key("a", [0, 0], "user id=1", "hash → 3", true), bk("b3", [1, 0], 3, ["user id=1"], true)], [E("a", "b3", "store", true)])),
    S("Find", "Same hash, then equals", "`set.contains(user2)` with an equal user: same hash, same bucket, `equals` says yes.", G([2, 2], [key("a", [0, 0], "equal user", "hash → 3", true), bk("b3", [1, 0], 3, ["user id=1"], true)], [E("a", "b3", "found", true)])),
    S("Broken", "No hashCode: wrong bucket", "Without your own `hashCode`, an equal object gets a different number. It looks in another bucket and finds nothing.", G([2, 2], [key("a", [0, 1], "equal user", "hash → 7", true), bk("b3", [1, 0], 3, ["user id=1"]), bk("b7", [1, 1], 7, ["(empty)"], true, "dead")], [E("a", "b7", "miss", true)])),
  ]);
}
{
  const inp = (items, lit) => B("in", [0, 0], "input", "caller's list", "stack", { lit, rows: items.map((i) => R("", i)) });
  const user = (lit) => B("u", [1.4, 1], "User", "final field", "meta", { lit });
  const list = (items, lit, at, title, note) => B("l", at, title, note, "heap", { lit, rows: items.map((i) => R("", i)) });
  fig("oop-immutable", [["stack", "Caller"], ["meta", "Your object"], ["heap", "List"], ["dead", "Leak"]], [
    S("Leak", "Storing the caller's list", "If the constructor just does `this.tags = tags`, both point at the **same** list.", G([3, 2], [inp(["a"], true), B("u", [1.4, 0], "User", "final field", "dead", { lit: true })], [E("u", "in", "same", true)])),
    S("Copy", "Copy it on the way in", "`List.copyOf(tags)` gives the object its **own** unmodifiable list.", G([3, 2], [inp(["a"]), user(true), list(["a"], true, [0, 1], "own copy", "unmodifiable")], [E("u", "l", "owns", true)])),
    S("Safe", "Outside changes stay outside", "The caller adds `b`. The `User` still has only `a`.", G([3, 2], [inp(["a", "b"], true), user(), list(["a"], false, [0, 1], "own copy", "unchanged")], [E("u", "l", "owns")])),
  ]);
}
{
  const nm = B("n", [0, 0], "name", "caller", "stack");
  const sv = (lit, note = "copy of ref") => B("s", [0, 1], "s", note, "meta", { lit });
  const o = (text, lit) => B("o", [1.4, 0], "Object 1", "builder", "heap", { lit, rows: [R("", text)] });
  fig("oop-pass-by-value", [["stack", "Caller variable"], ["meta", "Parameter"], ["heap", "Object"]], [
    S("Call", "The reference is copied", "`change(name)` copies the reference into `s`. Two variables, **one** object.", G([3, 2], [nm, sv(true), o("Asha", true)], [E("n", "o", "points"), E("s", "o", "points", true)])),
    S("Mutate", "Changing the object is visible", "`s.append(\"!\")` edits the shared object, so `name` sees `Asha!`.", G([3, 2], [nm, sv(true), o("Asha!", true)], [E("n", "o", "sees it"), E("s", "o", "append", true)])),
    S("Reassign", "Reassigning is not", "`s = new StringBuilder(\"Ravi\")` only moves the copy. `name` still points at Object 1.", G([3, 2], [nm, sv(true, "reassigned"), o("Asha!"), B("o2", [1.4, 1], "Object 2", "builder", "heap", { lit: true, rows: [R("", "Ravi")] })], [E("n", "o", "same"), E("s", "o2", "now", true)])),
  ]);
}
{
  const key = (t, note) => B("k", [0, 0.5], t, note, "stack", { lit: true });
  const table = (hot, lit) => B("t", [1, 0.5], "table", "array of 16", "meta", { lit, rows: [0, 1, 2, 3].map((i) => R("", `slot ${i}`, undefined, { hot: i === hot })) });
  const n1 = (lit, v = "1") => B("n1", [2.2, 0.5], "Aa", `value ${v}`, "heap", { lit, w: 120 });
  const n2 = (lit) => B("n2", [3.2, 0.5], "BB", "value 2", "heap", { lit, w: 120 });
  fig("coll-hashmap-internals", [["stack", "Call"], ["meta", "Bucket array"], ["heap", "Entries"]], [
    S("Hash", "The hash picks a slot", "`put(\"Aa\", 1)`: hash code → index into the array.", G([4, 1], [key("put Aa", "hash → 0"), table(0, true)], [E("k", "t", "index", true)])),
    S("Store", "The entry goes in that slot", "The slot was empty, so the entry (key, value, hash) is stored there.", G([4, 1], [key("put Aa", "hash → 0"), table(0), n1(true)], [E("k", "t"), E("t", "n1", "slot 0", true)])),
    S("Collision", "Same slot: chain it", "`BB` has the same hash. `equals` says it is a different key, so it is linked after `Aa`.", G([4, 1], [key("put BB", "hash → 0"), table(0), n1(), n2(true)], [E("k", "t"), E("t", "n1"), E("n1", "n2", "next", true)])),
    S("Get", "get walks the chain", "`get(\"BB\")` jumps to slot 0, then compares with `equals` until it matches.", G([4, 1], [key("get BB", "hash → 0"), table(0, true), n1(), n2(true)], [E("k", "t", "index", true), E("t", "n1", "", true), E("n1", "n2", "equals", true)])),
  ]);
}
{
  const t = (size, used, lit, color = "meta", id = "t", at = [0, 0]) => B(id, at, `table of ${size}`, used, color, { lit });
  fig("coll-hashmap-resize", [["meta", "Table"], ["heap", "Bucket"], ["engine", "Tree"], ["dead", "Old"]], [
    S("Threshold", "16 slots, limit 12", "Default: 16 slots × load factor 0.75 = room for 12 entries.", G([2, 2], [t(16, "12 entries", true)])),
    S("Resize", "The 13th entry doubles it", "A new array of 32 is made and the entries are moved over.", G([2, 2], [t(16, "full", false, "dead"), t(32, "13 entries", true, "meta", "n", [1, 0])], [E("t", "n", "double", true)])),
    S("Split", "Each entry stays or jumps 16", "An entry in slot 5 goes to slot 5 or slot 21 (5 + 16). One extra bit of the hash decides.", G([2, 2], [B("o", [0, 0.5], "old slot 5", "of 16", "dead"), B("a", [1, 0], "slot 5", "bit is 0", "heap", { lit: true }), B("b", [1, 1], "slot 21", "bit is 1", "heap", { lit: true })], [E("o", "a", "stay", true), E("o", "b", "move", true)])),
    S("Tree", "A very long chain becomes a tree", "If one bucket passes 8 entries and the table has 64+ slots, only that bucket becomes a red-black tree.", G([2, 2], [B("l", [0, 0.5], "long chain", "9 entries: O(n)", "heap"), B("tr", [1, 0.5], "red-black tree", "O(log n)", "engine", { lit: true })], [E("l", "tr", "treeify", true)])),
  ]);
}
{
  const cell = (i, v, lit) => B(`a${i}`, [i, 0], v, `index ${i}`, "heap", { lit, w: 100 });
  const node = (i, v, lit) => B(`n${i}`, [i, 1], v, "node", "meta", { lit, w: 100 });
  const arr = (hot) => ["A", "B", "C"].map((v, i) => cell(i, v, i === hot));
  const chain = (n) => ["A", "B", "C"].map((v, i) => node(i, v, i < n));
  const links = (n) => [E("n0", "n1", "next", n > 1), E("n1", "n2", "next", n > 2)];
  fig("coll-arraylist-linkedlist", [["heap", "ArrayList slots"], ["meta", "LinkedList nodes"]], [
    S("Array", "ArrayList: side by side", "One block of slots next to each other.", G([3, 2], arr(-1))),
    S("get(2)", "Jump straight there", "`get(2)` computes the position and reads it. **O(1)**.", G([3, 2], arr(2))),
    S("Linked", "LinkedList: a chain", "Each element is a separate node pointing to its neighbours.", G([3, 2], [...arr(-1), ...chain(0)], links(0))),
    S("Walk", "get(2) must walk", "Start at one end and follow links until you arrive. **O(n)**.", G([3, 2], [...arr(2), ...chain(3)], links(3))),
  ]);
}
{
  const list = (mod, items, lit) => B("l", [1.4, 0.5], "ArrayList", `modCount = ${mod}`, "heap", { lit, rows: items.map((i) => R("", i)) });
  const it = (note, lit, color = "meta") => B("i", [0, 0.5], "Iterator", note, color, { lit });
  fig("coll-fail-fast", [["meta", "Iterator"], ["heap", "List"], ["dead", "Failure"]], [
    S("Start", "The iterator notes the count", "A for-each loop creates an iterator. It remembers `modCount = 4`.", G([3, 1], [it("expects 4", true), list(4, ["1", "2", "3", "4"], true)], [E("i", "l", "reads", true)])),
    S("Change", "You remove inside the loop", "`list.remove(...)` bumps `modCount` to 5. The iterator is not told.", G([3, 1], [it("expects 4"), list(5, ["2", "3", "4"], true)], [E("i", "l", "reads")])),
    S("Throw", "Next step: counts differ", "On `next()` it sees 5 instead of 4 and throws `ConcurrentModificationException`.", G([3, 1], [it("4 ≠ 5: throw", true, "dead"), list(5, ["2", "3", "4"])], [E("i", "l", "next()", true)])),
  ]);
}
{
  const t = (id, row, note, lit) => B(id, [0, row], `Thread ${id}`, note, "stack", { lit, w: 140 });
  const bk = (id, row, title, note, lit, color = "heap") => B(id, [1.5, row], title, note, color, { lit });
  fig("coll-concurrenthashmap-internals", [["stack", "Thread"], ["heap", "Bucket"], ["engine", "Locked bucket"]], [
    S("Empty", "Empty bucket: no lock", "Thread A inserts with **compare-and-set**: \"put it here only if still empty\".", G([3, 3], [t("A", 0, "writes", true), bk("b0", 0, "bucket 0", "was empty", true)], [E("A", "b0", "CAS", true)])),
    S("Occupied", "Used bucket: lock just that one", "Thread B writes to a bucket with entries, so it locks that bucket's first node.", G([3, 3], [t("A", 0, "writes"), t("B", 1, "writes", true), bk("b0", 0, "bucket 0", "done"), bk("b1", 1, "bucket 1", "locked by B", true, "engine")], [E("A", "b0"), E("B", "b1", "lock", true)])),
    S("Wait", "Only the same bucket waits", "Thread C wants bucket 1 too, so it waits. Writers to other buckets carry on.", G([3, 3], [t("A", 0, "writes"), t("B", 1, "writes"), t("C", 2, "waiting", true), bk("b0", 0, "bucket 0", "free"), bk("b1", 1, "bucket 1", "locked by B", true, "engine")], [E("A", "b0"), E("B", "b1"), E("C", "b1", "waits", true)])),
    S("Read", "Reads do not lock", "Thread D reads bucket 1 while it is locked for writing. `get` never blocks on it.", G([3, 3], [t("B", 1, "writes"), t("D", 2, "reads", true), bk("b1", 1, "bucket 1", "locked by B", false, "engine")], [E("B", "b1"), E("D", "b1", "get", true)])),
  ]);
}
{
  const src = (note, lit) => B("s", [0, 0], "source", note, "heap", { lit, w: 130 });
  const f = (note, lit) => B("f", [1, 0], "filter", note, "meta", { lit, w: 130 });
  const m = (note, lit) => B("m", [2, 0], "map", note, "meta", { lit, w: 130 });
  const end = (note, lit) => B("e", [3, 0], "findFirst", note, "engine", { lit, w: 130 });
  const edges = (n) => [E("s", "f", "", n > 0), E("f", "m", "", n > 1), E("m", "e", "", n > 2)];
  fig("j8-streams-lazy", [["heap", "Data"], ["meta", "Intermediate"], ["engine", "Terminal"]], [
    S("Build", "Building runs nothing", "`filter` and `map` are only added to the plan.", G([4, 1], [src("1 2 3 4"), f("even?"), m("× 10")], edges(0).slice(0, 2))),
    S("Pull", "The terminal op starts it", "`findFirst` asks for one result. Element `1` goes in and `filter` drops it.", G([4, 1], [src("sends 1", true), f("1: dropped", true), m("× 10"), end("waiting", true)], edges(1))),
    S("Through", "One element goes all the way", "`2` passes the filter, is mapped to `20`, and reaches the end.", G([4, 1], [src("sends 2", true), f("2: passes", true), m("2 → 20", true), end("gets 20", true)], edges(3))),
    S("Stop", "3 and 4 are never touched", "It has its answer, so the stream stops.", G([4, 1], [src("3 4 unused"), f("idle"), m("idle"), end("result 20", true)], edges(0))),
  ]);
}
{
  const l = (id, row, t, note, lit) => B(id, [0, row], t, note, "heap", { lit, w: 140 });
  const inp = (lit) => [l("a", 0, "[pen, ink]", "order 1", lit), l("b", 1, "[pad]", "order 2", lit)];
  fig("j8-map-flatmap", [["heap", "Input"], ["meta", "map result"], ["engine", "flatMap result"]], [
    S("Input", "A list of lists", "Two orders, each with its own items.", G([2, 2], inp(true))),
    S("map", "map: one in, one out", "`map(List::size)` gives exactly one result per order.", G([2, 2], [...inp(), B("x", [1.4, 0], "2", "size", "meta", { lit: true, w: 110 }), B("y", [1.4, 1], "1", "size", "meta", { lit: true, w: 110 })], [E("a", "x", "map", true), E("b", "y", "map", true)])),
    S("flatMap", "flatMap: pour into one", "`flatMap(List::stream)` opens each list and joins the items into one stream.", G([2, 2], [...inp(), B("z", [1.4, 0.5], "one stream", "", "engine", { lit: true, rows: [R("", "pen"), R("", "ink"), R("", "pad")] })], [E("a", "z", "flatMap", true), E("b", "z", "", true)])),
  ]);
}
{
  const src = B("s", [0, 0.5], "10,000 items", "source", "heap", { w: 140 });
  const w = (id, row, title, note, lit, color = "pool") => B(id, [1.3, row], title, note, color, { lit });
  const out = (lit) => B("r", [2.6, 0.5], "Result", "combined", "engine", { lit, w: 130 });
  fig("j8-parallel-streams", [["heap", "Data"], ["pool", "Common pool"], ["engine", "Result"], ["dead", "Blocked"]], [
    S("Split", "The data is split", "The source is cut into chunks, one for each worker.", G([3, 2], [src, w("a", 0, "Worker 1", "first half", true), w("b", 1, "Worker 2", "second half", true)], [E("s", "a", "chunk", true), E("s", "b", "chunk", true)])),
    S("Combine", "Results are joined", "Each worker finishes its part, then the parts are merged.", G([3, 2], [src, w("a", 0, "Worker 1", "done"), w("b", 1, "Worker 2", "done"), out(true)], [E("s", "a"), E("s", "b"), E("a", "r", "", true), E("b", "r", "", true)])),
    S("Blocking", "One shared pool", "If workers sit waiting on a database, every other parallel stream in the app waits for the same workers.", G([3, 2], [w("a", 0, "Worker 1", "waits on DB", true, "dead"), w("b", 1, "Worker 2", "waits on DB", true, "dead"), B("o", [0, 0.5], "Other stream", "no free worker", "stack", { lit: true })], [E("o", "a", "", true), E("o", "b", "", true)])),
  ]);
}
