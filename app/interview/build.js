import { TRACKS } from "./schema";
import { ITEMS } from "./data";
import { FIGS } from "./figs";

// Every question becomes a lesson for the same Player the Java course uses. The answer and follow-ups are shown
// whole; questions with a hand-built walkthrough (figs.js) also get its autoplaying diagram.
function toLesson(it) {
  const fig = FIGS[it.id];
  return {
    id: it.id, tab: it.question, title: it.question, item: it,
    notes: { answer: it.short, hint: it.hint, why: it.why, trap: it.trap, followUps: it.fu },
    figure: fig ? "diagram" : null, legend: fig?.legend || [],
    files: it.code ? { source: { name: it.lang === "ts" ? "example.ts" : it.lang === "jsx" ? "example.jsx" : "example.js", lang: "js", code: it.code } } : null,
    steps: fig ? fig.steps.map((s) => ({ lines: [], ...s })) : [{ lines: [], output: it.out, body: "" }],
  };
}

// outline: topic → questions, easiest first (the order data/index.js gives them)
const all = ITEMS.map(toLesson);
export const course = TRACKS.map((t) => ({ title: t.title, id: t.id, modules: [{ title: "", lessons: all.filter((l) => l.item.track === t.id) }] })).filter((t) => t.modules[0].lessons.length);
export const lessons = course.flatMap((t) => t.modules[0].lessons);

// one lowercase blob per question, for search
export const haystack = (it) => `${it.question} ${it.short} ${it.hint || ""} ${it.why || ""} ${it.trap || ""} ${it.code || ""} ${(it.fu || []).join(" ")} ${(it.tags || []).join(" ")} ${it.id}`.toLowerCase();
