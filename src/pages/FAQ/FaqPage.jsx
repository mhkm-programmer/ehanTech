import { FaPlus } from "react-icons/fa";
import PageTitle from "../reusable/PageTitle";
import PageHero from "../reusable/PageHero";
import ContactCta from "../reusable/ContactCta";
import { faqs } from "../../data/faqs";
import { t } from "../../i18n";

const FaqPage = () => (
  <>
    <PageTitle />
    <PageHero
      title={["Frequently asked questions", "الأسئلة الشائعة"]}
      subtitle={[
        "Short answers about our services, timing, warranty and payment in Qatar.",
        "إجابات مختصرة عن خدماتنا والمواعيد والضمان والدفع في قطر.",
      ]}
    />

    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 md:py-24 grid lg:grid-cols-12 gap-12">
      <nav aria-label={t(["Topics", "المواضيع"])} className="lg:col-span-4">
        <div className="lg:sticky lg:top-48">
          <h2 className="text-lg font-semibold text-ink">{t(["Topics", "المواضيع"])}</h2>
          <ul className="mt-4 grid sm:grid-cols-2 lg:grid-cols-1 gap-x-8">
            {faqs.map((c) => (
              <li key={c.id}>
                <a href={`#${c.id}`} className="block py-2 text-gray-600 hover:text-maroon focus-visible:text-maroon focus-visible:underline">
                  {t(c.topic)}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <div className="lg:col-span-8 space-y-14">
        {faqs.map((c) => (
          <section key={c.id} id={c.id} className="scroll-mt-32 lg:scroll-mt-48">
            <h2 className="text-2xl font-bold text-maroon">{t(c.topic)}</h2>
            <div className="mt-5 border-b border-gray-200">
              {c.items.map((f) => (
                <details key={f.q[0]} className="group border-t border-gray-200">
                  <summary className="flex items-center justify-between gap-6 py-5 cursor-pointer list-none [&::-webkit-details-marker]:hidden font-semibold text-lg text-ink hover:text-maroon focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon rounded-sm">
                    {t(f.q)}
                    <FaPlus size={14} className="shrink-0 text-maroon transition-transform group-open:rotate-45" aria-hidden="true" />
                  </summary>
                  <p className="pb-6 pe-10 text-gray-600 leading-relaxed">{t(f.a)}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>

    <ContactCta
      title={["Still have a question?", "هل لديك سؤال آخر؟"]}
      text={["Ask us directly and we will answer during working hours.", "اسألنا مباشرة وسنجيبك خلال ساعات العمل."]}
    />
  </>
);

export default FaqPage;
