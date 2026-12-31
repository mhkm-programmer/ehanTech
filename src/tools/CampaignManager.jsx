import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowRight, FaChevronDown, FaExclamationTriangle, FaFileImport, FaFilePdf, FaInfoCircle, FaPlus, FaPrint } from "react-icons/fa";
import { CalendarPart, CampaignForm, CostBars, Customers, DateField, DayChart, Pace, nameIn } from "./CampaignParts";
import { adviceFor, apps, byDay, empty, goals, mergeResults, newCampaign, openSaved, readCampaign, resultsFrom, sample, states, totalsOf } from "./campaigns";
import { drawReport, plain, reportTable, reportText } from "./campaignReport";
import { makePdf, paperFonts, printPages } from "./paper";
import { CopyButton, area, tab } from "./textUi";
import { FileButton, TextField, WhatsappButton, download, plainButton, primaryButton, remember } from "./ui";
import { today } from "./dates";
import { t } from "../i18n";

const KEY = "ads-manager";
const tabs = [["overview", ["Overview", "نظرة عامة"]], ["campaigns", ["Campaigns", "الحملات"]], ["calendar", ["Calendar", "التقويم"]], ["people", ["Customers", "العملاء"]], ["report", ["Report", "التقرير"]]];
const card = "rounded-lg border border-gray-200 bg-white";
const tone = { running: "bg-[#E3F3EA] text-[#14532D]", planned: "bg-[#E6EEF8] text-[#1E3A5F]", paused: "bg-[#FBEFD9] text-[#7C4A03]", ended: "bg-gray-200 text-gray-700" };
const sampleWords = () => ({
  shop: t(["Sample shop", "محل تجريبي"]), a: t(["Majlis offer", "عرض المجالس"]), b: t(["Kitchen quotes", "عروض المطابخ"]), c: t(["Name mugs", "أكواب بالاسم"]),
  posts: [[t(["Before and after: a majlis in Al Wakra", "قبل وبعد: مجلس في الوكرة"]), "instagram", "photo"], [t(["How we measure your kitchen", "كيف نأخذ مقاس مطبخك"]), "tiktok", "reel"], [t(["Weekend offer on name mugs", "عرض نهاية الأسبوع على أكواب الأسماء"]), "snapchat", "offer"], [t(["Three colours for a small room", "ثلاثة ألوان لغرفة صغيرة"]), "facebook", "article"]],
  people: [["Ahmed", t(["Majlis for a 5 x 4 m room", "مجلس لغرفة 5 × 4 م"]), "new"], ["Sara", t(["Corner sofa", "كنبة زاوية"]), "quoted"], ["Khalid", t(["L-shaped kitchen", "مطبخ حرف L"]), "won"], ["Noor", t(["20 mugs with a logo", "20 كوباً مع شعار"]), "talking"]],
});

