// node scripts/verify-java.mjs [app/java/more/x.js] : every question is complete, and every Java example that states
// its output compiles and prints it (needs a JDK on PATH).
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const only = process.argv[2];
const { ITEMS, FIGS = {} } = await import(only ? pathToFileURL(resolve(only)).href : "../app/java/all.js");
const { TRACKS } = await import("../app/java/all.js");

let ok = 0, bad = 0;
const fail = (msg) => { bad++; console.log(`x ${msg}`); };
const ids = new Set();
for (const it of ITEMS) {
  if (!/^java-[a-z0-9-]+$/.test(it.id) || ids.has(it.id)) fail(`${it.id}: id must be unique and start with java-`);
  ids.add(it.id);
  if (!TRACKS.some((t) => t.id === it.track)) fail(`${it.id}: unknown track ${it.track}`);
  if (!it.question || !it.short || !it.why || !it.fu?.length || it.fa?.length !== it.fu.length) fail(`${it.id}: needs question, short, why, and fu with one fa each`);
  for (const t of [it.question, it.short, it.why, it.trap, ...(it.fu || []), ...(it.fa || [])]) if (t && (t.split("`").length - 1) % 2) fail(`${it.id}: unbalanced backtick`);
}
for (const id in FIGS) if (!ids.has(id)) fail(`diagram for unknown question ${id}`);
// step-to-code links: one entry per step, each pointing at a real, non-blank line
const { LINES } = await import("../app/java/more/lines.js");
for (const it of ITEMS) {
  const fig = FIGS[it.id];
  if (!fig || !it.code) continue;
  const code = it.code.split("\n"), per = LINES[it.id];
  if (per?.length !== fig.steps.length) fail(`${it.id}: lines.js needs ${fig.steps.length} entries`);
  else for (const n of per.flat()) if (!code[n - 1]?.trim()) fail(`${it.id}: lines.js points at missing or blank line ${n}`);
}
for (const it of ITEMS) {
  if (!it.out) continue;
  const dir = mkdtempSync(join(tmpdir(), "jv-"));
  writeFileSync(join(dir, "Main.java"), it.code);
  let lines;
  try {
    execFileSync("javac", ["Main.java"], { cwd: dir, stdio: "pipe" });
    lines = execFileSync("java", ["-cp", ".", "Main"], { cwd: dir, encoding: "utf8", timeout: 20000 }).trimEnd().split(/\r?\n/);
  } catch (e) {
    lines = String(e.stderr).includes("error:") ? ["Compilation Error"] : [`failed: ${e.stderr || e.message}`];
  }
  rmSync(dir, { recursive: true, force: true });
  if (lines.join("\n") === it.out.join("\n")) ok++;
  else { bad++; console.log(`x ${it.id}\n  expected ${JSON.stringify(it.out)}\n  actual   ${JSON.stringify(lines)}`); }
}
const refs = new Set(ITEMS.map((i) => i.ref));
const missing = only ? [] : Array.from({ length: 50 }, (_, i) => `Q${i + 1}`).filter((r) => !refs.has(r));
console.log(`${ok} verified, ${bad} mismatched, ${ITEMS.length} questions, PDF questions missing: ${missing.join() || "none"}`);
process.exit(bad || missing.length ? 1 : 0);
