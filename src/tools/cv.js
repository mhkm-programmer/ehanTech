// Draws a CV on paper in one of three layouts.

import { A4, GREY, INK, createPaper } from "./paper";
import { longDate } from "./dates";
import { dark, light } from "./paint";

const headings = {
  en: { profile: "Profile", work: "Work experience", study: "Education", skills: "Skills", languages: "Languages", details: "Personal details", contact: "Contact", more: "More information", name: "Your name", role: "The job you want", nationality: "Nationality", birth: "Date of birth", visa: "Visa status", licence: "Driving licence" },
  ar: { profile: "نبذة", work: "الخبرة العملية", study: "المؤهلات العلمية", skills: "المهارات", languages: "اللغات", details: "البيانات الشخصية", contact: "التواصل", more: "معلومات إضافية", name: "الاسم الكامل", role: "الوظيفة المطلوبة", nationality: "الجنسية", birth: "تاريخ الميلاد", visa: "حالة الإقامة", licence: "رخصة القيادة" },
};

export const cvStyles = [["side", ["Coloured side", "عمود جانبي ملون"]], ["band", ["Coloured top", "شريط علوي ملون"]], ["plain", ["Plain, for online applications", "بسيط للتقديم الإلكتروني"]]];
export const blankCv = {
  style: "side", color: "#8A1538", lang: "en", name: "", role: "", phone: "", email: "", place: "", nationality: "", birth: "", visa: "", licence: "", photo: "", profile: "",
  work: [{ role: "", company: "", place: "", dates: "", text: "" }], study: [{ course: "", school: "", dates: "" }], skills: "", languages: "", more: "",
};
export const exampleCv = {
  ...blankCv, name: "Sample Name", role: "Sales Executive", phone: "+974 0000 0000", email: "name@example.com", place: "Doha, Qatar", nationality: "Your nationality", visa: "Transferable, notice 1 month", licence: "Qatar, light vehicle",
  profile: "Sales executive with five years in retail and trading. Used to walk-in customers, quotations and stock, and to working in a team from several countries.",
  work: [
    { role: "Sales Executive", company: "Example Trading Co.", place: "Doha", dates: "2022 to now", text: "Serves walk-in and phone customers every day.\nPrepares quotations, invoices and delivery notes.\nChecks stock every week and orders what is short." },
    { role: "Shop Assistant", company: "Example Stores", place: "Doha", dates: "2019 to 2022", text: "Arranged displays and kept prices up to date.\nHandled cash and card payments." },
  ],
  study: [{ course: "Diploma in Business Studies", school: "Example College", dates: "2018" }],
  skills: "Customer service\nQuotations and invoices\nMicrosoft Excel and Word\nStock control", languages: "English: good\nArabic: basic",
};

const list = (text) => text.split("\n").map((row) => row.trim()).filter(Boolean);

