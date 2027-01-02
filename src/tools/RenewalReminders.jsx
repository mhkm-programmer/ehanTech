import { useState } from "react";
import { Link } from "react-router-dom";
import { FaCalendarPlus, FaPlus, FaTrashAlt, FaWhatsapp } from "react-icons/fa";
import { renewalKinds } from "../data/helpData";
import { SelectField, TextField, WhatsappButton, download, plainButton, primaryButton, remember } from "./ui";
import { longDate, today } from "./dates";
import { lang, t } from "../i18n";

const DAY = 86400000;
const kindOf = (key) => renewalKinds.find(([k]) => k === key) || renewalKinds.at(-1);
const left = (date) => Math.round((Date.parse(`${date}T00:00`) - Date.parse(`${today()}T00:00`)) / DAY);
const nameOf = (r) => `${t(kindOf(r.kind)[1])}${r.who ? `, ${r.who}` : ""}`;
const mood = (n) => (n < 0 ? ["bg-[#B3121D] text-white", ["Ended", "انتهى"]] : n <= 30 ? ["bg-[#D97E00] text-ink", ["Renew now", "جدّد الآن"]] : n <= 90 ? ["bg-[#F2D27A] text-ink", ["Soon", "قريباً"]] : ["bg-[#1E7B4B] text-white", ["Good", "سارٍ"]]);

/** A calendar file with two alarms for each date: 30 days before and 7 days before. */
function calendar(list) {
  const plain = (d) => d.replace(/-/g, "");
  const next = (d) => { const x = new Date(Date.parse(`${d}T00:00:00Z`) + DAY); return x.toISOString().slice(0, 10); };
  const safe = (s) => s.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
  const alarm = (days) => `BEGIN:VALARM\r\nTRIGGER:-P${days}D\r\nACTION:DISPLAY\r\nDESCRIPTION:Reminder\r\nEND:VALARM\r\n`;
  const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15);
  return `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Ehan Tech//Renewals//EN\r\n${list.map((r) => `BEGIN:VEVENT\r\nUID:${r.id}@ehantechs.com\r\nDTSTAMP:${stamp}Z\r\nDTSTART;VALUE=DATE:${plain(r.date)}\r\nDTEND;VALUE=DATE:${plain(next(r.date))}\r\nSUMMARY:${safe(`${t(["Ends today", "ينتهي اليوم"])}: ${nameOf(r)}`)}\r\n${alarm(30)}${alarm(7)}END:VEVENT\r\n`).join("")}END:VCALENDAR\r\n`;
}

