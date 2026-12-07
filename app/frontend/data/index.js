import { TRACKS, LEVELS } from "../schema.js";
import js from "./js.js";
import out from "./out.js";
import asyncQ from "./async.js";
import poly from "./poly.js";
import algo from "./algo.js";
import react from "./react.js";
import hooks from "./hooks.js";
import rperf from "./rperf.js";
import rmach from "./rmach.js";
import redux from "./redux.js";
import api from "./api.js";
import web from "./web.js";
import ts from "./ts.js";
import ng from "./ng.js";
import moreJs from "./more-js.js";
import moreReact from "./more-react.js";
import moreCode from "./more-code.js";
import moreApp from "./more-app.js";
import answersJs from "./answers-js.js";
import answersReact from "./answers-react.js";
import answersCode from "./answers-code.js";
import answersApp from "./answers-app.js";

const all = [...js, ...out, ...asyncQ, ...poly, ...algo, ...react, ...hooks, ...rperf, ...rmach, ...redux, ...api, ...web, ...ts, ...ng];
const more = { ...moreJs, ...moreReact, ...moreCode, ...moreApp };
const answers = { ...answersJs, ...answersReact, ...answersCode, ...answersApp };
// a question's own why / follow-ups win over the ones in more-*.js
const explain = (it) => { const [why, ...fu] = more[it.id] || []; return { ...it, why: it.why || why, fu: it.fu || (fu.length ? fu : undefined), fa: answers[it.id] }; };
const order = (it) => TRACKS.findIndex((t) => t.id === it.track) * 10 + LEVELS.findIndex((l) => l.id === it.lvl);
// stable sort: tracks in outline order, easiest level first, authoring order within a level
export const ITEMS = all.map((it, i) => [it, i]).sort((a, b) => order(a[0]) - order(b[0]) || a[1] - b[1]).map((x) => explain(x[0]));

const seen = new Set();
for (const it of ITEMS) { if (seen.has(it.id)) throw new Error(`duplicate question id: ${it.id}`); seen.add(it.id); }
for (const id in { ...more, ...answers }) if (!seen.has(id)) throw new Error(`explanation or answer for unknown question: ${id}`);
