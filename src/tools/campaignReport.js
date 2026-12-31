// The ads report as printed pages: totals, each campaign and what to do next.

import { GREY, INK, createPaper } from "./paper";
import { longDate, today } from "./dates";
import { adviceFor, apps, readCampaign, stages, states, totalsOf } from "./campaigns";
import { isArabic, t } from "../i18n";

export const plain = (n, digits = 0) => (n === null || n === undefined ? "–" : n.toLocaleString("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }));
const nameOf = (list, key) => t(list.find(([k]) => k === key)[1]);
const MAROON = "#8A1538";

export function drawReport(data, from, to, k = 4) {
  const inside = (d) => (!from || d >= from) && (!to || d <= to);
  const campaigns = data.campaigns.map((c) => readCampaign({ ...c, results: c.results.filter((r) => inside(r.date)) })).filter((c) => c.results.length || c.status !== "ended");
  const all = totalsOf(campaigns.flatMap((c) => c.results));
  const paper = createPaper({ k, rtl: isArabic, margin: [16, 14, 16], onPage: (p, n) => { p.rect(MAROON, 0, 0, 210, 4); p.text(String(n), { x: 14, w: 182, y: 285, pt: 8, color: GREY, align: "center" }); } });
  paper.text(data.name || t(["Advertising report", "تقرير الإعلانات"]), { pt: 20, weight: 700 });
  paper.text(`${t(["Advertising report", "تقرير الإعلانات"])}  ·  ${from ? longDate(from, isArabic ? "ar" : "en") : ""}${from ? " – " : ""}${longDate(to || today(), isArabic ? "ar" : "en")}`, { pt: 10, color: GREY });
  paper.y += 5;
  const boxes = [[["Spent, QAR", "الإنفاق بالريال"], plain(all.spent)], [["Messages and leads", "الرسائل والعملاء"], plain(all.leads)], [["Cost of each, QAR", "تكلفة كل منها"], plain(all.perLead, 2)], [["Sales", "المبيعات"], plain(all.sales)], [["Money back for each riyal", "العائد لكل ريال"], plain(all.back, 1)]];
  const wide = (182 - 4 * 3) / 5;
  boxes.forEach(([label, value], i) => { const x = 14 + i * (wide + 3); paper.rect("#F4F1EC", x, paper.y, wide, 25, 2); paper.text(value, { x: x + 3, w: wide - 6, y: paper.y + 3, pt: 17, weight: 700, ltr: true, align: isArabic ? "end" : "start" }); paper.text(t(label), { x: x + 3, w: wide - 6, y: paper.y + 13.5, pt: 7.5, color: GREY, max: 2, line: 1.3 }); });
  paper.y += 33;
  const heads = [[["Campaign", "الحملة"], 14, 50], [["Where", "أين"], 65, 24], [["Spent", "الإنفاق"], 90, 20], [["Views", "المشاهدات"], 111, 21], [["Clicks", "النقرات"], 133, 17], [["Messages", "الرسائل"], 151, 19], [["Cost of one", "التكلفة"], 171, 25]];
  const row = (cells, options, high) => { paper.need(high); const y = paper.y; let most = 0; heads.forEach(([, x, w], i) => { most = Math.max(most, paper.text(cells[i], { x, w, y: y + 1.6, pt: 9, align: i > 1 ? "end" : "start", max: 2, line: 1.35, ...options })); }); paper.y = y + Math.max(high, most + 3.4); paper.rule("#D9D4CB"); };
  paper.text(t(["Campaigns", "الحملات"]), { pt: 13, weight: 700, color: MAROON });
  paper.y += 1;
  row(heads.map(([h]) => t(h)), { color: GREY, pt: 8 }, 8);
  for (const c of campaigns) row([`${c.name || "–"}\n${nameOf(states, c.status)}`, nameOf(apps, c.app), plain(c.totals.spent), plain(c.totals.views), plain(c.totals.clicks), plain(c.totals.leads), plain(c.totals.perLead, 2)], {}, 9);
  row([t(["Total", "الإجمالي"]), "", plain(all.spent), plain(all.views), plain(all.clicks), plain(all.leads), plain(all.perLead, 2)], { weight: 700 }, 9);
  const people = data.people.filter((p) => inside(p.added));
  if (people.length) {
    paper.y += 8; paper.need(24);
    paper.text(t(["Customers who wrote", "العملاء الذين راسلوا"]), { pt: 13, weight: 700, color: MAROON });
    paper.text(stages.map(([key, label]) => `${t(label)}: ${people.filter((p) => p.stage === key).length}`).join("     "), { pt: 10 });
  }
  const advice = adviceFor(data);
  if (advice.length) {
    paper.y += 8; paper.need(24);
    paper.text(t(["What to do next", "الخطوات التالية"]), { pt: 13, weight: 700, color: MAROON });
    for (const a of advice) paper.text(`•  ${t(a.text)}`, { pt: 10, color: INK });
  }
  return paper;
}

/** The same in a few lines, to send in a chat. */
export const reportText = (data, from, to) => {
  const inside = (d) => (!from || d >= from) && (!to || d <= to);
  const rows = data.campaigns.map((c) => readCampaign({ ...c, results: c.results.filter((r) => inside(r.date)) })).filter((c) => c.results.length);
  const all = totalsOf(rows.flatMap((c) => c.results));
  return [
    `*${data.name || t(["Advertising report", "تقرير الإعلانات"])}*`,
    `${t(["Spent", "الإنفاق"])}: QAR ${plain(all.spent)}`, `${t(["Messages", "الرسائل"])}: ${plain(all.leads)}`, `${t(["Cost of each message", "تكلفة كل رسالة"])}: QAR ${plain(all.perLead, 2)}`, ...(all.sales ? [`${t(["Sales", "المبيعات"])}: ${plain(all.sales)}`] : []),
    "", ...rows.map((c) => `- ${c.name}: QAR ${plain(c.totals.spent)}, ${plain(c.totals.leads)} ${t(["messages", "رسالة"])}`),
  ].join("\n");
};

export const reportTable = (data) => {
  const cell = (v) => { const s = String(v ?? ""); const safe = /^[=+@-]/.test(s) && Number.isNaN(Number(s)) ? `'${s}` : s; return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe; };
  return `\uFEFF${[["Campaign name", "App", "Date", "Amount spent", "Impressions", "Clicks", "Results", "Sales", "Revenue"], ...data.campaigns.flatMap((c) => c.results.map((r) => [c.name, c.app, r.date, r.spent, r.views, r.clicks, r.leads, r.sales, r.revenue]))].map((r) => r.map(cell).join(",")).join("\n")}`;
};
