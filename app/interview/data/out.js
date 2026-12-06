import { T } from "../schema.js";

const q = T("out");
const P = (ref, more = {}) => ({ src: "pdf", ref, ...more });
const O = (more) => ({ ...more }); // readability marker for entries

export default [
  /* ---------------- Level 1 ---------------- */
  q("e", "output", "plus-string", "What does 3 + 2 + \"7\" print?",
    "`\"57\"`. `+` evaluates **left to right**: `3 + 2` is numeric `5`, then `5 + \"7\"` has a string operand, so `5` is converted to `\"5\"` and concatenated.",
    { ...P("Output 1"), code: `console.log(3 + 2 + "7");\nconsole.log("7" + 3 + 2);`, out: ["57", "732"], why: "Once a string enters the expression, every later `+` is concatenation. Order matters.", trap: "Reading it as `3 + (2 + \"7\")` gives `\"327\"`.", fu: ["What about `\"7\" - 2`?"], tags: ["coercion"], prio: 1 }),

  q("e", "output", "chained-compare", "What do 1 < 2 < 3 and 3 > 2 > 1 print?",
    "`true` and `false`. Comparison is left to right: `(1 < 2) < 3` → `true < 3` → `1 < 3` → `true`. But `(3 > 2) > 1` → `true > 1` → `1 > 1` → `false`.",
    { ...P("Output 2"), code: `console.log(1 < 2 < 3);\nconsole.log(1 > 2 > 3);\nconsole.log(3 > 2 > 1);`, out: ["true", "false", "false"], why: "A boolean becomes `1`/`0` when compared with a number, so chained comparisons never mean \"between\".", trap: "`3 > 2 > 1` looks true mathematically but evaluates to `false`.", tags: ["coercion"] }),

  q("e", "output", "arith-table", "Predict the output: 2+2, \"2\"+\"2\", 2+2-2, \"2\"+\"2\"-\"2\", and a long mixed sum.",
    "`4`, `\"22\"`, `2`, `20` and `\"42242522\"`. `+` concatenates when a string is involved, but `-` always converts to numbers: `\"22\" - \"2\"` is `20`.",
    { ...P("Output 4"), code: `console.log(2 + 2);\nconsole.log("2" + "2");\nconsole.log(2 + 2 - 2);\nconsole.log("2" + "2" - "2");\nconsole.log(4 + "2" + 2 + 4 + "25" + 2 + 2);`, out: ["4", "22", "2", "20", "42242522"], why: "Step through the last one: `4+\"2\"`=\"42\", then every `+` appends.", trap: "`\"2\" + \"2\" - \"2\"`: concatenation happens first (`\"22\"`), then the `-` converts it.", tags: ["coercion"], prio: 1 }),

  q("e", "output", "object-equality", "Predict: two objects with the same content compared with == and ===.",
    "`false false`. Objects are compared by **reference** (identity), not contents, and `==` doesn't change that for two objects.",
    { ...P("Output 3"), code: `const p = { k: 1, l: 2 };\nconst q = { k: 1, l: 2 };\nconsole.log(p == q, p === q);\nconst r = p;\nconsole.log(p === r);`, out: ["false false", "true"], why: "Each literal allocates a new object; equality compares the two references.", tags: ["references"], prio: 1 }),

  q("e", "output", "string-immutable", "What does changing a character of a string by index do?",
    "Nothing: strings are **immutable**. In sloppy mode the assignment is silently ignored; in strict mode (modules, classes) it throws a TypeError. Build a new string instead.",
    { ...P("Output 5"), code: `let a = "jscafe";\na[0] = "c";\nconsole.log(a);\na = "c" + a.slice(1);\nconsole.log(a);`, out: ["jscafe", "cscafe"], why: "Primitives can't be mutated; `a[0] = ...` writes to a temporary wrapper object that's discarded.", trap: "In strict mode: `TypeError: Cannot assign to read only property '0'`.", tags: ["strings", "strict"] }),

  q("e", "output", "var-shadow", "Predict: a var inside a function and the same name outside.",
    "`5` then `10`. The inner `var x` is a new variable local to the function and shadows the outer one only inside the function.",
    { ...P("Output 6"), code: `var x = 10;\nfunction foo() {\n  var x = 5;\n  console.log(x);\n}\nfoo();\nconsole.log(x);`, out: ["5", "10"], why: "Each function call gets its own scope; the scope chain finds the nearest `x`.", tags: ["scope"] }),

  q("e", "output", "const-mutate", "const obj = {a: 1}; obj.a = 2: does it throw?",
    "No: `{ a: 2 }`. `const` prevents re-binding the variable, not mutating the object it refers to. `obj = {}` would throw a TypeError.",
    { ...P("Output 47"), code: `const obj = { a: 1 };\nobj.a = 2;\nconsole.log(obj);\ntry { obj = {}; } catch (e) { console.log(e.name); }`, out: ["{ a: 2 }", "TypeError"], tags: ["const"] }),

  q("e", "output", "arrays-plus", "Predict: [] + [], [1] + [], [1] + \"abc\", [1] + [2], [1,2,3] + [1,3,4].",
    "`\"\"`, `\"1\"`, `\"1abc\"`, `\"12\"` and `\"1,2,31,3,4\"`. `+` converts arrays to strings (via `toString` → `join(\",\")`) and then concatenates. There is no array concatenation with `+`.",
    { ...P("Output 31 + 34 + 36"), code: `console.log([] + []);\nconsole.log([1] + []);\nconsole.log([1] + "abc");\nconsole.log([1] + [2]);\nconsole.log([1, 2, 3] + [1, 3, 4]);`, out: ["", "1", "1abc", "12", "1,2,31,3,4"], why: "Objects go through `ToPrimitive`; for arrays that yields the comma-joined string.", trap: "Use `[...a, ...b]` or `a.concat(b)` to join arrays.", tags: ["coercion", "arrays"], prio: 1 }),

  q("e", "output", "unary-plus-not", "Predict: +true and !\"sai\".",
    "`1` and `false`. Unary `+` converts to a number (`true` → `1`). `!` converts to boolean (a non-empty string is truthy) and negates it.",
    { ...P("Output 35"), code: `console.log(+true);\nconsole.log(!"sai");\nconsole.log(+"", +"abc", +[], +{});`, out: ["1", "false", "0 NaN 0 NaN"], tags: ["coercion"] }),

  q("e", "output", "rest-typeof", "What does typeof args print for function f(...args)?",
    "`\"object\"`. Rest parameters give a real **array**, and `typeof` reports arrays as `\"object\"`. Use `Array.isArray` to tell.",
    { ...P("Output 37"), code: `function getAge(...args) {\n  console.log(typeof args, Array.isArray(args), args);\n}\ngetAge(21);`, out: ["object true [ 21 ]"], tags: ["typeof", "rest"] }),

  q("e", "output", "dup-keys", "What happens with duplicate keys in an object literal?",
    "The **last one wins**, and the key keeps its *first* position: `{ a: \"three\", b: \"two\" }`. No error (even in strict mode, since ES2015).",
    { ...P("Output 32 + 38"), code: `const obj = { a: "one", b: "two", a: "three" };\nconsole.log(obj);\nconsole.log(Object.keys(obj));`, out: ["{ a: 'three', b: 'two' }", "[ 'a', 'b' ]"], tags: ["objects"] }),

  q("e", "output", "precedence", "What does 10 + 2 * 3 print?",
    "`16`. `*` has higher precedence than `+`, so `2 * 3` is evaluated first.",
    { ...P("Output 33"), code: `console.log(10 + 2 * 3);\nconsole.log((10 + 2) * 3);\nconsole.log(2 ** 3 ** 2);`, out: ["16", "36", "512"], trap: "`**` is right-associative: `2 ** (3 ** 2)`.", tags: ["operators"] }),

  q("e", "output", "typeof-table", "Answer the typeof table: [], null, NaN, 10n, 3.14, Symbol(), \"x\", true, undefined.",
    "`object`, `object`, `number`, `bigint`, `number`, `symbol`, `string`, `boolean`, `undefined`.",
    { ...P("Output 27"), code: `console.log(typeof [1, 2], typeof null, typeof NaN);\nconsole.log(typeof 10n, typeof 3.14, typeof Symbol());\nconsole.log(typeof "x", typeof true, typeof undefined);\nconsole.log(typeof function () {}, typeof class {});\nconsole.log(typeof typeof 1);`, out: ["object object number", "bigint number symbol", "string boolean undefined", "function function", "string"], why: "`typeof typeof 1` is `typeof \"number\"`, which is `\"string\"` (PDF Output 29).", trap: "`null` → `\"object\"` is a legacy bug; functions are `\"function\"` even though they are objects.", tags: ["typeof"], prio: 1 }),

  q("e", "output", "logical-ops", "What do false || null || \"Hello\" and 0 || 1, 1 && 2, 0 && 1 print?",
    "`||` returns the **first truthy** operand (or the last one); `&&` returns the **first falsy** operand (or the last one). So: `\"Hello\"`, `1`, `2`, `0`. They return operands, not booleans.",
    { ...P("Output 40 + 44"), code: `console.log(false || null || "Hello");\nconsole.log(false && null && "Hello");\nconsole.log(0 || 1, 1 || 2, 0 && 1, 1 && 2);`, out: ["Hello", "false", "1 1 0 2"], why: "Both short-circuit: `||` stops at the first truthy, `&&` at the first falsy.", tags: ["logical"] }),

  q("e", "output", "true-plus", "Predict: true + 1 and true + \"1\".",
    "`2` and `\"true1\"`. With a number, `true` becomes `1`. With a string, `+` concatenates and `true` becomes `\"true\"`.",
    { ...P("Output 49"), code: `console.log(true + 1);\nconsole.log(true + "1");\nconsole.log(null + 1, undefined + 1);`, out: ["2", "true1", "1 NaN"], tags: ["coercion"] }),

  q("e", "output", "string-prop", "str.data = \"val\"; console.log(str.data): what prints?",
    "`undefined`. A primitive string has no own properties; assigning to `str.data` writes to a temporary `String` wrapper that is thrown away. In strict mode the assignment throws a TypeError.",
    { ...P("Output 50"), code: `const str = "hello";\nstr.data = "val";\nconsole.log(str.data);\nconsole.log(str.length, str.toUpperCase());`, out: ["undefined", "5 HELLO"], tags: ["primitives"] }),

  q("e", "output", "array-length", "arr = [1,2,3]; arr[5] = 6; what is arr.length?",
    "`6`. `length` is always the highest index plus one. Indices 3 and 4 become **empty slots** (holes), which are not the same as `undefined`: `forEach`/`map` skip them.",
    { ...P("Output 46"), code: `const arr = [1, 2, 3];\narr[5] = 6;\nconsole.log(arr.length, arr);\nconsole.log(3 in arr, arr[3]);\narr.forEach((x) => process.stdout.write(x + " "));`, out: ["6 [ 1, 2, 3, <2 empty items>, 6 ]", "false undefined"], check: "skip", tags: ["arrays"] }),

  /* ---------------- Level 2 ---------------- */
  q("m", "output", "hoist-var-function", "Predict: using a var and a function declaration before they are declared.",
    "`undefined` then `2`. The function `foo` is fully hoisted (callable immediately). `var a` is hoisted but initialised to `undefined`, assigned `1` only when the line runs.",
    { ...P("Output 21"), code: `function test() {\n  console.log(a);\n  console.log(foo());\n  var a = 1;\n  function foo() { return 2; }\n}\ntest();`, out: ["undefined", "2"], tags: ["hoisting"], prio: 1 }),

  q("m", "output", "var-arrow-hoist", "Predict: calling a var-assigned arrow function before its line.",
    "`getData1` prints, then a **TypeError** (`getData is not a function`). `var getData` is hoisted as `undefined`, and calling `undefined()` is a TypeError. With `let`/`const` it would be a ReferenceError (TDZ).",
    { ...P("Output 10 + 45"), code: `getData1();\ngetData();\nfunction getData1() { console.log("getData1"); }\nvar getData = () => { console.log("Hello"); };`, out: ["getData1", "TypeError"], why: "Function *declarations* hoist their body; function *expressions* hoist only the variable.", trap: "TypeError (var) vs ReferenceError (let/const) is the follow-up everyone asks.", tags: ["hoisting"], prio: 1 }),

  q("m", "output", "hoist-redeclare", "Predict: var a inside an if, checked with !a, inside a function.",
    "`10` then `1`. Inside `data`, `var a` is hoisted to the top of the function as `undefined`, so `!a` is true and `a` becomes `10`. The global `a` stays `1`.",
    { ...P("Output 23"), code: `var a = 1;\nfunction data() {\n  if (!a) {\n    var a = 10;\n  }\n  console.log(a);\n}\ndata();\nconsole.log(a);`, out: ["10", "1"], why: "The local `var a` shadows the global for the **whole** function, even before its line.", tags: ["hoisting", "scope"], prio: 1 }),

  q("m", "output", "hoist-iife-nan", "Predict the output of nested IIFEs with x++ before var x.",
    "`NaN`. In `random`, `var x` is hoisted as `undefined`, so `x++` makes `undefined + 1` → `NaN`; the outer `x` values (43, 23) are never used.",
    { ...P("Output 26"), code: `var x = 23;\n(function () {\n  var x = 43;\n  (function random() {\n    x++;\n    console.log(x);\n    var x = 21;\n  })();\n})();`, out: ["NaN"], tags: ["hoisting", "scope"] }),

  q("m", "output", "var-x-plusplus", "Predict: x++; console.log(x); var x = 21;",
    "`NaN`. `var x` is hoisted and `undefined`; `x++` converts `undefined` to `NaN`, then `x` becomes `21` only on the third line.",
    { ...P("Output 30"), code: `x++;\nconsole.log(x);\nvar x = 21;\nconsole.log(x);`, out: ["NaN", "21"], tags: ["hoisting"] }),

  q("m", "output", "typeof-chain", "Predict: var z = 1, y = z = typeof y.",
    "`\"undefined\"`. Assignment is right to left: `typeof y` runs first. `y` is hoisted (not yet assigned), so it is `\"undefined\"`; that string goes into `z` (overwriting `1`) and then `y`.",
    { ...P("Output 39"), code: `var z = 1, y = z = typeof y;\nconsole.log(y);\nconsole.log(z);`, out: ["undefined", "undefined"], tags: ["hoisting", "typeof"] }),

  q("m", "output", "var-loop-timeout", "A loop with var and setTimeout prints the wrong numbers. Why, and how do you fix it?",
    "All callbacks share **one** `i` (function-scoped `var`). By the time the timers fire the loop is over and `i` is `6` (or `3`). Fix: use `let` (a fresh binding per iteration), or wrap the body in an IIFE/function that receives `i`.",
    { ...P("Output 8 + 17", { fix: "The PDF's first example is `i<=5` printing 6, six times, and its second `i<3` printing 3, three times. The mechanism is identical." }), code: `for (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log("var", i), i * 10);\n}\nfor (let j = 0; j < 3; j++) {\n  setTimeout(() => console.log("let", j), 100 + j * 10);\n}`, out: ["var 3", "var 3", "var 3", "let 0", "let 1", "let 2"], why: "`for (let …)` creates a new binding for each iteration, and the closure captures that one.", trap: "Closures capture the *variable*, not its value at creation time.", fu: ["Fix it with a closure/IIFE instead of let.", "Fix it with setTimeout's third argument?"], tags: ["closure", "var", "timers"], prio: 1 }),

  q("m", "output", "closure-latest", "Predict: a closure reads a variable that changes after the function is created.",
    "`500`. The inner function keeps a reference to the **variable** `a`, not the value `10` it had at creation. When `d` finally runs, `a` is `500`.",
    { ...P("Output 9"), code: `function x() {\n  let a = 10;\n  function d() { console.log(a); }\n  a = 500;\n  return d;\n}\nvar z = x();\nz();`, out: ["500"], tags: ["closure"], prio: 1 }),

  q("m", "output", "try-finally", "What does a function print when try has return and finally logs?",
    "`1` then `3`. `finally` **always** runs, even after a `return` in `try`, but the code after the whole `try` block never runs (`4` is skipped).",
    { ...P("Output 11"), code: `function func() {\n  try {\n    console.log(1);\n    return;\n  } catch (e) {\n    console.log(2);\n  } finally {\n    console.log(3);\n  }\n  console.log(4);\n}\nfunc();`, out: ["1", "3"], trap: "A `return` inside `finally` overrides the `try`'s return value, and even swallows exceptions.", fu: ["What does `try { return 1 } finally { return 2 }` return?"], tags: ["errors"], prio: 1 }),

  q("m", "output", "foreach-break", "Why does `break` inside forEach fail?",
    "It is a **SyntaxError** (\"Illegal break statement\"): `break` is only valid directly inside a loop or switch, and the callback is a separate function. To stop early use `for...of`, `some`, `every` or `find`; or `throw`.",
    { ...P("Output 12"), code: `const nums = [1, 2, 3, 4];\nnums.forEach((n) => {\n  if (n % 2 === 0) {\n    break;\n  }\n  console.log(n);\n});`, out: ["SyntaxError"], why: "The error occurs at parse time, so *nothing* prints, not even `1`.", trap: "`return` inside a `forEach` callback only skips the current item (like `continue`).", tags: ["loops", "errors"] }),

  q("m", "output", "delete-param", "Predict: delete x on a function parameter.",
    "`3`. `delete` only removes object **properties**. On a plain variable or parameter it returns `false` in sloppy mode and does nothing. In strict mode `delete x` on a variable is a SyntaxError at parse time.",
    { ...P("Output 16 + 18"), code: `const output = (function (x) {\n  delete x;\n  return x;\n})(3);\nconsole.log(output);`, out: ["3"], tags: ["delete"] }),

  q("m", "output", "arrow-proto-this", "Predict: an arrow function stored on Object.prototype reading this.name.",
    "`Tony` then `undefined`. A regular function called as `personObj.print()` gets `this = personObj`. The **arrow** defined at module/global level captures that scope's `this`, not `personObj`, so `this.name` is `undefined` (in a browser script it is `window.name`, an empty string).",
    { ...P("Output 20", { fix: "The PDF's \"fix\" (`Object.getPrototypeOf(this).name`) still uses an arrow, so `this` is still the outer scope. The real fix is a **regular** function, `function () { return this.name; }`." }), code: `function getName1() { console.log(this.name); }\nObject.prototype.getName2 = () => {\n  console.log(this.name);\n};\nObject.prototype.getName3 = function () {\n  console.log(this.name);\n};\nconst personObj = { name: "Tony", print: getName1 };\npersonObj.print();\npersonObj.getName2();\npersonObj.getName3();`, out: ["Tony", "undefined", "Tony"], env: "node", why: "Arrows have no `this` of their own; they never receive the object before the dot.", trap: "Don't extend `Object.prototype` in real code.", tags: ["this", "arrow"] }),

  q("m", "output", "number-wrapper", "Predict: 3 == new Number(3), 3 === new Number(3), and comparing two wrappers.",
    "`true`, `false`, `false`. `new Number(3)` creates an **object**. `==` unwraps it (`ToPrimitive`) and compares values; `===` compares types first (number vs object), and two different objects are never equal.",
    { ...P("Output 25", { fix: "The PDF explains `==` and `===` but concludes \"both return false\". `a == b` is `true`." }), code: `let a = 3;\nlet b = new Number(3);\nlet c = 3;\nconsole.log(a == b);\nconsole.log(a === b);\nconsole.log(b === c);\nconsole.log(typeof b, typeof a);`, out: ["true", "false", "false", "object number"], trap: "Never use `new Number`/`new String`/`new Boolean`.", tags: ["equality", "wrappers"] }),

  q("m", "output", "destructure-rest", "Predict: const [x, ...y] = [1,2,3,4,5].",
    "`1 [2, 3, 4, 5]`. `x` takes the first element and the rest element `...y` collects what's left into a new array. The rest element must be last.",
    { ...P("Output 41"), code: `const numbers = [1, 2, 3, 4, 5];\nconst [x, ...y] = numbers;\nconsole.log(x, y);`, out: ["1 [ 2, 3, 4, 5 ]"], tags: ["destructuring"] }),

  q("m", "output", "unary-plus-string", "Predict: \"abc\" + + \"def\".",
    "`\"abcNaN\"`. The second `+` is the **unary** plus: it converts `\"def\"` to a number → `NaN`. Then `\"abc\" + NaN` concatenates `\"NaN\"`.",
    { ...P("Output 42"), code: `console.log("abc" + + "def");\nconsole.log("5" + + "5");`, out: ["abcNaN", "55"], tags: ["coercion"] }),

  q("m", "output", "push-returns", "Predict: let list = [1].push(2); list.push(3).",
    "**TypeError**: `list.push is not a function`. `push` returns the array's **new length** (`2`), not the array, so `list` is the number `2`.",
    { ...P("Output 43"), code: `let list = [1].push(2);\nconsole.log(list);\nlist.push(3);`, out: ["2", "TypeError"], trap: "Same pattern: `sort`/`reverse` return the (same) array, `forEach` returns `undefined`, `splice` returns removed items.", tags: ["arrays"] }),

  q("m", "output", "json-stringify-undefined", "Predict: JSON.stringify({ a: undefined, b: null }).",
    "`{\"b\":null}`. `undefined`, functions and Symbols are **omitted** from objects (and become `null` inside arrays); `null` is kept.",
    { ...P("Output 48"), code: `console.log(JSON.stringify({ a: undefined, b: null, f() {}, d: new Date(0) }));\nconsole.log(JSON.stringify([undefined, () => {}]));\nconsole.log(JSON.stringify({ n: NaN, i: Infinity }));`, out: ["{\"b\":null,\"d\":\"1970-01-01T00:00:00.000Z\"}", "[null,null]", "{\"n\":null,\"i\":null}"], trap: "Why `JSON.parse(JSON.stringify(x))` is a lossy deep clone.", tags: ["json"] }),

  q("m", "output", "let-loop", "Predict: the same loop with let and setTimeout.",
    "`0 1 2`. With `let`, each iteration gets its own copy of `i`, so every callback closes over a different binding.",
    { code: `for (let i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i), 0);\n}`, out: ["0", "1", "2"], why: "The spec copies the loop variable into a fresh scope at the start of each iteration.", trap: "Mutating `i` inside the body affects only that iteration's copy plus the next copy's start value.", tags: ["closure", "let"], prio: 1 }),

  q("m", "output", "missing-prop-vs-var", "Predict: reading a missing property vs an unresolved variable.",
    "A missing **property** gives `undefined`, no error. A missing **variable** throws `ReferenceError`. Reading a property **of** `undefined` throws `TypeError`.",
    { code: `const o = {};\nconsole.log(o.missing);\ntry { missingVar; } catch (e) { console.log(e.name); }\ntry { o.missing.deeper; } catch (e) { console.log(e.name); }\nconsole.log(o.missing?.deeper);`, out: ["undefined", "ReferenceError", "TypeError", "undefined"], tags: ["errors", "scope"], prio: 1 }),

  q("m", "output", "spread-nested", "Predict: mutate a nested object after copying with spread.",
    "`99` in both. Spread copies the top level only; `copy.n` and `orig.n` are the **same** object.",
    { code: `const orig = { n: { x: 1 }, tags: ["a"] };\nconst copy = { ...orig };\ncopy.n.x = 99;\ncopy.tags = ["b"];\nconsole.log(orig.n.x, orig.tags, copy.tags);`, out: ["99 [ 'a' ] [ 'b' ]"], why: "Replacing a top-level property is safe; mutating a nested one is not.", tags: ["copy", "references"], prio: 1 }),

  /* ---------------- Level 3 ---------------- */
  q("h", "output", "typeof-tdz", "Predict: typeof on an undeclared name, a TDZ name and a class in its TDZ.",
    "`undefined` for the undeclared name (no error), but **ReferenceError** for the TDZ `let` and for the class.",
    { code: `console.log(typeof ghost);\ntry { typeof inTdz; } catch (e) { console.log(e.name); }\nlet inTdz = 1;\ntry { new Later(); } catch (e) { console.log(e.name); }\nclass Later {}`, out: ["undefined", "ReferenceError", "ReferenceError"], why: "Declared-but-uninitialised bindings exist, so `typeof` can't just say `\"undefined\"`.", tags: ["tdz", "typeof"], prio: 1 }),

  q("h", "output", "strict-this", "Predict this in a plain function call, sloppy vs strict.",
    "Sloppy mode: `this` is the global object. Strict mode: `this` is `undefined`. A function called as `window.x()` (a method of the global object) still gets the global object as `this`.",
    { code: `function sloppy() { return this === globalThis; }\nfunction strict() { "use strict"; return this; }\nconsole.log(sloppy());\nconsole.log(strict());\nconst o = { strict };\nconsole.log(o.strict() === o);`, out: ["true", "undefined", "true"], ...P("JS 47 (5)"), tags: ["this", "strict"] }),

  q("h", "output", "derived-super", "Predict: using this before super() in a derived class constructor.",
    "**ReferenceError**: \"Must call super constructor in derived class before accessing 'this'\". The parent constructor is what creates the object, so `this` doesn't exist until `super()` returns.",
    { code: `class A { constructor() { this.a = 1; } }\nclass B extends A {\n  constructor() {\n    try { this.b = 2; } catch (e) { console.log(e.name); }\n    super();\n    this.b = 2;\n    console.log(this.a, this.b);\n  }\n}\nnew B();\nclass C extends A { constructor() {} }\ntry { new C(); } catch (e) { console.log(e.name); }`, out: ["ReferenceError", "1 2", "ReferenceError"], trap: "A derived constructor that never calls `super()` also throws when it returns.", tags: ["class", "super"] }),

  q("h", "output", "function-name-collision", "Predict: a function declaration and a var with the same name.",
    "`function`. Hoisting puts the function first, and `var f;` (no assignment) does not reset it. The `var f = 1` line then runs and overwrites it with `1`.",
    { code: `console.log(typeof f);\nvar f = 1;\nfunction f() {}\nconsole.log(typeof f);`, out: ["function", "number"], why: "Function declarations win the hoisting contest; later assignments win at run time.", tags: ["hoisting"] }),

  q("h", "output", "interval-count", "setInterval every 10 ms, cleared after 2 s: how many logs?",
    "Roughly 150–199, **not exactly 200**. Timer delays are a *minimum*; each tick drifts, and the browser clamps and throttles timers. Never rely on a precise count.",
    { ...P("Output 19", { fix: "The PDF's explanation says the interval is 200 ms; its code uses 10 ms." }), code: `let c = 0;\nconst id = setInterval(() => {\n  console.log(c++);\n}, 10);\nsetTimeout(() => clearInterval(id), 2000);`, trap: "`clearInterval` must get the **id** returned by `setInterval`.", fu: ["Why prefer recursive `setTimeout` for polling?"], tags: ["timers"] }),

  q("h", "output", "while-timer", "Predict: a while(true) loop that waits for a setTimeout to flip a flag.",
    "It **never ends** (the tab freezes): JavaScript is single-threaded, so the timer callback can't run while the synchronous loop holds the call stack. The event loop only gets a turn when the stack is empty.",
    { ...P("Output 13"), code: `let a = true;\nsetTimeout(() => { a = false; }, 2000);\nwhile (a) {\n  // the callback above can never run\n}`, trap: "Fix with async waiting (`await new Promise(r => setTimeout(r, 2000))`), or a timer-driven check, never busy-waiting.", fu: ["How could a Web Worker help with heavy synchronous work?"], tags: ["event-loop", "timers"], prio: 1 }),

  /* ---------------- Level 4 ---------------- */
  q("t", "output", "var-shadow-param", "Predict: parameter, var and function with the same name.",
    "`function`, then `5`. A parameter and a `var` of the same name share one binding, but a function declaration with that name replaces the argument during hoisting. The later `a = 5` assignment overwrites it again.",
    { src: "research", code: `function t(a) {\n  console.log(typeof a);\n  var a = 5;\n  console.log(a);\n  function a() {}\n}\nt(1);`, out: ["function", "5"], why: "Hoisting order: parameters, then function declarations (overwriting), then `var` (no overwrite). The assignment `a = 5` runs later.", tags: ["hoisting"] }),

  q("t", "output", "label-sort", "Predict: [10, 9, 1].sort() and [3, 20, 100].sort().",
    "`[1, 10, 9]` and `[100, 20, 3]`. Default `sort` compares **strings** (UTF-16 order). Pass a comparator for numbers: `(a, b) => a - b`.",
    { src: "research", code: `console.log([10, 9, 1].sort());\nconsole.log([3, 20, 100].sort());\nconsole.log([3, 20, 100].sort((a, b) => a - b));\nconsole.log(["b", undefined, "a"].sort());`, out: ["[ 1, 10, 9 ]", "[ 100, 20, 3 ]", "[ 3, 20, 100 ]", "[ 'a', 'b', undefined ]"], trap: "`sort` mutates in place; `undefined` always goes last.", tags: ["arrays"], prio: 1 }),

  q("t", "output", "parseint-map", "Predict: ['1','2','3'].map(parseInt).",
    "`[1, NaN, NaN]`. `map` calls `parseInt(value, index, array)`, so `parseInt` receives the **index as its radix**: `parseInt('2', 1)` is `NaN` (radix 1 is invalid) and `parseInt('3', 2)` is `NaN` (3 isn't a binary digit).",
    { src: "research", code: `console.log(["1", "2", "3"].map(parseInt));\nconsole.log(["1", "2", "3"].map(Number));\nconsole.log(["1", "2", "3"].map((s) => parseInt(s, 10)));`, out: ["[ 1, NaN, NaN ]", "[ 1, 2, 3 ]", "[ 1, 2, 3 ]"], trap: "Passing a function that takes optional extra parameters straight to `map` is risky.", tags: ["arrays", "coercion"], prio: 1 }),

  q("t", "output", "object-key-coercion", "Predict: using objects as object keys.",
    "`{ '[object Object]': 'b' }`. Object keys are **strings** (or Symbols), so both `{}` keys become `\"[object Object]\"` and collide. A `Map` keeps real object keys.",
    { src: "research", code: `const a = {}, b = {}, o = {};\no[a] = "a";\no[b] = "b";\nconsole.log(o, Object.keys(o).length);\nconst m = new Map([[a, "a"], [b, "b"]]);\nconsole.log(m.size);`, out: ["{ '[object Object]': 'b' } 1", "2"], tags: ["objects", "map"] }),

  q("t", "output", "default-param-scope", "Predict: default parameters that reference each other and the outer scope.",
    "`3`. Defaults are evaluated left to right at call time, and can use earlier parameters. A parameter referencing a *later* one hits the TDZ.",
    { src: "research", code: `function f(a, b = a + 1, c = a + b) {\n  return c;\n}\nconsole.log(f(1));\nfunction g(a = b, b = 2) { return a; }\ntry { g(); } catch (e) { console.log(e.name); }\nconsole.log(f(1, undefined, 10), f(1, null));`, out: ["3", "ReferenceError", "10 1"], trap: "`null` does **not** trigger a default; only `undefined` does.", tags: ["functions", "tdz"] }),
];
