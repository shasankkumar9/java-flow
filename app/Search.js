export default function SearchBox({ value, onChange, big }) {
  return (
    <label className={big ? "search big" : "search"}>
      <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.7" /><path d="M13 13l4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
      <span className="sr-only">Search lessons and questions</span>
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} name="q" autoComplete="off" placeholder={big ? "Search lessons, questions, code…" : "Search…"} spellCheck={false} />
    </label>
  );
}
