// Salary slip sums and the slip itself. The WPS file is made in wps.js.
//
// Overtime follows the usual Qatar practice: the hourly rate is the basic salary
// divided by 30 days and by the daily hours, paid at 125% for ordinary overtime
// and at 150% for night work, the weekly rest day and holidays. Both rates can be
// changed on the form, because contracts differ.

import { GREY, INK, createPaper } from "./paper";
import { money } from "./documents";
import { letterhead } from "./statements";

export const blankEmployee = {
  name: "", qid: "", visa: "", number: "", job: "", bank: "", iban: "",
  basic: "", housing: "", transport: "", food: "", other: "",
  ot1: "", ot2: "", absent: "", advance: "", loan: "", deduct: "", why: "", days: "30",
};

const n = (v) => Math.max(0, Number(String(v ?? "").replace(/,/g, "")) || 0);
const round2 = (v) => Math.round(v * 100) / 100;

/** Every figure of one employee's month. */
export function salaryOf(e, { hours = 8, rate1 = 125, rate2 = 150 } = {}) {
  const basic = n(e.basic);
  const allowances = n(e.housing) + n(e.transport) + n(e.food) + n(e.other);
  const hourly = basic / 30 / Math.max(1, n(hours) || 8);
  const ot1 = round2(n(e.ot1) * hourly * (n(rate1) / 100));
  const ot2 = round2(n(e.ot2) * hourly * (n(rate2) / 100));
  const overtime = round2(ot1 + ot2);
  const gross = round2(basic + allowances + overtime);
  const absence = round2(((basic + allowances) / 30) * n(e.absent));
  const deductions = round2(absence + n(e.advance) + n(e.loan) + n(e.deduct));
  return { basic, allowances, hourly: round2(hourly), ot1, ot2, overtime, gross, absence, deductions, net: round2(gross - deductions) };
}

const words = {
  en: {
    title: "Salary slip", month: "Month", employee: "Employee", qid: "Qatar ID", number: "Employee no.", job: "Job title", bank: "Bank account",
    earnings: "Earnings", deductions: "Deductions", basic: "Basic salary", housing: "Housing allowance", transport: "Transport allowance",
    food: "Food allowance", other: "Other allowance", ot1: "Overtime", ot2: "Overtime (night, rest day, holiday)", absent: "Unpaid absence",
    advance: "Salary advance", loan: "Loan instalment", deduct: "Other deductions", gross: "Total earnings", totalDeductions: "Total deductions",
    net: "Net salary", hours: "hours", days: "days", at: "at", sign: ["Prepared by", "Received by (employee)"], currency: "QAR",
  },
  ar: {
    title: "قسيمة الراتب", month: "الشهر", employee: "الموظف", qid: "البطاقة الشخصية", number: "الرقم الوظيفي", job: "المسمى الوظيفي", bank: "الحساب البنكي",
    earnings: "الاستحقاقات", deductions: "الاستقطاعات", basic: "الراتب الأساسي", housing: "بدل السكن", transport: "بدل المواصلات",
    food: "بدل الطعام", other: "بدلات أخرى", ot1: "العمل الإضافي", ot2: "العمل الإضافي (ليلي، راحة، عطلة)", absent: "غياب بدون أجر",
    advance: "سلفة على الراتب", loan: "قسط قرض", deduct: "استقطاعات أخرى", gross: "إجمالي الاستحقاقات", totalDeductions: "إجمالي الاستقطاعات",
    net: "صافي الراتب", hours: "ساعة", days: "يوم", at: "بنسبة", sign: ["أعدّه", "استلمه (الموظف)"], currency: "ر.ق",
  },
};

const monthName = (ym, lang) => {
  const [y, m] = String(ym || "").split("-").map(Number);
  if (!y || !m) return "";
  return new Date(y, m - 1, 1).toLocaleDateString(lang === "ar" ? "ar-QA" : "en-GB", { month: "long", year: "numeric" });
};

