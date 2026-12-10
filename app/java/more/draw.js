// Diagram helpers for question walkthroughs. Same scene schema as the frontend ones (app/frontend/figs.js).
// B: a box at grid position [col, row]. R: a row inside a box. S: one step.
export const B = (id, at, title, note, color = "neutral", x = {}) => ({ id, at, w: x.w || 150, title, note, color, state: x.lit ? "active" : x.ghost ? "ghost" : x.dim ? "dim" : "", rows: x.rows });
export const R = (k, n, v, f = {}) => ({ k, n, v, ...f });
export const S = (short, title, body, state, extra = {}) => ({ short, title, body, state, ...extra });
