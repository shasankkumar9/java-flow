// Java lessons added from the study plan. Same step format as app/lessons.js.

const F = (name, vars, extra = {}) => ({ id: `f-${name.replace(/\W/g, "")}`, name, vars, ...extra });
const main = (...vars) => F("main()", vars);
const S = (id, text) => ({ id, text });

/* ---------- Type casting ---------- */

const castVars = {
  whole: { t: "int", n: "whole", v: "7" },
  wide: { t: "double", n: "wide", v: "7.0" },
  price: { t: "double", n: "price", v: "3.99" },
  cut: { t: "int", n: "cut", v: "3" },
  b: { t: "byte", n: "b", v: "-56" },
};
const hot = (v) => ({ ...v, hot: true });

export const casting = {
  id: "casting",
  tab: "Type casting",
  title: "Type casting: changing how a value is seen",
  figure: "memory",
  legend: [["stack", "Call stack"], ["pool", "String pool"], ["hot", "Just changed"], ["dead", "Exception"], ["ref", "Reference"]],
  files: {
    source: {
      name: "Casting.java",
      code: `int whole = 7;
double wide = whole;          // widening: automatic
double price = 3.99;
int cut = (int) price;        // narrowing: you must ask
byte b = (byte) 200;          // too big for a byte

Object o = "Ada";             // upcast: automatic
String s = (String) o;        // downcast: checked at runtime
Integer n = (Integer) o;      // ClassCastException`,
    },
  },
  steps: [
    {
      short: "Widening",
      lines: [1, 2],
      title: "Widening happens automatically",
      body: "An `int` fits inside a `double` with room to spare, so Java converts it for you: `wide` becomes **7.0**. Going from a smaller type to a bigger one never loses information.",
      key: "byte → short → int → long → float → double: left to right is automatic.",
      state: { frames: [main(castVars.whole, hot(castVars.wide))], pool: [], objects: [] },
    },
    {
      short: "Narrowing",
      lines: [3, 4],
      title: "Narrowing needs an explicit cast",
      body: "`(int) price` squeezes 3.99 into an `int`. The decimals are **cut off, not rounded**, so `cut` is **3**. Java makes you write the cast because information can be lost.",
      key: "A cast says: I know this might lose data.",
      state: { frames: [main(castVars.whole, castVars.wide, castVars.price, hot(castVars.cut))], pool: [], objects: [] },
    },
    {
      short: "Overflow",
      lines: [5],
      title: "Too big for the target: it wraps around",
      body: "A `byte` holds -128 to 127. 200 does not fit, so the extra bits are dropped and the value **wraps around** to **-56**. No error, just a surprising number.",
      key: "Narrowing casts can silently produce wrong values.",
      state: { frames: [main(castVars.whole, castVars.wide, castVars.price, castVars.cut, hot(castVars.b))], pool: [], objects: [] },
    },
    {
      short: "Downcast",
      lines: [7, 8],
      title: "Casting a reference changes the label, not the object",
      body: "`Object o = \"Ada\"` stores an arrow to a String but only lets you use it as an Object. `(String) o` gives you a String-typed arrow to the **same** object. Nothing is copied or converted.",
      key: "Reference casts never change the object on the heap.",
      state: { frames: [main(castVars.b, { t: "Object", n: "o", ref: "s-ada" }, { t: "String", n: "s", ref: "s-ada", hot: true })], pool: [S("s-ada", '"Ada"')], objects: [] },
    },
    {
      short: "Bad cast",
      lines: [9],
      title: "A wrong downcast throws ClassCastException",
      body: "The JVM checks every downcast at runtime. The object is a String, not an Integer, so `(Integer) o` throws a **ClassCastException**. Use `o instanceof Integer` first when you are not sure.",
      key: "Downcasts are checked at runtime; upcasts never fail.",
      output: ["Exception in thread \"main\" java.lang.ClassCastException:", "  class java.lang.String cannot be cast to class java.lang.Integer"],
      state: {
        frames: [F("main()", [{ t: "Object", n: "o", ref: "s-ada" }, { t: "String", n: "s", ref: "s-ada" }, { t: "", n: "throws", ref: "o-cce", hot: true }], { status: "throwing" })],
        pool: [S("s-ada", '"Ada"')],
        objects: [{ id: "o-cce", title: "ClassCastException", fields: [] }],
      },
    },
  ],
};

/* ---------- Strings: == vs equals ---------- */

const strFrame = (...more) => main({ t: "String", n: "a", ref: "s-ada" }, { t: "String", n: "b", ref: "s-ada" }, { t: "String", n: "c", ref: "o-str" }, ...more);
const newStr = { id: "o-str", title: "String", sub: "new", fields: [{ t: "chars", n: "value", v: '"Ada"' }] };

