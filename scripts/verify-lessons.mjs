// node scripts/verify-lessons.mjs — highlighted lines exist and every arrow joins two boxes in its step.
import { register } from "node:module";
// the app imports without ".js" (Next resolves that); teach Node the same
register(`data:text/javascript,export const resolve = (s, c, next) => next(/^[.]{1,2}[/].*(?<![.]js)$/.test(s) ? s + (s.endsWith("/data") ? "/index.js" : ".js") : s, c);`);
const java = await import("../app/java/build.js"), front = await import("../app/frontend/build.js");
const lessons = [...java.lessons, ...front.lessons];
const bad = [];
for (const page of [java.lessons, front.lessons]) page.forEach((l, i) => page.findIndex((x) => x.id === l.id) !== i && bad.push(`duplicate id on one page: ${l.id}`));
for (const l of lessons) l.steps.forEach((s, i) => {
  const at = `${l.id}/${i + 1}`, file = l.files?.[s.file || "source"], n = file ? file.code.split("\n").length : 0;
  for (const line of s.lines || []) if (line < 1 || line > n) bad.push(`${at}: line ${line} of ${n}`);
  if (l.figure !== "diagram") return;
  const ids = new Set(s.state.nodes.map((x) => x.id));
  for (const e of s.state.edges || []) for (const end of [e.from, e.to]) if (!ids.has(end.split(/[#@]/)[0])) bad.push(`${at}: edge to missing ${end}`);
});
console.log(bad.length ? bad.join("\n") : `ok: ${lessons.length} lessons`);
process.exit(bad.length ? 1 : 0);
