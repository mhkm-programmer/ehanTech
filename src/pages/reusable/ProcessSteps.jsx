import { steps } from "../../data/company";
import { t } from "../../i18n";

// How a job runs, as four numbered steps.
const ProcessSteps = () => (
  <section className="bg-maroon-deep text-white py-9 md:py-16" aria-labelledby="process-heading">
    <div className="max-w-7xl mx-auto px-5 sm:px-8">
      <h2 id="process-heading" className="text-3xl sm:text-4xl font-bold tracking-tight max-w-xl">
        {t(["How a job runs with us", "كيف يسير العمل معنا"])}
      </h2>
      <ol className="mt-6 md:mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">
        {steps.map((s, i) => (
          <li key={s.title[0]} className="border-t border-pearl/50 pt-4">
            <span className="text-pearl font-semibold text-lg" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3 className="mt-1.5 text-xl font-semibold">{t(s.title)}</h3>
            <p className="mt-2 text-white/75 leading-relaxed">{t(s.text)}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

export default ProcessSteps;
