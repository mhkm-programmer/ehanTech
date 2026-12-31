import { useState } from "react";
import { FaCamera, FaFilePdf, FaPrint } from "react-icons/fa";
import { checkRooms } from "../data/helpData";
import { FileButton, SelectField, TextField, WhatsappButton, download, photoError, photoToCanvas, plainButton, primaryButton, remember } from "./ui";
import { GREY, INK, createPaper, makePdf, paperFonts, printPages } from "./paper";
import { longDate, today } from "./dates";
import { site } from "../data/site";
import { isArabic, lang, t } from "../i18n";

const blank = () => ({ place: "", tenant: "", owner: "", meter: "", kind: "in", date: today(), marks: {}, notes: {} });
const kinds = [["in", ["Moving in", "استلام المنزل"]], ["out", ["Moving out", "تسليم المنزل"]], ["yearly", ["Yearly check", "فحص سنوي"]]];
const items = checkRooms.flatMap(([, room, list]) => list.map(([key, name, to]) => ({ key, room, name, to })));

/** The report as pages: details, every item with its state, then the photos and two signatures. */
function drawReport(form, photos, k) {
  const paper = createPaper({ k, rtl: isArabic, margin: [16, 14, 18], onPage: (p, n) => { p.rect("#8A1538", 0, 0, 210, 4); p.text(String(n), { x: 14, w: 182, y: 284, pt: 8, color: GREY, align: "center" }); p.text(site.domain, { x: 14, w: 182, y: 284, pt: 8, color: GREY, ltr: true }); } });
  paper.text(`${t(["Home check", "فحص المنزل"])}: ${t(kinds.find(([x]) => x === form.kind)[1])}`, { pt: 20, weight: 700 });
  paper.text(longDate(form.date, lang), { pt: 11, color: GREY });
  paper.y += 3;
  for (const [label, value] of [[["Home", "المنزل"], form.place], [["Tenant", "المستأجر"], form.tenant], [["Owner", "المالك"], form.owner], [["Meter numbers and readings", "أرقام العدادات وقراءتها"], form.meter]]) if (value) paper.text(`${t(label)}: ${value}`, { pt: 11 });
  for (const [, room, list] of checkRooms) {
    const seen = list.filter(([key]) => form.marks[key]);
    if (!seen.length) continue;
    paper.y += 5; paper.need(20);
    paper.text(t(room), { pt: 13, weight: 700, color: "#8A1538" });
    for (const [key, name] of seen) {
      const bad = form.marks[key] === "fix";
      paper.need(11);
      const y = paper.y;
      paper.rect(bad ? "#D97E00" : "#1E7B4B", 14, y + 1.4, 22, 6, 1);
      paper.text(bad ? t(["To repair", "يحتاج إصلاحاً"]) : t(["Good", "سليم"]), { x: 14, w: 22, y: y + 2, pt: 8, weight: 600, color: "#FFFFFF", align: "center" });
      const high = paper.text(`${t(name)}${form.notes[key] ? `: ${form.notes[key]}` : ""}`, { x: 40, w: 156, y: y + 1.6, pt: 10.5, max: 4 });
      paper.y = y + Math.max(9, high + 3); paper.rule();
    }
  }
  const pictures = items.flatMap((i) => (photos[i.key] || []).map((p) => [i, p]));
  if (pictures.length) {
    paper.y += 7; paper.need(80);
    paper.text(t(["Photos", "الصور"]), { pt: 13, weight: 700, color: "#8A1538" });
    pictures.forEach(([i, p], n) => {
      if (n % 2 === 0) { if (n) paper.y += 74; paper.need(74); }
      const x = 14 + (n % 2) * 93;
      paper.image(p, x, paper.y + 1, 89, 62, { cover: true });
      paper.text(`${t(i.room)}, ${t(i.name)}`, { x, w: 89, y: paper.y + 64, pt: 9, max: 1 });
    });
    paper.y += 74;
  }
  paper.y += 8; paper.need(30);
  const y = paper.y + 16;
  [["Tenant", "المستأجر"], ["Owner or agent", "المالك أو الوكيل"]].forEach((who, i) => { paper.rect(INK, 14 + i * 96, y, 86, 0.3); paper.text(`${t(who)}, ${t(["signature and date", "التوقيع والتاريخ"])}`, { x: 14 + i * 96, w: 86, y: y + 1, pt: 9, color: GREY }); });
  return paper.pages;
}

