import { useEffect, useRef, useState } from "react";
import { FaDownload, FaTimes, FaVideo } from "react-icons/fa";
import { canRecord, recordTurn } from "./video";
import { SelectField, ShareButton, download, plainButton, primaryButton } from "./ui";
import { Tick } from "./controls";
import { t } from "../i18n";

const shapes = [["wide", ["Wide, for a computer or TV", "عريض للكمبيوتر أو التلفزيون"]], ["tall", ["Tall, for a phone and social media", "طولي للهاتف ومواقع التواصل"]]];

/** Makes a 3D video of a product or room, to play, save or send. */
const VideoDialog = ({ subject, title, detail, onClose }) => {
  const dialog = useRef(null);
  const job = useRef(null);
  const [shape, setShape] = useState("wide");
  const [sketch, setSketch] = useState(false);
  const [progress, setProgress] = useState(null);
  const [video, setVideo] = useState(null); // { blob, url, extension }
  const [problem, setProblem] = useState(false);

  useEffect(() => {
    const box = dialog.current;
    box.showModal();
    return () => { job.current?.stop(); box.close(); };
  }, []);
  useEffect(() => () => { if (video) URL.revokeObjectURL(video.url); }, [video]);

  const make = async () => {
    setVideo(null);
    setProblem(false);
    setProgress(0);
    try {
      job.current = recordTurn({ subject, title, detail, sketch, tall: shape === "tall", onProgress: setProgress });
      const made = await job.current.done;
      if (made) setVideo({ ...made, url: URL.createObjectURL(made.blob) });
    } catch {
      setProblem(true);
    }
    job.current = null;
    setProgress(null);
  };
  const name = video && `ehan-tech-3d-video.${video.extension}`;
  const busy = progress !== null;

  return (
    <dialog ref={dialog} onCancel={(e) => { e.preventDefault(); onClose(); }} aria-label={t(["3D video", "فيديو ثلاثي الأبعاد"])} className="w-[min(94vw,900px)] max-h-[92dvh] p-0 rounded bg-white text-ink backdrop:bg-ink/70">
      <div className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b border-gray-200">
        <h2 className="text-xl font-bold">{t(["3D video", "فيديو ثلاثي الأبعاد"])}: {title}</h2>
        <button type="button" onClick={onClose} aria-label={t(["Close", "إغلاق"])} className={`${plainButton} !px-3.5`}><FaTimes size={15} aria-hidden="true" /></button>
      </div>
      <div className="p-5 sm:p-6 flex flex-col gap-5">
        {!canRecord() ? (
          <p role="alert">{t(["This browser cannot record video. Please try the latest Chrome, Edge or Safari.", "لا يستطيع هذا المتصفح تسجيل الفيديو. جرّب أحدث إصدار من كروم أو إيدج أو سفاري."])}</p>
        ) : (
          <>
            {video && <video src={video.url} controls autoPlay loop muted playsInline className="w-full max-h-[58dvh] bg-limestone rounded-sm" />}
            {busy && (
              <div role="status">
                <p className="font-medium">{t(["Recording 10 seconds. Keep this page open.", "جارٍ تسجيل 10 ثوانٍ. أبقِ هذه الصفحة مفتوحة."])}</p>
                <div className="mt-3 h-2 rounded-full bg-gray-200 overflow-hidden"><div className="h-full bg-maroon" style={{ width: `${progress * 100}%` }} /></div>
              </div>
            )}
            {problem && <p role="alert" className="text-red-700">{t(["The video could not be made on this device.", "تعذر إنشاء الفيديو على هذا الجهاز."])}</p>}
            {!busy && (
              <div className="grid sm:grid-cols-2 gap-4 items-end">
                <SelectField label={["Shape", "الشكل"]} value={shape} options={shapes} onChange={setShape} />
                <Tick label={["As a pencil drawing", "كرسم بالقلم الرصاص"]} checked={sketch} onChange={setSketch} />
              </div>
            )}
            <div className="flex flex-wrap gap-3">
              <button type="button" disabled={busy} onClick={make} className={video ? plainButton : primaryButton}><FaVideo size={15} aria-hidden="true" /> {video ? t(["Record again", "سجّل مرة أخرى"]) : t(["Make the video", "أنشئ الفيديو"])}</button>
              {video && (
                <>
                  <button type="button" onClick={() => download(video.blob, name)} className={primaryButton}><FaDownload size={14} aria-hidden="true" /> {t(["Save the video", "حفظ الفيديو"])}</button>
                  <ShareButton blob={video.blob} name={name} />
                </>
              )}
            </div>
          </>
        )}
      </div>
    </dialog>
  );
};

export default VideoDialog;