export function drawCv(cv, photo, k) {
  const rtl = cv.lang === "ar";
  const say = headings[cv.lang];
  const { color, style } = cv;
  const details = ["nationality", "birth", "visa", "licence"].filter((key) => cv[key]).map((key) => [say[key], key === "birth" ? longDate(cv.birth, cv.lang) : cv[key]]);
  const contact = [[cv.phone, true], [cv.email, true], [cv.place]].filter(([text]) => text);
  const SIDE = 66;

  const paper = createPaper({
    size: A4, k, rtl, margin: [16, 16, 14],
    onPage: (p) => { if (style === "side") p.rect(dark(color, 0.15), 0, 0, SIDE, 297); },
  });

  /* The main column: text that runs over as many pages as it needs. */
  const x = style === "side" ? SIDE + 11 : 16;
  const w = 210 - x - (style === "side" ? 13 : 16);
  const title = (text) => {
    paper.y += 4;
    paper.need(20);
    paper.text(text, { x, w, pt: 12.5, weight: 700, color: style === "plain" ? INK : color });
    paper.rule(style === "plain" ? INK : light(color, 0.55), { x, w, y: paper.y + 0.6, thick: 0.35 });
    paper.y += 3;
  };
  const points = (text) => {
    for (const row of list(text)) {
      paper.need(5.4);
      paper.rect(style === "plain" ? GREY : color, x + 0.6, paper.y + 2.2, 1.1, 1.1, 0.55);
      paper.text(row.replace(/^[-•*]\s*/, ""), { x: x + 4.5, w: w - 4.5, pt: 10, color: "#36343C" });
    }
  };
  const entry = (what, where, dates, text) => {
    if (![what, where, dates, text].some(Boolean)) return;
    paper.need(14);
    const at = paper.y;
    paper.text(dates, { x: x + w - 44, w: 44, y: at, pt: 9.5, color: GREY, align: "end", max: 1 });
    paper.text(what || where, { x, w: w - 47, pt: 11, weight: 700 });
    if (what && where) paper.text(where, { x, w, pt: 10, weight: 600, color: GREY });
    if (text) { paper.y += 0.8; points(text); }
    paper.y += 3.2;
  };

  const name = cv.name || say.name;
  const role = cv.role || (cv.name ? "" : say.role);
  if (style === "band") {
    const tall = 46;
    paper.rect(color, 0, 0, 210, tall);
    const shift = photo ? 42 : 0;
    if (photo) paper.rect("#FFFFFF", 15, 7, 32, 32, 16).image(photo, 16, 8, 30, 30, { cover: true, round: 1 });
    const size = paper.lines(name, 178 - shift, 24, 700).length > 1 ? 18 : 24;
    const at = 10 + paper.text(name, { x: 16 + shift, w: 178 - shift, y: 10, pt: size, weight: 700, color: "#FFFFFF", max: 1 });
    paper.text(role, { x: 16 + shift, w: 178 - shift, y: at, pt: 12, color: light(color, 0.75), max: 1 });
    paper.text(contact.map(([text]) => text).join("   |   "), { x: 16 + shift, w: 178 - shift, y: at + 8, pt: 9.5, color: "#FFFFFF", max: 1, ltr: true, align: rtl ? "end" : "start" });
    paper.y = tall + 5;
  } else if (style === "plain") {
    const wide = photo ? w - 34 : w;
    if (photo) paper.image(photo, x + w - 28, 14, 28, 35, { cover: true });
    paper.text(name, { x, w: wide, pt: 22, weight: 700 });
    paper.text(role, { x, w: wide, pt: 12, color: GREY });
    for (const [text, ltr] of contact) paper.text(text, { x, w: wide, pt: 10, ltr, align: ltr && rtl ? "end" : "start" });
    if (photo) paper.y = Math.max(paper.y, 50);
  } else {
    paper.text(name, { x, w, pt: 24, weight: 700, line: 1.25 });
    paper.text(role, { x, w, pt: 12.5, color, weight: 600 });
    paper.y += 1;
  }

  if (cv.profile) { title(say.profile); paper.text(cv.profile, { x, w, pt: 10, color: "#36343C" }); paper.y += 2; }
  if (cv.work.some((job) => job.role || job.company || job.text)) {
    title(say.work);
    for (const job of cv.work) entry(job.role, [job.company, job.place].filter(Boolean).join(rtl ? "، " : ", "), job.dates, job.text);
  }
  if (cv.study.some((s) => s.course || s.school)) {
    title(say.study);
    for (const s of cv.study) entry(s.course, s.school, s.dates);
  }
  if (style !== "side") {
    // Short lists sit in two columns.
    const columns = (rows) => {
      const half = Math.ceil(rows.length / 2);
      for (let i = 0; i < half; i++) {
        const [one, two] = [rows[i], rows[i + half]];
        const high = Math.max(...[one, two].filter(Boolean).map((row) => paper.lines(row, w / 2 - 8, 10).length)) * 5.3;
        paper.need(high);
        [one, two].forEach((row, n) => {
          if (!row) return;
          paper.rect(style === "plain" ? GREY : color, x + 0.6 + (n * w) / 2, paper.y + 2.2, 1.1, 1.1, 0.55);
          paper.text(row, { x: x + 4.5 + (n * w) / 2, w: w / 2 - 8, y: paper.y, pt: 10, color: "#36343C" });
        });
        paper.y += high;
      }
      paper.y += 2;
    };
    if (cv.skills) { title(say.skills); columns(list(cv.skills)); }
    if (cv.languages) { title(say.languages); columns(list(cv.languages)); }
    if (details.length) { title(say.details); columns(details.map(([label, value]) => `${label}: ${value}`)); }
  }
  if (cv.more) { title(say.more); paper.text(cv.more, { x, w, pt: 10, color: "#36343C" }); }

  if (style !== "side") return paper;

  /* The side column, made smaller until it fits the first page. */
  const first = createPaper({ size: A4, k: 0.5, rtl });
  const column = (p, scale, real) => {
    const [cx, cw] = [9, SIDE - 17];
    let y = 14;
    const put = (text, more) => { y += p.text(text, { x: cx, w: cw, y, color: "#FFFFFF", ...more, pt: (more?.pt || 9.5) * scale }); };
    if (photo) {
      if (real) p.rect("#FFFFFF", SIDE / 2 - 20.8, y - 0.8, 41.6, 41.6, 20.8).image(photo, SIDE / 2 - 20, y, 40, 40, { cover: true, round: 1 });
      y += 48;
    }
    const part = (text) => { y += 3 * scale; put(text, { pt: 11.5, weight: 700 }); if (real) p.rule(light(color, 0.5), { x: cx, w: cw, y: y + 0.5 }); y += 2.5 * scale; };
    if (contact.length) { part(say.contact); for (const [text, ltr] of contact) { put(text, { ltr, align: ltr && rtl ? "end" : "start" }); y += 0.8; } }
    if (cv.skills) { part(say.skills); for (const row of list(cv.skills)) { put(row); y += 0.6; } }
    if (cv.languages) { part(say.languages); for (const row of list(cv.languages)) { put(row); y += 0.6; } }
    if (details.length) { part(say.details); for (const [label, value] of details) { put(label, { pt: 8.5, color: light(color, 0.7) }); put(value); y += 1; } }
    return y;
  };
  let scale = 1;
  while (scale > 0.6 && column(first, scale) > 285) scale -= 0.05;
  return paper.onSheet(0, (p) => column(p, scale, true));
}
