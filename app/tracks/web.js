// Web fundamentals: HTML, CSS and JavaScript.

const B = (id, at, title, note, color = "neutral", extra = {}) => ({ id, at, w: extra.w || 150, title, note, color, sub: extra.sub, state: extra.lit ? "active" : extra.ghost ? "ghost" : "", rows: extra.rows });
const R = (k, n, v, f = {}) => ({ k, n, v, ...f });
const box = (id, at, text, w = 90, extra = {}) => ({ id, at, w, label: text, mono: true, color: extra.color || "stack", state: extra.state, h: extra.h });
const F = (name, vars, extra = {}) => ({ id: `f-${name.replace(/\W/g, "")}`, name, vars, ...extra });
const code = (name, lang, text) => ({ source: { name, lang, code: text } });

/* ---------- Semantic HTML ---------- */

const dom = (semantic, lit = []) => {
  const t = (id, at, title, note, color) => B(id, at, title, note, color, { lit: lit.includes(id), w: 130 });
  return [
    t("html", [2, 0], "<html>", "root", "meta"),
    t("head", [0.8, 1], "<head>", "title, meta", "neutral"),
    t("body", [3.2, 1], "<body>", "visible page", "meta"),
    t("hdr", [1.2, 2], semantic ? "<header>" : "<div>", semantic ? "banner" : "no meaning", semantic ? "heap" : "muted"),
    t("main", [2.4, 2], semantic ? "<main>" : "<div>", semantic ? "main content" : "no meaning", semantic ? "heap" : "muted"),
    t("ftr", [3.6, 2], semantic ? "<footer>" : "<div>", semantic ? "contentinfo" : "no meaning", semantic ? "heap" : "muted"),
  ];
};
const domEdges = [["html", "head"], ["html", "body"], ["body", "hdr"], ["body", "main"], ["body", "ftr"]].map(([from, to]) => ({ from, to }));

export const webHtml = {
  id: "web-html",
  tab: "Semantic HTML",
  title: "HTML becomes a tree; semantic tags give it meaning",
  figure: "diagram",
  legend: [["meta", "Document"], ["heap", "Semantic element"], ["muted", "Generic div"]],
  files: code("index.html", "html", `<!DOCTYPE html>
<html lang="en">
  <head>
    <title>Shop</title>
  </head>
  <body>
    <header><nav><a href="/">Home</a></nav></header>
    <main>
      <article><h1>Java Code Flow</h1><p>...</p></article>
    </main>
    <footer>© 2026</footer>
  </body>
</html>`),
  steps: [
    {
      short: "Tree",
      lines: [2, 3, 6],
      title: "The browser parses HTML into a tree",
      body: "Every tag becomes a **node** in the DOM tree: `<html>` at the root, `<head>` for metadata, `<body>` for what you see. Nested tags become children.",
      key: "HTML is a tree of nested elements.",
      state: { grid: [5, 3], nodes: dom(true, ["html", "head", "body"]), edges: domEdges },
    },
    {
      short: "Divs",
      lines: [6],
      title: "A page of divs looks fine but means nothing",
      body: "You can build any layout from `<div>`s, but a div says nothing about its role. Screen readers, search engines and other developers can't tell the navigation from the content.",
      key: "div = a box with no meaning.",
      state: { grid: [5, 3], nodes: dom(false, ["hdr", "main", "ftr"]), edges: domEdges },
    },
    {
      short: "Semantic",
      lines: [7, 8, 9, 10, 11],
      title: "Semantic tags describe their role",
      body: "`<header>`, `<nav>`, `<main>`, `<article>`, `<section>` and `<footer>` tell everyone what each part **is**. Screen readers let users jump between these landmarks; search engines weigh the main content properly.",
      key: "Use the tag that describes the content's role.",
      state: { grid: [5, 3], nodes: dom(true, ["hdr", "main", "ftr"]), edges: domEdges },
    },
    {
      short: "Headings",
      lines: [9],
      title: "Headings form an outline",
      body: "`<h1>` to `<h6>` create the document's outline: one `<h1>` per page, then nested levels without skipping. Use `<button>` for actions and `<a>` for navigation: they come with keyboard support for free.",
      key: "Right element = accessibility for free.",
      state: { grid: [5, 3], nodes: dom(true, ["main"]), edges: domEdges },
    },
  ],
};

/* ---------- Selectors & specificity ---------- */

