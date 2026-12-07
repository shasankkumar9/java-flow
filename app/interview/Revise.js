"use client";
import { useEffect, useMemo, useState } from "react";
import { Code, Prose, Rich } from "../Player";
import { ITEMS } from "./data";
import { LEVELS, TRACKS, TYPES } from "./schema";
import { Actions } from "./Actions";

export const PRESETS = {
  last15: { name: "Last 15 minutes", note: "The most-asked and trickiest, hardest first", size: 20 },
  output: { name: "Output practice", note: "Predict the console output", size: 0 },
  tricky: { name: "Tricky only", note: "Level 4 questions", size: 0 },
  weak: { name: "Needs revision", note: "Questions you flagged", size: 0 },
  bookmarks: { name: "Bookmarks", note: "Questions you saved", size: 0 },
  all: { name: "Everything in order", note: "Easiest to hardest, topic by topic", size: 0 },
};

const RANK = { tricky: 3, hard: 2, medium: 1, easy: 0 };
const shuffle = (a) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

// the deck for one configuration; `seed` re-rolls the shuffle
export function buildDeck(cfg, store) {
  let a = ITEMS.filter((it) => (cfg.track === "all" || it.track === cfg.track) && (cfg.lvl === "all" || it.lvl === cfg.lvl));
  if (cfg.preset === "output") a = a.filter((it) => it.type === "output");
  if (cfg.preset === "tricky") a = a.filter((it) => it.lvl === "tricky");
  if (cfg.preset === "weak") a = a.filter((it) => store.st[it.id] === "r");
  if (cfg.preset === "bookmarks") a = a.filter((it) => store.bm.has(it.id));
  if (cfg.preset === "last15") a = a.filter((it) => it.prio).sort((x, y) => (RANK[y.lvl] - RANK[x.lvl]) || (y.prio - x.prio));
  if (cfg.skipMastered) a = a.filter((it) => store.st[it.id] !== "m");
  if (cfg.shuffle) a = shuffle(a);
  return cfg.size ? a.slice(0, cfg.size) : a;
}

function Select({ label, value, onChange, children }) {
  return <label className="rv-field"><span>{label}</span><select value={value} onChange={(e) => onChange(e.target.value)}>{children}</select></label>;
}

