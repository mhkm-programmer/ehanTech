import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaExternalLinkAlt, FaRegStar, FaStar, FaWhatsapp } from "react-icons/fa";
import { linkGroups, linkKinds, officialLinks } from "../data/officialLinks";
import { SelectField, TextField, WhatsappButton, plainButton, remember } from "./ui";
import { CopyButton, tab } from "./textUi";
import { t } from "../i18n";

const host = (url) => new URL(url).hostname.replace(/^www\./, "");
const lineOf = (l) => `${t(l.owner)}: ${t(l.name)}\n${l.url}`;

const FormsFinder = () => {
  const { state } = useLocation();
  const [find, setFind] = useState(state?.find || "");
  const [group, setGroup] = useState("");
  const [kind, setKind] = useState("");
  const [stars, setStars] = useState(() => remember.get("official-links", []));
  const [mine, setMine] = useState(false);
  const typed = find.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const fits = (l) => (!group || l.group === group) && (!kind || l.kind === kind) && (!mine || stars.includes(l.url)) && typed.every((w) => `${l.name.join(" ")} ${l.owner.join(" ")} ${l.words} ${l.url}`.toLowerCase().includes(w));
  const shown = officialLinks.filter(fits);
  const star = (url) => { const next = stars.includes(url) ? stars.filter((u) => u !== url) : [...stars, url]; setStars(next); remember.set("official-links", next); };
  const saved = officialLinks.filter((l) => stars.includes(l.url));

  return (
    <div>
      <div className="grid sm:grid-cols-3 gap-4">
        <TextField label={["What do you need?", "ماذا تحتاج؟"]} value={find} onChange={setFind} placeholder={t(["health card, QNB, complaint…", "بطاقة صحية، QNB، شكوى…"])} />
        <SelectField label={["Subject", "الموضوع"]} value={group} onChange={setGroup} options={[["", ["Everything", "الكل"]], ...linkGroups.map((g) => [g.key, g.label])]} />
        <SelectField label={["Type", "النوع"]} value={kind} onChange={setKind} options={[["", ["Every type", "كل الأنواع"]], ...Object.entries(linkKinds)]} />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <p aria-live="polite" className="font-semibold text-ink me-auto">{t([`${shown.length} official links`, `الروابط الرسمية: ${shown.length}`])}</p>
        <button type="button" aria-pressed={mine} onClick={() => setMine(!mine)} className={tab(mine)}><FaStar size={13} aria-hidden="true" className="inline me-1.5" />{t([`My links (${saved.length})`, `روابطي (${saved.length})`])}</button>
      </div>
      {mine && saved.length > 0 && (
        <div className="mt-4 p-4 rounded-md bg-limestone flex flex-wrap items-center gap-3">
          <p className="me-auto text-ink">{t(["Send your list to family or staff:", "أرسل قائمتك إلى العائلة أو الموظفين:"])}</p>
          <a href={`https://wa.me/?text=${encodeURIComponent(saved.map(lineOf).join("\n\n"))}`} target="_blank" rel="noopener noreferrer" className={plainButton}><FaWhatsapp size={17} aria-hidden="true" /> {t(["WhatsApp", "واتساب"])}</a>
          <CopyButton text={saved.map(lineOf).join("\n\n")} />
        </div>
      )}
      {!shown.length && <div className="mt-6 py-8 border-y border-gray-200"><p className="text-lg text-gray-700">{mine ? t(["Tap the star beside a link to keep it here.", "اضغط على النجمة بجانب أي رابط لحفظه هنا."]) : t(["We do not have that one yet. Ask us and we find the official page.", "هذا غير متوفر بعد. اسألنا ونبحث لك عن الصفحة الرسمية."])}</p>{!mine && <div className="mt-4"><WhatsappButton text={t([`Hello Ehan Tech, I am looking for this form: ${find}`, `مرحباً إيهان تيك، أبحث عن هذا النموذج: ${find}`])}>{t(["Ask on WhatsApp", "اسأل عبر واتساب"])}</WhatsappButton></div>}</div>}

      {linkGroups.map((g) => { const items = shown.filter((l) => l.group === g.key); return items.length > 0 && (
        <section key={g.key} className="mt-10" aria-labelledby={`links-${g.key}`}>
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h3 id={`links-${g.key}`} className="text-2xl font-bold text-ink">{t(g.label)}</h3>
            {g.page && <Link to={g.page} className="font-semibold text-maroon underline underline-offset-4">{g.key === "bank" ? t(["Write a cheque", "اكتب شيكاً"]) : t(["We can type it for you", "نطبعها لك"])}</Link>}
          </div>
          <ul className="mt-3 divide-y divide-gray-200 border-y border-gray-200">
            {items.map((l) => (
              <li key={`${l.url}${l.name[0]}`} className="flex items-center gap-2">
                <a href={l.url} target="_blank" rel="noopener noreferrer" className="group flex-1 min-w-0 py-3 grid sm:grid-cols-12 gap-x-4 gap-y-0.5 items-baseline focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon">
                  <span className="sm:col-span-6 font-semibold text-ink group-hover:text-maroon group-hover:underline underline-offset-4">{t(l.name)} <FaExternalLinkAlt size={11} aria-hidden="true" className="inline ms-1 text-gray-400" /></span>
                  <span className="sm:col-span-3 text-gray-700">{t(l.owner)}</span>
                  <span className="sm:col-span-3 text-sm text-gray-600"><span className="block">{t(linkKinds[l.kind])}</span><bdi dir="ltr" className="block truncate">{host(l.url)}</bdi></span>
                </a>
                <button type="button" onClick={() => star(l.url)} aria-pressed={stars.includes(l.url)} aria-label={t([`Keep: ${l.name[0]}`, `احفظ: ${l.name[1]}`])} className="w-11 h-11 shrink-0 grid place-items-center text-maroon">{stars.includes(l.url) ? <FaStar size={18} aria-hidden="true" /> : <FaRegStar size={18} aria-hidden="true" />}</button>
              </li>
            ))}
          </ul>
        </section>); })}

      <div className="mt-10 p-5 rounded-md bg-limestone text-gray-800 leading-relaxed space-y-2 max-w-4xl">
        <p className="font-bold text-ink">{t(["Before you fill anything in", "قبل أن تملأ أي نموذج"])}</p>
        <p>{t(["Ehan Tech is a private office, not a government body or a bank. These links open the official websites, which can change their pages at any time. If one no longer opens, tell us.", "إيهان تيك مكتب خاص وليس جهة حكومية أو بنكاً. تفتح هذه الروابط المواقع الرسمية التي قد تغيّر صفحاتها في أي وقت. إن لم يفتح رابط فأخبرنا."])}</p>
        <p>{t(["Check the address at the top of the browser before you type anything. Never give anyone your password, card number or the code sent to your phone.", "تأكد من العنوان أعلى المتصفح قبل كتابة أي شيء. لا تعطِ أحداً كلمة المرور أو رقم البطاقة أو الرمز المرسل إلى هاتفك."])}</p>
      </div>
    </div>
  );
};

export default FormsFinder;
