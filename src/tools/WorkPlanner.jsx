import { useEffect, useMemo, useState } from "react";
import { FaArrowDown, FaArrowUp, FaDownload, FaFilePdf, FaPlus, FaTrashAlt } from "react-icons/fa";
import { orderNumber } from "./orderPhotos";
import SendOrder from "./SendOrder";
import { TextField, download, plainButton, primaryButton, remember, toBlob } from "./ui";
import { isArabic, t } from "../i18n";

const DAY = 86400000;
const tints = ["#8A1538", "#2F5D70", "#7C6A3E", "#4F6B4A", "#6A5A7A", "#B4531B"];
/** Ready plans: [name, [[job, days, number of the job it waits for (0 = the start)]]]. Usual lengths, to be changed. */
const plans = [
  [["Villa renovation", "تجديد فيلا"], [[["Site visit and measuring", "زيارة الموقع وأخذ المقاسات"], 2, 0], [["Take out the old finishes", "إزالة التشطيبات القديمة"], 6, 1], [["Plumbing and electrical first work", "تأسيس السباكة والكهرباء"], 10, 2], [["AC ducts and pipes", "مجاري ومواسير التكييف"], 7, 2], [["Plaster and waterproofing", "اللياسة والعزل"], 9, 3], [["Gypsum ceilings", "أسقف الجبس"], 9, 5], [["Tiles and marble", "البلاط والرخام"], 14, 5], [["Painting", "الدهان"], 10, 6], [["Doors, kitchen and wardrobes", "الأبواب والمطبخ والخزائن"], 8, 8], [["Lights, taps and AC units", "الإنارة والخلاطات ووحدات التكييف"], 5, 8], [["Cleaning and handover", "التنظيف والتسليم"], 2, 9]]],
  [["Office fit-out", "تجهيز مكتب"], [[["Design approval", "اعتماد التصميم"], 4, 0], [["Partitions", "القواطع"], 7, 1], [["Electrical and data cables", "الكهرباء وكابلات الشبكة"], 6, 1], [["Ceiling and lights", "السقف والإنارة"], 6, 3], [["Painting", "الدهان"], 4, 4], [["Flooring", "الأرضيات"], 4, 5], [["Furniture", "الأثاث"], 3, 6], [["Signs and handover", "اللوحات والتسليم"], 2, 7]]],
  [["Shop fit-out", "تجهيز محل"], [[["Design and drawings", "التصميم والرسومات"], 5, 0], [["Electrical and plumbing", "الكهرباء والسباكة"], 6, 1], [["Gypsum and ceiling", "الجبس والسقف"], 7, 2], [["Tiles", "البلاط"], 5, 3], [["Painting", "الدهان"], 4, 4], [["Counter and shelves", "الكاونتر والرفوف"], 6, 5], [["Sign board", "لوحة المحل"], 3, 5], [["Cleaning and opening", "التنظيف والافتتاح"], 1, 6]]],
  [["Bathroom", "حمام"], [[["Take out the old bathroom", "إزالة الحمام القديم"], 2, 0], [["Pipes and cables", "المواسير والأسلاك"], 2, 1], [["Waterproofing and test", "العزل والاختبار"], 3, 2], [["Tiles", "البلاط"], 4, 3], [["Ceiling and paint", "السقف والدهان"], 2, 4], [["Toilet, basin and shower glass", "المرحاض والمغسلة وزجاج الدش"], 2, 5]]],
  [["Painting a home", "دهان منزل"], [[["Cover furniture and floors", "تغطية الأثاث والأرضيات"], 1, 0], [["Fill and sand the walls", "معالجة الجدران وصنفرتها"], 3, 1], [["Primer", "البرايمر"], 1, 2], [["First coat", "الوجه الأول"], 2, 3], [["Second coat", "الوجه الثاني"], 2, 4], [["Doors and touch-ups", "الأبواب واللمسات الأخيرة"], 2, 5]]],
];
const load = ([name, list]) => ({ title: t(name), jobs: list.map(([job, days, after], i) => ({ id: i + 1, name: t(job), days, after })) });
const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const words = (time, long) => new Date(time).toLocaleDateString(isArabic ? "ar-QA-u-nu-latn" : "en-GB", { day: "numeric", month: "short", ...(long && { weekday: "short", year: "numeric" }), timeZone: "UTC" });

