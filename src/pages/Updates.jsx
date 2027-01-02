import { Link } from "react-router-dom";
import PageTitle from "./reusable/PageTitle";
import PageHero from "./reusable/PageHero";
import ContactCta from "./reusable/ContactCta";
import { updates } from "../data/updates";
import { lang, t } from "../i18n";

const day = new Intl.DateTimeFormat(lang === "ar" ? "ar-QA-u-nu-latn" : "en-GB", { dateStyle: "long" });

/** Company news. The entries are in data/updates.js. */
const Updates = () => (
  <>
    <PageTitle />
    <PageHero />
    <section className="py-12 md:py-24">
      <ol className="max-w-7xl mx-auto px-5 sm:px-8">
        {updates.map((u) => (
          <li key={u.date + u.title[0]} className="grid md:grid-cols-12 gap-2 md:gap-8 py-8 border-t border-gray-200 last:border-b">
            <time dateTime={u.date} className="md:col-span-3 text-gray-600 md:pt-1">{day.format(new Date(`${u.date}T12:00:00Z`))}</time>
            <div className="md:col-span-9 max-w-[68ch]">
              <h2 className="text-2xl font-bold text-ink tracking-tight">{t(u.title)}</h2>
              <p className="mt-2 text-lg text-gray-700 leading-relaxed">{t(u.text)}</p>
              <Link to={u.to} className="mt-3 inline-block font-semibold text-maroon underline underline-offset-4 hover:no-underline">{t(u.link)}</Link>
            </div>
          </li>
        ))}
      </ol>
    </section>
    <ContactCta />
  </>
);

export default Updates;
