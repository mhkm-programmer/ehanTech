import { Link, useLocation } from "react-router-dom";
import { FaArrowRight, FaCheck, FaExternalLinkAlt } from "react-icons/fa";
import PageTitle from "../../reusable/PageTitle";
import PageHero from "../../reusable/PageHero";
import ToolList from "../../reusable/ToolList";
import { DIGITAL, GOVERNMENT, businessGroup, getBusinessPage } from "../../../data/businessList";
import { businessWords, steps } from "../../../data/businessWords";
import { getPageMedia } from "../../../data/media";
import { normalizePath } from "../../../data/paths";
import { t } from "../../../i18n";

const h2 = "text-2xl sm:text-4xl font-bold text-ink tracking-tight text-balance";
const wide = "max-w-7xl mx-auto px-5 sm:px-8";
const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-maroon";

/** Every service of the group, with its picture. */
const Cards = ({ pages }) => (
  <ul className="grid grid-cols-2 lg:grid-cols-3 gap-x-4 sm:gap-x-6 gap-y-8 sm:gap-y-10">
    {pages.map((p) => (
      <li key={p.to}>
        <Link to={p.to} className={`group block ${focus}`}>
          <span className="block overflow-hidden rounded-md"><img src={getPageMedia(p.to).thumb} alt="" width="800" height="600" loading="lazy" decoding="async" className="w-full h-auto transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none" /></span>
          <h3 className="mt-3 text-base sm:text-xl font-bold text-ink group-hover:text-maroon">{t(p.label)}</h3>
          <p className="mt-1 hidden sm:block text-gray-700 leading-relaxed">{t(p.description)}</p>
        </Link>
      </li>
    ))}
  </ul>
);

