import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FaCompress, FaCube, FaCut, FaExpand, FaHome, FaImage, FaPencilRuler, FaQuestionCircle, FaThLarge, FaWhatsapp } from "react-icons/fa";
import { nextSteps } from "../../data/nextSteps";
import { site } from "../../data/site";
import { t } from "../../i18n";

/** The design tools: [address, short name, icon]. They share one bar, so a visitor can go from one to the next. */
const studios = [
  ["/3d-model-maker-qatar", ["3D product", "منتج ثلاثي الأبعاد"], FaCube],
  ["/home-design-3d-qatar", ["3D home", "منزل ثلاثي الأبعاد"], FaHome],
  ["/design-your-product-qatar", ["On your photo", "على صورتك"], FaCut],
  ["/redesign-photo-qatar", ["Redesign a photo", "أعد تصميم صورة"], FaImage],
  ["/floor-plan-drawing-qatar", ["Drawing with sizes", "رسم بالمقاسات"], FaPencilRuler],
];
export const isStudio = (path) => studios.some(([to]) => to === path);

const action = "min-h-[44px] px-3 inline-flex items-center gap-2 rounded-md text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon";

/** A design tool with the whole width of the window, under one short bar: the other tools, help, full screen and a person to ask. */
const StudioPage = ({ page, children }) => {
  const [full, setFull] = useState(false);
  const [help, setHelp] = useState(false);
  const box = useRef(null);
  const tabs = useRef(null);
  useEffect(() => { const on = tabs.current?.querySelector("[aria-current]"); if (on) tabs.current.scrollLeft = on.offsetLeft - (tabs.current.clientWidth - on.offsetWidth) / 2; }, [full]);
  useEffect(() => {
    if (!full) return undefined;
    const before = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    // A window of the tool closes first; only then does Escape leave full screen.
    const onKey = (e) => { if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector('[role="dialog"][aria-modal="true"]:not([aria-hidden="true"] *)')) setFull(false); };
    document.addEventListener("keydown", onKey);
    return () => { document.documentElement.style.overflow = before; document.removeEventListener("keydown", onKey); };
  }, [full]);
  const ask = t([`Hello Ehan Tech, I am designing on your page ${page.label[0]}. Please help me: `, `مرحباً إيهان تيك، أصمم الآن في صفحة ${page.label[1]}. أرجو المساعدة: `]);
  const services = (nextSteps[page.to]?.[2] || []).length > 0;
  return (
    <div ref={box} className={full ? "studio studio-full fixed inset-0 z-[950] overflow-y-auto overscroll-contain bg-limestone" : "studio bg-limestone/60"}>
      <div className={`bg-white border-b border-gray-200 ${full ? "sticky top-0 z-30" : ""}`}>
        <div className="max-w-[1720px] mx-auto px-3 sm:px-5">
          <div className={`flex items-center gap-x-4 gap-y-1 ${full ? "min-h-[52px]" : "pt-2.5 pb-0.5"}`}>
            <h1 className={`font-bold text-ink tracking-tight ${full ? "text-base sm:text-lg truncate" : "text-lg leading-tight sm:text-2xl"}`}>{t(full ? page.label : page.title)}</h1>
            <div className="ms-auto shrink-0 flex items-center gap-1">
              {page.steps && <button type="button" aria-expanded={help} onClick={() => setHelp(!help)} className={`${action} text-gray-800 hover:bg-limestone hover:text-maroon`}><FaQuestionCircle size={15} aria-hidden="true" /> <span className="hidden sm:inline">{t(["How it works", "طريقة العمل"])}</span><span className="sr-only sm:hidden">{t(["How it works", "طريقة العمل"])}</span></button>}
              <button type="button" aria-pressed={full} onClick={() => { setFull(!full); setTimeout(() => box.current?.scrollTo(0, 0), 0); }} className={`${action} text-gray-800 hover:bg-limestone hover:text-maroon`}>{full ? <FaCompress size={14} aria-hidden="true" /> : <FaExpand size={14} aria-hidden="true" />} <span className={full ? "" : "sr-only sm:not-sr-only"}>{full ? t(["Leave full screen", "إنهاء ملء الشاشة"]) : t(["Full screen", "ملء الشاشة"])}</span></button>
              {services && <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(ask)}`} target="_blank" rel="noopener noreferrer" className={`${action} hidden sm:inline-flex bg-[#157A3C] text-white hover:bg-[#11642F]`}><FaWhatsapp size={17} aria-hidden="true" /> {t(["Ask a designer", "اسأل مصمماً"])}</a>}
            </div>
          </div>
          {!full && (
            <nav ref={tabs} aria-label={t(["Design tools", "أدوات التصميم"])} className="relative -mx-3 px-3 sm:mx-0 sm:px-0 flex gap-1 overflow-x-auto no-scrollbar">
              {studios.map(([to, name, Icon]) => { const on = to === page.to; return <Link key={to} to={to} aria-current={on ? "page" : undefined} className={`shrink-0 min-h-[46px] px-3 inline-flex items-center gap-2 border-b-[3px] text-[15px] font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-maroon ${on ? "border-maroon text-maroon" : "border-transparent text-gray-700 hover:text-maroon"}`}><Icon size={14} aria-hidden="true" /> {t(name)}</Link>; })}
              <Link to="/designs" className="shrink-0 min-h-[46px] px-3 inline-flex items-center gap-2 border-b-[3px] border-transparent text-[15px] font-semibold text-gray-700 hover:text-maroon sm:ms-auto"><FaThLarge size={13} aria-hidden="true" /> {t(["Ready designs", "تصاميم جاهزة"])}</Link>
            </nav>
          )}
        </div>
        {help && page.steps && (
          <div className="border-t border-gray-200 bg-limestone">
            <ol className="max-w-[1720px] mx-auto px-3 sm:px-5 py-4 grid md:grid-cols-3 gap-4 lg:gap-8">
              {page.steps.map((step, i) => <li key={step[0]} className="flex gap-3 text-[15px] leading-relaxed text-gray-800"><span aria-hidden="true" className="w-7 h-7 shrink-0 grid place-items-center rounded-full bg-maroon text-white text-sm font-bold">{i + 1}</span>{t(step)}</li>)}
            </ol>
          </div>
        )}
      </div>
      <h2 className="sr-only">{t(page.label)}</h2>
      <div data-still className={`max-w-[1720px] mx-auto px-2 sm:px-5 ${full ? "py-2 sm:py-3" : "py-3 sm:py-4"}`}>{children}</div>
    </div>
  );
};

export default StudioPage;