const HomeCheck = () => {
  const [form, setForm] = useState(() => ({ ...blank(), ...remember.get("home-check", {}) }));
  const [photos, setPhotos] = useState({}); // too large to keep in the browser
  const [problem, setProblem] = useState(false);
  const [busy, setBusy] = useState(false);
  const change = (part) => setForm((f) => { const next = { ...f, ...part }; remember.set("home-check", next); return next; });
  const mark = (key, v) => change({ marks: { ...form.marks, [key]: form.marks[key] === v ? undefined : v } });
  const addPhotos = async (key, files) => { try { const made = await Promise.all(files.slice(0, 4).map((f) => photoToCanvas(f, 1000))); setPhotos((p) => ({ ...p, [key]: [...(p[key] || []), ...made].slice(0, 4) })); setProblem(false); } catch { setProblem(true); } };
  const fix = items.filter((i) => form.marks[i.key] === "fix"), good = items.filter((i) => form.marks[i.key] === "ok");
  const finish = async (print) => { setBusy(true); try { await paperFonts(); const pages = drawReport(form, photos, 7); if (print) printPages(pages); else download(await makePdf(pages, "Home check"), "home-check.pdf"); } finally { setBusy(false); } };
  const ask = t([`Hello Ehan Tech, please give me a price for these repairs${form.place ? ` at ${form.place}` : ""}:\n${fix.map((i) => `- ${i.room[0]}: ${i.name[0]}${form.notes[i.key] ? ` (${form.notes[i.key]})` : ""}`).join("\n")}`, `مرحباً إيهان تيك، أرغب في معرفة سعر هذه الإصلاحات${form.place ? ` في ${form.place}` : ""}:\n${fix.map((i) => `- ${i.room[1]}: ${i.name[1]}${form.notes[i.key] ? ` (${form.notes[i.key]})` : ""}`).join("\n")}`]);
  return (
    <div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <SelectField label={["What is it for?", "ما الغرض؟"]} value={form.kind} options={kinds} onChange={(kind) => change({ kind })} />
        <TextField label={["Home (building, flat number)", "المنزل (المبنى ورقم الشقة)"]} value={form.place} maxLength={90} onChange={(place) => change({ place })} />
        <TextField label={["Water and power meters", "عدادات الماء والكهرباء"]} value={form.meter} maxLength={90} onChange={(meter) => change({ meter })} />
        <TextField label={["Tenant", "المستأجر"]} value={form.tenant} onChange={(tenant) => change({ tenant })} />
        <TextField label={["Owner", "المالك"]} value={form.owner} onChange={(owner) => change({ owner })} />
        <label className="block text-sm font-medium text-gray-700">{t(["Date", "التاريخ"])}<input type="date" value={form.date} onChange={(e) => change({ date: e.target.value })} className="mt-1.5 w-full min-h-[44px] px-3 border border-gray-300 rounded-md bg-white text-ink text-base font-normal" /></label>
      </div>
      {problem && <p role="alert" className="mt-4 text-red-700">{t(photoError)}</p>}
      <div className="mt-8 grid lg:grid-cols-[1fr_20rem] gap-8 lg:gap-12 items-start">
        <div className="space-y-8">
          {checkRooms.map(([room, name, list]) => (
            <section key={room}>
              <h3 className="text-xl font-bold text-maroon pb-2 border-b-2 border-maroon">{t(name)}</h3>
              <ul className="divide-y divide-gray-200">
                {list.map(([key, label]) => { const now = form.marks[key]; return (
                  <li key={key} className="py-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="flex-1 min-w-[10rem] font-semibold text-ink">{t(label)}</span>
                      <span role="group" aria-label={t(label)} className="flex gap-2">
                        <button type="button" aria-pressed={now === "ok"} onClick={() => mark(key, "ok")} className={`min-h-[44px] px-4 rounded-md border-2 font-semibold ${now === "ok" ? "bg-[#1E7B4B] border-[#1E7B4B] text-white" : "border-gray-300 text-gray-700 hover:border-[#1E7B4B]"}`}>{t(["Good", "سليم"])}</button>
                        <button type="button" aria-pressed={now === "fix"} onClick={() => mark(key, "fix")} className={`min-h-[44px] px-4 rounded-md border-2 font-semibold ${now === "fix" ? "bg-[#D97E00] border-[#D97E00] text-ink" : "border-gray-300 text-gray-700 hover:border-[#D97E00]"}`}>{t(["To repair", "يحتاج إصلاحاً"])}</button>
                      </span>
                    </div>
                    {now === "fix" && (
                      <div className="mt-3 flex flex-wrap items-end gap-3">
                        <div className="flex-1 min-w-[12rem]"><TextField label={["What is wrong?", "ما المشكلة؟"]} value={form.notes[key] || ""} maxLength={160} onChange={(v) => change({ notes: { ...form.notes, [key]: v } })} /></div>
                        <FileButton multiple onFile={(files) => addPhotos(key, files)}><FaCamera size={15} aria-hidden="true" /> {t(["Photo", "صورة"])}{photos[key]?.length ? ` (${photos[key].length})` : ""}</FileButton>
                      </div>
                    )}
                  </li>); })}
              </ul>
            </section>
          ))}
        </div>
        <aside className="lg:sticky lg:top-24 p-5 rounded-lg bg-limestone">
          <p aria-live="polite" className="text-lg font-bold text-ink">{t([`${good.length} good, ${fix.length} to repair`, `سليم: ${good.length}، يحتاج إصلاحاً: ${fix.length}`])}</p>
          <p className="text-gray-700">{t([`${items.length - good.length - fix.length} not checked yet`, `لم يُفحص بعد: ${items.length - good.length - fix.length}`])}</p>
          <div className="mt-4 grid gap-2">
            <button type="button" disabled={busy || !(good.length + fix.length)} onClick={() => finish(false)} className={primaryButton}><FaFilePdf size={15} aria-hidden="true" /> {busy ? t(["Making it…", "جارٍ التجهيز…"]) : t(["Save the report (PDF)", "احفظ التقرير (PDF)"])}</button>
            <button type="button" disabled={busy || !(good.length + fix.length)} onClick={() => finish(true)} className={plainButton}><FaPrint size={14} aria-hidden="true" /> {t(["Print", "اطبع"])}</button>
          </div>
          {fix.length > 0 && <div className="mt-5 pt-5 border-t border-gray-300"><p className="mb-3 text-ink">{t(["Want them repaired? One team does the painting, AC, plumbing, electrics and cleaning.", "هل تريد إصلاحها؟ فريق واحد للدهان والمكيفات والسباكة والكهرباء والتنظيف."])}</p><WhatsappButton text={ask} className={`${primaryButton} w-full !bg-[#157A3C]`}>{t([`Ask a price for ${fix.length}`, `اطلب سعر ${fix.length}`])}</WhatsappButton></div>}
          <button type="button" onClick={() => { if (window.confirm(t(["Clear this check?", "هل تريد مسح هذا الفحص؟"]))) { change(blank()); setPhotos({}); } }} className="mt-4 min-h-[44px] text-sm font-medium text-gray-600 hover:text-maroon underline underline-offset-4">{t(["Start again", "ابدأ من جديد"])}</button>
        </aside>
      </div>
      <p className="mt-8 text-sm text-gray-600">{t(["Kept in this browser only; photos are not kept after you close the page, so save the PDF.", "محفوظ في هذا المتصفح فقط. لا تُحفظ الصور بعد إغلاق الصفحة، فاحفظ ملف PDF."])}</p>
    </div>
  );
};

export default HomeCheck;
