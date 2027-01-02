// The text of a job advert comes as web code from the employer. Only its words are taken, as plain
// blocks that we draw ourselves: { kind: "head" | "text" | "list", text } or { kind: "list", items }.

const clean = (s) => s.replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();

export const blocksOf = (html) => {
  // Some systems send their code written out as text (&lt;p&gt;), so it is opened first.
  const source = /&lt;\w/.test(html) ? new DOMParser().parseFromString(html, "text/html").body.textContent : html;
  const { body } = new DOMParser().parseFromString(source, "text/html");
  body.querySelectorAll("script, style, iframe, img, video, form").forEach((x) => x.remove());
  const blocks = [];
  // `joined`: this line follows the last one after a line break only, so it may be the rest of its sentence.
  const text = (words, strong, joined) => {
    const all = clean(words);
    if (!all || /^[-–—•*_.\s]+$/.test(all)) return;
    // Lines typed with a dot or dash in front are a list.
    const dot = /^[•·▪●○➢✓*\uE000-\uF8FF-]\s*(.+)/.exec(all);
    if (dot) { const last = blocks.at(-1); if (last?.kind === "list") last.items.push(dot[1]); else blocks.push({ kind: "list", items: [dot[1]] }); return; }
    const before = blocks.at(-1), open = before?.kind === "list" ? before.items.at(-1) : before?.kind === "text" ? before.text : "";
    if (joined && !strong && open.length > 60 && !/[.:;!?]$/.test(open)) { if (before.kind === "list") before.items[before.items.length - 1] += ` ${all}`; else before.text += ` ${all}`; return; }
    blocks.push({ kind: (strong && all.length < 90) || (all.length < 60 && /[A-Z]{3}/.test(all) && all === all.toUpperCase()) || (all.length < 70 && /:$/.test(all)) ? "head" : "text", text: all.replace(strong ? /:$/ : /$^/, "") });
  };
  let line = "", bold = true, broken = false;
  const flush = (soft = false) => { text(line, bold && line.trim().length < 90, broken); line = ""; bold = true; broken = soft; };
  const walk = (node, strong) => {
    for (const child of node.childNodes) {
      if (child.nodeType === 3) { if (child.data.trim()) { line += child.data; if (!strong) bold = false; } else line += " "; continue; }
      if (child.nodeType !== 1) continue;
      const tag = child.tagName;
      if (tag === "BR") flush(Boolean(line.trim()));
      else if (tag === "UL" || tag === "OL") { flush(); const items = [...child.querySelectorAll("li")].filter((li) => !li.querySelector("li")).map((li) => clean(li.textContent)).filter(Boolean); if (items.length) blocks.push({ kind: "list", items }); }
      else if (/^(P|DIV|H[1-6]|SECTION|ARTICLE|TR|LI|TABLE|TBODY)$/.test(tag)) { flush(); walk(child, strong || /^H/.test(tag)); flush(); }
      else walk(child, strong || /^(B|STRONG)$/.test(tag));
    }
  };
  walk(body, false);
  flush();
  return blocks;
};
