// Writing on the customer's own cheque leaves: countries, their money in words, where each
// thing goes, and the drawing for the printer. Only words are printed, never a cheque itself.
// Places are millimetres from the top left corner of the leaf.

import { arabic, english } from "./documents";
import { createPaper, A4 } from "./paper";

/** Hundreds, thousands, lakhs and crores. */
const lakhs = (n) => {
  if (n < 1e5) return english(n);
  const [size, name] = n < 1e7 ? [1e5, "lakh"] : [1e7, "crore"];
  const rest = n % size;
  return `${lakhs(Math.floor(n / size))} ${name}${rest ? ` ${rest < 100 ? "and " : ""}${lakhs(rest)}` : ""}`;
};

/**
 * [key, name, currency code, [money, small money] in English, in Arabic or null, decimals, leaf [width, height], date, lakhs]
 * The leaf sizes are usual ones to start from: the customer measures their own.
 */
export const countries = [
  ["QA", ["Qatar", "قطر"], "QAR", ["Qatari Riyals", "Dirhams"], ["ريال قطري", "درهم"], 2, [178, 89], "dmy"],
  ["AE", ["United Arab Emirates", "الإمارات"], "AED", ["UAE Dirhams", "Fils"], ["درهم إماراتي", "فلس"], 2, [178, 89], "dmy"],
  ["SA", ["Saudi Arabia", "السعودية"], "SAR", ["Saudi Riyals", "Halalas"], ["ريال سعودي", "هللة"], 2, [178, 89], "dmy"],
  ["KW", ["Kuwait", "الكويت"], "KWD", ["Kuwaiti Dinars", "Fils"], ["دينار كويتي", "فلس"], 3, [178, 89], "dmy"],
  ["BH", ["Bahrain", "البحرين"], "BHD", ["Bahraini Dinars", "Fils"], ["دينار بحريني", "فلس"], 3, [178, 89], "dmy"],
  ["OM", ["Oman", "عُمان"], "OMR", ["Omani Rials", "Baisa"], ["ريال عماني", "بيسة"], 3, [178, 89], "dmy"],
  ["JO", ["Jordan", "الأردن"], "JOD", ["Jordanian Dinars", "Fils"], ["دينار أردني", "فلس"], 3, [178, 89], "dmy"],
  ["EG", ["Egypt", "مصر"], "EGP", ["Egyptian Pounds", "Piastres"], ["جنيه مصري", "قرش"], 2, [178, 89], "dmy"],
  ["IN", ["India", "الهند"], "INR", ["Rupees", "Paise"], null, 2, [202, 92], "dmy", true],
  ["PK", ["Pakistan", "باكستان"], "PKR", ["Rupees", "Paisa"], null, 2, [190, 90], "dmy", true],
  ["BD", ["Bangladesh", "بنغلاديش"], "BDT", ["Taka", "Poisha"], null, 2, [190, 89], "dmy", true],
  ["NP", ["Nepal", "نيبال"], "NPR", ["Rupees", "Paisa"], null, 2, [190, 90], "dmy", true],
  ["LK", ["Sri Lanka", "سريلانكا"], "LKR", ["Rupees", "Cents"], null, 2, [190, 90], "dmy"],
  ["PH", ["Philippines", "الفلبين"], "PHP", ["Pesos", "Centavos"], null, 2, [203, 76], "mdy"],
  ["GB", ["United Kingdom", "بريطانيا"], "GBP", ["Pounds", "Pence"], null, 2, [178, 80], "dmy"],
  ["US", ["United States", "الولايات المتحدة"], "USD", ["Dollars", "Cents"], null, 2, [152, 70], "mdy"],
  ["XX", ["Another country", "دولة أخرى"], "", ["", ""], null, 2, [178, 89], "dmy"],
];
export const countryOf = (key) => countries.find(([k]) => k === key) || countries[0];
/** Banks to keep a layout for. The names only label the layouts kept on the visitor's device. */
export const banks = {
  QA: ["QNB", "Commercial Bank (CBQ)", "Doha Bank", "Qatar Islamic Bank (QIB)", "QIIB", "AlRayan Bank", "Dukhan Bank", "Ahli Bank", "Qatar Development Bank", "HSBC", "Standard Chartered", "Arab Bank", "Mashreq", "BNP Paribas", "United Bank (UBL)", "Bank Saderat Iran"],
  AE: ["Emirates NBD", "FAB", "ADCB", "Dubai Islamic Bank", "Mashreq", "ADIB", "RAKBANK", "HSBC"], SA: ["Saudi National Bank", "Al Rajhi Bank", "Riyad Bank", "SAB", "Banque Saudi Fransi", "Alinma Bank"], KW: ["NBK", "Kuwait Finance House", "Burgan Bank", "Gulf Bank"], BH: ["NBB", "BBK", "Ahli United Bank"], OM: ["Bank Muscat", "BankDhofar", "NBO", "Sohar International"],
  IN: ["State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank", "Punjab National Bank", "Bank of Baroda", "Canara Bank", "Federal Bank"], PK: ["HBL", "UBL", "MCB", "Allied Bank", "Bank Alfalah", "Meezan Bank"], BD: ["Sonali Bank", "Islami Bank", "Dutch-Bangla Bank", "BRAC Bank", "City Bank", "Janata Bank"],
};

