"use client";
import { useEffect, useRef } from "react";

// A scene is { w, h, regions, nodes, edges }. Every figure is a layout function: (step state, portrait) -> scene.
// Nodes keep their id between steps, so CSS transitions glide them to their new spot.

const HEAD = 34, ROW = 28;

function link(id, s, t, { side = "auto", color = "ref", out = "right", dim, off = 0 } = {}) {
  const cx = t.x + t.w / 2, cy = t.y + t.h / 2;
  const dx = cx - s[0], dy = cy - s[1];
  if (side === "auto") side = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? "left" : "right") : dy > 0 ? "top" : "bottom";
  const e = side === "left" ? [t.x, cy + off] : side === "right" ? [t.x + t.w, cy + off] : side === "top" ? [cx + off, t.y] : [cx + off, t.y + t.h];
  const len = Math.hypot(e[0] - s[0], e[1] - s[1]);
  const k = Math.min(110, Math.max(34, len / 2.4));
  const c1 = { down: [s[0], s[1] + k], up: [s[0], s[1] - k], left: [s[0] - k, s[1]] }[out] || [s[0] + k, s[1]];
  const into = { left: [-1, 0], right: [1, 0], top: [0, -1], bottom: [0, 1] }[side];
  const c2 = [e[0] + into[0] * k, e[1] + into[1] * k];
  const f = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  const mid = [0, 1].map((i) => (s[i] + 3 * c1[i] + 3 * c2[i] + e[i]) / 8); // bezier point at t = 0.5, for labels
  return { id, d: `M ${f(s)} C ${f(c1)}, ${f(c2)}, ${f(e)}`, color, dim, mid };
}

// node-to-node arrow: leave from the side of `a` that faces `b`
function linkNodes(id, a, b, opts = {}) {
  const dx = b.x + b.w / 2 - (a.x + a.w / 2), dy = b.y + b.h / 2 - (a.y + a.h / 2);
  const horiz = Math.abs(dx) * 0.8 >= Math.abs(dy);
  const s = horiz ? [dx > 0 ? a.x + a.w : a.x, a.y + a.h / 2] : [a.x + a.w / 2, dy > 0 ? a.y + a.h : a.y];
  const out = horiz ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up";
  const side = horiz ? (dx > 0 ? "left" : "right") : dy > 0 ? "top" : "bottom";
  return link(id, s, b, { out, side, ...opts });
}

/* ---------- Lesson 1: memory ---------- */

const frameH = (f) => HEAD + f.vars.length * ROW + (f.vars.length ? 6 : 10);
const objH = (o) => HEAD + o.fields.length * ROW + 6;
const rowOf = (x) => ({ k: x.t, n: x.n, v: x.v, ref: !!x.ref, hot: x.hot });

