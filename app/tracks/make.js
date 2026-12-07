// Shorthand for diagram lessons: a box, a row inside it, a still or flowing arrow, a scene and a step.
export const B = (id, at, title, note, color = "neutral", x = {}) => ({ id, at, w: x.w || 150, title, note, color, state: x.lit ? "active" : x.ghost ? "ghost" : x.dim ? "dim" : "", rows: x.rows });
export const R = (k, n, v, f = {}) => ({ k, n, v, ...f });
export const e = (from, to, label, x = {}) => ({ from, to, label, ...x });
export const f = (from, to, label, x = {}) => ({ from, to, label, flow: true, ...x });
export const D = (grid, nodes, edges = []) => ({ grid, nodes, edges });
export const S = (short, lines, title, body, key, state, output) => ({ short, lines, title, body, key, state, output });
export const L = (id, tab, title, legend, name, lang, code, steps) => ({ id, tab, title, figure: "diagram", legend, files: { source: { name, lang, code } }, steps });
