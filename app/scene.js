// Pure layout: (step state, portrait) -> { w, h, regions, nodes, edges }. figures.js draws it; scripts/verify-figures.mjs checks it.

export const HEAD = 34, ROW = 28;

const NORMAL = { left: [-1, 0], right: [1, 0], top: [0, -1], bottom: [0, 1], up: [0, -1], down: [0, 1] };
const SIDES = ["left", "right", "top", "bottom"];

// places an arrow may touch a box: the middle of each allowed side, plus two off-centre spots
function anchors(r, sides = SIDES) {
  return sides.flatMap((side) => (r.h < 34 && (side === "left" || side === "right") ? [0.5] : [0.5, 0.28, 0.72]).map((t) => ({
    p: side === "left" ? [r.x, r.y + r.h * t] : side === "right" ? [r.x + r.w, r.y + r.h * t] : side === "top" ? [r.x + r.w * t, r.y] : [r.x + r.w * t, r.y + r.h],
    n: NORMAL[side], off: t === 0.5 ? 0 : 1,
  })));
}

const bez = (a, b, c, d, t) => [0, 1].map((i) => (1 - t) ** 3 * a[i] + 3 * (1 - t) ** 2 * t * b[i] + 3 * (1 - t) * t * t * c[i] + t ** 3 * d[i]);
const inside = (p, r, pad) => p[0] > r.x - pad && p[0] < r.x + r.w + pad && p[1] > r.y - pad && p[1] < r.y + r.h + pad;
const STEPS = 28;

// Arrow router. Tries many gentle curves between two boxes and keeps the one that stays off every box (and so off
// all text), preferring short and nearly straight. ctx remembers used anchors and labels so arrows spread out.
function router(W, H, boxes, regions = []) {
  const titles = regions.map((g) => ({ x: g.x + 8, y: g.y + 8, w: 18 + String(g.label || "").length * 9, h: 22 }));
  const used = [], labels = [];
  return function wire(id, from, to, { color = "ref", dim, flow, label, alt } = {}) {
    const ends = [from.box, to.box].filter(Boolean);
    const others = boxes.filter((b) => !ends.some((e) => e.x < b.x + b.w && e.x + e.w > b.x && e.y < b.y + b.h && e.y + e.h > b.y));
    let best;
    for (const s of from.at) for (const t of to.at) {
      const dx = t.p[0] - s.p[0], dy = t.p[1] - s.p[1], len = Math.hypot(dx, dy);
      if (len < 6) continue;
      const along = [dx / len, dy / len], perp = [-along[1], along[0]];
      const k = Math.min(130, Math.max(14, len * 0.38));
      // arrows always leave and arrive travelling outwards from / into the side they touch
      if (s.n[0] * along[0] + s.n[1] * along[1] < -0.5 && t.n[0] * along[0] + t.n[1] * along[1] > 0.5) continue;
      for (const lean of [0.35, 0.8, 1]) for (const bow of [0, 36, -36, 80, -80, 140, -140, 220, -220]) {
        // lean blends "straight at the target" with "square to the side", which is what keeps the curves soft
        const ctrl = (a, sign) => {
          const v = [a.n[0] * lean + sign * along[0] * (1 - lean), a.n[1] * lean + sign * along[1] * (1 - lean)];
          const m = Math.hypot(...v) || 1;
          return [a.p[0] + (v[0] / m) * k + perp[0] * bow, a.p[1] + (v[1] / m) * k + perp[1] * bow];
        };
        const c1 = ctrl(s, 1), c2 = ctrl(t, -1);
        let cost = Math.abs(bow) * 0.9 + (s.off + t.off) * 14 + lean * 8, prev = s.p;
        for (const u of used) for (const a of [s, t]) if (Math.hypot(u[0] - a.p[0], u[1] - a.p[1]) < 10) cost += 90;
        for (let i = 1; i <= STEPS; i++) {
          const p = bez(s.p, c1, c2, t.p, i / STEPS);
          cost += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
          prev = p;
          if (p[0] < 3 || p[0] > W - 3 || p[1] < 3 || p[1] > H - 3) cost += 4000;
          if (i < STEPS) {
            if (others.some((b) => inside(p, b, 5))) cost += 2000;
            if (i > 1 && i < STEPS - 1 && ends.some((b) => inside(p, b, -0.5))) cost += 2000;
            if (titles.some((b) => inside(p, b, 0))) cost += 150;
          }
          if (best && cost >= best.cost) break;
        }
        if (!best || cost < best.cost) best = { cost, s: s.p, c1, c2, t: [t.p[0] + t.n[0] * 2.5, t.p[1] + t.n[1] * 2.5] };
      }
    }
    if (!best) return null;
    const { s, c1, c2, t } = best;
    used.push(s, t);
    let mid = bez(s, c1, c2, t, 0.5);
    if (label) {
      const w = label.length * 7.2 + 18;
      const free = (p) => { const r = { x: p[0] - w / 2, y: p[1] - 10, w, h: 20 }; return ![...boxes, ...labels].some((b) => r.x < b.x + b.w && r.x + r.w > b.x && r.y < b.y + b.h && r.y + r.h > b.y); };
      const spot = [0.5, 0.4, 0.6, 0.3, 0.7, 0.22, 0.78].map((u) => bez(s, c1, c2, t, u)).map((p) => [Math.min(Math.max(p[0], w / 2 + 2), W - w / 2 - 2), p[1]]).find(free);
      if (spot) mid = spot; else label = undefined; // no clear spot: drop the label rather than cover text
      if (label) labels.push({ x: mid[0] - w / 2, y: mid[1] - 10, w, h: 20 });
    }
    const f = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
    return { id, d: `M ${f(s)} C ${f(c1)}, ${f(c2)}, ${f(t)}`, color, dim, flow, label, alt, mid };
  };
}

