// node scripts/verify-snippets.mjs : runs the plain-JavaScript snippets quoted inside follow-up answers.
// JSX, TypeScript, Angular and browser-only snippets are not run.
import assert from "node:assert/strict";
import vm from "node:vm";
import { ITEMS } from "../app/frontend/data/index.js";

const byId = new Map(ITEMS.map((i) => [i.id, i]));
// the n-th `code` span in follow-up answer i of a question
const snip = (key, n = 0) => {
  const [id, i] = key.split("#");
  const code = [...byId.get(id).fa[+i].matchAll(/`([^`]+)`/g)][n]?.[1];
  assert.ok(code, `${key}: no snippet ${n}`);
  return code;
};
const run = (code, scope = {}) => vm.runInNewContext(code, { structuredClone, setTimeout, AbortSignal, Intl, console, ...scope });
const same = (a, b, msg) => assert.deepEqual(JSON.parse(JSON.stringify(a ?? null)), b, msg);

let n = 0;
const failed = [];
async function check(key, fn) {
  n++;
  try { await fn((i) => snip(key, i)); } catch (e) { failed.push(`${key}: ${e.message.split("\n")[0]}`); }
}
// expression snippet -> expected value
const is = (key, i, expected, scope) => check(key, (s) => same(run(`(${s(i)})`, scope), expected));

await check("js-typing#1", (s) => { same(run(s(0)), 5); same(run(s(1)), 10); });
await check("js-null-undefined#1", () => same(JSON.stringify({ a: undefined, b: null }), snip("js-null-undefined#1", 0)));
await check("js-equality#0", () => same(run("[Object.is(NaN, NaN), Object.is(0, -0), NaN === NaN, 0 === -0]"), [true, false, false, true]));
await check("js-equality#1", () => assert.equal(run("[] == false"), true));
await check("js-spread-rest#1", (s) => same(run(`${s(0)} safe`, { user: { password: 1, name: "a" } }), { name: "a" }));
await check("js-destructuring#0", (s) => same(run(`let a = 1, b = 2; ${s(0)} [a, b]`), [2, 1]));
await check("js-destructuring#1", (s) => run(`${s(0)}; f(); f({ size: 1 })`));
await is("js-map-set#1", 0, [1, 2], { array: [1, 1, 2] });
await check("js-array-hof#0", (s) => same(run(`${s(0)}; map([1, 2], (x) => x * 3)`), [3, 6]));
await check("js-for-in-of#0", (s) => same(run(`const r = []; ${s(0)} r.push(key + value); r`, { obj: { a: 1 } }), ["a1"]));
await check("js-object-entries#0", (s) => same(run(s(0), { obj: { a: 1, b: 2 } }), { a: 2, b: 4 }));
await is("js-array-mutation#0", 1, [1, 2, 10], { nums: [10, 1, 2] });
await is("js-slice-splice#0", 0, [1, 3], { items: [1, 2, 3], index: 1 });
await is("js-slice-splice#0", 1, [1, 3], { items: [1, 2, 3], index: 1 });
await check("js-error-types#1", (s) => same(run(`${s(0)}; const e = new HttpError(404); [e.message, e.name, e.status, e instanceof Error]`), ["HTTP 404", "HttpError", 404, true]));
await check("js-callbacks-hof#0", (s) => same(run(`${s(0)} ${s(1)}`), 10));
await check("js-tdz#0", (s) => assert.throws(() => run(`${s(0)}; f()`), { name: "ReferenceError" }));
await check("js-closure-uses#0", (s) => same(run(`${s(0)} let calls = 0; const f = memo((x) => { calls++; return x * 2; }); [f(2), f(2), calls]`), [4, 4, 1]));
await check("js-call-apply-bind#0", (s) => same(run(`${s(0)}; bind(function (a, b) { return this.k + a + b; }, { k: 1 }, 2)(3)`), 6));
await check("js-call-apply-bind#1", (s) => same(run(`(function () { return ${s(0)}; })(1, 2)`), [1, 2]));
await is("js-typeof-undeclared#0", 0, true);
await check("js-ref-vs-type-error#0", () => { assert.equal(run("let obj = null; obj?.a"), undefined); assert.throws(() => run("nope?.a"), { name: "ReferenceError" }); });
await is("js-undeclared-vs-undefined#0", 0, false);
await check("js-currying#1", (s) => same(run(`${s(0)} ${s(1)}`), 6));
await check("js-nullish-optional#0", () => same(run("let a = 0; a ??= 5; let c = 0; c ||= 5; [a, c]"), [0, 5]));
await check("js-iterables#0", (s) => same(run(`class L { items = [1, 2]; ${s(0)} } [...new L()]`), [1, 2]));
await is("out-chained-compare#0", 0, true, { x: 2 });
await is("out-string-immutable#1", 0, "aXc", { s: "abc", i: 1, newChar: "X" });
await check("out-arrays-plus#0", (s) => same(run("[] + {}"), run(s(0))));
await check("out-unary-plus-not#0", () => same(run("[+null, Number.isNaN(+undefined)]"), [0, true]));
await is("out-dup-keys#1", 0, { a: 2 }, { defaults: { a: 1 }, options: { a: 2 } });
await check("out-precedence#0", () => same(run("2 ** 3 ** 2"), 512));
await check("out-logical-ops#0", () => same(run("[0 ?? 5, 0 || 5]"), [0, 5]));
await check("out-hoist-var-function#1", () => assert.throws(() => run("foo(); var foo = function () {};"), { name: "TypeError" }));
await check("out-var-x-plusplus#0", () => assert.throws(() => run("x++; let x = 21;"), { name: "ReferenceError" }));
await check("out-var-loop-timeout#0", async (s) => {
  const seen = [];
  run(s(0), { console: { log: (v) => seen.push(v) } });
  await new Promise((r) => setTimeout(r, 20));
  same(seen, [0, 1, 2]);
});
await check("out-var-loop-timeout#1", async (s) => {
  const seen = [];
  run(`for (var i = 0; i < 3; i++) ${s(0)};`, { console: { log: (v) => seen.push(v) } });
  await new Promise((r) => setTimeout(r, 20));
  same(seen, [0, 1, 2]);
});
await check("out-number-wrapper#1", () => same(run("[typeof Number(3), typeof new Number(3)]"), ["number", "object"]));
await check("out-destructure-rest#0", () => same(run("const [x, ...y] = []; [x === undefined, y]"), [true, []]));
await check("out-destructure-rest#1", (s) => same(run(`${s(0)} second`, { list: [1, 2] }), 2));
await check("out-unary-plus-string#0", (s) => same(run(s(0)), 7));
await is("out-push-returns#0", 1, [1, 2], { list: [1], item: 2 });
await check("out-missing-prop-vs-var#0", (s) => assert.equal(run(s(0), { o: {} }), undefined));
await check("out-missing-prop-vs-var#1", () => same(run("['toString' in {}, Object.hasOwn({}, 'toString')]"), [true, false]));
await check("out-spread-nested#0", (s) => same(run(`const orig = { n: { x: 1 } }; const copy = ${s(0)}; [orig.n.x, copy.n.x]`), [1, 99]));
await check("out-parseint-map#0", () => same(run("[Number.isNaN(Number('10px')), parseInt('10px', 10)]"), [true, 10]));
await check("async-callback-hell#1", async (s) => assert.equal(await run(s(0), { arg: 1, api: (a, cb) => cb(null, a + 1) }), 2));
await check("async-combinators#0", async (s) => assert.equal(await run(s(0).replace("5000", "5"), { work: Promise.resolve(1) }), 1));
await check("async-foreach-async#0", async (s) => {
  const seen = [];
  await run(`(async () => { ${s(0)} })()`, { items: [1, 2], handle: async (x) => seen.push(x) });
  same(seen, [1, 2]);
});
await check("poly-filter#1", (s) => same(run(s(0), { arr: [1, 2, 3], fn: (x) => x > 1 }), [2, 3]));
await check("poly-reduce#0", (s) => same(run(s(0), { arr: [1, 2], fn: (x) => x * 2 }), [2, 4]));
await check("poly-compose-pipe#0", async (s) => assert.equal(await run(s(0), { x: 1, fns: [async (v) => v + 1, (v) => v * 3] }), 6));
await check("algo-evens#0", () => same(run("[-3 % 2, -3 % 2 !== 0]"), [-1, true]));
await check("algo-evens#1", (s) => same(run(s(0), { arr: [1, 2, 3, 4] }), [2, 4]));
await check("algo-palindrome#0", (s) => same(run(s(0), { s: "A man, a plan!" }), "amanaplan"));
await check("algo-factorial#0", () => same(run("const f = (n) => n < 2 ? 1 : n * f(n - 1); [Number.isSafeInteger(f(18)), Number.isSafeInteger(f(19))]"), [true, false]));
await check("algo-fibonacci#0", (s) => same(run(`${s(0)} fib(40)`), 102334155));
await check("algo-fibonacci#1", (s) => same(run(`${s(0)} for (let i = 0; i < 10; i++) ${s(1)}; a`), 55));
await check("algo-unique-objects#0", (s) => same(run(`[...${s(0)}.values()]`, { items: [{ id: 1, v: 1 }, { id: 1, v: 2 }] }), [{ id: 1, v: 2 }]));
await check("algo-reverse-words#0", (s) => same(run(s(0), { s: "  a   b " }), ["a", "b"]));
await check("algo-string-to-object#1", (s) => same(run(`const root = {}; let node = root; for (const key of ["a", "b"]) { ${s(0)} } root`), { a: { b: {} } }));
await check("algo-chunk-array#1", (s) => same(run(s(0), { arr: [1, 2, 3], n: 2 }), [[1, 2], [3]]));
await check("algo-group-anagrams#1", (s) => same(run(s(0), { map: new Map([["a", [1]], ["b", [2, 3]]]) }), [[2, 3]]));
await check("redux-middleware#0", (s) => same(run(`${s(0)} logger({ getState: () => 1 })((a) => a.type)({ type: "x" })`, { console: { log() {} } }), "x"));
await check("redux-mini-redux#0", (s) => same(run(`(${s(0)})({ a: (v = 1) => v })(undefined, {})`), { a: 1 }));
await check("redux-immer-return-and-mutate#1", (s) => same(run(`(${s(0)})({ items: [] }, { payload: 1 })`), 1));

console.log(failed.length ? failed.join("\n") : `ok: ${n} snippet checks`);
process.exit(failed.length ? 1 : 0);