export const strings = {
  id: "strings",
  tab: "Strings: == vs equals()",
  title: "Strings: == compares arrows, equals() compares text",
  figure: "memory",
  legend: [["stack", "Call stack"], ["pool", "String pool"], ["heap", "Heap"], ["hot", "Just changed"], ["ref", "Reference"]],
  files: {
    source: {
      name: "Compare.java",
      code: `String a = "Ada";
String b = "Ada";
String c = new String("Ada");

System.out.println(a == b);        // true
System.out.println(a == c);        // false
System.out.println(a.equals(c));   // true

String d = a + "!";                // a brand-new String`,
    },
  },
  steps: [
    {
      short: "Literals",
      lines: [1, 2],
      title: "Two literals share one pooled String",
      body: "Both `a` and `b` use the literal `\"Ada\"`, so Java hands out the **same** pooled object twice. Two variables, two arrows, one String.",
      key: "Identical literals are stored once in the String pool.",
      state: { frames: [main({ t: "String", n: "a", ref: "s-ada" }, { t: "String", n: "b", ref: "s-ada", hot: true })], pool: [S("s-ada", '"Ada"')], objects: [] },
    },
    {
      short: "new String",
      lines: [3],
      title: "new String always makes a new object",
      body: "`new String(\"Ada\")` skips the pool and builds a **separate** String on the heap with the same characters. Now there are two objects that both say Ada.",
      key: "new always creates a new object.",
      state: { frames: [strFrame()], pool: [S("s-ada", '"Ada"')], objects: [newStr] },
    },
    {
      short: "==",
      lines: [5, 6],
      title: "== asks: do the arrows point at the same object?",
      body: "`a == b` is **true** because both arrows end at the pooled String. `a == c` is **false**: the text is the same, but `c` points at a different object.",
      key: "== on objects compares references, not contents.",
      output: ["true", "false"],
      state: { frames: [strFrame()], pool: [S("s-ada", '"Ada"')], objects: [newStr] },
    },
    {
      short: "equals",
      lines: [7],
      title: "equals() compares the characters",
      body: "`a.equals(c)` walks both Strings character by character: A-d-a vs A-d-a, so it is **true**. Always use `equals()` to compare text.",
      key: "Use equals() for content; == only for identity.",
      output: ["true", "false", "true"],
      state: { frames: [strFrame()], pool: [S("s-ada", '"Ada"')], objects: [newStr] },
    },
    {
      short: "Immutable",
      lines: [9],
      title: "Strings never change; + makes a new one",
      body: "Strings are **immutable**. `a + \"!\"` cannot modify \"Ada\", so it builds a new String \"Ada!\" on the heap. `a` still points at the original. Building strings in a loop with + creates a new object every time; `StringBuilder` avoids that.",
      key: "Immutable: every String change produces a new object.",
      output: ["true", "false", "true"],
      state: { frames: [strFrame({ t: "String", n: "d", ref: "o-str2", hot: true })], pool: [S("s-ada", '"Ada"')], objects: [newStr, { id: "o-str2", title: "String", sub: "new", fields: [{ t: "chars", n: "value", v: '"Ada!"' }] }] },
    },
  ],
};

/* ---------- while, do-while, break & continue ---------- */

const nV = (v, h) => ({ t: "int", n: "n", v, hot: h });
const iV = (v, h) => ({ t: "int", n: "i", v, hot: h });

export const loopsMore = {
  id: "loops-more",
  tab: "while, do-while, break & continue",
  title: "while, do-while, break and continue",
  figure: "memory",
  legend: [["stack", "Call stack"], ["hot", "Just changed"]],
  files: {
    source: {
      name: "Loops.java",
      code: `int n = 0;
while (n < 3) {
  n++;
}

do {
  n--;
} while (n > 5);       // false, but the body already ran once

for (int i = 1; i <= 5; i++) {
  if (i == 2) continue;   // skip the rest of this pass
  if (i == 4) break;      // leave the loop completely
  System.out.println(i);
}`,
    },
  },
  steps: [
    {
      short: "while",
      lines: [2, 3],
      title: "while checks first, then runs",
      body: "Each pass checks `n < 3` **before** running the body. `n` goes 0, 1, 2, 3, and when `3 < 3` is false the loop ends. If the condition were false at the start, the body would never run.",
      key: "while: test, body, test, body… zero or more times.",
      output: [],
      state: { frames: [main(nV("3", true))] },
    },
    {
      short: "do-while",
      lines: [6, 7, 8],
      title: "do-while runs first, then checks",
      body: "The body runs **before** the test, so `n--` happens once (n = **2**) even though `n > 5` is false. Use it when something must happen at least once, like showing a menu.",
      key: "do-while: always runs at least once.",
      output: [],
      state: { frames: [main(nV("2", true))] },
    },
    {
      short: "i = 1",
      lines: [10, 13],
      title: "for: i = 1 prints normally",
      body: "`i` starts at 1. Neither `if` matches, so the loop reaches `println` and prints **1**.",
      key: "A for loop is a while loop with the counter built in.",
      output: ["1"],
      state: { frames: [main(nV("2"), iV("1", true))] },
    },
    {
      short: "continue",
      lines: [11],
      title: "continue skips to the next pass",
      body: "At `i == 2`, `continue` jumps straight to `i++`, so nothing is printed for 2. The loop itself keeps going.",
      key: "continue = skip the rest of this pass only.",
      output: ["1"],
      state: { frames: [main(nV("2"), iV("2", true))] },
    },
    {
      short: "break",
      lines: [12],
      title: "break leaves the loop entirely",
      body: "`i = 3` prints **3**. At `i == 4`, `break` exits the loop at once: 4 and 5 are never reached and `i` goes out of scope.",
      key: "break = stop the loop now.",
      output: ["1", "3"],
      state: { frames: [main(nV("2"))] },
    },
  ],
};

/* ---------- Encapsulation & access modifiers ---------- */

const acc = (balance, hot) => ({ id: "o-acc", title: "Account", sub: "#1", fields: [{ t: "private int", n: "balance", v: balance, hot }] });
const accMain = () => main({ t: "Account", n: "acc", ref: "o-acc" });