/** When each job begins and ends. A job waits for the one it names; loops are cut. */
const timesOf = (jobs, start, fridays) => {
  const begin = Date.parse(`${start || today()}T00:00:00Z`);
  const working = (time) => fridays || new Date(time).getUTCDay() !== 5;
  const next = (time) => { while (!working(time)) time += DAY; return time; };
  const known = new Map();
  const of = (job, trail = []) => {
    if (known.has(job.id)) return known.get(job.id);
    const before = trail.includes(job.after) ? null : jobs.find((j) => j.id === job.after && j.id !== job.id);
    const from = next(before ? of(before, [...trail, job.id]).to + DAY : begin);
    let to = from;
    for (let n = 1; n < job.days; n += 1) to = next(to + DAY);
    const made = { from, to };
    known.set(job.id, made);
    return made;
  };
  return jobs.map((j) => ({ ...j, ...of(j) }));
};

/** The schedule as a landscape sheet. */
const sheetOf = (title, list, note) => {
  const [w, row, left] = [1754, Math.min(64, Math.max(30, 880 / Math.max(list.length, 1))), 560];
  const canvas = Object.assign(document.createElement("canvas"), { width: w, height: Math.max(1240, 260 + row * list.length + 120) });
  const c = canvas.getContext("2d");
  const f = (weight, size) => { c.font = `${weight} ${size}px "Readex Pro", Arial, sans-serif`; };
  c.fillStyle = "#fff"; c.fillRect(0, 0, w, canvas.height);
  c.fillStyle = "#8A1538"; c.fillRect(0, 0, w, 14);
  const [from, to] = [Math.min(...list.map((j) => j.from)), Math.max(...list.map((j) => j.to))];
  const span = (to - from) / DAY + 1;
  const wide = (w - left - 70) / span;
  const at = (n) => (isArabic ? w - n : n);
  c.direction = isArabic ? "rtl" : "ltr";
  c.textAlign = isArabic ? "right" : "left";
  c.fillStyle = "#1F1D24"; f(700, 44); c.fillText(title, at(60), 90);
  f(500, 25); c.fillStyle = "#55514B"; c.fillText(note, at(60), 134);
  const every = Math.max(1, Math.ceil(70 / wide / (span > 60 ? 7 : 1)) * (span > 60 ? 7 : 1));
  for (let d = 0; d < span; d += 1) {
    const x = left + d * wide;
    if (new Date(from + d * DAY).getUTCDay() === 5) { c.fillStyle = "#F3F1EC"; c.fillRect(isArabic ? w - x - wide : x, 190, wide, row * list.length + 10); }
    if (d % every === 0) { c.fillStyle = "#55514B"; f(500, 18); c.fillText(words(from + d * DAY), at(x), 180); c.fillStyle = "#D9D6CF"; c.fillRect(at(x), 188, 1, row * list.length + 12); }
  }
  list.forEach((j, i) => {
    const y = 196 + i * row;
    c.fillStyle = "#1F1D24"; f(600, Math.min(23, row * 0.42)); c.fillText(`${i + 1}. ${j.name}`, at(60), y + row * 0.45, left - 90);
    c.fillStyle = "#6B665E"; f(500, Math.min(17, row * 0.3)); c.fillText(`${words(j.from)} – ${words(j.to)}  (${j.days} ${t(["days", "يوم"])})`, at(60), y + row * 0.82);
    const [x, bw] = [left + ((j.from - from) / DAY) * wide, ((j.to - j.from) / DAY + 1) * wide];
    c.fillStyle = tints[i % tints.length]; c.beginPath(); c.roundRect(isArabic ? w - x - bw : x, y + row * 0.16, bw, row * 0.62, 6); c.fill();
    c.fillStyle = "#E6E3DC"; c.fillRect(60, y + row - 1, w - 120, 1);
  });
  c.fillStyle = "#8A1538"; f(600, 22); c.fillText("Ehan Tech, Doha, Qatar   www.ehantechs.com", at(60), canvas.height - 40);
  return canvas;
};

