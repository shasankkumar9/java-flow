import { webHtml, webCss, webFlex, webGrid, webJs, webArrays, webJson, webDom, webAsync } from "../tracks/web";
import { reactJsx, reactHooks, reactVdom, reactContext, reactRouter, reactRedux, reactMui, reactFetch } from "../tracks/react";
import { TRACKS } from "./schema";
import { ITEMS } from "./data";
import { FIGS } from "./figs";

// The frontend page: lessons first, then the interview questions. Both run through the same Player.
const LESSONS = [
  { title: "Web fundamentals", modules: [
    { title: "HTML & CSS", lessons: [webHtml, webCss, webFlex, webGrid] },
    { title: "JavaScript", lessons: [webJs, webArrays, webJson, webDom, webAsync] },
  ] },
  { title: "React", modules: [
    { title: "Core", lessons: [reactJsx, reactHooks, reactVdom] },
    { title: "App architecture", lessons: [reactContext, reactRouter, reactRedux, reactMui, reactFetch] },
  ] },
];

// A question's answer and follow-ups are shown whole; ones with a hand-built walkthrough (figs.js) also get a diagram.
function toQuestion(it) {
  const fig = FIGS[it.id];
  return {
    id: it.id, tab: it.question, title: it.question, item: it,
    notes: { answer: it.short, hint: it.hint, why: it.why, trap: it.trap, followUps: it.fu?.map((q, i) => [q, it.fa?.[i]]) },
    figure: fig ? "diagram" : null, legend: fig?.legend || [],
    files: it.code ? { source: { name: it.lang === "ts" ? "example.ts" : it.lang === "jsx" ? "example.jsx" : "example.js", lang: "js", code: it.code } } : null,
    steps: fig ? fig.steps.map((s) => ({ lines: [], ...s })) : [{ lines: [], output: it.out, body: "" }],
  };
}

const questions = ITEMS.map(toQuestion);
// interview topics in the order data/index.js gives them (easiest first inside each)
export const topics = TRACKS.map((t) => ({ title: t.title, group: "Interview questions", modules: [{ title: "", lessons: questions.filter((l) => l.item.track === t.id) }] })).filter((t) => t.modules[0].lessons.length);
export const course = [...LESSONS.map((t) => ({ ...t, group: "Lessons" })), ...topics];
export const lessons = course.flatMap((t) => t.modules.flatMap((m) => m.lessons));

// every word of the query must appear somewhere in the lesson or question
const cache = new Map();
const haystack = (l) => (l.item
  ? [l.item.question, l.item.short, l.item.hint, l.item.why, l.item.trap, l.item.code, ...(l.item.fu || []), ...(l.item.fa || []), ...(l.item.tags || []), l.id]
  : [l.tab, l.title, ...l.steps.flatMap((s) => [s.title, s.body, s.key])]).join(" ").toLowerCase();
export const matches = (l, q) => {
  if (!cache.has(l.id)) cache.set(l.id, haystack(l));
  return q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => cache.get(l.id).includes(w));
};
