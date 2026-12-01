"use client";
import { useEffect, useRef, useState } from "react";
import { course, lessons } from "./lessons";

// Rough card height: header + bar, then each module's title plus its chip rows (about two chips per row).
const weight = (t) => 90 + t.modules.reduce((h, m) => h + 44 + 40 * Math.ceil(m.lessons.length / 2), 0);

// Masonry by hand: each track goes to the currently shortest column, so columns end at nearly the same height.
function useColumns(ref) {
  const [n, setN] = useState(3);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setN(Math.max(1, Math.min(3, Math.floor((e.contentRect.width + 16) / 336)))));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [ref]);
  const cols = Array.from({ length: n }, () => ({ h: 0, items: [] }));
  course.forEach((t) => { const c = cols.reduce((a, b) => (b.h < a.h ? b : a)); c.items.push(t); c.h += weight(t); });
  return cols.map((c) => c.items);
}

const Check = () => (
  <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2.5 6.2l2.3 2.3 4.7-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

function Bar({ value, total, label }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div className="bar" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={value}>
      <span style={{ width: `${pct}%` }} />
    </div>
  );
}

// Landing page: overall progress, a resume button and every track with its lessons. Progress is read from this browser only.
export default function Home({ done, resume, onOpen }) {
  const total = lessons.length;
  const resumeLesson = resume && lessons[resume[0]];
  const pct = Math.round((done.size / total) * 100);
  const steps = lessons.reduce((n, l) => n + l.steps.length, 0);
  const gridRef = useRef(null);
  const columns = useColumns(gridRef);

  return (
    <main className="home">
      <section className="hero">
        <div className="hero-copy">
        <p className="byline">
          <span className="avatar" aria-hidden="true">SKS</span>
          <span>Designed &amp; built by <strong>Shasank Kumar Sharma</strong></span>
        </p>
        <p className="eyebrow">A visual course · {total} lessons · {steps} steps</p>
        <h1>Watch your code run.</h1>
        <p className="lede">From the JVM to React: every lesson steps through real code and shows where each variable, object and string lives as it runs.</p>
        <div className="hero-actions">
          {resumeLesson ? (
            <button className="btn primary" onClick={() => onOpen(resume[0], resume[1])}>
              Continue: {resumeLesson.tab}<span className="hero-step"> · step {resume[1] + 1} of {resumeLesson.steps.length}</span>
            </button>
          ) : (
            <button className="btn primary" onClick={() => onOpen(0, 0)}>Start with: {lessons[0].tab}</button>
          )}
        </div>
        </div>
        <div className="overall">
          <div className="overall-head">
            <span>Your progress</span>
            <span className="overall-num">{done.size} of {total} lessons · {pct}%</span>
          </div>
          <Bar value={done.size} total={total} label="Lessons completed" />
          <p className="overall-note">Saved in this browser only.</p>
        </div>
      </section>

      <section className="tracks-grid" aria-label="Tracks" ref={gridRef} style={{ "--cols": columns.length }}>
        {columns.map((col, ci) => <div key={ci} className="track-col">{col.map((t) => {
          const built = t.modules.flatMap((m) => m.lessons).filter((l) => typeof l !== "string");
          const finished = built.filter((l) => done.has(l.id)).length;
          return (
            <article key={t.title} className="track-card">
              <header className="track-card-head">
                <h2>{t.title}</h2>
                <span className="track-card-count">{built.length ? `${finished}/${built.length}` : "Soon"}</span>
              </header>
              {built.length > 0 && <Bar value={finished} total={built.length} label={`${t.title} progress`} />}
              {t.modules.map((m) => (
                <div key={m.title} className="card-module">
                  <h3>{m.title}</h3>
                  <ul>
                    {m.lessons.map((l) => {
                      if (typeof l === "string") return <li key={l}><span className="chip planned">{l}<span className="sr-only">, coming soon</span></span></li>;
                      const isDone = done.has(l.id);
                      return (
                        <li key={l.id}>
                          <button className={isDone ? "chip done" : "chip"} onClick={() => onOpen(lessons.indexOf(l), 0)}>
                            {isDone && <Check />}{l.tab}<span className="sr-only">{isDone ? ", completed" : ""}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </article>
          );
        })}</div>)}
      </section>

      <footer className="home-foot">
        <span>Java Code Flow</span>
        <span aria-hidden="true">·</span>
        <span>Created by <strong>Shasank Kumar Sharma</strong></span>
      </footer>
    </main>
  );
}
