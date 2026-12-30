// Ready designs for printed products. Each is made of the ordinary layers of designLayers.js,
// so the customer can change, move or remove every single piece. A design is a list of sides:
// { paper: colour or "", layers }. Layers with a `role` show the customer's own details.

import { extent, newLayer, spread } from "./designLayers";
import { addTemplates } from "./printTemplatesMore";
import { isArabic, t } from "../i18n";

/** [key, name, main colour, second colour, words, paper] */
export const palettes = [
  ["maroon", ["Maroon and gold", "عنابي وذهبي"], "#8A1538", "#C8A464", "#1F1D24", "#FFFFFF"], ["navy", ["Navy and sky", "كحلي وسماوي"], "#17305C", "#4FA3D1", "#1B2433", "#FFFFFF"],
  ["black", ["Black and gold", "أسود وذهبي"], "#1D1C20", "#D0A74A", "#1D1C20", "#FFFFFF"], ["green", ["Green and cream", "أخضر وكريمي"], "#1F5A44", "#D9B779", "#1C2B25", "#FBF8F1"],
  ["blue", ["Bright blue", "أزرق زاهٍ"], "#1565C0", "#FFB300", "#14202E", "#FFFFFF"], ["red", ["Red and black", "أحمر وأسود"], "#C62828", "#222222", "#222222", "#FFFFFF"],
  ["teal", ["Teal and coral", "فيروزي ومرجاني"], "#0F766E", "#F2785C", "#17302E", "#FFFFFF"], ["purple", ["Purple and pink", "بنفسجي ووردي"], "#5B2A86", "#E58FB1", "#2A1B38", "#FFFFFF"],
  ["sand", ["Sand and brown", "رملي وبني"], "#7A5636", "#D8B98A", "#3A2A1C", "#FBF5EA"], ["pink", ["Rose and plum", "وردي وخوخي"], "#A23B66", "#F2B8C6", "#3A1A28", "#FFF8F9"], ["orange", ["Orange and charcoal", "برتقالي وفحمي"], "#D9541E", "#2F3437", "#2B2320", "#FFFFFF"], ["olive", ["Olive and sand", "زيتوني ورملي"], "#5B6236", "#D9C9A3", "#2C2F1C", "#FBF9F1"],
  ["sky", ["Sky and white", "سماوي وأبيض"], "#0B7FAB", "#A9DCEF", "#15303B", "#FFFFFF"], ["coffee", ["Coffee and cream", "قهوة وكريمي"], "#4B2E20", "#E3C9A0", "#2E1D14", "#FFFBF4"], ["mint", ["Mint and navy", "نعناعي وكحلي"], "#1E3A5F", "#7FD1B9", "#182636", "#FFFFFF"], ["grey", ["Grey, plain", "رمادي بسيط"], "#3F474F", "#9AA5AF", "#22272B", "#FFFFFF"],
];