const rule = (id, at, sel, score, color, lit, ghost) => B(id, at, sel, `color: ${color}`, lit ? "engine" : "neutral", { lit, ghost, w: 170, rows: [R("specificity", score)] });
const elt = (colorName) => B("el", [0, 1], '<p class="note" id="intro">', `text is ${colorName}`, "heap", { lit: true, w: 220 });

export const webCss = {
  id: "web-css",
  tab: "Selectors & specificity",
  title: "When CSS rules disagree, specificity decides",
  figure: "diagram",
  legend: [["heap", "Element"], ["engine", "Winning rule"], ["neutral", "Losing rule"]],
  files: code("styles.css", "css", `p { color: black; }               /* element      0,0,1 */
.note { color: blue; }            /* class        0,1,0 */
#intro { color: red; }            /* id           1,0,0 */

article > p:first-child { margin: 0; }   /* combinator + pseudo-class */
a[target="_blank"] { color: green; }     /* attribute selector */
p::first-line { font-weight: bold; }     /* pseudo-element */`),
  steps: [
    {
      short: "Element",
      lines: [1],
      title: "A type selector matches every <p>",
      body: "`p { color: black }` applies to all paragraphs. Its specificity is **(0,0,1)**: zero ids, zero classes, one element.",
      key: "Specificity = (ids, classes, elements).",
      state: { grid: [3, 3], nodes: [elt("black"), rule("r1", [2, 1], "p", "0,0,1", "black", true)], edges: [{ from: "r1", to: "el", flow: true }] },
    },
    {
      short: "Class",
      lines: [2],
      title: "A class beats any number of elements",
      body: "`.note` also matches. A class counts in the middle column: **(0,1,0)** beats (0,0,1) no matter which rule comes later in the file, so the text turns blue.",
      key: "Compare column by column, left to right.",
      state: { grid: [3, 3], nodes: [elt("blue"), rule("r1", [2, 0.3], "p", "0,0,1", "black", false), rule("r2", [2, 1.5], ".note", "0,1,0", "blue", true)], edges: [{ from: "r1", to: "el", color: "neutral" }, { from: "r2", to: "el", flow: true }] },
    },
    {
      short: "Id",
      lines: [3],
      title: "An id beats every class",
      body: "`#intro` scores **(1,0,0)** and wins: red. Inline `style=\"\"` beats ids, and `!important` overrides everything, which is why both make CSS hard to maintain.",
      key: "id > class > element. Avoid !important.",
      state: { grid: [3, 3], nodes: [elt("red"), rule("r1", [2, 0], "p", "0,0,1", "black", false), rule("r2", [2, 1], ".note", "0,1,0", "blue", false), rule("r3", [2, 2], "#intro", "1,0,0", "red", true)], edges: [{ from: "r1", to: "el", color: "neutral" }, { from: "r2", to: "el", color: "neutral" }, { from: "r3", to: "el", flow: true }] },
    },
    {
      short: "Selectors",
      lines: [5, 6, 7],
      title: "Combinators, pseudo-classes and attribute selectors",
      body: "`article > p` matches a `p` that is a **direct child** of an article (space = any descendant, `+` = next sibling). `:first-child`, `:hover`, `:focus` are **pseudo-classes** (states); `::first-line` is a **pseudo-element** (a part). `[target=\"_blank\"]` matches by attribute. Pseudo-classes and attributes count as classes.",
      key: "Select by structure, state and attributes, not just names.",
      state: { grid: [3, 3], nodes: [B("art", [0, 0.5], "<article>", "parent", "meta", { w: 140 }), B("p1", [1.2, 0.2], "<p> first child", "> and :first-child", "engine", { lit: true, w: 170 }), B("p2", [1.2, 1.4], "<p>", "not first: no match", "neutral", { w: 150 }), B("a", [2.4, 1], '<a target="_blank">', "[target] match", "engine", { lit: true, w: 180 })], edges: [{ from: "art", to: "p1" }, { from: "art", to: "p2" }] },
    },
  ],
};

/* ---------- Flexbox ---------- */

const FLEX = { start: [0, 0.83, 1.67], center: [1.67, 2.5, 3.33], between: [0, 2.5, 5], end: [3.33, 4.17, 5] };
const flex = (xs, ys = [1, 1, 1], ws = [90, 90, 90]) => ["A", "B", "C"].map((t, i) => box(`f-${t}`, [xs[i], ys[i]], t, ws[i]));
const flexState = (items, label) => ({ grid: [6, 3], fixed: true, regions: [{ id: "c", from: [0, 0], to: [6, 3], label: `display: flex · ${label}`, color: "meta" }], nodes: items });

