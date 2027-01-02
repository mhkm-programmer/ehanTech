// Quotations, invoices and money receipts: sums, amounts in words and the drawing.

import { GREY, INK, createPaper } from "./paper";
import { longDate, today } from "./dates";
import { dark, light } from "./paint";
import { rates } from "../data/rates";
import { site } from "../data/site";
import { paperKinds } from "../data/tools";
import { t } from "../i18n";

const pad = (n) => String(n).padStart(2, "0");
const letters = { quotation: "Q", invoice: "INV", receipt: "R", delivery: "DN", order: "PO" };
/** The next number in a row, such as INV-2026-007. `book` holds the last one used of each kind and year. */
export const nextNumber = (kind, book) => {
  const start = `${letters[kind]}-${today().slice(0, 4)}-`;
  return start + String((book[start] || 0) + 1).padStart(3, "0");
};
/** The book with this number noted, when it is one of the row. */
export const noteNumber = (number, book) => {
  const [, start, n] = /^([A-Z]+-\d{4}-)(\d+)$/.exec(number.trim()) || [];
  return start && Number(n) > (book[start] || 0) ? { ...book, [start]: Number(n) } : book;
};
/** A number from the date and time, so two papers never share one. */
export const newNumber = (kind) => {
  const d = new Date();
  return `${letters[kind]}-${today().slice(2).replaceAll("-", "")}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
};

export const documentKinds = paperKinds;
export const units = [["pc", ["pc", "قطعة"]], ["set", ["set", "طقم"]], ["m2", ["m²", "م²"]], ["m", ["m", "م"]], ["hour", ["hour", "ساعة"]], ["day", ["day", "يوم"]], ["month", ["month", "شهر"]], ["job", ["job", "عمل"]]];
export const currencies = [["QAR", ["Qatari riyal", "ريال قطري"]], ["USD", ["US dollar", "دولار أمريكي"]], ["SAR", ["Saudi riyal", "ريال سعودي"]], ["AED", ["UAE dirham", "درهم إماراتي"]]];
export const payments = [["cash", ["Cash", "نقداً"]], ["bank", ["Bank transfer", "تحويل بنكي"]], ["card", ["Card", "بطاقة"]], ["cheque", ["Cheque", "شيك"]]];
const found = (list, key, lang) => list.find(([k]) => k === key)?.[1][lang === "ar" ? 1 : 0] ?? key;

const value = (text) => {
  const n = parseFloat(text);
  return Number.isFinite(n) && n >= 0 ? n : null;
};
const round = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
export const money = (n) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** The sums of a document. `open` tells that a line has no price yet. */
export const sums = ({ items, discount, tax, paid }) => {
  const rows = items.map((item) => {
    const [qty, price] = [value(item.qty) ?? 0, value(item.price)];
    return price === null ? null : round(qty * price);
  });
  const sub = round(rows.reduce((a, n) => a + (n || 0), 0));
  const less = Math.min(round(value(discount) || 0), sub);
  const added = round(((sub - less) * (value(tax) || 0)) / 100);
  const total = round(sub - less + added);
  const had = round(value(paid) || 0);
  return { rows, sub, less, added, total, had, due: round(total - had), open: rows.includes(null) };
};

/* ── Amounts in words ────────────────────────────────── */

const small = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
export const english = (n) => {
  if (n < 20) return small[n];
  if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? `-${small[n % 10]}` : "");
  if (n < 1000) return `${small[Math.floor(n / 100)]} hundred${n % 100 ? ` and ${english(n % 100)}` : ""}`;
  const [size, name] = n < 1e6 ? [1e3, "thousand"] : n < 1e9 ? [1e6, "million"] : [1e9, "billion"];
  const rest = n % size;
  return `${english(Math.floor(n / size))} ${name}${rest ? ` ${rest < 100 ? "and " : ""}${english(rest)}` : ""}`;
};

const ones = ["", "واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة", "عشرة", "أحد عشر", "اثنا عشر", "ثلاثة عشر", "أربعة عشر", "خمسة عشر", "ستة عشر", "سبعة عشر", "ثمانية عشر", "تسعة عشر"];
const tensAr = ["", "", "عشرون", "ثلاثون", "أربعون", "خمسون", "ستون", "سبعون", "ثمانون", "تسعون"];
const hundreds = ["", "مائة", "مائتان", "ثلاثمائة", "أربعمائة", "خمسمائة", "ستمائة", "سبعمائة", "ثمانمائة", "تسعمائة"];
const and = (parts) => parts.filter(Boolean).join(" و");
const underThousand = (n) => {
  const r = n % 100;
  return and([hundreds[Math.floor(n / 100)], r < 20 ? ones[r] : and([ones[r % 10], tensAr[Math.floor(r / 10)]])]);
};
export const arabic = (n) => {
  if (!n) return "صفر";
  const part = (count, [one, two, few, many]) => {
    if (!count) return "";
    if (count === 1) return one;
    if (count === 2) return two;
    const last = count % 100;
    return `${underThousand(count)} ${last >= 3 && last <= 10 ? few : last >= 11 ? many : one}`;
  };
  return and([
    part(Math.floor(n / 1e9), ["مليار", "ملياران", "مليارات", "ملياراً"]),
    part(Math.floor(n / 1e6) % 1000, ["مليون", "مليونان", "ملايين", "مليوناً"]),
    part(Math.floor(n / 1000) % 1000, ["ألف", "ألفان", "آلاف", "ألفاً"]),
    underThousand(n % 1000),
  ]);
};

const coins = {
  QAR: ["Qatari riyals", "dirhams", "ريال قطري", "درهم"], USD: ["US dollars", "cents", "دولار أمريكي", "سنت"],
  SAR: ["Saudi riyals", "halalas", "ريال سعودي", "هللة"], AED: ["UAE dirhams", "fils", "درهم إماراتي", "فلس"],
};
/** 1250.5 gives "One thousand two hundred and fifty Qatari riyals and fifty dirhams only". */
export const inWords = (amount, currency, lang) => {
  const cents = Math.round(amount * 100);
  const [whole, part] = [Math.floor(cents / 100), cents % 100];
  const [big, little, bigAr, littleAr] = coins[currency];
  if (lang === "ar") return `فقط ${arabic(whole)} ${bigAr}${part ? ` و${arabic(part)} ${littleAr}` : ""} لا غير`;
  const text = `${english(whole)} ${big}${part ? ` and ${english(part)} ${little}` : ""} only`;
  return text[0].toUpperCase() + text.slice(1);
};

/* ── The company's own quotation ─────────────────────── */

export const company = (lang) => ({
  name: site.name,
  more: lang === "ar"
    ? `محل 304، سوق الحراج، مبنى 30، شارع 850، منطقة 26، نجمة، الدوحة - قطر\n\u2066${site.phoneDisplay}\u2069   ${site.email}   ${site.domain}`
    : `${site.address.street}, Doha - Qatar\n${site.phoneDisplay}   ${site.email}   ${site.domain}`,
});

/** A line for a service or a designed product, with its price when rates.js has one. */
export const quotedItem = (key, { area, ...item }) => {
  const rate = rates[key];
  if (!rate) return { detail: "", qty: "1", unit: "pc", price: "", ...item };
  const [price, unit] = rate;
  const qty = area && unit === "m2" ? String(round(area * (value(item.qty) || 1))) : item.qty || "1";
  return { detail: "", ...item, unit, qty, price: String(price) };
};

/** A worked-out quantity, such as 24.5 m² of tiles. */
export const countedItem = (name, qty, unit, detail = "") => {
  const known = units.find(([, [label]]) => label === unit[0])?.[0];
  if (known) return quotedItem("", { name, qty: String(round(qty)), unit: known, detail });
  return quotedItem("", { name, qty: "1", unit: "job", detail: [`${round(qty)} ${t(unit)}`, detail].filter(Boolean).join("\n") });
};

/* ── Drawing ─────────────────────────────────────────── */

const words = {
  en: { quotation: "QUOTATION", invoice: "INVOICE", receipt: "MONEY RECEIPT", delivery: "DELIVERY NOTE", order: "PURCHASE ORDER", deliverBy: "Deliver by", supplier: "Supplier", checked: "Received in good condition", number: "Number", date: "Date", until: "Valid until", due: "Pay by", to: "To", n: "No.", what: "Description", qty: "Qty", unit: "Unit", price: "Price", sum: "Amount", sub: "Subtotal", less: "Discount", tax: "Tax", total: "Total", paid: "Paid", left: "Balance due", later: "To be confirmed", notes: "Notes", bank: "Payment details", page: "Page", of: "of", sign: "Authorised signature", accept: "Accepted by the customer", got: "Received from", sumOf: "The sum of", by: "Paid by", forWhat: "Payment for", taker: "Received by", giver: "Paid by", draft: "Draft. We confirm prices, sizes and dates with you before any work starts." },
  ar: { quotation: "عرض سعر", invoice: "فاتورة", receipt: "سند قبض", delivery: "إشعار تسليم", order: "أمر شراء", deliverBy: "التسليم قبل", supplier: "المورد", checked: "استلمت بحالة جيدة", number: "الرقم", date: "التاريخ", until: "صالح حتى", due: "الاستحقاق", to: "إلى", n: "م", what: "البيان", qty: "الكمية", unit: "الوحدة", price: "السعر", sum: "المبلغ", sub: "المجموع", less: "الخصم", tax: "الضريبة", total: "الإجمالي", paid: "المدفوع", left: "المتبقي", later: "يحدد لاحقاً", notes: "ملاحظات", bank: "بيانات الدفع", page: "صفحة", of: "من", sign: "التوقيع المعتمد", accept: "موافقة العميل", got: "استلمنا من", sumOf: "مبلغ وقدره", by: "طريقة الدفع", forWhat: "وذلك عن", taker: "المستلم", giver: "الدافع", draft: "مسودة. نؤكد الأسعار والمقاسات والمواعيد معكم قبل بدء أي عمل." },
};
const M = 15;
const FULL = 210 - M * 2;
const END = 210 - M;

const letterhead = (paper, d, logo, w) => {
  const aside = logo ? 24 : 0;
  const wide = FULL - aside - 62;
  if (logo) paper.image(logo, M, 11, 20, 20);
  let y = 10.5;
  y += paper.text(d.from.name || " ", { x: M + aside, w: wide, y, pt: 11.5, weight: 700, line: 1.3, max: 2 });
  y += paper.text(d.from.more, { x: M + aside, w: wide, y, pt: 8.5, color: GREY, line: 1.45, max: 5 });
  const right = { x: END - 60, w: 60, align: "end", max: 1 };
  let side = 10;
  side += paper.text(w[d.kind], { ...right, y: side, pt: 17, weight: 700, color: d.color });
  const until = d.until && ["quotation", "invoice", "order"].includes(d.kind) && [{ quotation: w.until, invoice: w.due, order: w.deliverBy }[d.kind], longDate(d.until, d.lang)];
  for (const [label, text] of [[w.number, d.number], [w.date, longDate(d.date, d.lang)], until].filter(Boolean)) side += paper.text(`${label}: ${text}`, { ...right, y: side, pt: 9 });
  paper.y = Math.max(y, side, logo ? 33 : 0) + 3;
  paper.rule(d.color, { thick: 0.5 });
  paper.y += 5;
};

/** Half a page tall, as in a receipt book. */
const drawReceipt = (paper, d, w, stamp) => {
  const amount = value(d.amount) || 0;
  const row = (label, text) => {
    paper.text(label, { w: 42, y: paper.y, pt: 10.5, color: GREY });
    paper.text(text || " ", { x: M + 44, w: FULL - 44, pt: 11, weight: 600 });
    paper.rule("#CFC9BF", { x: M + 44, w: FULL - 44, y: paper.y + 0.3 });
    paper.y += 3;
  };
  row(w.got, d.to.name);
  row(w.sumOf, amount ? inWords(amount, d.currency, d.lang) : "");
  row(w.forWhat, d.forWhat);
  row(w.by, [found(payments, d.method, d.lang), d.methodMore].filter(Boolean).join(d.lang === "ar" ? "، " : ", "));
  const at = Math.max(paper.y + 4, 106);
  paper.rect(light(d.color, 0.9), M, at, 62, 16).frame(d.color, M, at, 62, 16, 0.4);
  paper.text(`${d.currency} ${money(amount)}`, { x: M + 3, w: 56, y: at + 3.6, pt: 16, weight: 700, color: d.color, align: "center", max: 1, ltr: true });
  if (stamp) paper.image(stamp, 152, at - 13, 39, 23);
  [w.giver, w.taker].forEach((label, i) => {
    const x = 102 + i * 48;
    paper.rule(INK, { x, w: 43, y: at + 11 });
    paper.text(label, { x, w: 43, y: at + 12, pt: 9, color: GREY, align: "center" });
  });
};

/** `pictures[i]`, when there is one, is shown beside line i. */
export function drawDocument(d, logo, pictures, k, stamp) {
  const w = words[d.lang];
  const { color } = d;
  const receipt = d.kind === "receipt";
  const paper = createPaper({ size: receipt ? [210, 148] : [210, 297], k, rtl: d.lang === "ar", margin: [15, M, 20], onPage: (p) => p.rect(color, 0, 0, 210, 4) });
  letterhead(paper, d, logo, w);
  if (receipt) {
    drawReceipt(paper, d, w, stamp);
    return paper;
  }
  const total = sums(d);

  paper.text(d.kind === "order" ? w.supplier : w.to, { pt: 9, color: GREY });
  paper.text(d.to.name || " ", { pt: 11.5, weight: 700 });
  if (d.to.more) paper.text(d.to.more, { pt: 9.5, color: GREY });
  paper.y += 4;

  /* The lines */
  const delivery = d.kind === "delivery"; // what was handed over, without prices
  const columns = delivery
    ? [[w.n, 10], [w.what, 120], [w.qty, 25, "end"], [w.unit, 25, "end"]]
    : [[w.n, 10], [w.what, 76], [w.qty, 17, "end"], [w.unit, 17, "end"], [w.price, 28, "end"], [w.sum, 32, "end"]];
  const cells = (texts, at, options) => {
    let x = M;
    texts.forEach((text, i) => {
      const [, wide, align = "start"] = columns[i];
      if (text) paper.text(text, { x: x + 2, w: wide - 4, y: at, pt: 9.5, align, ...options });
      x += wide;
    });
  };
  const head = () => {
    paper.rect(color, M, paper.y, FULL, 8);
    cells(columns.map(([label]) => label), paper.y + 1.5, { color: "#FFFFFF", weight: 600, max: 1 });
    paper.y += 8;
  };
  head();
  d.items.forEach((item, i) => {
    const picture = pictures?.[i];
    const [x, wide] = [M + 12 + (picture ? 22 : 0), columns[1][1] - 4 - (picture ? 22 : 0)];
    const tall = (text, pt, weight) => (text ? paper.lines(text, wide, pt, weight).length * pt * 0.3528 * 1.5 : 0);
    const high = Math.max(tall(item.name || " ", 9.5, 600) + tall(item.detail, 8.5) + 3.4, picture ? 22 : 8.5);
    if (paper.y + high > paper.bottom) { paper.newPage(); paper.y += 2; head(); }
    const at = paper.y + 1.7;
    const price = value(item.price);
    cells([String(i + 1), "", item.qty, found(units, item.unit, d.lang), price === null ? w.later : money(price), price === null ? "" : money(total.rows[i])].slice(0, columns.length), at, { max: 2 });
    if (picture) paper.image(picture, M + 12, paper.y + 1.5, 19, 19);
    const named = paper.text(item.name || " ", { x, w: wide, y: at, pt: 9.5, weight: 600 });
    if (item.detail) paper.text(item.detail, { x, w: wide, y: at + named, pt: 8.5, color: GREY });
    paper.y += high;
    paper.rule();
  });

  /* The sums */
  paper.y += 3;
  const priced = total.rows.some((n) => n !== null);
  const amounts = delivery ? [] : [
    (total.less || total.added) && [w.sub, total.sub],
    total.less && [w.less, -total.less],
    total.added && [`${w.tax} ${value(d.tax)}%`, total.added],
    [w.total, total.total, true],
    d.kind === "invoice" && total.had && [w.paid, -total.had],
    d.kind === "invoice" && total.had && [w.left, total.due, true],
  ].filter(Boolean);
  if (!delivery) paper.need(amounts.length * 7 + 12);
  for (const [label, n, strong] of amounts) {
    if (strong) paper.rect(light(color, 0.9), END - 84, paper.y, 84, 8);
    const type = { y: paper.y + (strong ? 1.3 : 0.8), pt: strong ? 11 : 10, weight: strong ? 700 : 400, color: strong ? color : INK, max: 1 };
    paper.text(label, { x: END - 82, w: 34, ...type });
    paper.text(priced ? `${d.currency} ${money(n)}${strong && total.open ? " +" : ""}` : w.later, { x: END - 48, w: 46, align: "end", ...type });
    paper.y += strong ? 9 : 7;
  }
  if (priced && !total.open && !delivery) {
    paper.y += 1;
    paper.text(inWords(d.kind === "invoice" && total.had ? Math.max(total.due, 0) : total.total, d.currency, d.lang), { pt: 9.5, weight: 600, align: "end" });
  }
  const notes = [d.official && w.draft, d.notes].filter(Boolean).join("\n");
  if (notes) {
    paper.y += 4;
    paper.need(14);
    paper.text(w.notes, { pt: 10, weight: 700 });
    paper.text(notes, { pt: 9.5, color: dark(GREY, 0.1) });
  }

  if (d.bank && (d.kind === "invoice" || d.kind === "quotation")) {
    paper.y += 4;
    paper.need(18);
    paper.text(w.bank, { pt: 10, weight: 700 });
    paper.text(d.bank, { pt: 9.5, color: dark(GREY, 0.1) });
  }

  if (!d.official) {
    paper.need(stamp ? 36 : 30);
    if (stamp) {
      paper.y += 6;
      paper.image(stamp, M, paper.y - 5, 60, 24);
    }
    const at = paper.y + 20;
    for (const [x, label] of [[M, w.sign], d.kind === "quotation" && [130, w.accept], delivery && [130, w.checked]].filter(Boolean)) {
      paper.rule(INK, { x, w: 65, y: at });
      paper.text(label, { x, w: 65, y: at + 1, pt: 9, color: GREY });
    }
  }
  paper.pages.forEach((_, i) =>
    paper.onSheet(i, (p) => {
      p.rule("#D9D4CB", { y: 283 });
      p.text([d.from.name, d.number].filter(Boolean).join("   |   "), { y: 284.5, w: 130, pt: 8, color: GREY, max: 1 });
      p.text(`${w.page} ${i + 1} ${w.of} ${paper.pages.length}`, { x: 150, w: 45, y: 284.5, pt: 8, color: GREY, align: "end" });
    })
  );
  return paper;
}