// Flashcard revision: one question, Space to reveal, Space again for the deeper notes, Space once more for the next card.
export default function Revise({ preset, store, onExit, onOpen }) {
  const [cfg, setCfg] = useState({ preset, track: "all", lvl: "all", size: PRESETS[preset].size, skipMastered: false, shuffle: false, roll: 0 });
  const set = (k) => (v) => { setCfg((c) => ({ ...c, [k]: v, ...(k === "preset" ? { size: PRESETS[v].size } : {}) })); setI(0); setStage(0); };
  const [i, setI] = useState(0);
  const [stage, setStage] = useState(0); // 0 question only, 1 answer, 2 the deeper notes
  // the deck is frozen while you work through it, so marking a card mastered does not pull it out from under you
  const [deckIds, setDeckIds] = useState([]);
  useEffect(() => { setDeckIds(buildDeck(cfg, store).map((x) => x.id)); }, [cfg.preset, cfg.track, cfg.lvl, cfg.size, cfg.skipMastered, cfg.shuffle, cfg.roll]);
  const deck = useMemo(() => deckIds.map((id) => ITEMS.find((x) => x.id === id)), [deckIds]);
  const it = deck[i];

  const next = () => { setI((n) => Math.min(n + 1, deck.length - 1)); setStage(0); };
  const prev = () => { setI((n) => Math.max(n - 1, 0)); setStage(0); };
  const advance = () => (stage < 2 ? setStage(stage + 1) : next());
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.("input, select, textarea") || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === " " || e.key === "Enter") { if (e.target.closest?.("button, a")) return; e.preventDefault(); advance(); }
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (it && e.key === "m") store.setStatus(it.id, "m");
      else if (it && e.key === "r") store.setStatus(it.id, "r");
      else if (it && e.key === "b") store.toggleBm(it.id);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });
  useEffect(() => { if (it) store.visit(it.id); }, [it?.id]);

  const mastered = deck.filter((x) => store.st[x.id] === "m").length;
  return (
    <main className="revise" aria-label="Revision mode">
      <div className="rv-head">
        <button className="btn" onClick={onExit}>Dashboard</button>
        <h1>{PRESETS[cfg.preset].name}</h1>
        <p className="rv-note">{PRESETS[cfg.preset].note}</p>
      </div>

      <div className="rv-bar">
        <Select label="Deck" value={cfg.preset} onChange={set("preset")}>{Object.entries(PRESETS).map(([k, p]) => <option key={k} value={k}>{p.name}</option>)}</Select>
        <Select label="Topic" value={cfg.track} onChange={set("track")}><option value="all">All topics</option>{TRACKS.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}</Select>
        <Select label="Level" value={cfg.lvl} onChange={set("lvl")}><option value="all">All levels</option>{LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</Select>
        <Select label="Session" value={cfg.size} onChange={(v) => set("size")(+v)}>{[10, 20, 30, 50, 0].map((n) => <option key={n} value={n}>{n ? `${n} questions` : "All matching"}</option>)}</Select>
        <label className="rv-check"><input type="checkbox" checked={cfg.skipMastered} onChange={(e) => set("skipMastered")(e.target.checked)} /> Skip mastered</label>
        <button className="btn" aria-pressed={cfg.shuffle} onClick={() => setCfg((c) => ({ ...c, shuffle: !c.shuffle, roll: c.roll + 1 }))}>{cfg.shuffle ? "Shuffled" : "Shuffle"}</button>
      </div>

      {!it ? (
        <div className="rv-card rv-empty">
          <h2>No questions match this deck</h2>
          <p>{cfg.preset === "weak" ? "Flag a question as “Needs revision” and it will show up here." : cfg.preset === "bookmarks" ? "Bookmark a question while you browse and it will show up here." : "Loosen the topic, level or mastered filter."}</p>
        </div>
      ) : (
        <>
          <div className="rv-progress" role="progressbar" aria-label="Position in deck" aria-valuemin={1} aria-valuemax={deck.length} aria-valuenow={i + 1}>
            <span style={{ width: `${((i + 1) / deck.length) * 100}%` }} />
          </div>
          <p className="rv-count">Question {i + 1} of {deck.length} · {mastered} mastered · {LEVELS.find((l) => l.id === it.lvl).short} · {TYPES[it.type].name} · {TRACKS.find((t) => t.id === it.track).title}</p>

          <div className="rv-grid">
            <section className="rv-card" aria-label="Question">
              <h2 className="rv-q"><Rich text={it.question} /></h2>
              {it.code && <div className="code"><pre className="plain" translate="no"><Code code={it.code} lang="js" /></pre></div>}
              {stage === 0 && <p className="rv-hint-line">{it.type === "output" ? "Predict the output, then press Space." : "Answer out loud, then press Space."}</p>}
            </section>

            <section className="rv-card rv-answer" aria-label="Answer" aria-live="polite">
              {stage === 0 ? (
                <button className="rv-reveal" onClick={advance}>Reveal answer <kbd>Space</kbd></button>
              ) : (
                <>
                  <Prose text={it.short} className="rv-short" />
                  {it.hint && <p className="key"><Rich text={it.hint} /></p>}
                  {it.out && <div className="code console"><div className="code-head"><span>Output</span></div><pre translate="no">{it.out.length ? it.out.join("\n") : " "}</pre></div>}
                  {stage === 1 ? (
                    (it.why || it.trap || it.fu) && <button className="btn" onClick={advance}>Show why, trap and follow-ups</button>
                  ) : (
                    <div className="rv-more">
                      {it.why && <><h3>Why</h3><Prose text={it.why} /></>}
                      {it.trap && <><h3>Trap</h3><Prose text={it.trap} /></>}
                      {it.fu?.length > 0 && <><h3>Follow-ups</h3><ul>{it.fu.map((f, k) => <li key={k}><Rich text={f} /></li>)}</ul></>}
                    </div>
                  )}
                </>
              )}
            </section>
          </div>

          <div className="rv-controls">
            <button className="btn" onClick={prev} disabled={i === 0}>Previous</button>
            <Actions id={it.id} store={store} />
            <button className="btn" onClick={() => onOpen(it.id)}>Open walkthrough</button>
            <button className="btn primary" onClick={advance} disabled={stage === 2 && i === deck.length - 1}>{stage === 0 ? "Reveal" : stage === 1 && (it.why || it.trap || it.fu) ? "More" : i === deck.length - 1 ? "Last question" : "Next question"}</button>
          </div>
          <p className="rv-keys">Space reveals · ← → move · M mastered · R needs revision · B bookmark</p>
        </>
      )}
    </main>
  );
}