export const webFlex = {
  id: "web-flex",
  tab: "Flexbox",
  title: "Flexbox: lay out items along one line",
  figure: "diagram",
  legend: [["meta", "Flex container"], ["stack", "Flex item"]],
  files: code("flex.css", "css", `.row {
  display: flex;
  flex-direction: row;           /* main axis: left → right */
  justify-content: flex-start;   /* spacing on the main axis */
  align-items: center;           /* position on the cross axis */
}
.row.center  { justify-content: center; }
.row.spread  { justify-content: space-between; }
.row.top     { align-items: flex-start; }
.col         { flex-direction: column; }
.b           { flex-grow: 1; }   /* B takes the free space */`),
  steps: [
    {
      short: "flex",
      lines: [1, 2, 3, 4, 5],
      title: "display: flex lines children up on the main axis",
      body: "Children of a flex container sit in a **row** by default and pack to the start. `align-items: center` centres them on the **cross axis** (vertically here).",
      key: "Main axis = flex-direction. Cross axis = the other one.",
      state: flexState(flex(FLEX.start), "flex-start"),
    },
    {
      short: "justify",
      lines: [7, 8],
      title: "justify-content distributes free space",
      body: "`center` groups the items in the middle; `space-between` pushes the first and last to the edges with equal gaps between. Also try `space-around` and `space-evenly`.",
      key: "justify-content works along the main axis.",
      state: flexState(flex(FLEX.between), "space-between"),
    },
    {
      short: "align",
      lines: [9],
      title: "align-items positions items across the line",
      body: "`align-items: flex-start` moves the items to the top of the container. `flex-end` sends them to the bottom; `stretch` (the default) makes them fill the height.",
      key: "align-items works along the cross axis.",
      state: flexState(flex(FLEX.between, [0, 0, 0]), "align-items: flex-start"),
    },
    {
      short: "column",
      lines: [10],
      title: "flex-direction: column swaps the axes",
      body: "With `column`, the main axis runs top to bottom, so `justify-content` now spaces items vertically and `align-items` positions them horizontally.",
      key: "Change the direction and the axes swap.",
      state: flexState(flex([0, 0, 0], [0.1, 1, 1.9]), "flex-direction: column"),
    },
    {
      short: "grow",
      lines: [11],
      title: "flex-grow shares out leftover space",
      body: "`flex-grow: 1` on B lets it absorb all free space in the row, a common pattern for a search box between two buttons. `flex-wrap: wrap` lets items flow onto new lines when they don't fit.",
      key: "flex-grow: who takes the extra room.",
      state: flexState(flex([0, 2.5, 5], [1, 1, 1], [90, 490, 90]), "B { flex-grow: 1 }"),
    },
  ],
};

/* ---------- Grid ---------- */

const gstate = (nodes, label) => ({ grid: [4, 3], fixed: true, regions: [{ id: "g", from: [0, 0], to: [4, 3], label: `display: grid · ${label}`, color: "meta" }], nodes });
const cell = (id, at, text, w, color = "stack", h) => ({ ...box(id, at, text, w, { color }), h });

