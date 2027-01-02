import { helpGroups } from "../../data/light";
import { Link } from "react-router-dom";
import { FaPhoneAlt } from "react-icons/fa";
import { toolAt } from "../../data/trail";
import { site } from "../../data/site";
import LinkPicture from "../reusable/LinkPicture";
import Phone from "../reusable/Phone";
import { WhatsappButton, plainButton } from "../../tools/ui";
import ShareLinks from "../../tools/shareLinks";
import { pathIn, lang, t } from "../../i18n";

/** The free tools people look for most, in four groups, and a person to ask when a tool is not enough. */
const FreeHelp = () => (
  <div>
    <div className="p-5 sm:p-6 rounded-lg bg-limestone flex flex-wrap items-center justify-between gap-5">
      <p className="text-lg text-ink max-w-2xl"><strong>{t(["Free, private and without sign-up.", "مجاني وخاص ودون تسجيل."])}</strong> {t(["Made by Ehan Tech in Najma, Doha. If a tool is not enough, ask us: a person answers.", "من إيهان تيك في نجمة بالدوحة. إذا لم تكفِك الأداة فاسألنا ويجيبك شخص."])}</p>
      <div className="flex flex-wrap gap-2">
        <WhatsappButton text={t(["Hello Ehan Tech, I need help with: ", "مرحباً إيهان تيك، أحتاج إلى مساعدة في: "])} className="min-h-[48px] px-5 inline-flex items-center gap-2 rounded-md bg-[#157A3C] text-white font-semibold hover:bg-[#11642F]">{t(["Ask a person", "اسأل شخصاً"])}</WhatsappButton>
        <a href={`tel:${site.phone}`} className={`${plainButton} min-h-[48px]`}><FaPhoneAlt size={13} aria-hidden="true" /> <Phone /></a>
      </div>
    </div>
    {helpGroups.map((g) => (
      <section key={g.label[0]} className="mt-10">
        <h2 className="text-2xl font-bold text-ink">{t(g.label)}</h2>
        <ul className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {g.tools.map(toolAt).map((p) => (
            <li key={p.to}>
              <Link to={p.to} className="group h-full p-4 flex gap-4 rounded-lg border border-gray-200 hover:border-maroon focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon">
                <LinkPicture to={p.to} size={52} className="rounded-md" />
                <span><span className="block text-lg font-semibold text-ink group-hover:text-maroon">{t(p.label)}</span><span className="block mt-1 text-sm text-gray-600 leading-snug line-clamp-3">{t(p.description)}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    ))}
    <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
      <Link to="/tools" className="font-semibold text-maroon underline underline-offset-4">{t(["See every free tool", "شاهد كل الأدوات المجانية"])}</Link>
    </div>
    <section className="mt-10 pt-8 border-t border-gray-200">
      <h2 className="mb-4 text-xl font-bold text-ink">{t(["Someone you know needs this? Share it", "هل يحتاجها شخص تعرفه؟ شاركها"])}</h2>
      <ShareLinks url={`${site.url}${pathIn(lang, "/free-help-qatar")}`} text={t([`${site.helpName[0]}, free for everyone: jobs, forms, addresses, numbers and more`, `${site.helpName[1]}، مجاناً للجميع: وظائف ونماذج وعناوين وأرقام والمزيد`])} />
    </section>
  </div>
);

export default FreeHelp;
