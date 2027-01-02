// Monthly statements: the salaries of every employee on one sheet, and a customer's
// account with a running balance.

import { GREY, INK, createPaper } from "./paper";
import { money } from "./documents";
import { salaryOf } from "./salary";

const n = (v) => Number(String(v ?? "").replace(/,/g, "")) || 0;
const words = {
  en: {
    payroll: "Monthly salary statement", account: "Statement of account", month: "Month", name: "Employee", basic: "Basic", allow: "Allowances", over: "Overtime", less: "Deductions", net: "Net salary", total: "Total",
    date: "Date", details: "Details", debit: "Charged", credit: "Paid", balance: "Balance", opening: "Opening balance", closing: "Balance due", to: "Customer", currency: "All amounts in QAR", sign: ["Prepared by", "Approved by"], staff: "employees", sign2: ["For the company", "Customer"],
  },
  ar: {
    payroll: "كشف الرواتب الشهري", account: "كشف حساب", month: "الشهر", name: "الموظف", basic: "الأساسي", allow: "البدلات", over: "الإضافي", less: "الاستقطاعات", net: "الصافي", total: "المجموع",
    date: "التاريخ", details: "البيان", debit: "مدين", credit: "مدفوع", balance: "الرصيد", opening: "الرصيد الافتتاحي", closing: "الرصيد المستحق", to: "العميل", currency: "جميع المبالغ بالريال القطري", sign: ["أعدّه", "اعتمده"], staff: "موظف", sign2: ["عن الشركة", "العميل"],
  },
};
export const monthText = (ym, lang) => {
  const [y, m] = String(ym || "").split("-").map(Number);
  return y && m ? new Date(y, m - 1, 1).toLocaleDateString(lang === "ar" ? "ar-QA" : "en-GB", { month: "long", year: "numeric" }) : "";
};

/** Company name, details and logo over a coloured line. */
export function letterhead(paper, s, logo) {
  const start = paper.y;
  const aside = logo ? 30 : 0;
  if (logo) paper.image(logo, paper.side, start, 26, 20);
  const [x, w] = [paper.side + aside, paper.inner - aside];
  let y = start + paper.text(s.company || " ", { x, w, y: start, pt: 15, weight: 700 });
  if (s.companyMore) y += paper.text(s.companyMore, { x, w, y, pt: 9.5, color: GREY });
  paper.y = Math.max(y, logo ? start + 20 : 0) + 4;
  paper.rect("#8A1538", paper.side, paper.y, paper.inner, 0.8);
  paper.y += 6;
}

/** A table that runs on to new pages and repeats its titles. columns = [title, share, numbers] */
function table(paper, columns, rows, total) {
  const all = columns.reduce((sum, [, share]) => sum + share, 0);
  const places = [];
  let x = paper.side;
  for (const [, share] of columns) { const w = (paper.inner * share) / all; places.push([x, w]); x += w; }
  const cells = (row, look, y) => Math.max(...row.map((v, i) => paper.text(v, { x: places[i][0] + 1.5, w: places[i][1] - 3, y, pt: 9, align: columns[i][2] ? "end" : "start", ltr: columns[i][2], ...look })));
  const heads = () => {
    paper.rect("#8A1538", paper.side, paper.y, paper.inner, 8);
    columns.forEach(([title], i) => paper.text(title, { x: places[i][0] + 1.5, w: places[i][1] - 3, y: paper.y + 1.6, pt: 8.5, weight: 600, color: "#FFFFFF", align: columns[i][2] ? "end" : "start", max: 1 }));
    paper.y += 9;
  };
  heads();
  rows.forEach((row, i) => {
    const tall = Math.max(...row.map((v, k) => paper.lines(v, places[k][1] - 3, 9).length)) * 4.8 + 2.4;
    const page = paper.pages.length;
    paper.need(tall + 2);
    if (paper.pages.length > page) heads();
    if (i % 2) paper.rect("#F7F4EF", paper.side, paper.y, paper.inner, tall);
    cells(row, {}, paper.y + 1.2);
    paper.y += tall;
  });
  paper.need(12);
  paper.rule(INK, { y: paper.y + 0.5, thick: 0.4 });
  cells(total, { weight: 700, pt: 9.5 }, paper.y + 2.4);
  paper.y += 12;
}
const signs = (paper, labels, stamp) => {
  paper.need(32);
  paper.y += 20;
  const w = paper.inner / 2.6;
  if (stamp) paper.image(stamp, paper.side + 6, paper.y - 21, w - 12, 20);
  labels.forEach((label, i) => {
    const x = paper.side + i * (paper.inner - w);
    paper.rule(INK, { x, w, y: paper.y });
    paper.text(label, { x, w, y: paper.y + 2, pt: 9, color: GREY });
  });
};