export const webGrid = {
  id: "web-grid",
  tab: "Grid",
  title: "CSS Grid: rows and columns at once",
  figure: "diagram",
  legend: [["meta", "Grid container"], ["stack", "Grid item"], ["heap", "Spanning item"]],
  files: code("grid.css", "css", `.page {
  display: grid;
  grid-template-columns: 1fr 2fr 1fr;   /* 3 columns, middle twice as wide */
  gap: 16px;
}
.wide { grid-column: 1 / -1; }          /* span every column */

.layout {
  grid-template-areas:
    "head head"
    "side main"
    "foot foot";
  grid-template-columns: 200px 1fr;
}`),
  steps: [
    {
      short: "Columns",
      lines: [1, 2, 3],
      title: "grid-template-columns defines the tracks",
      body: "`1fr 2fr 1fr` splits the free width into 4 shares: the middle column gets two. Items fill the cells left to right, row by row.",
      key: "fr = a fraction of the free space.",
      state: gstate([cell("a", [0, 0.5], "1fr", 170), cell("b", [1.5, 0.5], "2fr", 350), cell("c", [3, 0.5], "1fr", 170), cell("d", [0, 1.5], "D", 170), cell("e", [1.5, 1.5], "E", 350), cell("f", [3, 1.5], "F", 170)], "1fr 2fr 1fr"),
    },
    {
      short: "Span",
      lines: [6],
      title: "Items can span several tracks",
      body: "`grid-column: 1 / -1` stretches an item from the first line to the last, so it fills the whole row. Flexbox can't do this two-dimensional placement.",
      key: "Grid places items in two dimensions.",
      state: gstate([cell("w", [1.5, 0.3], "grid-column: 1 / -1", 700, "heap"), cell("a", [0, 1.3], "A", 170), cell("b", [1.5, 1.3], "B", 350), cell("c", [3, 1.3], "C", 170)], "spanning"),
    },
    {
      short: "Areas",
      lines: [8, 9, 10, 11, 12, 13],
      title: "grid-template-areas draws the layout in text",
      body: "Name the regions in a little ASCII map, then give each item `grid-area: head` and so on. The CSS reads like a picture of the page.",
      key: "Areas make page layouts readable.",
      state: gstate([cell("head", [1.5, 0.15], "head", 700, "heap"), cell("side", [0, 1.3], "side", 170, "stack", 150), cell("main", [2, 1.3], "main", 520, "stack", 150), cell("foot", [1.5, 2.45], "foot", 700, "heap")], "areas"),
    },
    {
      short: "Grid vs flex",
      lines: [3],
      title: "When to use grid, when to use flex",
      body: "Use **grid** for the page skeleton and anything aligned in rows **and** columns (cards, forms). Use **flex** for a single line of things (toolbars, nav links). They nest happily: flex items inside grid cells.",
      key: "Grid: two dimensions. Flex: one.",
      state: gstate([cell("head", [1.5, 0.15], "flex: nav links", 700, "heap"), cell("side", [0, 1.3], "grid", 170, "stack", 150), cell("main", [2, 1.3], "grid of cards", 520, "stack", 150), cell("foot", [1.5, 2.45], "flex", 700, "heap")], "nesting"),
    },
  ],
};

/* ---------- JavaScript types & functions (memory figure) ---------- */

const userObj = (extra = []) => ({ id: "o-user", title: "Object", sub: "{}", fields: [{ t: "", n: "name", v: '"Ada"' }, { t: "", n: "age", v: "36" }, ...extra] });

export const webJs = {
  id: "web-js",
  tab: "Types & functions",
  title: "JavaScript values, and the two kinds of function",
  figure: "memory",
  legend: [["stack", "Call stack"], ["heap", "Heap"], ["hot", "Just changed"], ["ref", "Reference"]],
  files: code("app.js", "js", `let n = 42;                       // number
let name = "Ada";                 // string
let user = { name: "Ada", age: 36 };
let copy = user;                  // same object!

function greet() { return "Hi " + this.name; }
const shout = () => this?.name;   // arrow: no own 'this'

user.greet = greet;
user.greet();                     // "Hi Ada"
const label = n > 40 ? "big" : "small";   // ternary`),
  steps: [
    {
      short: "Primitives",
      lines: [1, 2],
      title: "Primitives are stored by value",
      body: "JavaScript has the same split as Java. **Primitives** (number, string, boolean, null, undefined, bigint, symbol) sit directly in the variable. Variables don't declare a type: `typeof n` is checked at runtime.",
      key: "JS is dynamically typed; values have types, variables don't.",
      state: { frames: [F("global", [{ t: "number", n: "n", v: "42" }, { t: "string", n: "name", v: '"Ada"', hot: true }])] },
    },
    {
      short: "Objects",
      lines: [3, 4],
      title: "Objects live on the heap and are shared",
      body: "`{ name, age }` creates an object on the heap; `user` holds a reference. `copy = user` copies the **reference**, so changing `copy.age` changes what `user` sees too. Arrays and functions are objects as well.",
      key: "Objects are passed by reference value, exactly like Java.",
      state: { frames: [F("global", [{ t: "number", n: "n", v: "42" }, { t: "string", n: "name", v: '"Ada"' }, { t: "object", n: "user", ref: "o-user" }, { t: "object", n: "copy", ref: "o-user", hot: true }])], objects: [userObj()] },
    },
    {
      short: "this",
      lines: [6, 9, 10],
      title: "A normal function's this is the object it was called on",
      body: "`user.greet()` sets `this` to `user` for that call, so the function reads `this.name` and returns \"Hi Ada\". Call the same function on another object and `this` changes.",
      key: "Normal functions: this = whatever is left of the dot.",
      output: ["Hi Ada"],
      state: { frames: [F("global", [{ t: "object", n: "user", ref: "o-user" }]), F("greet()", [{ t: "this", n: "this", ref: "o-user", hot: true }])], objects: [userObj([{ t: "fn", n: "greet", v: "function" }])] },
    },
    {
      short: "Arrow",
      lines: [7, 11],
      title: "Arrow functions borrow this from outside",
      body: "Arrow functions have **no own `this`**: they use the `this` of the place they were written. Great for callbacks inside methods, wrong as object methods. The ternary `cond ? a : b` picks a value inline, and `Math.max`, `Math.round`, `Math.random` cover everyday numbers.",
      key: "Arrows: this from the surrounding scope.",
      output: ["Hi Ada"],
      state: { frames: [F("global", [{ t: "number", n: "n", v: "42" }, { t: "object", n: "user", ref: "o-user" }, { t: "string", n: "label", v: '"big"', hot: true }])], objects: [userObj([{ t: "fn", n: "greet", v: "function" }])] },
    },
  ],
};

