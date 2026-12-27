import { useDeferredValue, useEffect, useRef, useState } from "react";
import { FaDownload, FaPause, FaPlay, FaTimes, FaVideo } from "react-icons/fa";
import { createHomeStage, filmMoves, playHome, times } from "./homeStage";
import { canRecord, film } from "./video";
import { SelectField, ShareButton, TextField, download, plainButton, primaryButton } from "./ui";
import { calm } from "../calm";
import { t } from "../i18n";

const shapes = [["wide", ["Wide, for a computer or TV", "عريض للكمبيوتر أو التلفزيون"]], ["tall", ["Tall, for a phone and social media", "طولي للهاتف ومواقع التواصل"]]];
const lengths = [["10", ["10 seconds", "10 ثوانٍ"]], ["15", ["15 seconds", "15 ثانية"]], ["20", ["20 seconds", "20 ثانية"]], ["30", ["30 seconds", "30 ثانية"]], ["60", ["1 minute", "دقيقة واحدة"]]];
const chip = (on) => `min-h-[44px] px-3.5 rounded-md border text-sm font-semibold ${on ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-800 hover:border-maroon hover:text-maroon"}`;

/** Plays the film over and over while it is on the screen. */
const Player = ({ home, move, time, seconds, still }) => {
  const host = useRef(null);
  const slider = useRef(null);
  const stage = useRef(null);
  const show = useRef(null);
  const at = useRef(0);
  const seen = useRef(false);
  const [playing, setPlaying] = useState(() => !calm());
  useEffect(() => {
    let made;
    try { made = createHomeStage(host.current, Math.min(window.devicePixelRatio, 1.5)); } catch { return undefined; }
    stage.current = made;
    made.controls.enabled = false;
    made.canvas.style.touchAction = "pan-y";
    const sizes = new ResizeObserver(() => made.resize());
    const watcher = new IntersectionObserver(([e]) => { seen.current = e.isIntersecting; });
    sizes.observe(host.current);
    watcher.observe(host.current);
    return () => { sizes.disconnect(); watcher.disconnect(); made.dispose(); stage.current = null; };
  }, []);
  useEffect(() => {
    if (!stage.current) return;
    stage.current.walk(false);
    show.current = playHome(stage.current, { home, move, time });
    at.current = 0;
    stage.current.resize();
    show.current(0);
  }, [home, move, time]);
  const running = playing && !still;
  useEffect(() => {
    if (!running) return undefined;
    let last = performance.now();
    let job = requestAnimationFrame(function step(now) {
      job = requestAnimationFrame(step);
      const gone = now - last;
      if (gone < 28) return;
      last = now;
      if (!seen.current || !show.current || !stage.current) return;
      at.current = (at.current + Math.min(gone, 100) / (seconds * 1000)) % 1;
      show.current(at.current);
      if (slider.current) slider.current.value = at.current * 1000;
    });
    return () => cancelAnimationFrame(job);
  }, [running, seconds]);
  return (
    <div>
      <div ref={host} dir="ltr" className="w-full h-[60vw] sm:h-[50vw] lg:h-[460px] max-h-[62vh] rounded overflow-hidden bg-limestone" />
      <div dir="ltr" className="flex items-center gap-3 py-2">
        <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? t(["Pause", "إيقاف"]) : t(["Play", "تشغيل"])} className="w-11 h-11 shrink-0 grid place-items-center rounded-full bg-maroon text-white hover:bg-maroon-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon">{playing ? <FaPause size={14} aria-hidden="true" /> : <FaPlay size={14} className="ms-0.5" aria-hidden="true" />}</button>
        <input ref={slider} type="range" min="0" max="1000" defaultValue="0" aria-label={t(["Place in the video", "موضع الفيديو"])} onChange={(e) => { setPlaying(false); at.current = Math.min(e.target.value / 1000, 0.999); show.current?.(at.current); }} className="flex-1 min-w-0 h-11 accent-maroon cursor-pointer" />
      </div>
    </div>
  );
};

const record = ({ home, move, time, ...more }) => film({
  ...more,
  begin(host) {
    const stage = createHomeStage(host, 1);
    stage.resize();
    const frame = playHome(stage, { home, move, time });
    return { canvas: stage.canvas, frame, backdrop: () => "#EAF1F4", dispose: stage.dispose };
  },
});

