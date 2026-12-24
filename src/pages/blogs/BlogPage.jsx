import { Link } from "react-router-dom";
import PageTitle from "../reusable/PageTitle";
import PageHero from "../reusable/PageHero";
import ContactCta from "../reusable/ContactCta";
import { articles } from "../../data/articles";
import { getPageMedia } from "../../data/media";
import { t } from "../../i18n";

const [lead, ...rest] = articles;

const BlogPage = () => (
  <>
    <PageTitle />
    <PageHero
      title={["Guides for homes and offices in Qatar", "أدلة للمنازل والمكاتب في قطر"]}
      subtitle={[
        "Practical advice from our teams on renovation, curtains, flooring and AC care.",
        "نصائح عملية من فرقنا عن التجديد والستائر والأرضيات والعناية بالمكيفات.",
      ]}
    />

    <section className="py-20 md:py-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <article className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <img
            src={getPageMedia(`/blog/${lead.slug}`).image}
            alt=""
            className="lg:col-span-7 w-full aspect-[16/10] object-cover rounded"
          />
          <div className="lg:col-span-5">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
              <Link to={`/blog/${lead.slug}`} className="text-ink hover:text-maroon">{t(lead.title)}</Link>
            </h2>
            <p className="mt-5 text-lg text-gray-600 leading-relaxed">{t(lead.summary)}</p>
            <Link
              to={`/blog/${lead.slug}`}
              className="mt-7 inline-block bg-maroon text-white px-6 py-3 rounded-md font-semibold hover:bg-maroon-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon transition-colors"
            >
              {t(["Read the guide", "اقرأ الدليل"])}
            </Link>
          </div>
        </article>

        <ul className="mt-20 grid md:grid-cols-3 gap-x-8 gap-y-12 border-t border-gray-200 pt-12">
          {rest.map((a) => (
            <li key={a.slug}>
              <Link to={`/blog/${a.slug}`} className="group block">
                <img
                  src={getPageMedia(`/blog/${a.slug}`).thumb}
                  alt=""
                  loading="lazy"
                  className="w-full aspect-[16/10] object-cover rounded"
                />
                <h2 className="mt-5 text-xl font-semibold text-ink leading-snug group-hover:text-maroon">{t(a.title)}</h2>
                <p className="mt-2 text-gray-600 leading-relaxed">{t(a.summary)}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>

    <ContactCta />
  </>
);

export default BlogPage;
