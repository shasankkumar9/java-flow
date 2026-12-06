// Runs every interview code example that has an expected output and compares the real console output.
//   node scripts/verify-interview.mjs          (all)      node scripts/verify-interview.mjs js-closure   (one id / prefix)
// Examples marked env: "browser" (window, DOM, React) cannot run here and are listed as skipped, not as passed.
import vm from "node:vm";
import util from "node:util";
import { ITEMS } from "../app/interview/data/index.js";

process.on("unhandledRejection", () => {}); // examples that leave a rejection unhandled on purpose must not kill the run
const only = process.argv[2];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ok = 0, bad = 0, skipped = 0, noOut = 0;
const failures = [];

for (const it of ITEMS) {
  if (only && !it.id.startsWith(only)) continue;
  if (!it.code || !it.out) { if (it.code) noOut++; continue; }
  if (it.env === "browser" || it.check === "skip") { skipped++; continue; }
  const lines = [];
  const fmt = (...a) => util.format(...a).split("\n").forEach((l) => lines.push(l));
  const sandbox = { console: { log: fmt, error: fmt, warn: fmt, info: fmt }, setTimeout, setInterval, clearTimeout, clearInterval, queueMicrotask, structuredClone, performance, process: { nextTick: process.nextTick }, AbortController, Promise: undefined };
  delete sandbox.Promise; // use the sandbox's own Promise, like a real realm
  const ctx = vm.createContext(sandbox);
  // a script that throws at the top level contributes the error's name as its last output line
  try { vm.runInContext(it.code, ctx, { timeout: 2000 }); } catch (e) { fmt(e.name); }
  await sleep(it.wait || 120);
  const actual = lines.join("\n"), expected = it.out.join("\n");
  if (actual === expected) ok++;
  else { bad++; failures.push({ id: it.id, expected, actual }); }
}

for (const f of failures) console.log(`\n✗ ${f.id}\n  expected: ${JSON.stringify(f.expected)}\n  actual:   ${JSON.stringify(f.actual)}`);
console.log(`\n${ok} verified, ${bad} mismatched, ${skipped} skipped (browser/other), ${noOut} with code but no stored output`);
process.exit(bad ? 1 : 0);
