import { useState } from "react";
import { FaCheck, FaCopy, FaDownload, FaExchangeAlt } from "react-icons/fa";
import { isRtl } from "./pdfEdit";
import { SelectField, download } from "./ui";
import { small } from "./modelWords";
import { t } from "../i18n";

const field = "w-full min-h-[40px] px-2.5 rounded-md border border-gray-300 bg-white text-sm text-ink focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20";

/** One line of the page. It changes the page when the visitor leaves the box. */
const Line = ({ line, onChange }) => {
  const [text, setText] = useState(line.text);
  const done = () => { if (text !== line.text) onChange(text); };
  return <input type="text" dir={isRtl(text) ? "rtl" : "ltr"} value={text} aria-label={line.text} onChange={(e) => setText(e.target.value)} onBlur={done} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} className={field} />;
};

/** All the words of the page as a list to change, with find and replace for the whole file. */
const PdfWords = ({ lines, changed, busy, name, onLine, onText, onReplace, scan, readAs, languages, onReadAs }) => {
  const [find, setFind] = useState("");
  const [by, setBy] = useState("");
  const [count, setCount] = useState(null);
  const [copied, setCopied] = useState(false);
  const rows = [...lines.map((line) => ({ y: line.y, x: line.x, line })), ...changed.map((item) => ({ y: item.y, x: item.x, item }))].sort((a, b) => (Math.abs(a.y - b.y) > 4 ? a.y - b.y : a.x - b.x));
  const all = () => rows.map((r) => (r.line || r.item).text).join("\n");
  return (
    <div className="flex flex-col gap-4 pb-4 border-b border-gray-200">
      {scan && (
        <div>
          <SelectField label={["Language of this scan", "لغة المستند الممسوح"]} value={readAs} options={[["both", ["English and Arabic", "الإنجليزية والعربية"]], ...languages]} onChange={onReadAs} />
          <p className="mt-1.5 text-sm text-gray-600">{t(["This page is a picture, so its words were read from it. Check names and numbers.", "هذه الصفحة صورة، وقد قُرئت كلماتها منها. راجع الأسماء والأرقام."])}</p>
        </div>
      )}
      <form onSubmit={async (e) => { e.preventDefault(); if (find.trim()) setCount(await onReplace(find, by)); }} className="flex flex-col gap-2">
        <h3 className="font-bold text-ink">{t(["Find and replace", "بحث واستبدال"])}</h3>
        <input type="text" dir="auto" value={find} placeholder={t(["Find these words", "ابحث عن"])} aria-label={t(["Find these words", "ابحث عن"])} onChange={(e) => { setFind(e.target.value); setCount(null); }} className={field} />
        <input type="text" dir="auto" value={by} placeholder={t(["Put these instead", "استبدل بـ"])} aria-label={t(["Put these instead", "استبدل بـ"])} onChange={(e) => { setBy(e.target.value); setCount(null); }} className={field} />
        <button type="submit" disabled={!find.trim() || busy} className={`${small} self-start`}><FaExchangeAlt size={12} aria-hidden="true" /> {t(["Replace on all pages", "استبدل في كل الصفحات"])}</button>
        {count !== null && <p role="status" className="text-sm font-medium text-ink">{count ? t([`Changed in ${count} place${count > 1 ? "s" : ""}.`, `تم التغيير في ${count} موضع.`]) : t(["These words were not found.", "لم يُعثر على هذه الكلمات."])}</p>}
      </form>
      {rows.length > 0 && (
        <details open>
          <summary className="min-h-[44px] flex items-center cursor-pointer font-bold text-ink">{t(["Words on this page", "كلمات هذه الصفحة"])} ({rows.length})</summary>
          <div className="mt-1 flex flex-col gap-1.5 max-h-72 overflow-y-auto relative p-0.5">
            {rows.map((r) => (r.line
              ? <Line key={`${r.line.x} ${r.line.y} ${r.line.text}`} line={r.line} onChange={(text) => onLine(r.line, text)} />
              : <input key={r.item.id} type="text" dir={isRtl(r.item.text) ? "rtl" : "ltr"} aria-label={t(["Changed line", "سطر معدل"])} value={r.item.text} onChange={(e) => onText(r.item.id, e.target.value)} className={`${field} !border-maroon`} />))}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" onClick={() => navigator.clipboard.writeText(all()).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }, () => {})} className={small}>{copied ? <FaCheck size={12} aria-hidden="true" /> : <FaCopy size={12} aria-hidden="true" />} {copied ? t(["Copied", "تم النسخ"]) : t(["Copy the text", "انسخ النص"])}</button>
            <button type="button" onClick={() => download(new Blob([all()], { type: "text/plain" }), `${name || "document"}.txt`)} className={small}><FaDownload size={12} aria-hidden="true" /> {t(["Save as text", "احفظ كنص"])}</button>
          </div>
        </details>
      )}
    </div>
  );
};

export default PdfWords;
