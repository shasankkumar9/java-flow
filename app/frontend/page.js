"use client";
import { useState } from "react";
import Player, { Rich } from "../Player";
import Home from "../Home";
import { course, lessons, topics, matches } from "./build";
import SearchBox from "./Search";
import "./frontend.css";

export default function FrontendPage() {
  const [q, setQ] = useState("");
  const searching = !!q.trim();
  return (
    <Player
      course={course} lessons={lessons} section="/frontend" prefix="jif" figureLabel="Diagram"
      filter={searching ? (l) => matches(l, q) : undefined} forceOpen={searching}
      renderHome={(p) => <FrontendHome {...p} q={q} setQ={setQ} />}
      slots={{ sidebarTop: <div className="qfilter"><SearchBox value={q} onChange={setQ} /></div> }}
    />
  );
}

function FrontendHome({ resume, onOpen, q, setQ }) {
  const results = q.trim() ? lessons.filter((l) => matches(l, q)) : null;
  const open = (l) => onOpen(lessons.indexOf(l), 0);
  return (
    <Home course={course.filter((t) => t.group === "Lessons")} lessons={lessons} resume={resume} onOpen={onOpen}
      title="Frontend, step by step." lede="HTML, CSS, JavaScript and React as animated lessons, then interview questions with answers and follow-ups.">
      <section className="bank" aria-labelledby="bank-h">
        <h2 id="bank-h">Interview questions</h2>
        <SearchBox value={q} onChange={setQ} big />
        {results && <p className="fcount">{results.length ? `${results.length} match${results.length === 1 ? "" : "es"}${results.length > 40 ? ", showing the first 40" : ""}` : "Nothing matches. Try fewer or different words."}</p>}
        <ul className={results ? "qlist" : "qlist topics"}>
          {results
            ? results.slice(0, 40).map((l) => <li key={l.id}><button className="qrow" onClick={() => open(l)}><Rich text={l.tab} /></button></li>)
            : topics.map((t) => <li key={t.title}><button className="qrow topic" onClick={() => open(t.modules[0].lessons[0])}>{t.title}<span>{t.modules[0].lessons.length}</span></button></li>)}
        </ul>
      </section>
    </Home>
  );
}
