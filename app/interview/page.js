"use client";
import { useState } from "react";
import Player from "../Player";
import { lessons, course } from "./build";
import Dash from "./Dash";
import { SearchBox, matchText } from "./Search";
import "./interview.css";

// The interview bank runs through the same Player as the Java course. Search is the only control it adds.
export default function InterviewPage() {
  const [q, setQ] = useState("");
  const searching = !!q.trim();
  return (
    <Player
      course={course} lessons={lessons} brand="Interview Prep" prefix="jif" figureLabel="Answer walkthrough"
      filter={searching ? (l) => matchText(l.item, q) : undefined} forceOpen={searching}
      renderHome={({ onOpen }) => <Dash onOpen={onOpen} q={q} setQ={setQ} />}
      slots={{
        headerLinks: <nav className="top-links" aria-label="Sections"><a className="top-link" href="/">Java course</a></nav>,
        sidebarTop: <div className="qfilter"><SearchBox value={q} onChange={setQ} /></div>,
      }}
    />
  );
}
