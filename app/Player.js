"use client";
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Figure, buildScene } from "./figures";
import { paragraphs, splitRich } from "./text";

// Tiny per-language highlighter: each rule is [pattern, class]; patterns contain no capturing groups.
const W = (words, flags = "") => [`\\b(?:${words})\\b`, "tk-k", flags];
const LANGS = {
  java: [["//.*$", "tk-c"], ['"[^"]*"', "tk-s"], ["'[^']*'", "tk-s"], ["\\b\\d+(?:\\.\\d+)?[LlFfDd]?\\b", "tk-n"], W("public|private|protected|static|final|abstract|void|class|interface|enum|record|extends|implements|new|int|long|double|float|byte|char|boolean|return|null|if|else|for|while|do|switch|case|default|yield|break|continue|this|super|true|false|try|catch|finally|throw|throws|synchronized|import|package|var|instanceof"), ["@[A-Za-z]+", "tk-n"], ["\\b[A-Z][A-Za-z0-9_]*\\b", "tk-t"]],
  js: [["//.*$", "tk-c"], ['"[^"]*"', "tk-s"], ["'[^']*'", "tk-s"], ["`[^`]*`", "tk-s"], ["\\b\\d+(?:\\.\\d+)?\\b", "tk-n"], ["</?[A-Za-z][\\w.]*", "tk-k"], W("const|let|var|function|return|if|else|for|of|in|while|new|class|extends|import|export|from|default|async|await|true|false|null|undefined|this|typeof|try|catch|throw"), ["\\b[A-Z][A-Za-z0-9_]*\\b", "tk-t"]],
  sql: [["--.*$", "tk-c"], ["'[^']*'", "tk-s"], ["\\b\\d+(?:\\.\\d+)?\\b", "tk-n"], W("select|from|where|and|or|not|insert|into|values|update|set|delete|create|table|drop|alter|add|primary|foreign|key|references|unique|check|default|null|serial|int|integer|varchar|text|numeric|boolean|date|timestamp|join|inner|left|right|full|outer|on|as|group|by|order|asc|desc|having|limit|union|all|except|in|exists|count|sum|avg|min|max|view|index|sequence|nextval|is|distinct", "i")],
  html: [["<!--.*?-->", "tk-c"], ['"[^"]*"', "tk-s"], ["</?[A-Za-z][\\w-]*>?|/?>", "tk-k"], ["\\b[a-z-]+(?==)", "tk-t"]],
  css: [["/\\*.*?\\*/", "tk-c"], ['"[^"]*"', "tk-s"], ["[.#][A-Za-z_][\\w-]*", "tk-t"], ["\\b[a-z-]+(?=\\s*:)", "tk-k"], ["\\b\\d+(?:\\.\\d+)?(?:px|rem|em|fr|%)?", "tk-n"]],
  xml: [["<!--.*?-->", "tk-c"], ['"[^"]*"', "tk-s"], ["</?[A-Za-z][\\w.:-]*>?|/?>", "tk-k"]],
  sh: [["#.*$", "tk-c"], ['"[^"]*"', "tk-s"], ["'[^']*'", "tk-s"], ["^(?:git|docker|mvn|FROM|COPY|RUN|ENTRYPOINT|CMD|WORKDIR|EXPOSE)\\b", "tk-k"], ["\\s--?[A-Za-z][\\w=-]*", "tk-t"]],
  yml: [["#.*$", "tk-c"], ['"[^"]*"', "tk-s"], ["^\\s*[\\w.-]+(?=:)", "tk-t"], ["\\b\\d+(?:\\.\\d+)?s?\\b", "tk-n"]],
  props: [["#.*$", "tk-c"], ["^[\\w.-]+(?==)", "tk-t"], ["\\b\\d+\\b", "tk-n"]],
};
const RES = Object.fromEntries(Object.entries(LANGS).map(([k, rules]) => [k, [new RegExp(rules.map((r) => `(${r[0]})`).join("|"), "gm" + (rules.some((r) => r[2] === "i") ? "i" : "")), rules.map((r) => r[1])]]));

