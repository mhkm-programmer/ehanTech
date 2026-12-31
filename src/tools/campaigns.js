// The sums behind the ads manager: campaigns with their results, the content calendar and the
// customers who wrote in. Plain data in, plain data out. Dates are texts such as 2026-01-31.

import { today } from "./dates.js";

const DAY = 86400000;
const time = (date) => Date.parse(`${date}T00:00:00Z`);
export const daysBetween = (a, b) => Math.round((time(b) - time(a)) / DAY);
export const addDays = (date, n) => new Date(time(date) + n * DAY).toISOString().slice(0, 10);
export const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || "") && !Number.isNaN(time(s));
export const num = (v) => { const n = Number(String(v ?? "").replace(/[^\d.-]/g, "")); return Number.isFinite(n) && n > 0 ? n : 0; };
let last = 0;
export const newId = () => { last = Math.max(Date.now(), last + 1); return last.toString(36); };

export const apps = [
  ["instagram", ["Instagram", "إنستغرام"]], ["facebook", ["Facebook", "فيسبوك"]], ["google", ["Google", "جوجل"]], ["tiktok", ["TikTok", "تيك توك"]],
  ["snapchat", ["Snapchat", "سناب شات"]], ["youtube", ["YouTube", "يوتيوب"]], ["linkedin", ["LinkedIn", "لينكدإن"]], ["x", ["X (Twitter)", "إكس (تويتر)"]], ["whatsapp", ["WhatsApp", "واتساب"]],
];
export const goals = [
  ["messages", ["Messages and calls", "رسائل ومكالمات"]], ["sales", ["Online sales", "مبيعات أونلاين"]], ["visits", ["Website visits", "زيارات الموقع"]], ["awareness", ["Being known", "التعريف بالنشاط"]], ["shop", ["Visits to the shop", "زيارات المحل"]],
];
export const states = [["planned", ["Planned", "مخطط لها"]], ["running", ["Running", "تعمل"]], ["paused", ["Paused", "متوقفة"]], ["ended", ["Ended", "انتهت"]]];
export const stages = [["new", ["New", "جديد"]], ["talking", ["Talking", "قيد التواصل"]], ["quoted", ["Price sent", "أُرسل السعر"]], ["won", ["Won", "تمت الصفقة"]], ["lost", ["Lost", "لم تتم"]]];
export const kinds = [["photo", ["Photo post", "منشور صورة"]], ["reel", ["Reel or video", "ريلز أو فيديو"]], ["story", ["Story", "قصة"]], ["offer", ["Offer", "عرض"]], ["article", ["Article", "مقال"]]];
export const checks = [
  ["offer", ["The offer is clear in the first line", "العرض واضح في السطر الأول"]],
  ["price", ["Price, area and time limit are correct", "السعر والمنطقة ومدة العرض صحيحة"]],
  ["langs", ["Arabic and English have both been read by a person", "راجع شخص النص العربي والإنجليزي"]],
  ["picture", ["The picture is your own or you may use it", "الصورة لك أو يحق لك استخدامها"]],
  ["phone", ["The phone or WhatsApp button has been tried", "تمت تجربة زر الهاتف أو واتساب"]],
  ["page", ["The page opens fast on a phone and shows the same offer", "الصفحة تفتح بسرعة على الهاتف وتعرض العرض نفسه"]],
  ["place", ["Shown only in the area you serve", "يظهر فقط في المنطقة التي تخدمها"]],
  ["cap", ["A daily limit and an end date are set in the app", "تم تحديد حد يومي وتاريخ انتهاء في التطبيق"]],
  ["track", ["The link carries the campaign name", "الرابط يحمل اسم الحملة"]],
  ["reply", ["Someone is ready to answer within the hour", "هناك من يرد خلال ساعة"]],
];

export const empty = { version: 1, name: "", campaigns: [], posts: [], people: [], replies: null };
export const newCampaign = () => ({ id: newId(), name: "", app: "instagram", goal: "messages", status: "planned", budget: "", from: today(), to: today(13), link: "", results: [], checks: {} });

