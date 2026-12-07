"use client";
import { haystack } from "./build";
import { LEVELS, TYPES } from "./schema";

const cache = new WeakMap();
const hay = (it) => cache.get(it) ?? (cache.set(it, haystack(it)), cache.get(it));
// every word must appear somewhere in the question, answer, code, tags or notes
export const matchText = (it, q) => q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => hay(it).includes(w));

export const emptyFilter = () => ({ q: "", lvl: new Set(), type: new Set(), only: null });
export const isActive = (f) => !!(f.q.trim() || f.lvl.size || f.type.size || f.only);
export const matchFilter = (it, f, store) =>
  (!f.q.trim() || matchText(it, f.q)) && (!f.lvl.size || f.lvl.has(it.lvl)) && (!f.type.size || f.type.has(it.type)) &&
  (f.only === null || (f.only === "bm" ? store.bm.has(it.id) : f.only === "r" ? store.st[it.id] === "r" : store.st[it.id] !== "m"));

export function SearchBox({ value, onChange, big }) {
  return (
    <label className={big ? "search big" : "search"}>
      <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.7" /><path d="M13 13l4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
      <span className="sr-only">Search questions</span>
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} name="q" autoComplete="off" placeholder={big ? "Search questions, answers, code…" : "Search…"} spellCheck={false} />
    </label>
  );
}

const toggle = (set, v) => { const n = new Set(set); n.has(v) ? n.delete(v) : n.add(v); return n; };

const Chip = ({ on, onClick, children }) => <button className="chip sm" aria-pressed={on} onClick={onClick}>{children}</button>;

// the filter panel at the top of the outline
export function FilterPanel({ f, setF, shown, total }) {
  return (
    <div className="qfilter">
      <SearchBox value={f.q} onChange={(q) => setF({ ...f, q })} />
      <details className="fmore">
        <summary>Filters{f.lvl.size + f.type.size + (f.only ? 1 : 0) > 0 && ` (${f.lvl.size + f.type.size + (f.only ? 1 : 0)} on)`}</summary>
      <div className="fchips" role="group" aria-label="Level">{LEVELS.map((l) => <Chip key={l.id} on={f.lvl.has(l.id)} onClick={() => setF({ ...f, lvl: toggle(f.lvl, l.id) })}>{l.short}</Chip>)}</div>
      <div className="fchips" role="group" aria-label="Question type">{Object.entries(TYPES).map(([k, t]) => <Chip key={k} on={f.type.has(k)} onClick={() => setF({ ...f, type: toggle(f.type, k) })}>{t.name}</Chip>)}</div>
      <div className="fchips" role="group" aria-label="Your list">
        <Chip on={f.only === "bm"} onClick={() => setF({ ...f, only: f.only === "bm" ? null : "bm" })}>Bookmarked</Chip>
        <Chip on={f.only === "r"} onClick={() => setF({ ...f, only: f.only === "r" ? null : "r" })}>Needs revision</Chip>
        <Chip on={f.only === "open"} onClick={() => setF({ ...f, only: f.only === "open" ? null : "open" })}>Not mastered</Chip>
      </div>
      </details>
      <p className="fcount">{isActive(f) ? <>{shown} of {total} questions · <button className="linkish" onClick={() => setF(emptyFilter())}>Clear</button></> : `${total} questions`}</p>
    </div>
  );
}
