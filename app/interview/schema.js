// Interview question model. Plain data, no React, so scripts can import it too (see scripts/verify-interview.mjs).
//
// item = {
//   id, track, lvl: "easy"|"medium"|"hard"|"tricky", type: "concept"|"output"|"code"|"debug"|"design",
//   question, short (say-it-aloud answer), hint?, code?, lang?, out? (expected console lines), why?, trap?, fu? (follow-ups),
//   tags?, src: "pdf"|"bank"|"research", ref? (where it sits in the PDF), fix? (what the PDF got wrong), ver? (version caveat),
//   prio? (1 = belongs in the last-15-minutes deck), env? ("browser" = not checked in Node), check? ("run" skips nothing, "skip" opts out)
// }

export const LEVELS = [
  { id: "easy", name: "Level 1 · Basics", short: "Basics" },
  { id: "medium", name: "Level 2 · Core", short: "Core" },
  { id: "hard", name: "Level 3 · Advanced", short: "Advanced" },
  { id: "tricky", name: "Level 4 · Tricky", short: "Tricky" },
];

export const TYPES = {
  concept: { name: "Concept", mark: "C" },
  output: { name: "Output", mark: "O" },
  code: { name: "Implement", mark: "{}" },
  debug: { name: "Debug", mark: "D" },
  design: { name: "Architecture", mark: "A" },
};

export const TRACKS = [
  { id: "js", title: "JavaScript fundamentals" },
  { id: "out", title: "JavaScript output puzzles" },
  { id: "async", title: "Async & the event loop" },
  { id: "poly", title: "Polyfills & utilities" },
  { id: "algo", title: "Coding problems" },
  { id: "react", title: "React fundamentals" },
  { id: "hooks", title: "Hooks & effects" },
  { id: "rperf", title: "React rendering & performance" },
  { id: "rmach", title: "React machine coding" },
  { id: "redux", title: "Redux & Redux Toolkit" },
  { id: "api", title: "API handling & reliability" },
  { id: "web", title: "Browser, security & performance" },
  { id: "ts", title: "TypeScript & testing" },
  { id: "ng", title: "Angular scenarios" },
];

export const SOURCES = { pdf: "PDF", bank: "Your topic list", research: "Researched" };

// Documentation pages an answer was checked against (Context7 doc lookups, 2026-12-06). Shown under the answer.
export const DOCS = {
  react: "https://react.dev/reference/react",
  effects: "https://react.dev/learn/synchronizing-with-effects",
  strict: "https://react.dev/reference/react/useEffect#my-effect-runs-twice-when-the-component-mounts",
  action: "https://react.dev/reference/react/useActionState",
  forwardRef: "https://react.dev/reference/react/forwardRef",
  thunk: "https://redux-toolkit.js.org/api/createAsyncThunk",
  ngTemplates: "https://angular.dev/essentials/templates",
  ngErrors: "https://angular.dev/best-practices/error-handling",
};

const LVL = { e: "easy", m: "medium", h: "hard", t: "tricky" };

// q = T("js"); q("e", "concept", "hoisting", "What is hoisting?", "short answer", { why, trap, ... })
export const T = (track, src = "bank") => (l, type, id, question, short, o = {}) => ({ id: `${track}-${id}`, track, lvl: LVL[l], type, question, short, src, ...o });