/** A business with three campaigns, to look round in. Made-up numbers. */
export const sample = (words) => {
  const now = today();
  const run = (from, days, rows) => Array.from({ length: days }, (_, i) => ({ id: `${from}-${i}`, date: addDays(from, i * 2), spent: rows[0][i], views: rows[1][i], clicks: rows[2][i], leads: rows[3][i], sales: rows[4][i], revenue: rows[5][i] }));
  const [a, b, c] = [addDays(now, -12), addDays(now, -9), addDays(now, -10)];
  return {
    ...empty, name: words.shop,
    campaigns: [
      { ...newCampaign(), id: "s1", name: words.a, app: "instagram", status: "running", budget: "1500", from: a, to: addDays(now, 6), link: "https://www.ehantechs.com/majlis-furniture-qatar", results: run(a, 6, [[120, 135, 140, 150, 145, 160], [9800, 11200, 11900, 12600, 12100, 13800], [118, 140, 149, 171, 160, 189], [11, 14, 15, 19, 17, 22], [1, 2, 1, 3, 2, 3], [2400, 5200, 2600, 7400, 4900, 7800]]), checks: { offer: true, price: true, langs: true, picture: true, phone: true, page: true } },
      { ...newCampaign(), id: "s2", name: words.b, app: "google", status: "running", budget: "1000", from: b, to: addDays(now, 5), results: run(b, 4, [[150, 170, 180, 190], [2100, 2350, 2500, 2600], [61, 68, 70, 77], [4, 5, 5, 6], [0, 1, 1, 1], [0, 3900, 4100, 3800]]) },
      { ...newCampaign(), id: "s3", name: words.c, app: "tiktok", status: "running", budget: "600", from: c, to: addDays(now, 2), results: run(c, 5, [[90, 95, 100, 110, 105], [14500, 15800, 16100, 17400, 16900], [96, 104, 110, 121, 113], [2, 2, 1, 2, 1], [0, 0, 1, 0, 0], [0, 0, 75, 0, 0]]) },
    ],
    posts: words.posts.map(([text, app, kind], i) => ({ id: `p${i}`, date: addDays(now, i * 2), time: ["19:00", "13:00", "20:30", "18:00"][i], app, kind, text, done: false })),
    people: words.people.map(([name, wants, stage], i) => ({ id: `c${i}`, name, phone: "", wants, stage, campaign: ["s1", "s1", "s2", "s3"][i], next: addDays(now, [0, 1, -1, 3][i]), note: "", value: ["", "2600", "3900", ""][i], added: addDays(now, -i - 1) })),
  };
};

const keys = ["spent", "views", "clicks", "leads", "sales", "revenue"];
export const totalsOf = (rows) => {
  const sum = Object.fromEntries(keys.map((k) => [k, rows.reduce((n, r) => n + num(r[k]), 0)]));
  const per = (n, by) => (by > 0 ? n / by : null);
  return { ...sum, perLead: per(sum.spent, sum.leads), perSale: per(sum.spent, sum.sales), perClick: per(sum.spent, sum.clicks), clickRate: per(sum.clicks * 100, sum.views), back: per(sum.revenue, sum.spent) };
};

/** A campaign with its totals and how far its money and its days have gone (0 to 1, or more). */
export const readCampaign = (c, now = today()) => {
  const totals = totalsOf(c.results);
  const budget = num(c.budget);
  const long = isDate(c.from) && isDate(c.to) ? daysBetween(c.from, c.to) + 1 : 0;
  const gone = long > 0 ? Math.min(Math.max(daysBetween(c.from, now) + 1, 0), long) : 0;
  const left = Math.max(long - gone, 0);
  return { ...c, totals, budget, long, gone, left, money: budget ? totals.spent / budget : 0, days: long ? gone / long : 0, daily: left > 0 ? Math.max(budget - totals.spent, 0) / left : 0, latest: c.results.reduce((m, r) => (r.date > m ? r.date : m), "") };
};

