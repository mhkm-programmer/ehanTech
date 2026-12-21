import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaExternalLinkAlt } from "react-icons/fa";
import { convertDigits, digitNames, fromHijri, hijriMonths, spellArabic, toHijri, translateLink } from "./language";
import { currencies, inWords } from "./documents";
import { Box, CopyButton, area, tab } from "./textUi";
import { SelectField, plainButton } from "./ui";
import { t } from "../i18n";

// The language converter: digits, amounts in words, Arabic names in English
// letters, Hijri dates and a quick way to translate. Nothing leaves the device
// except text sent to Google Translate when the visitor presses that button.

const Result = ({ label, value, dir = "auto" }) => (
  <div className="rounded-md border border-gray-200 bg-white p-4">
    <p className="text-sm font-medium text-gray-600">{t(label)}</p>
    <p dir={dir} className="mt-1 text-xl font-semibold text-ink break-words">{value || "—"}</p>
    <div className="mt-3"><CopyButton text={value} /></div>
  </div>
);

const Digits = () => {
  const [text, setText] = useState("");
  return (
    <div className="flex flex-col gap-5">
      <Box label={["Type or paste text with numbers", "اكتب أو الصق نصاً فيه أرقام"]} value={text} onChange={setText} rows={4} />
      <div className="grid md:grid-cols-3 gap-4">
        {digitNames.map(([key, label]) => <Result key={key} label={label} value={convertDigits(text, key)} />)}
      </div>
    </div>
  );
};

const Amount = () => {
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("QAR");
  const n = Number(String(convertDigits(amount, "en")).replace(/[^\d.]/g, ""));
  const ok = amount.trim() && Number.isFinite(n) && n < 1e12;
  return (
    <div className="flex flex-col gap-5">
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="block text-sm font-medium text-gray-700">
          {t(["Amount", "المبلغ"])}
          <input type="text" inputMode="decimal" dir="ltr" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="1250.50" className={area} />
        </label>
        <SelectField label={["Currency", "العملة"]} value={currency} options={currencies} onChange={setCurrency} />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <Result label={["In English words", "بالكلمات الإنجليزية"]} value={ok ? inWords(n, currency, "en") : ""} dir="ltr" />
        <Result label={["In Arabic words", "بالكلمات العربية"]} value={ok ? inWords(n, currency, "ar") : ""} dir="rtl" />
      </div>
      <p className="text-sm text-gray-600">{t(["For cheques, invoices and receipts. The invoice maker writes this for you too.", "للشيكات والفواتير والسندات. صانع الفواتير يكتبها لك أيضاً."])} <Link to="/quotation-invoice-receipt-maker-qatar" className="text-maroon underline underline-offset-4">{t(["Make an invoice", "أنشئ فاتورة"])}</Link></p>
    </div>
  );
};

const Names = () => {
  const [text, setText] = useState("");
  return (
    <div className="flex flex-col gap-5">
      <Box label={["Arabic name or words", "الاسم أو الكلمات بالعربية"]} value={text} onChange={setText} rows={3} dir="rtl" />
      <Result label={["In English letters", "بالأحرف الإنجليزية"]} value={spellArabic(text)} dir="ltr" />
      <p className="text-sm text-gray-600">{t(["A suggested spelling. For official papers, always copy the spelling on the passport or Qatar ID.", "تهجئة مقترحة. في الأوراق الرسمية انسخ دائماً التهجئة الموجودة في جواز السفر أو البطاقة الشخصية."])}</p>
    </div>
  );
};