export const encapsulation = {
  id: "encapsulation",
  tab: "Encapsulation & access modifiers",
  title: "Encapsulation: the object guards its own data",
  figure: "memory",
  legend: [["stack", "Call stack"], ["heap", "Heap"], ["hot", "Just changed"], ["dead", "Rejected"], ["ref", "Reference"]],
  files: {
    source: {
      name: "Account.java",
      code: `public class Account {
  private int balance;                 // hidden

  public int getBalance() { return balance; }

  public void deposit(int amount) {
    if (amount <= 0)
      throw new IllegalArgumentException("must be positive");
    balance += amount;
  }
}

Account acc = new Account();
acc.deposit(50);
acc.deposit(-10);
// acc.balance = 1000000;   // compile error: balance is private`,
    },
  },
  steps: [
    {
      short: "private",
      lines: [2, 13],
      title: "private fields are only reachable from inside",
      body: "`balance` is **private**: only code inside `Account` can read or write it. Other classes must go through the public methods. That is **encapsulation**: data plus the rules that protect it.",
      key: "Make fields private; expose behaviour, not data.",
      state: { frames: [accMain()], objects: [acc("0")] },
    },
    {
      short: "deposit(50)",
      lines: [6, 9, 14],
      title: "A public method changes the field safely",
      body: "`deposit(50)` runs with `this` pointing at the account. The amount passes the check, so `balance` becomes **50**.",
      key: "Methods are the only door into the object.",
      state: { frames: [accMain(), F("deposit(int)", [{ t: "Account", n: "this", ref: "o-acc" }, { t: "int", n: "amount", v: "50" }])], objects: [acc("50", true)] },
    },
    {
      short: "Rejected",
      lines: [7, 8, 15],
      title: "Bad input is stopped at the door",
      body: "`deposit(-10)` fails the check and throws before touching `balance`. Because nobody can write the field directly, an account can **never** hold an invalid value.",
      key: "Validation in one place keeps every object valid.",
      state: { frames: [accMain(), F("deposit(int)", [{ t: "Account", n: "this", ref: "o-acc" }, { t: "int", n: "amount", v: "-10" }, { t: "", n: "throws", ref: "o-iae", hot: true }], { status: "throwing" })], objects: [acc("50"), { id: "o-iae", title: "IllegalArgumentException", fields: [] }] },
    },
    {
      short: "Modifiers",
      lines: [16],
      title: "The compiler enforces access",
      body: "`acc.balance = 1000000` does not even compile. The four levels: **public** (everyone), **protected** (same package + subclasses), no modifier (same package), **private** (same class). A **POJO** is simply a class like this: private fields with getters and setters.",
      key: "Access modifiers are checked at compile time.",
      state: { frames: [accMain()], objects: [acc("50")] },
    },
  ],
};

/* ---------- Inheritance ---------- */

const animalClass = { id: "c-animal", title: "Animal.class", sub: "class", tone: "meta", col: 1, fields: [{ t: "method", n: "speak()" }] };
const dogClass = { id: "c-dog", col: 1, title: "Dog.class", sub: "extends Animal", tone: "meta", fields: [{ t: "super", n: "parent", ref: "c-animal" }] };
const dogObj = (name, tricks, hot = {}) => ({ id: "o-dog", col: 0, title: "Dog", sub: "#1", fields: [{ t: "class", n: "type", ref: "c-dog" }, { t: "Animal", n: "name", ...(name ? { ref: name } : { v: "null" }), hot: hot.name }, { t: "Dog", n: "tricks", v: tricks, hot: hot.tricks }] });
const rex = S("s-rex", '"Rex"');

export const inheritance = {
  id: "inheritance",
  tab: "Inheritance",
  title: "Inheritance: a Dog is an Animal, plus more",
  figure: "memory",
  legend: [["stack", "Call stack"], ["meta", "Class"], ["heap", "Object"], ["hot", "Just changed"], ["ref", "Reference"]],
  files: {
    source: {
      name: "Dog.java",
      code: `class Animal {
  String name;
  Animal(String name) { this.name = name; }
  void speak() { System.out.println("..."); }
}

class Dog extends Animal {
  int tricks;
  Dog(String name) { super(name); tricks = 0; }
}

Dog rex = new Dog("Rex");
rex.speak();              // inherited from Animal`,
    },
  },
  steps: [
    {
      short: "Object",
      lines: [12],
      title: "One object holds the fields of both classes",
      body: "`new Dog(...)` creates **one** object containing Animal's `name` and Dog's `tricks`. It also remembers its class, `Dog.class`, which links up to `Animal.class`.",
      key: "A subclass object contains everything its parent declares.",
      state: { frames: [main(), F("Dog(String)", [{ t: "Dog", n: "this", ref: "o-dog" }])], pool: [rex], objects: [animalClass, dogClass, dogObj(null, "0")] },
    },
    {
      short: "super()",
      lines: [9, 3],
      title: "super(name) runs the parent constructor first",
      body: "Dog's constructor starts by calling `super(name)`, which pushes **Animal's** constructor on top. It sets `name`, the part of the object that Animal is responsible for.",
      key: "Parents are initialised before children.",
      state: { frames: [main(), F("Dog(String)", [{ t: "Dog", n: "this", ref: "o-dog" }]), F("Animal(String)", [{ t: "Animal", n: "this", ref: "o-dog" }])], pool: [rex], objects: [animalClass, dogClass, dogObj("s-rex", "0", { name: true })] },
    },
    {
      short: "Done",
      lines: [9, 12],
      title: "Then the child finishes its own part",
      body: "Animal's frame returns, Dog's constructor sets `tricks = 0`, and `rex` gets the arrow to the finished object.",
      key: "Constructor chain: Animal(), then Dog().",
      state: { frames: [main({ t: "Dog", n: "rex", ref: "o-dog", hot: true })], pool: [rex], objects: [animalClass, dogClass, dogObj("s-rex", "0", { tricks: true })] },
    },
    {
      short: "speak()",
      lines: [13, 4],
      title: "Inherited methods are found by walking up",
      body: "`rex.speak()`: the JVM looks in **Dog.class**, finds no `speak`, follows the `parent` arrow to **Animal.class** and runs that one. Dog got the method for free.",
      key: "Method lookup: start at the object's class, walk up the parents.",
      output: ["..."],
      state: { frames: [main({ t: "Dog", n: "rex", ref: "o-dog" }), F("speak()", [{ t: "Animal", n: "this", ref: "o-dog" }])], pool: [rex], objects: [animalClass, dogClass, dogObj("s-rex", "0")] },
    },
  ],
};

