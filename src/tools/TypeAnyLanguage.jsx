import { useEffect, useRef, useState } from "react";
import { FaBackspace, FaMicrophone, FaStop, FaTrash, FaVolumeUp, FaWhatsapp } from "react-icons/fa";
import { typingLanguages } from "./keyboards";
import { Box, CopyButton } from "./textUi";
import { SelectField, plainButton, remember } from "./ui";
import { isArabic, t } from "../i18n";

const Speech = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
const problems = {
  "not-allowed": ["The microphone is blocked. Allow it in the browser and try again.", "الميكروفون محظور. اسمح به في المتصفح ثم حاول مجدداً."],
  "language-not-supported": ["This browser cannot hear that language yet.", "لا يدعم هذا المتصفح الإملاء بهذه اللغة بعد."],
  network: ["Voice typing needs an internet connection.", "يحتاج الإملاء الصوتي إلى اتصال بالإنترنت."],
};

/** Typing in 20 languages: letters to tap, voice typing and reading aloud. */
const TypeAnyLanguage = () => {
  const [code, setCode] = useState(() => remember.get("typing", isArabic ? "ar" : "hi"));
  const [text, setText] = useState("");
  const [hearing, setHearing] = useState(false);
  const [problem, setProblem] = useState(null);
  const box = useRef(null);
  const ear = useRef(null);
  const [, , speech, letters] = typingLanguages.find(([c]) => c === code) || typingLanguages[0];
  useEffect(() => { remember.set("typing", code); }, [code]);
  useEffect(() => () => { ear.current?.abort(); window.speechSynthesis?.cancel(); }, []);

  /** Puts letters where the cursor is; "" takes one letter away. */
  const put = (letter) => {
    const el = box.current;
    const [from, to] = [el.selectionStart, el.selectionEnd];
    const before = letter || from !== to ? text.slice(0, from) : [...text.slice(0, from)].slice(0, -1).join("");
    setText(before + letter + text.slice(to));
    const place = before.length + letter.length;
    requestAnimationFrame(() => el.setSelectionRange(place, place));
  };
  const listen = () => {
    if (hearing) return ear.current.stop();
    const hear = new Speech();
    Object.assign(hear, { lang: speech, continuous: true, interimResults: false });
    hear.onresult = (e) => {
      const said = [...e.results].slice(e.resultIndex).filter((r) => r.isFinal).map((r) => r[0].transcript.trim()).join(" ");
      if (said) setText((now) => (now && !/\s$/.test(now) ? `${now} ${said}` : now + said));
    };
    hear.onerror = (e) => { if (e.error !== "no-speech" && e.error !== "aborted") setProblem(problems[e.error] || ["Voice typing did not work. Please try again.", "لم يعمل الإملاء الصوتي. حاول مجدداً."]); };
    hear.onend = () => setHearing(false);
    ear.current = hear;
    setProblem(null);
    try { hear.start(); setHearing(true); } catch { setHearing(false); }
  };
  const read = () => {
    window.speechSynthesis.cancel();
    const voice = window.speechSynthesis.getVoices().find((v) => v.lang.replace("_", "-").startsWith(speech.split("-")[0]));
    setProblem(voice ? null : ["This device has no voice for that language. You can add one in its settings.", "لا يوجد على هذا الجهاز صوت لهذه اللغة. يمكنك إضافته من الإعدادات."]);
    if (voice) window.speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(text), { voice, lang: voice.lang }));
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="grid sm:grid-cols-2 gap-4 items-end">
        <SelectField label={["Type in", "اكتب بلغة"]} value={code} options={typingLanguages.map(([c, name]) => [c, name])} onChange={(v) => { ear.current?.abort(); setCode(v); setProblem(null); }} />
        {Speech && (
          <button type="button" aria-pressed={hearing} onClick={listen} className={`${plainButton} ${hearing ? "!bg-maroon !border-maroon !text-white" : ""}`}>
            {hearing ? <FaStop size={13} aria-hidden="true" /> : <FaMicrophone size={15} aria-hidden="true" />} {hearing ? t(["Listening. Tap to stop", "أستمع. اضغط للإيقاف"]) : t(["Speak and it types", "تحدث وسيُكتب"])}
          </button>
        )}
      </div>
      {problem && <p role="alert" className="text-red-700">{t(problem)}</p>}
      <Box boxRef={box} label={["Your text", "النص"]} value={text} onChange={setText} rows={6} />
      {letters && (
        <div role="group" aria-label={t(["Letters", "الحروف"])} dir={["ar", "ur", "fa"].includes(code) ? "rtl" : "ltr"} lang={code} className="flex flex-col gap-1.5 rounded-lg bg-limestone p-3">
          {letters.map((row, i) => (
            <div key={i} className="flex flex-wrap gap-1.5">
              {row.map((letter) => (
                // Marks are shown on a dotted circle, as they join the letter before them.
                <button key={letter} type="button" onPointerDown={(e) => e.preventDefault()} onClick={() => put(letter)} style={{ fontFamily: "system-ui, sans-serif" }} className="min-w-[2.6rem] h-11 px-2 rounded-md bg-white border border-gray-300 text-xl text-ink hover:border-maroon active:bg-maroon active:text-white">{/^\p{M}/u.test(letter) ? `◌${letter}` : letter}</button>
              ))}
            </div>
          ))}
          <div className="flex gap-1.5">
            <button type="button" onPointerDown={(e) => e.preventDefault()} onClick={() => put(" ")} className="flex-1 h-11 rounded-md bg-white border border-gray-300 text-sm text-gray-700">{t(["Space", "مسافة"])}</button>
            <button type="button" onPointerDown={(e) => e.preventDefault()} onClick={() => put("\n")} className="px-4 h-11 rounded-md bg-white border border-gray-300 text-sm text-gray-700">{t(["New line", "سطر جديد"])}</button>
            <button type="button" aria-label={t(["Delete a letter", "حذف حرف"])} onPointerDown={(e) => e.preventDefault()} onClick={() => put("")} className="px-4 h-11 rounded-md bg-white border border-gray-300 text-gray-700"><FaBackspace size={18} aria-hidden="true" /></button>
          </div>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <CopyButton text={text} />
        <button type="button" disabled={!text.trim()} onClick={read} className={plainButton}><FaVolumeUp size={15} aria-hidden="true" /> {t(["Read it aloud", "اقرأ بصوت عالٍ"])}</button>
        <a href={text.trim() ? `https://wa.me/?text=${encodeURIComponent(text)}` : undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!text.trim()} className={`${plainButton} ${text.trim() ? "" : "opacity-40 pointer-events-none"}`}><FaWhatsapp size={17} aria-hidden="true" /> {t(["Send in WhatsApp", "أرسل عبر واتساب"])}</a>
        <button type="button" disabled={!text} onClick={() => setText("")} className={plainButton}><FaTrash size={13} aria-hidden="true" /> {t(["Clear", "مسح"])}</button>
      </div>
      {Speech && <p className="text-sm text-gray-600">{t(["What you type stays on your device. Voice typing uses your browser's own service, which may send the sound to its maker, such as Google or Apple.", "ما تكتبه يبقى على جهازك. يستخدم الإملاء الصوتي خدمة المتصفح التي قد ترسل الصوت إلى الشركة المصنعة مثل جوجل أو أبل."])}</p>}
    </div>
  );
};

export default TypeAnyLanguage;
