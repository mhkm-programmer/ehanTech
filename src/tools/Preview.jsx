import { useEffect, useRef, useState } from "react";
import { FaDownload, FaPrint, FaTimes } from "react-icons/fa";
import { makeSheets } from "./sheet";
import { printSheets } from "./sheetPage";
import SendOrder from "./SendOrder";
import { TextField, download, plainButton, primaryButton, toBlob } from "./ui";
import { t } from "../i18n";

const Picture = ({ canvas, label, className, style }) => {
  const ref = useRef(null);
  useEffect(() => { ref.current.getContext("2d").drawImage(canvas, 0, 0); }, [canvas]);
  return <canvas ref={ref} width={canvas.width} height={canvas.height} role="img" aria-label={label} className={className} style={style} />;
};

/** The photo as it was and as designed, with a line between them to drag. */
const Compare = ({ before, after }) => {
  const [at, setAt] = useState(50);
  const names = [t(["Before", "قبل"]), t(["After", "بعد"])];
  const tag = "absolute top-3 px-3 py-1 rounded bg-ink/80 text-white text-sm font-semibold";
  return (
    <div dir="ltr" className="relative mx-auto w-full" style={{ maxWidth: `calc(70vh * ${after.width / after.height})` }}>
      <Picture canvas={after} label={names[1]} className="block w-full h-auto" />
      <Picture canvas={before} label={names[0]} className="absolute inset-0 w-full h-full" style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }} />
      <span className={`${tag} left-3`}>{names[0]}</span>
      <span className={`${tag} right-3`}>{names[1]}</span>
      <span aria-hidden="true" className="absolute inset-y-0 w-1 -ml-0.5 bg-white shadow pointer-events-none" style={{ left: `${at}%` }}>
        <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-maroon border-2 border-white shadow" />
      </span>
      <input
        type="range"
        min="0"
        max="100"
        value={at}
        onChange={(e) => setAt(Number(e.target.value))}
        aria-label={t(["Compare before and after", "مقارنة قبل وبعد"])}
        className="absolute inset-0 w-full h-full m-0 opacity-0 cursor-ew-resize"
      />
    </div>
  );
};

const tabs = [["sheets", ["Presentation", "العرض"]], ["compare", ["Before and after", "قبل وبعد"]]];

/** A full-screen look at the finished design, ready to print, save or send. */
const Preview = ({ before, after, items, number, message, onClose }) => {
  const dialog = useRef(null);
  const [tab, setTab] = useState("sheets");
  const [name, setName] = useState("");
  const [views, setViews] = useState(null);
  const [pages, setPages] = useState([]); // { url, blob }

  useEffect(() => {
    const box = dialog.current;
    box.showModal();
    return () => box.close();
  }, []);

  // The 3D pictures take longest and do not depend on the name, so they are made once.
  useEffect(() => {
    let live = true;
    import("./stage3d")
      .then(({ snapshot }) => items.map((l) => snapshot(l, 620, 430)), () => items.map(() => null))
      .then((made) => live && setViews(made));
    return () => { live = false; };
  }, [items]);

  useEffect(() => {
    if (!views) return undefined;
    let live = true;
    const wait = setTimeout(async () => {
      const blobs = await Promise.all(makeSheets({ before, after, items, views, name: name.trim() }).map(toBlob));
      if (live) setPages(blobs.map((blob) => ({ blob, url: URL.createObjectURL(blob) })));
    }, name ? 350 : 0);
    return () => { live = false; clearTimeout(wait); };
  }, [before, after, items, views, name]);
  useEffect(() => () => pages.forEach(({ url }) => URL.revokeObjectURL(url)), [pages]);

  const saveAll = () => pages.forEach(({ blob }, i) => setTimeout(() => download(blob, `ehan-tech-design-${i + 1}.png`), i * 300));

  return (
    <dialog ref={dialog} onCancel={(e) => { e.preventDefault(); onClose(); }} aria-label={t(["Preview of your design", "معاينة تصميمك"])} className="m-0 w-screen h-[100dvh] max-w-none max-h-none p-0 bg-limestone text-ink">
      <div className="h-full flex flex-col">
        <div className="flex flex-wrap items-center gap-3 px-4 sm:px-6 py-3 bg-white border-b border-gray-200">
          <div role="group" aria-label={t(["View", "العرض"])} className="inline-flex rounded-md border border-gray-300 overflow-hidden">
            {tabs.map(([key, label]) => (
              <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)} className={`min-h-[44px] px-4 font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-maroon ${tab === key ? "bg-maroon text-white" : "hover:text-maroon"}`}>{t(label)}</button>
            ))}
          </div>
          <button type="button" disabled={!pages.length} onClick={() => printSheets(pages.map(({ url }) => url))} className={primaryButton}><FaPrint size={15} aria-hidden="true" /> {t(["Print or save as PDF", "طباعة أو حفظ PDF"])}</button>
          <button type="button" disabled={!pages.length} onClick={saveAll} className={plainButton}><FaDownload size={14} aria-hidden="true" /> {t(["Save as pictures", "حفظ كصور"])}</button>
          <SendOrder number={number} message={message} pictures={() => makeSheets({ before, after, items, views: views || items.map(() => null), name: name.trim() }).map((canvas, i) => ({ canvas, name: `${number}-design-${i + 1}` }))} whatsappLabel={["Ask for a quote", "اطلب عرض سعر"]} className={plainButton} />
          <button type="button" onClick={onClose} className={`${plainButton} ms-auto`}><FaTimes size={15} aria-hidden="true" /> {t(["Close", "إغلاق"])}</button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 sm:p-8">
          {tab === "compare" ? (
            <Compare before={before} after={after} />
          ) : (
            <div className="max-w-5xl mx-auto flex flex-col gap-6">
              <div className="max-w-md"><TextField label={["Project or customer name (optional)", "اسم المشروع أو العميل (اختياري)"]} value={name} maxLength={60} onChange={setName} /></div>
              {!pages.length && <p role="status" className="text-gray-600">{t(["Preparing the pages…", "جارٍ تجهيز الصفحات…"])}</p>}
              {pages.map(({ url }, i) => (
                <img key={i} src={url} width="1754" height="1240" alt={i ? t([`Drawing and details of item ${i}`, `رسم وتفاصيل العنصر ${i}`]) : t(["The finished design", "التصميم النهائي"])} className="block w-full h-auto bg-white shadow" />
              ))}
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
};

export default Preview;