/* ---------- Overloading vs overriding ---------- */

const ovAnimal = { id: "c-animal", title: "Animal.class", sub: "class", tone: "meta", fields: [{ t: "method", n: "speak()", v: "...", }] };
const ovDog = (hot) => ({ id: "c-dog", title: "Dog.class", sub: "extends Animal", tone: "meta", fields: [{ t: "super", n: "parent", ref: "c-animal" }, { t: "override", n: "speak()", v: "Woof", hot }] });
const pet = { id: "o-dog", title: "Dog", sub: "#1", fields: [{ t: "class", n: "type", ref: "c-dog" }] };
const petMain = (...more) => main({ t: "Animal", n: "pet", ref: "o-dog" }, ...more);

export const overriding = {
  id: "overriding",
  tab: "Overloading vs overriding",
  title: "Overriding picks at runtime, overloading at compile time",
  figure: "memory",
  legend: [["stack", "Call stack"], ["meta", "Class"], ["heap", "Object"], ["hot", "Chosen"], ["ref", "Reference"]],
  files: {
    source: {
      name: "Dispatch.java",
      code: `class Animal { void speak() { System.out.println("..."); } }

class Dog extends Animal {
  @Override
  void speak() { System.out.println("Woof"); }
}

class Printer {
  void print(int x)    { System.out.println("int " + x); }
  void print(String s) { System.out.println("text " + s); }
}

Animal pet = new Dog();
pet.speak();               // Woof
new Printer().print(5);    // int 5
new Printer().print("5");  // text 5`,
    },
  },
  steps: [
    {
      short: "Animal pet",
      lines: [13],
      title: "The variable says Animal; the object is a Dog",
      body: "`pet` is declared as `Animal`, but it points at a **Dog** object. The variable's type limits which methods you may call; the object's class decides which code runs.",
      key: "Declared type: what you can call. Object type: what actually runs.",
      state: { frames: [petMain()], objects: [ovAnimal, ovDog(), pet] },
    },
    {
      short: "Override",
      lines: [14, 5],
      title: "Overriding: the object's class wins",
      body: "`pet.speak()` follows the object's `type` arrow to **Dog.class**, which has its own `speak()`. Dog's version **overrides** Animal's, so it prints Woof. This is decided while the program runs (dynamic dispatch).",
      key: "Overriding = same signature in a subclass, chosen at runtime.",
      output: ["Woof"],
      state: { frames: [petMain(), F("Dog.speak()", [{ t: "Dog", n: "this", ref: "o-dog" }])], objects: [ovAnimal, ovDog(true), pet] },
    },
    {
      short: "print(int)",
      lines: [9, 15],
      title: "Overloading: the compiler matches argument types",
      body: "`Printer` has two methods named `print` with **different parameters**. For `print(5)` the compiler sees an `int` argument and picks `print(int x)` before the program even runs.",
      key: "Overloading = same name, different parameter lists.",
      output: ["Woof", "int 5"],
      state: { frames: [petMain(), F("print(int)", [{ t: "int", n: "x", v: "5", hot: true }])], objects: [ovAnimal, ovDog(), pet] },
    },
    {
      short: "print(String)",
      lines: [10, 16],
      title: "A different argument type picks the other method",
      body: "`print(\"5\")` passes a String, so the compiler chose `print(String s)`. Same name, but to Java these are two unrelated methods.",
      key: "Overloads: compile time. Overrides: runtime.",
      output: ["Woof", "int 5", "text 5"],
      state: { frames: [petMain(), F("print(String)", [{ t: "String", n: "s", ref: "s-5", hot: true }])], pool: [S("s-5", '"5"')], objects: [ovAnimal, ovDog(), pet] },
    },
  ],
};

/* ---------- Abstract classes & interfaces ---------- */

const shapeI = (hot) => ({ id: "c-shape", title: "Shape", sub: "interface", tone: "meta", col: 1, fields: [{ t: "abstract", n: "area()", hot }] });
const baseC = { id: "c-base", col: 1, title: "Base.class", sub: "abstract", tone: "meta", fields: [{ t: "implements", n: "Shape", ref: "c-shape" }, { t: "method", n: "toString()" }] };
const circleC = (hot) => ({ id: "c-circle", col: 1, title: "Circle.class", sub: "extends Base", tone: "meta", fields: [{ t: "super", n: "parent", ref: "c-base" }, { t: "method", n: "area()", hot }] });
const circle = { id: "o-circle", col: 0, title: "Circle", sub: "#1", fields: [{ t: "class", n: "type", ref: "c-circle" }, { t: "Base", n: "name", v: "null" }, { t: "Circle", n: "r", v: "1.0" }] };