/** What needs doing, most urgent first: [level, [en, ar], campaign id]. Rules of thumb, not promises. */
export const adviceFor = (data, now = today()) => {
  const list = data.campaigns.map((c) => readCampaign(c, now));
  const found = [];
  const say = (level, en, ar, id) => found.push({ level, text: [en, ar], id });
  const running = list.filter((c) => c.status === "running");
  for (const c of running) {
    const name = c.name || "?";
    const others = totalsOf(list.filter((q) => q !== c).flatMap((q) => q.results));
    if (isDate(c.to) && c.to < now) { say(3, `${name} is past its end date. Stop it in the app and mark it as ended.`, `${name}: تجاوزت تاريخ الانتهاء. أوقفها في التطبيق وعلّمها كمنتهية.`, c.id); continue; }
    if (c.budget && c.totals.spent >= c.budget) say(3, `${name} has used its whole budget. Stop it or add money.`, `${name}: استهلكت الميزانية كاملة. أوقفها أو أضف مبلغاً.`, c.id);
    else if (c.budget && c.days < 0.9 && c.money - c.days > 0.2) say(2, `${name} is spending too fast: ${Math.round(c.money * 100)}% of the money in ${Math.round(c.days * 100)}% of the time. Lower the daily limit.`, `${name}: الإنفاق سريع، ${Math.round(c.money * 100)}% من المبلغ خلال ${Math.round(c.days * 100)}% من المدة. خفّض الحد اليومي.`, c.id);
    else if (c.budget && c.results.length && c.days > 0.3 && c.days - c.money > 0.3) say(1, `${name} is spending slowly. Widen the area or try a new picture.`, `${name}: الإنفاق بطيء. وسّع المنطقة أو جرّب صورة جديدة.`, c.id);
    if (c.goal !== "awareness" && c.totals.spent > 0 && !c.totals.leads && c.totals.spent >= Math.max(c.budget * 0.15, 50)) say(3, `${name} has cost money and brought no messages. Check the button and the offer.`, `${name}: أُنفق المبلغ دون رسائل. افحص الزر والعرض.`, c.id);
    else if (c.totals.perLead && others.perLead && c.totals.leads >= 3 && c.totals.perLead > others.perLead * 1.6) say(2, `Each message from ${name} costs ${(c.totals.perLead / others.perLead).toFixed(1)} times the others. Move its money to the better one.`, `كل رسالة من ${name} تكلف ${(c.totals.perLead / others.perLead).toFixed(1)} أضعاف غيرها. انقل ميزانيتها إلى الأفضل.`, c.id);
    if (c.latest && daysBetween(c.latest, now) > 4) say(1, `No results typed for ${name} for ${daysBetween(c.latest, now)} days.`, `لم تُسجل نتائج ${name} منذ ${daysBetween(c.latest, now)} أيام.`, c.id);
    if (!c.results.length && c.gone > 2) say(1, `${name} is running but has no results yet. Type the first numbers.`, `${name}: تعمل دون نتائج مسجلة. اكتب أول الأرقام.`, c.id);
  }
  for (const c of list) if (c.status === "planned" && isDate(c.from) && c.from <= now) say(1, `${c.name || "?"} was planned to start. Mark it as running when it does.`, `${c.name || "?"}: حان موعد بدايتها. علّمها كعاملة عند انطلاقها.`, c.id);
  const due = data.people.filter((p) => !["won", "lost"].includes(p.stage) && isDate(p.next) && p.next <= now).length;
  if (due) say(2, due === 1 ? "One customer is waiting for you to follow up." : `${due} customers are waiting for you to follow up.`, due === 1 ? "عميل واحد ينتظر متابعتك." : `عدد العملاء بانتظار متابعتك: ${due}.`, "people");
  return found.sort((a, b) => b.level - a.level);
};

/** What was spent on each day, in order, for a chart. */
export const byDay = (campaigns) => {
  const days = new Map();
  for (const r of campaigns.flatMap((c) => c.results)) if (isDate(r.date)) { const d = days.get(r.date) || { date: r.date, spent: 0, leads: 0 }; d.spent += num(r.spent); d.leads += num(r.leads); days.set(r.date, d); }
  return [...days.values()].sort((a, b) => (a.date < b.date ? -1 : 1));
};