/* ---------- Array, string & date methods ---------- */

const arr = (id, at, title, values, extra = {}) => B(id, at, title, extra.note, extra.color || "pool", { lit: extra.lit, w: 145, rows: values.map((v, i) => R(`[${i}]`, String(v))) });

export const webArrays = {
  id: "web-arrays",
  tab: "Array, string & date methods",
  title: "Array methods build new arrays, step by step",
  figure: "diagram",
  legend: [["pool", "Array"], ["engine", "Method"], ["heap", "Final value"]],
  files: code("methods.js", "js", `const nums = [3, 1, 4, 1, 5];

const big     = nums.filter(n => n > 1);        // [3, 4, 5]
const doubled = big.map(n => n * 2);           // [6, 8, 10]
const total   = doubled.reduce((sum, n) => sum + n, 0);   // 24

const title = "ada lovelace".split(" ")
  .map(w => w[0].toUpperCase() + w.slice(1)).join(" ");   // "Ada Lovelace"

const d = new Date(2024, 6, 15);   // months start at 0: July!
d.toISOString();`),
  steps: [
    {
      short: "filter",
      lines: [1, 3],
      title: "filter keeps elements that pass a test",
      body: "`filter` calls the arrow for every element and builds a **new array** of those that returned true. The original `nums` is untouched.",
      key: "filter: same or fewer elements.",
      state: { grid: [4, 1], nodes: [arr("nums", [0, 0], "nums", [3, 1, 4, 1, 5]), B("f", [1, 0], "filter", "n > 1", "engine", { lit: true, w: 110 }), arr("big", [2, 0], "big", [3, 4, 5], { lit: true })], edges: [{ from: "nums", to: "f" }, { from: "f", to: "big", flow: true }] },
    },
    {
      short: "map · reduce",
      lines: [4, 5],
      title: "map transforms, reduce combines",
      body: "`map` returns a new array of the same length with each element transformed. `reduce` walks the array carrying an accumulator (`sum`) and returns a **single value**: 6 + 8 + 10 = 24. Unlike Java streams, each step runs immediately and creates a whole array.",
      key: "map: transform each. reduce: fold into one.",
      output: ["24"],
      state: { grid: [4, 1], nodes: [arr("big", [0, 0], "big", [3, 4, 5]), B("m", [1, 0], "map", "n * 2", "engine", { w: 110 }), arr("doubled", [2, 0], "doubled", [6, 8, 10]), B("total", [3, 0], "total", "reduce sum", "heap", { lit: true, w: 120, rows: [R("", "24")] })], edges: [{ from: "big", to: "m" }, { from: "m", to: "doubled", flow: true }, { from: "doubled", to: "total", flow: true }] },
    },
    {
      short: "Strings",
      lines: [7, 8],
      title: "String methods return new strings",
      body: "Strings are immutable. `split` turns a string into an array, `map` capitalises each word, `join` glues them back. Also useful: `trim`, `includes`, `slice`, `replaceAll`, `padStart`, and template literals with backticks.",
      key: "Chain string ↔ array methods to reshape text.",
      output: ["Ada Lovelace"],
      state: { grid: [4, 1], nodes: [B("s", [0, 0], '"ada lovelace"', "string", "pool", { w: 150 }), arr("words", [1, 0], "split(\" \")", ["ada", "lovelace"]), arr("caps", [2, 0], "map(capitalise)", ["Ada", "Lovelace"], { w: 150 }), B("joined", [3, 0], "join(\" \")", '"Ada Lovelace"', "heap", { lit: true, w: 150 })], edges: [{ from: "s", to: "words" }, { from: "words", to: "caps" }, { from: "caps", to: "joined", flow: true }] },
    },
    {
      short: "Dates",
      lines: [10, 11],
      title: "Date: months count from zero",
      body: "`new Date(2024, 6, 15)` is **15 July**, because months run 0-11 while days run 1-31. Dates are stored as milliseconds since 1 January 1970 UTC; `toISOString()` prints them in a standard format. Libraries like date-fns or the new `Temporal` API make this less error-prone.",
      key: "Months are 0-based: a classic JS bug.",
      output: ["2024-07-15T00:00:00.000Z  (in UTC; your timezone may shift the hour)"],
      state: { grid: [4, 1], nodes: [B("args", [0.5, 0], "new Date(2024, 6, 15)", "year, month, day", "src", { w: 200 }), B("ms", [1.7, 0], "1721001600000", "ms since 1970", "meta", { w: 160 }), B("iso", [2.9, 0], "toISOString()", "2024-07-15", "heap", { lit: true, w: 150 })], edges: [{ from: "args", to: "ms" }, { from: "ms", to: "iso", flow: true }] },
    },
  ],
};

