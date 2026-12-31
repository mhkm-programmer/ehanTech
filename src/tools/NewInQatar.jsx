import { useState } from "react";
import { Link } from "react-router-dom";
import { FaCheck, FaPrint, FaWhatsapp } from "react-icons/fa";
import { newcomerSteps } from "../data/helpData";
import { plainButton, remember } from "./ui";
import { t } from "../i18n";

const total = newcomerSteps.reduce((n, g) => n + g.items.length, 0);

const NewInQatar = () => {
  const [done, setDone] = useState(() => remember.get("new-in-qatar", []));
  const tick = (key) => { const next = done.includes(key) ? done.filter((k) => k !== key) : [...done, key]; setDone(next); remember.set("new-in-qatar", next); };
  const text = `${t(["New in Qatar: what to do first", "جديد في قطر: ماذا تفعل أولاً"])}\n${newcomerSteps.map((g) => `\n${t(g.label)}\n${g.items.map(([k, name]) => `${done.includes(k) ? "✓" : "○"} ${t(name)}`).join("\n")}`).join("\n")}`;
  return (
    <div>
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[14rem]">
          <p aria-live="polite" className="text-xl font-bold text-ink">{t([`${done.length} of ${total} done`, `أنجزت ${done.length} من ${total}`])}</p>
          <div className="mt-2 h-3 rounded-full bg-limestone overflow-hidden"><div className="h-full bg-[#1E7B4B] transition-[width] duration-500" style={{ width: `${(done.length / total) * 100}%` }} /></div>
        </div>
        <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className={plainButton}><FaWhatsapp size={17} aria-hidden="true" /> {t(["Send the list", "أرسل القائمة"])}</a>
        <button type="button" onClick={() => window.print()} className={plainButton}><FaPrint size={14} aria-hidden="true" /> {t(["Print", "اطبع"])}</button>
      </div>
      <div className="mt-8 grid lg:grid-cols-2 gap-x-12 gap-y-10">
        {newcomerSteps.map((g) => (
          <section key={g.label[0]}>
            <h3 className="text-xl font-bold text-maroon pb-2 border-b-2 border-maroon">{t(g.label)}</h3>
            <ul className="divide-y divide-gray-200">
              {g.items.map(([key, name, note, to, words]) => { const on = done.includes(key); return (
                <li key={key} className="py-4 flex gap-4">
                  <button type="button" role="checkbox" aria-checked={on} aria-label={t(name)} onClick={() => tick(key)} className={`mt-0.5 w-9 h-9 shrink-0 grid place-items-center rounded-md border-2 ${on ? "bg-[#1E7B4B] border-[#1E7B4B] text-white" : "border-gray-400 text-transparent hover:border-ink"}`}><FaCheck size={15} aria-hidden="true" /></button>
                  <div><p className={`text-lg font-semibold ${on ? "text-gray-500 line-through" : "text-ink"}`}>{t(name)}</p><p className="text-gray-700">{t(note)}</p><Link to={to} className="mt-1 inline-block py-1 font-semibold text-maroon underline underline-offset-4">{t(words)}</Link></div>
                </li>); })}
            </ul>
          </section>
        ))}
      </div>
      <p className="mt-8 text-sm text-gray-600 max-w-3xl">{t(["A general list to help you plan. The order and the papers can differ for each visa and employer, and the ministries decide.", "قائمة عامة تساعدك على التخطيط. قد يختلف الترتيب والأوراق حسب التأشيرة وصاحب العمل، والقرار للوزارات."])}</p>
    </div>
  );
};

export default NewInQatar;
