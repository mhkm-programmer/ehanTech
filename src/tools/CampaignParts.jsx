import { useEffect, useRef, useState } from "react";
import { FaCheck, FaDownload, FaPlus, FaTrashAlt, FaWhatsapp } from "react-icons/fa";
import { CopyButton } from "./textUi";
import { SelectField, TextField, download, plainButton, primaryButton, toBlob } from "./ui";
import { addDays, apps, checks, daysBetween, isDate, kinds, newId, num, stages, tagLink, waNumber } from "./campaigns";
import { plain } from "./campaignReport";
import { today } from "./dates";
import { isArabic, t } from "../i18n";

// The parts of the ads manager: small charts, the calendar, customers, links and checks.

const field = "mt-1.5 w-full min-h-[44px] px-3 bg-white border border-gray-300 rounded-md text-ink focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20";
export const DateField = ({ label, value, onChange, type = "date" }) => <label className="block min-w-0 text-sm font-medium text-gray-700">{t(label)}<input type={type} dir="ltr" value={value} onChange={(e) => onChange(e.target.value)} className={field} /></label>;
export const nameIn = (list, key) => t(list.find(([k]) => k === key)?.[1] || ["", ""]);
export const shortDate = (date) => (isDate(date) ? new Date(`${date}T00:00:00Z`).toLocaleDateString(isArabic ? "ar-QA-u-nu-latn" : "en-GB", { day: "numeric", month: "short", timeZone: "UTC" }) : "");
const card = "rounded-lg border border-gray-200 bg-white";

/** Money spent on each day, as columns. The figures are in the table under the picture for screen readers. */
export const DayChart = ({ days }) => {
  const [seen, setSeen] = useState(null);
  const list = days.slice(-30);
  const top = Math.max(...list.map((d) => d.spent), 1);
  const step = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 50000, 100000].find((s) => top / s <= 4) || top;
  const high = Math.ceil(top / step) * step;
  const [w, h] = [640, 200];
  const wide = Math.min((w - 50) / list.length, 46);
  const x = (i) => 46 + i * wide;
  const now = list[seen ?? list.length - 1];
  return (
    <figure className={`${card} p-4 sm:p-5`}>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4">
        <span className="font-bold text-ink">{t(["Spent each day, QAR", "الإنفاق اليومي بالريال"])}</span>
        <span className="text-sm text-gray-600">{shortDate(now.date)}: <strong className="text-ink">{plain(now.spent)}</strong>, {plain(now.leads)} {t(["messages", "رسالة"])}</span>
      </figcaption>
      <svg viewBox={`0 0 ${w} ${h + 28}`} role="img" aria-label={list.map((d) => `${shortDate(d.date)}: ${plain(d.spent)}`).join("، ")} className="mt-3 w-full h-auto" dir="ltr" onPointerLeave={() => setSeen(null)}>
        {Array.from({ length: Math.round(high / step) + 1 }, (_, i) => i * step).map((v) => <g key={v}><line x1="46" x2={w} y1={h - (v / high) * (h - 12)} y2={h - (v / high) * (h - 12)} stroke="#E5E7EB" /><text x="40" y={h - (v / high) * (h - 12) + 4} textAnchor="end" fontSize="12" fill="#6B7280">{plain(v)}</text></g>)}
        {list.map((d, i) => { const tall = (d.spent / high) * (h - 12); return <g key={d.date} onPointerEnter={() => setSeen(i)}><rect x={x(i)} y="0" width={wide} height={h} fill="transparent" /><rect x={x(i) + wide * 0.16} y={h - tall} width={wide * 0.68} height={Math.max(tall, 1)} rx="3" fill={seen === null || seen === i ? "#8A1538" : "#D3A9B5"} />{(i % Math.ceil(list.length / 7) === 0) && <text x={x(i) + wide / 2} y={h + 20} textAnchor="middle" fontSize="12" fill="#6B7280">{shortDate(d.date)}</text>}</g>; })}
      </svg>
    </figure>
  );
};