/* ── Files from the ad apps ─────────────────────────── */

/** Rows of a table saved as CSV or copied from a sheet. Commas inside quotes are kept. */
export const readTable = (text) => {
  const clean = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const first = clean.slice(0, clean.indexOf("\n") + 1 || undefined);
  const mark = ["\t", ";", ","].map((m) => [m, first.split(m).length]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = [[]];
  let word = "";
  let quoted = false;
  for (let i = 0; i < clean.length; i += 1) {
    const s = clean[i];
    if (quoted) { if (s === '"' && clean[i + 1] === '"') { word += '"'; i += 1; } else if (s === '"') quoted = false; else word += s; }
    else if (s === '"' && !word.trim()) { quoted = true; word = ""; }
    else if (s === mark || s === "\n") { rows.at(-1).push(word.trim()); word = ""; if (s === "\n") rows.push([]); }
    else word += s;
  }
  rows.at(-1).push(word.trim());
  return rows.filter((r) => r.some(Boolean));
};

// The names the ad apps give their columns, in English and Arabic. The first match wins.
const columns = [
  ["date", /^(day|date|reporting starts|starts|time|by day|اليوم|التاريخ|بداية التقارير|بدء إعداد التقارير)$/i],
  ["name", /campaign name|^campaign$|^ad ?set name|اسم الحملة|^الحملة$|^name$/i],
  ["spent", /amount spent|^spend|^cost( \(|$)|^spent|total cost|المبلغ (الذي تم إنفاقه|المنفق)|^التكلفة$|الإنفاق/i],
  ["views", /impressions|^impr|^views|مرات الظهور|الظهور|المشاهدات/i],
  ["clicks", /link clicks|^clicks|swipe ?ups|^swipes|النقرات/i],
  ["leads", /^results?$|^leads?$|messaging conversations|^conversions?$|^messages?$|النتائج|الرسائل|العملاء المحتملون/i],
  ["sales", /^purchases?$|^sales$|^orders?$|عمليات الشراء|الطلبات|^المبيعات$/i],
  ["revenue", /purchase.*value|conversion value|^revenue$|^conv\. value|قيمة/i],
];
const readDate = (s) => {
  if (isDate(s)) return s;
  const m = /^(\d{1,4})[/.-](\d{1,2})[/.-](\d{1,4})/.exec(s || "");
  if (!m) { const d = Date.parse(s || ""); return Number.isNaN(d) || !/\d{4}/.test(s) ? "" : addDays(new Date(d - new Date(d).getTimezoneOffset() * 60000).toISOString().slice(0, 10), 0); }
  let [, a, b, c] = m;
  if (a.length === 4) return `${a}-${b.padStart(2, "0")}-${c.padStart(2, "0")}`;
  if (Number(b) > 12) [a, b] = [b, a]; // month first
  const made = `${c.length === 2 ? `20${c}` : c}-${b.padStart(2, "0")}-${a.padStart(2, "0")}`;
  return isDate(made) ? made : "";
};

/** Results found in a table: { rows: [{ name, date, spent… }], missing }. Null when it has no column we know. */
export const resultsFrom = (text) => {
  const table = readTable(text);
  const at = table.findIndex((r) => columns.filter(([, test]) => r.some((h) => test.test(h))).length >= 2);
  if (at < 0) return null;
  const place = Object.fromEntries(columns.map(([key, test]) => [key, table[at].findIndex((h) => test.test(h))]));
  const rows = table.slice(at + 1).filter((r) => r.length >= Math.min(2, table[at].length) && !/^(total|results from|الإجمالي)/i.test(r[Math.max(place.name, 0)] || "")).map((r) => ({
    name: place.name < 0 ? "" : (r[place.name] || "").slice(0, 80), date: readDate(place.date < 0 ? "" : r[place.date]) || today(),
    ...Object.fromEntries(keys.map((k) => [k, place[k] < 0 ? "" : num(r[place[k]]) || ""])),
  })).filter((r) => keys.some((k) => r[k]));
  return rows.length ? { rows, found: keys.filter((k) => place[k] >= 0) } : null;
};

/** Adds the rows to the campaigns of the same name, making the ones that are missing. A row of a day already there takes its place. */
export const mergeResults = (campaigns, rows, only) => {
  const list = campaigns.map((c) => ({ ...c, results: [...c.results] }));
  for (const { name, ...row } of rows) {
    let c = only ? list.find((q) => q.id === only) : list.find((q) => q.name.trim().toLowerCase() === name.trim().toLowerCase());
    if (!c) { c = { ...newCampaign(), name: name || "Campaign", status: "running", from: row.date, to: today() }; list.push(c); }
    const old = c.results.findIndex((r) => r.date === row.date);
    if (old >= 0) c.results[old] = { ...c.results[old], ...row }; else c.results.push({ id: newId(), ...row });
    c.results.sort((a, b) => (a.date < b.date ? -1 : 1));
    if (!only && row.date < c.from) c.from = row.date;
  }
  return list;
};

/** A saved file, with everything that is not as it should be left out. Null when it is another kind of file. */
export const openSaved = (raw) => {
  if (!raw || typeof raw !== "object" || !Array.isArray(raw.campaigns)) return null;
  const word = (v, n = 200) => (typeof v === "string" || typeof v === "number" ? String(v).slice(0, n) : "");
  const one = (v, list) => (list.some(([k]) => k === v) ? v : list[0][0]);
  const all = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === "object").slice(0, 3000) : []);
  return {
    ...empty, name: word(raw.name, 80), replies: Array.isArray(raw.replies) ? raw.replies.map((r) => word(r, 1000)).slice(0, 20) : null,
    campaigns: all(raw.campaigns).map((c) => ({ id: word(c.id, 40) || newId(), name: word(c.name, 80), app: one(c.app, apps), goal: one(c.goal, goals), status: one(c.status, states), budget: word(c.budget, 12), from: isDate(c.from) ? c.from : today(), to: isDate(c.to) ? c.to : today(), link: word(c.link, 500), checks: Object.fromEntries(checks.map(([k]) => [k, Boolean(c.checks?.[k])])), results: all(c.results).map((r) => ({ id: word(r.id, 40) || newId(), date: isDate(r.date) ? r.date : today(), ...Object.fromEntries(keys.map((k) => [k, num(r[k]) || ""])) })) })),
    posts: all(raw.posts).map((p) => ({ id: word(p.id, 40) || newId(), date: isDate(p.date) ? p.date : today(), time: /^\d{2}:\d{2}$/.test(p.time) ? p.time : "19:00", app: one(p.app, apps), kind: one(p.kind, kinds), text: word(p.text, 1000), done: Boolean(p.done) })),
    people: all(raw.people).map((p) => ({ id: word(p.id, 40) || newId(), name: word(p.name, 80), phone: word(p.phone, 30), wants: word(p.wants, 300), stage: one(p.stage, stages), campaign: word(p.campaign, 40), next: isDate(p.next) ? p.next : "", note: word(p.note, 1000), value: word(p.value, 12), added: isDate(p.added) ? p.added : today() })),
  };
};

/** A Qatar number of eight digits gets its country code. */
export const waNumber = (phone) => { const d = String(phone || "").replace(/\D/g, "").replace(/^00/, ""); return d.length === 8 ? `974${d}` : d; };

/** The link with the campaign's name on it, so visits can be told apart in Google Analytics. */
export const tagLink = (link, c) => {
  try {
    const url = new URL(/^https?:\/\//i.test(link) ? link : `https://${link}`);
    if (!url.hostname.includes(".")) return "";
    url.searchParams.set("utm_source", c.app);
    url.searchParams.set("utm_medium", "paid_social");
    if (c.app === "google") url.searchParams.set("utm_medium", "cpc");
    url.searchParams.set("utm_campaign", (c.name || "campaign").trim().toLowerCase().replace(/\s+/g, "-"));
    return url.href;
  } catch { return ""; }
};