export const interfaces = {
  id: "interfaces",
  tab: "Abstract classes & interfaces",
  title: "Interfaces are contracts; abstract classes are half-built",
  figure: "memory",
  legend: [["stack", "Call stack"], ["meta", "Type"], ["heap", "Object"], ["hot", "Just used"], ["ref", "Reference"]],
  files: {
    source: {
      name: "Shapes.java",
      code: `interface Shape {
  double area();                 // no body: a promise
}

abstract class Base implements Shape {
  String name;
  public String toString() { return name + ": " + area(); }
}

class Circle extends Base {
  double r = 1.0;
  public double area() { return 3.14 * r * r; }
}

// new Shape();  new Base();      // compile errors
Shape s = new Circle();
s.area();`,
    },
  },
  steps: [
    {
      short: "Interface",
      lines: [1, 2],
      title: "An interface lists what must exist",
      body: "`Shape` declares `area()` with **no body**. It is a contract: any class that implements Shape promises to provide `area()`. A class can implement many interfaces.",
      key: "Interface = a set of method promises.",
      state: { frames: [main()], objects: [shapeI(true)] },
    },
    {
      short: "Abstract",
      lines: [5, 6, 7, 15],
      title: "An abstract class is a partial implementation",
      body: "`Base` implements Shape but still leaves `area()` unwritten, so it is **abstract**: it can hold fields and finished methods, but you cannot `new` it. Neither can you `new` an interface.",
      key: "Abstract classes share code; they cannot be instantiated.",
      state: { frames: [main()], objects: [shapeI(), baseC] },
    },
    {
      short: "Concrete",
      lines: [10, 11, 12, 16],
      title: "A concrete class fills in the gaps",
      body: "`Circle` extends Base and finally writes `area()`, so it can be instantiated. Its object holds Base's `name` and its own `r`. `s` sees it only as a **Shape**.",
      key: "Program to the interface: Shape s = new Circle().",
      state: { frames: [main({ t: "Shape", n: "s", ref: "o-circle", hot: true })], objects: [shapeI(), baseC, circleC(), circle] },
    },
    {
      short: "s.area()",
      lines: [17, 12],
      title: "Calls go to the real class",
      body: "`s.area()` follows the object's `type` arrow to **Circle.class** and runs its `area()`: 3.14 × 1 × 1. Code written against `Shape` works with any shape added later.",
      key: "Interfaces let you swap implementations without changing callers.",
      output: ["3.14"],
      state: { frames: [main({ t: "Shape", n: "s", ref: "o-circle" }), F("Circle.area()", [{ t: "Circle", n: "this", ref: "o-circle" }])], objects: [shapeI(), baseC, circleC(true), circle] },
    },
  ],
};

/* ---------- Generics & wrapper classes ---------- */

const intObj = (id, v, sub) => ({ id, title: "Integer", sub, fields: [{ t: "int", n: "value", v }] });
const numsList = (ref) => ({ id: "o-nums", title: "ArrayList<Integer>", sub: "#1", fields: [{ t: "Object", n: "[0]", ...(ref ? { ref } : { v: "empty" }) }] });

export const generics = {
  id: "generics",
  tab: "Generics & wrapper classes",
  title: "Generics and wrapper classes",
  figure: "memory",
  legend: [["stack", "Call stack"], ["heap", "Heap"], ["hot", "Just changed"], ["ref", "Reference"]],
  files: {
    source: {
      name: "Boxes.java",
      code: `List<Integer> nums = new ArrayList<>();
// nums.add("hi");        // compile error: only Integers allowed
nums.add(5);              // autoboxing: int 5 → Integer object
int first = nums.get(0);  // unboxing: Integer → int

Integer a = 127, b = 127;
Integer c = 128, d = 128;
System.out.println(a == b);       // true
System.out.println(c == d);       // false!
System.out.println(c.equals(d));  // true`,
    },
  },
  steps: [
    {
      short: "Generics",
      lines: [1, 2],
      title: "<Integer> is a compile-time promise",
      body: "`List<Integer>` tells the **compiler** to accept only Integers, so `nums.add(\"hi\")` never compiles. At runtime the generic type is erased: inside, the list just stores Object arrows.",
      key: "Generics catch type mistakes before the program runs.",
      state: { frames: [main({ t: "List", n: "nums", ref: "o-nums" })], objects: [numsList()] },
    },
    {
      short: "Boxing",
      lines: [3],
      title: "Autoboxing wraps a primitive in an object",
      body: "Collections can only hold objects, so `add(5)` quietly wraps the `int` in an **Integer** object on the heap. That wrapping is called autoboxing.",
      key: "int, double, boolean… each has a wrapper: Integer, Double, Boolean.",
      state: { frames: [main({ t: "List", n: "nums", ref: "o-nums" })], objects: [numsList("i-5"), intObj("i-5", "5", "boxed")] },
    },
    {
      short: "Unboxing",
      lines: [4],
      title: "Unboxing copies the value back out",
      body: "`int first = nums.get(0)` reads the Integer and copies its value **5** into a plain `int` slot. Unboxing a `null` Integer would throw a NullPointerException.",
      key: "Unboxing = object → primitive copy.",
      state: { frames: [main({ t: "List", n: "nums", ref: "o-nums" }, { t: "int", n: "first", v: "5", hot: true })], objects: [numsList("i-5"), intObj("i-5", "5", "boxed")] },
    },
    {
      short: "Cache",
      lines: [6, 7, 8, 9],
      title: "== on wrappers: the -128..127 trap",
      body: "Java keeps a **cache** of Integer objects from -128 to 127, so `a` and `b` share one object and `a == b` is true. 128 is outside the cache: `c` and `d` get **two** objects and `c == d` is false.",
      key: "Never compare wrappers with ==.",
      output: ["true", "false"],
      state: { frames: [main({ t: "Integer", n: "a", ref: "i-127" }, { t: "Integer", n: "b", ref: "i-127" }, { t: "Integer", n: "c", ref: "i-128a" }, { t: "Integer", n: "d", ref: "i-128b" })], objects: [intObj("i-127", "127", "cached"), intObj("i-128a", "128", "#1"), intObj("i-128b", "128", "#2")] },
    },
    {
      short: "equals",
      lines: [10],
      title: "equals() compares the values",
      body: "`c.equals(d)` compares the numbers inside, so it is **true**. Same rule as Strings: `equals()` for values, `==` only for identity.",
      key: "Wrappers are objects: compare them with equals().",
      output: ["true", "false", "true"],
      state: { frames: [main({ t: "Integer", n: "a", ref: "i-127" }, { t: "Integer", n: "b", ref: "i-127" }, { t: "Integer", n: "c", ref: "i-128a" }, { t: "Integer", n: "d", ref: "i-128b" })], objects: [intObj("i-127", "127", "cached"), intObj("i-128a", "128", "#1"), intObj("i-128b", "128", "#2")] },
    },
  ],
};