const canvasOf = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
/** A round mark with the first letters of the name, until the customer puts a logo there. */
export const monogram = (name, back, ink) => {
  const canvas = canvasOf(400, 400);
  const c = canvas.getContext("2d");
  const letters = (name.trim().split(/\s+/).slice(0, 2).map((w) => [...w][0]).join("") || "A").toUpperCase();
  c.fillStyle = back;
  c.beginPath();
  c.arc(200, 200, 198, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = ink;
  c.lineWidth = 8;
  c.beginPath();
  c.arc(200, 200, 172, 0, Math.PI * 2);
  c.stroke();
  c.fillStyle = ink;
  c.font = `700 ${letters.length > 1 ? 150 : 200}px "Readex Pro", system-ui, sans-serif`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(letters, 200, 210);
  return canvas;
};
/** The place of a photo that has not been added yet. */
export const photoPlace = (ratio, n = 0) => {
  const [w, h] = [600, Math.max(Math.round(600 * ratio), 2)];
  const canvas = canvasOf(w, h);
  const c = canvas.getContext("2d");
  const tint = [["#CFD9E2", "#A9BCCB"], ["#E6D9C6", "#CDB694"], ["#D5E0D2", "#AFC4AA"], ["#E5D3D9", "#CBA8B4"]][n % 4];
  const fade = c.createLinearGradient(0, 0, 0, h);
  fade.addColorStop(0, tint[0]);
  fade.addColorStop(1, tint[1]);
  c.fillStyle = fade;
  c.fillRect(0, 0, w, h);
  const s = Math.min(w, h);
  c.fillStyle = "rgba(255,255,255,.75)";
  c.beginPath();
  c.moveTo(w / 2 - s * 0.3, h / 2 + s * 0.2);
  c.lineTo(w / 2 - s * 0.08, h / 2 - s * 0.1);
  c.lineTo(w / 2 + s * 0.05, h / 2 + s * 0.07);
  c.lineTo(w / 2 + s * 0.13, h / 2 - s * 0.02);
  c.lineTo(w / 2 + s * 0.3, h / 2 + s * 0.2);
  c.fill();
  c.beginPath();
  c.arc(w / 2 + s * 0.13, h / 2 - s * 0.17, s * 0.05, 0, Math.PI * 2);
  c.fill();
  return canvas;
};

/** Places things by their share of the page: 0 is its left or top edge, 1 the right or bottom one. */
const pen = (aspect, info, [, , main, second, ink, paper]) => {
  const [sx, sy] = spread(aspect);
  const [W, H] = [400 * sx, 400 * sy];
  const layers = [];
  const add = (l) => { layers.push(l); return p; };
  const start = isArabic ? "right" : "left";
  const p = {
    W, H, main, second, ink, paper, layers, info, aspect,
    /** The side reading starts from, as a share of the page. */
    x: (share) => (isArabic ? 1 - share : share),
    box: (x, y, w, h, colour, more = {}) => add(newLayer("shape", { shape: "box", colour, size: w * W, ratio: (h * H) / (w * W), x: (isArabic && !more.fixed ? 1 - x - w / 2 : x + w / 2) * 400, y: (y + h / 2) * 400, ...more })),
    round: (x, y, d, colour, more = {}) => add(newLayer("shape", { shape: "circle", colour, size: d * 400, ratio: 1, x: (isArabic && !more.fixed ? 1 - x : x) * 400, y: y * 400, ...more })),
    /** Any shape of designLayers.js, by its middle. With `square`, `w` is a share of the shorter side and it is as high as wide. */
    shape: (shape, x, y, w, h, colour, { square, fixed, long, ...more } = {}) => add(newLayer("shape", { shape, colour, size: square ? w * 400 : long ? w * H : w * W, ratio: square ? 1 : long ? (h * W) / (w * H) : (h * H) / (w * W), x: (isArabic && !fixed && x !== 0.5 ? 1 - x : x) * 400, y: y * 400, ...(isArabic && shape === "teeth" && !long && { turn: 180 }), ...more })),
    /** A bar right across the page at an angle; `thick` is a share of the shorter side. */
    bar: (x, y, thick, turn, colour) => add(newLayer("shape", { shape: "box", colour, size: (W + H) * 1.6, ratio: (thick * 400) / ((W + H) * 1.6), turn: (isArabic ? 1 : -1) * (90 - turn), x: (isArabic ? 1 - x : x) * 400, y: y * 400 })),
    /** Words no wider than `max` of the page. `at` is "centre", "start" or "end". */
    text: (text, x, y, size, colour, { at = "centre", max = 0.9, ...more } = {}) => {
      const l = newLayer("text", { text, colour, size, font: "plain", bold: false, back: "", ...more });
      const wide = () => extent(l)[0];
      while (wide() > max * W && l.size > 5) l.size *= 0.95;
      const px = (isArabic ? 1 - x : x) * W;
      const side = at === "centre" ? "" : (at === "start") === (start === "left") ? "left" : "right";
      l.x = ((px + (side === "left" ? wide() / 2 : side === "right" ? -wide() / 2 : 0)) / W) * 400;
      l.y = y * 400;
      if (side) l.side = side;
      return add(l);
    },
    name: (x, y, size, colour, more) => p.text(info.name, x, y, size, colour, { bold: true, role: "name", ...more }),
    line: (x, y, size, colour, more) => p.text(info.line, x, y, size, colour, { role: "line", ...more }),
    phone: (x, y, size, colour, more) => p.text(info.phone, x, y, size, colour, { role: "phone", ...more }),
    more: (x, y, size, colour, more) => p.text(info.more, x, y, size, colour, { role: "more", ...more }),
    logo: (x, y, d, back = main, mark = second) => { const image = info.logo || monogram(info.name, back, mark); const k = image.height / image.width; return add(newLayer("picture", { image, ratio: k, size: k > 1 ? (d * 400) / k : d * 400, mask: "none", role: "logo", back, mark, x: (isArabic ? 1 - x : x) * 400, y: y * 400 })); },
    photo: (x, y, w, h, n = 0, more = {}) => { const ratio = (h * H) / (w * W); return add(newLayer("picture", { image: photoPlace(ratio, n), ratio, size: w * W, mask: "none", slot: true, sample: true, role: "photo", x: (isArabic ? 1 - x - w / 2 : x + w / 2) * 400, y: (y + h / 2) * 400, ...more })); },
    arc: (text, d, letter, colour, more) => add(newLayer("arc", { text, size: d * 400, letter, colour, font: "plain", bold: true, ...more })),
    side: (colour = paper) => ({ paper: colour, layers }),
  };
  return p;
};

const back = (P, colour) => { const p = P(); return p.logo(0.5, 0.38, 0.42, p.second, p.main).name(0.5, 0.78, 40, "#FFFFFF", { max: 0.8 }).side(colour || p.main); };
const lines = (p, x, y, w, n, gap, colour = "#C9CDD2") => { for (let i = 0; i < n; i += 1) p.box(x, y + i * gap, w, 0.0025, colour); return p; };
const say = (en, ar) => t([en, ar]);

/** family: [[key, name, (P, format) => sides]]. P() starts a new side. */
const made = {
  card: [
    ["band", ["Side band", "شريط جانبي"], (P) => { const p = P(); return [p.box(0, 0, 0.32, 1, p.main).logo(0.16, 0.5, 0.42, p.second, p.main).name(0.38, 0.3, 48, p.ink, { at: "start", max: 0.57 }).line(0.38, 0.46, 26, p.main, { at: "start", max: 0.57 }).box(0.38, 0.56, 0.12, 0.012, p.second).phone(0.38, 0.69, 26, p.ink, { at: "start", max: 0.57 }).more(0.38, 0.82, 22, p.ink, { at: "start", max: 0.57 }).side(), back(P)]; }],
    ["centre", ["In the middle", "في الوسط"], (P) => { const p = P(); return [p.box(0, 0.94, 1, 0.06, p.main).logo(0.5, 0.24, 0.3).name(0.5, 0.52, 46, p.ink).line(0.5, 0.66, 25, p.main).phone(0.5, 0.79, 24, p.ink).side(), back(P)]; }],
    ["dark", ["Dark", "داكنة"], (P) => { const p = P(); return [p.box(0.04, 0.06, 0.92, 0.88, p.second, { hollow: true }).logo(0.8, 0.5, 0.42, p.second, p.main).name(0.1, 0.3, 46, "#FFFFFF", { at: "start", max: 0.5 }).line(0.1, 0.45, 25, p.second, { at: "start", max: 0.5 }).phone(0.1, 0.66, 25, "#FFFFFF", { at: "start", max: 0.5 }).more(0.1, 0.79, 21, "#FFFFFF", { at: "start", max: 0.5 }).side(p.main), (() => { const q = P(); return q.logo(0.5, 0.5, 0.6).side(); })()]; }],
    ["corner", ["Round corner", "زاوية دائرية"], (P) => { const p = P(); return [p.round(1, 0, 1.5, p.main).round(1, 0, 1.15, p.second).logo(0.87, 0.24, 0.34, "#FFFFFF", p.main).name(0.07, 0.3, 48, p.ink, { at: "start", max: 0.55 }).line(0.07, 0.45, 25, p.main, { at: "start", max: 0.55 }).phone(0.07, 0.72, 25, p.ink, { at: "start", max: 0.8 }).more(0.07, 0.85, 21, p.ink, { at: "start", max: 0.86 }).side(), back(P)]; }],
  ],
  letter: [
    ["top", ["Line at the top", "خط علوي"], (P) => { const p = P(); return [p.logo(0.12, 0.08, 0.17).name(0.23, 0.065, 27, p.main, { at: "start", max: 0.7 }).line(0.23, 0.095, 13, p.ink, { at: "start", max: 0.7 }).box(0.06, 0.135, 0.88, 0.003, p.main).box(0, 0.955, 1, 0.045, p.main).phone(0.06, 0.977, 12, "#FFFFFF", { at: "start", max: 0.35 }).more(0.94, 0.977, 12, "#FFFFFF", { at: "end", max: 0.55 }).side()]; }],
    ["block", ["Colour block", "كتلة لونية"], (P) => { const p = P(); return [p.box(0, 0, 1, 0.13, p.main).box(0, 0.13, 1, 0.008, p.second).logo(0.88, 0.065, 0.16, p.second, p.main).name(0.06, 0.05, 28, "#FFFFFF", { at: "start", max: 0.7 }).line(0.06, 0.088, 13, "#FFFFFF", { at: "start", max: 0.7 }).box(0.06, 0.94, 0.88, 0.002, p.main).phone(0.5, 0.957, 12, p.ink).more(0.5, 0.977, 11, p.ink).side()]; }],
    ["side", ["Side strip", "شريط جانبي"], (P) => { const p = P(); return [p.box(0, 0, 0.05, 1, p.main).box(0.05, 0, 0.008, 1, p.second).logo(0.5, 0.075, 0.18).name(0.5, 0.135, 24, p.main).phone(0.5, 0.95, 12, p.ink).more(0.5, 0.97, 11, p.ink).side()]; }],
  ],
  envelope: [
    ["start", ["Name at the side", "الاسم في الجانب"], (P) => { const p = P(); return [p.logo(0.09, 0.2, 0.25).name(0.18, 0.15, 30, p.main, { at: "start", max: 0.5 }).more(0.18, 0.26, 17, p.ink, { at: "start", max: 0.5 }).box(0, 0.95, 1, 0.05, p.main).box(0, 0.93, 1, 0.02, p.second).side()]; }],
    ["low", ["Name below", "الاسم في الأسفل"], (P) => { const p = P(); return [p.box(0, 0.76, 1, 0.24, p.main).logo(0.08, 0.88, 0.18, p.second, p.main).name(0.15, 0.85, 26, "#FFFFFF", { at: "start", max: 0.5 }).phone(0.15, 0.94, 15, "#FFFFFF", { at: "start", max: 0.4 }).more(0.96, 0.88, 15, "#FFFFFF", { at: "end", max: 0.4 }).side()]; }],
  ],
  stamp: [
    ["round", ["Star in the middle", "نجمة في الوسط"], (P, f) => { const p = P(); const ink = "#1D3E9C"; const text = p.info; if (!["Rectangle", "Square"].includes(f.shape)) return [p.round(0.5, 0.5, 0.97, ink, { hollow: true, ratio: f.aspect > 1.1 ? 1 : 1, size: f.aspect > 1.1 ? 390 * f.aspect : 388, ...(f.aspect > 1.1 && { ratio: 1 / f.aspect }) }).round(0.5, 0.5, 0.56, ink, { hollow: true }).arc(text.name.toUpperCase(), 0.88, 38, ink, { role: "name" }).arc(text.line.toUpperCase(), 0.88, 27, ink, { role: "line", low: true }).text("★", 0.5, 0.5, 90, ink).side("")]; return [p.box(0.01, 0.02, 0.98, 0.96, ink, { hollow: true }).box(0.03, 0.06, 0.94, 0.88, ink, { hollow: true }).name(0.5, 0.3, 60, ink, { max: 0.86 }).box(0.1, 0.47, 0.8, 0.012, ink).line(0.5, 0.6, 36, ink, { max: 0.86 }).phone(0.5, 0.78, 32, ink, { max: 0.86 }).side("")]; }],
    ["plain", ["Words in the middle", "كلمات في الوسط"], (P, f) => { const p = P(); const ink = "#1D3E9C"; const round = !["Rectangle", "Square"].includes(f.shape); (round ? p.round(0.5, 0.5, 0.97, ink, { hollow: true, ...(f.aspect > 1.1 && { size: 390 * f.aspect, ratio: 1 / f.aspect }) }) : p.box(0.01, 0.02, 0.98, 0.96, ink, { hollow: true })); return [p.name(0.5, 0.38, 46, ink, { max: round ? 0.76 : 0.88 }).line(0.5, 0.54, 30, ink, { max: round ? 0.8 : 0.88 }).phone(0.5, 0.69, 28, ink, { max: round ? 0.66 : 0.88 }).side("")]; }],
  ],
  id: [
    ["wave", ["Colour at the top", "لون علوي"], (P) => { const p = P(); return [p.box(0, 0, 1, 0.3, p.main).round(0.5, 0.33, 0.62, p.second).photo(0.5 - 0.27, 0.33 - 0.17, 0.54, 0.34, 0, { mask: "circle" }).logo(0.14, 0.08, 0.2, "#FFFFFF", p.main).name(0.58, 0.08, 32, "#FFFFFF", { max: 0.7 }).text(say("Staff name", "اسم الموظف"), 0.5, 0.62, 46, p.ink, { bold: true, max: 0.88 }).text(say("Job title", "المسمى الوظيفي"), 0.5, 0.7, 30, p.main, { max: 0.88 }).text(say("ID No. 000123", "الرقم 000123"), 0.5, 0.79, 26, p.ink).box(0, 0.9, 1, 0.1, p.main).phone(0.5, 0.95, 25, "#FFFFFF").side(), P().box(0, 0, 1, 0.12, p.main).logo(0.5, 0.33, 0.45).name(0.5, 0.55, 36, p.ink).text(say("If found, please return to:", "في حال العثور عليها يرجى إعادتها إلى:"), 0.5, 0.68, 22, p.ink).more(0.5, 0.74, 22, p.ink).phone(0.5, 0.8, 26, p.main, { bold: true }).side()]; }],
    ["split", ["Side by side", "جانبي"], (P) => { const p = P(); return [p.box(0, 0, 0.16, 1, p.main).logo(0.8, 0.12, 0.26).name(0.24, 0.12, 34, p.main, { at: "start", max: 0.45 }).photo(0.24, 0.23, 0.6, 0.38).text(say("Staff name", "اسم الموظف"), 0.24, 0.69, 44, p.ink, { bold: true, at: "start", max: 0.72 }).text(say("Job title", "المسمى الوظيفي"), 0.24, 0.77, 30, p.main, { at: "start", max: 0.72 }).phone(0.24, 0.88, 25, p.ink, { at: "start", max: 0.72 }).side(), back(P)]; }],
  ],
  cover: [
    ["frame", ["Thin frame", "إطار رفيع"], (P) => { const p = P(); return [p.box(0.05, 0.035, 0.9, 0.93, p.second, { hollow: true }).logo(0.5, 0.35, 0.5, p.second, p.main).name(0.5, 0.6, 44, "#FFFFFF", { max: 0.8 }).line(0.5, 0.67, 24, p.second, { max: 0.8 }).side(p.main), P().logo(0.5, 0.45, 0.3).phone(0.5, 0.86, 22, p.ink).more(0.5, 0.9, 20, p.ink).side()]; }],
    ["half", ["Two halves", "نصفان"], (P) => { const p = P(); return [p.box(0, 0.55, 1, 0.45, p.main).box(0, 0.54, 1, 0.012, p.second).logo(0.5, 0.28, 0.5).name(0.5, 0.7, 44, "#FFFFFF", { max: 0.85 }).line(0.5, 0.77, 24, "#FFFFFF", { max: 0.85 }).phone(0.5, 0.91, 22, p.second).side(), P().logo(0.5, 0.5, 0.3).more(0.5, 0.9, 20, p.ink).side()]; }],
    ["photo", ["With a picture", "مع صورة"], (P) => { const p = P(); return [p.photo(0, 0, 1, 0.6).box(0, 0.6, 1, 0.4, p.main).logo(0.5, 0.6, 0.3, p.second, p.main).name(0.5, 0.78, 40, "#FFFFFF", { max: 0.85 }).line(0.5, 0.85, 23, p.second, { max: 0.85 }).side(), P().logo(0.5, 0.45, 0.3).phone(0.5, 0.88, 22, p.ink).side()]; }],
  ],
  certificate: [
    ["classic", ["Classic frame", "إطار كلاسيكي"], (P) => { const p = P(); return [p.box(0.025, 0.035, 0.95, 0.93, p.main, { hollow: true, fixed: true }).box(0.045, 0.063, 0.91, 0.874, p.second, { hollow: true, fixed: true }).logo(0.5, 0.17, 0.2).text(say("CERTIFICATE", "شهادة تقدير"), 0.5, 0.34, 52, p.main, { bold: true, font: "serif" }).text(say("is presented to", "تُمنح إلى"), 0.5, 0.44, 19, p.ink).text(say("Name of the person", "اسم الشخص"), 0.5, 0.54, 40, p.ink, { bold: true, font: "serif" }).box(0.25, 0.605, 0.5, 0.003, p.second).text(say("for excellent work and dedication", "تقديراً لجهوده وإخلاصه في العمل"), 0.5, 0.67, 19, p.ink).box(0.12, 0.84, 0.22, 0.003, p.ink).box(0.66, 0.84, 0.22, 0.003, p.ink).text(say("Date", "التاريخ"), 0.23, 0.875, 15, p.ink).text(say("Signature", "التوقيع"), 0.77, 0.875, 15, p.ink).name(0.5, 0.87, 18, p.main, { max: 0.28 }).side()]; }],
    ["modern", ["Modern side", "جانب عصري"], (P) => { const p = P(); return [p.box(0, 0, 0.24, 1, p.main).box(0.24, 0, 0.012, 1, p.second).logo(0.12, 0.2, 0.26, p.second, p.main).text(say("CERTIFICATE OF THANKS", "شهادة شكر وتقدير"), 0.31, 0.2, 36, p.main, { bold: true, at: "start", max: 0.63 }).text(say("We are proud to present this to", "يسرنا أن نقدم هذه الشهادة إلى"), 0.31, 0.33, 18, p.ink, { at: "start", max: 0.63 }).text(say("Name of the person", "اسم الشخص"), 0.31, 0.46, 42, p.ink, { bold: true, at: "start", max: 0.63 }).text(say("for the time and care given to the team", "تقديراً للوقت والجهد المبذول"), 0.31, 0.58, 18, p.ink, { at: "start", max: 0.63 }).box(0.31, 0.83, 0.24, 0.003, p.ink).text(say("Signature", "التوقيع"), 0.31, 0.865, 15, p.ink, { at: "start" }).name(0.12, 0.8, 20, "#FFFFFF", { max: 0.2 }).side()]; }],
  ],
  poster: [
    ["picture", ["Picture and band", "صورة وشريط"], (P) => { const p = P(); return [p.photo(0, 0, 1, 0.5).box(0, 0.5, 1, 0.16, p.main).text(say("SPECIAL OFFER", "عرض خاص"), 0.5, 0.58, 54, "#FFFFFF", { bold: true, max: 0.88 }).name(0.5, 0.73, 34, p.main, { max: 0.88 }).line(0.5, 0.79, 21, p.ink, { max: 0.88 }).box(0, 0.88, 1, 0.12, p.second).logo(0.13, 0.94, 0.16, "#FFFFFF", p.main).phone(0.94, 0.925, 30, p.main, { bold: true, at: "end", max: 0.6 }).more(0.94, 0.965, 15, p.main, { at: "end", max: 0.7 }).side(), listSide(P)]; }],
    ["bold", ["Big words", "كلمات كبيرة"], (P) => { const p = P(); return [p.round(1, 0, 1.3, p.second).logo(0.15, 0.1, 0.22, "#FFFFFF", p.main).text(say("GRAND\nOPENING", "افتتاح\nكبير"), 0.07, 0.36, 84, "#FFFFFF", { bold: true, at: "start", max: 0.86 }).line(0.07, 0.53, 26, p.second, { at: "start", max: 0.86 }).box(0.07, 0.6, 0.35, 0.1, p.second).text(say("50% OFF", "خصم 50%"), 0.245, 0.65, 36, p.main, { bold: true, max: 0.32 }).name(0.07, 0.83, 32, "#FFFFFF", { at: "start", max: 0.86 }).phone(0.07, 0.885, 28, p.second, { bold: true, at: "start", max: 0.86 }).more(0.07, 0.93, 17, "#FFFFFF", { at: "start", max: 0.86 }).side(p.main), listSide(P)]; }],
    ["three", ["Three pictures", "ثلاث صور"], (P) => { const p = P(); return [p.logo(0.5, 0.09, 0.2).name(0.5, 0.18, 38, p.main).line(0.5, 0.235, 21, p.ink).photo(0.06, 0.29, 0.88, 0.28).photo(0.06, 0.585, 0.43, 0.2, 1).photo(0.51, 0.585, 0.43, 0.2, 2).box(0, 0.83, 1, 0.17, p.main).phone(0.5, 0.89, 38, "#FFFFFF", { bold: true }).more(0.5, 0.95, 18, p.second).side(), listSide(P)]; }],
  ],
  menu: [
    ["list", ["Dishes and prices", "الأصناف والأسعار"], (P) => { const p = P(); const dishes = say("Chicken Machboos|Mixed Grill|Fresh Fish|Lamb Biryani|Lentil Soup|Fattoush Salad|Hummus|Karak Tea", "مجبوس دجاج|مشاوي مشكلة|سمك طازج|برياني لحم|شوربة عدس|سلطة فتوش|حمص|شاي كرك").split("|"); p.box(0, 0, 1, 0.2, p.main).logo(0.5, 0.07, 0.17, p.second, p.main).name(0.5, 0.155, 32, "#FFFFFF"); dishes.forEach((d, i) => p.text(d, 0.08, 0.29 + i * 0.075, 24, p.ink, { at: "start", max: 0.6, bold: true }).text("QAR 00", 0.92, 0.29 + i * 0.075, 22, p.main, { at: "end" }).box(0.08, 0.318 + i * 0.075, 0.84, 0.0015, p.second)); return [p.phone(0.5, 0.94, 22, p.main, { bold: true }).more(0.5, 0.97, 14, p.ink).side(), coverSide(P)]; }],
    ["pictures", ["With pictures", "مع صور"], (P) => { const p = P(); const dishes = say("Grilled Kebab|Chicken Machboos|Fresh Juice|Dessert", "كباب مشوي|مجبوس دجاج|عصير طازج|حلويات").split("|"); p.name(0.5, 0.07, 40, p.second).line(0.5, 0.12, 19, "#FFFFFF"); dishes.forEach((d, i) => { const [x, y] = [0.06 + (i % 2) * 0.46, 0.17 + Math.floor(i / 2) * 0.37]; p.photo(x, y, 0.42, 0.25, i, { mask: "round" }).text(d, x + 0.21, y + 0.28, 22, "#FFFFFF", { bold: true, max: 0.42 }).text("QAR 00", x + 0.21, y + 0.32, 20, p.second); }); return [p.phone(0.5, 0.95, 26, p.second, { bold: true }).side(p.main), coverSide(P)]; }],
  ],
  folded: [
    ["three", ["Three pages", "ثلاث صفحات"], (P) => { const third = 1 / 3; const p = P(); p.box(third * 2, 0, third, 1, p.main).logo(third * 2.5, 0.25, 0.3, p.second, p.main).name(third * 2.5, 0.48, 34, "#FFFFFF", { max: 0.28 }).line(third * 2.5, 0.57, 18, p.second, { max: 0.28 }).text(say("Contact us", "تواصل معنا"), third * 1.5, 0.3, 28, p.main, { bold: true, max: 0.28 }).phone(third * 1.5, 0.42, 22, p.ink, { max: 0.28 }).more(third * 1.5, 0.5, 16, p.ink, { max: 0.28 }).photo(0, 0, third, 0.5).text(say("Who we are", "من نحن"), third * 0.5, 0.6, 26, p.main, { bold: true, max: 0.28 }).text(say("Write a few lines\nabout your company", "اكتب بضعة أسطر\nعن شركتك"), third * 0.5, 0.72, 17, p.ink, { max: 0.28 }); const q = P(); [0, 1, 2].forEach((i) => q.photo(third * i + 0.02, 0.06, third - 0.04, 0.34, i).text(say(`Service ${i + 1}`, `الخدمة ${i + 1}`), third * (i + 0.5), 0.49, 27, q.main, { bold: true, max: 0.28 }).text(say("What it is\nand why people choose it", "ما هي\nولماذا يختارها الناس"), third * (i + 0.5), 0.61, 17, q.ink, { max: 0.28 })); return [p.side(), q.box(0, 0.88, 1, 0.12, q.main).phone(0.5, 0.94, 26, "#FFFFFF", { bold: true }).side()]; }],
    ["plain", ["Colour pages", "صفحات ملونة"], (P) => { const third = 1 / 3; const p = P(); p.box(0, 0, third, 1, p.second).box(third * 2, 0, third, 1, p.main).logo(third * 2.5, 0.35, 0.4, "#FFFFFF", p.main).name(third * 2.5, 0.65, 34, "#FFFFFF", { max: 0.28 }).phone(third * 1.5, 0.5, 24, p.main, { bold: true, max: 0.28 }).more(third * 1.5, 0.58, 16, p.ink, { max: 0.28 }).line(third * 0.5, 0.5, 24, p.main, { bold: true, max: 0.28 }); return [p.side(), listSide(P)]; }],
  ],
  invite: [
    ["gold", ["Gold frame", "إطار ذهبي"], (P) => { const p = P(); return [p.box(0.05, 0.036, 0.9, 0.928, p.second, { hollow: true }).box(0.075, 0.054, 0.85, 0.892, p.second, { hollow: true }).text("❦", 0.5, 0.16, 70, p.second).text(say("You are warmly invited to\nthe wedding of", "يسرنا دعوتكم لحضور\nحفل زفاف"), 0.5, 0.29, 21, p.ink).text(say("Ahmed & Fatima", "أحمد وفاطمة"), 0.5, 0.45, 52, p.main, { font: isArabic ? "plain" : "script", bold: true, max: 0.8 }).box(0.35, 0.535, 0.3, 0.003, p.second).text(say("Thursday, 7:00 PM", "الخميس، الساعة 7:00 مساءً"), 0.5, 0.62, 24, p.ink).text(say("Name of the hall, Doha", "اسم القاعة، الدوحة"), 0.5, 0.69, 20, p.ink).text(say("Your presence makes our joy complete", "وبحضوركم تكتمل فرحتنا"), 0.5, 0.84, 17, p.second, { max: 0.8 }).side("#FFFDF7")]; }],
    ["photo", ["With your photo", "مع صورتك"], (P) => { const p = P(); return [p.photo(0, 0, 1, 0.55).text(say("SAVE THE DATE", "احفظ الموعد"), 0.5, 0.63, 22, p.second, { bold: true }).text(say("Ahmed & Fatima", "أحمد وفاطمة"), 0.5, 0.73, 46, p.main, { bold: true, font: "serif", max: 0.88 }).text(say("Thursday, 7:00 PM", "الخميس، الساعة 7:00 مساءً"), 0.5, 0.82, 22, p.ink).text(say("Name of the hall, Doha", "اسم القاعة، الدوحة"), 0.5, 0.88, 19, p.ink).side()]; }],
    ["party", ["Celebration", "احتفال"], (P) => { const p = P(); [[0.1, 0.08, 0.2], [0.9, 0.12, 0.28], [0.16, 0.9, 0.3], [0.88, 0.86, 0.18]].forEach(([x, y, d], i) => p.round(x, y, d, i % 2 ? p.second : "#FFFFFF", { fade: 0.35 })); return [p.text("🎉", 0.5, 0.2, 90, p.second).text(say("You are invited!", "أنت مدعو!"), 0.5, 0.38, 48, "#FFFFFF", { bold: true }).text(say("Birthday party", "حفلة عيد ميلاد"), 0.5, 0.48, 30, p.second, { bold: true }).text(say("Friday, 5:00 PM", "الجمعة، الساعة 5:00 مساءً"), 0.5, 0.62, 25, "#FFFFFF").text(say("Place, Doha", "المكان، الدوحة"), 0.5, 0.69, 22, "#FFFFFF").phone(0.5, 0.84, 24, p.second).side(p.main)]; }],
  ],
  label: [
    ["ring", ["Words in a ring", "كلمات دائرية"], (P, f) => { const p = P(); if (f.cut !== "circle") return made.label[1][2](P, f); return [p.round(0.5, 0.5, 0.94, p.second, { hollow: true }).arc(p.info.name.toUpperCase(), 0.86, 40, "#FFFFFF", { role: "name" }).arc(p.info.line, 0.86, 28, p.second, { role: "line", low: true }).logo(0.5, 0.5, 0.46, p.second, p.main).side(p.main)]; }],
    ["plain", ["Logo and name", "الشعار والاسم"], (P) => { const p = P(); return [p.logo(0.5, 0.36, 0.42).name(0.5, 0.67, 50, p.main, { max: 0.72 }).line(0.5, 0.8, 25, p.ink, { max: 0.6 }).side()]; }],
    ["thanks", ["Thank you", "شكراً لك"], (P) => { const p = P(); return [p.text("❤", 0.5, 0.24, 70, p.second).text(say("Thank you!", "شكراً لك!"), 0.5, 0.46, 66, "#FFFFFF", { font: isArabic ? "plain" : "script", bold: true, max: 0.8 }).name(0.5, 0.66, 34, "#FFFFFF", { max: 0.7 }).phone(0.5, 0.78, 24, p.second, { max: 0.55 }).side(p.main)]; }],
  ],
  tall: [
    ["photo", ["Picture at the top", "صورة علوية"], (P) => { const p = P(); return [p.photo(0, 0, 1, 0.36).box(0, 0.36, 1, 0.13, p.main).name(0.5, 0.425, 48, "#FFFFFF").line(0.5, 0.54, 28, p.main, { bold: true }).text(say("✓ First service\n✓ Second service\n✓ Third service\n✓ Fourth service", "✓ الخدمة الأولى\n✓ الخدمة الثانية\n✓ الخدمة الثالثة\n✓ الخدمة الرابعة"), 0.5, 0.66, 32, p.ink).box(0, 0.83, 1, 0.17, p.main).phone(0.5, 0.885, 42, p.second, { bold: true }).more(0.5, 0.93, 20, "#FFFFFF").side()]; }],
    ["bold", ["Full colour", "لون كامل"], (P) => { const p = P(); return [p.round(0.5, 0.15, 0.62, "#FFFFFF").logo(0.5, 0.15, 0.5, "#FFFFFF", p.main).name(0.5, 0.33, 50, "#FFFFFF").box(0.3, 0.375, 0.4, 0.004, p.second).line(0.5, 0.41, 28, p.second).photo(0.08, 0.46, 0.84, 0.28).phone(0.5, 0.82, 44, "#FFFFFF", { bold: true }).more(0.5, 0.87, 21, p.second).side(p.main)]; }],
  ],
  wide: [
    ["sign", ["Shop sign", "لوحة محل"], (P, f) => { const p = P(); const d = Math.min(0.8, 0.25 * f.aspect); return [p.logo(Math.max(0.6 * d / f.aspect, 0.1), 0.5, d, p.second, p.main).name(0.5 + d / f.aspect / 2, 0.4, 130, "#FFFFFF", { max: 0.9 - (d * 1.2) / f.aspect }).line(0.5 + d / f.aspect / 2, 0.72, 52, p.second, { max: 0.85 - (d * 1.2) / f.aspect }).box(0, 0.95, 1, 0.05, p.second).side(f.clear ? "" : p.main)]; }],
    ["split", ["Two colours", "لونان"], (P, f) => { const p = P(); return [p.box(0, 0, 0.3, 1, p.main).logo(0.15, 0.5, Math.min(0.72, 0.24 * f.aspect), p.second, p.main).name(0.65, 0.34, 110, p.main, { max: 0.64 }).line(0.65, 0.6, 48, p.ink, { max: 0.64 }).phone(0.65, 0.82, 48, p.main, { bold: true, max: 0.64 }).side(f.clear ? "" : undefined)]; }],
    ["offer", ["Offer", "عرض"], (P, f) => { const p = P(); return [p.photo(0, 0, 0.38, 1).text(say("BIG SALE", "تخفيضات كبيرة"), 0.69, 0.27, 130, "#FFFFFF", { bold: true, max: 0.56 }).line(0.69, 0.52, 50, p.second, { max: 0.56 }).box(0.44, 0.68, 0.5, 0.22, p.second).phone(0.69, 0.79, 54, p.main, { bold: true, max: 0.46 }).side(f.clear ? "" : p.main)]; }],
    ["plain", ["Name only", "الاسم فقط"], (P, f) => { const p = P(); return [p.name(0.5, 0.5, 170, f.clear ? "#FFFFFF" : p.main).side(f.clear ? "" : undefined)]; }],
  ],
  plate: [
    ["door", ["Name plate", "لوحة اسم"], (P) => { const p = P(); return [p.box(0.03, 0.045, 0.94, 0.91, p.second, { hollow: true }).logo(0.5, 0.26, 0.3, p.second, p.main).name(0.5, 0.56, 60, "#FFFFFF").line(0.5, 0.73, 32, p.second).side(p.main)]; }],
    ["award", ["Award", "درع تكريم"], (P) => { const p = P(); return [p.text("★", 0.5, 0.2, 110, p.second).text(say("EMPLOYEE OF THE YEAR", "موظف العام"), 0.5, 0.42, 40, p.main, { bold: true }).text(say("Name of the person", "اسم الشخص"), 0.5, 0.58, 46, p.ink, { bold: true, font: "serif" }).box(0.3, 0.67, 0.4, 0.004, p.second).name(0.5, 0.8, 30, p.main).side()]; }],
    ["price", ["Menu or prices", "قائمة أو أسعار"], (P) => { const p = P(); return [p.box(0, 0, 1, 0.22, p.main).name(0.5, 0.11, 46, "#FFFFFF").text(say("Item one      QAR 00\nItem two      QAR 00\nItem three    QAR 00", "الصنف الأول   00 ريال\nالصنف الثاني   00 ريال\nالصنف الثالث   00 ريال"), 0.5, 0.55, 40, p.ink).phone(0.5, 0.9, 26, p.main).side()]; }],
  ],
  gift: [
    ["logo", ["Logo and name", "الشعار والاسم"], (P) => { const p = P(); return [p.logo(0.5, 0.36, 0.55).name(0.5, 0.75, 54, "auto").line(0.5, 0.88, 27, "auto").side(""), P().name(0.5, 0.35, 60, "auto").phone(0.5, 0.52, 34, "auto").side("")]; }],
    ["photo", ["Your photo", "صورتك"], (P) => { const p = P(); return [p.photo(0.1, 0.04, 0.8, 0.72, 0, { mask: "round" }).name(0.5, 0.88, 50, "auto").side(""), P().logo(0.5, 0.4, 0.6).side("")]; }],
    ["word", ["Big name", "اسم كبير"], (P) => { const p = P(); return [p.name(0.5, 0.42, 110, "auto").box(0.2, 0.58, 0.6, 0.012, p.second).line(0.5, 0.68, 34, "auto").side(""), P().logo(0.5, 0.4, 0.6).side("")]; }],
    ["love", ["Gift with love", "هدية بحب"], (P) => { const p = P(); return [p.text(say("Made with", "صُنع بكل"), 0.5, 0.2, 38, "auto").text("❤", 0.5, 0.46, 150, "#D6224A").text(say("for", "إلى"), 0.5, 0.7, 34, "auto").name(0.5, 0.86, 52, "auto", { font: isArabic ? "plain" : "script" }).side(""), P().phone(0.5, 0.4, 34, "auto").side("")]; }],
  ],
  photo: [
    ["one", ["One photo, full", "صورة كاملة"], (P) => [P().photo(0, 0, 1, 1).side()]],
    ["border", ["White border and words", "إطار أبيض وكلمات"], (P) => { const p = P(); return [p.photo(0.06, 0.045, 0.88, 0.78).text(say("A day to remember", "يوم لا يُنسى"), 0.5, 0.91, 34, p.ink, { font: isArabic ? "plain" : "script", bold: true }).side()]; }],
    ["two", ["Two photos", "صورتان"], (P) => { const p = P(); return [p.photo(0.04, 0.03, 0.92, 0.46).photo(0.04, 0.51, 0.92, 0.46, 1).side()]; }],
    ["four", ["Four photos", "أربع صور"], (P) => { const p = P(); [0, 1, 2, 3].forEach((i) => p.photo(0.03 + (i % 2) * 0.48, 0.03 + Math.floor(i / 2) * 0.48, 0.46, 0.46, i)); return [p.side()]; }],
    ["story", ["Large and small", "كبيرة وصغيرة"], (P) => { const p = P(); p.photo(0.04, 0.03, 0.92, 0.55); [0, 1, 2].forEach((i) => p.photo(0.04 + i * 0.312, 0.6, 0.296, 0.22, i + 1)); return [p.text(say("Our family", "عائلتنا"), 0.5, 0.91, 44, p.main, { bold: true, font: "serif" }).side()]; }],
    ["six", ["Six photos and a title", "ست صور وعنوان"], (P) => { const p = P(); p.text(say("Happy Birthday", "عيد ميلاد سعيد"), 0.5, 0.08, 44, "#FFFFFF", { bold: true }); [0, 1, 2, 3, 4, 5].forEach((i) => p.photo(0.05 + (i % 2) * 0.46, 0.16 + Math.floor(i / 2) * 0.275, 0.44, 0.26, i, { mask: "round" })); return [p.side(p.main)]; }],
  ],
  calendar: [
    ["photo", ["Photo and month", "صورة وشهر"], (P) => { const p = P(); return [month(p.photo(0, 0, 1, 0.48), 0.6).logo(0.1, 0.955, 0.1).name(0.18, 0.955, 20, p.main, { at: "start", max: 0.35 }).phone(0.94, 0.955, 18, p.ink, { at: "end", max: 0.4 }).side()]; }],
    ["company", ["Company calendar", "تقويم شركة"], (P) => { const p = P(); return [month(p.box(0, 0, 1, 0.34, p.main).logo(0.5, 0.12, 0.26, p.second, p.main).name(0.5, 0.25, 36, "#FFFFFF").line(0.5, 0.3, 18, p.second), 0.45).phone(0.5, 0.955, 22, p.main, { bold: true }).side()]; }],
  ],
  bill: [
    ["classic", ["Classic bill", "فاتورة كلاسيكية"], (P) => { const p = P(); p.logo(0.13, 0.08, 0.2).name(0.26, 0.06, 32, p.main, { at: "start", max: 0.68 }).more(0.26, 0.1, 14, p.ink, { at: "start", max: 0.68 }).box(0.05, 0.145, 0.9, 0.004, p.main); return [billBody(p).side()]; }],
    ["block", ["Colour heading", "ترويسة ملونة"], (P) => { const p = P(); p.box(0, 0, 1, 0.14, p.main).logo(0.88, 0.07, 0.18, p.second, p.main).name(0.06, 0.055, 32, "#FFFFFF", { at: "start", max: 0.7 }).more(0.06, 0.1, 14, "#FFFFFF", { at: "start", max: 0.7 }); return [billBody(p).side()]; }],
  ],
};
function listSide(P) {
  const p = P();
  return p.box(0, 0, 1, 0.14, p.main).text(say("Our services", "خدماتنا"), 0.5, 0.07, 38, "#FFFFFF", { bold: true }).text(say("✓ First service\n✓ Second service\n✓ Third service\n✓ Fourth service\n✓ Fifth service", "✓ الخدمة الأولى\n✓ الخدمة الثانية\n✓ الخدمة الثالثة\n✓ الخدمة الرابعة\n✓ الخدمة الخامسة"), 0.5, 0.42, 32, p.ink).box(0.3, 0.7, 0.4, 0.004, p.second).phone(0.5, 0.8, 38, p.main, { bold: true }).more(0.5, 0.88, 18, p.ink).side();
}
function coverSide(P) { const p = P(); return p.logo(0.5, 0.38, 0.5, p.second, p.main).name(0.5, 0.64, 46, "#FFFFFF").text(say("MENU", "قائمة الطعام"), 0.5, 0.74, 34, p.second, { bold: true }).side(p.main); }
function month(p, top) {
  const days = say("Sun Mon Tue Wed Thu Fri Sat", "أحد اثنين ثلاثاء أربعاء خميس جمعة سبت").split(" ");
  const now = new Date();
  const [year, m] = [now.getFullYear() + 1, 0];
  const first = new Date(year, m, 1).getDay();
  p.text(new Date(year, m, 1).toLocaleDateString(isArabic ? "ar-QA-u-nu-latn" : "en-GB", { month: "long", year: "numeric" }), 0.5, top - 0.06, 40, p.main, { bold: true });
  // Each column is one text, so the whole month stays easy to move and to colour.
  days.forEach((d, i) => { const list = [0, 1, 2, 3, 4, 5].map((w) => { const n = w * 7 + i - first + 1; return n > 0 && n <= 31 ? String(n) : " "; }); p.text(d, 0.1 + i * 0.133, top, 17, i === 5 ? p.second : p.main, { bold: true, max: 0.13 }).text(list.join("\n"), 0.1 + i * 0.133, top + 0.178, 23, i === 5 ? p.second : p.ink); });
  return p;
}
function billBody(p) {
  p.text(say("INVOICE", "فاتورة"), 0.5, 0.185, 28, p.main, { bold: true }).text(say("No. 0001", "رقم 0001"), 0.94, 0.185, 20, "#C21A2A", { bold: true, at: "end" }).text(say("Date: ____________", "التاريخ: ____________"), 0.06, 0.235, 15, p.ink, { at: "start" }).text(say("M/s: ______________________________", "السيد/السادة: ______________________"), 0.06, 0.275, 15, p.ink, { at: "start" });
  p.box(0.05, 0.31, 0.9, 0.045, p.main);
  const heads = [[0.11, say("No.", "م")], [0.42, say("Description", "البيان")], [0.7, say("Qty", "الكمية")], [0.85, say("Amount", "المبلغ")]];
  heads.forEach(([x, h]) => p.text(h, x, 0.333, 15, "#FFFFFF", { bold: true, max: 0.2 }));
  p.box(0.05, 0.31, 0.9, 0.5, p.main, { hollow: true });
  lines(p, 0.05, 0.4, 0.9, 9, 0.045);
  [0.17, 0.64, 0.76].forEach((x) => p.box(x, 0.31, 0.002, 0.5, p.main));
  return p.text(say("Total QAR ____________", "الإجمالي بالريال ____________"), 0.94, 0.845, 18, p.main, { bold: true, at: "end" }).text(say("Signature ____________", "التوقيع ____________"), 0.06, 0.92, 14, p.ink, { at: "start" }).phone(0.94, 0.92, 15, p.ink, { at: "end" });
}

addTemplates(made, { say, isArabic, listSide, month, billBody });

export const templatesFor = (family) => made[family].map(([key, name]) => [key, name]);
const light = (hex) => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 > 150; };
/** A ready pair of colours, or the customer's own two, kept as "own #8A1538 #C8A464". */
export const paletteOf = (key) => { const own = /^own (#[0-9a-f]{6}) (#[0-9a-f]{6})$/i.exec(key); return own ? ["own", ["Your colours", "ألوانك"], own[1], own[2], "#1F1D24", "#FFFFFF"] : palettes.find(([k]) => k === key) || palettes[0]; };
/** The sides of a ready design. `colour` is that of a product that is printed on directly. */
export const makeSides = (format, key, palette, info, colour = "#FFFFFF") => {
  const colours = paletteOf(palette);
  const [, , make] = made[format.family].find(([k]) => k === key) || made[format.family][0];
  const sides = make(() => pen(format.aspect, info, colours), format).slice(0, format.sides || 1);
  const ink = light(colour) ? "#1F1D24" : "#FFFFFF";
  // Words straight on a product have to be seen on its colour.
  return sides.map((s) => ({ paper: s.paper, layers: s.layers.map((l) => (l.colour === "auto" || (format.clear && format.family !== "stamp" && l.type === "text" && l.colour === "#FFFFFF") ? { ...l, colour: ink } : l)) }));
};
export const sampleInfo = () => ({ name: say("Your Company", "اسم شركتك"), line: say("Your work in a few words", "عملك في كلمات قليلة"), phone: "+974 0000 0000", more: say("Doha, Qatar  |  www.yourname.com", "الدوحة، قطر  |  www.yourname.com"), logo: null });
