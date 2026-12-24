import { Link } from "react-router-dom";
import { FaWhatsapp } from "react-icons/fa";
import { nextSteps, stepLink } from "../../data/nextSteps";
import LinkPicture from "../reusable/LinkPicture";
import { site } from "../../data/site";
import { primaryButton } from "../../tools/ui";
import { t } from "../../i18n";

/** Under a free tool: what we can make from the result, and one tap to ask. */
const NextSteps = ({ tool }) => {
  const step = nextSteps[tool.to];
  if (!step) return null;
  const [title, text, addresses] = step;
  const hello = t([`Hello Ehan Tech, I used your ${tool.label[0]} and would like a price for: `, `مرحباً إيهان تيك، استخدمت أداة ${tool.label[1]} وأرغب في معرفة سعر: `]);
  return (
    <section className="border-t border-gray-200 py-10 md:py-20" aria-labelledby="next-heading">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-8 lg:gap-12">
        <div className="lg:col-span-4">
          <h2 id="next-heading" className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">{t(title)}</h2>
          <p className="mt-3 text-lg text-gray-600 leading-relaxed">{t(text)}</p>
          <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(hello)}`} target="_blank" rel="noopener noreferrer" className={`${primaryButton} mt-6`}>
            <FaWhatsapp size={18} aria-hidden="true" /> {t(["Ask for a free quote", "اطلب عرض سعر مجاني"])}
          </a>
          <p className="mt-3 text-sm text-gray-600">{t(["The tool stays free, whether you order or not.", "تبقى الأداة مجانية سواء طلبت أم لا."])}</p>
        </div>
        <ul className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {addresses.map(stepLink).map((l) => (
            <li key={l.to}>
              <Link to={l.to} className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-maroon">
                <LinkPicture to={l.to} />
                <span className="mt-3 block font-semibold text-ink group-hover:text-maroon">{t(l.label)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default NextSteps;