/** Draws one salary slip. s = { lang, company, companyMore, month, hours, rate1, rate2, employee } */
export function drawSlip(s, logo, stamp, k) {
  const w = words[s.lang];
  const paper = createPaper({ k, rtl: s.lang === "ar", margin: [18, 18, 18] });
  const e = s.employee;
  const f = salaryOf(e, s);
  const cash = (v) => `${money(v)}`;

  letterhead(paper, s, logo);
  paper.text(w.title, { pt: 17, weight: 700 });
  paper.text(`${w.month}: ${monthName(s.month, s.lang)}`, { pt: 11, color: GREY });
  paper.y += 5;

  // Employee details in two columns.
  const half = paper.inner / 2;
  const details = [[w.employee, e.name], [w.number, e.number], [w.qid, e.qid], [w.job, e.job], [w.bank, [e.bank, e.iban].filter(Boolean).join(" ")]].filter(([, v]) => v);
  details.forEach(([label, value], i) => {
    const x = paper.side + (i % 2) * half;
    const y = paper.y + Math.floor(i / 2) * 11;
    paper.text(label, { x, w: half - 4, y, pt: 8.5, color: GREY });
    paper.text(value, { x, w: half - 4, y: y + 4.2, pt: 10.5, weight: 600 });
  });
  paper.y += Math.ceil(details.length / 2) * 11 + 6;

  const table = (title, rows, totalLabel, total) => {
    paper.rect("#F3EEE7", paper.side, paper.y, paper.inner, 8);
    paper.text(title, { y: paper.y + 0.6, pt: 10.5, weight: 700, x: paper.side + 3 });
    paper.text(w.currency, { y: paper.y + 0.6, pt: 9.5, color: GREY, x: paper.side, w: paper.inner - 3, align: "end" });
    paper.y += 9;
    for (const [label, value] of rows) {
      paper.text(label, { y: paper.y, pt: 10, x: paper.side + 3, w: paper.inner - 40 });
      paper.text(cash(value), { y: paper.y, pt: 10, x: paper.side, w: paper.inner - 3, align: "end", ltr: true });
      paper.y += 6.5;
      paper.rule("#ECE7DF", { y: paper.y - 0.6 });
    }
    paper.text(totalLabel, { y: paper.y + 0.5, pt: 10.5, weight: 700, x: paper.side + 3 });
    paper.text(cash(total), { y: paper.y + 0.5, pt: 10.5, weight: 700, x: paper.side, w: paper.inner - 3, align: "end", ltr: true });
    paper.y += 12;
  };

  const earn = [
    [w.basic, f.basic],
    ...[["housing", e.housing], ["transport", e.transport], ["food", e.food], ["other", e.other]].filter(([, v]) => n(v)).map(([key, v]) => [w[key], n(v)]),
    ...(f.ot1 ? [[`${w.ot1}: ${n(e.ot1)} ${w.hours} ${w.at} ${n(s.rate1)}%`, f.ot1]] : []),
    ...(f.ot2 ? [[`${w.ot2}: ${n(e.ot2)} ${w.hours} ${w.at} ${n(s.rate2)}%`, f.ot2]] : []),
  ];
  table(w.earnings, earn, w.gross, f.gross);
  const less = [
    ...(f.absence ? [[`${w.absent}: ${n(e.absent)} ${w.days}`, f.absence]] : []),
    ...[["advance", e.advance], ["loan", e.loan], ["deduct", e.deduct]].filter(([, v]) => n(v)).map(([key, v]) => [key === "deduct" && e.why ? e.why : w[key], n(v)]),
  ];
  if (less.length) table(w.deductions, less, w.totalDeductions, f.deductions);

  paper.rect("#8A1538", paper.side, paper.y, paper.inner, 13, 1.5);
  paper.text(w.net, { y: paper.y + 2.2, pt: 13, weight: 700, color: "#FFFFFF", x: paper.side + 4 });
  paper.text(`${w.currency} ${cash(f.net)}`, { y: paper.y + 2.2, pt: 13, weight: 700, color: "#FFFFFF", x: paper.side, w: paper.inner - 4, align: "end" });
  paper.y += 30;

  const third = paper.inner / 2.4;
  if (stamp) paper.image(stamp, paper.side + 6, paper.y - 16, third - 12, 16);
  w.sign.forEach((label, i) => {
    const x = paper.side + i * (paper.inner - third);
    paper.rule(INK, { x, w: third, y: paper.y });
    paper.text(label, { x, w: third, y: paper.y + 2, pt: 9, color: GREY });
  });
  return paper;
}