export function drawPayroll(s, logo, stamp, k) {
  const w = words[s.lang];
  const paper = createPaper({ k, rtl: s.lang === "ar", margin: [16, 14, 16] });
  letterhead(paper, s, logo);
  const people = s.staff.filter((e) => e.name || e.qid);
  paper.text(w.payroll, { pt: 17, weight: 700 });
  paper.text(`${w.month}: ${monthText(s.month, s.lang)}   ${people.length} ${w.staff}   ${w.currency}`, { pt: 10, color: GREY });
  paper.y += 5;
  const figures = people.map((e) => salaryOf(e, s));
  const sum = (key) => figures.reduce((t, f) => t + f[key], 0);
  table(paper, [["#", 0.6], [w.name, 3.6], [w.basic, 1.6, true], [w.allow, 1.6, true], [w.over, 1.5, true], [w.less, 1.7, true], [w.net, 1.8, true]],
    people.map((e, i) => [String(i + 1), [e.name, e.qid].filter(Boolean).join("\n"), money(figures[i].basic), money(figures[i].allowances), money(figures[i].overtime), money(figures[i].deductions), money(figures[i].net)]),
    ["", w.total, money(sum("basic")), money(sum("allowances")), money(sum("overtime")), money(sum("deductions")), money(sum("net"))]);
  signs(paper, w.sign, stamp);
  return paper;
}

/** The balance after each line of an account. */
export function accountOf(a) {
  let balance = n(a.opening);
  const rows = a.lines.map((l) => { balance += n(l.debit) - n(l.credit); return { ...l, balance }; });
  return { rows, balance, debit: a.lines.reduce((t, l) => t + n(l.debit), 0), credit: a.lines.reduce((t, l) => t + n(l.credit), 0) };
}
export function drawAccount(s, logo, stamp, k) {
  const w = words[s.lang];
  const a = s.account;
  const paper = createPaper({ k, rtl: s.lang === "ar", margin: [16, 14, 16] });
  letterhead(paper, s, logo);
  paper.text(w.account, { pt: 17, weight: 700 });
  paper.text(`${w.month}: ${monthText(s.month, s.lang)}   ${w.currency}`, { pt: 10, color: GREY });
  paper.y += 3;
  if (a.name || a.more) {
    paper.text(w.to, { pt: 8.5, color: GREY });
    paper.text(a.name, { pt: 11.5, weight: 700 });
    if (a.more) paper.text(a.more, { pt: 9.5, color: GREY });
  }
  paper.y += 5;
  const { rows, balance, debit, credit } = accountOf(a);
  const day = (d) => (d ? d.split("-").reverse().join("/") : "");
  table(paper, [[w.date, 1.5], [w.details, 4], [w.debit, 1.6, true], [w.credit, 1.6, true], [w.balance, 1.8, true]],
    [["", w.opening, "", "", money(n(a.opening))], ...rows.filter((r) => r.details || n(r.debit) || n(r.credit)).map((r) => [day(r.date), r.details, n(r.debit) ? money(n(r.debit)) : "", n(r.credit) ? money(n(r.credit)) : "", money(r.balance)])],
    ["", w.total, money(debit), money(credit), money(balance)]);
  paper.need(16);
  paper.rect("#8A1538", paper.side, paper.y, paper.inner, 12, 1.5);
  paper.text(w.closing, { x: paper.side + 4, y: paper.y + 2, pt: 12.5, weight: 700, color: "#FFFFFF" });
  paper.text(`QAR ${money(balance)}`, { x: paper.side, w: paper.inner - 4, y: paper.y + 2, pt: 12.5, weight: 700, color: "#FFFFFF", align: "end", ltr: true });
  paper.y += 17;
  if (a.notes) paper.text(a.notes, { pt: 9.5, color: GREY });
  signs(paper, w.sign2, stamp);
  return paper;
}
