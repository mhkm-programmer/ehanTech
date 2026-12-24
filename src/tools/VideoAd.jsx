import { useEffect, useMemo, useRef, useState } from "react";
import { FaArrowDown, FaArrowUp, FaDownload, FaFilm, FaMagic, FaMicrophone, FaPlay, FaPlus, FaStop, FaTrashAlt, FaUpload, FaVolumeUp } from "react-icons/fa";
import { canRecordAd, drawAd, placeVoices, planAd, playAd, shapes } from "./adVideo";
import { adScript, aiVoiceOn, aiVoices, captionsFor, deviceVoice, sayOnDevice, speak, tune, tunes } from "./adVoice";
import { ctas } from "./adText";
import { palettesFor } from "./designs";
import { area } from "./textUi";
import { PictureButton, Slider, Tick } from "./controls";
import { FileButton, SelectField, ShareButton, download, photoToCanvas, plainButton, primaryButton } from "./ui";
import { isArabic, t } from "../i18n";

const MOST = 12; // pictures and clips in one ad
const LONGEST = 15; // seconds of one clip
const box = "rounded-lg border border-gray-200 bg-white p-4 flex flex-col gap-3";
const small = "w-10 h-10 shrink-0 inline-flex items-center justify-center rounded-md text-gray-600 hover:text-maroon disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon";
const languageNames = { ar: ["Arabic", "العربية"], en: ["English", "الإنجليزية"] };

let made = 0;
/** A chosen file as a part of the ad: { id, kind, media, url, seconds, length, words }. */
async function openClip(file) {
  const id = (made += 1);
  if (!file.type.startsWith("video/")) return { id, kind: "picture", media: await photoToCanvas(file, 1600), url: URL.createObjectURL(file), seconds: 3, words: "" };
  const url = URL.createObjectURL(file);
  const media = document.createElement("video");
  Object.assign(media, { src: url, playsInline: true, preload: "auto", crossOrigin: "anonymous" });
  await new Promise((resolve, reject) => {
    media.onloadeddata = resolve;
    media.onerror = () => reject(new Error("video"));
    setTimeout(() => reject(new Error("video")), 20000);
    media.load();
  });
  const length = Number.isFinite(media.duration) ? media.duration : LONGEST;
  return { id, kind: "video", media, url, length, start: 0, seconds: Math.min(length, 6), words: "" };
}