function memoryScene(st, portrait) {
  st = { objects: [], ...st };
  // one stack per thread; most lessons only have main
  const threads = st.threads || [{ id: "main", frames: st.frames }];
  const framesH = (t) => t.frames.reduce((a, f) => a + frameH(f) + 10, 0);
  const objsH = st.objects.reduce((a, o) => a + objH(o) + 16, 0);
  // String pool chips wrap three to a row
  const poolExtra = (Math.max(1, Math.ceil((st.pool || []).length / 3)) - 1) * 52;
  const landObjTop = st.pool ? 232 + poolExtra : 140;
  // landscape: a tall heap flows into two columns (shortest column first) instead of growing off screen
  // a lesson can also pin objects to a column (o.col) to keep owners left and their parts right
  const pinned = st.objects.some((o) => o.col != null);
  const twoCols = !portrait && (pinned || landObjTop + objsH > 440);
  const colTops = [landObjTop, landObjTop];
  const landPos = {};
  if (twoCols) st.objects.forEach((o) => { const c = o.col ?? (colTops[0] <= colTops[1] ? 0 : 1); landPos[o.id] = [c, colTops[c]]; colTops[c] += objH(o) + 16; });
  const landObjBottom = twoCols ? Math.max(...colTops) : landObjTop + objsH;
  // portrait grows each stack and the heap to fit; landscape splits a fixed column between threads
  const minStack = threads.length > 1 ? 150 : 316;
  const stackHs = threads.map((t) => Math.max(minStack, framesH(t) + 50));
  const stacksH = stackHs.reduce((a, h) => a + h + 16, 0);
  const heapY = 12 + stacksH;
  const heapH = Math.max(364, 36 + 104 + poolExtra + 48 + objsH);
  const landHs = threads.map((t) => Math.max((420 - (threads.length - 1) * 12) / threads.length, framesH(t) + 46));
  const landTotal = landHs.reduce((a, h) => a + h, 0) + (threads.length - 1) * 12;
  const W = portrait ? 380 : 760, H = portrait ? heapY + heapH + 12 : Math.max(460, landTotal + 40, landObjBottom + 24);
  let sy = portrait ? 12 : 20;
  const stacks = threads.map((t, i) => {
    const r = portrait ? { x: 12, y: sy, w: 356, h: stackHs[i] } : { x: 20, y: sy, w: twoCols ? 230 : 290, h: landHs[i] };
    sy += r.h + (portrait ? 16 : 12);
    return r;
  });
  const heap = portrait ? { x: 12, y: heapY, w: 356, h: heapH } : twoCols ? { x: 270, y: 20, w: 470, h: H - 40 } : { x: 330, y: 20, w: 410, h: H - 40 };
  const pool = portrait ? { x: 24, y: heapY + 36, w: 332, h: 104 + poolExtra } : { x: heap.x + 16, y: 58, w: heap.w - 32, h: 112 + poolExtra };
  const regions = [
    ...threads.map((t, i) => ({ id: `r-stack-${t.id}`, ...stacks[i], label: "Call stack", sub: `thread ${t.id}`, color: "stack" })),
    { id: "r-heap", ...heap, label: "Heap", sub: "shared", color: "heap" },
    st.pool && { id: "r-pool", ...pool, label: "String pool", color: "pool" },
  ].filter(Boolean);
  const nodes = [], edges = [], ports = [];
  const byId = {};

  // frames: first call at the bottom, newest on top. f.status ("throwing", "blocked") overrides running/waiting.
  threads.forEach((t, ti) => {
    const stack = stacks[ti];
    const fx = stack.x + 14, fw = stack.w - 28;
    let bottom = stack.y + stack.h - 14;
    t.frames.forEach((f, i) => {
      const h = frameH(f);
      const y = bottom - h;
      bottom = y - 10;
      const top = i === t.frames.length - 1;
      const tone = { throwing: "dead", blocked: "meta", "never called": "muted" }[f.status] || "stack";
      const state = f.status === "never called" ? "ghost" : top || f.status ? "active" : "idle";
      nodes.push({
        id: f.id, x: fx, y, w: fw, h, title: f.name, sub: f.status || (top ? "running" : "waiting"), color: tone, state,
        rows: f.vars.map(rowOf),
      });
      f.vars.forEach((v, r) => v.ref && ports.push({ id: `${f.id}.${v.n}`, s: [fx + fw, y + HEAD + r * ROW + ROW / 2], to: v.ref, dim: !top }));
    });
    if (!t.frames.length) nodes.push({ id: `empty-${t.id}`, x: fx, y: stack.y + stack.h / 2 - 12, w: fw, h: 40, label: t.done ? "thread finished" : "empty: no method running", color: "muted", state: "ghost" });
  });

  (st.pool || []).forEach((s, idx) => {
    const i = idx % 3, row = Math.floor(idx / 3);
    const n = portrait
      ? { id: s.id, x: pool.x + 12 + i * 108, y: pool.y + 46 + row * 52, w: 96, h: 40 }
      : { id: s.id, x: pool.x + 14 + i * 116, y: pool.y + 50 + row * 52, w: 104, h: 42 };
    nodes.push((byId[s.id] = { ...n, label: s.text, color: "pool", mono: true }));
  });

  // pass 1: place every object, so pass 2 can route each field arrow knowing where its target really is
  let oy = st.pool ? pool.y + pool.h + (portrait ? 48 : 62) : heap.y + (portrait ? 48 : 120);
  const placed = {};
  st.objects.forEach((o) => {
    // right side of the heap: arrows into the pool then pass above objects instead of through them
    const w = portrait ? 200 : twoCols ? 215 : 210;
    // portrait: objects on the left so arrows can drop down the empty right edge and enter from the side
    const x = portrait ? heap.x + 40 : twoCols ? heap.x + 16 + landPos[o.id][0] * 225 : heap.x + heap.w - 16 - w;
    const y = twoCols ? landPos[o.id][1] : oy;
    oy += objH(o) + 16;
    placed[o.id] = { x, y, w, h: objH(o) };
  });
  const at = (id) => byId[id] || placed[id];
  st.objects.forEach((o) => {
    const { x, y, w, h } = placed[o.id];
    // a field's arrow leaves from the side facing its target, so it never crosses the card's own text
    const leftOf = (f) => { const t = at(f.ref); return portrait || !t || t.x + t.w / 2 <= x + w / 2; };
    const n = { id: o.id, x, y, w, h, title: o.title, sub: o.garbage ? "unreachable" : o.sub, color: o.garbage ? "dead" : o.tone || "heap", state: o.garbage ? "garbage" : "",
      rows: o.fields.map((f) => ({ ...rowOf(f), portLeft: f.ref ? leftOf(f) : undefined })) };
    nodes.push((byId[o.id] = n));
    o.fields.forEach((f, r) => f.ref && ports.push({ id: `${o.id}.${f.n}`, s: [leftOf(f) ? x : x + w, y + HEAD + r * ROW + ROW / 2], to: f.ref, dim: o.garbage, field: leftOf(f) ? "left" : "right", span: [x, x + w] }));
  });

  // several arrows into one target: fan them out a little
  const fan = {};
  ports.forEach((p) => {
    const t = byId[p.to];
    if (!t) return;
    const i = (fan[p.to] = (fan[p.to] ?? -1) + 1);
    const opts = { dim: p.dim, off: (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 7 };
    const toPool = p.to.startsWith("s-");
    if (p.field) {
      // target in the same column (stacked cards): enter from the side, the gap between cards is too tight
      // target above in another column: come up into its bottom; beside or below: enter the side facing us
      const sameColumn = t.x < p.span[1] && t.x + t.w > p.span[0];
      const above = t.y + t.h < p.s[1] - 20;
      Object.assign(opts, { out: p.field, side: sameColumn ? p.field : above ? "bottom" : p.field === "right" ? "left" : "right", off: 0 });
    }
    else if (portrait) Object.assign(opts, { out: "down", side: toPool ? "top" : "right" });
    else if (toPool) Object.assign(opts, { side: "bottom" });
    edges.push(link(`${p.id}->${p.to}`, p.s, t, opts));
  });
  return { w: W, h: H, regions, nodes, edges };
}

/* ---------- Lesson 2: the JVM pipeline ---------- */

const PIPE = {
  land: {
    w: 760, h: 460,
    java: { x: 20, y: 24, w: 140, h: 58 }, javac: { x: 196, y: 24, w: 130, h: 58 }, class: { x: 362, y: 24, w: 150, h: 58 }, loader: { x: 556, y: 24, w: 184, h: 58 },
    rt: { x: 20, y: 130, w: 492, h: 310 }, heap: { x: 36, y: 176, w: 224, h: 100 }, method: { x: 276, y: 176, w: 220, h: 100 }, stack: { x: 36, y: 292, w: 460, h: 132 },
    engine: { x: 556, y: 176, w: 184, h: 130 }, cpu: { x: 556, y: 352, w: 184, h: 72 },
  },
  port: {
    w: 380, h: 760,
    java: { x: 12, y: 12, w: 160, h: 58 }, javac: { x: 208, y: 12, w: 160, h: 58 }, class: { x: 12, y: 104, w: 160, h: 58 }, loader: { x: 208, y: 104, w: 160, h: 58 },
    rt: { x: 12, y: 196, w: 356, h: 312 }, heap: { x: 24, y: 240, w: 160, h: 112 }, method: { x: 196, y: 240, w: 160, h: 112 }, stack: { x: 24, y: 368, w: 236, h: 124 },
    engine: { x: 12, y: 540, w: 356, h: 110 }, cpu: { x: 12, y: 680, w: 356, h: 68 },
  },
};
const PIPE_NODES = {
  java: { title: "Main.java", note: "source code", color: "src", mono: true },
  javac: { title: "javac", note: "compiler", color: "src", mono: true },
  class: { title: "Main.class", note: "bytecode", color: "src", mono: true },
  loader: { title: "Class loader", note: "load · verify · init", color: "meta" },
  method: { title: "Method area", note: "classes · statics · code", color: "meta" },
  heap: { title: "Heap", note: "objects · shared", color: "heap" },
  stack: { title: "Stacks + PC", note: "frames + program counter", color: "stack", rows: [{ n: "greet()", k: "frame" }, { n: "main()", k: "frame" }] },
  engine: { title: "Execution engine", note: "", color: "engine", rows: [{ n: "Interpreter", k: "now" }, { n: "JIT compiler", k: "hot code" }] },
  cpu: { title: "CPU", note: "native machine code", color: "engine" },
};

function pipelineScene(st, portrait) {
  const L = portrait ? PIPE.port : PIPE.land;
  const seen = new Set(st.show), lit = new Set(st.lit);
  const vis = (id) => (lit.has(id) ? "active" : seen.has(id) ? "" : "future");
  const regions = [{ id: "rt", ...L.rt, label: "JVM runtime data areas", color: "neutral", state: vis("rt") }];
  const nodes = Object.entries(PIPE_NODES).map(([id, n]) => ({ id, ...L[id], ...n, h: L[id].h, state: vis(id), rows: n.rows && n.rows.map((r) => ({ ...r })) }));
  const at = (id) => L[id];
  const R = (r) => [r.x + r.w, r.y + r.h / 2], B = (r) => [r.x + r.w / 2, r.y + r.h];
  const E = [
    ["e-java", R(at("java")), "javac", portrait ? {} : {}],
    ["e-javac", portrait ? [L.javac.x + L.javac.w / 2, L.javac.y + L.javac.h] : R(at("javac")), "class", portrait ? { out: "down", side: "top" } : {}],
    ["e-class", R(at("class")), "loader", {}],
    ["e-loader", B(at("loader")), "method", { out: "down", side: "top" }],
    ["e-method", portrait ? B(at("method")) : R(at("method")), "engine", portrait ? { out: "down", side: "top", off: 98 } : { side: "left", off: -16 }],
    ["e-stack", portrait ? B(at("stack")) : R(at("stack")), "engine", portrait ? { out: "down", side: "top", off: -48 } : { side: "left", off: 30 }],
    ["e-cpu", B(at("engine")), "cpu", { out: "down", side: "top" }],
  ];
  const edges = E.map(([id, s, to, o]) => ({ ...link(id, s, at(to), { color: "neutral", ...o }), flow: st.flow.includes(id), dim: !seen.has(to) }));
  return { w: L.w, h: L.h, regions, nodes, edges };
}

/* ---------- Lesson 3: generations ---------- */

function generationsScene(st, portrait) {
  const W = portrait ? 380 : 760, H = portrait ? 640 : 460;
  const stack = portrait ? { x: 12, y: 12, w: 356, h: 176 } : { x: 20, y: 20, w: 200, h: 420 };
  const heap = portrait ? { x: 12, y: 204, w: 356, h: 424 } : { x: 240, y: 20, w: 500, h: 420 };
  const colW = portrait ? 108 : 150, gap = portrait ? 8 : 12;
  const gx = heap.x + 12, gy = heap.y + 40, gh = heap.h - 52;
  const gens = [
    { id: "eden", label: "Eden", sub: "young" },
    { id: "survivor", label: "Survivor", sub: "young" },
    { id: "old", label: "Old gen", sub: "tenured" },
  ].map((g, i) => ({ ...g, sub: portrait ? undefined : g.sub, x: gx + i * (colW + gap), y: gy, w: colW, h: gh, color: g.id === "old" ? "meta" : "heap" }));
  const regions = [
    { id: "r-stack", ...stack, label: "Stack", sub: "GC roots", color: "stack" },
    { id: "r-heap", ...heap, label: "Heap", color: "heap" },
    ...gens,
  ];
  const fx = stack.x + 12, fw = stack.w - 24;
  const fh = HEAD + st.roots.length * ROW + 6;
  const fy = portrait ? stack.y + stack.h - 12 - fh : stack.y + stack.h - 14 - fh;
  const nodes = [{ id: "f-main", x: fx, y: fy, w: fw, h: fh, title: "main()", sub: "running", color: "stack", state: "active", rows: st.roots.map((r) => ({ k: "Order", n: r.n, v: r.v, ref: !!r.ref })), portLeft: portrait }];
  const byId = {}, count = {};
  st.objects.forEach((o) => {
    const g = gens.find((x) => x.id === o.region);
    const i = (count[g.id] = (count[g.id] ?? -1) + 1);
    const n = { id: o.id, x: g.x + 10, y: g.y + 44 + i * 62, w: g.w - 20, h: 50, title: o.title, note: o.garbage ? "unreachable" : o.sub || "age 0", color: o.garbage ? "dead" : "heap", state: o.garbage ? "garbage" : "" };
    nodes.push((byId[o.id] = n));
  });
  const edges = [];
  st.roots.forEach((r, i) => {
    if (!r.ref || !byId[r.ref]) return;
    const s = [portrait ? fx : fx + fw, fy + HEAD + i * ROW + ROW / 2];
    edges.push(link(`root.${r.n}->${r.ref}`, s, byId[r.ref], portrait ? { out: "down", side: "left" } : { side: "left" }));
  });
  return { w: W, h: H, regions, nodes, edges };
}

/* ---------- General diagram: boxes on a grid ----------
   state: { grid: [cols, rows], nodes: [{ id, at: [col, row], w, title | label, sub, note, rows, color, state }],
            edges: [{ from, to, label, flow, dim, color }], regions: [{ id, from: [c, r], to: [c, r], label, sub, color }] }
   Columns and rows may be fractional. On phones the grid is transposed (columns become rows) unless `fixed` is set,
   in which case it is squeezed horizontally instead (used where left/right matters, like flexbox). */

const ARRAY_H = 122; // title row + slot row + index row + size label
// rough text widths (px per character) so boxes can grow to fit, or squeeze text when they can't
const TW = { title: 7.8, titleMono: 8.2, sub: 6.4, note: 6.3, name: 8.1, value: 8.5 };
const rowNx = (rows) => { const k = Math.max(...rows.map((x) => (x.k || "").length)); return k ? Math.max(82, 26 + k * 7.3) : 14; };
const needW = (n) => {
  if (n.kind === "array" || n.label || n.in || n.under) return 0;
  const head = 28 + (n.title || "").length * (n.mono ? TW.titleMono : TW.title) + (n.sub ? 14 + n.sub.length * TW.sub : 0);
  const note = n.note ? 28 + n.note.length * TW.note : 0;
  const rows = (n.rows || []).reduce((m, r) => Math.max(m, rowNx(n.rows) + (r.n || "").length * TW.name + (r.v != null && !r.ref ? 16 + String(r.v).length * TW.value : 0) + 24), 0);
  return Math.ceil(Math.max(head, note, rows));
};
// text too wide for its box shrinks uniformly (never below 70%), so letters keep their proportions
const shrink = (text, per, max) => (text == null ? 1 : Math.max(0.7, Math.min(1, max / Math.max(1, String(text).length * per))));
const nodeH = (n) => (n.kind === "array" ? ARRAY_H : n.label ? n.h || 44 : HEAD + (n.note ? 22 : 0) + (n.rows?.length || 0) * ROW + (n.rows?.length ? 6 : n.note ? 8 : 2));

function diagramScene(st, portrait) {
  const [cols, rows] = st.grid || [4, 3];
  const fixed = st.fixed;
  let W, H, cell, place;
  if (!portrait) {
    W = 760; H = st.height || Math.max(300, Math.min(520, 40 + rows * 175)); // shorter grids render larger
    const cw = 720 / cols, ch = (H - 40) / rows;
    cell = (c, r) => [20 + c * cw, 20 + r * ch];
    place = (n, c, r, h) => ({ x: 20 + (c + 0.5) * cw - n.w / 2, y: 20 + (r + 0.5) * ch - h / 2, w: n.w });
  } else if (fixed) {
    const cw = 356 / cols, ch = Math.max(90, ((st.height || 460) - 40) / rows * 0.8);
    W = 380; H = 24 + rows * ch;
    cell = (c, r) => [12 + c * cw, 12 + r * ch];
    place = (n, c, r, h) => { const w = n.w * 356 / 720; // fixed layouts scale widths, so spans keep their proportions
      return { x: 12 + (c + 0.5) * cw - w / 2, y: 12 + (r + 0.5) * ch - h / 2, w }; };
  } else if (st.pgrid) {
    // a lesson-specific phone grid (trees and cycles that don't survive being rotated); nodes use `pat` if given
    const [pc, pr] = st.pgrid, cw = 356 / pc, ch = st.pch || 130;
    W = 380; H = 24 + pr * ch;
    cell = (c, r) => [12 + c * cw, 12 + r * ch];
    place = (n, c, r, h) => { const [x, y] = n.pat || [c, r]; const w = n.kind === "array" ? n.w : Math.min(n.w, cw - 10); return { x: 12 + (x + 0.5) * cw - w / 2, y: 12 + (y + 0.5) * ch - h / 2, w }; };
  } else {
    // rotated: grid columns become bands down the page, each as tall as its tallest box
    const cw = 356 / rows, gap = (st.edges || []).some((e) => e.label) ? 56 : 32; // labelled arrows need room to show past their label
    const bands = Array.from({ length: Math.ceil(cols) }, (_, i) => Math.max(96, ...st.nodes.filter((n) => Math.min(Math.ceil(cols) - 1, Math.max(0, Math.round(n.at[0]))) === i).map((n) => nodeH({ w: 160, ...n }) + gap)));
    const edgesY = bands.reduce((acc, b) => [...acc, acc[acc.length - 1] + b], [12]);
    const yAt = (c) => { const i = Math.min(Math.max(Math.floor(c), 0), bands.length - 1); return edgesY[i] + (c - i) * bands[i]; };
    W = 380; H = edgesY[edgesY.length - 1] + 12;
    cell = (c, r) => [12 + r * cw, yAt(c)];
    place = (n, c, r, h) => { const w = Math.min(n.w, cw - 10); return { x: 12 + (r + 0.5) * cw - w / 2, y: yAt(c + 0.5) - h / 2, w }; };
  }
  const regions = (st.regions || []).map((g) => {
    const usePhone = portrait && st.pgrid && g.pfrom;
    const [x0, y0] = cell(...(usePhone ? g.pfrom : g.from)), [x1, y1] = cell(...(usePhone ? g.pto : g.to));
    const x = Math.min(x0, x1), y = Math.min(y0, y1);
    return { ...g, x: x + 4, y: y + 4, w: Math.abs(x1 - x0) - 8, h: Math.abs(y1 - y0) - 8 };
  });
  // arrays: a strip of `cap` slots. Elements are separate chips placed `in: "arrayId#index"`, so they glide between slots.
  const CW = (cap) => (portrait ? Math.min(46, Math.floor(322 / cap)) : 62); // phone slots shrink so 8 fit
  const slotRect = (a, i) => ({ x: a.x + 12 + i * a.cw, y: a.y + 36, w: a.cw - 6, h: 42 });
  const byId = {};
  const nodes = st.nodes.map((n) => {
    const base = { w: 160, color: "neutral", ...n, ...(n.kind === "array" ? { w: n.cap * CW(n.cap) + 18, cw: CW(n.cap) } : {}) };
    if (!n.kind) base.w = Math.max(base.w, needW(base)); // grow to fit the text (phones clamp it, and Node then squeezes)
    const h = nodeH(base);
    const pos = place(base, ...(n.at || [0, 0]), h);
    // keep boxes inside the frame whatever the grid coordinates say
    const m = portrait ? 12 : 20;
    pos.x = Math.min(Math.max(pos.x, m), W - m - pos.w);
    pos.y = Math.min(Math.max(pos.y, m), H - m - h);
    return (byId[n.id] = { ...base, ...pos, h, rows: n.rows?.map((r) => ({ ...r })) });
  });
  nodes.forEach((n) => {
    if (n.in) {
      const [aid, i] = n.in.split("#");
      const s = slotRect(byId[aid], +i);
      Object.assign(n, { w: s.w - 6, h: 30, x: s.x + 3, y: s.y + 6, mono: true });
    } else if (n.under) {
      // hangs below a slot: bucket chains, index pointers. depth stacks further down.
      const [aid, i] = n.under.split("#");
      const a = byId[aid], s = slotRect(a, +i), h = n.h || 32;
      const w = n.wide ? Math.min(n.wide, a.cw * 2) : s.w;
      Object.assign(n, { w, h, x: s.x + s.w / 2 - w / 2, y: a.y + a.h + 16 + (n.depth || 0) * (h + 18), mono: true });
    }
  });
  // chips draw above the arrays they sit in
  nodes.sort((a, b) => (a.in ? 1 : 0) - (b.in ? 1 : 0));
  const rowRect = (node, r) => ({ x: node.x, y: node.y + HEAD + (node.note ? 22 : 0) + r * ROW, w: node.w, h: ROW });
  // "id" = a node, "id#i" = slot i of an array, "id@r" = row r of a table/box
  const rectOf = (ref) => {
    if (ref.includes("#")) { const [id, i] = ref.split("#"); return byId[id] && slotRect(byId[id], +i); }
    if (ref.includes("@")) { const [id, r] = ref.split("@"); return byId[id] && rowRect(byId[id], +r); }
    return byId[ref];
  };
  const edges = (st.edges || []).filter((e) => rectOf(e.from) && rectOf(e.to)).map((e) => {
    const a = rectOf(e.from), b = rectOf(e.to), id = e.id || `${e.from}->${e.to}`;
    if (e.elbow) {
      // tree connector: child → parent along right angles. All children of one parent share the same trunk line,
      // so siblings read as a group. Landscape trees grow left→right; phone trees are indented lists (trunk on the left).
      const f = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`, r = 6;
      let d, mid;
      if (!portrait) {
        const s = [a.x, a.y + a.h / 2], t = [b.x + b.w, b.y + b.h / 2], mx = t[0] + (e.trunk ?? 14), dy = Math.sign(t[1] - s[1]);
        d = Math.abs(t[1] - s[1]) < 1 ? `M ${f(s)} H ${t[0].toFixed(1)}`
          : `M ${f(s)} H ${(mx + r).toFixed(1)} Q ${f([mx, s[1]])} ${f([mx, s[1] + dy * r])} V ${(t[1] - dy * r).toFixed(1)} Q ${f([mx, t[1]])} ${f([mx - r, t[1]])} H ${t[0].toFixed(1)}`;
        mid = [mx, (s[1] + t[1]) / 2];
      } else {
        const s = [a.x, a.y + a.h / 2], tx = b.x + 14, ty = b.y + b.h;
        d = `M ${f(s)} H ${(tx + r).toFixed(1)} Q ${f([tx, s[1]])} ${f([tx, s[1] - r])} V ${ty.toFixed(1)}`;
        mid = [tx, (s[1] + ty) / 2];
      }
      return { id, d, color: e.color || "ref", dim: e.dim, mid, flow: e.flow, label: e.label, alt: e.alt };
    }
    if (e.arc) {
      // a hop over the top of a strip: element moving from one slot to another
      const s = [a.x + a.w / 2, a.y - 2], t = [b.x + b.w / 2, b.y - 2], k = 30;
      const f = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
      return { id, d: `M ${f(s)} C ${f([s[0], s[1] - k])}, ${f([t[0], t[1] - k])}, ${f(t)}`, color: e.color || "hot", dim: e.dim, mid: [(s[0] + t[0]) / 2, s[1] - k * 0.75], flow: e.flow, label: e.label };
    }
    return { ...linkNodes(id, a, b, { color: e.color || "ref", dim: e.dim }), flow: e.flow, label: e.label };
  });
  return { w: W, h: H, regions, nodes, edges };
}

const LAYOUTS = { memory: memoryScene, pipeline: pipelineScene, generations: generationsScene, diagram: diagramScene };

export function buildScene(kind, state, portrait) {
  return LAYOUTS[kind](state, portrait);
}

/* ---------- renderer ---------- */

function Node({ n, fresh }) {
  const cls = `node c-${n.color} ${n.state || ""} ${fresh ? "fresh" : ""}`;
  return (
    <g className={cls} style={{ transform: `translate(${n.x}px, ${n.y}px)` }}>
      <rect className="node-bg" width={n.w} height={n.h} rx="10" />
      {n.label ? (
        <text className={`node-label ${n.mono ? "mono" : ""}`} x={n.w / 2} y={n.h / 2} textAnchor="middle" dominantBaseline="central">{n.label}</text>
      ) : (
        <>
          <text className={`node-title ${n.mono ? "mono" : ""}`} transform={`translate(14 22) scale(${shrink(n.title, n.mono ? TW.titleMono : TW.title, n.w - 28 - (n.sub ? 14 + n.sub.length * TW.sub : 0))})`}>{n.title}</text>
          {n.sub && <text className="node-sub" x={n.w - 14} y="22" textAnchor="end">{n.sub}</text>}
          {n.note && <text className="node-note" transform={`translate(14 42) scale(${shrink(n.note, TW.note, n.w - 28)})`}>{n.note}</text>}
        </>
      )}
      {n.kind === "array" && (
        <>
          {Array.from({ length: n.cap }, (_, i) => (
            <g key={i} transform={`translate(${12 + i * n.cw} 36)`} className={n.hot === i ? "slot-g hot" : "slot-g"}>
              <rect className="slot" width={n.cw - 6} height="42" rx="7" />
              <text className="slot-idx" x={(n.cw - 6) / 2} y="60" textAnchor="middle">{i}</text>
            </g>
          ))}
          {n.size != null && (
            // the boundary between used and free slots; glides when size changes
            <g className="size-mark" style={{ transform: `translateX(${9 + n.size * n.cw}px)` }}>
              <line x1="0" x2="0" y1="30" y2="86" />
              <text x="0" y="112" textAnchor="middle">size {n.size}</text>
            </g>
          )}
        </>
      )}
      {n.rows?.map((r, i, rows) => {
        const y = (n.note ? HEAD + 22 : HEAD) + i * ROW;
        // long type names (ArithmeticException) push the name column right
        const nx = rowNx(rows);
        const vW = r.v != null && !r.ref ? 16 + String(r.v).length * TW.value : 0;
        // a row wider than its box is compressed as one unit (key, name and value keep their order) instead of spilling out
        const f = Math.max(0.7, Math.min(1, (n.w - 8) / (nx + String(r.n || "").length * TW.name + vW + 22)));
        const W = n.w / f;
        return (
          <g key={i} transform={`translate(0 ${y})`} className={`row${r.hot ? " hot" : ""}${r.dim ? " dim" : ""}`}>
            {r.hot && <rect className="row-hot" x="4" y="1" width={n.w - 8} height={ROW - 2} rx="6" />}
            <line className="row-rule" x1="10" x2={n.w - 10} y1="0" y2="0" />
            <g transform={f < 1 ? `translate(0 ${ROW / 2}) scale(${f}) translate(0 ${-ROW / 2})` : undefined}>
              <text className="row-type mono" x="14" y={ROW / 2} dominantBaseline="central">{r.k}</text>
              <text className="row-name mono" x={nx} y={ROW / 2} dominantBaseline="central">{r.n}</text>
              {!r.ref && r.v != null && <text className="row-value mono" x={W - 22} y={ROW / 2} textAnchor="end" dominantBaseline="central">{r.v}</text>}
            </g>
            {r.ref && <circle className="row-port" cx={(r.portLeft ?? n.portLeft) ? 0 : n.w} cy={ROW / 2} r="5" />}
          </g>
        );
      })}
    </g>
  );
}

export function Figure({ scene, label }) {
  const seen = useRef(null);
  const fresh = (id) => seen.current !== null && !seen.current.has(id);
  useEffect(() => {
    seen.current = new Set([...scene.regions.map((r) => r.id), ...scene.nodes.map((n) => n.id), ...scene.edges.map((e) => e.id)]);
  });
  return (
    <svg className="figure" viewBox={`0 0 ${scene.w} ${scene.h}`} role="img" aria-label={label}>
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="context-stroke" />
        </marker>
      </defs>
      {scene.regions.map((r) => (
        <g key={r.id} className={`region c-${r.color} ${r.state || ""} ${fresh(r.id) ? "fresh" : ""}`} style={{ transform: `translate(${r.x}px, ${r.y}px)` }}>
          <rect width={r.w} height={r.h} rx="14" style={{ height: r.h }} />
          <text className="region-label" x="14" y="24">{r.label}</text>
          {r.sub && <text className="region-sub" x={r.w - 14} y="24" textAnchor="end">{r.sub}</text>}
        </g>
      ))}
      {scene.nodes.map((n) => <Node key={n.id} n={n} fresh={fresh(n.id)} />)}
      {scene.edges.map((e) => {
        const isNew = fresh(e.id);
        return (
          <g key={e.id} className={`edge c-${e.color} ${e.dim ? "dim" : ""} ${isNew ? "fresh" : ""} ${e.alt ? "alt" : ""}`}>
            <path d={e.d} style={{ d: `path("${e.d}")` }} markerEnd="url(#arrow)" />
            {(e.flow ?? isNew) && !e.dim && <circle className="flow-dot" r="4" style={{ offsetPath: `path("${e.d}")` }} />}
            {e.label && (
              <g className="edge-label" style={{ transform: `translate(${e.mid[0]}px, ${e.mid[1]}px)` }}>
                <rect x={-(e.label.length * 3.6 + 9)} y="-10" width={e.label.length * 7.2 + 18} height="20" rx="10" />
                <text textAnchor="middle" dominantBaseline="central">{e.label}</text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
