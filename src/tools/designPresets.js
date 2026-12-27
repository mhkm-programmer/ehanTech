// Ready designs of every product in the designer: each style in several colours, with other
// fronts, handles and glass. The customer takes one and goes on from there.

import { products } from "./products";
import { styleDefaults } from "./layers";

/** [{ key, style, label, values }] for a product, the styles taking turns. */
export const readyDesigns = (name) => {
  const p = products[name];
  const rounds = p.styles.length > 4 ? 4 : p.styles.length > 2 ? 5 : 6;
  const made = [];
  for (let n = 0; n < rounds; n += 1)
    p.styles.forEach(([style, label], i) => {
      const usual = styleDefaults(name, style).color;
      const colours = [p.colors.find(([c]) => c === usual) || [usual, null], ...p.colors.filter(([c]) => c !== usual)];
      if (n >= colours.length) return;
      // A different walk through the colours for each style, so no two rows look alike.
      const [color, colourName] = n ? colours[1 + ((n - 1) * 2 + i) % (colours.length - 1)] : colours[0];
      if (made.some((m) => m.style === style && m.values.color === color)) return;
      const values = { color };
      if (p.second) values.color2 = p.second.colors[(n + i) % p.second.colors.length][0];
      for (const { key, options } of p.choices || []) if (["fronts", "grip", "handle", "glass", "rail"].includes(key)) values[key] = options[(n * (key === "grip" ? 2 : 1) + (key === "fronts" ? 0 : i)) % options.length][0];
      if (values.handle === "none" && values.grip !== "push") values.handle = "gold";
      made.push({ key: `${style} ${color}`, style, label: colourName ? [`${label[0]}, ${colourName[0].toLowerCase()}`, `${label[1]}، ${colourName[1]}`] : label, values });
    });
  return made;
};
