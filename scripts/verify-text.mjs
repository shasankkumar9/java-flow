// node scripts/verify-text.mjs
import assert from "node:assert/strict";
import { paragraphs, splitRich } from "../app/text.js";
import { ITEMS as FRONTEND } from "../app/frontend/data/index.js";
import { ITEMS as JAVA } from "../app/java/questions.js";

const ITEMS = [...FRONTEND, ...JAVA];

const tokens = (t) => splitRich(t).filter((_, i) => i % 2);
assert.deepEqual(tokens("capture *variables*, not **values** of `a * b`"), ["*variables*", "**values**", "`a * b`"]);
assert.deepEqual(tokens("What does 10 + 2 * 3 print?"), []);

// splitting never loses words or leaves `code` / **bold** unbalanced, across every answer in the bank
for (const it of ITEMS) for (const text of [it.short, it.why, it.trap].filter(Boolean)) {
  const ps = paragraphs(text);
  assert.equal(ps.join(" ").replace(/\s+/g, " "), text.replace(/\s+/g, " "), it.id);
  for (const p of ps) assert.equal((p.split("`").length - 1) % 2, 0, `${it.id}: ${p}`);
}
// every question shows an answer, an explanation and follow-ups
for (const it of ITEMS) assert.ok(it.short && it.why && it.fu?.length, `${it.id} is missing ${["short", "why", "fu"].filter((k) => !it[k]?.length)}`);
for (const it of ITEMS) assert.equal(it.fa?.length, it.fu.length, `${it.id}: ${it.fu.length} follow-ups, ${it.fa?.length ?? 0} answers`);
for (const it of ITEMS) for (const t of [...it.fu, ...it.fa]) assert.equal((t.split("`").length - 1) % 2, 0, `${it.id}: ${t}`);
console.log(`ok: ${ITEMS.length} questions`);
