import { useState } from "react";
import { FaAddressBook, FaPhoneAlt, FaWhatsapp } from "react-icons/fa";
import { numberGroups } from "../data/helpData";
import { site } from "../data/site";
import { TextField, download, plainButton, primaryButton } from "./ui";
import { CopyButton } from "./textUi";
import { t } from "../i18n";

const shown = (n) => (n.length === 8 ? `${n.slice(0, 4)} ${n.slice(4)}` : n.length === 7 ? `${n.slice(0, 3)} ${n.slice(3)}` : n);
const card = (name, tel, more = "") => `BEGIN:VCARD\r\nVERSION:3.0\r\nN:${name.replace(/,/g, "\\,")};;;;\r\nFN:${name.replace(/,/g, "\\,")}\r\nTEL;TYPE=WORK,VOICE:${tel}\r\n${more}END:VCARD\r\n`;

const ImportantNumbers = () => {
  const [find, setFind] = useState("");
  const typed = find.trim().toLowerCase();
  const groups = numberGroups.map((g) => ({ ...g, items: g.items.filter(([name, n, about]) => !typed || `${name.join(" ")} ${n} ${about.join(" ")}`.toLowerCase().includes(typed)) })).filter((g) => g.items.length);
  const everything = numberGroups.flatMap((g) => g.items);
  const text = `${t(["Important numbers in Qatar", "أرقام مهمة في قطر"])}\n${everything.map(([name, n]) => `${t(name)}: ${n}`).join("\n")}\n${site.domain}`;
  const saveCards = () => download(new Blob([everything.map(([name, n]) => card(t(name), n)).join("")], { type: "text/vcard" }), "qatar-important-numbers.vcf");
  const saveUs = () => download(new Blob([card(`${site.shortName}, ${t(["repairs, typing, printing", "صيانة وطباعة ومعاملات"])}`, site.phone, `EMAIL:${site.email}\r\nURL:${site.url}\r\n`)], { type: "text/vcard" }), "ehan-tech.vcf");

  return (
    <div>
      <a href="tel:999" className="flex flex-wrap items-center justify-between gap-4 p-6 sm:p-8 rounded-lg bg-[#B3121D] text-white hover:bg-[#930F18] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-ink">
        <span><span className="block text-xl sm:text-2xl font-bold">{t(["In danger? Call now", "في خطر؟ اتصل الآن"])}</span><span className="block mt-1">{t(["Police, fire and ambulance", "الشرطة والإطفاء والإسعاف"])}</span></span>
        <span dir="ltr" className="text-5xl sm:text-6xl font-bold flex items-center gap-4"><FaPhoneAlt size={34} aria-hidden="true" /> 999</span>
      </a>
      <div className="mt-6 flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[14rem]"><TextField label={["Find a number", "ابحث عن رقم"]} value={find} onChange={setFind} placeholder={t(["electricity, taxi, salary…", "كهرباء، تاكسي، راتب…"])} /></div>
        <button type="button" onClick={saveCards} className={plainButton}><FaAddressBook size={15} aria-hidden="true" /> {t(["Add all to my phone", "أضف الكل إلى هاتفي"])}</button>
        <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className={plainButton}><FaWhatsapp size={17} aria-hidden="true" /> {t(["Send the list", "أرسل القائمة"])}</a>
        <CopyButton text={text} />
      </div>
      <div className="mt-8 grid lg:grid-cols-2 gap-x-12 gap-y-10">
        {groups.map((g) => (
          <section key={g.key} aria-labelledby={`num-${g.key}`}>
            <h3 id={`num-${g.key}`} className="text-xl font-bold text-ink pb-2 border-b-2 border-ink">{t(g.label)}</h3>
            <ul className="divide-y divide-gray-200">
              {g.items.map(([name, n, about]) => (
                <li key={n}><a href={`tel:${n}`} className="group py-3 flex items-center justify-between gap-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon"><span><span className="block font-semibold text-ink group-hover:text-maroon">{t(name)}</span><span className="block text-sm text-gray-600">{t(about)}</span></span><span dir="ltr" className="shrink-0 text-2xl font-bold text-maroon tabular-nums">{shown(n)}</span></a></li>
              ))}
            </ul>
          </section>
        ))}
        {!groups.length && <p className="text-lg text-gray-700">{t(["Not in this list. Try the phone directory on 180, or the Government Contact Centre on 109.", "غير موجود في القائمة. جرّب دليل الهاتف 180 أو مركز الاتصال الحكومي 109."])}</p>}
        <section aria-labelledby="num-us" className="p-6 rounded-lg bg-maroon text-white">
          <h3 id="num-us" className="text-xl font-bold">{t(["A tap that leaks, an AC that stops, a form to type?", "حنفية تسرّب أو مكيف توقف أو نموذج تحتاج إلى طباعته؟"])}</h3>
          <p className="mt-2 text-white/90">{t(["Ehan Tech, Najma. Keep our number for repairs, typing and printing.", "إيهان تيك، نجمة. احتفظ برقمنا للصيانة والطباعة والمعاملات."])}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={`tel:${site.phone}`} className="min-h-[48px] px-5 inline-flex items-center gap-2 rounded-md bg-white text-maroon font-bold"><FaPhoneAlt size={14} aria-hidden="true" /> <bdi dir="ltr">{site.phoneDisplay}</bdi></a>
            <button type="button" onClick={saveUs} className={`${primaryButton} border border-white/60`}>{t(["Save to my phone", "احفظه في هاتفي"])}</button>
          </div>
        </section>
      </div>
      <p className="mt-8 text-sm text-gray-600">{t(["Short numbers work inside Qatar. Numbers can change: for anything important, check the official website.", "تعمل الأرقام القصيرة داخل قطر. قد تتغير الأرقام، فتأكد من الموقع الرسمي في الأمور المهمة."])}</p>
    </div>
  );
};

export default ImportantNumbers;
