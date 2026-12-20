// What was designed, in words: for the WhatsApp message and the printed sheets.

import { countsOf, howMany, products } from "./products";
import { kindName } from "./layers";
import { copiesOf, drawFlat } from "./render";
import { quotedItem } from "./documents";
import { startGrid } from "./grid";
import { t } from "../i18n";

const colorName = (list, value) => {
  const found = list.find(([c]) => c.toLowerCase() === value.toLowerCase());
  return found ? t(found[1]) : value;
};
/** Keeps sums and sizes in reading order inside Arabic text. */
export const ltr = (text) => `\u2066${text}\u2069`;
const oneSize = (l) => `${ltr([...l.size, ...(l.depth >= 20 ? [l.depth] : [])].join(" x "))} ${t(["cm", "سم"])}`;

/** "Drawers x 3, Open shelves x 2" */
const contents = (name, grid) => {
  const counts = new Map();
  for (const { type } of grid.cells) counts.set(type, (counts.get(type) || 0) + 1);
  return [...counts].map(([type, n]) => `${t(products[name].grid.find(([key]) => key === type)[1])} ${ltr(`x ${n}`)}`).join(t([", ", "، "]));
};

/** [label, value] pairs for a product. */
export const specsOf = (l) => {
  const p = products[l.name];
  const { across, up } = copiesOf(l);
  return [
    [t(["Size", "المقاس"]), oneSize(l)],
    [t(["Colour", "اللون"]), colorName(p.colors, l.color)],
    p.second && [t(p.second.label), colorName(p.second.colors, l.color2)],
    ...(p.choices || []).map(({ key, label, options }) => [t(label), t(options.find(([k]) => k === l[key])[1])]),
    l.grid && [t(["Columns x rows", "الأعمدة × الصفوف"]), ltr(`${l.grid.cols.length} x ${l.grid.rows.length}`)],
    l.grid && [t(["Contents", "المحتويات"]), contents(l.name, l.grid)],
    ...countsOf(l.name, l.style).map(({ key, label }) => [t(label), String(howMany(l, key, ...l.size))]),
    across * up > 1 && [t(["Arrangement", "الترتيب"]), t([`${across} side by side, ${up} high`, `${across} جنباً إلى جنب، ${up} فوق بعضها`])],
    [t(["Quantity", "الكمية"]), String(l.qty * across * up)],
    l.text && [t(["Text", "النص"]), l.text],
  ].filter(Boolean);
};

export const nameOf = (l) => `${t(products[l.name].label)}: ${t(kindName(l))}`;
export const describe = (l) => [nameOf(l), ...specsOf(l).map(([label, value]) => `${label}: ${value}`)].join("\n");

/** A designed product as a line of a quotation, with a small picture. */
export const designedItem = (l) => {
  const flat = drawFlat(products[l.name], ...l.size, l, 220);
  const picture = document.createElement("canvas");
  [picture.width, picture.height] = [220, 220];
  const c = picture.getContext("2d");
  c.fillStyle = "#FFFFFF";
  c.fillRect(0, 0, 220, 220);
  const k = Math.min(210 / flat.width, 210 / flat.height);
  c.drawImage(flat, (220 - flat.width * k) / 2, (220 - flat.height * k) / 2, flat.width * k, flat.height * k);
  const { across, up } = copiesOf(l);
  const quantity = t(["Quantity", "الكمية"]);
  return quotedItem(`product:${l.name}`, {
    name: nameOf(l),
    detail: specsOf(l).filter(([label]) => label !== quantity).map(([label, value]) => `${label}: ${value}`).join("\n"),
    qty: String(l.qty * across * up),
    area: (l.size[0] * l.size[1]) / 10000,
    picture: picture.toDataURL("image/jpeg", 0.85),
  });
};

/** The sizes of the columns and rows to write on a drawing, when there is more than one. */
export const gridToMeasure = (l) => {
  if (!products[l.name].grid) return null;
  const grid = l.grid || startGrid(l.name, l.style, ...l.size);
  return grid.cols.length + grid.rows.length > 2 ? grid : null;
};