/** An amount as it is kept: a number, or null when it cannot be written on a cheque. */
export const readAmount = (text, decimals) => {
  const n = Number(String(text).replace(/[,\s]/g, "").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)));
  return Number.isFinite(n) && n > 0 && n < 1e10 ? Math.round(n * 10 ** decimals) / 10 ** decimals : null;
};
export const figures = (n, decimals, grouped) => { const text = n.toFixed(decimals); if (!grouped) return text.replace(/\B(?=(\d{3})+(?!\d))/g, ","); const [whole, part] = text.split("."); return `${whole.replace(/(\d)(?=(\d\d)+\d$)/g, "$1,")}.${part}`; };
/** The amount in words, in "en" or "ar". `money` replaces the country's own words. */
export const chequeWords = (n, country, language = "en", money) => {
  const [, , , usual, usualAr, decimals, , , lakh] = countryOf(country);
  const unit = 10 ** decimals;
  const all = Math.round(n * unit);
  const [whole, part] = [Math.floor(all / unit), all % unit];
  if (language === "ar") { const [big, little] = money?.[0] ? money : usualAr || usual; return `فقط ${arabic(whole)} ${big}${part ? ` و${arabic(part)} ${little}` : ""} لا غير`; }
  const [big, little] = money?.[0] ? money : usual;
  const say = lakh ? lakhs : english;
  const title = (text) => text.replace(/(^|[\s-])([a-z])/g, (m, a, b) => a + b.toUpperCase()).replace(/ And /g, " and ");
  const before = lakh && country !== "BD"; // "Rupees Five Thousand Only"
  const words = [whole || !part ? title(say(whole)) : "", part ? title(say(part)) : ""];
  if (before) return `${big} ${words[0]}${part ? `${words[0] ? " and " : ""}${words[1]} ${little}` : ""} Only`.replace(/\s+/g, " ");
  return [words[0] && `${words[0]} ${big}`, words[1] && `${words[1]} ${little}`].filter(Boolean).join(" and ") + " Only";
};
/** A date from its field, as eight digits, or with a separator. */
export const chequeDate = (date, order, boxed) => { const [y, m, d] = date.split("-"); if (!d) return ""; const parts = order === "mdy" ? [m, d, y] : [d, m, y]; return parts.join(boxed ? "" : "/"); };