const WorkPlanner = () => {
  const [{ title, jobs, start, fridays }, setPlan] = useState(() => ({ start: today(), fridays: false, ...load(plans[0]), ...remember.get("work-plan", {}) }));
  const [number] = useState(orderNumber);
  const put = (values) => setPlan((p) => ({ ...p, ...values }));
  useEffect(() => { const wait = setTimeout(() => remember.set("work-plan", { title, jobs, start, fridays }), 400); return () => clearTimeout(wait); }, [title, jobs, start, fridays]);
  const list = useMemo(() => timesOf(jobs, start, fridays), [jobs, start, fridays]);
  const [from, to] = list.length ? [Math.min(...list.map((j) => j.from)), Math.max(...list.map((j) => j.to))] : [0, 0];
  const span = (to - from) / DAY + 1;
  const edit = (id, values) => put({ jobs: jobs.map((j) => (j.id === id ? { ...j, ...values } : j)) });
  const add = () => { const id = Math.max(0, ...jobs.map((j) => j.id)) + 1; put({ jobs: [...jobs, { id, name: t(["New job", "عمل جديد"]), days: 3, after: jobs.at(-1)?.id || 0 }] }); };
  const drop = (id) => { const gone = jobs.find((j) => j.id === id); put({ jobs: jobs.filter((j) => j.id !== id).map((j) => (j.after === id ? { ...j, after: gone.after } : j)) }); };
  const shift = (i, by) => { const next = [...jobs]; [next[i], next[i + by]] = [next[i + by], next[i]]; put({ jobs: next }); };
  const line = list.length ? t([`${words(from, true)} to ${words(to, true)}, ${span} days`, `من ${words(from, true)} إلى ${words(to, true)}، ${span} يوماً`]) : "";
  const sheet = () => sheetOf(title, list, line);
  const message = (links) => [t(["Hello Ehan Tech, please quote for this work.", "مرحباً إيهان تيك، أرجو عرض سعر لهذا العمل."]), `${t(["Order no.", "رقم الطلب"])}: ${number}`, "", title, line, ...list.map((j, i) => `${i + 1}. ${j.name}: ${words(j.from)} - ${words(j.to)}`), ...(links ? ["", ...links] : [])].join("\n");
  const field = "min-h-[42px] px-2.5 rounded-md border border-gray-300 bg-white text-ink w-full";
  return (
    <div className="border border-gray-200 rounded bg-white">
      <div className="p-4 sm:p-6 border-b border-gray-200">
        <p className="text-sm font-medium text-gray-700">{t(["Start from a ready plan. The days are usual ones: change them for your work.", "ابدأ من خطة جاهزة. الأيام تقديرية فغيّرها حسب عملك."])}</p>
        <div className="mt-2 flex flex-wrap gap-2">{plans.map((p) => <button key={p[0][0]} type="button" onClick={() => put(load(p))} className="min-h-[40px] px-4 rounded-full border border-gray-300 text-sm font-semibold text-gray-700 hover:border-maroon hover:text-maroon">{t(p[0])}</button>)}</div>
        <div className="mt-4 grid sm:grid-cols-[1fr_auto_auto] gap-4 items-end">
          <TextField label={["Name of the work", "اسم العمل"]} value={title} onChange={(v) => put({ title: v })} />
          <label className="block text-sm font-medium text-gray-700">{t(["Start date", "تاريخ البدء"])}<input type="date" value={start} onChange={(e) => put({ start: e.target.value || today() })} className={`${field} mt-1`} /></label>
          <label className="min-h-[44px] inline-flex items-center gap-2 font-medium text-ink"><input type="checkbox" checked={fridays} onChange={(e) => put({ fridays: e.target.checked })} className="w-5 h-5 accent-maroon" />{t(["Work on Fridays too", "العمل يوم الجمعة أيضاً"])}</label>
        </div>
      </div>
      {list.length > 0 && (
        <div className="p-4 sm:p-6 border-b border-gray-200 bg-limestone">
          <p aria-live="polite" className="font-bold text-ink">{line}</p>
          <div className="mt-3 flex flex-col gap-1.5">
            {list.map((j, i) => (
              <div key={j.id} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:grid-cols-[14rem_1fr] gap-3 items-center text-sm">
                <span className="truncate text-ink">{j.name}</span>
                <span className="relative h-7 rounded bg-white"><span className="absolute inset-y-0 rounded" style={{ insetInlineStart: `${((j.from - from) / DAY / span) * 100}%`, width: `${(((j.to - j.from) / DAY + 1) / span) * 100}%`, background: tints[i % tints.length] }} title={`${words(j.from)} – ${words(j.to)}`} /></span>
              </div>
            ))}
          </div>
        </div>
      )}
      <ol className="p-4 sm:p-6 flex flex-col gap-3">
        {list.map((j, i) => (
          <li key={j.id} className="grid grid-cols-2 md:grid-cols-[minmax(0,2fr)_90px_minmax(0,1.4fr)_auto_auto] gap-2 items-end pb-3 border-b border-gray-100">
            <label className="col-span-2 md:col-span-1 text-sm text-gray-600">{i + 1}. {t(["Job", "العمل"])}<input value={j.name} maxLength={80} onChange={(e) => edit(j.id, { name: e.target.value })} className={field} /></label>
            <label className="text-sm text-gray-600">{t(["Days", "الأيام"])}<input type="number" min="1" max="400" value={j.days} onChange={(e) => edit(j.id, { days: Math.min(Math.max(Math.round(Number(e.target.value)) || 1, 1), 400) })} className={field} /></label>
            <label className="text-sm text-gray-600">{t(["Begins after", "يبدأ بعد"])}<select value={j.after} onChange={(e) => edit(j.id, { after: Number(e.target.value) })} className={field}><option value={0}>{t(["The start", "البداية"])}</option>{jobs.map((o, n) => o.id !== j.id && <option key={o.id} value={o.id}>{n + 1}. {o.name}</option>)}</select></label>
            <p className="text-sm text-ink md:w-36 pb-2.5">{words(j.from)} – {words(j.to)}</p>
            <div className="flex gap-1.5 col-span-2 md:col-span-1">
              <button type="button" disabled={!i} aria-label={t(["Move up", "للأعلى"])} onClick={() => shift(i, -1)} className={`${plainButton} !px-0 w-11`}><FaArrowUp size={13} aria-hidden="true" /></button>
              <button type="button" disabled={i === list.length - 1} aria-label={t(["Move down", "للأسفل"])} onClick={() => shift(i, 1)} className={`${plainButton} !px-0 w-11`}><FaArrowDown size={13} aria-hidden="true" /></button>
              <button type="button" aria-label={t(["Delete", "حذف"])} onClick={() => drop(j.id)} className={`${plainButton} !px-0 w-11`}><FaTrashAlt size={13} aria-hidden="true" /></button>
            </div>
          </li>
        ))}
        <li><button type="button" onClick={add} className={plainButton}><FaPlus size={12} aria-hidden="true" /> {t(["Add a job", "أضف عملاً"])}</button></li>
      </ol>
      <div className="p-4 sm:p-6 border-t border-gray-200 flex flex-wrap gap-3">
        <button type="button" disabled={!list.length} onClick={async () => { const { imagesToPdf } = await import("./files"); download(await imagesToPdf([sheet()]), `${number}-schedule.pdf`); }} className={primaryButton}><FaFilePdf size={14} aria-hidden="true" /> {t(["Save as PDF", "حفظ PDF"])}</button>
        <button type="button" disabled={!list.length} onClick={async () => download(await toBlob(sheet()), `${number}-schedule.png`)} className={plainButton}><FaDownload size={14} aria-hidden="true" /> {t(["Save picture", "حفظ الصورة"])}</button>
        <SendOrder number={number} message={message} check={() => list.length > 0} pictures={() => [{ canvas: sheet(), name: `${number}-schedule` }]} subject={t([`Work schedule ${number}`, `جدول أعمال ${number}`])} whatsappLabel={["Ask for a quote", "اطلب عرض سعر"]} emailLabel={["Ask by email", "اطلب بالبريد"]} />
      </div>
    </div>
  );
};

export default WorkPlanner;
