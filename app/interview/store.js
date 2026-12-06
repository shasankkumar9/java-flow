"use client";
import { useCallback, useEffect, useState } from "react";

// Bookmarks, per-question status ("m" mastered / "r" needs revision) and recently viewed ids, kept in this browser only.
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

export function useStore() {
  const [bm, setBm] = useState(() => new Set());
  const [st, setSt] = useState({});
  const [recent, setRecent] = useState([]);
  useEffect(() => { setBm(new Set(read("jif-bm", []))); setSt(read("jif-st", {})); setRecent(read("jif-recent", [])); }, []);

  const toggleBm = useCallback((id) => setBm((b) => { const n = new Set(b); n.has(id) ? n.delete(id) : n.add(id); write("jif-bm", [...n]); return n; }), []);
  // clicking the status a question already has clears it
  const setStatus = useCallback((id, s) => setSt((o) => { const n = { ...o }; if (!s || n[id] === s) delete n[id]; else n[id] = s; write("jif-st", n); return n; }), []);
  const visit = useCallback((id) => setRecent((r) => { if (r[0] === id) return r; const n = [id, ...r.filter((x) => x !== id)].slice(0, 12); write("jif-recent", n); return n; }), []);
  return { bm, st, recent, toggleBm, setStatus, visit };
}
