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

const all = [...js, ...out, ...asyncQ, ...poly, ...algo, ...react, ...hooks, ...rperf, ...rmach, ...redux, ...api, ...web, ...ts, ...ng];
const order = (it) => TRACKS.findIndex((t) => t.id === it.track) * 10 + LEVELS.findIndex((l) => l.id === it.lvl);
// stable sort: tracks in outline order, easiest level first, authoring order within a level
export const ITEMS = all.map((it, i) => [it, i]).sort((a, b) => order(a[0]) - order(b[0]) || a[1] - b[1]).map((x) => x[0]);

const seen = new Set();
for (const it of ITEMS) { if (seen.has(it.id)) throw new Error(`duplicate question id: ${it.id}`); seen.add(it.id); }