/* ---------- Destructuring & JSON (memory figure) ---------- */

const jsonUser = { id: "o-user", title: "Object", sub: "#1", fields: [{ t: "", n: "name", v: '"Ada"' }, { t: "", n: "age", v: "36" }] };

export const webJson = {
  id: "web-json",
  tab: "Destructuring & JSON",
  title: "Destructuring unpacks; JSON turns objects into text",
  figure: "memory",
  legend: [["stack", "Call stack"], ["heap", "Heap"], ["hot", "Just changed"], ["ref", "Reference"]],
  files: code("data.js", "js", `const user = { name: "Ada", age: 36 };
const { name, age } = user;              // object destructuring
const [first, ...rest] = [10, 20, 30];   // array destructuring

const text = JSON.stringify(user);       // '{"name":"Ada","age":36}'
const back = JSON.parse(text);           // a brand-new object
back === user;                           // false`),
  steps: [
    {
      short: "Objects",
      lines: [1, 2],
      title: "Destructuring copies properties into variables",
      body: "`const { name, age } = user` creates two variables and copies the matching properties into them. It is shorthand for `const name = user.name; const age = user.age;`.",
      key: "Pull out what you need in one line.",
      state: { frames: [F("global", [{ t: "object", n: "user", ref: "o-user" }, { t: "string", n: "name", v: '"Ada"', hot: true }, { t: "number", n: "age", v: "36", hot: true }])], objects: [jsonUser] },
    },
    {
      short: "Arrays",
      lines: [3],
      title: "Array destructuring goes by position",
      body: "`[first, ...rest]` takes the first element, and the **rest** syntax collects the remaining ones into a new array. The same `...` spreads arrays and objects when copying: `{ ...user, age: 37 }`.",
      key: "...rest collects; ...spread copies.",
      state: { frames: [F("global", [{ t: "object", n: "user", ref: "o-user" }, { t: "number", n: "first", v: "10", hot: true }, { t: "array", n: "rest", ref: "o-rest", hot: true }])], objects: [jsonUser, { id: "o-rest", title: "Array", sub: "new", fields: [{ t: "", n: "[0]", v: "20" }, { t: "", n: "[1]", v: "30" }] }] },
    },
    {
      short: "stringify",
      lines: [5],
      title: "JSON.stringify turns an object into plain text",
      body: "JSON is **text**: a string that can travel over the network or be saved to a file. Functions and `undefined` are dropped; dates become strings.",
      key: "JSON = the shape of an object, written as text.",
      output: ['{"name":"Ada","age":36}'],
      state: { frames: [F("global", [{ t: "object", n: "user", ref: "o-user" }, { t: "string", n: "text", v: "'{\"name\"…}'", hot: true }])], objects: [jsonUser] },
    },
    {
      short: "parse",
      lines: [6, 7],
      title: "JSON.parse builds a brand-new object",
      body: "Parsing creates a **new** object with the same data. It is equal in content but a different object, so `back === user` is false. This is also how `fetch(...).then(r => r.json())` turns a server response into objects.",
      key: "parse = new object; it is a deep copy of plain data.",
      output: ['{"name":"Ada","age":36}', "false"],
      state: { frames: [F("global", [{ t: "object", n: "user", ref: "o-user" }, { t: "string", n: "text", v: "'{\"name\"…}'" }, { t: "object", n: "back", ref: "o-back", hot: true }])], objects: [jsonUser, { id: "o-back", title: "Object", sub: "#2 (parsed)", fields: [{ t: "", n: "name", v: '"Ada"' }, { t: "", n: "age", v: "36" }] }] },
    },
  ],
};