export const fieldNames = { cross: ["A/C payee lines", "خطا المستفيد الأول"], date: ["Date", "التاريخ"], payee: ["Pay to", "ادفعوا لأمر"], words: ["Amount in words", "المبلغ كتابة"], amount: ["Amount in figures", "المبلغ رقماً"], note: ["Note", "ملاحظة"] };
/** Where things usually stand on a leaf: x, y is the start of the writing, on its line; w its room, pt its letters. */
export const usualLayout = (country) => {
  const [, , , , , , [w, h]] = countryOf(country);
  return {
    size: [w, h], shift: [0, 0],
    cross: { on: true, x: 5, y: 22, w: 40, pt: 9 }, date: { on: true, x: Math.round(w * 0.74), y: Math.round(h * 0.13), w: 40, pt: 11, boxed: true, gap: 5 },
    payee: { on: true, x: Math.round(w * 0.12), y: Math.round(h * 0.31), w: Math.round(w * 0.8), pt: 11 }, words: { on: true, x: Math.round(w * 0.14), y: Math.round(h * 0.42), w: Math.round(w * 0.56), pt: 10.5, line: 8 },
    amount: { on: true, x: Math.round(w * 0.75), y: Math.round(h * 0.46), w: 42, pt: 12 }, note: { on: false, x: 10, y: Math.round(h * 0.72), w: 60, pt: 8 },
  };
};
/** What each field says for one cheque. */
export const chequeTexts = (c, country, layout) => {
  const [, , , , , decimals, , order, lakh] = countryOf(country);
  const n = readAmount(c.amount, decimals);
  return {
    date: chequeDate(c.date, order, layout.date.boxed), payee: c.payee.trim() && `${c.payee.trim()}${c.stars ? " ***" : ""}`,
    words: n === null ? "" : c.language === "ar" ? chequeWords(n, country, "ar", c.moneyAr) : chequeWords(n, country, "en", c.money), amount: n === null ? "" : `${c.stars ? "**" : ""}${figures(n, decimals, lakh)}${c.stars ? "**" : "/-"}`,
    cross: c.crossed ? (c.language === "ar" ? "للمستفيد الأول فقط" : "A/C PAYEE ONLY") : "", note: c.note,
  };
};

let ruler = null;
/** The amount in words on its two lines, for the screen and the printer alike: { rows, small }, `small` when it needs smaller letters. */
export const wordRows = (text, f) => {
  ruler ||= document.createElement("canvas").getContext("2d");
  const cut = (small) => {
    ruler.font = `600 ${f.pt * 3.528 * (small || 1)}px "Readex Pro", Arial, sans-serif`;
    const rows = [];
    let row = "";
    for (const word of text.split(" ")) { const longer = row ? `${row} ${word}` : word; if (ruler.measureText(longer).width / 10 <= f.w || !row) row = longer; else { rows.push(row); row = word; } }
    return { rows: [...rows, row], small };
  };
  for (const small of [0, 0.9, 0.8, 0.7]) { const fit = cut(small); if (fit.rows.length < 3) return fit; }
  const last = cut(0.6);
  return { rows: [last.rows[0], last.rows.slice(1).join(" ")], small: 0.6 };
};

/** A kept or opened setup, with only what belongs in it and only sensible numbers. */
export const cleanLayout = (mine, country) => {
  const usual = usualLayout(country);
  if (!mine || typeof mine !== "object") return usual;
  const like = (given, model) => (typeof model === "number" ? (Number.isFinite(given) && Math.abs(given) < 400 ? given : model) : typeof given === typeof model ? given : model);
  return Object.fromEntries(Object.entries(usual).map(([key, v]) => [key, Array.isArray(v) ? v.map((n, i) => like(mine[key]?.[i], n)) : Object.fromEntries(Object.entries(v).map(([k, n]) => [k, like(mine[key]?.[k], n)]))]));
};

/* ── The printer ─────────────────────────────────────── */

export const LETTER = [216, 279];
/**
 * How this printer takes a cheque. `way`: "end" short side first, "across" long side first, "sheet" fixed on a
 * page at `at`. `first`: the end that goes in first. `guide`: where the paper guide holds it. `page`: the paper
 * chosen in the print window. `fix`: what the measuring sheet found, so 10 mm comes out as 10 mm.
 */