/** A digital service or a page about government and company papers. The words are in data/businessWords.js. */
const BusinessPage = () => {
  const page = getBusinessPage(normalizePath(useLocation().pathname));
  const words = businessWords[page.to];
  const government = page.group === "government";
  const hub = page.to === DIGITAL || page.to === GOVERNMENT;
  const all = businessGroup(page.group).slice(1); // without the group's own page
  const at = all.indexOf(page) + 1;
  const others = [...all.slice(at), ...all.slice(0, at)].filter((p) => p !== page);
  return (
    <>
      <PageTitle />
      <PageHero title={page.title} subtitle={page.description} imageAlt={t(page.label)} primaryLink={page.order ? `?item=${page.order}#order` : "#order"} primaryText={["Start a request", "ابدأ الطلب"]} />

      <section className="py-12 md:py-20">
        <div className={wide}>
          <div className="grid lg:grid-cols-12 gap-x-10 gap-y-4">
            <h2 className={`${h2} lg:col-span-5`}>{t(words.heading)}</h2>
            <p className="lg:col-span-7 text-lg text-gray-700 leading-relaxed">{t(words.intro)}</p>
          </div>
          {government && (
            <p className="mt-8 rounded-md bg-limestone px-5 py-4 text-gray-800 leading-relaxed">
              <strong>{t(["Ehan Tech is a private office, not a government body.", "إيهان تيك مكتب خاص وليس جهة حكومية."])}</strong>{" "}
              {t(["Each ministry decides on its own requests and sets its own fees. Keep your password and SMS codes to yourself: we never ask for them.", "كل وزارة تقرر في طلباتها وتحدد رسومها. احتفظ بكلمة المرور ورموز الرسائل لنفسك، فنحن لا نطلبها أبداً."])}
            </p>
          )}
          <div className="mt-10 md:mt-14">
            {hub ? <Cards pages={others} /> : (
              <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 lg:gap-x-10">
                {words.offers.map(([name, text]) => (
                  <li key={name[0]} className="border-t-2 border-maroon/80 pt-4 pb-8">
                    <h3 className="text-xl font-bold text-ink">{t(name)}</h3>
                    <p className="mt-1.5 text-gray-700 leading-relaxed">{t(text)}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {words.more && (
        <section aria-labelledby="order-of-work" className="pb-12 md:pb-20">
          <div className={wide}>
            <h2 id="order-of-work" className={h2}>{t(words.more.heading)}</h2>
            <ol className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10">
              {words.more.list.map(([name, text], i) => (
                <li key={name[0]} className="flex gap-4 border-t border-gray-300 py-5">
                  <span className="text-2xl font-bold text-maroon tabular-nums leading-tight" aria-hidden="true">{i + 1}</span>
                  <span><strong className="block text-lg text-ink">{t(name)}</strong><span className="mt-1 block text-gray-700 leading-relaxed">{t(text)}</span></span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <section aria-labelledby="how-heading" className="bg-maroon-deep text-white py-12 md:py-20">
        <div className={wide}>
          <h2 id="how-heading" className="text-2xl sm:text-4xl font-bold tracking-tight">{t(["How it goes", "كيف نعمل"])}</h2>
          <ol className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-8">
            {steps[page.group].map(([name, text], i) => (
              <li key={name[0]} className="border-t border-white/30 pt-4">
                <span className="text-pearl font-bold tabular-nums" aria-hidden="true">{i + 1}</span>
                <h3 className="mt-1 text-xl font-bold">{t(name)}</h3>
                <p className="mt-2 text-white/85 leading-relaxed">{t(text)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {(words.bring || words.links) && (
        <section className="py-12 md:py-20">
          <div className={`${wide} grid lg:grid-cols-2 gap-x-14 gap-y-12`}>
            {words.bring && (
              <div>
                <h2 className={h2}>{t(["What to bring", "ما الذي تحضره معك"])}</h2>
                <ul className="mt-6 space-y-3">
                  {words.bring.map((b) => <li key={b[0]} className="flex gap-3 text-lg text-gray-800"><FaCheck size={14} className="mt-2 shrink-0 text-maroon" aria-hidden="true" />{t(b)}</li>)}
                </ul>
                <p className="mt-5 text-gray-600 leading-relaxed">{t(["This is the usual list. The authority may ask for more, so ask us for the list for your own case first.", "هذه القائمة المعتادة، وقد تطلب الجهة المزيد، لذا اسألنا أولاً عن القائمة الخاصة بحالتك."])}</p>
              </div>
            )}
            <div>
              <h2 className={h2}>{t(["Official websites", "المواقع الرسمية"])}</h2>
              <p className="mt-6 text-gray-700 leading-relaxed">{t(["Requests are made and paid on these sites. Check the address before you log in, and look here for today's rules and fees.", "تُقدم الطلبات وتُدفع رسومها في هذه المواقع. تأكد من العنوان قبل تسجيل الدخول، وراجعها لمعرفة الشروط والرسوم الحالية."])}</p>
              <ul className="mt-4 border-t border-gray-300">
                {words.links.map(([name, url]) => (
                  <li key={url} className="border-b border-gray-300">
                    <a href={url} target="_blank" rel="noopener noreferrer" className={`flex min-h-[52px] items-center justify-between gap-4 py-2 font-semibold text-maroon hover:underline underline-offset-4 ${focus}`}>
                      <span>{t(name)} <span dir="ltr" className="block text-sm font-normal text-gray-600">{url.replace(/^https:\/\/(www\.)?/, "")}</span></span>
                      <FaExternalLinkAlt size={13} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="good-heading" className="bg-limestone py-12 md:py-20">
        <div className={`${wide} grid lg:grid-cols-12 gap-8`}>
          <h2 id="good-heading" className={`${h2} lg:col-span-4`}>{t(["Good to know", "معلومات مفيدة"])}</h2>
          <dl className="lg:col-span-8 border-t border-gray-300">
            {words.good.map(([name, text]) => <div key={name[0]} className="py-5 border-b border-gray-300"><dt className="text-lg font-bold text-ink">{t(name)}</dt><dd className="mt-1 text-gray-700 leading-relaxed">{t(text)}</dd></div>)}
          </dl>
        </div>
      </section>

      {hub ? page.to === DIGITAL && (
        <section aria-labelledby="free-heading" className="py-12 md:py-20">
          <div className={wide}>
            <h2 id="free-heading" className={h2}>{t(["Free tools to try first", "أدوات مجانية جرّبها أولاً"])}</h2>
            <div className="mt-8"><ToolList only={["/social-media-ads-manager-qatar", "/social-media-ads-maker-qatar", "/text-qr-barcode-tools-qatar"]} /></div>
          </div>
        </section>
      ) : (
        <section aria-labelledby="other-heading" className="py-12 md:py-20">
          <div className={wide}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="other-heading" className={h2}>{t(government ? ["More government and company papers", "المزيد من معاملات الحكومة والشركات"] : ["More digital services", "المزيد من الخدمات الرقمية"])}</h2>
              <Link to={government ? GOVERNMENT : DIGITAL} className={`inline-flex items-center gap-2 font-semibold text-maroon ${focus}`}>{t(["See all", "عرض الكل"])} <FaArrowRight size={11} aria-hidden="true" className="rtl:rotate-180" /></Link>
            </div>
            <div className="mt-8"><Cards pages={others.slice(0, 6)} /></div>
          </div>
        </section>
      )}
    </>
  );
};

export default BusinessPage;
