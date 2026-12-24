import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { getTrail } from "../data/navigation";
import { site } from "../data/site";
import { t } from "../i18n";
import FloatPreview from "./FloatPreview";
import PhotoDrop from "./PhotoDrop";
import SendOrder from "./SendOrder";
import { orderNumber } from "./orderPhotos";
import { orderSheet } from "./orderSheet";
import { SelectField, TextField, remember } from "./ui";

const places = [["", ["Choose", "اختر"]], ...[["Villa", "فيلا"], ["Flat", "شقة"], ["Office", "مكتب"], ["Shop", "محل"], ["Building", "مبنى"], ["Outdoor area", "منطقة خارجية"]].map((l) => [l[0], l])];
const starts = [["quote", ["I only need a price now", "أحتاج السعر فقط الآن"]], ["today", ["Urgent, today", "عاجل، اليوم"]], ["week", ["This week", "هذا الأسبوع"]], ["month", ["This month", "هذا الشهر"]]];
const named = (list, key) => t(list.find(([k]) => k === key)[1]);

/** Asking for any service: the sheet beside the form is exactly what we receive. */
const ServiceRequest = () => {
  const { pathname } = useLocation();
  const service = t(getTrail(pathname.replace(/^\/ar(?=\/)/, "")).at(-1)?.label || "");
  const [number] = useState(orderNumber);
  const [who, setWho] = useState(() => ({ name: "", phone: "", area: "", ...remember.get("order-details", {}) }));
  const [job, setJob] = useState({ need: "", place: "", size: "", start: "quote", date: "" });
  const [photos, setPhotos] = useState([]);
  const [missing, setMissing] = useState(false);
  const [sheet, setSheet] = useState(null);
  const root = useRef(null);
  const view = useRef(null);
  useEffect(() => remember.set("order-details", who), [who]);

  const text = [
    `${t(["Service request from the website", "طلب خدمة من الموقع"])} - ${site.shortName}`,
    `${t(["Request no.", "رقم الطلب"])}: ${number}`,
    "",
    `1) ${service}`,
    ...[
      [["What I need", "المطلوب"], job.need.trim()],
      [["Place", "المكان"], job.place && named(places, job.place)],
      [["Size or number of rooms", "المساحة أو عدد الغرف"], job.size.trim()],
      [["When", "الموعد"], named(starts, job.start)],
      [["Day", "اليوم"], job.date],
    ].filter(([, v]) => v).map(([label, v]) => `   ${t(label)}: ${v}`),
    "",
    `${t(["Name", "الاسم"])}: ${who.name}`,
    `${t(["Phone", "الهاتف"])}: ${who.phone}`,
    `${t(["Area or address", "المنطقة أو العنوان"])}: ${who.area}`,
  ].join("\n");

  // The sheet is drawn again shortly after the last change.
  useEffect(() => {
    let current = true;
    const timer = setTimeout(async () => {
      const made = await orderSheet(number, text, photos.map((canvas) => ({ canvas })));
      if (current) setSheet(made);
    }, 250);
    return () => { current = false; clearTimeout(timer); };
  }, [number, text, photos]);
  useEffect(() => {
    if (!sheet || !view.current) return;
    Object.assign(view.current, { width: sheet.width, height: sheet.height });
    view.current.getContext("2d").drawImage(sheet, 0, 0);
  }, [sheet]);

  const ready = job.need.trim() && who.name.trim() && who.phone.trim();
  const set = (key) => (value) => setJob((now) => ({ ...now, [key]: value }));
  const about = (key) => (value) => setWho((now) => ({ ...now, [key]: value }));
  return (
    <div ref={root} className="grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] gap-6 lg:gap-10 items-start">
      <div className="min-w-0 rounded-lg border border-gray-200 bg-white p-4 sm:p-6 flex flex-col gap-5">
        <TextField label={["What do you need?", "ماذا تحتاج؟"]} rows={3} maxLength={600} value={job.need} onChange={set("need")} />
        <PhotoDrop photos={photos} onChange={setPhotos} label={["Photos of the place (optional)", "صور المكان (اختياري)"]} hint={["A photo helps us give the right price sooner.", "تساعدنا الصورة على إعطاء السعر المناسب أسرع."]} />
        <div className="grid min-[400px]:grid-cols-2 gap-4">
          <SelectField label={["Place", "المكان"]} value={job.place} options={places} onChange={set("place")} />
          <TextField label={["Size or number of rooms", "المساحة أو عدد الغرف"]} value={job.size} onChange={set("size")} />
          <SelectField label={["When", "الموعد"]} value={job.start} options={starts} onChange={set("start")} />
          <label className="block text-sm font-medium text-gray-700">
            {t(["Day (optional)", "اليوم (اختياري)"])}
            <input type="date" value={job.date} onChange={(e) => set("date")(e.target.value)} className="mt-1.5 block w-full min-h-[44px] px-3 bg-white border border-gray-300 rounded-md text-base text-ink focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20" />
          </label>
          <TextField label={["Your name", "اسمك"]} value={who.name} onChange={about("name")} />
          <TextField label={["Phone or WhatsApp", "الهاتف أو واتساب"]} maxLength={30} value={who.phone} onChange={about("phone")} />
        </div>
        <TextField label={["Area or address", "المنطقة أو العنوان"]} maxLength={240} value={who.area} onChange={about("area")} />
        {missing && !ready && <p role="alert" className="text-red-700">{t(["Please write what you need, your name and phone number.", "يرجى كتابة ما تحتاجه واسمك ورقم هاتفك."])}</p>}
        <SendOrder
          number={number}
          message={(links) => (links ? `${text}\n\n${t(["Photos", "الصور"])}:\n${links.join("\n")}` : text)}
          pictures={() => photos.map((canvas, i) => ({ canvas, name: `${number}-photo-${i + 1}` }))}
          check={() => { setMissing(!ready); return Boolean(ready); }}
          subject={`${service} ${number}`}
          whatsappLabel={["Send on WhatsApp", "أرسل على واتساب"]}
          emailLabel={["Send by email", "أرسل بالبريد"]}
        />
      </div>
      <figure className="max-lg:-order-1 lg:sticky lg:top-24 min-w-0">
        <canvas ref={view} role="img" aria-label={t(["Your request sheet", "ورقة طلبك"])} className="block mx-auto max-w-full max-h-[44dvh] lg:max-h-[74vh] w-auto h-auto bg-white rounded shadow-md ring-1 ring-black/5" />
        <figcaption className="mt-3 text-center text-sm text-gray-600">{t(["This is what we receive.", "هذا ما يصلنا منك."])}</figcaption>
      </figure>
      <FloatPreview source={() => view.current} area={root} label={["Your request", "طلبك"]} />
    </div>
  );
};

export default ServiceRequest;