/** One bar for each campaign: what a message costs. Shorter is better. */
export const CostBars = ({ campaigns, onOpen }) => {
  const list = campaigns.filter((c) => c.totals.perLead).sort((a, b) => a.totals.perLead - b.totals.perLead);
  if (!list.length) return null;
  const top = list.at(-1).totals.perLead;
  return (
    <figure className={`${card} p-4 sm:p-5`}>
      <figcaption className="font-bold text-ink">{t(["Cost of one message, QAR", "تكلفة الرسالة الواحدة بالريال"])} <span className="font-normal text-sm text-gray-600">{t(["(shorter is better)", "(الأقصر أفضل)"])}</span></figcaption>
      <ul className="mt-4 space-y-4">
        {list.map((c) => (
          <li key={c.id}>
            <button type="button" onClick={() => onOpen(c.id)} className="group w-full text-start focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-maroon">
              <span className="flex justify-between gap-3 text-sm"><span className="font-medium text-ink group-hover:underline">{c.name}</span><strong dir="ltr">{plain(c.totals.perLead, 2)}</strong></span>
              <span className="mt-1.5 block h-3 rounded-full bg-maroon" style={{ width: `${Math.max((c.totals.perLead / top) * 100, 3)}%` }} />
            </button>
          </li>
        ))}
      </ul>
    </figure>
  );
};

/** How much of the money and of the days has gone. */
export const Pace = ({ c }) => (
  <div className="space-y-2 text-sm">
    {[[["Money", "المبلغ"], c.money, `${plain(c.totals.spent)} / ${plain(c.budget)}`, c.money > 1 || (c.money - c.days > 0.2 && c.days < 0.9)], [["Days", "الأيام"], c.days, `${c.gone} / ${c.long}`, false]].map(([label, share, text, warn]) => (
      <div key={label[0]} className="grid grid-cols-[4rem_1fr_auto] items-center gap-3">
        <span className="text-gray-600">{t(label)}</span>
        <span className="h-2.5 rounded-full bg-gray-200 overflow-hidden"><span className={`block h-full rounded-full ${warn ? "bg-[#B45309]" : "bg-maroon"}`} style={{ width: `${Math.min(share, 1) * 100}%` }} /></span>
        <span dir="ltr" className="tabular-nums text-gray-800">{text}</span>
      </div>
    ))}
  </div>
);

