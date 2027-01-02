import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { officeState, stateNames } from "../../data/hours";
import { site } from "../../data/site";
import { tips } from "../../data/tips";
import { hijriMonths, toHijri } from "../../tools/language";
import { clock, prayerNames, prayerTimes } from "../../tools/prayer";
import { remember } from "../../tools/ui";
import { isArabic, t } from "../../i18n";

const heading = "text-sm font-medium text-gray-600";
const link = "font-semibold text-maroon underline underline-offset-4 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon";
/** 4:50 PM, or 4:50 م in Arabic. */
const time = (m) => (isArabic ? clock(m).replace("AM", "ص").replace("PM", "م") : clock(m));
const inDoha = () => new Date(Date.now() + 3 * 3600000); // read with the UTC getters
const plusDay = (iso) => new Date(Date.parse(`${iso}T00:00:00Z`) + 86400000).toISOString().slice(0, 10);

/** A reason to come back each day: the time, the dates, prayer times, our hours and a tip. */
const TodayInDoha = () => {
  const [now, setNow] = useState(inDoha);
  const [design] = useState(() => (remember.get("model", null)?.parts?.length ? "/3d-model-maker-qatar" : null));
  useEffect(() => {
    const timer = setInterval(() => setNow(inDoha()), 15000);
    return () => clearInterval(timer);
  }, []);
  const iso = now.toISOString().slice(0, 10);
  const minutes = now.getUTCHours() * 60 + now.getUTCMinutes();
  const times = prayerTimes(iso);
  const next = Object.keys(times).find((k) => k !== "sunrise" && times[k] > minutes);
  const wait = (next ? times[next] : prayerTimes(plusDay(iso)).fajr + 1440) - minutes;
  const hijri = toHijri(iso);
  const [tip, to, words] = tips[Math.floor(Date.parse(iso) / 86400000) % tips.length];
  const date = now.toLocaleDateString(isArabic ? "ar-QA-u-nu-latn" : "en-GB", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <section className="bg-white border-b border-gray-200" aria-labelledby="today-heading">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 md:py-10 grid lg:grid-cols-[1.1fr_1.5fr_1.4fr] gap-x-12 gap-y-8">
        <div>
          <h2 id="today-heading" className={heading}>{t(["Today in Doha", "اليوم في الدوحة"])}</h2>
          <p className="mt-1 text-4xl font-bold text-ink tabular-nums"><bdi>{time(minutes)}</bdi></p>
          <p className="mt-2 text-gray-700">{date}</p>
          <p className="text-gray-700">{hijri.day} {t(hijriMonths[hijri.month - 1])} {hijri.year}</p>
          <p className="mt-3 flex items-center gap-2 font-semibold text-ink"><span aria-hidden="true" className={`w-2.5 h-2.5 rounded-full ${officeState() === "closed" ? "bg-gray-400" : "bg-green-600"}`} /> {t(stateNames[officeState()])}</p>
        </div>
        <div>
          <h3 className={heading}>{t(["Prayer times", "مواقيت الصلاة"])}</h3>
          <p className="mt-1 text-lg font-semibold text-ink">
            {t(prayerNames[next || "fajr"])} {t(["in", "بعد"])} {wait >= 60 && `${Math.floor(wait / 60)} ${t(["h", "س"])} `}{wait % 60} {t(["min", "د"])}
          </p>
          <dl className="mt-3 grid grid-cols-3 gap-x-4 gap-y-3">
            {Object.entries(times).map(([k, m]) => (
              <div key={k} className={k === next ? "text-maroon" : "text-ink"}>
                <dt className="text-sm">{t(prayerNames[k])}</dt>
                <dd className="font-semibold tabular-nums"><bdi>{time(m)}</bdi></dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-gray-600">{t(["Calculated for Doha. Your mosque may differ by a few minutes.", "محسوبة لمدينة الدوحة، وقد تختلف بضع دقائق عن مسجدك."])}</p>
        </div>
        <div className="flex flex-col items-start">
          <h3 className={heading}>{t(["Tip of the day", "نصيحة اليوم"])}</h3>
          <p className="mt-1 text-lg text-ink leading-relaxed">{t(tip)}</p>
          <Link to={to} className={`mt-3 ${link}`}>{t(words)}</Link>
          {design
            ? <Link to={design} className={`mt-4 ${link}`}>{t(["Carry on with your 3D design", "تابع تصميمك ثلاثي الأبعاد"])}</Link>
            : <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer" className={`mt-4 ${link}`}>{t(site.whatsappHours)}</a>}
        </div>
      </div>
    </section>
  );
};

export default TodayInDoha;
