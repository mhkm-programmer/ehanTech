// The desk the document makers share: a form, a live page beside it, and the
// buttons to save, share or print it.

import { useEffect, useId, useRef, useState } from "react";
import { FaArrowDown, FaArrowUp, FaFilePdf, FaImage, FaPlus, FaPrint, FaShareAlt, FaTrash } from "react-icons/fa";
import { makePdf, paperFonts, printPages } from "./paper";
import { download, plainButton, primaryButton, toBlob } from "./ui";
import { classes } from "./controls";
import { t } from "../i18n";

const canShareFiles = () => {
  try {
    return Boolean(navigator.canShare?.({ files: [new File(["a"], "a.pdf", { type: "application/pdf" })] }));
  } catch {
    return false;
  }
};

/** Saves, shares and prints. `build()` returns the pages at print quality. */
export const PageActions = ({ build, name, title }) => {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(false);
  const run = (job) => async () => {
    setBusy(true);
    setProblem(false);
    try {
      await job(await build());
    } catch (error) {
      if (error?.name !== "AbortError") setProblem(true);
    }
    setBusy(false);
  };
  const pictures = async (pages) => {
    for (const [i, { canvas }] of pages.entries()) download(await toBlob(canvas), `${name}${pages.length > 1 ? `-${i + 1}` : ""}.png`);
  };
  return (
    <div className="flex flex-wrap gap-3">
      <button type="button" disabled={busy} onClick={run(async (pages) => download(await makePdf(pages, title), `${name}.pdf`))} className={primaryButton}><FaFilePdf size={15} aria-hidden="true" /> {t(["Save as PDF", "حفظ بصيغة PDF"])}</button>
      <button type="button" disabled={busy} onClick={run(pictures)} className={plainButton}><FaImage size={15} aria-hidden="true" /> {t(["Save as picture", "حفظ كصورة"])}</button>
      {canShareFiles() && (
        <button type="button" disabled={busy} onClick={run(async (pages) => navigator.share({ files: [new File([await makePdf(pages, title)], `${name}.pdf`, { type: "application/pdf" })] }))} className={plainButton}><FaShareAlt size={14} aria-hidden="true" /> {t(["Share", "مشاركة"])}</button>
      )}
      <button type="button" disabled={busy} onClick={run(printPages)} className={plainButton}><FaPrint size={15} aria-hidden="true" /> {t(["Print", "طباعة"])}</button>
      {problem && <p role="alert" className="basis-full text-red-700">{t(["This did not work on your device. Please try another browser.", "لم تنجح العملية على جهازك. جرّب متصفحاً آخر."])}</p>}
    </div>
  );
};

const Sheet = ({ canvas, label }) => {
  const box = useRef(null);
  useEffect(() => {
    canvas.className = "block w-full h-auto";
    box.current.replaceChildren(canvas);
  }, [canvas]);
  return <div ref={box} role="img" aria-label={label} className="bg-white shadow-md ring-1 ring-black/10" />;
};

const PageThumb = ({ canvas, label, onClick }) => {
  const ref = useRef(null);
  useEffect(() => {
    if (!canvas) return;
    const c = ref.current;
    c.width = 210;
    c.height = Math.round((210 * canvas.height) / canvas.width);
    c.getContext("2d").drawImage(canvas, 0, 0, c.width, c.height);
  }, [canvas]);
  return (
    <button type="button" onClick={onClick} aria-label={label} className="shrink-0 bg-white shadow ring-1 ring-black/15">
      <canvas ref={ref} width="210" height="297" className="block w-[76px] h-auto" />
    </button>
  );
};

/**
 * draw(k): draws the document at k pixels per millimetre and returns the paper.
 *          Keep it the same function until something it uses changes.
 */
