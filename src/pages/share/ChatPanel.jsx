import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FaPaperPlane, FaTimes, FaWhatsapp } from "react-icons/fa";
import { faqs } from "../../data/faqs";
import { site } from "../../data/site";
import { t } from "../../i18n";

const KEEP = "ehan-chat";

/** True during opening hours in Doha: Saturday to Thursday, 8 AM to 6 PM. */
const isOpen = () => {
  const now = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Qatar", weekday: "short", hour: "numeric", hourCycle: "h23" }).formatToParts(new Date());
  const part = (type) => now.find((p) => p.type === type).value;
  return part("weekday") !== "Fri" && Number(part("hour")) >= 8 && Number(part("hour")) < 18;
};

/** Common questions the FAQ page does not answer: [words, answer, page, page name]. */
const extra = [
  ["price prices cost costs quote quotation rate how much سعر أسعار تكلفة عرض كم بكم", ["Prices depend on the size and material. Send us the details in WhatsApp, or fill in the quotation form.", "تعتمد الأسعار على المقاس والخامة. أرسل التفاصيل عبر واتساب أو املأ نموذج عرض السعر."], "/get-quotation-qatar", ["Get a quotation", "اطلب عرض سعر"]],
  ["address location where shop office map visit عنوان موقع أين وين محل مكتب خريطة", [`We are at ${site.address.street}, Doha.`, "نحن في محل 304، سوق الحراج، مبنى 30، شارع 850، منطقة 26، النجمة، الدوحة."]],
  ["open opening hours time timing friday closed today دوام ساعات مفتوح مغلق الجمعة وقت أوقات", ["We are open Saturday to Thursday, 8 AM to 6 PM. Friday is closed.", "نعمل من السبت إلى الخميس، من 8 صباحاً إلى 6 مساءً. الجمعة مغلق."]],
  ["passport visa photo photos picture studio جواز تأشيرة صورة صور استوديو", ["You can make passport and visa photos on this site, or order prints from us.", "يمكنك تجهيز صور الجواز والتأشيرة في هذا الموقع أو طلب طباعتها منا."], "/passport-photo-maker-qatar", ["Passport photo maker", "صانع صور الجواز"]],
  ["print printing card cards stamp banner sticker bill book design طباعة كروت بطاقات ختم بنر ملصق دفتر تصميم", ["Choose a printed product, design it on screen and send us the order.", "اختر المنتج المطبوع وصممه على الشاشة ثم أرسل لنا الطلب."], "/printing-services-qatar", ["Design and order", "صمّم واطلب"]],
];
const questions = [
  ["How much does it cost?", "كم السعر؟"], ["Where are you?", "أين موقعكم؟"], ["When are you open?", "ما ساعات الدوام؟"], ["I want something printed", "أريد طباعة"],
];

const small = new Set("the and for you your are can what with that this have want need how does from them they will about into please هل في من على إلى عن ما هو هي أن لكم انا أنا".split(" "));
// Arabic words are compared without "the", "and" or "with" in front, and with one form of alef.
const bare = (w) => w.replace(/[أإآ]/g, "ا").replace(/^(وال|بال|لل|ال)(?=..)/, "");
const wordsOf = (text) => text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 2 && !small.has(w)).map(bare);
const arabic = (text) => /[\u0600-\u06FF]/.test(text);
const alike = (a, b) => a === b || (Math.min(a.length, b.length) > 3 && a.slice(0, 5) === b.slice(0, 5));

/** The ready answer that fits a question best, or null: { text, to, page }. */
const answerTo = (question) => {
  const asked = [...new Set(wordsOf(question))];
  const score = (text) => { const has = wordsOf(text); return asked.filter((w) => has.some((h) => alike(w, h))).length; };
  let best = [0, null];
  for (const [words, text, to, page] of extra) {
    const n = score(words) * 1.5;
    if (n > best[0]) best = [n, { text, to, page }];
  }
  for (const { topic, items } of faqs)
    for (const { q, a } of items) {
      const n = score(q.join(" ")) + score(topic.join(" ")) * 0.5;
      if (n > best[0]) best = [n, { text: a }];
    }
  return best[0] >= 1.5 ? best[1] : null;
};

const kept = () => {
  try {
    return JSON.parse(sessionStorage.getItem(KEEP)) || {};
  } catch {
    return {};
  }
};

/**
 * The chat window. Common questions get a ready answer here; everything the visitor
 * wrote then goes to the company's WhatsApp, where a person replies.
 */
