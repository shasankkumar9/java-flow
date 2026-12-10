// node scripts/verify-figures.mjs [-v] — every step of every lesson, wide and phone layouts:
// boxes stay inside the frame and apart, text fits its box, arrows and their labels never cross a box.
import { register } from "node:module";
register(`data:text/javascript,export const resolve = (s, c, next) => next(/^[.]{1,2}[/].*(?<![.]js)$/.test(s) ? s + (s.endsWith("/data") ? "/index.js" : ".js") : s, c);`);
const { buildLesson, TW } = await import("../app/scene.js");
// with a file argument, check only that file's question diagrams
const only = process.argv.slice(2).find((a) => a !== "-v");
let list;
if (only) {
  const { FIGS } = await import(new URL(`../${only}`, import.meta.url));
  list = Object.entries(FIGS).map(([id, f]) => ({ id, figure: "diagram", steps: f.steps }));
} else list = [...(await import("../app/java/build.js")).lessons, ...(await import("../app/frontend/build.js")).lessons];

const all = list.filter((l) => l.figure).map((l) => [l.id, l.figure, l.steps]);
const hit = (a, b, pad = 0) => a.x < b.x + b.w - pad && a.x + a.w - pad > b.x && a.y < b.y + b.h - pad && a.y + a.h - pad > b.y;
const at = (a, b, c, d, t) => [0, 1].map((i) => (1 - t) ** 3 * a[i] + 3 * (1 - t) ** 2 * t * b[i] + 3 * (1 - t) * t * t * c[i] + t ** 3 * d[i]);
const bad = [];
for (const [id, figure, steps] of all) for (const portrait of [false, true]) buildLesson(figure, steps.map((s) => s.state), portrait).scenes.forEach((sc, i) => {
  const where = `${id}/${i + 1}${portrait ? " phone" : ""}`;
  const boxes = sc.nodes.filter((n) => !n.in);
  for (const n of boxes) {
    if (n.x < 0 || n.y < 0 || n.x + n.w > sc.w + 0.5 || n.y + n.h > sc.h + 0.5) bad.push(`${where}: outside frame: ${n.id}`);
    for (const [text, per] of [[n.title, n.mono ? TW.titleMono : TW.title], [n.note, TW.note], [n.label, n.mono ? 8.4 : 7.6]]) {
      if (text && String(text).length * per * 0.7 > n.w - (text === n.label ? 6 : 24)) bad.push(`${where}: text spills out of ${n.id}: "${text}"`);
    }
  }
  boxes.forEach((a, k) => boxes.slice(k + 1).forEach((b) => hit(a, b, 2) && bad.push(`${where}: boxes overlap: ${a.id} + ${b.id}`)));
  for (const e of sc.edges) {
    const m0 = e.over; // slot-to-slot hops live inside their array on purpose
    const m = e.d.match(/^M (\S+) (\S+) C (\S+) (\S+), (\S+) (\S+), (\S+) (\S+)$/);
    if (m && !m0) {
      const [p0, p1, p2, p3] = [0, 1, 2, 3].map((k) => [+m[1 + 2 * k], +m[2 + 2 * k]]);
      const pts = Array.from({ length: 39 }, (_, k) => at(p0, p1, p2, p3, (k + 1) / 40));
      for (const b of boxes) if (pts.some((p) => p[0] > b.x + 3 && p[0] < b.x + b.w - 3 && p[1] > b.y + 3 && p[1] < b.y + b.h - 3)) bad.push(`${where}: arrow ${e.id} crosses ${b.id}`);
    }
    if (e.label) {
      const r = { x: e.mid[0] - (e.label.length * 3.6 + 9), y: e.mid[1] - 10, w: e.label.length * 7.2 + 18, h: 20 };
      for (const b of boxes) if (hit(r, b, 3)) bad.push(`${where}: label "${e.label}" covers ${b.id}`);
    }
  }
});
const kinds = {};
for (const b of bad) { const k = b.split(": ")[1].split(" ")[0]; kinds[k] = (kinds[k] || 0) + 1; }
if (process.argv.includes("-v")) console.log(bad.join("\n"));
console.log(bad.length ? `${bad.length} problems ${JSON.stringify(kinds)} in ${new Set(bad.map((b) => b.split("/")[0])).size} lessons` : `ok: ${all.length} diagram lessons`);
process.exit(bad.length ? 1 : 0);
