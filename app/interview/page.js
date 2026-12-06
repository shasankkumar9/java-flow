"use client";
import { useMemo, useState } from "react";
import Player from "../Player";
import { lessons, course } from "./build";
import { ITEMS } from "./data";
import { TYPES } from "./schema";
import { useStore } from "./store";
import Dash from "./Dash";
import Revise from "./Revise";
import { Actions } from "./Actions";
import { FilterPanel, emptyFilter, isActive, matchFilter } from "./Filters";
import "./interview.css";

// The interview bank runs through the same Player as the Java course: same diagrams, same step controls, same panels.
export default function InterviewPage() {
  const store = useStore();
  const [f, setF] = useState(emptyFilter);
  const [view, setView] = useState({ name: "dash" }); // dash | revise
  const active = isActive(f);
  const filter = useMemo(() => (active ? (l) => matchFilter(l.item, f, store) : undefined), [f, active, store.bm, store.st]);
  const shown = active ? lessons.filter((l) => matchFilter(l.item, f, store)).length : lessons.length;

  const headerLinks = ({ goHome }) => (
    <nav className="top-links" aria-label="Sections">
      <button className="top-link" onClick={() => { goHome(); setView({ name: "revise", preset: "last15" }); }}>Revise</button>
      <a className="top-link" href="/">Java course</a>
    </nav>
  );

  return (
    <Player
      course={course} lessons={lessons} brand="Frontend Interview Quick Reference" unit="questions" prefix="jif" figureLabel="Answer walkthrough"
      autoplay={false} filter={filter} forceOpen={!!f.q.trim()}
      onVisit={(l) => store.visit(l.id)} onHome={() => setView({ name: "dash" })}
      renderHome={({ done, resume, onOpen }) => view.name === "revise" ? (
        <Revise key={view.preset} preset={view.preset} store={store} onExit={() => setView({ name: "dash" })} onOpen={(id) => onOpen(lessons.findIndex((l) => l.id === id), 0)} />
      ) : (
        <Dash done={done} resume={resume} onOpen={onOpen} store={store} q={f.q} setQ={(q) => setF({ ...f, q })} onRevise={(preset) => setView({ name: "revise", preset })} />
      )}
      slots={{
        headerLinks,
        sidebarTop: <FilterPanel f={f} setF={setF} shown={shown} total={lessons.length} />,
        markLabel: (l) => TYPES[l.item.type].mark,
        markClass: (l) => `${store.st[l.id] === "m" ? "m" : store.st[l.id] === "r" ? "r" : ""} ${store.bm.has(l.id) ? "bm" : ""}`,
        narrationExtra: (l) => <Actions id={l.id} store={store} />,
      }}
    />
  );
}