/** Two weeks at a time, starting on Sunday. */
export const CalendarPart = ({ posts, onChange }) => {
  const [start, setStart] = useState(() => addDays(today(), -new Date(`${today()}T00:00:00Z`).getUTCDay()));
  const [open, setOpen] = useState(null);
  const post = posts.find((p) => p.id === open);
  const edit = (values) => onChange(posts.map((p) => (p.id === open ? { ...p, ...values } : p)));
  const add = (date) => { const made = { id: newId(), date, time: "19:00", app: "instagram", kind: "photo", text: "", done: false }; onChange([...posts, made]); setOpen(made.id); };
  const days = Array.from({ length: 14 }, (_, i) => addDays(start, i));
  const form = useRef(null);
  useEffect(() => { if (open) form.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [open]);
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-bold text-lg text-ink">{shortDate(days[0])} – {shortDate(days[13])}</p>
        <div className="flex gap-2">
          <button type="button" onClick={() => setStart(addDays(start, -14))} className={plainButton}>{t(["Back", "السابق"])}</button>
          <button type="button" onClick={() => setStart(addDays(today(), -new Date(`${today()}T00:00:00Z`).getUTCDay()))} className={plainButton}>{t(["Today", "اليوم"])}</button>
          <button type="button" onClick={() => setStart(addDays(start, 14))} className={plainButton}>{t(["Next", "التالي"])}</button>
        </div>
      </div>
      <ul className="mt-4 grid sm:grid-cols-2 md:grid-cols-7 gap-2">
        {days.map((d) => (
          <li key={d} className={`${card} min-h-[64px] md:min-h-[150px] p-2 flex md:flex-col gap-2 ${d === today() ? "!border-maroon ring-1 ring-maroon" : ""}`}>
            <div className="flex md:w-full items-center justify-between gap-2 shrink-0">
              <span className="text-sm font-semibold text-gray-700 w-16 md:w-auto">{new Date(`${d}T00:00:00Z`).toLocaleDateString(isArabic ? "ar-QA-u-nu-latn" : "en-GB", { weekday: "short", day: "numeric", timeZone: "UTC" })}</span>
              <button type="button" onClick={() => add(d)} aria-label={`${t(["Add a post on", "أضف منشوراً في"])} ${shortDate(d)}`} className="w-9 h-9 grid place-items-center rounded-full text-maroon hover:bg-limestone focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon"><FaPlus size={12} aria-hidden="true" /></button>
            </div>
            <div className="flex-1 min-w-0 space-y-1.5">
              {posts.filter((p) => p.date === d).sort((a, b) => (a.time < b.time ? -1 : 1)).map((p) => (
                <button key={p.id} type="button" aria-pressed={p.id === open} onClick={() => setOpen(p.id === open ? null : p.id)} className={`w-full rounded-md px-2 py-1.5 text-start text-sm leading-snug border-s-4 ${p.done ? "border-[#1B7F4B] bg-[#EAF5EF]" : "border-maroon bg-limestone"} ${p.id === open ? "ring-2 ring-maroon" : ""}`}>
                  <span className="block text-xs text-gray-600">{p.time} {nameIn(apps, p.app)}{p.done ? " ✓" : ""}</span>
                  <span className="line-clamp-2 break-words">{p.text || nameIn(kinds, p.kind)}</span>
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
      {post && (
        <div ref={form} className={`${card} mt-4 p-4 sm:p-5 scroll-mt-28`}>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <DateField label={["Day", "اليوم"]} value={post.date} onChange={(date) => isDate(date) && edit({ date })} />
            <DateField type="time" label={["Time", "الوقت"]} value={post.time} onChange={(time) => time && edit({ time })} />
            <SelectField label={["Where", "أين"]} value={post.app} options={apps} onChange={(app) => edit({ app })} />
            <SelectField label={["Kind", "النوع"]} value={post.kind} options={kinds} onChange={(kind) => edit({ kind })} />
          </div>
          <div className="mt-4"><TextField rows={3} maxLength={1000} label={["Words of the post", "نص المنشور"]} value={post.text} onChange={(text) => edit({ text })} /></div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => edit({ done: !post.done })} className={plainButton}><FaCheck size={13} aria-hidden="true" /> {post.done ? t(["Not posted yet", "لم يُنشر بعد"]) : t(["Mark as posted", "تم النشر"])}</button>
            <CopyButton text={post.text} />
            <button type="button" onClick={() => { onChange(posts.filter((p) => p.id !== open)); setOpen(null); }} className={plainButton}><FaTrashAlt size={13} aria-hidden="true" /> {t(["Remove", "حذف"])}</button>
          </div>
        </div>
      )}
    </div>
  );
};

const usualReplies = [
  ["Hello {name}, thank you for writing to {shop}. How can we help you?", "مرحباً {name}، شكراً لتواصلك مع {shop}. كيف نساعدك؟"],
  ["Hello {name}, about {wants}: please send us the size and a photo, and we will reply with the price.", "مرحباً {name}، بخصوص {wants}: أرسل لنا المقاس وصورة وسنرد بالسعر."],
  ["Hello {name}, did you have time to look at our price for {wants}? We can change it to suit your budget.", "مرحباً {name}، هل اطلعت على سعرنا بخصوص {wants}؟ يمكننا تعديله ليناسب ميزانيتك."],
  ["Thank you {name}. If you were happy with our work, a short review on Google helps us a lot.", "شكراً لك {name}. إن أعجبك عملنا فتقييم قصير على جوجل يساعدنا كثيراً."],
];
const fill = (text, p, shop) => text.replaceAll("{name}", p.name || "").replaceAll("{wants}", p.wants || t(["your request", "طلبك"])).replaceAll("{shop}", shop || t(["our shop", "محلنا"])).replace(/ +([,،.])/g, "$1").replace(/ {2,}/g, " ");

export const Customers = ({ data, onChange }) => {
  const { people, campaigns, name: shop } = data;
  const [stage, setStage] = useState("open");
  const [open, setOpen] = useState(null);
  const [writing, setWriting] = useState(false);
  const replies = data.replies || usualReplies.map(t);
  const set = (list) => onChange({ people: list });
  const edit = (id, values) => set(people.map((p) => (p.id === id ? { ...p, ...values } : p)));
  const add = () => { const made = { id: newId(), name: "", phone: "", wants: "", stage: "new", campaign: campaigns.find((c) => c.status === "running")?.id || "", next: today(1), note: "", value: "", added: today() }; set([made, ...people]); setStage("open"); setOpen(made.id); };
  const shown = people.filter((p) => stage === "all" || (stage === "open" ? !["won", "lost"].includes(p.stage) : p.stage === stage)).sort((a, b) => ((a.next || "9") < (b.next || "9") ? -1 : 1));
  const from = [["", ["Not known", "غير معروف"]], ...campaigns.map((c) => [c.id, [c.name || "–", c.name || "–"]])];
  const count = (key) => people.filter((p) => (key === "all" ? true : key === "open" ? !["won", "lost"].includes(p.stage) : p.stage === key)).length;
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2 overflow-x-auto no-scrollbar relative max-w-full">
          {[["open", ["To answer", "بانتظار الرد"]], ...stages, ["all", ["All", "الكل"]]].map(([key, label]) => <button key={key} type="button" aria-pressed={stage === key} onClick={() => setStage(key)} className={`shrink-0 min-h-[40px] px-3 rounded-full border text-sm font-medium ${stage === key ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-700 hover:border-maroon"}`}>{t(label)} {count(key)}</button>)}
        </div>
        <button type="button" onClick={add} className={primaryButton}><FaPlus size={12} aria-hidden="true" /> {t(["Add a customer", "أضف عميلاً"])}</button>
      </div>
      {!shown.length && <p className="mt-6 text-gray-700">{people.length ? t(["Nobody here. Choose another group above.", "لا يوجد أحد هنا. اختر مجموعة أخرى أعلاه."]) : t(["Write down everyone who asks about your advert, so nobody is forgotten.", "سجّل كل من يسأل عن إعلانك حتى لا تنسى أحداً."])}</p>}
      <ul className="mt-4 space-y-3">
        {shown.map((p) => {
          const late = isDate(p.next) && p.next <= today() && !["won", "lost"].includes(p.stage);
          const on = open === p.id;
          return (
            <li key={p.id} className={`${card} ${late ? "border-s-4 !border-s-[#B45309]" : ""}`}>
              <div className="p-3 sm:p-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : p.id)} className="flex-1 min-w-[180px] text-start focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon">
                  <strong className="block text-ink">{p.name || t(["New customer", "عميل جديد"])}</strong>
                  <span className="block text-sm text-gray-700">{p.wants || t(["Tap to fill in", "اضغط لتعبئة البيانات"])}</span>
                  {isDate(p.next) && !["won", "lost"].includes(p.stage) && <span className={`block text-sm ${late ? "font-semibold text-[#92400E]" : "text-gray-600"}`}>{late ? t(["Follow up now", "تابع الآن"]) : `${t(["Follow up", "المتابعة"])} ${shortDate(p.next)}`}</span>}
                </button>
                <select aria-label={t(["Stage", "المرحلة"])} value={p.stage} onChange={(e) => edit(p.id, { stage: e.target.value })} className="min-h-[44px] px-3 rounded-md border border-gray-300 bg-white text-sm">{stages.map(([k, l]) => <option key={k} value={k}>{t(l)}</option>)}</select>
                {waNumber(p.phone).length > 7 && <a href={`https://wa.me/${waNumber(p.phone)}?text=${encodeURIComponent(fill(replies[p.stage === "new" ? 0 : p.stage === "won" ? 3 : p.stage === "quoted" ? 2 : 1], p, shop))}`} target="_blank" rel="noopener noreferrer" className={primaryButton}><FaWhatsapp size={17} aria-hidden="true" /> {t(["Answer", "رد"])}</a>}
              </div>
              {on && (
                <div className="border-t border-gray-200 p-3 sm:p-4">
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <TextField label={["Name", "الاسم"]} value={p.name} onChange={(name) => edit(p.id, { name })} />
                    <TextField label={["WhatsApp number", "رقم واتساب"]} value={p.phone} maxLength={24} placeholder="5555 5555" onChange={(phone) => edit(p.id, { phone })} />
                    <TextField label={["What they want", "ما يريده"]} value={p.wants} maxLength={200} onChange={(wants) => edit(p.id, { wants })} />
                    <SelectField label={["Came from", "جاء من"]} value={from.some(([k]) => k === p.campaign) ? p.campaign : ""} options={from} onChange={(campaign) => edit(p.id, { campaign })} />
                    <DateField label={["Follow up on", "موعد المتابعة"]} value={p.next} onChange={(next) => edit(p.id, { next })} />
                    <TextField label={["Price or value, QAR", "السعر أو القيمة بالريال"]} value={p.value} maxLength={12} onChange={(value) => edit(p.id, { value })} />
                  </div>
                  <div className="mt-4"><TextField rows={2} maxLength={1000} label={["Notes", "ملاحظات"]} value={p.note} onChange={(note) => edit(p.id, { note })} /></div>
                  <p className="mt-4 text-sm font-medium text-gray-700">{t(["Ready answers", "ردود جاهزة"])}</p>
                  <ul className="mt-2 grid lg:grid-cols-2 gap-3">
                    {replies.map((r, i) => { const text = fill(r, p, shop); return <li key={i} className="rounded-md bg-limestone p-3"><p className="text-sm leading-relaxed text-gray-800" dir="auto">{text}</p><div className="mt-2 flex flex-wrap gap-2"><CopyButton text={text} />{waNumber(p.phone).length > 7 && <a href={`https://wa.me/${waNumber(p.phone)}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className={plainButton}><FaWhatsapp size={16} aria-hidden="true" /> {t(["Send", "إرسال"])}</a>}</div></li>; })}
                  </ul>
                  <button type="button" onClick={() => { set(people.filter((q) => q.id !== p.id)); setOpen(null); }} className={`${plainButton} mt-4`}><FaTrashAlt size={13} aria-hidden="true" /> {t(["Remove this customer", "حذف هذا العميل"])}</button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <div className="mt-6">
        <button type="button" aria-expanded={writing} onClick={() => setWriting(!writing)} className={plainButton}>{t(["Change the ready answers", "تعديل الردود الجاهزة"])}</button>
        {writing && (
          <div className={`${card} mt-3 p-4 space-y-4`}>
            <p className="text-sm text-gray-700">{t(["{name}, {wants} and {shop} are filled in for each customer.", "تُستبدل {name} و{wants} و{shop} ببيانات كل عميل."])}</p>
            {replies.map((r, i) => <TextField key={i} rows={2} maxLength={1000} label={[`Answer ${i + 1}`, `الرد ${i + 1}`]} value={r} onChange={(text) => onChange({ replies: replies.map((q, k) => (k === i ? text : q)) })} />)}
          </div>
        )}
      </div>
    </div>
  );
};

/** The link for an advert with the campaign's name on it, and its QR code. */
const LinkMaker = ({ c, onChange }) => {
  const made = c.link.trim() ? tagLink(c.link.trim(), c) : "";
  const canvas = useRef(null);
  useEffect(() => {
    if (!made) return;
    import("qrcode").then(({ default: QRCode }) => canvas.current && QRCode.toCanvas(canvas.current, made, { width: 480, margin: 2, errorCorrectionLevel: "M" })).then(() => { if (canvas.current) canvas.current.style.cssText = ""; }, () => {});
  }, [made]);
  return (
    <div className={`${card} p-4 sm:p-5`}>
      <h4 className="font-bold text-ink">{t(["Link for this advert", "رابط هذا الإعلان"])}</h4>
      <p className="mt-1 text-sm text-gray-700">{t(["Use this link in the advert. Google Analytics then shows which campaign each visit came from.", "استخدم هذا الرابط في الإعلان ليُظهر Google Analytics الحملة التي جاءت منها كل زيارة."])}</p>
      <div className="mt-4"><TextField label={["Page people land on", "الصفحة التي يصل إليها الزائر"]} value={c.link} maxLength={500} placeholder="www.yourshop.com/offer" onChange={(link) => onChange({ link })} /></div>
      {c.link.trim() && !made && <p role="alert" className="mt-3 text-sm text-red-700">{t(["This is not a web address yet. Check for a missing dot or a space.", "هذا ليس عنوان موقع بعد. تأكد من النقطة والمسافات."])}</p>}
      {made && (
        <div className="mt-4 flex flex-wrap gap-4 items-start">
          <canvas ref={canvas} width="480" height="480" className="w-32 h-32 border border-gray-200 rounded" />
          <div className="flex-1 min-w-[200px]">
            <p dir="ltr" className="break-all text-sm text-gray-800 text-left">{made}</p>
            <div className="mt-3 flex flex-wrap gap-2"><CopyButton text={made} /><button type="button" onClick={() => toBlob(canvas.current).then((b) => download(b, "campaign-qr.png"))} className={plainButton}><FaDownload size={13} aria-hidden="true" /> {t(["QR code", "رمز QR"])}</button></div>
          </div>
        </div>
      )}
    </div>
  );
};

/** One campaign: its settings, results, link and checks before it goes out. */
export const CampaignForm = ({ c, onChange, onRemove, options }) => {
  const [row, setRow] = useState(() => ({ date: today(), spent: "", views: "", clicks: "", leads: "", sales: "", revenue: "" }));
  const done = checks.filter(([k]) => c.checks[k]).length;
  const results = [["spent", ["Spent, QAR", "الإنفاق بالريال"]], ["views", ["Views", "المشاهدات"]], ["clicks", ["Clicks", "النقرات"]], ["leads", ["Messages", "الرسائل"]], ["sales", ["Sales", "المبيعات"]], ["revenue", ["Sales value", "قيمة المبيعات"]]];
  const add = () => {
    const made = Object.fromEntries(Object.entries(row).map(([k, v]) => [k, k === "date" ? v : num(v) || ""]));
    const others = c.results.filter((r) => r.date !== row.date);
    onChange({ results: [...others, { id: newId(), ...made }].sort((a, b) => (a.date < b.date ? -1 : 1)) });
    setRow({ date: row.date < today() ? addDays(row.date, 1) : row.date, spent: "", views: "", clicks: "", leads: "", sales: "", revenue: "" });
  };
  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="sm:col-span-2"><TextField label={["Campaign name", "اسم الحملة"]} value={c.name} onChange={(name) => onChange({ name })} /></div>
        <SelectField label={["Where", "أين"]} value={c.app} options={options.apps} onChange={(app) => onChange({ app })} />
        <SelectField label={["What it is for", "الهدف"]} value={c.goal} options={options.goals} onChange={(goal) => onChange({ goal })} />
        <SelectField label={["State", "الحالة"]} value={c.status} options={options.states} onChange={(status) => onChange({ status })} />
        <TextField label={["Whole budget, QAR", "الميزانية الكاملة بالريال"]} value={c.budget} maxLength={10} onChange={(v) => onChange({ budget: v.replace(/[^\d.]/g, "") })} />
        <DateField label={["Starts", "البداية"]} value={c.from} onChange={(from) => isDate(from) && onChange({ from })} />
        <DateField label={["Ends", "النهاية"]} value={c.to} onChange={(to) => isDate(to) && onChange({ to })} />
      </div>
      {isDate(c.from) && isDate(c.to) && c.to < c.from && <p role="alert" className="text-sm text-red-700">{t(["The end is before the start.", "تاريخ النهاية قبل البداية."])}</p>}
      {num(c.budget) > 0 && daysBetween(c.from, c.to) >= 0 && <p className="text-gray-700">{t(["Daily limit to set in the app:", "الحد اليومي في التطبيق:"])} <strong className="text-ink">QAR {plain(num(c.budget) / (daysBetween(c.from, c.to) + 1), 0)}</strong></p>}

      <div className={`${card} p-4 sm:p-5`}>
        <h4 className="font-bold text-ink">{t(["Results", "النتائج"])}</h4>
        <p className="mt-1 text-sm text-gray-700">{t(["Copy the day's numbers from the app. A day that is already here is replaced.", "انقل أرقام اليوم من التطبيق. اليوم المسجل سابقاً يُستبدل."])}</p>
        <form onSubmit={(e) => { e.preventDefault(); if (results.some(([k]) => num(row[k]))) add(); }} className="mt-4 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 items-end">
          <div className="col-span-2 sm:col-span-1"><DateField label={["Day", "اليوم"]} value={row.date} onChange={(date) => isDate(date) && setRow({ ...row, date })} /></div>
          {results.map(([k, label]) => <label key={k} className="block min-w-0 text-sm font-medium text-gray-700">{t(label)}<input type="text" inputMode="decimal" dir="ltr" value={row[k]} onChange={(e) => setRow({ ...row, [k]: e.target.value.replace(/[^\d.,]/g, "") })} className={`${field} text-left`} /></label>)}
          <button type="submit" disabled={!results.some(([k]) => num(row[k]))} className={primaryButton}>{t(["Add", "أضف"])}</button>
        </form>
        {c.results.length > 0 && (
          <div className="mt-4 overflow-x-auto relative">
            <table className="w-full min-w-[620px] text-sm">
              <thead><tr className="text-gray-600 border-b border-gray-300">{[["Day", "اليوم"], ...results.map(([, l]) => l)].map((l, i) => <th key={l[0]} scope="col" className={`py-2 pe-3 font-medium ${i ? "text-end" : "text-start"}`}>{t(l)}</th>)}<th><span className="sr-only">{t(["Remove", "حذف"])}</span></th></tr></thead>
              <tbody>{[...c.results].reverse().map((r) => <tr key={r.id} className="border-b border-gray-200"><th scope="row" className="py-1 pe-3 font-medium text-start">{shortDate(r.date)}</th>{results.map(([k]) => <td key={k} className="pe-3 text-end tabular-nums">{r[k] ? plain(num(r[k])) : "–"}</td>)}<td className="text-end"><button type="button" aria-label={`${t(["Remove", "حذف"])} ${shortDate(r.date)}`} onClick={() => onChange({ results: c.results.filter((q) => q !== r) })} className="w-10 h-10 inline-grid place-items-center text-gray-500 hover:text-maroon"><FaTrashAlt size={13} aria-hidden="true" /></button></td></tr>)}</tbody>
            </table>
          </div>
        )}
      </div>

      <LinkMaker c={c} onChange={onChange} />

      <fieldset className={`${card} p-4 sm:p-5`}>
        <legend className="sr-only">{t(["Checks before it goes out", "فحص قبل النشر"])}</legend>
        <p className="font-bold text-ink">{t(["Checks before it goes out", "فحص قبل النشر"])} <span className="font-normal text-gray-600">{done} / {checks.length}</span></p>
        <div className="mt-2 grid sm:grid-cols-2 gap-x-6">
          {checks.map(([k, label]) => <label key={k} className="flex items-center gap-3 min-h-[44px] text-gray-800"><input type="checkbox" checked={Boolean(c.checks[k])} onChange={(e) => onChange({ checks: { ...c.checks, [k]: e.target.checked } })} className="w-5 h-5 shrink-0 accent-maroon" /> {t(label)}</label>)}
        </div>
      </fieldset>
      <button type="button" onClick={onRemove} className={plainButton}><FaTrashAlt size={13} aria-hidden="true" /> {t(["Remove this campaign", "حذف هذه الحملة"])}</button>
    </div>
  );
};
