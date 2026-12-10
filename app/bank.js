// Interview question banks. A page's course is its lessons, then one sidebar topic per question track. Plain data, so scripts can import it.

const FILES = { ts: "example.ts", jsx: "example.jsx", java: "Main.java", sql: "query.sql", yml: "application.yml" };
const HIGHLIGHT = ["java", "sql", "yml"];

// A question's answer and follow-ups are shown whole; ones with a hand-built walkthrough (`fig`) also get a diagram.
export function toQuestion(it, fig) {
  return {
    id: it.id, tab: it.question, title: it.question, item: it,
    notes: { answer: it.short, hint: it.hint, why: it.why, trap: it.trap, followUps: it.fu?.map((q, i) => [q, it.fa?.[i]]) },
    figure: fig ? "diagram" : null, legend: fig?.legend || [],
    files: it.code ? { source: { name: FILES[it.lang] || "example.js", lang: HIGHLIGHT.includes(it.lang) ? it.lang : "js", code: it.code } } : null,
    steps: fig ? fig.steps.map((s) => ({ lines: [], ...s })) : [{ lines: [], output: it.out, body: "" }],
  };
}

export const QUESTIONS = "Interview questions";

export function withQuestions(lessonTracks, tracks, questions) {
  const topics = tracks.map((t) => ({ title: t.title, group: QUESTIONS, modules: [{ title: "", lessons: questions.filter((l) => l.item.track === t.id) }] })).filter((t) => t.modules[0].lessons.length);
  const course = [...lessonTracks.map((t) => ({ ...t, group: "Lessons" })), ...topics];
  return { course, lessons: course.flatMap((t) => t.modules.flatMap((m) => m.lessons.filter((l) => typeof l !== "string"))) };
}

// every word of the query must appear somewhere in the lesson or question
const cache = new WeakMap();
const haystack = (l) => (l.item
  ? [l.item.question, l.item.short, l.item.hint, l.item.why, l.item.trap, l.item.code, ...(l.item.fu || []), ...(l.item.fa || []), ...(l.item.tags || []), l.id]
  : [l.tab, l.title, ...l.steps.flatMap((s) => [s.title, s.body, s.key])]).join(" ").toLowerCase();
export const matches = (l, q) => {
  if (!cache.has(l)) cache.set(l, haystack(l));
  return q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => cache.get(l).includes(w));
};
