import { Link, Navigate, useParams } from "react-router-dom";
import PageTitle from "../reusable/PageTitle";
import PageHero from "../reusable/PageHero";
import ContactCta from "../reusable/ContactCta";
import { articles } from "../../data/articles";
import { bodies } from "./articleBodies";
import { getLocalSeo, t } from "../../i18n";

const ArticlePage = () => {
  const { slug } = useParams();
  const article = articles.find((a) => a.slug === slug);
  if (!article) return <Navigate to="/blog" replace />;

  return (
    <>
      <PageTitle />
      <PageHero title={article.title} subtitle={article.summary} />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 md:py-24 grid lg:grid-cols-12 gap-14">
        <article className="lg:col-span-8 max-w-[68ch]">
          {bodies[slug].map((section) => (
            <section key={section.heading[0]} className="mb-12 last:mb-0">
              <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">{t(section.heading)}</h2>
              {section.text.map((p) => (
                <p key={p[0]} className="mt-4 text-lg text-gray-700 leading-relaxed">{t(p)}</p>
              ))}
            </section>
          ))}
        </article>

        <aside className="lg:col-span-4">
          <div className="lg:sticky lg:top-48 space-y-12">
            <div className="bg-limestone rounded p-7">
              <h2 className="text-lg font-semibold text-ink">{t(["Related service", "الخدمة المرتبطة"])}</h2>
              <Link to={article.service} className="mt-3 block text-lg font-semibold text-maroon underline underline-offset-4 hover:no-underline">
                {getLocalSeo(article.service).title}
              </Link>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-ink">{t(["More guides", "أدلة أخرى"])}</h2>
              <ul className="mt-4 border-b border-gray-200">
                {articles.filter((a) => a.slug !== slug).map((a) => (
                  <li key={a.slug} className="border-t border-gray-200">
                    <Link to={`/blog/${a.slug}`} className="block py-4 text-gray-700 leading-snug hover:text-maroon">
                      {t(a.title)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>
      </div>

      <ContactCta />
    </>
  );
};

export default ArticlePage;
