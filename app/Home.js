"use client";
import { useEffect, useRef, useState } from "react";
import { course, lessons } from "./lessons";

// Rough card height: header, then each module's title plus its chip rows (about two chips per row).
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

// Landing page: a start / continue button and every track with its lessons.
export default function Home({ resume, onOpen }) {
  const resumeLesson = resume && lessons[resume[0]];
  const gridRef = useRef(null);
  const columns = useColumns(gridRef);

  return (
    <main className="home">
      <section className="hero">
        <h1>Watch your code run.</h1>
        <p className="lede">From the JVM to React: every lesson steps through real code and shows where each variable, object and string lives as it runs.</p>
        <div className="hero-actions">
          {resumeLesson
            ? <button className="btn primary" onClick={() => onOpen(resume[0], resume[1])}>Continue: {resumeLesson.tab}</button>
            : <button className="btn primary" onClick={() => onOpen(0, 0)}>Start with: {lessons[0].tab}</button>}
        </div>
      </section>

      <section className="tracks-grid" aria-label="Tracks" ref={gridRef} style={{ "--cols": columns.length }}>
        {columns.map((col, ci) => <div key={ci} className="track-col">{col.map((t) => (
          <article key={t.title} className="track-card">
            <h2>{t.title}</h2>
            {t.modules.map((m) => (
              <div key={m.title} className="card-module">
                <h3>{m.title}</h3>
                <ul>
                  {m.lessons.map((l) => <li key={l.id}><button className="chip" onClick={() => onOpen(lessons.indexOf(l), 0)}>{l.tab}</button></li>)}
                </ul>
              </div>
            ))}
          </article>
        ))}</div>)}
      </section>

      <footer className="home-foot">
        <span>Created by <strong>Shasank Kumar Sharma</strong></span>
      </footer>
    </main>
  );
}
