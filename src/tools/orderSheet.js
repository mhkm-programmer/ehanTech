// One picture that holds the whole order: every line of the text and every photo.
// Some phones drop the text when a photo is shared, and a customer may attach only
// one file; this sheet still tells the shop everything.

import { site } from "../data/site";
import { GREY, createPaper, paperFonts } from "./paper";
import { isArabic, t } from "../i18n";

export async function orderSheet(number, text, pictures) {
  await paperFonts();
  // Tall enough for everything; the rest is cut off at the end. Phones refuse canvases much over 3 m.
  const tall = Math.min(3000, 260 + Math.ceil(pictures.length / 2) * 160 + text.split("\n").reduce((n, l) => n + 8 * Math.ceil((l.length + 1) / 60), 0));
  const paper = createPaper({ size: [210, tall], k: 5, rtl: isArabic, margin: [12, 14, 0] });
  paper.text(t([`${site.shortName} order`, `طلب ${t(site.shortName)}`]), { pt: 18, weight: 700, color: "#8A1538" });
  paper.text(number, { pt: 11, color: GREY, ltr: true });
  paper.y += 3;
  paper.rule("#8A1538", { thick: 0.8 });
  paper.y += 5;

  // The first picture is the design and gets the full width; photos go two in a row.
  let row = null;
  pictures.forEach(({ canvas }, i) => {
    const wide = i === 0 || pictures.length === 2;
    const w = wide ? paper.inner : (paper.inner - 6) / 2;
    const h = Math.min((w * canvas.height) / canvas.width, wide ? 150 : 100);
    const second = !wide && row;
    const x = second ? paper.side + w + 6 : paper.side;
    const y = second ? row.y : paper.y;
    paper.image(canvas, x, y, w, h);
    if (second) { paper.y = Math.max(paper.y, y + h + 6); row = null; }
    else { paper.y = y + h + 6; row = wide ? null : { y }; }
  });
  text.split("\n").forEach((line) => {
    if (!line.trim()) { paper.y += 3; return; }
    const inside = line.startsWith("   ");
    paper.text(line.trim(), { pt: 12, weight: /^\d+\)/.test(line) ? 700 : 400, x: paper.side + (inside ? 5 : 0) });
  });

  const { canvas } = paper.pages[0];
  const out = document.createElement("canvas");
  out.width = canvas.width;
  out.height = Math.min(canvas.height, Math.ceil((paper.y + 10) * 5));
  const c = out.getContext("2d");
  c.drawImage(canvas, 0, 0);
  canvas.width = canvas.height = 0; // gives the memory back at once
  return out;
}
