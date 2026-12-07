// Narration text helpers. Plain JS so scripts/verify-text.mjs can check them.

// `code`, **bold** and *italic*; captured tokens land at the odd indexes
const TOKEN = /(`[^`]+`|\*\*.+?\*\*|(?<![\w*])\*(?=[^\s*])[^*`]+(?<=[^\s*])\*(?![\w*]))/;
export const splitRich = (text) => text.split(TOKEN);

// Long answers become short paragraphs of a sentence or two, without cutting through `code` or **bold**.
export function paragraphs(text) {
  if (text.length < 220) return [text];
  const out = [];
  let cur = "";
  for (const s of text.split(/(?<=[.!?][")*]*)\s+(?=[A-Z`*("])/)) {
    cur = cur ? `${cur} ${s}` : s;
    const open = (cur.split("`").length - 1) % 2 || (cur.replace(/`[^`]*`/g, "").split("**").length - 1) % 2;
    if (!open && cur.length >= 120 && !/\b(?:e\.g|i\.e|vs)\.$/.test(cur)) { out.push(cur); cur = ""; }
  }
  if (cur) out.push(cur);
  return out;
}
