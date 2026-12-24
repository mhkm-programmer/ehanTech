import { useEffect, useRef, useState } from "react";
import { FaDownload, FaPrint, FaTimes } from "react-icons/fa";
import ModelPlayer from "./ModelPlayer";
import { movesFor } from "./modelMoves";
import { makeModelSheets } from "./modelSheets";
import { printSheets } from "./sheetPage";
import SendOrder from "./SendOrder";
import { TextField, download, plainButton, primaryButton, toBlob } from "./ui";
import { t } from "../i18n";

const tabs = [["live", ["Live 3D", "عرض حي"]], ["sheets", ["Drawings to print", "رسومات للطباعة"]]];
const chip = (on) => `min-h-[44px] px-3.5 rounded-md border text-sm font-semibold ${on ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-800 hover:border-maroon hover:text-maroon"}`;

/** A full-screen look at the 3D design: playing, or as drawings with sizes to print, save or send. */
const ModelPreview = ({ parts, place, photo, sheet, number, message, onClose }) => {
  const dialog = useRef(null);
  const [tab, setTab] = useState("live");
  const [move, setMove] = useState("tour");
  const [name, setName] = useState("");
  const [pages, setPages] = useState([]); // { url, blob }

  useEffect(() => { const box = dialog.current; box.showModal(); return () => box.close(); }, []);
  useEffect(() => {
    let live = true;
    const wait = setTimeout(async () => {
      const blobs = await Promise.all(makeModelSheets({ ...sheet, name: name.trim() }).map(toBlob));
      if (live) setPages(blobs.map((blob) => ({ blob, url: URL.createObjectURL(blob) })));
    }, name ? 350 : 0);
    return () => { live = false; clearTimeout(wait); };
  }, [sheet, name]);
  useEffect(() => () => pages.forEach(({ url }) => URL.revokeObjectURL(url)), [pages]);

  return (
    <dialog ref={dialog} onCancel={(e) => { e.preventDefault(); onClose(); }} aria-label={t(["Preview of your design", "معاينة تصميمك"])} className="m-0 w-screen h-[100dvh] max-w-none max-h-none p-0 bg-limestone text-ink">
      <div className="h-full flex flex-col">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 px-3 sm:px-6 py-3 bg-white border-b border-gray-200">
          <div role="group" aria-label={t(["View", "العرض"])} className="flex gap-2">
            {tabs.map(([key, label]) => <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)} className={chip(tab === key)}>{t(label)}</button>)}
          </div>
          <button type="button" onClick={onClose} className={`${plainButton} ms-auto sm:order-last`}><FaTimes size={15} aria-hidden="true" /> {t(["Close", "إغلاق"])}</button>
          {tab === "sheets" && (
            <>
              <button type="button" disabled={!pages.length} onClick={() => printSheets(pages.map(({ url }) => url))} className={primaryButton}><FaPrint size={15} aria-hidden="true" /> {t(["Print or save as PDF", "طباعة أو حفظ PDF"])}</button>
              <button type="button" disabled={!pages.length} onClick={() => pages.forEach(({ blob }, i) => setTimeout(() => download(blob, `ehan-tech-3d-${i + 1}.png`), i * 300))} className={plainButton}><FaDownload size={14} aria-hidden="true" /> {t(["Save as pictures", "حفظ كصور"])}</button>
            </>
          )}
          <SendOrder number={number} message={message} pictures={() => makeModelSheets({ ...sheet, name: name.trim() }).map((canvas, i) => ({ canvas, name: `${number}-design-${i + 1}` }))} whatsappLabel={["Ask for a quote", "اطلب عرض سعر"]} className={plainButton} />
        </div>
        <div className="flex-1 overflow-y-auto p-3 sm:p-6">
          {tab === "live" ? (
            <div className="max-w-6xl mx-auto flex flex-col gap-3">
              <ModelPlayer parts={parts} place={place} photo={photo} move={move} className="h-[58dvh]" />
              <div className="flex flex-wrap gap-2">
                {movesFor(parts).map(([key, label]) => <button key={key} type="button" aria-pressed={move === key} onClick={() => setMove(key)} className={chip(move === key)}>{t(label)}</button>)}
              </div>
            </div>
          ) : (
            <div className="max-w-5xl mx-auto flex flex-col gap-6">
              <div className="max-w-md"><TextField label={["Project or customer name (optional)", "اسم المشروع أو العميل (اختياري)"]} value={name} maxLength={60} onChange={setName} /></div>
              {!pages.length && <p role="status" className="text-gray-600">{t(["Preparing the pages…", "جارٍ تجهيز الصفحات…"])}</p>}
              {pages.map(({ url }, i) => <img key={i} src={url} width="1754" height="1240" alt={t([`Page ${i + 1} of the design`, `صفحة ${i + 1} من التصميم`])} className="block w-full h-auto bg-white shadow" />)}
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
};

export default ModelPreview;