/* ---------- Functional interfaces & anonymous classes ---------- */

const greeterI = { id: "c-greeter", title: "Greeter", sub: "interface", tone: "meta", col: 1, fields: [{ t: "abstract", n: "greet(String)" }] };
const anonC = { id: "c-anon", col: 1, title: "Main$1.class", sub: "anonymous", tone: "meta", fields: [{ t: "implements", n: "Greeter", ref: "c-greeter" }] };
const anonObj = (hot) => ({ id: "o-anon", col: 0, title: "Main$1", sub: "#1", fields: [{ t: "class", n: "type", ref: "c-anon" }, { t: "String", n: "prefix", ref: "s-hi", hot }] });

export const functional = {
  id: "functional",
  tab: "Functional interfaces & anonymous classes",
  title: "Functional interfaces and anonymous classes",
  figure: "memory",
  legend: [["stack", "Call stack"], ["meta", "Type"], ["heap", "Object"], ["pool", "String pool"], ["hot", "Just changed"]],
  files: {
    source: {
      name: "Greet.java",
      code: `interface Greeter {              // exactly one abstract method
  String greet(String name);
}

String prefix = "Hi ";
Greeter g = new Greeter() {      // anonymous class
  public String greet(String name) {
    return prefix + name;        // uses prefix from outside
  }
};
System.out.println(g.greet("Ada"));`,
    },
  },
  steps: [
    {
      short: "Interface",
      lines: [1, 2, 3],
      title: "One abstract method = a functional interface",
      body: "`Greeter` has exactly **one** abstract method. That makes it a **functional interface**: a type that stands for a single piece of behaviour. Java ships many: `Function`, `Predicate`, `Supplier`, `Consumer`, `Runnable`.",
      key: "Functional interface = one job, one method.",
      state: { frames: [main()], pool: [], objects: [greeterI] },
    },
    {
      short: "Anonymous",
      lines: [6, 7, 8, 9, 10],
      title: "An anonymous class: a class and an object in one go",
      body: "`new Greeter() { ... }` defines a class with **no name** (the compiler calls it `Main$1`) and creates one object of it on the spot. Handy for a one-off implementation.",
      key: "Anonymous class = implement an interface inline.",
      state: { frames: [main({ t: "String", n: "prefix", ref: "s-hi" }, { t: "Greeter", n: "g", ref: "o-anon", hot: true })], pool: [S("s-hi", '"Hi "')], objects: [greeterI, anonC, anonObj()] },
    },
    {
      short: "Capture",
      lines: [5, 8],
      title: "Outside variables are captured as copies",
      body: "The class uses `prefix`, a local variable of `main`. Java **copies** its arrow into a hidden field of the object, which is why captured variables must never change (effectively final).",
      key: "Captured locals are copied, so they must be effectively final.",
      state: { frames: [main({ t: "String", n: "prefix", ref: "s-hi" }, { t: "Greeter", n: "g", ref: "o-anon" })], pool: [S("s-hi", '"Hi "')], objects: [greeterI, anonC, anonObj(true)] },
    },
    {
      short: "Call",
      lines: [11, 8],
      title: "Calling it is an ordinary method call",
      body: "`g.greet(\"Ada\")` pushes a frame for the anonymous class's method, joins `prefix + name` into a new String and returns it. Lambdas (next lesson) are a shorter way to write exactly this.",
      key: "A functional interface value is an object you can call.",
      output: ["Hi Ada"],
      state: { frames: [main({ t: "String", n: "prefix", ref: "s-hi" }, { t: "Greeter", n: "g", ref: "o-anon" }), F("greet(String)", [{ t: "Main$1", n: "this", ref: "o-anon" }, { t: "String", n: "name", ref: "s-ada" }])], pool: [S("s-hi", '"Hi "'), S("s-ada", '"Ada"')], objects: [greeterI, anonC, anonObj()] },
    },
  ],
};

/* ---------- Lambdas & method references ---------- */

const lam = (id, sub) => ({ id, title: "Lambda", sub, fields: [] });
const lamMain = (...more) => main({ t: "Function", n: "len", ref: "l-1" }, { t: "Function", n: "len2", ref: "l-2" }, { t: "Predicate", n: "big", ref: "l-3" }, ...more);