/** Plans adverts, follows what they cost and keeps the customers they bring. Everything stays in this browser. */
const CampaignManager = () => {
  const [data, setData] = useState(() => openSaved(remember.get(KEY, null)) || empty);
  const [show, setShow] = useState("overview");
  const [open, setOpen] = useState(null);
  const [paste, setPaste] = useState(null);
  const [message, setMessage] = useState(null); // [good, text]
  const [range, setRange] = useState({ from: "", to: today() });
  const [clear, setClear] = useState(false);
  const first = useRef(true);
  const undo = useRef(null);
  useEffect(() => { if (first.current) first.current = false; else remember.set(KEY, data); }, [data]);
  const change = (values) => setData((d) => ({ ...d, ...values }));
  const isEmpty = !data.campaigns.length && !data.people.length && !data.posts.length;
  const campaigns = useMemo(() => data.campaigns.map((c) => readCampaign(c)), [data.campaigns]);
  const advice = useMemo(() => adviceFor(data), [data]);
  const all = totalsOf(campaigns.flatMap((c) => c.results));
  const budget = campaigns.filter((c) => c.status !== "ended").reduce((n, c) => n + c.budget, 0);
  const days = byDay(campaigns);

  const go = (name) => { setShow(name); setMessage(null); };
  const openCampaign = (id) => { if (id === "people") { go("people"); return; } setOpen(id); go("campaigns"); requestAnimationFrame(() => document.getElementById(`campaign-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" })); };
  const add = () => { const made = newCampaign(); change({ campaigns: [made, ...data.campaigns] }); openCampaign(made.id); };
  const edit = (id) => (values) => setData((d) => ({ ...d, campaigns: d.campaigns.map((c) => (c.id === id ? { ...c, ...values } : c)) }));
  const read = (text) => {
    const found = resultsFrom(text);
    if (!found) { setMessage([false, ["No results found in this. The first row must have names such as Campaign name, Day, Amount spent, Impressions, Clicks and Results. In the ads app choose Export, then CSV.", "لم نجد نتائج. يجب أن يحتوي الصف الأول على أسماء مثل Campaign name وDay وAmount spent وImpressions وClicks وResults. في تطبيق الإعلانات اختر Export ثم CSV."]]); return; }
    undo.current = data;
    change({ campaigns: mergeResults(data.campaigns, found.rows) });
    setPaste(null);
    setMessage([true, [`${found.rows.length} rows added. Look at the campaigns to check them.`, `تمت إضافة ${found.rows.length} صفاً. راجع الحملات للتأكد.`], true]);
  };
  const openFile = async (file) => {
    try {
      const saved = openSaved(JSON.parse(await file.text()));
      if (!saved) throw new Error("another kind of file");
      undo.current = data;
      setData(saved);
      setMessage([true, ["Your saved work is open.", "تم فتح العمل المحفوظ."], !isEmpty]);
    } catch { setMessage([false, ["This is not a file saved from the Ads Manager. Choose the .json file you downloaded here.", "هذا ليس ملفاً محفوظاً من مدير الإعلانات. اختر ملف ‎.json الذي نزّلته من هنا."]]); }
  };
  const report = async (print) => {
    await paperFonts();
    const { pages } = drawReport(data, range.from, range.to, 8);
    if (print) printPages(pages); else download(await makePdf(pages, "Ads report"), "ads-report.pdf");
  };

  const figures = [
    [["Spent", "الإنفاق"], `QAR ${plain(all.spent)}`, budget ? t([`of QAR ${plain(budget)} planned`, `من ${plain(budget)} مخطط لها`]) : ""],
    [["Messages and calls", "الرسائل والمكالمات"], plain(all.leads), all.views ? t([`from ${plain(all.views)} views`, `من ${plain(all.views)} مشاهدة`]) : ""],
    [["Cost of each", "تكلفة كل منها"], all.perLead ? `QAR ${plain(all.perLead, 2)}` : "–", all.clickRate ? t([`${plain(all.clickRate, 1)}% of viewers tap`, `${plain(all.clickRate, 1)}% من المشاهدين ينقرون`]) : ""],
    [["Money back", "العائد"], all.back ? `${plain(all.back, 1)} x` : "–", all.sales ? t([`${plain(all.sales)} sales, QAR ${plain(all.revenue)}`, `${plain(all.sales)} مبيعات بقيمة ${plain(all.revenue)}`]) : t(["Type your sales to see this", "اكتب مبيعاتك لعرضه"])],
  ];

  return (
    <div className="rounded-xl bg-limestone/60 p-3 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="w-full sm:w-72"><TextField label={["Business or client name", "اسم النشاط أو العميل"]} value={data.name} onChange={(name) => change({ name })} /></div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={add} className={primaryButton}><FaPlus size={12} aria-hidden="true" /> {t(["New campaign", "حملة جديدة"])}</button>
          <button type="button" aria-expanded={paste !== null} onClick={() => { setPaste(paste === null ? "" : null); setMessage(null); }} className={plainButton}><FaFileImport size={14} aria-hidden="true" /> {t(["Add results from a file", "أضف النتائج من ملف"])}</button>
        </div>
      </div>

      {paste !== null && (
        <div className={`${card} mt-4 p-4 sm:p-5`}>
          <p className="font-bold text-ink">{t(["Results from the ads app", "النتائج من تطبيق الإعلانات"])}</p>
          <p className="mt-1 text-sm text-gray-700 max-w-3xl">{t(["In Meta, Google, TikTok or Snapchat ads, export the campaign table by day as CSV. Open that file here, or copy the rows from a sheet and paste them. Campaigns with the same name are filled in, and new ones are added.", "في إعلانات ميتا أو جوجل أو تيك توك أو سناب شات صدّر جدول الحملات حسب اليوم بصيغة CSV وافتحه هنا، أو انسخ الصفوف والصقها. تُحدَّث الحملات بالاسم نفسه وتُضاف الجديدة."])}</p>
          <textarea aria-label={t(["Paste the rows here", "الصق الصفوف هنا"])} placeholder={"Campaign name, Day, Amount spent, Impressions, Clicks, Results"} dir="ltr" rows={5} value={paste} onChange={(e) => setPaste(e.target.value)} className={`${area} mt-3 font-mono text-sm`} />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" disabled={!paste.trim()} onClick={() => read(paste)} className={primaryButton}>{t(["Add these rows", "أضف هذه الصفوف"])}</button>
            <FileButton accept=".csv,.tsv,.txt,text/csv,text/plain" onFile={(file) => file.text().then(read)}>{t(["Open a CSV file", "افتح ملف CSV"])}</FileButton>
          </div>
        </div>
      )}
      {message && (
        <p role={message[0] ? "status" : "alert"} className={`mt-4 rounded-md px-4 py-3 ${message[0] ? "bg-[#E3F3EA] text-[#14532D]" : "bg-red-50 text-red-800"}`}>
          {t(message[1])} {message[2] && <button type="button" onClick={() => { setData(undo.current); setMessage(null); }} className="ms-2 font-semibold underline underline-offset-4">{t(["Undo", "تراجع"])}</button>}
        </p>
      )}

      <div role="tablist" aria-label={t(["Ads manager", "مدير الإعلانات"])} className="mt-5 flex gap-2 overflow-x-auto no-scrollbar relative">
        {tabs.map(([key, label]) => <button key={key} type="button" role="tab" aria-selected={show === key} onClick={() => go(key)} className={`shrink-0 ${tab(show === key)}`}>{t(label)}{key === "people" && data.people.length > 0 ? ` ${data.people.filter((p) => !["won", "lost"].includes(p.stage)).length}` : ""}</button>)}
      </div>

      <div role="tabpanel" className="mt-5">
        {show === "overview" && (isEmpty ? (
          <div className={`${card} p-6 sm:p-10`}>
            <h3 className="text-2xl font-bold text-ink">{t(["Start with one campaign", "ابدأ بحملة واحدة"])}</h3>
            <p className="mt-3 max-w-2xl text-gray-700 leading-relaxed">{t(["Write what you plan to spend and where. After a few days type the results, and this page tells you what each message costs, which campaign to stop and who to answer. Your numbers stay on this device.", "اكتب ما تنوي إنفاقه وأين. وبعد أيام اكتب النتائج لتعرف تكلفة كل رسالة وأي حملة توقفها ومن ترد عليه. تبقى أرقامك على هذا الجهاز."])}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <button type="button" onClick={add} className={primaryButton}><FaPlus size={12} aria-hidden="true" /> {t(["New campaign", "حملة جديدة"])}</button>
              <button type="button" onClick={() => { setData(sample(sampleWords())); setRange({ from: "", to: today() }); }} className={plainButton}>{t(["Open the sample", "افتح المثال"])}</button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {figures.map(([label, value, note]) => <div key={label[0]} className={`${card} p-4 sm:p-5`}><dt className="text-sm text-gray-600">{t(label)}</dt><dd className="mt-1 text-2xl sm:text-3xl font-bold text-ink tabular-nums"><bdi>{value}</bdi></dd><dd className="mt-1 text-sm text-gray-600">{note}</dd></div>)}
            </dl>
            <section className={`${card} p-4 sm:p-5`}>
              <h3 className="font-bold text-ink">{t(["What to do next", "الخطوات التالية"])}</h3>
              {advice.length ? (
                <ul className="mt-2 divide-y divide-gray-200">
                  {advice.map((a) => (
                    <li key={a.text[0]}><button type="button" onClick={() => openCampaign(a.id)} className="group w-full flex items-start gap-3 py-3 text-start focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon">
                      {a.level > 1 ? <FaExclamationTriangle size={15} aria-hidden="true" className={`mt-1 shrink-0 ${a.level > 2 ? "text-red-700" : "text-[#B45309]"}`} /> : <FaInfoCircle size={15} aria-hidden="true" className="mt-1 shrink-0 text-[#1E3A5F]" />}
                      <span className="flex-1 text-gray-800 group-hover:underline">{t(a.text)}</span><FaArrowRight size={11} aria-hidden="true" className="mt-2 shrink-0 text-maroon rtl:rotate-180" />
                    </button></li>
                  ))}
                </ul>
              ) : <p className="mt-2 text-gray-700">{t(["Nothing urgent. Add new results in a day or two.", "لا شيء عاجل. أضف نتائج جديدة بعد يوم أو يومين."])}</p>}
            </section>
            <div className="grid lg:grid-cols-2 gap-4 items-start">
              {days.length > 0 && <DayChart days={days} />}
              <CostBars campaigns={campaigns} onOpen={openCampaign} />
            </div>
          </div>
        ))}

        {show === "campaigns" && (
          <div className="space-y-3">
            {!campaigns.length && <p className="text-gray-700">{t(["No campaigns yet. Tap New campaign above.", "لا توجد حملات بعد. اضغط على حملة جديدة أعلاه."])}</p>}
            {campaigns.map((c) => {
              const on = open === c.id;
              return (
                <section key={c.id} id={`campaign-${c.id}`} className={`${card} scroll-mt-28`}>
                  <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : c.id)} className="w-full p-4 sm:p-5 grid md:grid-cols-[1.2fr_1.4fr_auto_auto] gap-x-6 gap-y-3 items-center text-start focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon rounded-lg">
                    <span><strong className="block text-lg text-ink">{c.name || t(["New campaign", "حملة جديدة"])}</strong><span className="mt-1 flex flex-wrap items-center gap-2 text-sm text-gray-700">{nameIn(apps, c.app)} <span className={`rounded-full px-2.5 py-0.5 font-medium ${tone[c.status]}`}>{nameIn(states, c.status)}</span></span></span>
                    <Pace c={c} />
                    <span className="flex gap-6 text-sm text-gray-600">{[[["Messages", "الرسائل"], plain(c.totals.leads)], [["Cost of one", "تكلفة الواحدة"], plain(c.totals.perLead, 2)]].map(([l, v]) => <span key={l[0]}>{t(l)}<strong className="block text-lg text-ink tabular-nums">{v}</strong></span>)}</span>
                    <FaChevronDown size={13} aria-hidden="true" className={`hidden md:block text-gray-600 transition-transform ${on ? "rotate-180" : ""}`} />
                  </button>
                  {on && <div className="border-t border-gray-200 p-4 sm:p-5"><CampaignForm c={c} options={{ apps, goals, states }} onChange={edit(c.id)} onRemove={() => { undo.current = data; change({ campaigns: data.campaigns.filter((q) => q.id !== c.id) }); setOpen(null); setMessage([true, ["Campaign removed.", "تم حذف الحملة."], true]); }} /></div>}
                </section>
              );
            })}
          </div>
        )}

        {show === "calendar" && <CalendarPart posts={data.posts} onChange={(posts) => change({ posts })} />}
        {show === "people" && <Customers data={data} onChange={change} />}

        {show === "report" && (
          <div className={`${card} p-4 sm:p-6`}>
            <h3 className="text-xl font-bold text-ink">{t(["Report for the owner or client", "تقرير للمالك أو العميل"])}</h3>
            <p className="mt-2 text-gray-700">{t(["Totals, every campaign, customers and what to do next, on a clean page with your business name.", "الإجماليات وكل حملة والعملاء والخطوات التالية في صفحة مرتبة باسم نشاطك."])}</p>
            <div className="mt-4 grid grid-cols-2 gap-4 max-w-md">
              <DateField label={["From (empty: the beginning)", "من (فارغ: منذ البداية)"]} value={range.from} onChange={(from) => setRange({ ...range, from })} />
              <DateField label={["To", "إلى"]} value={range.to} onChange={(to) => setRange({ ...range, to })} />
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" disabled={isEmpty} onClick={() => report(false)} className={primaryButton}><FaFilePdf size={14} aria-hidden="true" /> {t(["Save as PDF", "حفظ PDF"])}</button>
              <button type="button" disabled={isEmpty} onClick={() => report(true)} className={plainButton}><FaPrint size={14} aria-hidden="true" /> {t(["Print", "طباعة"])}</button>
              <button type="button" disabled={isEmpty} onClick={() => download(new Blob([reportTable(data)], { type: "text/csv" }), "ads-results.csv")} className={plainButton}>{t(["Excel table (CSV)", "جدول إكسل (CSV)"])}</button>
            </div>
            {!isEmpty && <div className="mt-6 max-w-xl"><p className="text-sm font-medium text-gray-700">{t(["Short report for a chat", "تقرير مختصر للمحادثة"])}</p><pre dir="auto" className="mt-2 whitespace-pre-wrap rounded-md bg-limestone p-4 font-sans text-sm leading-relaxed text-gray-800">{reportText(data, range.from, range.to)}</pre><div className="mt-2"><CopyButton text={reportText(data, range.from, range.to)} /></div></div>}
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-gray-300 pt-5">
        <button type="button" disabled={isEmpty} onClick={() => download(new Blob([JSON.stringify(data)], { type: "application/json" }), "ads-manager.json")} className={plainButton}>{t(["Save a copy", "احفظ نسخة"])}</button>
        <FileButton accept=".json,application/json" onFile={openFile}>{t(["Open a copy", "افتح نسخة"])}</FileButton>
        {!isEmpty && (clear ? (
          <span className="inline-flex flex-wrap items-center gap-2 text-sm text-gray-800">{t(["Clear everything?", "مسح كل شيء؟"])}
            <button type="button" onClick={() => { undo.current = data; setData(empty); setClear(false); setOpen(null); go("overview"); setMessage([true, ["Everything is cleared.", "تم مسح كل شيء."], true]); }} className={primaryButton}>{t(["Clear", "امسح"])}</button>
            <button type="button" onClick={() => setClear(false)} className={plainButton}>{t(["Keep it", "أبقِه"])}</button></span>
        ) : <button type="button" onClick={() => setClear(true)} className={plainButton}>{t(["Start again", "ابدأ من جديد"])}</button>)}
        <p className="basis-full text-sm text-gray-600 leading-relaxed">{t(["Kept on this device only, and not sent to us. Save a copy to use it on another phone or computer. This tool does not log in to your ad accounts, so start and stop campaigns in their own apps.", "تُحفظ البيانات على هذا الجهاز فقط ولا تُرسل إلينا. احفظ نسخة لاستخدامها على جهاز آخر. لا تدخل الأداة إلى حساباتك الإعلانية، لذا شغّل الحملات وأوقفها من تطبيقاتها."])}</p>
      </div>

      <div className="mt-5 rounded-lg bg-maroon-deep text-white p-5 sm:p-7 flex flex-wrap items-center justify-between gap-5">
        <div className="max-w-xl">
          <p className="text-xl font-bold">{t(["Would you rather have us do it?", "هل تفضل أن ندير ذلك عنك؟"])}</p>
          <p className="mt-1.5 text-white/85 leading-relaxed">{t(["We design the adverts, run them in your own account and answer the first messages, in Arabic and English.", "نصمم الإعلانات ونديرها من حسابك الخاص ونرد على الرسائل الأولى بالعربية والإنجليزية."])} <Link to="/social-media-ads-maker-qatar" className="font-semibold text-white underline underline-offset-4">{t(["Or make the pictures and video yourself", "أو صمّم الصور والفيديو بنفسك"])}</Link></p>
        </div>
        <WhatsappButton text={[t(["Hello Ehan Tech, please help me with my adverts.", "مرحباً إيهان تيك، أحتاج المساعدة في إعلاناتي."]), ...(campaigns.some((c) => c.results.length) ? ["", reportText(data, "", "")] : [])].join("\n")} className={`${plainButton} !border-white`}>{t(["Ask on WhatsApp", "اسأل على واتساب"])}</WhatsappButton>
      </div>
    </div>
  );
};

export default CampaignManager;
