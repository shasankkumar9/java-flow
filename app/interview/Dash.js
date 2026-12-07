"use client";
import { ITEMS } from "./data";
import { course, lessons } from "./build";
import { LEVELS, TRACKS, TYPES } from "./schema";
import { PRESETS } from "./Revise";
import { SearchBox, matchText } from "./Filters";
import { Rich } from "../Player";

const idx = Object.fromEntries(lessons.map((l, i) => [l.id, i]));
const byId = Object.fromEntries(ITEMS.map((it) => [it.id, it]));
const meta = (it) => `${TRACKS.find((t) => t.id === it.track).title} · ${LEVELS.find((l) => l.id === it.lvl).short} · ${TYPES[it.type].name}`;

function Bar({ value, total, label }) {
  return <div className="bar" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={value}><span style={{ width: `${total ? (value / total) * 100 : 0}%` }} /></div>;
}

function Row({ it, onOpen, store }) {
  const s = store.st[it.id];
  return (
    <li>
      <button className="qrow" onClick={() => onOpen(idx[it.id], 0)}>
        <span className={`mark ${s === "m" ? "done" : s === "r" ? "r" : ""}`} aria-hidden="true">{TYPES[it.type].mark}</span>
        <span className="qrow-main"><span className="qrow-q"><Rich text={it.question} /></span><span className="qrow-meta">{meta(it)}</span></span>
        {store.bm.has(it.id) && <span className="sr-only">, bookmarked</span>}
      </button>
    </li>
  );
}

export default function Dash({ done, resume, onOpen, onRevise, store, q, setQ }) {
  const total = ITEMS.length;
  const mastered = ITEMS.filter((it) => store.st[it.id] === "m").length;
  const weak = ITEMS.filter((it) => store.st[it.id] === "r").length;
  const results = q.trim() ? ITEMS.filter((it) => matchText(it, q)) : null;
  const recent = store.recent.map((id) => byId[id]).filter(Boolean).slice(0, 6);
  const saved = [...store.bm].map((id) => byId[id]).filter(Boolean).slice(0, 6);
  const resumeLesson = resume && lessons[resume[0]];

  return (
    <main className="home dash">
      <section className="hero">
        <div className="hero-copy">
          <h1>Frontend interview quick reference.</h1>
          <p className="lede">{total} questions on JavaScript, React, Redux, APIs, TypeScript and Angular. Every one steps through the answer, why it works, the trap and the likely follow-up. The classic mechanisms also get animated diagrams.</p>
          <div className="hero-actions">
            <button className="btn primary" onClick={() => onRevise("last15")}>Last 15 minutes</button>
            <button className="btn" onClick={() => onRevise("output")}>Output practice</button>
            <button className="btn" onClick={() => onRevise("tricky")}>Tricky only</button>
            {resumeLesson && <button className="btn" onClick={() => onOpen(resume[0], resume[1])}>Continue: {resumeLesson.tab}</button>}
          </div>
        </div>
        <div className="overall">
          <div className="overall-head"><span>Your progress</span><span className="overall-num">{mastered} of {total} mastered</span></div>
          <Bar value={mastered} total={total} label="Questions mastered" />
          <p className="overall-note">{weak} flagged for revision · {store.bm.size} bookmarked · saved in this browser only.</p>
          <div className="overall-links">
            <button className="chip" onClick={() => onRevise("weak")}>Needs revision ({weak})</button>
            <button className="chip" onClick={() => onRevise("bookmarks")}>Bookmarks ({store.bm.size})</button>
            <button className="chip" onClick={() => onRevise("all")}>All in order</button>
          </div>
        </div>
      </section>

      <section className="dash-search" aria-label="Search">
        <SearchBox value={q} onChange={setQ} big />
        {results && (
          <>
            <p className="fcount">{results.length ? `${results.length} match${results.length === 1 ? "" : "es"}${results.length > 40 ? ", showing the first 40" : ""}` : "No questions match. Try fewer or different words."}</p>
            <ul className="qlist">{results.slice(0, 40).map((it) => <Row key={it.id} it={it} onOpen={onOpen} store={store} />)}</ul>
          </>
        )}
      </section>

      {!results && (recent.length > 0 || saved.length > 0) && (
        <section className="qcols">
          {recent.length > 0 && <div><h2>Recently viewed</h2><ul className="qlist">{recent.map((it) => <Row key={it.id} it={it} onOpen={onOpen} store={store} />)}</ul></div>}
          {saved.length > 0 && <div><h2>Bookmarked</h2><ul className="qlist">{saved.map((it) => <Row key={it.id} it={it} onOpen={onOpen} store={store} />)}</ul></div>}
        </section>
      )}

      {!results && (
        <section className="tracks-grid" aria-label="Topics">
          {course.map((t) => {
            const items = ITEMS.filter((it) => it.track === t.id);
            const m = items.filter((it) => store.st[it.id] === "m").length;
            return (
              <article key={t.id} className="track-card">
                <header className="track-card-head"><h2>{t.title}</h2><span className="track-card-count">{m}/{items.length}</span></header>
                <Bar value={m} total={items.length} label={`${t.title} mastered`} />
                <div className="card-module">
                  <ul>
                    {t.modules.map((mod) => {
                      const lv = LEVELS.find((l) => l.name === mod.title);
                      const first = mod.lessons.find((l) => store.st[l.id] !== "m") || mod.lessons[0];
                      const left = mod.lessons.filter((l) => store.st[l.id] !== "m").length;
                      return <li key={mod.title}><button className={left ? "chip" : "chip done"} onClick={() => onOpen(idx[first.id], 0)}>{lv.short}<span className="chip-n">{mod.lessons.length}</span></button></li>;
                    })}
                  </ul>
                </div>
              </article>
            );
          })}
        </section>
      )}

      <footer className="home-foot">
        <span>Frontend Interview Quick Reference</span><span aria-hidden="true">·</span>
        <span>Part of Java Code Flow by <strong>Shasank Kumar Sharma</strong></span>
      </footer>
    </main>
  );
}
