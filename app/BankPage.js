"use client";
import { useState } from "react";
import Player, { Rich } from "./Player";
import Home from "./Home";
import SearchBox from "./Search";
import { QUESTIONS, matches } from "./bank";
import "./bank.css";

// A section page: lesson cards, then the searchable interview questions.
export default function BankPage({ course, lessons, section, prefix, title, lede }) {
  const [q, setQ] = useState("");
  const searching = !!q.trim();
  const results = searching ? lessons.filter((l) => matches(l, q)) : null;
  const topics = course.filter((t) => t.group === QUESTIONS);
  return (
    <Player
      course={course} lessons={lessons} section={section} prefix={prefix} figureLabel="Diagram"
      filter={searching ? (l) => matches(l, q) : undefined} forceOpen={searching}
      slots={{ sidebarTop: <div className="qfilter"><SearchBox value={q} onChange={setQ} /></div> }}
      renderHome={({ resume, onOpen }) => (
        <Home course={course.filter((t) => t.group !== QUESTIONS)} lessons={lessons} resume={resume} onOpen={onOpen} title={title} lede={lede}>
          <section className="bank" aria-labelledby="bank-h">
            <h2 id="bank-h">Interview questions</h2>
            <SearchBox value={q} onChange={setQ} big />
            {results && <p className="fcount">{results.length ? `${results.length} match${results.length === 1 ? "" : "es"}${results.length > 40 ? ", showing the first 40" : ""}` : "Nothing matches. Try fewer or different words."}</p>}
            <ul className={results ? "qlist" : "qlist topics"}>
              {results
                ? results.slice(0, 40).map((l) => <li key={l.id}><button className="qrow" onClick={() => onOpen(lessons.indexOf(l), 0)}><Rich text={l.tab} /></button></li>)
                : topics.map((t) => <li key={t.title}><button className="qrow topic" onClick={() => onOpen(lessons.indexOf(t.modules[0].lessons[0]), 0)}>{t.title}<span>{t.modules[0].lessons.length}</span></button></li>)}
            </ul>
          </section>
        </Home>
      )}
    />
  );
}
