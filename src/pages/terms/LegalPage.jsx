import { Link } from "react-router-dom";
import PageTitle from "../reusable/PageTitle";
import PageHero from "../reusable/PageHero";
import ContactCta from "../reusable/ContactCta";
import { legalDate } from "../../data/legal";
import { lang, t } from "../../i18n";

const day = (date) => new Intl.DateTimeFormat(lang === "ar" ? "ar-QA-u-nu-latn" : "en-GB", { dateStyle: "long" }).format(new Date(`${date}T12:00:00Z`));

/** A legal text with its contents list beside it. */
const LegalPage = ({ sections, other }) => (
  <>
    <PageTitle />
    <PageHero />
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 md:py-24 grid lg:grid-cols-12 gap-10 lg:gap-14">
      <nav aria-label={t(["On this page", "في هذه الصفحة"])} className="lg:col-span-4">
        <div className="lg:sticky lg:top-28">
          <h2 className="text-lg font-semibold text-ink">{t(["On this page", "في هذه الصفحة"])}</h2>
          <ul className="mt-3 border-s-2 border-maroon">
            {sections.map((s) => (
              <li key={s.id}><a href={`#${s.id}`} className="block ps-4 py-1.5 text-gray-700 hover:text-maroon">{t(s.title)}</a></li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-gray-600">{t(["Last changed:", "آخر تعديل:"])} <time dateTime={legalDate}>{day(legalDate)}</time></p>
          <Link to={other.to} className="mt-2 inline-block font-semibold text-maroon underline underline-offset-4 hover:no-underline">{t(other.label)}</Link>
        </div>
      </nav>
      <div className="lg:col-span-8 max-w-[68ch] space-y-10">
        {sections.map((s) => (
          <section key={s.id} id={s.id} className="scroll-mt-28">
            <h2 className="text-2xl font-bold text-ink tracking-tight">{t(s.title)}</h2>
            {s.text?.map((p) => <p key={p[0]} className="mt-3 text-lg text-gray-700 leading-relaxed">{t(p)}</p>)}
            {s.list && (
              <ul className="mt-3 ps-5 list-disc marker:text-maroon space-y-2 text-lg text-gray-700 leading-relaxed">
                {s.list.map((p) => <li key={p[0]}>{t(p)}</li>)}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
    <ContactCta title={["A question about this?", "هل لديك سؤال؟"]} text={["Message or call us and a person will answer.", "راسلنا أو اتصل بنا وسيرد عليك أحد موظفينا."]} />
  </>
);

export default LegalPage;
