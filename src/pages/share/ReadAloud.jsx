import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { FaPause, FaPlay, FaStepBackward, FaStepForward, FaTimes } from "react-icons/fa";
import { calm } from "../../calm";
import { lang, t } from "../../i18n";

const parts = "h1,h2,h3,h4,p,li,dt,dd,figcaption,legend,label,summary,td,th";
/** The pieces of text on the page in reading order: the smallest blocks that can be seen. */
const blocksOf = () =>
  [...(document.getElementById("main")?.querySelectorAll(parts) || [])].filter(
    (el) => !el.querySelector(parts) && !el.closest("[aria-hidden=true],[hidden]") && el.getClientRects().length && el.innerText?.trim(),
  );
// Long texts are cut at sentences: some browsers stop speaking after about 15 seconds.
const sentences = (text) => text.replace(/\s+/g, " ").trim().match(/.{1,180}(?:[.!?؟،,;:]|\s|$)|\S+/g) || [];
const button = "w-11 h-11 rounded-md flex items-center justify-center hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon";

/** Reads the page with the device's own voice and marks what is being read. Starts on the "ehan-read" event. */
const ReadAloud = () => {
  const [state, setState] = useState("off"); // off, reading, paused, silent (no voice)
  const place = useRef({ blocks: [], at: 0, run: 0 });
  const { pathname } = useLocation();

  const unmark = () => document.querySelectorAll(".being-read").forEach((el) => el.classList.remove("being-read"));
  const stop = useCallback(() => {
    place.current.run += 1;
    window.speechSynthesis?.cancel();
    unmark();
    setState("off");
  }, []);

  const readFrom = useCallback((at) => {
    const p = place.current;
    const run = (p.run += 1);
    window.speechSynthesis.cancel();
    unmark();
    const block = p.blocks[at];
    if (!block) { setState("off"); return; }
    p.at = at;
    setState("reading");
    block.classList.add("being-read");
    block.scrollIntoView({ block: "center", behavior: calm() ? "auto" : "smooth" });
    const voice = window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith(lang));
    const pieces = sentences(block.innerText);
    pieces.forEach((text, i) => {
      const say = new SpeechSynthesisUtterance(text);
      say.lang = lang === "ar" ? "ar-SA" : "en-GB";
      if (voice) say.voice = voice;
      say.onerror = (e) => { if (p.run === run && !["interrupted", "canceled"].includes(e.error)) setState("silent"); };
      if (i === pieces.length - 1) say.onend = () => { if (p.run === run) readFrom(at + 1); };
      window.speechSynthesis.speak(say);
    });
  }, []);

  useEffect(() => {
    const start = () => {
      if (!window.speechSynthesis) { setState("silent"); return; }
      place.current.blocks = blocksOf();
      readFrom(0);
    };
    window.addEventListener("ehan-read", start);
    return () => window.removeEventListener("ehan-read", start);
  }, [readFrom]);
  useEffect(() => stop, [pathname, stop]);

  if (state === "off") return null;
  const pause = () => { place.current.run += 1; window.speechSynthesis.cancel(); setState("paused"); };
  return (
    <div role="region" aria-label={t(["Reading the page aloud", "قراءة الصفحة بصوت"])} className="fixed bottom-20 md:bottom-6 inset-x-3 md:inset-x-auto md:start-6 z-[60] max-w-sm mx-auto rounded-lg bg-white text-gray-900 border border-gray-300 shadow-2xl p-2 flex items-center gap-1">
      {state === "silent" ? (
        <p role="alert" className="flex-1 px-2 text-sm">{t(["This device has no voice for this language. Add one in its speech settings.", "لا يوجد صوت لهذه اللغة على جهازك. أضفه من إعدادات النطق."])}</p>
      ) : (
        <>
          <button type="button" aria-label={t(["Back", "السابق"])} onClick={() => readFrom(Math.max(0, place.current.at - 1))} className={button}><FaStepBackward size={14} className="rtl:rotate-180" aria-hidden="true" /></button>
          <button type="button" aria-label={state === "reading" ? t(["Pause", "إيقاف مؤقت"]) : t(["Go on", "متابعة"])} onClick={() => (state === "reading" ? pause() : readFrom(place.current.at))} className={button}>{state === "reading" ? <FaPause size={15} aria-hidden="true" /> : <FaPlay size={15} aria-hidden="true" />}</button>
          <button type="button" aria-label={t(["Next", "التالي"])} onClick={() => readFrom(place.current.at + 1)} className={button}><FaStepForward size={14} className="rtl:rotate-180" aria-hidden="true" /></button>
          <span className="flex-1 px-2 text-sm font-medium">{state === "reading" ? t(["Reading aloud", "جارٍ القراءة"]) : t(["Paused", "متوقف مؤقتاً"])}</span>
        </>
      )}
      <button type="button" aria-label={t(["Stop reading", "إيقاف القراءة"])} onClick={stop} className={button}><FaTimes size={16} aria-hidden="true" /></button>
    </div>
  );
};

export default ReadAloud;