export const usualPrinter = { way: "end", first: "left", guide: "middle", page: "a4", at: [16, 20], fix: [0, 0, 1, 1] };
const pageOf = (printer, [w, h]) => (printer.page === "own" && printer.way !== "sheet" ? (printer.way === "end" ? [h, w] : [w, h]) : printer.page === "letter" ? LETTER : A4);
/** Where the cheque lies on the page: { page, box: [x, y, w, h], turn } in millimetres and quarter turns. */
export const lieOf = (printer, [w, h]) => {
  const page = pageOf(printer, [w, h]);
  const [bw, bh] = printer.way === "end" ? [h, w] : [w, h];
  const x = printer.way === "sheet" ? Math.max(Math.min(printer.at[0], page[0] - bw), 0) : printer.guide === "left" ? 0 : printer.guide === "right" ? page[0] - bw : (page[0] - bw) / 2;
  return { page, box: [x, printer.way === "sheet" ? printer.at[1] : 0, bw, bh], turn: printer.way !== "end" ? 0 : printer.first === "left" ? 1 : -1 };
};
/** The crosses of the measuring sheet: the corner one, how far along, and how far down the others are. */
export const CROSS = { from: 30, along: 140, down: 200 };
export const measureSheet = (words, k = 8) => {
  const paper = createPaper({ size: A4, k, margin: [0, 0, 0] });
  const g = paper.pages[0].canvas.getContext("2d");
  const { from, along, down } = CROSS;
  g.strokeStyle = g.fillStyle = "#000";
  g.lineWidth = 0.25;
  const cross = (x, y, name) => { g.beginPath(); g.moveTo(x - 8, y); g.lineTo(x + 8, y); g.moveTo(x, y - 8); g.lineTo(x, y + 8); g.stroke(); g.font = '700 6px "Readex Pro", Arial, sans-serif'; g.fillText(name, x + 3, y - 3); };
  cross(from, from, "A"); cross(from + along, from, "B"); cross(from, from + down, "C");
  g.setLineDash([1, 1.5]);
  g.beginPath(); g.moveTo(0, from); g.lineTo(from - 10, from); g.moveTo(from, 0); g.lineTo(from, from - 10); g.stroke();
  g.setLineDash([]);
  g.font = '500 4.4px "Readex Pro", Arial, sans-serif';
  g.textAlign = words.rtl ? "right" : "left";
  g.direction = words.rtl ? "rtl" : "ltr";
  words.lines.forEach((line, i) => g.fillText(line, words.rtl ? 190 : 45, 60 + i * 9));
  return paper.pages;
};
/** What to change from the four distances read with a ruler, or null when they cannot be right. */
export const fixFrom = ([left, top, along, down]) => {
  const [sx, sy] = [along / CROSS.along, down / CROSS.down];
  if (![left, top, sx, sy].every(Number.isFinite) || Math.abs(sx - 1) > 0.15 || Math.abs(sy - 1) > 0.15 || Math.abs(left - CROSS.from) > 25 || Math.abs(top - CROSS.from) > 25) return null;
  return [(CROSS.from * sx - left) / sx, (CROSS.from * sy - top) / sy, 1 / sx, 1 / sy];
};

/* ── A straight picture of the customer's own leaf ───── */

/** The part of a photo inside four corners (shares of its width and height), pulled straight. */
export const straighten = (photo, quad, [w, h], wide = 1400) => {
  const [W, H] = [wide, Math.round((wide * h) / w)];
  const [p0, p1, p2, p3] = quad.map(([x, y]) => [x * photo.width, y * photo.height]);
  const [dx1, dx2, sx] = [p1[0] - p2[0], p3[0] - p2[0], p0[0] - p1[0] + p2[0] - p3[0]];
  const [dy1, dy2, sy] = [p1[1] - p2[1], p3[1] - p2[1], p0[1] - p1[1] + p2[1] - p3[1]];
  const den = dx1 * dy2 - dx2 * dy1;
  const [m, n] = [(sx * dy2 - sy * dx2) / den, (dx1 * sy - dy1 * sx) / den];
  const [a, b, d, e] = [p1[0] - p0[0] + m * p1[0], p3[0] - p0[0] + n * p3[0], p1[1] - p0[1] + m * p1[1], p3[1] - p0[1] + n * p3[1]];
  const from = photo.getContext("2d").getImageData(0, 0, photo.width, photo.height);
  const canvas = Object.assign(document.createElement("canvas"), { width: W, height: H });
  const c = canvas.getContext("2d");
  const out = c.createImageData(W, H);
  for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) {
    const [u, v] = [(x + 0.5) / W, (y + 0.5) / H];
    const z = m * u + n * v + 1;
    const px = Math.min(Math.max((a * u + b * v + p0[0]) / z - 0.5, 0), photo.width - 1.001);
    const py = Math.min(Math.max((d * u + e * v + p0[1]) / z - 0.5, 0), photo.height - 1.001);
    const [ix, iy] = [Math.floor(px), Math.floor(py)];
    const [fx, fy] = [px - ix, py - iy];
    const i = (iy * photo.width + ix) * 4;
    const below = i + photo.width * 4;
    const o = (y * W + x) * 4;
    for (let q = 0; q < 3; q += 1) out.data[o + q] = (from.data[i + q] * (1 - fx) + from.data[i + 4 + q] * fx) * (1 - fy) + (from.data[below + q] * (1 - fx) + from.data[below + 4 + q] * fx) * fy;
    out.data[o + 3] = 255;
  }
  c.putImageData(out, 0, 0);
  return canvas;
};
/** The size in millimetres of what lies inside the corners, when the picture is a scan of a whole A4 page. */
export const isScan = ({ width, height }) => Math.abs(Math.max(width, height) / Math.min(width, height) - 297 / 210) < 0.02;
export const sizeInScan = (photo, quad) => {
  const mm = 297 / Math.max(photo.width, photo.height);
  const p = quad.map(([x, y]) => [x * photo.width * mm, y * photo.height * mm]);
  const side = (i, j) => Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]);
  return [(side(0, 1) + side(3, 2)) / 2, (side(0, 3) + side(1, 2)) / 2].map((n) => Math.round(n * 2) / 2);
};

