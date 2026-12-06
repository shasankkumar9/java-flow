"use client";

const Icon = ({ d }) => <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>;

// bookmark / mastered / needs revision for one question, shared by the walkthrough and revision mode
export function Actions({ id, store }) {
  const bm = store.bm.has(id), s = store.st[id];
  return (
    <div className="qactions" role="group" aria-label="Track this question">
      <button className="mini-btn" aria-pressed={bm} onClick={() => store.toggleBm(id)} title="Bookmark (B)">
        <Icon d="M5.5 3h9v14L10 13.5 5.5 17z" />{bm ? "Bookmarked" : "Bookmark"}
      </button>
      <button className="mini-btn ok" aria-pressed={s === "m"} onClick={() => store.setStatus(id, "m")} title="Mastered (M)">
        <Icon d="M4.5 10.5l3.5 3.5 7.5-8" />Mastered
      </button>
      <button className="mini-btn warn" aria-pressed={s === "r"} onClick={() => store.setStatus(id, "r")} title="Needs revision (R)">
        <Icon d="M4 10a6 6 0 1 0 2-4.5M4 3.5V6h2.5" />Needs revision
      </button>
    </div>
  );
}
