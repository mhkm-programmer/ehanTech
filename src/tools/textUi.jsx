import { useId, useState } from "react";
import { FaCheck, FaCopy } from "react-icons/fa";
import { plainButton } from "./ui";
import { t } from "../i18n";

// Text boxes, tabs and the copy button shared by the text and language tools.

export const area = "mt-1.5 w-full px-3 py-2 bg-white border border-gray-300 rounded-md text-ink focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20";
export const tab = (on) => `min-h-[44px] px-4 rounded-full border text-sm font-semibold ${on ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-700 hover:border-maroon hover:text-maroon"}`;

export const Box = ({ label, value, onChange, rows = 7, dir = "auto", boxRef, readOnly }) => {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">{t(label)}</label>
      <textarea id={id} ref={boxRef} dir={dir} rows={rows} value={value} readOnly={readOnly} onChange={(e) => onChange?.(e.target.value)} className={`${area} text-lg leading-relaxed`} />
    </div>
  );
};

export const CopyButton = ({ text }) => {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      disabled={!text}
      onClick={() => navigator.clipboard.writeText(text).then(() => { setDone(true); setTimeout(() => setDone(false), 1800); }, () => {})}
      className={plainButton}
    >
      {done ? <FaCheck size={13} aria-hidden="true" /> : <FaCopy size={13} aria-hidden="true" />} {done ? t(["Copied", "تم النسخ"]) : t(["Copy", "نسخ"])}
    </button>
  );
};