/**
 * The pages for the printer, `k` pixels a millimetre. `test` draws the edge of the cheque with a ruler along it, for plain paper.
 */
export const drawCheques = (cheques, country, layout, printer, { k = 12, test } = {}) => {
  const { page, box, turn } = lieOf(printer, layout.size);
  const paper = createPaper({ size: page, k, margin: [0, 0, 0] });
  const [w, h] = layout.size;
  cheques.forEach((c, i) => {
    if (i) paper.newPage();
    const g = paper.pages[i].canvas.getContext("2d");
    const texts = chequeTexts(c, country, layout);
    g.save();
    const [fx, fy, sx, sy] = printer.fix;
    g.translate(fx, fy);
    g.scale(sx, sy);
    g.translate(box[0], box[1]);
    if (turn === 1) { g.translate(box[2], 0); g.rotate(Math.PI / 2); } else if (turn === -1) { g.translate(0, box[3]); g.rotate(-Math.PI / 2); }
    if (test) {
      g.strokeStyle = g.fillStyle = "#555"; g.lineWidth = 0.2; g.strokeRect(0.1, 0.1, w - 0.2, h - 0.2);
      g.font = '500 2.4px "Readex Pro", Arial, sans-serif'; g.textBaseline = "alphabetic"; g.textAlign = "center"; g.direction = "ltr";
      g.beginPath();
      for (let x = 5; x < w; x += 5) { const long = x % 10 ? 1.5 : 3; g.moveTo(x, h); g.lineTo(x, h - long); if (!(x % 10)) g.fillText(String(x), x, h - 3.8); }
      for (let y = 5; y < h; y += 5) { const long = y % 10 ? 1.5 : 3; g.moveTo(w, y); g.lineTo(w - long, y); if (!(y % 10)) g.fillText(String(y), w - 5, y + 0.9); }
      g.stroke();
    }
    g.translate(...layout.shift);
    g.fillStyle = g.strokeStyle = "#000";
    g.textBaseline = "alphabetic";
    for (const key of Object.keys(fieldNames)) {
      const f = layout[key];
      const text = texts[key];
      if (!f.on || !text) continue;
      const px = f.pt * 0.3528;
      g.font = `600 ${px}px "Readex Pro", Arial, sans-serif`;
      const rtl = /[\u0600-\u06FF]/.test(text);
      g.direction = rtl ? "rtl" : "ltr";
      g.textAlign = rtl ? "right" : "left";
      const x = rtl ? f.x + f.w : f.x;
      if (key === "date" && f.boxed) { g.textAlign = "center"; [...text].forEach((d, n) => g.fillText(d, f.x + f.gap * (n + 0.5), f.y)); continue; }
      if (key === "cross") { g.save(); g.translate(f.x, f.y); g.rotate(-0.42); g.textAlign = "center"; g.lineWidth = 0.35; for (const y of [-px * 1.25, px * 0.55]) { g.beginPath(); g.moveTo(0, y); g.lineTo(f.w, y); g.stroke(); } g.fillText(text, f.w / 2, 0, f.w - 2); g.restore(); continue; }
      if (key === "words") {
        const { rows, small } = wordRows(text, f);
        if (small) g.font = `600 ${px * small}px "Readex Pro", Arial, sans-serif`;
        rows.forEach((r, n) => g.fillText(r, x, f.y + n * f.line, f.w));
        continue;
      }
      g.fillText(text, x, f.y, f.w);
    }
    g.restore();
  });
  return paper.pages;
};