export const lambdas = {
  id: "lambdas",
  tab: "Lambdas & method references",
  title: "Lambdas and method references",
  figure: "memory",
  legend: [["stack", "Call stack"], ["heap", "Heap"], ["hot", "Just changed"], ["ref", "Reference"]],
  files: {
    source: {
      name: "Lambdas.java",
      code: `Function<String, Integer> len  = s -> s.length();
Function<String, Integer> len2 = String::length;   // same behaviour
Predicate<Integer> big = n -> n > 3;

int x = len.apply("Ada");     // 3
boolean b = big.test(x);      // false`,
    },
  },
  steps: [
    {
      short: "Lambda",
      lines: [1],
      title: "A lambda is a function you can store",
      body: "`s -> s.length()` is shorthand for an anonymous class implementing `Function`: parameter on the left, body on the right. Java creates a small **object** and `len` points at it.",
      key: "Lambda = parameters -> expression.",
      state: { frames: [main({ t: "Function", n: "len", ref: "l-1", hot: true })], objects: [lam("l-1", "s -> s.length()")] },
    },
    {
      short: "Method ref",
      lines: [2, 3],
      title: "A method reference names an existing method",
      body: "`String::length` means \"call length() on the argument\". It behaves exactly like the lambda above, just shorter. `big` is a `Predicate`: a function that returns a boolean.",
      key: "Class::method is a lambda that only calls that method.",
      state: { frames: [lamMain()], objects: [lam("l-1", "s -> s.length()"), lam("l-2", "String::length"), lam("l-3", "n -> n > 3")] },
    },
    {
      short: "apply",
      lines: [5],
      title: "apply() runs the body in a new frame",
      body: "`len.apply(\"Ada\")` pushes a frame for the lambda's body with `s` → \"Ada\", runs `s.length()` and returns **3**.",
      key: "Calling a lambda = calling its interface method.",
      state: { frames: [lamMain(), F("lambda(s)", [{ t: "String", n: "s", ref: "s-ada" }])], pool: [S("s-ada", '"Ada"')], objects: [lam("l-1", "s -> s.length()"), lam("l-2", "String::length"), lam("l-3", "n -> n > 3")] },
    },
    {
      short: "test",
      lines: [5, 6],
      title: "Pass behaviour around like data",
      body: "`x` is now 3 and `big.test(3)` is **false**. Because behaviour is just an object, you can pass it to methods like `filter` and `map`, which is exactly what streams do.",
      key: "Lambdas let you pass what to do, not just values.",
      output: ["false"],
      state: { frames: [lamMain({ t: "int", n: "x", v: "3" }, { t: "boolean", n: "b", v: "false", hot: true })], pool: [S("s-ada", '"Ada"')], objects: [lam("l-1", "s -> s.length()"), lam("l-2", "String::length"), lam("l-3", "n -> n > 3")] },
    },
  ],
};

/* ---------- Console input (diagram) ---------- */

const ioNode = (id, col, row, title, note, color, lit, rows) => ({ id, at: [col, row], w: 150, title, note, color, state: lit ? "active" : "", rows });

export const consoleInput = {
  id: "console-input",
  tab: "Console input: Scanner & readers",
  title: "Reading from the keyboard: bytes → characters → values",
  figure: "diagram",
  legend: [["src", "Outside the program"], ["meta", "Reader layers"], ["stack", "Your variables"]],
  files: {
    source: {
      name: "Input.java",
      code: `Scanner in = new Scanner(System.in);
int age = in.nextInt();           // parses "36" → 36

// the classic, faster way for whole lines:
BufferedReader r = new BufferedReader(
    new InputStreamReader(System.in));
String line = r.readLine();`,
    },
  },
  steps: [
    {
      short: "Bytes",
      lines: [1],
      title: "System.in delivers raw bytes",
      body: "When you type `36` and press Enter, the program receives **bytes**: 51, 54 and a newline. `System.in` is an `InputStream`, the lowest level: it knows nothing about characters or numbers.",
      key: "Streams carry bytes; readers carry characters.",
      state: { grid: [4, 2], nodes: [ioNode("kb", 0, 0.5, "Keyboard", "you type 36 ⏎", "src", true), ioNode("in", 1, 0.5, "System.in", "InputStream", "meta", true, [{ k: "bytes", n: "51 54 10" }])], edges: [{ from: "kb", to: "in", flow: true }] },
    },
    {
      short: "Scanner",
      lines: [1, 2],
      title: "Scanner turns text into typed values",
      body: "`Scanner` decodes the bytes into characters, splits them into **tokens** at whitespace, and `nextInt()` parses \"36\" into the `int` **36**.",
      key: "Scanner = convenient parsing of tokens.",
      state: { grid: [4, 2], nodes: [ioNode("kb", 0, 0.5, "Keyboard", "you type 36 ⏎", "src"), ioNode("in", 1, 0.5, "System.in", "InputStream", "meta", false, [{ k: "bytes", n: "51 54 10" }]), ioNode("sc", 2, 0.5, "Scanner", "nextInt() parses", "meta", true, [{ k: "token", n: '"36"' }]), ioNode("var", 3, 0.5, "int age", "your variable", "stack", true, [{ k: "int", n: "36" }])], edges: [{ from: "kb", to: "in" }, { from: "in", to: "sc", flow: true }, { from: "sc", to: "var", flow: true }] },
    },
    {
      short: "Readers",
      lines: [4, 5, 6, 7],
      title: "The reader chain: one job per layer",
      body: "**InputStreamReader** decodes bytes into characters (using a charset like UTF-8). **BufferedReader** collects characters into whole lines. Each layer wraps the one below it.",
      key: "Wrapping streams adds one ability per layer.",
      state: { grid: [4, 2], nodes: [ioNode("in", 0, 0.5, "System.in", "bytes", "meta"), ioNode("isr", 1, 0.5, "InputStreamReader", "bytes → chars", "meta", true), ioNode("br", 2, 0.5, "BufferedReader", "chars → lines", "meta", true), ioNode("line", 3, 0.5, "String line", "your variable", "stack")], edges: [{ from: "in", to: "isr", flow: true }, { from: "isr", to: "br", flow: true }, { from: "br", to: "line" }] },
    },
    {
      short: "readLine",
      lines: [7],
      title: "readLine() returns the whole line as a String",
      body: "`readLine()` hands back **\"36\"** without the newline. It is faster than Scanner for big inputs, but you parse it yourself: `Integer.parseInt(line)`.",
      key: "Scanner: easy. BufferedReader: fast.",
      state: { grid: [4, 2], nodes: [ioNode("in", 0, 0.5, "System.in", "bytes", "meta"), ioNode("isr", 1, 0.5, "InputStreamReader", "bytes → chars", "meta"), ioNode("br", 2, 0.5, "BufferedReader", "readLine()", "meta"), ioNode("line", 3, 0.5, "String line", "your variable", "stack", true, [{ k: "String", n: '"36"' }])], edges: [{ from: "in", to: "isr" }, { from: "isr", to: "br" }, { from: "br", to: "line", flow: true }] },
    },
  ],
};