/* ---------- The DOM & this ---------- */

const page = (lit = [], extra = {}) => [
  B("doc", [0, 0.5], "document", "the page", "meta", { lit: lit.includes("doc"), w: 130 }),
  B("body", [1, 0.5], "<body>", extra.bodyNote || "", "neutral", { lit: lit.includes("body"), w: 120 }),
  B("ul", [2, 0.5], "<ul>", extra.ulNote || "list", "neutral", { lit: lit.includes("ul"), w: 120 }),
  B("btn", [3, 0.5], '<button id="buy">', extra.btnNote || "", "heap", { lit: lit.includes("btn"), w: 170, rows: extra.rows }),
];
const pageEdges = (dir) => (dir === "up" ? [["btn", "ul"], ["ul", "body"], ["body", "doc"]] : [["doc", "body"], ["body", "ul"], ["ul", "btn"]]).map(([from, to]) => ({ from, to, flow: !!dir }));

export const webDom = {
  id: "web-dom",
  tab: "The DOM & this",
  title: "JavaScript and the DOM: find, listen, change",
  figure: "diagram",
  legend: [["meta", "Document"], ["heap", "Target element"], ["neutral", "Ancestors"]],
  files: code("dom.js", "js", `const btn = document.querySelector("#buy");

btn.addEventListener("click", function (event) {
  this.textContent = "Added!";     // this = the button
});

btn.addEventListener("click", (event) => {
  event.currentTarget.disabled = true;   // arrow: use the event, not this
});

document.body.addEventListener("click", () => console.log("bubbled"));`),
  steps: [
    {
      short: "Query",
      lines: [1],
      title: "querySelector finds an element in the tree",
      body: "The DOM is the live tree the browser built from HTML. `document.querySelector(\"#buy\")` searches it with a CSS selector and returns the first match as a JavaScript object.",
      key: "The DOM = HTML as objects you can change.",
      state: { grid: [4, 1], nodes: page(["btn"], { btnNote: "found" }), edges: pageEdges("down") },
    },
    {
      short: "Listen",
      lines: [3, 4, 5],
      title: "addEventListener registers a handler",
      body: "The function runs later, when the button is clicked. Inside a normal `function` handler, **`this` is the element** the listener is attached to, so `this.textContent` changes the button's text.",
      key: "Handlers run on events, not when you define them.",
      state: { grid: [4, 1], nodes: page(["btn"], { btnNote: "listeners", rows: [R("click", "function"), R("click", "arrow")] }), edges: pageEdges() },
    },
    {
      short: "Click",
      lines: [4, 8],
      title: "A click runs the handlers and changes the page",
      body: "The text becomes \"Added!\" and the arrow handler disables the button. Arrow functions don't get their own `this`, so they use `event.currentTarget` instead.",
      key: "Change DOM properties and the page updates instantly.",
      state: { grid: [4, 1], nodes: page(["btn"], { btnNote: "Added! (disabled)", rows: [R("click", "function"), R("click", "arrow")] }), edges: pageEdges() },
    },
    {
      short: "Bubbling",
      lines: [11],
      title: "Events bubble up through the ancestors",
      body: "After the button's handlers run, the click event **bubbles** to `<ul>`, `<body>` and `document`, so the body's listener logs \"bubbled\". This lets one listener on a parent handle clicks for many children (event delegation). `event.stopPropagation()` stops it.",
      key: "Events travel up the tree.",
      output: ["bubbled"],
      state: { grid: [4, 1], nodes: page(["btn", "ul", "body"], { bodyNote: "listener: logs", btnNote: "target" }), edges: pageEdges("up") },
    },
  ],
};

