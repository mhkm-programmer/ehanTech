import { useDeferredValue, useEffect, useRef, useState } from "react";
import { FaDownload, FaTimes, FaVideo } from "react-icons/fa";
import ModelPlayer from "./ModelPlayer";
import { movesFor } from "./modelMoves";
import { places } from "./modelStage";
import { canRecord, recordModel } from "./video";
import { SelectField, ShareButton, TextField, download, plainButton, primaryButton } from "./ui";
import { t } from "../i18n";

const shapes = [["wide", ["Wide, for a computer or TV", "عريض للكمبيوتر أو التلفزيون"]], ["tall", ["Tall, for a phone and social media", "طولي للهاتف ومواقع التواصل"]]];
const lengths = [["6", ["6 seconds", "6 ثوانٍ"]], ["10", ["10 seconds", "10 ثوانٍ"]], ["20", ["20 seconds", "20 ثانية"]]];

/** The design playing in 3D, how it is filmed, and the videos made from it. */
const ModelFilm = ({ parts, place, photo, onPlace, title, detail }) => {
  const [move, setMove] = useState("tour");
  const [shape, setShape] = useState("wide");
  const [length, setLength] = useState("10");
  const [words, setWords] = useState("");
  const [progress, setProgress] = useState(null);
  const [videos, setVideos] = useState([]); // each one made stays until it is removed
  const [problem, setProblem] = useState(false);
  const job = useRef(null);
  const urls = useRef([]);
  const shown = useDeferredValue(parts);
  const choices = movesFor(shown);
  const now = choices.find(([key]) => key === move) || choices[0];
  const busy = progress !== null;
  useEffect(() => () => { job.current?.stop(); urls.current.forEach((url) => URL.revokeObjectURL(url)); }, []);

  const make = async () => {
    setProblem(false);
    setProgress(0);
    try {
      job.current = recordModel({ subject: { parts, place, photo, move: now[0] }, title: words.trim() || title, detail, tall: shape === "tall", seconds: Number(length), onProgress: setProgress });
      const made = await job.current.done;
      if (made) {
        const url = URL.createObjectURL(made.blob);
        urls.current.push(url);
        setVideos((was) => [{ ...made, url, name: now[1] }, ...was]);
      }
    } catch {
      setProblem(true);
    }
    job.current = null;
    setProgress(null);
  };
  const remove = (url) => { URL.revokeObjectURL(url); setVideos((was) => was.filter((v) => v.url !== url)); };

  return (
    <section aria-labelledby="film-heading" className="mt-10 md:mt-16">
      <h2 id="film-heading" className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">{t(["Preview and 3D video", "المعاينة والفيديو ثلاثي الأبعاد"])}</h2>
      <p className="mt-2 mb-5 text-gray-700 max-w-2xl">{t(["This is your design as a video. Choose how it moves, then save it for WhatsApp, TikTok or Instagram.", "هذا تصميمك كفيديو. اختر طريقة الحركة ثم احفظه لواتساب أو تيك توك أو إنستغرام."])}</p>
      <div className="grid lg:grid-cols-12 gap-6 lg:gap-8">
        <div className="lg:col-span-8 min-w-0">
          {parts.length ? <ModelPlayer parts={shown} place={place} photo={photo} move={now[0]} seconds={Number(length)} still={busy} className="h-[62vw] sm:h-[52vw] lg:h-[460px] max-h-[60vh]" /> : <p className="h-60 grid place-items-center rounded bg-limestone text-gray-700">{t(["Add a product above to see it here.", "أضف منتجاً في الأعلى ليظهر هنا."])}</p>}
        </div>
        <div className="lg:col-span-4 min-w-0 flex flex-col gap-4">
          <fieldset disabled={busy} className="flex flex-col gap-4 disabled:opacity-60">
            <div>
              <h3 className="mb-2 text-sm font-semibold text-ink">{t(["How it moves", "طريقة الحركة"])}</h3>
              <div className="flex flex-wrap gap-2">
                {choices.map(([key, name]) => <button key={key} type="button" aria-pressed={now[0] === key} onClick={() => setMove(key)} className={`min-h-[44px] px-3.5 rounded-md border text-sm font-semibold ${now[0] === key ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-800 hover:border-maroon hover:text-maroon"}`}>{t(name)}</button>)}
              </div>
              <p className="mt-2 text-sm text-gray-700">{t(now[2])}</p>
            </div>
            {!photo && <SelectField label={["Background", "الخلفية"]} value={place} options={places.map(([key, name]) => [key, name])} onChange={onPlace} />}
            <div className="grid grid-cols-2 gap-3">
              <SelectField label={["Shape", "الشكل"]} value={shape} options={shapes} onChange={setShape} />
              <SelectField label={["Length", "المدة"]} value={length} options={lengths} onChange={setLength} />
            </div>
            <TextField label={["Title in the video", "العنوان في الفيديو"]} placeholder={title} maxLength={40} value={words} onChange={setWords} />
          </fieldset>
          {canRecord() ? (
            <button type="button" disabled={busy || !parts.length} onClick={make} className={primaryButton}><FaVideo size={15} aria-hidden="true" /> {t(["Make the video", "أنشئ الفيديو"])}</button>
          ) : (
            <p role="alert">{t(["This browser cannot record video. Please try the latest Chrome, Edge or Safari.", "لا يستطيع هذا المتصفح تسجيل الفيديو. جرّب أحدث إصدار من كروم أو إيدج أو سفاري."])}</p>
          )}
          {busy && (
            <div role="status">
              <p className="font-medium">{t([`Recording ${length} seconds. Keep this page open.`, `جارٍ تسجيل ${length} ثانية. أبقِ هذه الصفحة مفتوحة.`])}</p>
              <div className="mt-2 h-2 rounded-full bg-gray-200 overflow-hidden"><div className="h-full bg-maroon" style={{ width: `${progress * 100}%` }} /></div>
            </div>
          )}
          {problem && <p role="alert" className="text-red-700">{t(["The video could not be made on this device.", "تعذر إنشاء الفيديو على هذا الجهاز."])}</p>}
        </div>
      </div>
      {videos.length > 0 && (
        <div className="mt-8">
          <h3 className="text-xl font-bold text-ink">{t(["Your videos", "فيديوهاتك"])} ({videos.length})</h3>
          <p className="mt-1 text-gray-700">{t(["Save the ones you want before you leave this page.", "احفظ ما تريده قبل مغادرة هذه الصفحة."])}</p>
          <ul className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.map((v, i) => {
              const file = `ehan-tech-3d-video-${videos.length - i}.${v.extension}`;
              return (
                <li key={v.url}>
                  <video src={v.url} controls autoPlay={i === 0} loop muted playsInline className="w-full aspect-video object-contain rounded bg-ink" />
                  <p className="mt-2 font-semibold text-ink">{t(v.name)}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button type="button" onClick={() => download(v.blob, file)} className={primaryButton}><FaDownload size={13} aria-hidden="true" /> {t(["Save", "حفظ"])}</button>
                    <ShareButton blob={v.blob} name={file} />
                    <button type="button" onClick={() => remove(v.url)} aria-label={t(["Remove this video", "إزالة هذا الفيديو"])} className={`${plainButton} !px-3.5`}><FaTimes size={13} aria-hidden="true" /></button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
};

export default ModelFilm;