const box = (r, sides) => ({ box: r, at: anchors(r, sides) });
const port = (p, dir, owner) => ({ box: owner, at: [{ p, n: NORMAL[dir], off: 0 }] });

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
    const fx = stack.x + 14, fw = stack.w - 28 - (portrait ? 40 : 0);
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
      f.vars.forEach((v, r) => v.ref && ports.push({ id: `${f.id}.${v.n}`, s: [fx + fw, y + HEAD + r * ROW + ROW / 2], to: v.ref, dim: !top, dir: "right", owner: f.id }));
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
    o.fields.forEach((f, r) => f.ref && ports.push({ id: `${o.id}.${f.n}`, y: y + HEAD + r * ROW + ROW / 2, to: f.ref, dim: o.garbage, node: n, row: n.rows[r] }));
  });

  const wire = router(W, H, nodes, regions);
  ports.forEach((p) => {
    const t = byId[p.to];
    if (!t) return;
    const from = p.node
      ? { box: p.node, at: [{ p: [p.node.x, p.y], n: NORMAL.left, off: p.row.portLeft ? 0 : 1 }, { p: [p.node.x + p.node.w, p.y], n: NORMAL.right, off: p.row.portLeft ? 1 : 0 }] }
      : port(p.s, p.dir, nodes.find((n) => n.id === p.owner));
    const e = wire(`${p.id}->${p.to}`, from, box(t), { dim: p.dim });
    if (!e) return;
    if (p.node) p.row.portLeft = Math.abs(+e.d.split(" ")[1] - p.node.x) < 1;
    edges.push(e);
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
  const wire = router(L.w, L.h, nodes, regions);
  const E = [["e-java", "java", "javac"], ["e-javac", "javac", "class"], ["e-class", "class", "loader"], ["e-loader", "loader", "method"], ["e-method", "method", "engine"], ["e-stack", "stack", "engine"], ["e-cpu", "engine", "cpu"]];
  const edges = E.map(([id, a, b]) => wire(id, box(L[a]), box(L[b]), { color: "neutral", flow: st.flow.includes(id), dim: !seen.has(b) })).filter(Boolean);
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
  const fx = stack.x + (portrait ? 34 : 12), fw = stack.w - (portrait ? 46 : 24);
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
  const wire = router(W, H, nodes, regions);
  const edges = st.roots.map((r, i) => {
    if (!r.ref || !byId[r.ref]) return null;
    const s = [portrait ? fx : fx + fw, fy + HEAD + i * ROW + ROW / 2];
    return wire(`root.${r.n}->${r.ref}`, port(s, portrait ? "left" : "right", nodes[0]), box(byId[r.ref]));
  }).filter(Boolean);
  return { w: W, h: H, regions, nodes, edges };
}

/* ---------- General diagram: boxes on a grid ----------
   state: { grid: [cols, rows], nodes: [{ id, at: [col, row], w, title | label, sub, note, rows, color, state }],
            edges: [{ from, to, label, flow, dim, color }], regions: [{ id, from: [c, r], to: [c, r], label, sub, color }] }
   Columns and rows may be fractional. On phones the grid is transposed (columns become rows) unless `fixed` is set,
   in which case it is squeezed horizontally instead (used where left/right matters, like flexbox). */

const ARRAY_H = 122; // title row + slot row + index row + size label
// rough text widths (px per character) so boxes can grow to fit, or squeeze text when they can't
export const TW = { title: 7.8, titleMono: 8.2, sub: 6.4, note: 6.3, name: 8.1, value: 8.5 };
export const rowNx = (rows) => { const k = Math.max(...rows.map((x) => (x.k || "").length)); return k ? Math.max(82, 26 + k * 7.3) : 14; };
const needW = (n) => {
  if (n.kind === "array" || n.in || n.under) return 0;
  if (n.label) return Math.ceil(18 + String(n.label).length * (n.mono ? 8.4 : 7.6));
  const head = 28 + (n.title || "").length * (n.mono ? TW.titleMono : TW.title) + (n.sub ? 14 + n.sub.length * TW.sub : 0);
  const note = n.note ? 28 + n.note.length * TW.note : 0;
  const rows = (n.rows || []).reduce((m, r) => Math.max(m, rowNx(n.rows) + (r.n || "").length * TW.name + (r.v != null && !r.ref ? 16 + String(r.v).length * TW.value : 0) + 24), 0);
  return Math.ceil(Math.max(head, note, rows));
};
// text too wide for its box shrinks uniformly (never below 70%), so letters keep their proportions
export const shrink = (text, per, max) => (text == null ? 1 : Math.max(0.7, Math.min(1, max / Math.max(1, String(text).length * per))));
const nodeH = (n) => (n.kind === "array" ? ARRAY_H : n.label ? n.h || 44 : HEAD + (n.note ? 22 : 0) + (n.rows?.length || 0) * ROW + (n.rows?.length ? 6 : n.note ? 8 : 2));

// How much wider / taller the grid must be so no two boxes touch and labelled arrows have room.
function spread(states, portrait) {
  let sx = 1, sy = 1;
  for (const st of states) {
    const boxes = diagramScene(st, portrait, [1, 1]).nodes.filter((n) => !n.in && !n.under);
    const centre = (n) => [n.x + n.w / 2, n.y + n.h / 2];
    // squeezed boxes (phones) widen the grid until their text stays readable
    for (const n of boxes) { const need = needW(n) * 0.74; if (n.w < need) sx = Math.max(sx, need / n.w); }
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j], [ax, ay] = centre(a), [bx, by] = centre(b);
      const dx = Math.abs(ax - bx), dy = Math.abs(ay - by);
      const label = (st.edges || []).find((e) => e.label && [e.from, e.to].map((r) => r.split(/[#@]/)[0]).sort().join() === [a.id, b.id].sort().join())?.label;
      const sideways = dx > dy; // the axis the two are mainly apart on
      const needX = (a.w + b.w) / 2 + (label && sideways ? label.length * 7.2 + 40 : 26);
      const needY = (a.h + b.h) / 2 + (label && !sideways ? 44 : 24);
      if (dx >= needX || dy >= needY) continue;
      const fx = dx > 4 ? needX / dx : Infinity, fy = dy > 4 ? needY / dy : Infinity;
      if (fx <= fy) sx = Math.max(sx, fx); else if (fy < Infinity) sy = Math.max(sy, fy);
    }
  }
  return [Math.min(sx, portrait ? 1.45 : 1.5), Math.min(sy, 1.7)];
}

function diagramScene(st, portrait, [sx, sy] = [1, 1]) {
  const [cols, rows] = st.grid || [4, 3];
  const fixed = st.fixed;
  let W, H, cell, place;
  if (!portrait) {
    const base = st.height || Math.max(300, Math.min(520, 40 + rows * 175)); // shorter grids render larger
    const cw = (720 / cols) * sx, ch = ((base - 40) / rows) * sy;
    W = 40 + cw * cols; H = 40 + ch * rows;
    cell = (c, r) => [20 + c * cw, 20 + r * ch];
    place = (n, c, r, h) => ({ x: 20 + (c + 0.5) * cw - n.w / 2, y: 20 + (r + 0.5) * ch - h / 2, w: n.w });
  } else if (fixed) {
    const cw = (356 / cols) * sx, ch = Math.max(90, ((st.height || 460) - 40) / rows * 0.8) * sy;
    W = 24 + cols * cw; H = 24 + rows * ch;
    cell = (c, r) => [12 + c * cw, 12 + r * ch];
    place = (n, c, r, h) => { const w = (n.w * 356 / 720) * sx; // fixed layouts scale widths, so spans keep their proportions
      return { x: 12 + (c + 0.5) * cw - w / 2, y: 12 + (r + 0.5) * ch - h / 2, w }; };
  } else if (st.pgrid) {
    // a lesson-specific phone grid (trees and cycles that don't survive being rotated); nodes use `pat` if given
    const [pc, pr] = st.pgrid, cw = (356 / pc) * sx, ch = (st.pch || 130) * sy;
    W = 24 + pc * cw; H = 24 + pr * ch;
    cell = (c, r) => [12 + c * cw, 12 + r * ch];
    place = (n, c, r, h) => { const [x, y] = n.pat || [c, r]; const w = n.kind === "array" ? n.w : Math.min(n.w, cw - 10); return { x: 12 + (x + 0.5) * cw - w / 2, y: 12 + (y + 0.5) * ch - h / 2, w }; };
  } else {
    // rotated: grid columns become bands down the page, each as tall as its tallest box
    const cw = (356 / rows) * sx, gap = (st.edges || []).some((e) => e.label) ? 56 : 32; // labelled arrows need room to show past their label
    const bands = Array.from({ length: Math.ceil(cols) }, (_, i) => Math.max(96, ...st.nodes.filter((n) => Math.min(Math.ceil(cols) - 1, Math.max(0, Math.round(n.at[0]))) === i).map((n) => nodeH({ w: 160, ...n }) + gap)));
    const edgesY = bands.reduce((acc, b) => [...acc, acc[acc.length - 1] + b], [12]);
    const yAt = (c) => { const i = Math.min(Math.max(Math.floor(c), 0), bands.length - 1); return edgesY[i] + (c - i) * bands[i]; };
    W = 24 + rows * cw; H = 12 + (edgesY[edgesY.length - 1] - 12) * sy + 12;
    cell = (c, r) => [12 + r * cw, 12 + (yAt(c) - 12) * sy];
    place = (n, c, r, h) => { const w = Math.min(n.w, cw - 10); return { x: 12 + (r + 0.5) * cw - w / 2, y: 12 + (yAt(c + 0.5) - 12) * sy - h / 2, w }; };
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
    const [c, r] = n.at || [0, 0];
    const pos = place(base, c, rows <= 1 ? 0 : r, h); // a one-row grid has nothing to offset from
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
  const wire = router(W, H, nodes.filter((n) => !n.in), regions);
  const endOf = (ref) => {
    const [id, i] = ref.split(/[#@]/), node = byId[id];
    if (ref.includes("@")) return { box: node, at: anchors(rowRect(node, +i), ["left", "right"]).filter((a) => !a.off) };
    const slot = ref.includes("#") ? ref : node.in;
    if (!slot) return box(node);
    const [aid, k] = slot.split("#"), a = byId[aid], s = slotRect(a, +k);
    return { box: a, at: anchors({ x: s.x, y: a.y, w: s.w, h: a.h }, ["top", "bottom"]).filter((p) => !p.off) };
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
    if (e.arc || (e.from.includes("#") && e.from.split("#")[0] === e.to.split("#")[0])) {
      // a hop over the top of a strip: element moving from one slot to another
      const s = [a.x + a.w / 2, a.y - 1], t = [b.x + b.w / 2, b.y - 1], k = 9; // shallow: the array title sits just above
      const f = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
      return { id, d: `M ${f(s)} C ${f([s[0], s[1] - k])}, ${f([t[0], t[1] - k])}, ${f(t)}`, color: e.color || "hot", dim: e.dim, mid: [(s[0] + t[0]) / 2, s[1] - k * 0.75], flow: e.flow, label: e.label, over: true };
    }
    return wire(id, endOf(e.from), endOf(e.to), { color: e.color || "ref", dim: e.dim, flow: e.flow, label: e.label, alt: e.alt });
  }).filter(Boolean);
  return { w: W, h: H, regions, nodes, edges };
}

const LAYOUTS = { memory: memoryScene, pipeline: pipelineScene, generations: generationsScene, diagram: diagramScene };

// Builds every step of a lesson together, plus the frame that holds the largest of them.
export function buildLesson(kind, states, portrait) {
  const scale = kind === "diagram" ? spread(states, portrait) : undefined;
  const scenes = states.map((st) => LAYOUTS[kind](st, portrait, scale));
  return { scenes, frame: { w: Math.max(...scenes.map((s) => s.w)), h: Math.max(...scenes.map((s) => s.h)) } };
}