const RenewalReminders = () => {
  const [list, keep] = useState(() => remember.get("renewals", []));
  const [made, setMade] = useState({ kind: "qid", who: "", date: "" });
  const save = (next) => { keep(next); remember.set("renewals", next); };
  const add = (e) => { e.preventDefault(); if (!made.date) return; save([...list, { ...made, who: made.who.trim(), id: `${Date.now()}` }]); setMade({ ...made, who: "", date: "" }); };
  const sorted = [...list].sort((a, b) => a.date.localeCompare(b.date));
  const urgent = sorted.filter((r) => left(r.date) <= 30);
  const text = `${t(["Dates to remember", "تواريخ لا تُنسى"])}\n${sorted.map((r) => `${nameOf(r)}: ${longDate(r.date, lang)}`).join("\n")}`;
  return (
    <div>
      <form onSubmit={add} className="p-5 sm:p-6 rounded-lg bg-limestone grid sm:grid-cols-2 lg:grid-cols-[1.3fr_1.2fr_1fr_auto] gap-4 items-end">
        <SelectField label={["What runs out?", "ما الذي ينتهي؟"]} value={made.kind} options={renewalKinds.map(([k, label]) => [k, label])} onChange={(kind) => setMade({ ...made, kind })} />
        <TextField label={["Whose? (you may leave this empty)", "لمن؟ (اختياري)"]} value={made.who} maxLength={40} onChange={(who) => setMade({ ...made, who })} placeholder={t(["Ahmed, office car…", "أحمد، سيارة المكتب…"])} />
        <label className="block text-sm font-medium text-gray-700">{t(["End date", "تاريخ الانتهاء"])}<input type="date" required value={made.date} onChange={(e) => setMade({ ...made, date: e.target.value })} className="mt-1.5 w-full min-h-[44px] px-3 bg-white border border-gray-300 rounded-md text-ink text-base font-normal focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20" /></label>
        <button className={primaryButton}><FaPlus size={12} aria-hidden="true" /> {t(["Add", "أضف"])}</button>
      </form>

      {!list.length && <p className="mt-8 text-lg text-gray-700 max-w-2xl">{t(["Add the end dates of your QID, passport, car papers or rental contract. You see how many days are left, and your phone's calendar reminds you 30 days and 7 days before.", "أضف تواريخ انتهاء البطاقة الشخصية والجواز وأوراق السيارة وعقد الإيجار. ترى الأيام المتبقية، ويذكّرك تقويم هاتفك قبل 30 يوماً وقبل 7 أيام."])}</p>}
      <ul className="mt-6 divide-y divide-gray-200 border-y border-gray-200 empty:border-0">
        {sorted.map((r) => { const n = left(r.date), [look, word] = mood(n); return (
          <li key={r.id} className="py-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className={`w-24 shrink-0 py-2 rounded-md text-center ${look}`}><strong className="block text-2xl leading-none" dir="ltr">{Math.abs(n)}</strong><span className="text-xs font-semibold">{n < 0 ? t(["days ago", "يوم مضى"]) : t(["days left", "يوم متبقٍ"])}</span></span>
            <span className="flex-1 min-w-[10rem]"><span className="block text-lg font-semibold text-ink">{nameOf(r)}</span><span className="block text-gray-600">{longDate(r.date, lang)}, {t(word)}</span></span>
            {n <= 60 && <Link to={kindOf(r.kind)[2]} className="font-semibold text-maroon underline underline-offset-4">{t(["How to renew", "كيفية التجديد"])}</Link>}
            <button type="button" onClick={() => save(list.filter((x) => x.id !== r.id))} aria-label={t(["Remove", "إزالة"])} className="w-11 h-11 grid place-items-center text-gray-500 hover:text-maroon"><FaTrashAlt size={14} aria-hidden="true" /></button>
          </li>); })}
      </ul>
      {list.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => download(new Blob([calendar(sorted)], { type: "text/calendar" }), "my-renewals.ics")} className={primaryButton}><FaCalendarPlus size={15} aria-hidden="true" /> {t(["Add to my calendar with alarms", "أضف إلى التقويم مع التنبيه"])}</button>
          <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className={plainButton}><FaWhatsapp size={17} aria-hidden="true" /> {t(["Send to family", "أرسل إلى العائلة"])}</a>
          {urgent.length > 0 && <WhatsappButton className={plainButton} text={t([`Hello Ehan Tech, please help me renew: ${urgent.map(nameOf).join("; ")}`, `مرحباً إيهان تيك، أحتاج إلى المساعدة في تجديد: ${urgent.map(nameOf).join("؛ ")}`])}>{t([`Ask us to type ${urgent.length}`, `اطلب منا طباعة ${urgent.length}`])}</WhatsappButton>}
        </div>
      )}
      <p className="mt-6 text-sm text-gray-600 max-w-3xl">{t(["Kept in this browser only: this page itself cannot send you an alarm, so add the dates to your calendar. Rules and fines are set by the ministries; check them there.", "محفوظة في هذا المتصفح فقط. لا تستطيع هذه الصفحة تنبيهك بنفسها، لذلك أضف التواريخ إلى التقويم. تحدد الوزارات القواعد والغرامات فتأكد منها هناك."])}</p>
    </div>
  );
};

export default RenewalReminders;