/** The words the voice says in one language, and the ways to get that voice. */
const Voice = ({ language, f, points, voice, onVoice, context }) => {
  const [typed, setTyped] = useState(null); // null: follow the product text
  const [name, setName] = useState(aiVoices[0][0]);
  const [state, setState] = useState(null); // "recording", "making", "saying"
  const [problem, setProblem] = useState(null);
  const recorder = useRef(null);
  const text = typed ?? adScript(f, points, language);
  const mine = t(languageNames[language]);

  useEffect(() => () => { recorder.current?.stop(); window.speechSynthesis?.cancel(); }, []);
  // Browsers load the list of device voices a moment after the page.
  const [, setListed] = useState(0);
  useEffect(() => {
    const listed = () => setListed((n) => n + 1);
    window.speechSynthesis?.addEventListener?.("voiceschanged", listed);
    return () => window.speechSynthesis?.removeEventListener?.("voiceschanged", listed);
  }, []);

  const take = async (work, trouble) => {
    setProblem(null);
    try { onVoice(await work()); } catch { setProblem(trouble); }
    setState(null);
  };
  const record = async () => {
    if (state === "recording") { recorder.current?.stop(); return; }
    setProblem(null);
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch {
      setProblem(["The microphone could not be used. Allow it in your browser, or add a sound file.", "تعذر استخدام الميكروفون. اسمح به في المتصفح أو أضف ملفاً صوتياً."]);
      return;
    }
    const parts = [];
    const r = new MediaRecorder(stream);
    r.ondataavailable = (e) => parts.push(e.data);
    r.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      recorder.current = null;
      take(async () => context().decodeAudioData(await new Blob(parts, { type: r.mimeType }).arrayBuffer()), ["The recording was empty. Please try again.", "التسجيل فارغ. حاول مرة أخرى."]);
    };
    recorder.current = r;
    r.start();
    setState("recording");
  };
  const makeAi = () => {
    setState("making");
    take(() => speak(text, name, context()), ["The AI voice did not answer. Try again in a minute, or record your own voice.", "لم يستجب الصوت الذكي. حاول بعد دقيقة أو سجّل صوتك."]);
  };
  const listen = () => {
    if (state === "saying") { window.speechSynthesis.cancel(); setState(null); return; }
    setState("saying");
    sayOnDevice(text, language, () => setState(null));
  };

  return (
    <fieldset className={box}>
      <legend className="sr-only">{t([`${languageNames[language][0]} voice`, `الصوت: ${languageNames[language][1]}`])}</legend>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold text-ink" aria-hidden="true">{t([`${languageNames[language][0]} voice`, `الصوت: ${languageNames[language][1]}`])}</p>
        {typed !== null && <button type="button" onClick={() => setTyped(null)} className="min-h-[40px] text-sm text-maroon underline underline-offset-2">{t(["Write it from the product text again", "اكتبه من نص المنتج مجدداً"])}</button>}
      </div>
      <textarea aria-label={`${t(["What the voice says", "ما يقوله الصوت"])}: ${mine}`} dir={language === "ar" ? "rtl" : "ltr"} lang={language} rows={4} value={text} onChange={(e) => setTyped(e.target.value)} className={`${area} !mt-0 leading-relaxed`} />
      {aiVoiceOn && (
        <div className="grid sm:grid-cols-[1fr_auto] gap-3 items-end">
          <SelectField label={["AI voice", "الصوت الذكي"]} value={name} options={aiVoices} onChange={setName} />
          <button type="button" disabled={state !== null || !text.trim()} onClick={makeAi} className={primaryButton}><FaMagic size={14} aria-hidden="true" /> {state === "making" ? t(["Making the voice…", "جارٍ إنشاء الصوت…"]) : t(["Make the AI voice", "أنشئ الصوت الذكي"])}</button>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={state === "making"} onClick={record} className={state === "recording" ? `${primaryButton} !bg-red-700` : plainButton}>
          {state === "recording" ? <FaStop size={13} aria-hidden="true" /> : <FaMicrophone size={14} aria-hidden="true" />} {state === "recording" ? t(["Stop recording", "أوقف التسجيل"]) : t(["Record my voice", "سجّل صوتي"])}
        </button>
        <FileButton accept="audio/*" onFile={(file) => take(async () => context().decodeAudioData(await file.arrayBuffer()), ["This sound file could not be opened. Use MP3, M4A or WAV.", "تعذر فتح الملف الصوتي. استخدم MP3 أو M4A أو WAV."])}><FaUpload size={13} aria-hidden="true" /> {t(["Add a sound file", "أضف ملفاً صوتياً"])}</FileButton>
        {deviceVoice(language) && <button type="button" disabled={!text.trim()} onClick={listen} className={plainButton}><FaVolumeUp size={14} aria-hidden="true" /> {state === "saying" ? t(["Stop", "إيقاف"]) : t(["Hear it read", "استمع للنص"])}</button>}
      </div>
      {problem && <p role="alert" className="text-red-700">{t(problem)}</p>}
      <p role="status" className={voice ? "flex flex-wrap items-center gap-3 font-medium text-green-800" : "sr-only"}>
        {voice && <>{t([`Voice added, ${voice.duration.toFixed(1)} seconds`, `أُضيف الصوت، ${voice.duration.toFixed(1)} ثانية`])} <button type="button" onClick={() => onVoice(null)} className="min-h-[40px] text-sm text-maroon underline underline-offset-2">{t(["Remove", "إزالة"])}</button></>}
      </p>
    </fieldset>
  );
};

/** Several pictures and clips joined into one ad with product text, voice and music. */
const VideoAd = ({ f }) => {
  const [clips, setClips] = useState([]);
  const [points, setPoints] = useState({ ar: "", en: "" });
  const [speech, setSpeech] = useState(isArabic ? "ar" : "both");
  const [voices, setVoices] = useState({ ar: null, en: null });
  const [shape, setShape] = useState("story");
  const [music, setMusic] = useState("bright");
  const [own, setOwn] = useState(null); // the visitor's own music
  const [fill, setFill] = useState(false);
  const [keep, setKeep] = useState(false);
  const [colour, setColour] = useState(0);
  const [logo, setLogo] = useState(null);
  const [busy, setBusy] = useState(null); // "opening", "playing", "recording"
  const [progress, setProgress] = useState(0);
  const [problem, setProblem] = useState(null);
  const [film, setFilm] = useState(null); // { blob, extension, url }
  const canvas = useRef(null);
  const sound = useRef(null);
  const running = useRef(null);
  const context = () => (sound.current ||= new AudioContext());

  const languages = speech === "none" ? [] : speech === "both" ? ["ar", "en"] : [speech];
  const spoken = languages.map((key) => voices[key]).filter(Boolean);
  const [, , W, H] = shapes.find(([key]) => key === shape);
  const palettes = palettesFor(`${f.what} ${f.offer}`);
  const look = useMemo(() => ({
    fill,
    logo,
    colours: palettes[colour % palettes.length],
    offer: f.offer.trim(),
    name: f.name.trim(),
    phone: f.phone.trim(),
    title: f.headline.trim() || f.what.trim() || t(["Your shop", "متجرك"]),
    cta: ctas.find(([key]) => key === f.cta)[1][speech === "ar" || (speech === "none" && isArabic) ? 1 : 0],
  }), [f, fill, logo, colour, palettes, speech]);
  const shown = useMemo(() => {
    const lines = { ar: captionsFor(points.ar), en: captionsFor(points.en) };
    const auto = (i) => {
      const pick = (key) => lines[key][i % lines[key].length];
      if (speech === "both") return [pick("ar"), pick("en")].filter(Boolean).join("\n");
      return pick(speech === "none" ? (isArabic ? "ar" : "en") : speech) || pick(speech === "ar" ? "en" : "ar") || (i === 0 ? f.headline.trim() || f.what.trim() : "");
    };
    return clips.map((clip, i) => ({ ...clip, auto: auto(i), caption: clip.words.trim() || auto(i) }));
  }, [clips, points, speech, f.headline, f.what]);
  const total = planAd(clips, placeVoices(spoken).until).total;

  // A still of the ad while nothing plays.
  useEffect(() => {
    if (busy === "playing" || busy === "recording" || !canvas.current) return undefined;
    let live = true;
    document.fonts.load('700 40px "Readex Pro"', "Aع").finally(() => {
      if (!live) return;
      const plan = planAd(shown, 0);
      drawAd(canvas.current, plan, look, shown.length ? 1.2 : plan.end + 1.6);
    });
    return () => { live = false; };
  }, [shown, look, busy, W, H]);
  const films = useRef(null);
  films.current = film;
  const parts = useRef(clips);
  parts.current = clips;
  useEffect(() => () => {
    running.current?.stop();
    sound.current?.close();
    sound.current = null;
    parts.current.forEach(({ url }) => URL.revokeObjectURL(url));
    if (films.current) URL.revokeObjectURL(films.current.url);
  }, []);
  // A finished film no longer matches once something changes.
  useEffect(() => { setFilm((old) => { if (old) URL.revokeObjectURL(old.url); return null; }); }, [shown, look, shape, music, own, keep, voices, speech]);

  const add = async (files) => {
    setBusy("opening");
    setProblem(null);
    const opened = await Promise.allSettled(files.slice(0, MOST - clips.length).map(openClip));
    const good = opened.filter((r) => r.status === "fulfilled").map((r) => r.value);
    setClips((now) => [...now, ...good]);
    if (good.length < opened.length) setProblem(["Some files could not be opened. Use JPG, PNG or WebP pictures and MP4 or MOV videos.", "تعذر فتح بعض الملفات. استخدم صور JPG أو PNG أو WebP وفيديو MP4 أو MOV."]);
    else if (files.length > MOST - clips.length) setProblem([`One ad holds up to ${MOST} pictures and videos.`, `يتسع الإعلان لـ ${MOST} صورة وفيديو.`]);
    setBusy(null);
  };
  const change = (id, more) => setClips((now) => now.map((clip) => (clip.id === id ? { ...clip, ...more } : clip)));
  const move = (i, by) => setClips((now) => { const next = [...now]; [next[i], next[i + by]] = [next[i + by], next[i]]; return next; });
  const remove = (clip) => { URL.revokeObjectURL(clip.url); setClips((now) => now.filter(({ id }) => id !== clip.id)); };

  const run = async (record) => {
    if (running.current) { running.current.stop(); return; }
    const ctx = context(); // made on the tap itself, or phones keep it silent
    ctx.resume();
    setProblem(null);
    setProgress(0);
    setBusy(record ? "recording" : "playing");
    try {
      const tone = music === "own" ? own : await tune(music);
      running.current = playAd({ canvas: canvas.current, clips: shown, look, record, onProgress: setProgress, sound: { ctx, voices: spoken, music: tone, keep } });
      const made = await running.current.done;
      if (made) setFilm({ ...made, url: URL.createObjectURL(made.blob) });
    } catch {
      setProblem(["The video could not be made on this device. Try fewer or shorter clips, or another browser.", "تعذر إنشاء الفيديو على هذا الجهاز. جرّب مقاطع أقل أو أقصر أو متصفحاً آخر."]);
    } finally {
      running.current = null;
      setBusy(null);
    }
  };
  const working = busy === "playing" || busy === "recording";
  const fileName = `video-ad-${shape}.${film?.extension}`;

  return (
    <div className="contents lg:flex flex-col gap-6">
      <div className="stay max-lg:-order-1 bg-white rounded-md p-2 lg:p-0 flex flex-col items-center gap-2">
        <div className="w-full max-w-[min(var(--wide),calc(36dvh*var(--shape)))] lg:max-w-[var(--wide)]" style={{ "--wide": `${H > W ? 280 : W > H ? 560 : 420}px`, "--shape": W / H }}>
          <canvas ref={canvas} width={W} height={H} role="img" aria-label={t(["Your video ad", "إعلان الفيديو"])} className="block w-full h-auto rounded-md shadow-sm bg-ink" />
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" disabled={!clips.length || busy === "opening" || busy === "recording"} onClick={() => run(false)} className={plainButton}>{busy === "playing" ? <FaStop size={13} aria-hidden="true" /> : <FaPlay size={13} aria-hidden="true" />} {busy === "playing" ? t(["Stop", "إيقاف"]) : t(["Play", "تشغيل"])}</button>
          {canRecordAd() && <button type="button" disabled={!clips.length || busy === "opening" || busy === "playing"} onClick={() => run(true)} className={primaryButton}>{busy === "recording" ? <FaStop size={13} aria-hidden="true" /> : <FaFilm size={14} aria-hidden="true" />} {busy === "recording" ? t([`Stop (${Math.round(progress * 100)}%)`, `إيقاف (${Math.round(progress * 100)}%)`]) : t([`Make the video (${Math.round(total)} s)`, `أنشئ الفيديو (${Math.round(total)} ث)`])}</button>}
        </div>
        {working && <div role="progressbar" aria-label={t(["Progress", "التقدم"])} aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100} className="w-full max-w-xs h-1.5 rounded bg-gray-200 overflow-hidden"><div className="h-full bg-maroon" style={{ width: `${progress * 100}%` }} /></div>}
        {busy === "recording" && <p className="text-sm text-gray-600 text-center">{t(["Keep this page open until it is done.", "أبقِ الصفحة مفتوحة حتى ينتهي."])}</p>}
      </div>
      {problem && <p role="alert" className="text-red-700">{t(problem)}</p>}
      {!canRecordAd() && <p role="alert" className="text-red-700">{t(["This browser can play the ad but not save it as a video. Open the page in Chrome, Edge or Safari.", "يمكن لهذا المتصفح تشغيل الإعلان دون حفظه. افتح الصفحة في كروم أو إيدج أو سفاري."])}</p>}
      {film && (
        <div role="status" className="rounded-lg border border-green-700 bg-green-50 p-4 flex flex-col gap-3">
          <p className="font-semibold text-green-900">{t(["Your video ad is ready", "إعلان الفيديو جاهز"])}</p>
          <video src={film.url} controls playsInline className="w-full max-h-[420px] rounded bg-ink" />
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => download(film.blob, fileName)} className={primaryButton}><FaDownload size={14} aria-hidden="true" /> {t(["Save the video", "حفظ الفيديو"])}</button>
            <ShareButton blob={film.blob} name={fileName} />
          </div>
          {film.extension === "webm" && <p className="text-sm text-gray-700">{t(["Saved as WebM. TikTok, YouTube and Facebook take it; for Instagram make it on a phone or in Safari to get MP4.", "يُحفظ بصيغة WebM ويقبله تيك توك ويوتيوب وفيسبوك. لإنستغرام أنشئه من الهاتف أو سفاري للحصول على MP4."])}</p>}
        </div>
      )}

      <div className={box}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-semibold text-ink">{t(["Pictures and videos", "الصور والفيديوهات"])}</p>
            <p className="text-sm text-gray-600">{t([`Choose several at once, up to ${MOST}. They play in this order.`, `اختر عدة ملفات معاً، حتى ${MOST}. تُعرض بهذا الترتيب.`])}</p>
          </div>
          {clips.length < MOST && <FileButton multiple accept="image/*,video/*" onFile={add} className={clips.length ? plainButton : primaryButton}><FaPlus size={13} aria-hidden="true" /> {busy === "opening" ? t(["Opening…", "جارٍ الفتح…"]) : t(["Add pictures and videos", "أضف صوراً وفيديوهات"])}</FileButton>}
        </div>
        <ol className="flex flex-col divide-y divide-gray-200">
          {shown.map((clip, i) => (
            <li key={clip.id} className="py-3 grid grid-cols-[72px_minmax(0,1fr)] gap-3">
              {clip.kind === "video"
                ? <video src={clip.url} muted playsInline preload="metadata" aria-label={t([`Video ${i + 1}`, `فيديو ${i + 1}`])} className="w-[72px] h-[72px] object-cover rounded bg-ink" />
                : <img src={clip.url} alt={t([`Picture ${i + 1}`, `صورة ${i + 1}`])} className="w-[72px] h-[72px] object-cover rounded bg-limestone" />}
              <div className="min-w-0 flex flex-col gap-2">
                <div className="flex items-center gap-1">
                  <input type="text" dir="auto" value={clip.words} maxLength={90} onChange={(e) => change(clip.id, { words: e.target.value })} placeholder={clip.auto.replace("\n", " / ") || t(["Words on it (optional)", "كلمات عليها (اختياري)"])} aria-label={t([`Words on number ${i + 1}`, `كلمات على رقم ${i + 1}`])} className={`${area} !mt-0 min-w-0 flex-1`} />
                  <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label={t([`Move ${i + 1} earlier`, `قدّم ${i + 1}`])} className={small}><FaArrowUp size={12} /></button>
                  <button type="button" disabled={i === shown.length - 1} onClick={() => move(i, 1)} aria-label={t([`Move ${i + 1} later`, `أخّر ${i + 1}`])} className={small}><FaArrowDown size={12} /></button>
                  <button type="button" onClick={() => remove(clip)} aria-label={t([`Delete ${i + 1}`, `احذف ${i + 1}`])} className={small}><FaTrashAlt size={12} /></button>
                </div>
                <div className={clip.kind === "video" && clip.length > 2 ? "grid grid-cols-2 gap-3" : ""}>
                  <Slider label={[`Shown for ${clip.seconds.toFixed(1)} s`, `مدة العرض ${clip.seconds.toFixed(1)} ث`]} min={1} max={clip.kind === "video" ? Math.max(1, Math.min(LONGEST, clip.length - clip.start)) : 8} step={0.5} value={clip.seconds} onChange={(seconds) => change(clip.id, { seconds })} />
                  {clip.kind === "video" && clip.length > 2 && <Slider label={[`Starts at ${clip.start.toFixed(1)} s`, `يبدأ من ${clip.start.toFixed(1)} ث`]} min={0} max={clip.length - 1} step={0.5} value={clip.start} onChange={(start) => change(clip.id, { start, seconds: Math.min(clip.seconds, clip.length - start) })} />}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className={box}>
        <SelectField label={["Voice and words in", "لغة الصوت والكلمات"]} value={speech} options={[["ar", languageNames.ar], ["en", languageNames.en], ["both", ["Arabic, then English", "العربية ثم الإنجليزية"]], ["none", ["No voice", "بدون صوت"]]]} onChange={setSpeech} />
        <div className="grid sm:grid-cols-2 gap-4">
          {["ar", "en"].filter((key) => speech === "both" || speech === "none" || speech === key).map((key) => (
            <label key={key} className="block text-sm font-medium text-gray-700">
              {t([`Product text in ${languageNames[key][0]}, one point per line`, `نص المنتج (${languageNames[key][1]})، نقطة في كل سطر`])}
              <textarea dir={key === "ar" ? "rtl" : "ltr"} lang={key} rows={4} value={points[key]} onChange={(e) => setPoints({ ...points, [key]: e.target.value })} placeholder={key === "ar" ? "جلد طبيعي\nتوصيل داخل الدوحة" : "Real leather\nDelivery in Doha"} className={`${area} leading-relaxed`} />
            </label>
          ))}
        </div>
        <p className="text-sm text-gray-600">{t(["Each line appears on the next picture, and the voice reads them all with your offer, shop name and phone.", "يظهر كل سطر على صورة، ويقرأها الصوت كلها مع العرض واسم المحل والهاتف."])}</p>
      </div>
      {languages.map((key) => <Voice key={key} language={key} f={f} points={points[key]} voice={voices[key]} onVoice={(buffer) => setVoices((now) => ({ ...now, [key]: buffer }))} context={context} />)}

      <div className={box}>
        <div className="grid sm:grid-cols-2 gap-4 items-end">
          <SelectField label={["Shape", "الشكل"]} value={shape} options={shapes.map(([key, label]) => [key, label])} onChange={setShape} />
          <SelectField label={["Music", "الموسيقى"]} value={music} options={[...tunes, ...(own ? [["own", ["My music", "موسيقاي"]]] : [])]} onChange={setMusic} />
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => setColour(colour + 1)} className={plainButton}>{t(["Other colours", "ألوان أخرى"])}</button>
          <PictureButton max={600} onPicture={setLogo}>{logo ? t(["Change logo", "تغيير الشعار"]) : t(["Add your logo", "أضف شعارك"])}</PictureButton>
          <FileButton accept="audio/*" onFile={async (file) => {
            try { setOwn(await context().decodeAudioData(await file.arrayBuffer())); setMusic("own"); setProblem(null); } catch { setProblem(["This sound file could not be opened. Use MP3, M4A or WAV.", "تعذر فتح الملف الصوتي. استخدم MP3 أو M4A أو WAV."]); }
          }}><FaUpload size={13} aria-hidden="true" /> {t(["My own music", "موسيقى من جهازي"])}</FileButton>
        </div>
        <div className="flex flex-wrap gap-x-6">
          <Tick label={["Fill the frame (crops the edges)", "ملء الإطار (يقص الأطراف)"]} checked={fill} onChange={setFill} />
          {clips.some(({ kind }) => kind === "video") && <Tick label={["Keep the sound of my videos", "الإبقاء على صوت الفيديو"]} checked={keep} onChange={setKeep} />}
        </div>
        <p className="text-sm text-gray-600">{t(["Your pictures and videos stay on this device. Use only music, pictures and voices you have the right to use.", "تبقى صورك وفيديوهاتك على جهازك. استخدم فقط الموسيقى والصور والأصوات التي تملك حق استخدامها."])}{aiVoiceOn && ` ${t(["For the AI voice, the text is sent to Google to be read.", "للصوت الذكي يُرسل النص إلى جوجل لقراءته."])}`}</p>
      </div>
    </div>
  );
};

export default VideoAd;