/* ---------- File I/O with BufferedReader (diagram) ---------- */

const fileRows = (hotI) => ["Buy milk", "Call Ada", "Ship v2"].map((n, i) => ({ k: `${i + 1}`, n, hot: i === hotI }));
const fileNodes = ({ lit = [], buffer = [], line, open = true }) => [
  ioNode("disk", 0, 0.5, "notes.txt", "on disk", "src", lit.includes("disk"), fileRows()),
  ioNode("fr", 1, 0.5, "FileReader", open ? "open file handle" : "closed", open ? "meta" : "muted", lit.includes("fr")),
  ioNode("br", 2, 0.5, "BufferedReader", "buffer · readLine()", open ? "meta" : "muted", lit.includes("br"), buffer.map((n, i) => ({ k: `${i + 1}`, n, dim: n.startsWith("~") }))),
  ioNode("line", 3, 0.5, "String line", "your variable", "stack", lit.includes("line"), [{ k: "String", n: line ?? "null" }]),
];
const fileEdges = (flow = []) => [{ from: "disk", to: "fr" }, { from: "fr", to: "br" }, { from: "br", to: "line" }].map((e) => ({ ...e, flow: flow.includes(e.from) }));

export const fileIO = {
  id: "file-io",
  tab: "File I/O with BufferedReader",
  title: "Reading a file: one disk read, many lines",
  figure: "diagram",
  legend: [["src", "File on disk"], ["meta", "Reader layers"], ["stack", "Your variable"]],
  files: {
    source: {
      name: "ReadFile.java",
      code: `try (BufferedReader r = new BufferedReader(new FileReader("notes.txt"))) {
  String line;
  while ((line = r.readLine()) != null) {
    System.out.println(line);
  }
}   // r.close() runs here automatically`,
    },
  },
  steps: [
    {
      short: "Open",
      lines: [1],
      title: "Opening the file gets a handle from the OS",
      body: "`new FileReader(\"notes.txt\")` asks the operating system to open the file and keeps a **handle** to it. Wrapping it in a `BufferedReader` adds a buffer in memory.",
      key: "Files are an OS resource you must give back.",
      output: [],
      state: { grid: [4, 2], nodes: fileNodes({ lit: ["disk", "fr"] }), edges: fileEdges() },
    },
    {
      short: "First line",
      lines: [3, 4],
      title: "The first readLine() fills the buffer",
      body: "Disk access is slow, so BufferedReader reads a **large chunk** (up to 8 KB) in one go, then hands out the first line, \"Buy milk\".",
      key: "One big read beats many small ones.",
      output: ["Buy milk"],
      state: { grid: [4, 2], nodes: fileNodes({ lit: ["br", "line"], buffer: ["~Buy milk", "Call Ada", "Ship v2"], line: '"Buy milk"' }), edges: fileEdges(["disk", "fr", "br"]) },
    },
    {
      short: "From buffer",
      lines: [3, 4],
      title: "Later lines come straight from memory",
      body: "The next `readLine()` calls don't touch the disk: \"Call Ada\" and \"Ship v2\" are already in the buffer.",
      key: "Buffering turns slow I/O into fast memory reads.",
      output: ["Buy milk", "Call Ada", "Ship v2"],
      state: { grid: [4, 2], nodes: fileNodes({ lit: ["br", "line"], buffer: ["~Buy milk", "~Call Ada", "~Ship v2"], line: '"Ship v2"' }), edges: fileEdges(["br"]) },
    },
    {
      short: "End & close",
      lines: [3, 6],
      title: "null means end of file; try closes it",
      body: "At the end, `readLine()` returns **null** and the loop stops. Leaving the `try (...)` block calls `close()` automatically, even if an exception was thrown, so the file handle is never leaked.",
      key: "try-with-resources = automatic close().",
      output: ["Buy milk", "Call Ada", "Ship v2"],
      state: { grid: [4, 2], nodes: fileNodes({ open: false, line: "null" }), edges: fileEdges() },
    },
  ],
};
