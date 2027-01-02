import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MAP, areas, places } from "../../data/qatarMap";
import { getToolPage } from "../../data/tools";
import LinkPicture from "../reusable/LinkPicture";
import { t } from "../../i18n";

const digits = (s) => s.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\D/g, "").slice(0, 5);
const tint = { shamal: "#1E7B4B", khor: "#D97E00", rayyan: "#1E7B4B", ummsalal: "#1D6FA8", daayen: "#D97E00", doha: "#8A1538" };
const forms = [
  [["Health card", "البطاقة الصحية"], "health card"],
  [["Change employer", "تغيير جهة العمل"], "employer"],
  [["Bank forms", "نماذج البنوك"], "account"],
  [["Electricity and water", "الكهرباء والماء"], "electricity"],
  [["Company registration", "السجل التجاري"], "cr commercial"],
];
const more = ["/important-numbers-qatar", "/renewal-reminders-qatar", "/currency-converter-qatar", "/new-in-qatar-checklist", "/home-check-qatar", "/cv-maker-qatar"];
const ring = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-pearl";

/** Four things people in Qatar look for every week, ready to use from the first page. */
const QatarHelp = () => {
  const go = useNavigate();
  const [plate, setPlate] = useState({ zone: "", street: "", building: "" });
  const [work, setWork] = useState("");
  const open = (to, state) => { go(to, { state }); window.scrollTo(0, 0); };
  return (
    <section className="bg-limestone py-14 md:py-20" aria-labelledby="help-heading">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <h2 id="help-heading" className="text-3xl sm:text-4xl font-bold text-ink tracking-tight">{t(["Help for everyday life in Qatar", "ما تحتاجه كل يوم في قطر"])}</h2>
        <p className="mt-3 text-lg text-gray-700">{t(["Free, for residents and visitors. No sign-up.", "مجاناً للمقيمين والزوار ودون تسجيل."])}</p>

        <div className="mt-8 grid md:grid-cols-2 lg:grid-cols-12 gap-4">
          <Link to="/qatar-map-places-visited" className={`group md:row-span-2 lg:row-span-2 lg:col-span-5 rounded-lg overflow-hidden bg-[#D5E4EA] text-ink grid grid-cols-[1fr_auto] items-end min-h-[22rem] ${ring}`}>
            <span className="self-start p-6 sm:p-7 relative z-10">
              <span className="block text-2xl sm:text-3xl font-bold leading-tight">{t(["Where have you been in Qatar?", "أين ذهبت في قطر؟"])}</span>
              <span className="mt-3 block text-ink/80 leading-relaxed text-sm sm:text-base">{t([`Colour ${places.length} places on your own map and share it.`, `لوّن ${places.length} مكاناً على خريطتك وشاركها.`])}</span>
              <span className="mt-5 inline-flex min-h-[48px] items-center px-4 sm:px-5 whitespace-nowrap rounded-md bg-ink text-white font-semibold group-hover:bg-maroon transition-colors">{t(["Make my map", "اصنع خريطتي"])}</span>
            </span>
            <svg viewBox={`30 20 ${MAP.w - 20} ${MAP.h - 30}`} aria-hidden="true" className="h-full max-h-[30rem] w-auto pe-4 py-4 self-center">
              {areas.map(([key, , d], i) => <path key={key} d={d} fill={tint[key] || "#F3EBDC"} stroke="#fff" strokeWidth="5" className="map-part" style={{ animationDelay: `${i * 160}ms` }} />)}
            </svg>
          </Link>

          <form onSubmit={(e) => { e.preventDefault(); open("/address-finder-qatar", { plate }); }} className="lg:col-span-7 rounded-lg bg-[#173F6D] text-white p-6 sm:p-7">
            <h3 className="text-2xl font-bold">{t(["Find an address", "ابحث عن عنوان"])}</h3>
            <p className="mt-1 text-white/85">{t(["Type the numbers from the blue plate.", "اكتب الأرقام من اللوحة الزرقاء."])}</p>
            <div className="mt-4 grid grid-cols-3 sm:grid-cols-[1fr_1fr_1fr_auto] gap-3 items-end">
              {[["zone", ["Zone", "منطقة"]], ["street", ["Street", "شارع"]], ["building", ["Building", "مبنى"]]].map(([key, label]) => (
                <label key={key} className="block min-w-0 text-sm font-semibold">{t(label)}
                  <input inputMode="numeric" dir="ltr" autoComplete="off" value={plate[key]} onChange={(e) => setPlate({ ...plate, [key]: digits(e.target.value) })} className={`mt-1.5 w-full h-14 text-center text-2xl font-bold rounded-md bg-white text-ink ${ring}`} />
                </label>
              ))}
              <button className={`col-span-3 sm:col-span-1 h-14 px-6 rounded-md bg-pearl text-ink font-bold hover:bg-white transition-colors ${ring}`}>{t(["Find it", "ابحث"])}</button>
            </div>
          </form>

          <form onSubmit={(e) => { e.preventDefault(); open("/jobs-careers-qatar", { find: work }); }} className="lg:col-span-3 rounded-lg bg-white p-6 flex flex-col">
            <h3 className="text-2xl font-bold text-ink">{t(["Look for a job", "ابحث عن وظيفة"])}</h3>
            <p className="mt-1 text-gray-700">{t(["600+ employers and their careers pages.", "أكثر من 600 جهة عمل وصفحات وظائفها."])}</p>
            <label className="mt-4 block text-sm font-semibold text-gray-700">{t(["Company or kind of work", "الشركة أو المجال"])}
              <input value={work} maxLength={60} onChange={(e) => setWork(e.target.value)} placeholder={t(["Hotel, bank, QatarEnergy", "فندق، بنك، قطر للطاقة"])} className="mt-1.5 w-full h-12 px-3 rounded-md border border-gray-300 text-base font-normal text-ink focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20" />
            </label>
            <button className="mt-3 min-h-[48px] px-5 rounded-md bg-maroon text-white font-semibold hover:bg-maroon-deep">{t(["Show employers", "اعرض جهات العمل"])}</button>
          </form>

          <div className="md:col-span-2 lg:col-span-4 rounded-lg bg-maroon text-white p-6">
            <h3 className="text-2xl font-bold">{t(["Official forms", "النماذج الرسمية"])}</h3>
            <p className="mt-1 text-white/85">{t(["Government and banks. Links open the official websites.", "الحكومة والبنوك. الروابط تفتح المواقع الرسمية."])}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {forms.map(([label, find]) => <li key={find}><button type="button" onClick={() => open("/official-forms-links-qatar", { find })} className={`min-h-[44px] px-4 rounded-full border border-white/50 text-sm font-semibold hover:bg-white hover:text-maroon transition-colors ${ring}`}>{t(label)}</button></li>)}
            </ul>
            <Link to="/official-forms-links-qatar" className={`mt-4 inline-block font-semibold underline underline-offset-4 ${ring}`}>{t(["See every form", "شاهد كل النماذج"])}</Link>
          </div>
        </div>

        <ul className="mt-4 grid grid-cols-2 lg:grid-cols-6 gap-3 sm:gap-4">
          {more.map(getToolPage).map((p) => (
            <li key={p.to}><Link to={p.to} className="group h-full p-4 flex flex-col items-start gap-3 rounded-lg bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon"><LinkPicture to={p.to} size={44} className="rounded-md" /><span className="font-semibold text-ink leading-snug group-hover:text-maroon">{t(p.label)}</span></Link></li>
          ))}
        </ul>
        <Link to="/free-help-qatar" className="mt-6 inline-flex min-h-[48px] items-center px-5 rounded-md bg-maroon text-white font-semibold hover:bg-maroon-deep">{t(["See all free help", "شاهد كل الخدمات المجانية"])}</Link>
      </div>
    </section>
  );
};

export default QatarHelp;
