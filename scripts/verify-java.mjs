// node scripts/verify-java.mjs : compiles and runs every Java example that states its output (needs a JDK on PATH).
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ITEMS } from "../app/java/questions.js";

let ok = 0, bad = 0;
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
const missing = Array.from({ length: 50 }, (_, i) => `Q${i + 1}`).filter((r) => !refs.has(r));
console.log(`${ok} verified, ${bad} mismatched, ${ITEMS.length} questions, PDF questions missing: ${missing.join() || "none"}`);
process.exit(bad || missing.length ? 1 : 0);
