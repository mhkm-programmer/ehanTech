import { useEffect, useRef, useState } from "react";
import { FaDownload, FaTimes } from "react-icons/fa";
import { advert } from "./advert";
import { ShareButton, TextField, download, plainButton, primaryButton, toBlob } from "./ui";
import { t } from "../i18n";

const colours = ["#8A1538", "#1F2A44", "#1F4D43", "#2B2B31", "#9A5B1E"];

/** The visitor's design as an advert, with words to change, to save or share. */
const AdvertDialog = ({ picture, name, onClose }) => {
  const dialog = useRef(null);
  const [title, setTitle] = useState(name);
  const [text, setText] = useState(t(["Designed in 3D. Made in your size and colour.", "تصميم ثلاثي الأبعاد، بالمقاس واللون الذي تريده."]));
  const [colour, setColour] = useState(colours[0]);
  const [made, setMade] = useState(null); // { blob, url }
  const [failed, setFailed] = useState(false);
  useEffect(() => { const box = dialog.current; box.showModal(); return () => box.close(); }, []);
  useEffect(() => {
    let live = true;
    const timer = setTimeout(async () => {
      try {
        const blob = await toBlob(await advert({ picture, title: title.trim() || name, text: text.trim(), colour }));
        if (live) setMade({ blob, url: URL.createObjectURL(blob) });
      } catch { if (live) setFailed(true); }
    }, 250);
    return () => { live = false; clearTimeout(timer); };
  }, [picture, name, title, text, colour]);
  useEffect(() => () => { if (made) URL.revokeObjectURL(made.url); }, [made]);
  return (
    <dialog ref={dialog} onCancel={(e) => { e.preventDefault(); onClose(); }} aria-label={t(["Advert of your design", "إعلان لتصميمك"])} className="w-[min(94vw,820px)] max-h-[94dvh] p-0 rounded bg-white text-ink backdrop:bg-ink/70">
      <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-3 border-b border-gray-200">
        <h2 className="text-xl font-bold">{t(["Advert of your design", "إعلان لتصميمك"])}</h2>
        <button type="button" onClick={onClose} aria-label={t(["Close", "إغلاق"])} className={`${plainButton} !px-3.5`}><FaTimes size={15} aria-hidden="true" /></button>
      </div>
      <div className="p-4 sm:p-6 grid sm:grid-cols-2 gap-6">
        {made ? <img src={made.url} alt={t(["Your advert", "إعلانك"])} width="1080" height="1350" className="w-full h-auto rounded border border-gray-200" /> : <div className="aspect-[4/5] grid place-items-center bg-limestone rounded text-gray-700">{failed ? t(["The advert could not be made on this device.", "تعذر إنشاء الإعلان على هذا الجهاز."]) : t(["Making your advert…", "جارٍ إنشاء الإعلان…"])}</div>}
        <div className="flex flex-col gap-4">
          <TextField label={["Title", "العنوان"]} maxLength={60} value={title} onChange={setTitle} />
          <TextField label={["Words under it", "النص أسفل العنوان"]} rows={3} maxLength={120} value={text} onChange={setText} />
          <div className="flex gap-2">{colours.map((c) => <button key={c} type="button" aria-label={`${t(["Colour", "اللون"])} ${c}`} aria-pressed={colour === c} onClick={() => setColour(c)} className={`w-10 h-10 rounded-full border-4 ${colour === c ? "border-gold ring-2 ring-maroon" : "border-white ring-1 ring-gray-300"}`} style={{ backgroundColor: c }} />)}</div>
          <button type="button" disabled={!made} onClick={() => download(made.blob, "ehan-tech-advert.png")} className={primaryButton}><FaDownload size={14} aria-hidden="true" /> {t(["Save the advert", "احفظ الإعلان"])}</button>
          {made && <ShareButton blob={made.blob} name="ehan-tech-advert.png" />}
          <p className="text-sm text-gray-600">{t(["Post it on WhatsApp, Instagram or Facebook. The code on it opens a chat with us.", "انشره على واتساب أو إنستغرام أو فيسبوك. الرمز يفتح محادثة معنا."])}</p>
        </div>
      </div>
    </dialog>
  );
};

export default AdvertDialog;