export const PaperDesk = ({ draw, name, title, children, actions }) => {
  const [pages, setPages] = useState([]);
  const [ready, setReady] = useState(false);
  const [side, setSide] = useState("form");
  const desk = useRef(null);
  useEffect(() => { paperFonts().then(() => setReady(true)); }, []);
  useEffect(() => {
    if (!ready) return undefined;
    // Waits for a short pause in typing.
    const wait = setTimeout(() => setPages(draw(4).pages), 120);
    return () => clearTimeout(wait);
  }, [draw, ready]);
  const show = (next) => {
    setSide(next);
    if (desk.current.getBoundingClientRect().top < 0) desk.current.scrollIntoView({ block: "start" });
  };
  return (
    <div ref={desk} className="flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-6 lg:gap-12 lg:items-start scroll-mt-16">
      {/* Phones: a live thumbnail and a switch between the form and the page stay on top. */}
      <div className="stay lg:hidden -mx-5 px-5 py-2 bg-white flex items-center gap-4">
        <PageThumb canvas={pages[0]?.canvas} label={title} onClick={() => show(side === "form" ? "page" : "form")} />
        <div role="group" aria-label={t(["View", "العرض"])} className="flex-1 grid grid-cols-2 rounded-md border border-gray-300 overflow-hidden">
          {[["form", ["Fill in", "التعبئة"]], ["page", ["Page and save", "الصفحة والحفظ"]]].map(([key, label]) => (
            <button key={key} type="button" aria-pressed={side === key} onClick={() => show(key)} className={`min-h-[44px] px-2 text-sm font-semibold ${side === key ? "bg-maroon text-white" : "bg-white text-ink"}`}>{t(label)}</button>
          ))}
        </div>
      </div>
      <div className={`min-w-0 flex-col gap-4 lg:flex ${side === "form" ? "flex" : "hidden"}`}>{children}</div>
      <div className={`min-w-0 lg:sticky lg:top-24 flex-col gap-5 lg:flex ${side === "page" ? "flex" : "hidden"}`}>
        <PageActions build={async () => { await paperFonts(); return draw(8).pages; }} name={name} title={title} />
        {actions}
        <div className="bg-gray-100 rounded-md p-3 sm:p-5 flex flex-col gap-5 lg:max-h-[calc(100dvh-13rem)] lg:overflow-auto" tabIndex={-1}>
          {pages.map(({ canvas }, i) => <Sheet key={i} canvas={canvas} label={`${t(["Page", "صفحة"])} ${i + 1}: ${title}`} />)}
        </div>
        <p className="text-sm text-gray-600">{t(["What you type and upload stays on your device. Nothing is sent to us.", "ما تكتبه وترفعه يبقى على جهازك ولا يُرسل إلينا."])}</p>
      </div>
    </div>
  );
};

/** A longer text. */
export const TextArea = ({ label, value, onChange, rows = 4, hint, maxLength = 3000 }) => {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">{t(label)}</label>
      {hint && <p id={`${id}-hint`} className="text-sm text-gray-500">{t(hint)}</p>}
      <textarea id={id} aria-describedby={hint ? `${id}-hint` : undefined} dir="auto" rows={rows} value={value} maxLength={maxLength} onChange={(e) => onChange(e.target.value)} className="mt-1.5 w-full px-3 py-2.5 bg-white border border-gray-300 rounded-md text-ink leading-relaxed focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20" />
    </div>
  );
};

export const DateField = ({ label, value, onChange }) => {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">{t(label)}</label>
      <input id={id} type="date" value={value} onChange={(e) => onChange(e.target.value)} className="mt-1.5 w-full min-h-[44px] px-3 bg-white border border-gray-300 rounded-md text-ink focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20" />
    </div>
  );
};

/** A list the visitor can add to, put in order and take from. `children(item, change)` draws one entry. */
export const Entries = ({ items, onChange, blank, add, name, children }) => {
  const move = (i, by) => {
    const next = [...items];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    onChange(next);
  };
  return (
    <div className="flex flex-col gap-4">
      {items.map((item, i) => (
        <fieldset key={i} className="border border-gray-200 rounded-md p-4 pt-2">
          <div className="flex items-center justify-between">
            <legend className="float-left font-medium text-ink">{t(name)} {i + 1}</legend>
            <div className="flex">
              <button type="button" disabled={!i} aria-label={t(["Move up", "تحريك للأعلى"])} onClick={() => move(i, -1)} className={classes.iconButton}><FaArrowUp size={13} aria-hidden="true" /></button>
              <button type="button" disabled={i === items.length - 1} aria-label={t(["Move down", "تحريك للأسفل"])} onClick={() => move(i, 1)} className={classes.iconButton}><FaArrowDown size={13} aria-hidden="true" /></button>
              <button type="button" aria-label={t(["Remove", "إزالة"])} onClick={() => onChange(items.filter((_, n) => n !== i))} className={classes.iconButton}><FaTrash size={13} aria-hidden="true" /></button>
            </div>
          </div>
          <div className="mt-1 grid sm:grid-cols-2 gap-4">{children(item, (changes) => onChange(items.map((old, n) => (n === i ? { ...old, ...changes } : old))))}</div>
        </fieldset>
      ))}
      <button type="button" onClick={() => onChange([...items, { ...blank }])} className={`${plainButton} self-start`}><FaPlus size={12} aria-hidden="true" /> {t(add)}</button>
    </div>
  );
};

/** Text meant for the whole width of a two-column entry. */
export const Wide = ({ children }) => <div className="sm:col-span-2">{children}</div>;

/** Loads pictures kept as data addresses, for drawing. */
export const usePicture = (address) => {
  const [picture, setPicture] = useState(null);
  useEffect(() => {
    let current = true;
    if (!address) { setPicture(null); return undefined; }
    const img = new Image();
    img.src = address;
    img.decode().then(() => current && setPicture(img), () => current && setPicture(null));
    return () => { current = false; };
  }, [address]);
  return picture;
};
