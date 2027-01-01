import { useDeferredValue, useState } from "react";
import { Link } from "react-router-dom";
import { FaCheck, FaEnvelope, FaExternalLinkAlt, FaMapMarkerAlt, FaPhoneAlt } from "react-icons/fa";
import { embassies as all, schengen, visaPapers } from "../data/embassies";
import { TextField, WhatsappButton, plainButton, primaryButton, remember } from "./ui";
import { tab } from "./textUi";
import { lang, t } from "../i18n";

const PAGE = 12;
const embassies = [...all].sort((a, b) => t(a.names).localeCompare(t(b.names), lang));
const first = ["IN", "NP", "BD", "PK", "LK", "PH", "EG", "ID", "KE", "ET", "SD", "JO"]; // asked for most in Qatar
const mapOf = (e) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.at || (e.address ? `${e.names[0]} embassy, ${e.address.replace(/, P\.O\..*/, "")}, Doha` : `Embassy of ${e.names[0]}, Doha, Qatar`))}`;

const Embassy = ({ e, papers }) => {
  const link = "min-h-[44px] inline-flex items-center gap-2 font-medium text-maroon underline underline-offset-4 hover:no-underline";
  return (
    <li className="py-5 grid md:grid-cols-12 gap-x-8 gap-y-3">
      <div className="md:col-span-7 min-w-0">
        <h3 className="text-xl font-bold text-ink">{t(e.names)}</h3>
        {e.address ? <p className="mt-1 text-gray-700"><bdi>{e.address}, Doha</bdi></p> : <p className="mt-1 text-gray-700">{t(["Address on the official page", "العنوان في الصفحة الرسمية"])}</p>}
        <div className="flex flex-wrap gap-x-6">
          {e.phone && <a href={`tel:${e.phone.replace(/ /g, "")}`} className={link}><FaPhoneAlt size={13} aria-hidden="true" /> <bdi dir="ltr">{e.phone}</bdi></a>}
          {e.email && <a href={`mailto:${e.email}`} className={`${link} break-all`}><FaEnvelope size={14} aria-hidden="true" /> <bdi>{e.email}</bdi></a>}
          <a href={mapOf(e)} target="_blank" rel="noopener noreferrer" className={link}><FaMapMarkerAlt size={14} aria-hidden="true" /> {t(["Map", "الخريطة"])}</a>
          {e.web && <a href={e.web} target="_blank" rel="noopener noreferrer" className={link}>{t(["Embassy website", "موقع السفارة"])}</a>}
          <a href={e.page} target="_blank" rel="noopener noreferrer" className={link}>{t(["Official page", "الصفحة الرسمية"])}</a>
        </div>
      </div>
      <div className="md:col-span-5 flex flex-wrap content-start md:justify-end gap-2">
        {e.visa ? <a href={e.visa} target="_blank" rel="noopener noreferrer" className={primaryButton}>{t(["Visa website", "موقع التأشيرة"])} <FaExternalLinkAlt size={11} aria-hidden="true" /></a> : <p className="text-gray-700">{t(["Ask the embassy about visas", "اسأل السفارة عن التأشيرة"])}</p>}
        <button type="button" onClick={() => papers(e)} className={plainButton}>{t(["Papers needed", "الأوراق المطلوبة"])}</button>
      </div>
    </li>
  );
};

const EmbassyFinder = () => {
  const [find, setFind] = useState("");
  const [many, setMany] = useState(PAGE);
  const [kind, setKind] = useState("any");
  const [have, setHave] = useState(() => remember.get("visa-papers", {}));
  const typed = useDeferredValue(find.trim().toLowerCase());
  const shown = typed ? embassies.filter((e) => e.names.some((n) => n.toLowerCase().includes(typed))) : [...first.map((c) => embassies.find((e) => e.code === c)), ...embassies.filter((e) => !first.includes(e.code))];
  const papers = (e) => { setKind(schengen.includes(e.code) ? "schengen" : ["US", "GB"].includes(e.code) ? "usuk" : "any"); document.getElementById("papers").scrollIntoView({ behavior: "smooth" }); };
  const list = visaPapers.find((p) => p.key === kind);
  const tick = (key) => { const next = { ...have, [key]: !have[key] }; setHave(next); remember.set("visa-papers", next); };
  const missing = list.items.filter((i) => !have[i[0]]).map((i) => `- ${t(i)}`).join("\n");
  return (
    <div>
      <div className="max-w-md"><TextField label={["Which country?", "أي دولة؟"]} value={find} onChange={(v) => { setFind(v); setMany(PAGE); }} placeholder={t(["India, France, Egypt…", "الهند، فرنسا، مصر…"])} /></div>
      <p aria-live="polite" className="mt-4 font-semibold text-ink">{t([`${shown.length} embassies in Doha`, `السفارات في الدوحة: ${shown.length}`])}</p>
      <ul className="mt-2 divide-y divide-gray-200 border-y border-gray-200">{shown.slice(0, many).map((e) => <Embassy key={e.code} e={e} papers={papers} />)}</ul>
      {!shown.length && <p className="mt-4 text-gray-700">{t(["We have no embassy in Doha for this country. Its embassy in Riyadh, Kuwait or Abu Dhabi often covers Qatar.", "لا نعرف سفارة لهذه الدولة في الدوحة، وغالباً تغطي قطر سفارتها في الرياض أو الكويت أو أبوظبي."])}</p>}
      {shown.length > many && <button type="button" onClick={() => setMany(many + 30)} className={`${plainButton} mt-5`}>{t([`Show more (${shown.length - many} left)`, `عرض المزيد (بقي ${shown.length - many})`])}</button>}

      <section id="papers" aria-labelledby="papers-heading" className="mt-12 pt-10 border-t border-gray-200 scroll-mt-20">
        <h3 id="papers-heading" className="text-2xl font-bold text-ink">{t(["What you need", "ما تحتاجه"])}</h3>
        <div role="group" aria-labelledby="papers-heading" className="mt-4 flex flex-wrap gap-2">{visaPapers.map((p) => <button key={p.key} type="button" aria-pressed={kind === p.key} onClick={() => setKind(p.key)} className={tab(kind === p.key)}>{t(p.label)}</button>)}</div>
        <ul className="mt-5 divide-y divide-gray-200 border-y border-gray-200 max-w-3xl">
          {list.items.map((i) => { const on = !!have[i[0]]; return (
            <li key={i[0]}><button type="button" role="checkbox" aria-checked={on} onClick={() => tick(i[0])} className="w-full min-h-[52px] py-2 flex items-center gap-3 text-start text-ink"><span aria-hidden="true" className={`w-7 h-7 shrink-0 rounded border-2 grid place-items-center text-white ${on ? "bg-green-700 border-green-700" : "border-gray-400"}`}>{on && <FaCheck size={13} />}</span> {t(i)}</button></li>
          ); })}
        </ul>
        <div className="mt-6 p-5 sm:p-6 rounded-lg bg-maroon text-white flex flex-wrap items-center justify-between gap-5">
          <div className="max-w-xl">
            <p className="text-xl font-bold">{t(["We can prepare these with you", "نجهّز هذه الأوراق معك"])}</p>
            <p className="mt-1 text-white/90">{t(["Forms filled in, visa photos, translation, copies and letters, at our typing center in Najma.", "تعبئة النماذج وصور التأشيرة والترجمة والنسخ والخطابات في مركز الطباعة لدينا في نجمة."])}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <WhatsappButton className="min-h-[48px] px-5 inline-flex items-center gap-2 rounded-md bg-white text-maroon font-semibold hover:bg-limestone" text={t([`Hello Ehan Tech, please help me with visa papers.\nCountry: ${find}\nI still need:\n${missing}`, `مرحباً إيهان تيك، أرجو مساعدتي في أوراق التأشيرة.\nالدولة: ${find}\nما زلت أحتاج إلى:\n${missing}`])}>{t(["Help me with the papers", "ساعدوني في الأوراق"])}</WhatsappButton>
            <Link to="/passport-photo-maker-qatar" className="min-h-[48px] px-5 inline-flex items-center rounded-md border border-white/60 font-semibold hover:bg-white/10">{t(["Visa photo, free", "صورة التأشيرة مجاناً"])}</Link>
          </div>
        </div>
      </section>
      <p className="mt-8 text-sm text-gray-600 max-w-3xl">{t(["A general guide, not the embassy's own list: rules, fees and addresses change, so check the official page before you go. Ehan Tech is not connected with any embassy or visa centre, and only they decide on a visa. Map positions © OpenStreetMap contributors.", "هذا دليل عام وليس قائمة السفارة نفسها، فالقواعد والرسوم والعناوين تتغير، لذا راجع الصفحة الرسمية قبل الذهاب. إيهان تيك غير مرتبطة بأي سفارة أو مركز تأشيرات، والقرار لهم وحدهم. مواقع الخريطة © مساهمو OpenStreetMap."])}</p>
    </div>
  );
};

export default EmbassyFinder;
