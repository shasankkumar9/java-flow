// node scripts/verify-text.mjs
import assert from "node:assert/strict";
import { paragraphs, splitRich } from "../app/text.js";
import { ITEMS } from "../app/interview/data/index.js";

const tokens = (t) => splitRich(t).filter((_, i) => i % 2);
assert.deepEqual(tokens("capture *variables*, not **values** of `a * b`"), ["*variables*", "**values**", "`a * b`"]);
assert.deepEqual(tokens("What does 10 + 2 * 3 print?"), []);

// splitting never loses words or leaves `code` / **bold** unbalanced, across every answer in the bank
for (const it of ITEMS) for (const text of [it.short, it.why, it.trap].filter(Boolean)) {
  const ps = paragraphs(text);
  assert.equal(ps.join(" ").replace(/\s+/g, " "), text.replace(/\s+/g, " "), it.id);
  for (const p of ps) assert.equal((p.split("`").length - 1) % 2, 0, `${it.id}: ${p}`);
}
console.log(`ok: ${ITEMS.length} questions`);