const ChatPanel = ({ onClose }) => {
  const [log, setLog] = useState(() => kept().log || []); // { me, text } or { text, to, page, ar }
  const [name, setName] = useState(() => kept().name || "");
  const [text, setText] = useState("");
  const [open] = useState(isOpen);
  const list = useRef(null);
  const field = useRef(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(KEEP, JSON.stringify({ log: log.slice(-40), name }));
    } catch {
      // Private windows may refuse; the chat still works until the page closes.
    }
  }, [log, name]);
  useEffect(() => { list.current.scrollTop = list.current.scrollHeight; }, [log]);
  useEffect(() => {
    // On phones the keyboard would hide the greeting, so only larger screens start typing at once.
    if (window.matchMedia("(min-width: 768px)").matches) field.current.focus();
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const send = (words) => {
    const said = words.trim();
    if (!said) return;
    const found = answerTo(said);
    setLog((now) => [...now, { me: true, text: said }, { ...(found || { text: ["Our team can answer that. Tap the green button to send it to us in WhatsApp.", "يستطيع فريقنا الإجابة عن ذلك. اضغط الزر الأخضر لإرساله إلينا عبر واتساب."] }), ar: arabic(said) }]);
    setText("");
  };
  const mine = [...log.filter((l) => l.me).map((l) => l.text), text.trim()].filter(Boolean);
  const message = [
    t([`Hello ${site.shortName},`, "مرحباً إيهان تيك،"]),
    name.trim() && t([`My name is ${name.trim()}.`, `اسمي ${name.trim()}.`]),
    ...mine,
    `${t(["Page", "الصفحة"])}: ${window.location.origin}${window.location.pathname}`,
  ].filter(Boolean).join("\n");
  const bubble = "max-w-[85%] px-3.5 py-2.5 rounded-lg text-[15px] leading-relaxed whitespace-pre-line break-words";

  return (
    <section role="dialog" aria-label={t(["Chat with us", "تحدث معنا"])} className="fixed z-[60] inset-x-0 bottom-0 md:inset-x-auto md:end-6 md:bottom-6 h-[min(85dvh,620px)] md:w-[380px] flex flex-col bg-white rounded-t-lg md:rounded-lg shadow-2xl ring-1 ring-black/10 overflow-hidden">
      <header className="bg-maroon-deep text-white ps-4 pe-2 py-3 flex items-center gap-3">
        <img src={site.logo} alt="" className="w-10 h-10 rounded-md bg-white" />
        <div className="min-w-0 flex-1">
          <h2 className="font-bold leading-tight">{t([site.shortName, "إيهان تيك"])}</h2>
          <p className="text-sm text-white/85 flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full shrink-0 ${open ? "bg-[#4ADE80]" : "bg-gray-400"}`} aria-hidden="true" />
            {open ? t(["Open now", "مفتوح الآن"]) : t(["Closed now, open Sat to Thu, 8 AM to 6 PM", "مغلق الآن، نعمل من السبت إلى الخميس 8 ص - 6 م"])}
          </p>
        </div>
        <button type="button" onClick={onClose} aria-label={t(["Close the chat", "إغلاق المحادثة"])} className="w-11 h-11 shrink-0 flex items-center justify-center rounded-md hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"><FaTimes size={16} aria-hidden="true" /></button>
      </header>

      <div ref={list} role="log" aria-live="polite" className="flex-1 min-h-0 overflow-y-auto overscroll-contain bg-limestone p-4 flex flex-col gap-2.5">
        <p className={`${bubble} self-start bg-white text-ink`}>{t(["Hello! Ask a question here. Common ones are answered straight away, and our team replies to the rest in WhatsApp.", "مرحباً! اكتب سؤالك هنا. نجيب عن الأسئلة الشائعة فوراً، ويرد فريقنا على الباقي عبر واتساب."])}</p>
        {log.map((l, i) => (
          <div key={i} className={`${bubble} ${l.me ? "self-end bg-maroon text-white" : "self-start bg-white text-ink"}`}>
            <span dir="auto">{l.me ? l.text : l.text[l.ar ? 1 : 0]}</span>
            {l.to && <Link to={l.to} onClick={onClose} className="block mt-1.5 font-semibold text-maroon underline underline-offset-4">{l.page[l.ar ? 1 : 0]}</Link>}
          </div>
        ))}
        {!log.length && (
          <div className="flex flex-wrap gap-2 mt-1">
            {questions.map((q) => <button key={q[0]} type="button" onClick={() => send(t(q))} className="min-h-[40px] px-3.5 rounded-full bg-white border border-maroon/40 text-sm font-medium text-maroon hover:bg-maroon hover:text-white transition-colors">{t(q)}</button>)}
          </div>
        )}
      </div>

      <div className="border-t border-gray-200 p-3 flex flex-col gap-2.5">
        <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex items-end gap-2">
          <textarea ref={field} rows={1} dir="auto" value={text} maxLength={1000} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(text); } }} aria-label={t(["Your message", "رسالتك"])} placeholder={t(["Write a message", "اكتب رسالة"])} className="flex-1 min-w-0 min-h-[44px] max-h-32 [field-sizing:content] resize-none px-3 py-[9px] leading-6 rounded-md border border-gray-300 text-base text-ink focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20" />
          <button type="submit" disabled={!text.trim()} aria-label={t(["Ask", "اسأل"])} className="w-11 h-11 shrink-0 flex items-center justify-center rounded-md bg-maroon text-white disabled:opacity-40"><FaPaperPlane size={15} className="rtl:-scale-x-100" aria-hidden="true" /></button>
        </form>
        {mine.length > 0 && <input value={name} maxLength={60} dir="auto" autoComplete="name" onChange={(e) => setName(e.target.value)} aria-label={t(["Your name (optional)", "اسمك (اختياري)"])} placeholder={t(["Your name (optional)", "اسمك (اختياري)"])} className="h-11 px-3 rounded-md border border-gray-300 text-base text-ink focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20" />}
        <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className="min-h-[46px] flex items-center justify-center gap-2 rounded-md bg-[#157A3C] text-white font-semibold hover:bg-[#11642F]"><FaWhatsapp size={19} aria-hidden="true" /> {mine.length ? t(["Send to our team in WhatsApp", "أرسلها إلى فريقنا عبر واتساب"]) : t(["Talk to our team in WhatsApp", "تحدث مع فريقنا عبر واتساب"])}</a>
      </div>
    </section>
  );
};

export default ChatPanel;