/* ---------- Promises, async & fetch (event loop) ---------- */

const loopRegions = [
  { id: "stack", from: [0, 0], to: [1, 3], label: "Call stack", color: "stack" },
  { id: "apis", from: [1, 0], to: [2, 3], label: "Browser APIs", color: "meta" },
  { id: "micro", from: [2, 0], to: [3, 1.5], label: "Microtask queue", color: "heap" },
  { id: "task", from: [2, 1.5], to: [3, 3], label: "Task queue", color: "pool" },
];
const job = (id, at, text, color = "stack", state) => ({ id, at, w: 170, label: text, mono: true, color, state });
const loop = (nodes) => ({ grid: [3, 3], regions: loopRegions, nodes });

export const webAsync = {
  id: "web-async",
  tab: "Promises, async & fetch",
  title: "The event loop: how JavaScript waits without blocking",
  figure: "diagram",
  legend: [["stack", "Running now"], ["meta", "Waiting in the browser"], ["heap", "Microtasks (promises)"], ["pool", "Tasks (timers, events)"]],
  files: code("async.js", "js", `console.log("1");
setTimeout(() => console.log("4"), 0);
Promise.resolve().then(() => console.log("3"));
fetch("/api/user")
  .then((res) => res.json())
  .then((user) => console.log(user.name));
console.log("2");

async function load() {
  const res = await fetch("/api/user");   // pauses only this function
  return res.json();
}`),
  steps: [
    {
      short: "Sync",
      lines: [1, 7],
      title: "Synchronous code runs first, start to finish",
      body: "JavaScript has **one** call stack. The script runs top to bottom: \"1\" is logged, the other lines only *schedule* work, and \"2\" is logged. Nothing else can run until the stack is empty.",
      key: "One thread, one stack: never block it.",
      output: ["1", "2"],
      state: loop([job("main", [0, 0.6], "script (running)"), job("timer", [1, 0.6], "timer 0 ms", "meta"), job("fetch", [1, 1.6], "fetch /api/user", "meta"), job("p3", [2, 0.55], "then → log 3", "heap")]),
    },
    {
      short: "Microtasks",
      lines: [3],
      title: "Then promise callbacks (microtasks) run",
      body: "When the stack is empty, the event loop first drains the **microtask queue**: resolved promise callbacks. \"3\" prints before the timer even though the timer was scheduled earlier.",
      key: "Microtasks (promises) jump ahead of tasks (timers).",
      output: ["1", "2", "3"],
      state: loop([job("p3", [0, 0.6], "log 3 (running)", "heap"), job("fetch", [1, 1.6], "fetch /api/user", "meta"), job("timer", [2, 2.05], "log 4", "pool")]),
    },
    {
      short: "Task",
      lines: [2],
      title: "Then one task, like the timer callback",
      body: "With no microtasks left, the loop takes **one** task from the task queue: the timer callback logs \"4\". A `setTimeout(…, 0)` means \"as soon as possible after the current work\", never \"now\".",
      key: "Timers run only when the stack is free.",
      output: ["1", "2", "3", "4"],
      state: loop([job("timer", [0, 0.6], "log 4 (running)", "pool"), job("fetch", [1, 1.6], "fetch: waiting for network…", "meta")]),
    },
    {
      short: "fetch",
      lines: [4, 5, 6],
      title: "fetch resolves later; its .then chain runs as microtasks",
      body: "The network request ran in the browser the whole time. When the response arrives, its promise resolves and the `.then` callbacks run one after another: parse JSON, then log the name.",
      key: "fetch returns a promise right away; the data comes later.",
      output: ["1", "2", "3", "4", "Ada"],
      state: loop([job("u", [0, 0.6], "log user.name (running)", "heap"), job("json", [2, 0.55], "res.json() ✓", "heap", "ghost")]),
    },
    {
      short: "async/await",
      lines: [9, 10, 11, 12],
      title: "async/await: the same thing, written top to bottom",
      body: "`await` pauses only the **async function**, hands control back to the event loop, and resumes it as a microtask when the promise settles. The rest of the page keeps running. Use `try/catch` around await for errors; Axios is a library with the same promise-based style.",
      key: "await = .then, written like ordinary code.",
      output: ["1", "2", "3", "4", "Ada"],
      state: loop([job("main", [0, 0.6], "other code runs", "stack"), job("load", [1, 1.1], "load() paused at await", "meta")]),
    },
  ],
};
