import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaClock, FaTruck, FaWhatsapp } from "react-icons/fa";
import { guideLinks, guides } from "../data/guides";
import { site } from "../data/site";
import { tab } from "./textUi";
import { primaryButton } from "./ui";
import { t } from "../i18n";

const find = (code) => guides.find((g) => g.code === code);
/** The language in the address (#hi), else the one the visitor's device uses. */
const first = (hash) => find(hash.slice(1)) || (typeof navigator !== "undefined" && (navigator.languages || []).map((l) => find(l.split("-")[0].replace("tl", "fil"))).find(Boolean)) || guides[0];

/** What the company does and how to reach it, in the visitor's own language. */
const LanguageGuide = () => {
  const { hash } = useLocation();
  const [g, setG] = useState(() => first(hash));
  const begun = useRef(false);
  useEffect(() => { if (begun.current && find(hash.slice(1))) setG(find(hash.slice(1))); begun.current = true; }, [hash]);
  // The team reads English, so the service is also named in English.
  const chat = (service, link) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`${g.ask}${service ? ` ${service}\n(${link.slice(1).replace(/-qatar$/, "").replace(/-/g, " ")})` : ""}`)}`;
  return (
    <div className="flex flex-col gap-8">
      <div role="tablist" aria-label={t(["Language", "اللغة"])} className="flex flex-wrap gap-2">
        {guides.map((l) => <button key={l.code} type="button" role="tab" lang={l.code} aria-selected={l === g} onClick={() => setG(l)} className={tab(l === g)}>{l.name}</button>)}
      </div>
      <div role="tabpanel" lang={g.code} dir={g.rtl ? "rtl" : "ltr"} style={{ fontFamily: "Lexend, system-ui, sans-serif" }} className="grid lg:grid-cols-[1fr_1.3fr] gap-10 items-start">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-ink leading-snug">{g.title}</h2>
          <p className="mt-4 text-lg text-gray-700 leading-relaxed">{g.lead}</p>
          <a href={chat()} target="_blank" rel="noopener noreferrer" className={`${primaryButton} mt-6 !bg-[#157A3C] hover:!bg-[#11642F]`}><FaWhatsapp size={20} aria-hidden="true" /> {g.button}</a>
          <div className="mt-8 flex gap-3 text-gray-700"><FaClock className="mt-1.5 shrink-0 text-maroon" aria-hidden="true" /><ul className="leading-relaxed">{g.hours.map((h) => <li key={h}>{h}</li>)}</ul></div>
          <p className="mt-4 flex gap-3 text-gray-700"><FaTruck className="mt-1.5 shrink-0 text-maroon" aria-hidden="true" /> {g.delivery}</p>
          <p className="mt-4 text-gray-600" dir="ltr">{site.phoneDisplay}</p>
        </div>
        <ul className="border-t border-gray-200">
          {g.services.map((name, i) => (
            <li key={name} className="flex items-center justify-between gap-4 border-b border-gray-200">
              <Link to={guideLinks[i]} className="flex-1 py-4 text-lg font-semibold text-ink hover:text-maroon">{name}</Link>
              <a href={chat(name, guideLinks[i])} target="_blank" rel="noopener noreferrer" aria-label={`${g.button}: ${name}`} className="w-11 h-11 shrink-0 flex items-center justify-center rounded-md text-[#157A3C] hover:bg-green-50"><FaWhatsapp size={22} aria-hidden="true" /></a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default LanguageGuide;
