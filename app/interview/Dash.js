"use client";
import { course, lessons } from "./build";
import { SearchBox, matchText } from "./Search";
import { Rich } from "../Player";

const open = (onOpen, l) => onOpen(lessons.indexOf(l), 0);

export default function Dash({ onOpen, q, setQ }) {
  const results = q.trim() ? lessons.filter((l) => matchText(l.item, q)) : null;
  return (
    <main className="home dash">
      <h1>Frontend interview questions</h1>
      <p className="lede">{lessons.length} answers with code and likely follow-ups.</p>
      <SearchBox value={q} onChange={setQ} big />
      {results && <p className="fcount">{results.length ? `${results.length} match${results.length === 1 ? "" : "es"}${results.length > 40 ? ", showing the first 40" : ""}` : "No questions match. Try fewer or different words."}</p>}
      <ul className="qlist">
        {results
          ? results.slice(0, 40).map((l) => <li key={l.id}><button className="qrow" onClick={() => open(onOpen, l)}><Rich text={l.title} /></button></li>)
          : course.map((t) => <li key={t.id}><button className="qrow topic" onClick={() => open(onOpen, t.modules[0].lessons[0])}>{t.title}<span>{t.modules[0].lessons.length}</span></button></li>)}
      </ul>
      <footer className="home-foot"><span>Part of Java Code Flow by <strong>Shasank Kumar Sharma</strong></span></footer>
    </main>
  );
}
