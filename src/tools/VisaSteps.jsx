import { Link } from "react-router-dom";
import { FaCheck, FaExternalLinkAlt } from "react-icons/fa";
import { countries, schengen } from "../data/embassies";
import { flights, hotels, insurance, schengenInsurers, visaCentres } from "../data/travelLinks";
import { plainButton } from "./ui";
import { t } from "../i18n";

export const Out = ({ to, children, className = plainButton }) => <a href={to} target="_blank" rel="noopener noreferrer" className={`${className} !px-4`}>{children} <FaExternalLinkAlt size={10} aria-hidden="true" className="opacity-70" /></a>;

/** The keys of the steps, in order, to count how many are done. */
export const stepKeys = ["form", "papers", "insurance", "flight", "hotel", "visit"];

/** The steps of a visa to one country, in the order they are done: [key, title, text, links]. */
export const visaStepsOf = (e) => {
  const to = e.names[0], centre = visaCentres[e.code], runBy = centre?.[2] && countries.find((c) => c.code === centre[2]), europe = schengen.includes(e.code);
  return [
    ["form", ["Fill in the visa form", "املأ نموذج التأشيرة"], e.visa ? ["Apply on the country's own website.", "قدّم في موقع الدولة نفسها."] : ["Ask the embassy how to apply.", "اسأل السفارة عن طريقة التقديم."], e.visa ? <Out to={e.visa}>{t(["Visa website", "موقع التأشيرة"])}</Out> : e.page && <Out to={e.page}>{t(["Embassy page", "صفحة السفارة"])}</Out>],
    ["papers", ["Get the papers and photo ready", "جهّز الأوراق والصورة"], ["The list is below. Make the visa photo here, free.", "القائمة في الأسفل، واصنع صورة التأشيرة هنا مجاناً."], <Link key="photo" to="/passport-photo-maker-qatar" className={`${plainButton} !px-4`}>{t(["Visa photo", "صورة التأشيرة"])}</Link>],
    ["insurance", ["Travel insurance", "تأمين السفر"], europe ? ["Needed for a Schengen visa. Cover all your days.", "مطلوب لتأشيرة شنغن، ويجب أن يغطي كل أيام رحلتك."] : ["Some countries ask for it. It pays the hospital abroad.", "تطلبه بعض الدول، ويغطي العلاج في الخارج."], <>{insurance.map(([label, url]) => <Out key={label} to={url}>{label}</Out>)}{europe && <Out to={schengenInsurers}>{t(["Accepted companies", "الشركات المقبولة"])}</Out>}</>],
    ["flight", ["Flight booking", "حجز الطيران"], ["Searching is free. Qatar Airways can hold a booking for up to 72 hours for a small fee.", "البحث مجاني. ويمكن للخطوط القطرية الاحتفاظ بالحجز حتى 72 ساعة مقابل رسوم بسيطة."], flights(to).map(([label, url]) => <Out key={label} to={url}>{label === "Qatar Airways" ? t(["Qatar Airways: hold a booking", "القطرية: احتفظ بالحجز"]) : label}</Out>)],
    ["hotel", ["Hotel booking", "حجز الفندق"], ["Choose “free cancellation”, so you can cancel if the visa is refused.", "اختر «إلغاء مجاني» حتى تتمكن من الإلغاء إذا رُفضت التأشيرة."], hotels(to).map(([label, url]) => <Out key={label} to={url}>{label}</Out>)],
    ["visit", centre ? ["Book the appointment", "احجز الموعد"] : ["Hand it in", "سلّم الطلب"], centre
      ? runBy ? [`In Doha, applications go through the centre for ${runBy.names[0]}.`, `تُقدَّم الطلبات في الدوحة عبر مركز ${runBy.names[1]}.`] : e.code === "US" ? ["Pay the fee, then book the interview at the embassy.", "ادفع الرسوم ثم احجز المقابلة في السفارة."] : [`${centre[0]} takes the papers and fingerprints in Doha.`, `يستلم ${centre[0]} الأوراق والبصمات في الدوحة.`]
      : ["An e-visa comes by email. If there is none, call the embassy for a time.", "تصل التأشيرة الإلكترونية بالبريد. وإن لم تتوفر فاتصل بالسفارة لتحديد موعد."], centre && <Out to={centre[1]}>{centre[0]}</Out>],
  ];
};

/** The steps as a list with a round tick for each. */
const VisaSteps = ({ steps, done, onDone }) => (
  <ol className="mt-3">
    {steps.map(([key, title, text, links], i) => (
      <li key={key} className="relative pb-6 last:pb-0 flex gap-4">
        {i < steps.length - 1 && <span aria-hidden="true" className="absolute top-10 bottom-0 start-[19px] w-0.5 bg-gray-200" />}
        <button type="button" role="checkbox" aria-checked={Boolean(done[key])} aria-label={t([`Step ${i + 1} done: ${title[0]}`, `تمت الخطوة ${i + 1}: ${title[1]}`])} onClick={() => onDone(key)} className={`relative w-10 h-10 shrink-0 rounded-full border-2 grid place-items-center font-bold ${done[key] ? "bg-green-700 border-green-700 text-white" : "bg-white border-maroon text-maroon"}`}>{done[key] ? <FaCheck size={14} aria-hidden="true" /> : i + 1}</button>
        <div className="min-w-0 flex-1">
          <h4 className="font-semibold text-ink">{t(title)}</h4><p className="text-[15px] text-gray-700">{t(text)}</p>
          {links && <div className="mt-2.5 flex flex-wrap gap-2">{links}</div>}
        </div>
      </li>
    ))}
  </ol>
);

export default VisaSteps;
