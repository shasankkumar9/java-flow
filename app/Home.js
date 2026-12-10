"use client";
import { useEffect, useRef, useState } from "react";

// Rough card height: header, then a title per module and a row per lesson.
const weight = (t) => 70 + t.modules.reduce((h, m) => h + 44 + 34 * m.lessons.length, 0);

// Masonry by hand: each track goes to the currently shortest column, so columns end at nearly the same height.
function useColumns(ref, tracks) {
  const [n, setN] = useState(3);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setN(Math.max(1, Math.min(3, Math.floor((e.contentRect.width + 16) / 316)))));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [ref]);
  const cols = Array.from({ length: Math.min(n, tracks.length) }, () => ({ h: 0, items: [] }));
  tracks.forEach((t) => { const c = cols.reduce((a, b) => (b.h < a.h ? b : a)); c.items.push(t); c.h += weight(t); });
  return cols.map((c) => c.items);
}

// Landing page: a start / continue button and every track with its lessons. `lessons` is the Player's flat list.
export default function Home({ course, lessons, title, lede, resume, onOpen, children }) {
  const resumeLesson = resume && lessons[resume[0]];
  const gridRef = useRef(null);
  const columns = useColumns(gridRef, course);

  return (
    <main className="home">
      <section className="hero">
        <h1>{title}</h1>
        <p className="lede">{lede}</p>
        <div className="hero-actions">
          {resumeLesson
            ? <button className="btn primary" onClick={() => onOpen(resume[0], resume[1])}>Continue: {resumeLesson.tab}</button>
            : <button className="btn primary" onClick={() => onOpen(0, 0)}>Start with: {lessons[0].tab}</button>}
          {/* the questions sit below the lesson cards, so offer a way straight there */}
          {children && <button className="btn" onClick={() => document.getElementById("bank-h")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}>Interview questions</button>}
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
                  {m.lessons.map((l) => <li key={l.id}><button className="card-link" onClick={() => onOpen(lessons.indexOf(l), 0)}>{l.tab}</button></li>)}
                </ul>
              </div>
            ))}
          </article>
        ))}</div>)}
      </section>

      {children}

      <footer className="home-foot"><span>Created by <strong>Shasank Kumar Sharma</strong></span></footer>
    </main>
  );
}
