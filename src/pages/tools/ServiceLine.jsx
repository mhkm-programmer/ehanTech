import { Link } from "react-router-dom";
import { FaWhatsapp } from "react-icons/fa";
import { nextSteps, stepLink } from "../../data/nextSteps";
import { site } from "../../data/site";
import { t } from "../../i18n";

/** At the top of a free tool: our own services for the same job, and a person to ask. */
const ServiceLine = ({ tool }) => {
  const step = nextSteps[tool.to];
  if (!step) return null;
  const ask = t([`Hello Ehan Tech, I am on your page ${tool.label[0]}. Please do it for me: `, `مرحباً إيهان تيك، أنا في صفحة ${tool.label[1]}. أرجو أن تنجزوا لي: `]);
  const services = step[2].filter((address) => address.includes("?item=") || !nextSteps[address]).slice(0, 2).map(stepLink);
  return (
    <aside aria-label={t(["Our services", "خدماتنا"])} className="bg-limestone border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-2 flex flex-wrap items-center gap-x-3 sm:gap-x-5 gap-y-1 text-[15px]">
        <p className="font-semibold text-ink">{t(["Want us to do it?", "هل تريد أن ننجزه لك؟"])}</p>
        {services.map((s, i) => <Link key={s.to} to={s.to} className={`min-h-[44px] ${i ? "hidden sm:inline-flex" : "inline-flex"} items-center font-semibold text-maroon underline underline-offset-4 hover:no-underline`}>{t(s.label)}</Link>)}
        <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(ask)}`} target="_blank" rel="noopener noreferrer" className="min-h-[44px] px-4 inline-flex items-center gap-2 rounded-md bg-[#157A3C] text-white font-semibold hover:bg-[#11642F] ms-auto"><FaWhatsapp size={18} aria-hidden="true" /> {t(["Ask us", "اسألنا"])}</a>
      </div>
    </aside>
  );
};

export default ServiceLine;