const Dates = () => {
  const today = new Date().toISOString().slice(0, 10);
  const [greg, setGreg] = useState(today);
  const h = greg ? toHijri(greg) : null;
  const [hd, setHd] = useState({ day: "", month: "1", year: "" });
  const back = fromHijri(Number(convertDigits(hd.day, "en")), Number(hd.month), Number(convertDigits(hd.year, "en")));
  const long = (iso, lang) => new Date(`${iso}T00:00:00Z`).toLocaleDateString(lang === "ar" ? "ar-QA" : "en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <div className="flex flex-col gap-4">
        <h3 className="text-lg font-semibold text-ink">{t(["Gregorian to Hijri", "من الميلادي إلى الهجري"])}</h3>
        <label className="block text-sm font-medium text-gray-700">
          {t(["Date", "التاريخ"])}
          <input type="date" value={greg} onChange={(e) => setGreg(e.target.value)} className={area} />
        </label>
        <Result label={["Hijri date (Umm al-Qura)", "التاريخ الهجري (أم القرى)"]} value={h ? `${h.day} ${t(hijriMonths[h.month - 1])} ${h.year}` : ""} />
      </div>
      <div className="flex flex-col gap-4">
        <h3 className="text-lg font-semibold text-ink">{t(["Hijri to Gregorian", "من الهجري إلى الميلادي"])}</h3>
        <div className="grid grid-cols-3 gap-3">
          <label className="block text-sm font-medium text-gray-700">{t(["Day", "اليوم"])}<input inputMode="numeric" dir="ltr" value={hd.day} onChange={(e) => setHd({ ...hd, day: e.target.value })} className={area} /></label>
          <SelectField label={["Month", "الشهر"]} value={hd.month} options={hijriMonths.map((m, i) => [String(i + 1), m])} onChange={(month) => setHd({ ...hd, month })} />
          <label className="block text-sm font-medium text-gray-700">{t(["Year", "السنة"])}<input inputMode="numeric" dir="ltr" placeholder="1447" value={hd.year} onChange={(e) => setHd({ ...hd, year: e.target.value })} className={area} /></label>
        </div>
        <Result label={["Gregorian date", "التاريخ الميلادي"]} value={back ? long(back, t(["en", "ar"])) : ""} />
      </div>
      <p className="lg:col-span-2 text-sm text-gray-600">{t(["Hijri dates follow the Umm al-Qura calendar and can differ by a day from the moon sighting.", "التواريخ الهجرية حسب تقويم أم القرى وقد تختلف بيوم عن رؤية الهلال."])}</p>
    </div>
  );
};

const languages = [["ar", ["Arabic", "العربية"]], ["en", ["English", "الإنجليزية"]], ["bn", ["Bangla", "البنغالية"]], ["hi", ["Hindi", "الهندية"]], ["ur", ["Urdu", "الأردية"]], ["ml", ["Malayalam", "المالايالامية"]], ["ne", ["Nepali", "النيبالية"]], ["tl", ["Filipino", "الفلبينية"]]];

const Translate = () => {
  const [text, setText] = useState("");
  const [to, setTo] = useState("ar");
  return (
    <div className="flex flex-col gap-5">
      <Box label={["Text to translate", "النص المراد ترجمته"]} value={text} onChange={setText} rows={5} />
      <div className="grid sm:grid-cols-2 gap-4 items-end">
        <SelectField label={["Translate to", "ترجم إلى"]} value={to} options={languages} onChange={setTo} />
        <a href={text.trim() ? translateLink(text, to) : undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!text.trim()} className={`${plainButton} ${text.trim() ? "" : "opacity-40 pointer-events-none"}`}>
          <FaExternalLinkAlt size={12} aria-hidden="true" /> {t(["Translate with Google", "ترجم عبر جوجل"])}
        </a>
      </div>
      <p className="text-sm text-gray-600">
        {t(["Your text is sent to Google Translate only when you press the button. For certificates, contracts and official papers, use our typing centre.", "يُرسل النص إلى ترجمة جوجل فقط عند الضغط على الزر. للشهادات والعقود والأوراق الرسمية استخدم مركز الطباعة لدينا."])}{" "}
        <Link to="/typing-center-qatar?item=translation#order" className="text-maroon underline underline-offset-4">{t(["Order a translation", "اطلب ترجمة"])}</Link>
      </p>
    </div>
  );
};

const tabs = [
  ["digits", ["Digits", "الأرقام"], Digits],
  ["amount", ["Amount in words", "المبلغ كتابةً"], Amount],
  ["names", ["Arabic names in English", "الأسماء العربية بالإنجليزية"], Names],
  ["dates", ["Hijri dates", "التاريخ الهجري"], Dates],
  ["translate", ["Translate", "ترجمة"], Translate],
];

const LanguageTools = () => {
  const { hash } = useLocation();
  const [open, setOpen] = useState(() => (tabs.some(([k]) => `#${k}` === hash) ? hash.slice(1) : "digits"));
  useEffect(() => { if (tabs.some(([k]) => `#${k}` === hash)) setOpen(hash.slice(1)); }, [hash]);
  const Tool = tabs.find(([k]) => k === open)[2];
  return (
    <div className="flex flex-col gap-8">
      <div role="tablist" aria-label={t(["Converter", "المحول"])} className="flex flex-wrap gap-2">
        {tabs.map(([key, label]) => (
          <button key={key} type="button" role="tab" aria-selected={open === key} onClick={() => setOpen(key)} className={tab(open === key)}>{t(label)}</button>
        ))}
      </div>
      <Tool />
    </div>
  );
};

export default LanguageTools;