export function Code({ code, lang = "java" }) {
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

// `code`, **bold** and *italic* inside narration strings
export function Rich({ text }) {
  return splitRich(text).map((s, i) =>
    i % 2 === 0 ? <Fragment key={i}>{s}</Fragment>
      : s.startsWith("`") ? <code key={i}>{s.slice(1, -1)}</code>
      : s.startsWith("**") ? <strong key={i}><Rich text={s.slice(2, -2)} /></strong>
      : <em key={i}>{s.slice(1, -1)}</em>
  );
}

export const Prose = ({ text, className }) => paragraphs(text).map((p, i) => <p key={i} className={className}><Rich text={p} /></p>);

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

// Light / dark switch. The inline script in layout.js applies the saved choice before first paint; with no choice, the OS setting wins.
export function ThemeToggle() {
  const [theme, setTheme] = useState(null);
  useEffect(() => setTheme(document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark")), []);
  const flip = () => {
    const t = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("jcf-theme", t); } catch {}
    setTheme(t);
  };
  const light = theme === "light";
  return (
    <button className="icon-btn" onClick={flip} aria-label={light ? "Switch to dark theme" : "Switch to light theme"} title={light ? "Dark theme" : "Light theme"}>
      {light
        ? <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M16.5 12.3A7 7 0 0 1 7.7 3.5a7 7 0 1 0 8.8 8.8z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /></svg>
        : <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><circle cx="10" cy="10" r="3.6" fill="none" stroke="currentColor" strokeWidth="1.7" /><path d="M10 1.8v2M10 16.2v2M1.8 10h2M16.2 10h2M4.2 4.2l1.4 1.4M14.4 14.4l1.4 1.4M4.2 15.8l1.4-1.4M14.4 5.6l1.4-1.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>}
    </button>
  );
}

// The lesson player. Java Code Flow and the interview bank both run through it; everything that differs is a prop.
//  course, lessons: the outline and its flat list      renderHome({ done, resume, onOpen }): the landing view
//  prefix: localStorage namespace                       filter(lesson): hide lessons from the outline and from Back / Next
//  slots: { sidebarTop, markLabel(l, i), markClass(l), narrationExtra(l, step), headerLinks }
export default function Player({ course, lessons, brand, unit = "lessons", prefix = "jcf", figureLabel = "Diagram", autoplay = true, renderHome, filter, forceOpen, onVisit, onHome, slots = {} }) {
  const trackOf = (i) => course.findIndex((t) => t.modules.some((m) => m.lessons.includes(lessons[i])));
  const shown = (l) => !filter || filter(l);
  const stepOf = (l, s) => Math.min(Math.max(0, (parseInt(s, 10) || 1) - 1), l.steps.length - 1);
  const [[li, si], setPos] = useState([0, 0]);
  const portrait = useSyncExternalStore(subscribe, () => matchMedia(portraitQuery).matches, () => false);
  // no (or unknown) hash = landing page; #lesson/step = that lesson. Back / forward move between them.
  const [home, setHome] = useState(true);
  const [resume, setResume] = useState(null);
  useEffect(() => {
    const sync = () => {
      const [id, s] = location.hash.slice(1).split("/");
      const i = lessons.findIndex((x) => x.id === id);
      if (i >= 0) { setPos([i, stepOf(lessons[i], s)]); setHome(false); } else setHome(true);
    };
    sync();
    try {
      const [id, s] = JSON.parse(localStorage.getItem(`${prefix}-last`) || "null") || [];
      const i = lessons.findIndex((x) => x.id === id);
      if (i >= 0) setResume([i, Math.min(s, lessons[i].steps.length - 1)]);
    } catch {}
    addEventListener("popstate", sync);
    return () => removeEventListener("popstate", sync);
  }, []);
  useEffect(() => {
    if (home) return;
    history.replaceState(null, "", `#${lessons[li].id}/${si + 1}`);
    setResume([li, si]);
    try { localStorage.setItem(`${prefix}-last`, JSON.stringify([lessons[li].id, si])); } catch {}
  }, [li, si, home]);
  useEffect(() => { if (!home) onVisit?.(lessons[li]); }, [li, home]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [done, setDone] = useState(() => new Set());
  useEffect(() => { try { setDone(new Set(JSON.parse(localStorage.getItem(`${prefix}-done`) || "[]"))); } catch {} }, []);
  // a lesson counts as done once its last step has been shown
  useEffect(() => {
    if (home || si !== lessons[li].steps.length - 1 || done.has(lessons[li].id)) return;
    const next = new Set(done).add(lessons[li].id);
    setDone(next);
    try { localStorage.setItem(`${prefix}-done`, JSON.stringify([...next])); } catch {}
  }, [li, si, done, home]);
  useEffect(() => {
    if (!menuOpen) return;
    document.querySelector('.lesson-link[aria-current="page"]')?.focus();
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [menuOpen]);
  const open = (i) => { setPos([i, 0]); setMenuOpen(false); };
  const openLesson = (i, s) => { history.pushState(null, "", `#${lessons[i].id}/${s + 1}`); setPos([i, s]); setHome(false); };
  const goHome = () => { history.pushState(null, "", location.pathname + location.search); setHome(true); setMenuOpen(false); scrollTo({ top: 0 }); onHome?.(); };
  // a new lesson starts at the top of the page (phones scroll the whole page, desktop scrolls .stage)
  useEffect(() => { scrollTo({ top: 0 }); document.querySelector(".side")?.scrollTo({ top: 0 }); }, [li, home]);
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
      const pinned = nav.querySelector(".qfilter")?.offsetHeight || 0; // sticky search covers the top of the outline
      if (r.top >= n.top + pinned + 48 && r.bottom <= n.bottom - 48) return;
      const smooth = !firstScroll.current && !matchMedia("(prefers-reduced-motion: reduce)").matches;
      nav.scrollTo({ top: nav.scrollTop + r.top - n.top - nav.clientHeight / 2 + r.height / 2, behavior: smooth ? "smooth" : "auto" });
      firstScroll.current = false;
    })));
    return () => cancelAnimationFrame(raf);
  }, [li, home]);
  const [widths, setWidths] = useState(WIDTHS);
  useEffect(() => { try { setWidths({ ...WIDTHS, ...JSON.parse(localStorage.getItem(`${prefix}-widths`) || "{}") }); } catch {} }, []);
  const resize = (k) => (v) => setWidths((w) => {
    const next = { ...w, [k]: Math.min(LIMITS[k][1], Math.max(LIMITS[k][0], v)) };
    try { localStorage.setItem(`${prefix}-widths`, JSON.stringify(next)); } catch {}
    return next;
  });
  const toggleTrack = (t) => setOpenTracks((o) => { const n = new Set(o); n.has(t) ? n.delete(t) : n.add(t); return n; });

  const lesson = lessons[li];
  const step = lesson.steps[si];
  const last = si === lesson.steps.length - 1;
  // Back / Next move through steps, then on to the nearest lesson the filter lets through
  const go = useCallback((d) => {
    setPos(([l, st]) => {
      const n = st + d;
      if (n >= 0 && n < lessons[l].steps.length) return [l, n];
      for (let k = l + d; k >= 0 && k < lessons.length; k += d) if (shown(lessons[k])) return [k, d < 0 ? lessons[k].steps.length - 1 : 0];
      return [l, st];
    });
  }, [filter]);
  const edge = (d) => { for (let k = li + d; k >= 0 && k < lessons.length; k += d) if (shown(lessons[k])) return k; return -1; };

  // autoplay: on by default, steps through the current lesson (long enough to read each step) and stops on its last step
  const [playing, setPlaying] = useState(false);
  const words = `${step.body} ${step.key || ""}`.split(/\s+/).length;
  const [speed, setSpeed] = useState(1);
  useEffect(() => { try { const v = +localStorage.getItem(`${prefix}-speed`); if (SPEEDS.includes(v)) setSpeed(v); } catch {} }, []);
  const cycleSpeed = () => setSpeed((v) => {
    const next = SPEEDS[(SPEEDS.indexOf(v) + 1) % SPEEDS.length];
    try { localStorage.setItem(`${prefix}-speed`, String(next)); } catch {}
    return next;
  });
  const delay = Math.min(15000, Math.max(3500, 1200 + words * 300)) / speed;
  useEffect(() => {
    if (!playing || home) return;
    if (last) { setPlaying(false); return; }
    const t = setTimeout(() => setPos(([l, s]) => [l, Math.min(s + 1, lessons[l].steps.length - 1)]), delay);
    return () => clearTimeout(t);
  }, [playing, last, delay, li, si, home]);
  useEffect(() => setPlaying(autoplay && !home), [li, home]); // every topic starts playing on its own; the user can pause / resume
  const togglePlay = useCallback(() => {
    if (playing) return setPlaying(false);
    if (last) setPos(([l]) => [l, 0]); // replay a finished lesson from the start
    setPlaying(true);
  }, [playing, last]);

  useEffect(() => {
    const onKey = (e) => {
      if (home || e.target.closest?.("input, textarea, [role=separator]") || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === " " && !e.target.closest?.("button, a")) { e.preventDefault(); togglePlay(); }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [go, togglePlay, home]);

  // size of the figure area, for choosing the figure's orientation
  const [figBox, setFigBox] = useState(null);
  const figRef = useRef(null);
  useEffect(() => {
    const el = figRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width: w, height: h } = e.contentRect;
      setFigBox((b) => (b && Math.abs(b.w - w) < 24 && Math.abs(b.h - h) < 24 ? b : { w, h }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [home, !!lessons[li].figure]);
  // keep the highlighted code line in view when the code panel scrolls on its own
  useEffect(() => {
    const pre = document.querySelector(".code.source pre");
    const hot = pre?.querySelector(".ln.hot");
    if (!hot || pre.scrollHeight <= pre.clientHeight + 2) return;
    const top = hot.offsetTop, bottom = top + hot.offsetHeight;
    if (top >= pre.scrollTop + 8 && bottom <= pre.scrollTop + pre.clientHeight - 8) return;
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    pre.scrollTo({ top: Math.max(0, top - pre.clientHeight / 3), behavior: smooth ? "smooth" : "auto" });
  }, [li, si, home]);

  const file = lesson.files?.[step.file || "source"]; // a lesson with no code simply has no source panel
  const lines = file ? file.code.split("\n") : [];
  // Pick the figure layout that draws biggest in the space the panel actually has. Decided per lesson
  // (using each layout's largest step) so the diagram never flips orientation between steps.
  const tallFigure = useMemo(() => {
    if (portrait || !lesson.figure) return true;
    if (!figBox) return false;
    const fit = (tall) => {
      const sc = lesson.steps.map((s) => buildScene(lesson.figure, s.state, tall));
      return Math.min(figBox.w / Math.max(...sc.map((x) => x.w)), figBox.h / Math.max(...sc.map((x) => x.h)));
    };
    return fit(true) > fit(false) * 1.15;
  }, [portrait, figBox, lesson]);
  const scene = lesson.figure && buildScene(lesson.figure, step.state, tallFigure); // no figure = reading layout
  const nextIdx = edge(1);
  const nextTab = nextIdx >= 0 ? lessons[nextIdx].tab.replace(/[`*]/g, "") : "";
  const nextLabel = last ? (nextIdx >= 0 ? `Next ${unit.replace(/s$/, "")}${nextTab.length > 28 ? "" : `: ${nextTab}`}` : "Done") : `Next: ${lesson.steps[si + 1].short}`;

  return (
    <div className={home ? "app is-home" : "app"} style={{ "--nav-w": `${widths.nav}px`, "--side-w": `${widths.side}px` }}>
      <header className="top">
        {!home && <button className="menu-btn" aria-expanded={menuOpen} aria-controls="course-nav" aria-label="Course outline" onClick={() => setMenuOpen((o) => !o)}>
          <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        </button>}
        {!home && (
          <button className="icon-btn home-btn" onClick={goHome} aria-label="Home" title="Home">
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 9.2L10 3l7 6.2M5 8v8.5h3.8v-5h2.4v5H15V8" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        )}
        <button className="brand" onClick={goHome} disabled={home}>{brand}</button>
        {!home && <span className="crumb">{course[trackOf(li)].modules.find((m) => m.lessons.includes(lesson)).title} <span aria-hidden="true">/</span> <Rich text={lesson.tab} /></span>}
        {!home && <span className="progress">{done.size} of {lessons.length} {unit} done</span>}
        {typeof slots.headerLinks === "function" ? slots.headerLinks({ goHome }) : slots.headerLinks}
        <ThemeToggle />
      </header>

      {home ? renderHome({ done, resume, onOpen: openLesson }) : (
      <div className="shell">
      <div className={menuOpen ? "scrim open" : "scrim"} onClick={() => setMenuOpen(false)} aria-hidden="true" />
      <nav id="course-nav" className={menuOpen ? "sidebar open" : "sidebar"} aria-label="Course outline">
        {slots.sidebarTop}
        {course.map((t, ti) => {
          const built = t.modules.flatMap((m) => m.lessons).filter((l) => typeof l !== "string");
          if (filter && !built.some(shown)) return null;
          const expanded = forceOpen || openTracks.has(ti);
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
                {t.modules.map((m) => filter && !m.lessons.some((l) => typeof l !== "string" && shown(l)) ? null : (
                  <div key={m.title} className="module">
                    <h3 className="module-title">{m.title}</h3>
                    <ol className="module-lessons">
                      {m.lessons.map((l) => {
                        if (typeof l !== "string" && !shown(l)) return null;
                        if (typeof l === "string") return <li key={l}><span className="lesson-link planned"><span className="mark planned-dot" aria-hidden="true" /><span className="lesson-name">{l}</span><span className="sr-only">, coming soon</span></span></li>;
                        const i = lessons.indexOf(l);
                        return (
                          <li key={l.id}>
                            <button className="lesson-link" aria-current={i === li ? "page" : undefined} onClick={() => open(i)}>
                              <span className={`${done.has(l.id) ? "mark done" : "mark"} ${slots.markClass?.(l) || ""}`} aria-hidden="true">{done.has(l.id) ? <svg viewBox="0 0 12 12" width="12" height="12"><path d="M2.5 6.2l2.3 2.3 4.7-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg> : slots.markLabel ? slots.markLabel(l, i) : i + 1}</span>
                              <span className="lesson-name"><Rich text={l.tab} /></span>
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
        <p className="credit">Created by Shasank Kumar Sharma</p>
      </nav>
      <Resizer label="Resize course outline" side="prev" value={widths.nav} onChange={resize("nav")} />

      <main className={scene ? "stage" : "stage reading"}>
        <h1 className="lesson-title"><Rich text={lesson.title} /></h1>
        {scene && <><section className="figure-panel" aria-label={figureLabel}>
          <div className="figure-wrap" ref={figRef}>
            <Figure key={lesson.id} scene={scene} label={`${step.title}. ${step.key || ""}`} />
          </div>
          <ul className="legend">
            {lesson.legend.map(([c, t]) => <li key={c} className={`c-${c}`}><span className={c === "ref" || c === "impl" ? "swatch line" : "swatch"} />{t}</li>)}
          </ul>
        </section>
        <Resizer label="Resize code panel" side="next" value={widths.side} onChange={resize("side")} /></>}

        <aside className="side">
          {file && <div className="code source" aria-label={file.name}>
            <div className="code-head"><span>{file.name}</span></div>
            <pre translate="no">
              {lines.map((ln, i) => (
                <div key={i} className={step.lines.includes(i + 1) ? "ln hot" : "ln"}>
                  <span className="ln-no" aria-hidden="true">{i + 1}</span>
                  <span className="ln-src"><Code code={ln || " "} lang={file.lang} /></span>
                </div>
              ))}
            </pre>
          </div>}

          {step.output && (
            <div className="code console" aria-label="Program output">
              <div className="code-head"><span>Output</span></div>
              <pre translate="no">{step.output.length ? step.output.join("\n") : " "}</pre>
            </div>
          )}

          <article className="narration" aria-live="polite">
            <p className="step-count">Step {si + 1} of {lesson.steps.length}</p>
            <h2><Rich text={step.title} /></h2>
            <Prose text={step.body} className="body" />
            {step.list && <ul className="step-list">{step.list.map((t, i) => <li key={i}><Rich text={t} /></li>)}</ul>}
            {step.key && <p className="key"><Rich text={step.key} /></p>}
            {slots.narrationExtra?.(lesson, step)}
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
              <button className="btn" onClick={() => go(-1)} disabled={si === 0 && edge(-1) < 0}>Back</button>
              <button className="btn play" onClick={togglePlay} aria-pressed={playing} aria-label={playing ? "Pause autoplay" : last ? "Replay lesson" : "Autoplay lesson"} title="Autoplay this lesson (Space)">
                {playing
                  ? <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M5 3v10M11 3v10" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
                  : <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4.5 2.8v10.4L13 8z" fill="currentColor" strokeLinejoin="round" /></svg>}
                <span>{playing ? "Pause" : last ? "Replay" : "Play"}</span>
              </button>
              <button className="btn speed" onClick={cycleSpeed} aria-label={`Playback speed ${speed}x, change speed`} title="Playback speed">{speed}x</button>
              <button className="btn primary" onClick={() => go(1)} disabled={last && nextIdx < 0}>{nextLabel}</button>
            </div>
          </nav>
        </aside>
      </main>
      </div>
      )}
    </div>
  );
}
