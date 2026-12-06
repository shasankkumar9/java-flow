import { LEVELS, TRACKS, TYPES } from "./schema";
import { ITEMS } from "./data";
import { FIGS } from "./figs";

// Every question becomes a lesson for the same Player the Java course uses.
// Without a hand-built diagram, the figure is the answer path: Question → Answer → Why → Trap → Follow-ups,
// lighting up one stage per step. With one (figs.js), the question gets a real walkthrough between Answer and Trap.

const STAGE = {
  q: { label: "Question", color: "stack" },
  a: { label: "Answer", color: "heap" },
  w: { label: "Why", color: "meta" },
  t: { label: "Trap", color: "dead" },
  f: { label: "Follow-ups", color: "pool" },
};

const flow = (stages, active, note) => ({
  grid: [stages.length, 1],
  height: 230,
  nodes: stages.map((k, i) => ({
    id: k, at: [i, 0], w: 138, title: STAGE[k].label, note: i === 0 ? note : undefined,
    color: STAGE[k].color, state: i === active ? "active" : i > active ? "future" : "",
  })),
  edges: stages.slice(1).map((k, i) => ({ from: stages[i], to: k, flow: i + 1 === active, dim: i + 1 > active })),
});

const PROMPT = {
  output: "Predict the output first, then step forward.",
  code: "Sketch the approach out loud, then step forward.",
  debug: "Say what is wrong and how you would fix it, then step forward.",
  concept: "Answer it out loud first, then step forward.",
  design: "Talk through the trade-offs first, then step forward.",
};

function toLesson(it) {
  const has = { w: !!it.why, t: !!it.trap, f: !!it.fu?.length };
  const fig = FIGS[it.id];
  const stages = ["q", "a", ...(fig ? [] : ["w"].filter(() => has.w)), ...(has.t ? ["t"] : []), ...(has.f ? ["f"] : [])];
  const note = `${LEVELS.find((l) => l.id === it.lvl).short} · ${TYPES[it.type].name}`;
  const scene = (k) => flow(stages, Math.max(0, stages.indexOf(k)), note);
  const first = fig?.steps[0].state, last = fig?.steps[fig.steps.length - 1].state;

  const steps = [{ short: "Question", title: it.question, body: PROMPT[it.type], state: fig ? first : scene("q"), lines: [] }];
  steps.push({
    short: "Answer", title: it.type === "output" ? "Output, and why" : "Say it in 30 seconds", body: it.short, key: it.hint, lines: [],
    output: it.out, state: fig ? first : scene("a"),
  });
  if (fig) steps.push(...fig.steps.map((s) => ({ lines: [], ...s })));
  else if (has.w) steps.push({ short: "Why", title: "Why it works", body: it.why, lines: [], output: it.out, state: scene("w") });
  if (has.t) steps.push({ short: "Trap", title: "The common trap", body: it.trap, lines: [], output: it.out, state: fig ? last : scene("t") });
  if (has.f) steps.push({ short: "Follow-ups", title: "Likely follow-ups", body: "An interviewer who likes your answer usually asks one of these next.", list: it.fu, lines: [], output: it.out, state: fig ? last : scene("f") });
  if (fig && it.why) steps.splice(2, 0, { short: "Why", title: "Why it works", body: it.why, lines: [], output: it.out, state: first });

  const used = [...new Set(stages)];
  return {
    id: it.id, tab: it.question, title: it.question, figure: "diagram", item: it,
    legend: fig ? fig.legend : used.map((k) => [STAGE[k].color, STAGE[k].label]),
    files: it.code ? { source: { name: it.lang === "ts" ? "example.ts" : it.lang === "jsx" ? "example.jsx" : "example.js", lang: "js", code: it.code } } : null,
    steps,
  };
}

// outline: track → level → questions, easiest first. Empty levels and tracks are left out.
const byId = Object.fromEntries(ITEMS.map((it) => [it.id, toLesson(it)]));
export const course = TRACKS.map((t) => ({
  title: t.title,
  id: t.id,
  modules: LEVELS.map((l) => ({ title: l.name, lessons: ITEMS.filter((it) => it.track === t.id && it.lvl === l.id).map((it) => byId[it.id]) })).filter((m) => m.lessons.length),
})).filter((t) => t.modules.length);

export const lessons = course.flatMap((t) => t.modules.flatMap((m) => m.lessons));

// one lowercase blob per question, for search
export const haystack = (it) => `${it.question} ${it.short} ${it.hint || ""} ${it.why || ""} ${it.trap || ""} ${it.code || ""} ${(it.fu || []).join(" ")} ${(it.tags || []).join(" ")} ${it.id}`.toLowerCase();
