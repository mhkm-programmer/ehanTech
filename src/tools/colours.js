// Sums with colours for the Colour Finder: codes, colours that go together, the main colours of a photo.

export const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const toHex = (rgb) => `#${rgb.map((n) => Math.round(Math.min(Math.max(n, 0), 255)).toString(16).padStart(2, "0")).join("").toUpperCase()}`;
export const toHsl = ([r, g, b]) => {
  [r, g, b] = [r / 255, g / 255, b / 255];
  const [top, low] = [Math.max(r, g, b), Math.min(r, g, b)];
  const [l, d] = [(top + low) / 2, top - low];
  if (!d) return [0, 0, l];
  const h = top === r ? ((g - b) / d + 6) % 6 : top === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, d / (1 - Math.abs(2 * l - 1)), l];
};
export const fromHsl = ([h, s, l]) => {
  h = ((h % 360) + 360) % 360;
  [s, l] = [s, l].map((n) => Math.min(Math.max(n, 0), 1));
  const f = (n) => { const k = (n + h / 30) % 12; return (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255; };
  return [f(0), f(8), f(4)];
};
/** A usual print mix. A press or a printer may need another one. */
export const toCmyk = (rgb) => { const [r, g, b] = rgb.map((n) => n / 255); const k = 1 - Math.max(r, g, b); return k >= 1 ? [0, 0, 0, 100] : [...[r, g, b].map((n) => Math.round(((1 - n - k) / (1 - k)) * 100)), Math.round(k * 100)]; };
const lab = (rgb) => {
  const [r, g, b] = rgb.map((n) => { n /= 255; return n > 0.04045 ? ((n + 0.055) / 1.055) ** 2.4 : n / 12.92; });
  const f = (n) => (n > 0.008856 ? Math.cbrt(n) : 7.787 * n + 16 / 116);
  const [x, y, z] = [f((r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047), f(r * 0.2126 + g * 0.7152 + b * 0.0722), f((r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883)];
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
};
export const apart = (a, b) => { const [p, q] = [lab(a), lab(b)]; return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };

/** Common RAL Classic shades as they look on a screen: [number, name, colour]. */
const ral = "1001 Beige D0B084|1013 Oyster white E3D9C6|1014 Ivory DDC49A|1015 Light ivory E6D2B5|1019 Grey beige A48F7A|1021 Rapeseed yellow EEC900|1023 Traffic yellow F0CA00|2004 Pure orange E75B12|3000 Flame red A72920|3003 Ruby red 861A22|3005 Wine red 59191F|3020 Traffic red BB1E10|4005 Blue lilac 76689A|5002 Ultramarine blue 00387B|5005 Signal blue 005387|5010 Gentian blue 004F7C|5011 Steel blue 1A2B3C|5014 Pigeon blue 637D96|5015 Sky blue 007CB0|5018 Turquoise blue 058B8C|5024 Pastel blue 6093AC|6003 Olive green 50533C|6005 Moss green 114232|6011 Reseda green 6C7C59|6018 Yellow green 48A43F|6019 Pastel green B7D9B1|6021 Pale green 89AC76|6029 Mint green 006F3D|7001 Silver grey 8C969D|7006 Beige grey 756F61|7016 Anthracite grey 383E42|7021 Black grey 2F3234|7030 Stone grey 929086|7032 Pebble grey B5B0A1|7035 Light grey C5C7C4|7038 Agate grey B0B0A9|7040 Window grey 989EA1|7044 Silk grey B7B3A8|7047 Telegrey C7C7C7|8003 Clay brown 7E4B27|8011 Nut brown 5A3826|8014 Sepia brown 49392D|8017 Chocolate brown 442F29|8019 Grey brown 3D3635|8022 Black brown 1A1719|9001 Cream E9E0D2|9002 Grey white D6D5CB|9003 Signal white ECECE7|9005 Jet black 0E0E10|9006 White aluminium A1A1A0|9007 Grey aluminium 878581|9010 Pure white F1EDE1|9016 Traffic white F1F1EA".split("|").map((s) => { const parts = s.split(" "); return [parts[0], parts.slice(1, -1).join(" "), `#${parts.at(-1)}`]; });
export const nearRal = (hex) => { const at = toRgb(hex); return ral.map((r) => [...r, apart(at, toRgb(r[2]))]).sort((a, b) => a[3] - b[3])[0]; };

/** Colours that go with one: [name, [colours]]. */
export const matches = (hex) => {
  const [h, s, l] = toHsl(toRgb(hex));
  const make = (...list) => list.map(([dh, ds, dl]) => toHex(fromHsl([h + dh, ds, dl])));
  const soft = Math.min(s, 0.45);
  return [
    [["Lighter and darker", "أفتح وأغمق"], make([0, s, Math.min(l + 0.36, 0.96)], [0, s, Math.min(l + 0.18, 0.92)], [0, s, l], [0, s, Math.max(l - 0.15, 0.1)], [0, s, Math.max(l - 0.28, 0.05)])],
    [["Calm neighbours", "ألوان متجاورة هادئة"], make([-40, soft, 0.72], [-20, soft, 0.6], [0, s, l], [20, soft, 0.6], [40, soft, 0.72])],
    [["Strong contrast", "تباين قوي"], make([0, s, l], [0, soft, 0.9], [180, Math.max(soft, 0.3), 0.42], [180, soft * 0.6, 0.88], [0, 0.05, 0.16])],
    [["Three colours", "ثلاثة ألوان"], make([0, s, l], [120, soft, 0.5], [240, soft, 0.5], [0, 0.12, 0.94], [0, 0.08, 0.2])],
  ];
};
/** A room in one colour: wall, second wall, door, floor and fabric. */
export const roomOf = (hex, style) => {
  const [h, s] = toHsl(toRgb(hex));
  const of = (dh, ds, dl) => toHex(fromHsl([h + dh, ds, dl]));
  const low = Math.min(s, 0.35);
  return {
    light: { wall: of(0, low * 0.5, 0.93), second: of(0, low, 0.8), door: "#F3F1EB", floor: "#CDB592", sofa: hex, curtain: of(0, low * 0.6, 0.87) },
    warm: { wall: of(0, low * 0.8, 0.86), second: hex, door: "#8A5A34", floor: "#B98A5A", sofa: "#E9E0D2", curtain: "#D9C7A8" },
    dark: { wall: of(0, low, 0.3), second: of(0, low, 0.22), door: "#2B2A2C", floor: "#77543A", sofa: hex, curtain: of(0, low * 0.5, 0.55) },
    bold: { wall: "#F4F1EA", second: hex, door: "#2B2A2C", floor: "#A9A198", sofa: of(180, Math.max(low, 0.25), 0.42), curtain: "#FFFFFF" },
  }[style];
};

/** The main colours of a photo, the most of them first, by grouping its pixels. */
export const mainColours = (canvas, count = 8) => {
  const small = Object.assign(document.createElement("canvas"), { width: 90, height: 90 });
  const c = small.getContext("2d", { willReadFrequently: true });
  c.drawImage(canvas, 0, 0, 90, 90);
  const { data } = c.getImageData(0, 0, 90, 90);
  const points = [];
  for (let i = 0; i < data.length; i += 8) if (data[i + 3] > 128) { const rgb = [data[i], data[i + 1], data[i + 2]]; points.push({ rgb, lab: lab(rgb) }); }
  if (!points.length) return [];
  const gap = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 * 1.6 + (a[2] - b[2]) ** 2 * 1.6;
  // Each start is the pixel furthest from those before it, so small strong colours are found too.
  let hearts = [points[points.length >> 1].lab];
  while (hearts.length < count) { let best = [0, null]; for (const p of points) { const d = Math.min(...hearts.map((q) => gap(p.lab, q))); if (d > best[0]) best = [d, p.lab]; } if (best[0] < 60) break; hearts.push(best[1]); }
  let groups = [];
  for (let n = 0; n < 9; n += 1) {
    groups = hearts.map(() => []);
    for (const p of points) { let best = 0; hearts.forEach((q, i) => { if (gap(p.lab, q) < gap(p.lab, hearts[best])) best = i; }); groups[best].push(p); }
    hearts = groups.map((g, i) => (g.length ? [0, 1, 2].map((k) => g.reduce((s, p) => s + p.lab[k], 0) / g.length) : hearts[i]));
  }
  return groups.filter((g) => g.length > points.length * 0.004).sort((a, b) => b.length - a.length).map((g) => ({ hex: toHex([0, 1, 2].map((k) => g.reduce((s, p) => s + p.rgb[k], 0) / g.length)), share: g.length / points.length }));
};
