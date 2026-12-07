"use client";
import { useEffect, useRef } from "react";
import { TW, rowNx, shrink } from "./scene";

const HEAD = 34, ROW = 28;

/* ---------- renderer ---------- */

function Node({ n, fresh }) {
  const cls = `node c-${n.color} ${n.state || ""} ${fresh ? "fresh" : ""}`;
  return (
    <g className={cls} style={{ transform: `translate(${n.x}px, ${n.y}px)` }}>
      <rect className="node-bg" width={n.w} height={n.h} rx="10" />
      {n.label ? (
        <text className={`node-label ${n.mono ? "mono" : ""}`} transform={`translate(${n.w / 2} ${n.h / 2}) scale(${shrink(n.label, n.mono ? 8.4 : 7.6, n.w - 10)})`} textAnchor="middle" dominantBaseline="central">{n.label}</text>
      ) : (
        <>
          <text className={`node-title ${n.mono ? "mono" : ""}`} transform={`translate(14 22) scale(${shrink(n.title, n.mono ? TW.titleMono : TW.title, n.w - 28 - (n.sub ? 14 + n.sub.length * TW.sub : 0))})`}>{n.title}</text>
          {n.sub && <text className="node-sub" x={n.w - 14} y="22" textAnchor="end">{n.sub}</text>}
          {n.note && <text className="node-note" transform={`translate(14 42) scale(${shrink(n.note, TW.note, n.w - 28)})`}>{n.note}</text>}
        </>
      )}
      {n.kind === "array" && (
        <>
          {Array.from({ length: n.cap }, (_, i) => (
            <g key={i} transform={`translate(${12 + i * n.cw} 36)`} className={n.hot === i ? "slot-g hot" : "slot-g"}>
              <rect className="slot" width={n.cw - 6} height="42" rx="7" />
              <text className="slot-idx" x={(n.cw - 6) / 2} y="60" textAnchor="middle">{i}</text>
            </g>
          ))}
          {n.size != null && (
            // the boundary between used and free slots; glides when size changes
            <g className="size-mark" style={{ transform: `translateX(${9 + n.size * n.cw}px)` }}>
              <line x1="0" x2="0" y1="30" y2="86" />
              <text x="0" y="112" textAnchor="middle">size {n.size}</text>
            </g>
          )}
        </>
      )}
      {n.rows?.map((r, i, rows) => {
        const y = (n.note ? HEAD + 22 : HEAD) + i * ROW;
        // long type names (ArithmeticException) push the name column right
        const nx = rowNx(rows);
        const vW = r.v != null && !r.ref ? 16 + String(r.v).length * TW.value : 0;
        // a row wider than its box is compressed as one unit (key, name and value keep their order) instead of spilling out
        const f = Math.max(0.7, Math.min(1, (n.w - 8) / (nx + String(r.n || "").length * TW.name + vW + 22)));
        const W = n.w / f;
        return (
          <g key={i} transform={`translate(0 ${y})`} className={`row${r.hot ? " hot" : ""}${r.dim ? " dim" : ""}`}>
            {r.hot && <rect className="row-hot" x="4" y="1" width={n.w - 8} height={ROW - 2} rx="6" />}
            <line className="row-rule" x1="10" x2={n.w - 10} y1="0" y2="0" />
            <g transform={f < 1 ? `translate(0 ${ROW / 2}) scale(${f}) translate(0 ${-ROW / 2})` : undefined}>
              <text className="row-type mono" x="14" y={ROW / 2} dominantBaseline="central">{r.k}</text>
              <text className="row-name mono" x={nx} y={ROW / 2} dominantBaseline="central">{r.n}</text>
              {!r.ref && r.v != null && <text className="row-value mono" x={W - 22} y={ROW / 2} textAnchor="end" dominantBaseline="central">{r.v}</text>}
            </g>
            {r.ref && <circle className="row-port" cx={(r.portLeft ?? n.portLeft) ? 0 : n.w} cy={ROW / 2} r="5" />}
          </g>
        );
      })}
    </g>
  );
}

// `frame` is the largest size any step of the lesson needs, so the drawing never rescales or spills between steps.
export function Figure({ scene, label, frame }) {
  const seen = useRef(null);
  const fresh = (id) => seen.current !== null && !seen.current.has(id);
  useEffect(() => {
    seen.current = new Set([...scene.regions.map((r) => r.id), ...scene.nodes.map((n) => n.id), ...scene.edges.map((e) => e.id)]);
  });
  return (
    <svg className="figure" viewBox={`0 0 ${frame.w} ${frame.h}`} style={{ maxWidth: frame.w * 1.3, maxHeight: frame.h * 1.3 }} role="img" aria-label={label}>
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="context-stroke" />
        </marker>
      </defs>
      {scene.regions.map((r) => (
        <g key={r.id} className={`region c-${r.color} ${r.state || ""} ${fresh(r.id) ? "fresh" : ""}`} style={{ transform: `translate(${r.x}px, ${r.y}px)` }}>
          <rect width={r.w} height={r.h} rx="14" style={{ height: r.h }} />
          <text className="region-label" x="14" y="24">{r.label}</text>
          {r.sub && <text className="region-sub" x={r.w - 14} y="24" textAnchor="end">{r.sub}</text>}
        </g>
      ))}
      {scene.edges.filter((e) => !e.over).map((e) => {
        const isNew = fresh(e.id);
        return (
          <g key={e.id} className={`edge c-${e.color} ${e.dim ? "dim" : ""} ${isNew ? "fresh" : ""} ${e.alt ? "alt" : ""}`}>
            <path d={e.d} style={{ d: `path("${e.d}")` }} markerEnd="url(#arrow)" />
          </g>
        );
      })}
      {scene.nodes.map((n) => <Node key={n.id} n={n} fresh={fresh(n.id)} />)}
      {scene.edges.map((e) => (
        <g key={e.id} className={`edge c-${e.color} ${e.dim ? "dim" : ""}`}>
          {e.over && <path d={e.d} style={{ d: `path("${e.d}")` }} markerEnd="url(#arrow)" />}
          {(e.flow ?? fresh(e.id)) && !e.dim && <circle className="flow-dot" r="4" style={{ offsetPath: `path("${e.d}")` }} />}
          {e.label && (
            <g className="edge-label" style={{ transform: `translate(${e.mid[0]}px, ${e.mid[1]}px)` }}>
              <rect x={-(e.label.length * 3.6 + 9)} y="-10" width={e.label.length * 7.2 + 18} height="20" rx="10" />
              <text textAnchor="middle" dominantBaseline="central">{e.label}</text>
            </g>
          )}
        </g>
      ))}
    </svg>
  );
}