/** The home as a film: how it is filmed, a preview, and the videos made from it. */
const HomeFilm = ({ home, time, detail }) => {
  const [move, setMove] = useState(home.floors.length > 1 || home.floors[0].rooms.length > 3 ? "inside" : "around");
  const [light, setLight] = useState(time);
  const [shape, setShape] = useState("wide");
  const [length, setLength] = useState("30");
  const [words, setWords] = useState("");
  const [progress, setProgress] = useState(null);
  const [videos, setVideos] = useState([]);
  const [problem, setProblem] = useState(false);
  const job = useRef(null);
  const urls = useRef([]);
  const shown = useDeferredValue(home);
  const now = filmMoves.find(([k]) => k === move);
  const busy = progress !== null;
  useEffect(() => () => { job.current?.stop(); urls.current.forEach((url) => URL.revokeObjectURL(url)); }, []);
  const make = async () => {
    setProblem(false);
    setProgress(0);
    try {
      job.current = record({ home, move, time: light, title: words.trim() || t(home.name), detail, tall: shape === "tall", seconds: Number(length), onProgress: setProgress });
      const made = await job.current.done;
      if (made) { const url = URL.createObjectURL(made.blob); urls.current.push(url); setVideos((was) => [{ ...made, url, name: now[1] }, ...was]); }
    } catch {
      setProblem(true);
    }
    job.current = null;
    setProgress(null);
  };
  return (
    <section aria-labelledby="home-film" className="mt-10 md:mt-16">
      <h2 id="home-film" className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">{t(["3D video of your home", "فيديو ثلاثي الأبعاد لمنزلك"])}</h2>
      <p className="mt-2 mb-5 text-gray-700 max-w-2xl">{t(["Fly round it, or walk through every room. Save the video for WhatsApp, TikTok or Instagram.", "دُر حوله أو تجوّل في كل غرفة، واحفظ الفيديو لواتساب أو تيك توك أو إنستغرام."])}</p>
      <div className="grid lg:grid-cols-12 gap-6 lg:gap-8">
        <div className="lg:col-span-8 min-w-0"><Player home={shown} move={move} time={light} seconds={Number(length)} still={busy} /></div>
        <div className="lg:col-span-4 min-w-0 flex flex-col gap-4">
          <fieldset disabled={busy} className="flex flex-col gap-4 disabled:opacity-60">
            <div>
              <h3 className="mb-2 text-sm font-semibold text-ink">{t(["How it is filmed", "طريقة التصوير"])}</h3>
              <div className="flex flex-wrap gap-2">{filmMoves.map(([key, name, , best]) => <button key={key} type="button" aria-pressed={move === key} onClick={() => { setMove(key); setLength(String(best)); }} className={chip(move === key)}>{t(name)}</button>)}</div>
              <p className="mt-2 text-sm text-gray-700">{t(now[2])}</p>
            </div>
            {move !== "sun" && <SelectField label={["Light", "الإضاءة"]} value={light} options={times} onChange={setLight} />}
            <div className="grid grid-cols-2 gap-3">
              <SelectField label={["Shape", "الشكل"]} value={shape} options={shapes} onChange={setShape} />
              <SelectField label={["Length", "المدة"]} value={length} options={lengths} onChange={setLength} />
            </div>
            <TextField label={["Title in the video", "العنوان في الفيديو"]} placeholder={t(home.name)} maxLength={40} value={words} onChange={setWords} />
          </fieldset>
          {canRecord() ? <button type="button" disabled={busy} onClick={make} className={primaryButton}><FaVideo size={15} aria-hidden="true" /> {t(["Make the video", "أنشئ الفيديو"])}</button>
            : <p role="alert">{t(["This browser cannot record video. Please try the latest Chrome, Edge or Safari.", "لا يستطيع هذا المتصفح تسجيل الفيديو. جرّب أحدث إصدار من كروم أو إيدج أو سفاري."])}</p>}
          {busy && <div role="status"><p className="font-medium">{t([`Recording ${length} seconds. Keep this page open.`, `جارٍ تسجيل ${length} ثانية. أبقِ هذه الصفحة مفتوحة.`])}</p><div className="mt-2 h-2 rounded-full bg-gray-200 overflow-hidden"><div className="h-full bg-maroon" style={{ width: `${progress * 100}%` }} /></div></div>}
          {problem && <p role="alert" className="text-red-700">{t(["The video could not be made on this device.", "تعذر إنشاء الفيديو على هذا الجهاز."])}</p>}
        </div>
      </div>
      {videos.length > 0 && (
        <ul className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map((v, i) => {
            const file = `ehan-tech-home-${videos.length - i}.${v.extension}`;
            return (
              <li key={v.url}>
                <video src={v.url} controls loop muted playsInline className="w-full aspect-video object-contain rounded bg-ink" />
                <p className="mt-2 font-semibold text-ink">{t(v.name)}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button type="button" onClick={() => download(v.blob, file)} className={primaryButton}><FaDownload size={13} aria-hidden="true" /> {t(["Save", "حفظ"])}</button>
                  <ShareButton blob={v.blob} name={file} />
                  <button type="button" onClick={() => { URL.revokeObjectURL(v.url); setVideos((was) => was.filter((o) => o.url !== v.url)); }} aria-label={t(["Remove this video", "إزالة هذا الفيديو"])} className={`${plainButton} !px-3.5`}><FaTimes size={13} aria-hidden="true" /></button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};

export default HomeFilm;
