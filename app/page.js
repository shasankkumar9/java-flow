"use client";
import { Fragment, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { course, lessons } from "./lessons";
import { Figure, buildScene } from "./figures";

// Tiny per-language highlighter: each rule is [pattern, class]; patterns contain no capturing groups.
const W = (words, flags = "") => [`\\b(?:${words})\\b`, "tk-k", flags];
const LANGS = {
  java: [["//.*$", "tk-c"], ['"[^"]*"', "tk-s"], ["'[^']*'", "tk-s"], ["\\b\\d+(?:\\.\\d+)?[LlFfDd]?\\b", "tk-n"], W("public|private|protected|static|final|abstract|void|class|interface|enum|record|extends|implements|new|int|long|double|float|byte|char|boolean|return|null|if|else|for|while|do|switch|case|default|yield|break|continue|this|super|true|false|try|catch|finally|throw|throws|synchronized|import|package|var|instanceof"), ["@[A-Za-z]+", "tk-n"], ["\\b[A-Z][A-Za-z0-9_]*\\b", "tk-t"]],
  js: [["//.*$", "tk-c"], ['"[^"]*"', "tk-s"], ["'[^']*'", "tk-s"], ["`[^`]*`", "tk-s"], ["\\b\\d+(?:\\.\\d+)?\\b", "tk-n"], ["</?[A-Za-z][\\w.]*", "tk-k"], W("const|let|var|function|return|if|else|for|of|in|while|new|class|extends|import|export|from|default|async|await|true|false|null|undefined|this|typeof|try|catch|throw"), ["\\b[A-Z][A-Za-z0-9_]*\\b", "tk-t"]],
  sql: [["--.*$", "tk-c"], ["'[^']*'", "tk-s"], ["\\b\\d+(?:\\.\\d+)?\\b", "tk-n"], W("select|from|where|and|or|not|insert|into|values|update|set|delete|create|table|drop|alter|add|primary|foreign|key|references|unique|check|default|null|serial|int|integer|varchar|text|numeric|boolean|date|timestamp|join|inner|left|right|full|outer|on|as|group|by|order|asc|desc|having|limit|union|all|except|in|exists|count|sum|avg|min|max|view|index|sequence|nextval|is|distinct", "i")],
  html: [["<!--.*?-->", "tk-c"], ['"[^"]*"', "tk-s"], ["</?[A-Za-z][\\w-]*>?|/?>", "tk-k"], ["\\b[a-z-]+(?==)", "tk-t"]],
  css: [["/\\*.*?\\*/", "tk-c"], ['"[^"]*"', "tk-s"], ["[.#][A-Za-z_][\\w-]*", "tk-t"], ["\\b[a-z-]+(?=\\s*:)", "tk-k"], ["\\b\\d+(?:\\.\\d+)?(?:px|rem|em|fr|%)?", "tk-n"]],
  xml: [["<!--.*?-->", "tk-c"], ['"[^"]*"', "tk-s"], ["</?[A-Za-z][\\w.:-]*>?|/?>", "tk-k"]],
  props: [["#.*$", "tk-c"], ["^[\\w.-]+(?==)", "tk-t"], ["\\b\\d+\\b", "tk-n"]],
};
const RES = Object.fromEntries(Object.entries(LANGS).map(([k, rules]) => [k, [new RegExp(rules.map((r) => `(${r[0]})`).join("|"), "gm" + (rules.some((r) => r[2] === "i") ? "i" : "")), rules.map((r) => r[1])]]));

function Code({ code, lang = "java" }) {
  const [re, classes] = RES[lang] || RES.java;
  const parts = [];
  let last = 0;
  for (const m of code.matchAll(re)) {
    if (m.index > last) parts.push(code.slice(last, m.index));
    const cls = classes[m.slice(1).findIndex((g) => g !== undefined)];
    parts.push(<span key={m.index} className={cls}>{m[0]}</span>);
    last = m.index + m[0].length;
  }
  parts.push(code.slice(last));
  return parts;
}

// `code` and **bold** inside narration strings
function Rich({ text }) {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((s, i) =>
    s.startsWith("`") ? <code key={i}>{s.slice(1, -1)}</code> : s.startsWith("**") ? <strong key={i}>{s.slice(2, -2)}</strong> : <Fragment key={i}>{s}</Fragment>
  );
}

// Drag handle between two columns. `side` names the column it sizes: "prev" grows as you drag right, "next" as you drag left.
// Starts from the rendered width, so CSS clamps never leave a dead zone where dragging does nothing.
function Resizer({ label, side, value, onChange }) {
  const target = (el) => (side === "prev" ? el.previousElementSibling : el.nextElementSibling);
  const dir = side === "prev" ? 1 : -1;
  const onPointerDown = (e) => {
    if (e.button !== 0) return;
    const el = e.currentTarget, x0 = e.clientX, w0 = target(el).getBoundingClientRect().width;
    el.setPointerCapture(e.pointerId);
    document.documentElement.classList.add("resizing");
    const move = (ev) => onChange(w0 + dir * (ev.clientX - x0));
    const up = () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      document.documentElement.classList.remove("resizing");
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  };
  const onKeyDown = (e) => {
    const d = { ArrowLeft: -16, ArrowRight: 16 }[e.key];
    if (d) { e.preventDefault(); onChange(target(e.currentTarget).getBoundingClientRect().width + dir * d); }
  };
  return <div className="resizer" role="separator" aria-orientation="vertical" aria-label={label} aria-valuenow={Math.round(value)} tabIndex={0} onPointerDown={onPointerDown} onKeyDown={onKeyDown} />;
}

const SPEEDS = [1, 1.5, 2];
const WIDTHS = { nav: 256, side: 380 };
const LIMITS = { nav: [180, 480], side: [300, 900] };

const portraitQuery = "(max-width: 860px)";
const subscribe = (cb) => { const m = matchMedia(portraitQuery); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); };

