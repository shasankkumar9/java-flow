import { T } from "../schema.js";

const q = T("web");
const P = (ref, more = {}) => ({ src: "pdf", ref, ...more });
const B = { env: "browser" }; // needs a DOM / browser APIs

export default [
  /* ---------------- Level 1 ---------------- */
  q("e", "concept", "storage-compare", "localStorage vs sessionStorage vs cookies vs IndexedDB?",
    "**localStorage**: ~5 MB, string key-value, persists until cleared, same-origin, synchronous. **sessionStorage**: same API but per **tab** and cleared when the tab closes. **Cookies**: ~4 KB, **sent with every request** to the domain, can be `HttpOnly`/`Secure`/`SameSite`/expiring (server-readable). **IndexedDB**: large, structured, asynchronous, transactional (offline apps, caches, files).",
    { ...P("JS 20 + 21"), hint: "Small non-sensitive prefs → localStorage; auth cookies → HttpOnly cookie; big data → IndexedDB.", trap: "Never store secrets in `localStorage`: any XSS can read it. Storage is synchronous, so huge reads block the main thread.", fu: ["What do `HttpOnly`, `Secure`, `SameSite` do?", "Why is localStorage unavailable in private mode sometimes?"], tags: ["storage", "cookies"], prio: 1 }),

  q("e", "concept", "event-bubbling", "Explain event bubbling, capturing and stopPropagation.",
    "An event travels in three phases: **capture** (window → target's ancestors), **target**, then **bubble** (back up through ancestors). Listeners run in the bubble phase by default; pass `{ capture: true }` to listen during capture. `stopPropagation()` stops it moving to further nodes; `stopImmediatePropagation()` also blocks other listeners on the same node; `preventDefault()` cancels the browser's default action (it doesn't stop propagation).",
    { ...P("JS 15 + 16 + 17"), ...B, code: `parent.addEventListener("click", () => console.log("parent bubble"));\nparent.addEventListener("click", () => console.log("parent capture"), true);\nchild.addEventListener("click", () => console.log("child"));\n// click child → parent capture, child, parent bubble`, trap: "`e.target` is where the event started; `e.currentTarget` is the element the handler is attached to.", fu: ["Event delegation?", "Which events don't bubble? (`focus`, `blur`, `mouseenter`)"], tags: ["events", "dom"], prio: 1 }),

  q("e", "concept", "event-delegation", "What is event delegation and why use it?",
    "Attach **one listener to a common ancestor** and use `event.target` (or `closest()`) to find which child was activated, instead of a listener on every child. Benefits: fewer listeners/less memory and it **automatically works for elements added later**.",
    { ...P("JS 17"), ...B, code: `list.addEventListener("click", (e) => {\n  const li = e.target.closest("li[data-id]");\n  if (!li || !list.contains(li)) return;\n  remove(li.dataset.id);\n});`, trap: "Events that don't bubble (focus/blur) need `focusin`/`focusout`; React already delegates events at the root.", tags: ["events", "dom"], prio: 1 }),

  q("e", "concept", "semver-caret-tilde", "What do ^ and ~ mean in package.json versions?",
    "With semver `MAJOR.MINOR.PATCH`: **`^1.2.3`** allows updates that don't change the left-most non-zero digit (`>=1.2.3 <2.0.0`; for `^0.2.3` it's `<0.3.0`). **`~1.2.3`** allows only patch updates (`>=1.2.3 <1.3.0`). An exact version pins it.",
    { ...P("JS 52"), trap: "`^0.x` is stricter than people expect: minor bumps are treated as breaking for 0.x.", fu: ["Why does a lock file exist?"], tags: ["npm", "semver"], prio: 1 }),

  q("e", "concept", "lockfile-deps", "package.json vs package-lock.json, and dependencies vs devDependencies?",
    "`package.json` declares **ranges** you accept; the **lock file** records the **exact resolved tree** (versions and integrity hashes) so every install is reproducible. Commit it and use `npm ci` in CI. **dependencies** are needed at runtime/in the production bundle; **devDependencies** are build/test/lint tools (not installed with `--omit=dev`).",
    { ...P("JS 53 + 54"), trap: "For a bundled frontend app the distinction is mostly organisational; for a published library it decides what consumers install. `peerDependencies` say the host app must provide it.", fu: ["npm install vs npm ci?", "What are peerDependencies?"], tags: ["npm"], prio: 1 }),

  /* ---------------- Level 2 ---------------- */
  q("m", "concept", "xss", "What is XSS and how do you prevent it in a React app?",
    "**Cross-site scripting**: attacker-controlled data is rendered as executable script (stored, reflected, or DOM-based). React **escapes** text in JSX by default; danger comes from `dangerouslySetInnerHTML`, `innerHTML`, `href=\"javascript:…\"`, and unvalidated third-party scripts. Defences: render data as text, **sanitise** HTML you must inject (DOMPurify), validate URLs, set a **Content-Security-Policy**, and keep tokens in `HttpOnly` cookies.",
    { src: "bank", ...B, code: `// safe: escaped text\n<p>{userComment}</p>\n// dangerous unless sanitised\n<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html) }} />\n// dangerous URL\n<a href={isHttpUrl(url) ? url : "#"}>link</a>`, trap: "\"React is safe from XSS\" is only true while you stay inside JSX text/attribute rendering.", fu: ["XSS vs CSRF?", "What does CSP do?"], tags: ["security", "xss"], prio: 1 }),

  q("m", "concept", "csrf", "What is CSRF and how is it prevented?",
    "**Cross-site request forgery**: a malicious site makes the user's browser send an authenticated request (cookies are attached automatically) to your site. Prevent with **`SameSite=Lax/Strict` cookies**, **CSRF tokens** (double-submit or synchroniser), checking `Origin`/`Referer`, and requiring custom headers. Bearer tokens kept in JS memory aren't sent automatically, so they aren't CSRF-prone (but are XSS-prone).",
    { src: "research", trap: "CSRF abuses automatic cookie sending; XSS abuses script execution. Different attacks, different defences.", tags: ["security", "csrf"] }),

  q("m", "concept", "cors-basics", "What is the same-origin policy and CORS?",
    "**Origin** = scheme + host + port. The same-origin policy stops a page from **reading** responses from a different origin. **CORS** lets a server relax this with headers (`Access-Control-Allow-Origin`, `-Methods`, `-Headers`, `-Credentials`); \"non-simple\" requests are preceded by a **preflight `OPTIONS`**. It is enforced by browsers only and is fixed on the server side.",
    { src: "bank", trap: "A CORS error often hides a server/network error; check the Network tab for the preflight status.", fu: ["Why does `Access-Control-Allow-Origin: *` not work with credentials?"], tags: ["cors", "security"], prio: 1 }),

  q("m", "concept", "web-workers", "What are Web Workers and when would you use one?",
    "Scripts running on a **background thread** with their own event loop, no DOM access, communicating via `postMessage` (structured clone, or transferable objects). Use them for CPU-heavy work (parsing, image processing, big sorts) so the UI thread stays responsive. Variants: dedicated, shared, and **service workers** (network proxy for offline/caching/push).",
    { ...P("JS 18 + 19"), ...B, code: `// main.js\nconst w = new Worker(new URL("./sum.js", import.meta.url));\nw.postMessage({ n: 1e9 });\nw.onmessage = (e) => console.log("result", e.data);\n// sum.js\nonmessage = ({ data }) => { let s = 0; for (let i = 0; i < data.n; i++) s += i; postMessage(s); };`, trap: "Messages are copied, not shared; pass large buffers as transferables.", fu: ["Service worker vs web worker?"], tags: ["workers", "performance"] }),

  q("m", "concept", "tree-shaking", "What is tree shaking, and what is a bundler or Babel for?",
    "**Tree shaking** removes unused exports from the final bundle; it relies on static **ES module** `import`/`export` and pure, side-effect-free modules (`\"sideEffects\": false`). A **bundler** (Vite/webpack/esbuild) resolves modules, transforms them and emits optimised files; **Babel** transpiles modern syntax (JSX, newer JS) for older targets; **polyfills** add missing runtime APIs.",
    { ...P("JS 55 + 56"), trap: "CommonJS (`require`) and barrel files that import everything can defeat tree shaking.", fu: ["Transpiling vs polyfilling?", "What does minification do?"], tags: ["build", "bundle"], prio: 1 }),

  q("m", "concept", "dom-class-style", "How do you add/remove classes and styles in the DOM?",
    "`element.classList.add / remove / toggle / contains` for classes; `element.style.prop = …` or `style.setProperty(\"--var\", v)` for inline styles; `getComputedStyle` to read resolved values. Prefer toggling a **class** over many inline writes, because it keeps styling in CSS and is cheaper to reason about.",
    { ...P("JS 22"), ...B, code: `btn.classList.toggle("active", isOn);\ncard.style.setProperty("--progress", pct + "%");\nconst w = getComputedStyle(card).width;`, trap: "Reading layout (`offsetWidth`) right after writing styles forces a synchronous reflow; batch reads then writes.", tags: ["dom"] }),

  q("m", "concept", "reflow-repaint", "What are reflow and repaint, and how do you avoid layout thrashing?",
    "**Reflow** (layout) recomputes geometry; **repaint** redraws pixels; **composite** layers (transform/opacity) is cheapest. Changing size/position triggers reflow; colour changes trigger repaint. **Layout thrashing** = interleaving DOM reads and writes in a loop, forcing repeated reflows. Batch reads then writes, animate `transform`/`opacity`, and use `requestAnimationFrame`.",
    { ...B, code: `// thrash\nitems.forEach((el) => { el.style.width = el.offsetWidth + 10 + "px"; });\n// batched\nconst w = items.map((el) => el.offsetWidth);\nitems.forEach((el, i) => { el.style.width = w[i] + 10 + "px"; });`, tags: ["rendering", "performance"] }),

  q("m", "concept", "principles", "Explain SOLID, DRY, KISS and YAGNI with frontend examples.",
    "**S**ingle responsibility: a component or hook does one job. **O**pen/closed: extend via props/composition, not edits. **L**iskov: variants stay substitutable (a `PrimaryButton` works wherever `Button` does). **I**nterface segregation: small props, don't force unused ones. **D**ependency inversion: depend on abstractions (inject the API client). **DRY**: extract repeated logic, but not prematurely. **KISS**: simplest thing that works. **YAGNI**: don't build what you don't need yet.",
    { ...P("JS 57"), hint: "Be ready with one concrete React example per principle.", trap: "Over-applying DRY creates wrong abstractions; duplicate twice, abstract on the third.", tags: ["design", "principles"] }),

  /* ---------------- Level 3 ---------------- */
  q("h", "concept", "a11y-basics", "What are the essentials of web accessibility (a11y) in React?",
    "Use **semantic HTML** first (`button`, `nav`, `label`), then ARIA only to fill gaps. Make everything **keyboard operable** with visible focus and logical order, label every form control, provide `alt` text, keep **contrast** ≥ 4.5:1, manage **focus** in modals/route changes, announce dynamic updates with `aria-live`, and respect `prefers-reduced-motion`. Test with keyboard-only and a screen reader, plus axe/Lighthouse.",
    { src: "research", ...B, code: `// bad: div as button\n<div onClick={save}>Save</div>\n// good\n<button type="button" onClick={save}>Save</button>\n<label htmlFor="email">Email</label><input id="email" type="email" />\n<p role="status" aria-live="polite">{message}</p>`, trap: "No ARIA is better than bad ARIA. `<div role=\"button\">` still needs keyboard handling you'd get free from `<button>`.", fu: ["How do you trap focus in a modal?", "What is a skip link?"], tags: ["a11y"], prio: 1 }),

  q("h", "concept", "web-vitals-basics", "What do LCP, INP and CLS measure, and how do you improve each?",
    "**LCP** (loading): when the largest content element renders. Improve with smaller/optimised images, preload the hero, faster server/CDN, less render-blocking JS/CSS. **INP** (responsiveness): latency of interactions. Break up long tasks, defer non-critical JS, avoid heavy handlers. **CLS** (stability): unexpected layout shifts. Reserve space for images/ads (width/height, `aspect-ratio`), avoid injecting content above existing content, and use font-display with size-adjust.",
    { src: "research", ver: "INP replaced FID as a Core Web Vital in March 2024.", fu: ["Lab vs field data?", "How would you find the LCP element?"], tags: ["web-vitals", "performance"], prio: 1 }),

  q("h", "concept", "critical-path", "What happens between typing a URL and seeing a page?",
    "DNS lookup → TCP + TLS handshake (or QUIC) → HTTP request → server response → browser **parses HTML** into the DOM, discovers CSS/JS/images, builds the **CSSOM**, combines into the **render tree**, runs **layout**, **paint** and **composite**. CSS blocks rendering; synchronous JS blocks parsing (use `defer`/`async`). Caching, CDN, compression and preloading shorten each step.",
    { src: "research", hint: "Walk through it in order; mention what blocks what.", trap: "`async` scripts run as soon as downloaded (any order); `defer` scripts run in order after parsing.", fu: ["`defer` vs `async`?", "What is the critical rendering path?"], tags: ["browser", "performance"] }),

  q("h", "concept", "csr-ssr-ssg", "CSR vs SSR vs SSG vs ISR: how do you choose?",
    "**CSR**: browser renders from JS (slow first paint, weak SEO, great interactivity). **SSR**: server renders HTML per request (fast first paint, SEO, needs hydration, server cost). **SSG**: pre-rendered at build (fastest, cacheable, stale until rebuild). **ISR**: SSG that regenerates pages in the background. With the Next.js App Router, **Server Components** render on the server with zero client JS while Client Components hydrate.",
    { ...P("React 28 + 29 + 30"), hint: "Pick per route by data freshness, SEO needs and interactivity.", trap: "Hydration mismatches happen when server and client output differ (dates, `Math.random`, `window` checks).", fu: ["What is hydration?", "Server vs Client Components?"], tags: ["rendering", "nextjs"], prio: 1 }),

  q("h", "concept", "git-basics", "Explain merge vs rebase, and how you resolve a conflict.",
    "**Merge** joins branches with a merge commit and keeps true history. **Rebase** replays your commits on top of another branch for a linear history (rewrites commits, so never rebase shared/public branches). Resolve conflicts by editing the marked sections (`<<<<<<<`, `=======`, `>>>>>>>`), staging, and continuing the merge/rebase. `git stash`, `cherry-pick` and `reflog` rescue most mistakes.",
    { src: "research", trap: "Force-pushing a rebased shared branch rewrites other people's history.", fu: ["`git reset` vs `git revert`?", "Squash merge vs merge commit?"], tags: ["git"] }),

  /* ---------------- Level 4 ---------------- */
  q("t", "concept", "eval-dom-security", "Why is eval() discouraged, and what are safer alternatives?",
    "`eval(string)` runs arbitrary code with the caller's scope: a **security risk** (injection), **hard to optimise** (engines can't reason about scope), and incompatible with a strict CSP. Use `JSON.parse` for data, `Function` only in very controlled cases, lookup tables/objects instead of dynamic code, and sandboxed iframes/workers if you truly must run untrusted code.",
    { ...P("JS 34"), code: `const data = JSON.parse(text);            // data → JSON.parse, never eval\nconst ops = { add: (a, b) => a + b };\nconst r = ops[name]?.(1, 2);              // dispatch table`, trap: "`new Function(str)` and `setTimeout(str)` are also eval-like.", tags: ["security"] }),

  q("t", "concept", "service-worker-cache", "How does a service worker enable offline support?",
    "A service worker is a programmable **network proxy** registered per scope. On `install` it can pre-cache the app shell; on `fetch` it decides per request: **cache-first** (static assets), **network-first** (fresh data), or **stale-while-revalidate**. It also enables push notifications and background sync. It runs only on **HTTPS** (or localhost) and has its own lifecycle (install → waiting → activate), so updates need careful versioning.",
    { src: "research", trap: "A broken service worker can pin users to an old bundle; always version caches and handle `skipWaiting`/`clients.claim` deliberately.", fu: ["How do you ship an update safely?", "What is a PWA?"], tags: ["pwa", "caching"] }),

  q("t", "design", "frontend-testing", "How do you test a React app: unit, integration and end-to-end?",
    "**Unit/component tests** (Vitest/Jest + React Testing Library) check behaviour through the DOM the way a user does (roles, text), not implementation details. **Integration tests** cover several components plus mocked network (MSW). **E2E** (Playwright/Cypress) cover critical flows in a real browser. Follow the pyramid: many fast unit tests, fewer integration, a few E2E; test behaviour, not internals.",
    { src: "bank", ...B, code: `test("adds a todo", async () => {\n  render(<Todos />);\n  await userEvent.type(screen.getByRole("textbox"), "buy milk");\n  await userEvent.click(screen.getByRole("button", { name: /add/i }));\n  expect(screen.getByText("buy milk")).toBeInTheDocument();\n});`, trap: "Querying by test id or CSS class couples tests to implementation; prefer role/label queries.", fu: ["How do you mock fetch? (MSW)", "What would you not unit test?"], tags: ["testing"], prio: 1 }),
];
