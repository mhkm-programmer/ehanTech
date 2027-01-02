import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import PageTitle from "../reusable/PageTitle";
import PageHero from "../reusable/PageHero";
import ContactCta from "../reusable/ContactCta";
import DesignCard from "../designs/DesignCard";
import SocialPosts from "./SocialPosts";
import { articles } from "../../data/articles";
import { designsFor } from "../../data/designs";
import { relatedTools } from "../../data/light";
import { getTrail } from "../../data/trail";
import { getToolPage } from "../../data/tools";
import { bodies } from "./articleBodies";
import { isArabic, t } from "../../i18n";
import { getLocalSeo } from "../../i18n/localSeo";

const files = import.meta.glob("./guides/*.js");
const loaded = {};
/** The text of a guide, fetched with the others of its group. */
const useText = (article) => {
  const [, again] = useState(0);
  const group = article?.guide ? article.group : null;
  useEffect(() => { if (group && !loaded[group]) files[`./guides/${group}.js`]().then((m) => { loaded[group] = m.default; again((n) => n + 1); }, () => again(-1)); }, [group]);
  if (!article) return null;
  return article.guide ? loaded[group]?.[article.slug] : { parts: bodies[article.slug] };
};

const ArticlePage = () => {
  const { slug } = useParams();
  const article = articles.find((a) => a.slug === slug);
  const text = useText(article);
  if (!article) return <Navigate to="/blog" replace />;

  const name = getTrail(article.service)?.at(-1)?.label || getToolPage(article.service)?.label || article.title;
  const designs = designsFor(article.service).slice(0, 4);
  const tools = (relatedTools[article.service] || ["/redesign-photo-qatar", "/home-design-3d-qatar", "/get-quotation-qatar"]).slice(0, 4).map(getToolPage).filter(Boolean);
  const beside = articles.filter((a) => a.group === article.group && a !== article);
  const at = beside.findIndex((a) => articles.indexOf(a) > articles.indexOf(article));
  const more = [...beside.slice(Math.max(at, 0)), ...beside.slice(0, Math.max(at, 0))].slice(0, 6);
  const link = "font-semibold text-maroon underline underline-offset-4 hover:no-underline";
  return (
    <>
      <PageTitle title={t(article.title)} description={t(article.summary)} />
      <PageHero title={article.title} subtitle={article.summary} />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 md:py-24 grid lg:grid-cols-12 gap-14">
        <article className="lg:col-span-8 max-w-[68ch] min-h-[70vh]">
          {article.date && <p className="mb-10 text-gray-600">Ehan Tech, <time dateTime={article.date}>{new Date(article.date).toLocaleDateString(isArabic ? "ar-QA-u-nu-latn" : "en-GB", { day: "numeric", month: "long", year: "numeric" })}</time></p>}
          {text?.parts.map((section) => (
            <section key={section.heading[0]} className="mb-12 last:mb-0">
              <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">{t(section.heading)}</h2>
              {section.text.map((p) => <p key={p[0]} className="mt-4 text-lg text-gray-700 leading-relaxed">{t(p)}</p>)}
            </section>
          ))}
          {text?.asked && (
            <section className="mb-12">
              <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">{t(["Common questions", "أسئلة شائعة"])}</h2>
              <dl className="mt-5 border-t border-gray-200">
                {text.asked.map(([q, a]) => <div key={q[0]} className="py-5 border-b border-gray-200"><dt className="text-lg font-semibold text-ink">{t(q)}</dt><dd className="mt-2 text-lg text-gray-700 leading-relaxed">{t(a)}</dd></div>)}
              </dl>
            </section>
          )}
          {text && (
            <p className="text-lg text-gray-700 leading-relaxed">
              {t(["Need this done in Qatar? See", "تحتاج إلى تنفيذ ذلك في قطر؟ شاهد"])} <Link to={article.service} className={link}>{getLocalSeo(article.service).title}</Link> {t(["or", "أو"])} <Link to="/get-quotation-qatar" className={link}>{t(["ask for a quotation", "اطلب عرض سعر"])}</Link>.
            </p>
          )}
          {text && <SocialPosts article={article} name={t(name)} parts={text.parts} />}
        </article>

        <aside className="lg:col-span-4">
          <div className="lg:sticky lg:top-28 space-y-12">
            <div className="bg-limestone rounded p-7">
              <h2 className="text-lg font-semibold text-ink">{t(["Related service", "الخدمة المرتبطة"])}</h2>
              <Link to={article.service} className={`mt-3 block text-lg ${link}`}>{getLocalSeo(article.service).title}</Link>
              <h2 className="mt-7 text-lg font-semibold text-ink">{t(["Free tools for this", "أدوات مجانية تساعدك"])}</h2>
              <ul className="mt-2">{tools.map((tool) => <li key={tool.to}><Link to={tool.to} className="block py-2 text-maroon hover:underline underline-offset-4">{t(tool.label)}</Link></li>)}</ul>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-ink">{t(["More guides", "أدلة أخرى"])}</h2>
              <ul className="mt-4 border-b border-gray-200">
                {more.map((a) => <li key={a.slug} className="border-t border-gray-200"><Link to={`/blog/${a.slug}`} className="block py-4 text-gray-700 leading-snug hover:text-maroon">{t(a.title)}</Link></li>)}
              </ul>
              <Link to="/blog" className={`mt-5 inline-block ${link}`}>{t(["All guides", "كل الأدلة"])}</Link>
            </div>
          </div>
        </aside>
      </div>

      {designs.length > 0 && (
        <section aria-labelledby="guide-designs" className="bg-limestone py-14 md:py-20">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <h2 id="guide-designs" className="text-3xl font-bold text-ink tracking-tight">{t(["Designs you can open and change", "تصاميم يمكنك فتحها وتغييرها"])}</h2>
            <ul className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">{designs.map((d) => <li key={d.key}><DesignCard design={d} className="h-full" /></li>)}</ul>
          </div>
        </section>
      )}
      <ContactCta />
    </>
  );
};

export default ArticlePage;