const trackOf = (i) => course.findIndex((t) => t.modules.some((m) => m.lessons.includes(lessons[i])));

function readHash() {
  const [l, s] = (typeof location === "undefined" ? "" : location.hash.slice(1)).split("/");
  const li = Math.max(0, lessons.findIndex((x) => x.id === l));
  const si = Math.min(Math.max(0, (parseInt(s, 10) || 1) - 1), lessons[li].steps.length - 1);
  return [li, si];
}

export default function Page() {
  const [[li, si], setPos] = useState([0, 0]);
  const portrait = useSyncExternalStore(subscribe, () => matchMedia(portraitQuery).matches, () => false);
  useEffect(() => setPos(readHash()), []);
  useEffect(() => { history.replaceState(null, "", `#${lessons[li].id}/${si + 1}`); }, [li, si]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [done, setDone] = useState(() => new Set());
  useEffect(() => { try { setDone(new Set(JSON.parse(localStorage.getItem("jcf-done") || "[]"))); } catch {} }, []);
  // a lesson counts as done once its last step has been shown
  useEffect(() => {
    if (si !== lessons[li].steps.length - 1 || done.has(lessons[li].id)) return;
    const next = new Set(done).add(lessons[li].id);
    setDone(next);
    try { localStorage.setItem("jcf-done", JSON.stringify([...next])); } catch {}
  }, [li, si, done]);
  useEffect(() => {
    if (!menuOpen) return;
    document.querySelector('.lesson-link[aria-current="page"]')?.focus();
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [menuOpen]);
  const open = (i) => { setPos([i, 0]); setMenuOpen(false); };
  // a new lesson starts at the top of the page (phones scroll the whole page, desktop scrolls .stage)
  useEffect(() => { scrollTo({ top: 0 }); document.querySelector(".side")?.scrollTo({ top: 0 }); }, [li]);
  const [openTracks, setOpenTracks] = useState(() => new Set([0]));
  // the track holding the current lesson is always expanded
  useEffect(() => { setOpenTracks((o) => (o.has(trackOf(li)) ? o : new Set(o).add(trackOf(li)))); }, [li]);
  // keep the current lesson in view in the sidebar. Scrolls the sidebar only (scrollIntoView would also move the page);
  // waits two frames so a track that just expanded is laid out first.
  const firstScroll = useRef(true);
  useEffect(() => {
    let raf = requestAnimationFrame(() => (raf = requestAnimationFrame(() => {
      const nav = document.getElementById("course-nav");
      const el = nav?.querySelector('.lesson-link[aria-current="page"]');
      if (!el) return;
      const n = nav.getBoundingClientRect(), r = el.getBoundingClientRect();
      if (r.top >= n.top + 48 && r.bottom <= n.bottom - 48) return;
      const smooth = !firstScroll.current && !matchMedia("(prefers-reduced-motion: reduce)").matches;
      nav.scrollTo({ top: nav.scrollTop + r.top - n.top - nav.clientHeight / 2 + r.height / 2, behavior: smooth ? "smooth" : "auto" });
      firstScroll.current = false;
    })));
    return () => cancelAnimationFrame(raf);
  }, [li]);
  const [widths, setWidths] = useState(WIDTHS);
  useEffect(() => { try { setWidths({ ...WIDTHS, ...JSON.parse(localStorage.getItem("jcf-widths") || "{}") }); } catch {} }, []);
  const resize = (k) => (v) => setWidths((w) => {
    const next = { ...w, [k]: Math.min(LIMITS[k][1], Math.max(LIMITS[k][0], v)) };
    try { localStorage.setItem("jcf-widths", JSON.stringify(next)); } catch {}
    return next;
  });
  const toggleTrack = (t) => setOpenTracks((o) => { const n = new Set(o); n.has(t) ? n.delete(t) : n.add(t); return n; });

  const lesson = lessons[li];
  const step = lesson.steps[si];
  const last = si === lesson.steps.length - 1;
  const go = useCallback((d) => {
    setPos(([l, s]) => {
      const n = s + d;
      if (n >= 0 && n < lessons[l].steps.length) return [l, n];
      if (n < 0 && l > 0) return [l - 1, lessons[l - 1].steps.length - 1];
      if (n >= lessons[l].steps.length && l < lessons.length - 1) return [l + 1, 0];
      return [l, s];
    });
  }, []);

  // autoplay: on by default, steps through the current lesson (long enough to read each step) and stops on its last step
  const [playing, setPlaying] = useState(false);
  const words = `${step.body} ${step.key || ""}`.split(/\s+/).length;
  const [speed, setSpeed] = useState(1);
  useEffect(() => { try { const v = +localStorage.getItem("jcf-speed"); if (SPEEDS.includes(v)) setSpeed(v); } catch {} }, []);
  const cycleSpeed = () => setSpeed((v) => {
    const next = SPEEDS[(SPEEDS.indexOf(v) + 1) % SPEEDS.length];
    try { localStorage.setItem("jcf-speed", String(next)); } catch {}
    return next;
  });
  const delay = Math.min(15000, Math.max(3500, 1200 + words * 300)) / speed;
  useEffect(() => {
    if (!playing) return;
    if (last) { setPlaying(false); return; }
    const t = setTimeout(() => setPos(([l, s]) => [l, Math.min(s + 1, lessons[l].steps.length - 1)]), delay);
    return () => clearTimeout(t);
  }, [playing, last, delay, li, si]);
  useEffect(() => setPlaying(true), [li]); // every topic starts playing on its own; the user can pause / resume
  const togglePlay = useCallback(() => {
    if (playing) return setPlaying(false);
    if (last) setPos(([l]) => [l, 0]); // replay a finished lesson from the start
    setPlaying(true);
  }, [playing, last]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.("input, textarea, [role=separator]") || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === " " && !e.target.closest?.("button, a")) { e.preventDefault(); togglePlay(); }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [go, togglePlay]);

  const file = lesson.files[step.file || "source"];
  const lines = file.code.split("\n");
  const scene = buildScene(lesson.figure, step.state, portrait);
  const nextLabel = last ? (li < lessons.length - 1 ? `Next lesson: ${lessons[li + 1].tab}` : "Done") : `Next: ${lesson.steps[si + 1].short}`;

  return (
    <div className="app" style={{ "--nav-w": `${widths.nav}px`, "--side-w": `${widths.side}px` }}>
      <header className="top">
        <button className="menu-btn" aria-expanded={menuOpen} aria-controls="course-nav" aria-label="Course outline" onClick={() => setMenuOpen((o) => !o)}>
          <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        </button>
        <span className="brand">Java Code Flow</span>
        <span className="crumb">{course[trackOf(li)].modules.find((m) => m.lessons.includes(lesson)).title} <span aria-hidden="true">/</span> {lesson.tab}</span>
        <span className="progress">{done.size} of {lessons.length} lessons done</span>
      </header>

      <div className="shell">
      <div className={menuOpen ? "scrim open" : "scrim"} onClick={() => setMenuOpen(false)} aria-hidden="true" />
      <nav id="course-nav" className={menuOpen ? "sidebar open" : "sidebar"} aria-label="Course outline">
        {course.map((t, ti) => {
          const built = t.modules.flatMap((m) => m.lessons).filter((l) => typeof l !== "string");
          const expanded = openTracks.has(ti);
          return (
            <section key={t.title} className="track">
              <h2 className="track-head">
                <button className="track-btn" aria-expanded={expanded} aria-controls={`track-${ti}`} onClick={() => toggleTrack(ti)}>
                  <svg className="chev" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M4.5 2.5L8 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  <span className="track-name">{t.title}</span>
                  <span className="track-count">{built.length ? `${built.filter((l) => done.has(l.id)).length}/${built.length}` : "Soon"}</span>
                </button>
              </h2>
              <div id={`track-${ti}`} hidden={!expanded}>
                {t.modules.map((m) => (
                  <div key={m.title} className="module">
                    <h3 className="module-title">{m.title}</h3>
                    <ol className="module-lessons">
                      {m.lessons.map((l) => {
                        if (typeof l === "string") return <li key={l}><span className="lesson-link planned"><span className="mark planned-dot" aria-hidden="true" /><span className="lesson-name">{l}</span><span className="sr-only">, coming soon</span></span></li>;
                        const i = lessons.indexOf(l);
                        return (
                          <li key={l.id}>
                            <button className="lesson-link" aria-current={i === li ? "page" : undefined} onClick={() => open(i)}>
                              <span className={done.has(l.id) ? "mark done" : "mark"} aria-hidden="true">{done.has(l.id) ? <svg viewBox="0 0 12 12" width="12" height="12"><path d="M2.5 6.2l2.3 2.3 4.7-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg> : i + 1}</span>
                              <span className="lesson-name">{l.tab}</span>
                              <span className="steps">{l.steps.length}</span>
                              <span className="sr-only">{` steps${done.has(l.id) ? ", completed" : ""}`}</span>
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </nav>
      <Resizer label="Resize course outline" side="prev" value={widths.nav} onChange={resize("nav")} />

      <main className="stage">
        <section className="figure-panel" aria-label="Memory diagram">
          <h1 className="lesson-title">{lesson.title}</h1>
          <div className="figure-wrap">
            <Figure key={lesson.id} scene={scene} label={`${step.title}. ${step.key || ""}`} />
          </div>
          <ul className="legend">
            {lesson.legend.map(([c, t]) => <li key={c} className={`c-${c}`}><span className={c === "ref" || c === "impl" ? "swatch line" : "swatch"} />{t}</li>)}
          </ul>
        </section>
        <Resizer label="Resize code panel" side="next" value={widths.side} onChange={resize("side")} />

        <aside className="side">
          <div className="code" aria-label={file.name}>
            <div className="code-head"><span>{file.name}</span></div>
            <pre translate="no">
              {lines.map((ln, i) => (
                <div key={i} className={step.lines.includes(i + 1) ? "ln hot" : "ln"}>
                  <span className="ln-no" aria-hidden="true">{i + 1}</span>
                  <span className="ln-src"><Code code={ln || " "} lang={file.lang} /></span>
                </div>
              ))}
            </pre>
          </div>

          {step.output && (
            <div className="code console" aria-label="Program output">
              <div className="code-head"><span>Output</span></div>
              <pre translate="no">{step.output.length ? step.output.join("\n") : " "}</pre>
            </div>
          )}

          <article className="narration" aria-live="polite">
            <p className="step-count">Step {si + 1} of {lesson.steps.length}</p>
            <h2>{step.title}</h2>
            <p className="body"><Rich text={step.body} /></p>
            {step.key && <p className="key"><Rich text={step.key} /></p>}
          </article>

          <nav className="controls" aria-label="Steps">
            <ol className="dots">
              {lesson.steps.map((s, i) => (
                <li key={i}>
                  <button key={speed} className="dot" aria-current={i === si ? "step" : undefined} aria-label={`Step ${i + 1}: ${s.short}`} title={s.short} onClick={() => setPos([li, i])} data-done={i < si || undefined} data-playing={(playing && i === si) || undefined} style={playing && i === si ? { "--dur": `${delay}ms` } : undefined} />
                </li>
              ))}
            </ol>
            <div className="buttons">
              <button className="btn" onClick={() => go(-1)} disabled={li === 0 && si === 0}>Back</button>
              <button className="btn play" onClick={togglePlay} aria-pressed={playing} aria-label={playing ? "Pause autoplay" : last ? "Replay lesson" : "Autoplay lesson"} title="Autoplay this lesson (Space)">
                {playing
                  ? <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M5 3v10M11 3v10" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
                  : <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4.5 2.8v10.4L13 8z" fill="currentColor" strokeLinejoin="round" /></svg>}
                <span>{playing ? "Pause" : last ? "Replay" : "Play"}</span>
              </button>
              <button className="btn speed" onClick={cycleSpeed} aria-label={`Playback speed ${speed}x, change speed`} title="Playback speed">{speed}x</button>
              <button className="btn primary" onClick={() => go(1)} disabled={last && li === lessons.length - 1}>{nextLabel}</button>
            </div>
          </nav>
        </aside>
      </main>
      </div>
    </div>
  );
}
