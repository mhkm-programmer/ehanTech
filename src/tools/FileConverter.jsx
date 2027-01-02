import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { FaArrowDown, FaArrowUp, FaDownload, FaFileUpload, FaTrash } from "react-icons/fa";
import * as files from "./files";
import { tab } from "./textUi";
import { SelectField, download, plainButton, primaryButton } from "./ui";
import { t } from "../i18n";

// PDF and Word converters and a picture converter. Files are read and made in the
// browser; nothing is uploaded.

const kinds = {
  pdf: ".pdf,application/pdf",
  word: ".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  image: "image/*",
};

/** A drop zone that also opens the file picker. */
const Drop = ({ accept, multiple, onFiles, label }) => {
  const [over, setOver] = useState(false);
  const take = (list) => {
    const picked = [...list].filter((f) => accept.split(",").some((a) => (a.startsWith(".") ? f.name.toLowerCase().endsWith(a) : a.endsWith("/*") ? f.type.startsWith(a.slice(0, -1)) : f.type === a)));
    if (picked.length) onFiles(multiple ? picked : [picked[0]]);
  };
  return (
    <label
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }}
      className={`flex flex-col items-center justify-center gap-2 min-h-[130px] px-4 py-6 rounded-lg border-2 border-dashed cursor-pointer text-center transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-maroon ${over ? "border-maroon bg-maroon/5" : "border-gray-300 bg-white hover:border-maroon"}`}
    >
      <FaFileUpload size={26} className="text-maroon" aria-hidden="true" />
      <span className="font-semibold text-ink">{t(label)}</span>
      <span className="text-sm text-gray-500">{t(["Drop here or tap to choose", "أفلت هنا أو اضغط للاختيار"])}</span>
      <input type="file" accept={accept} multiple={multiple} className="sr-only" onChange={(e) => { take(e.target.files); e.target.value = ""; }} />
    </label>
  );
};

/** The chosen files, with reorder and remove. */
const FileList = ({ list, setList }) => {
  const move = (i, d) => {
    const next = [...list];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    setList(next);
  };
  return (
    <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200 bg-white">
      {list.map((f, i) => (
        <li key={`${f.name}-${f.size}-${i}`} className="flex items-center gap-2 px-3 py-2">
          <span className="min-w-0 flex-1 truncate text-gray-900" dir="auto">{f.name}</span>
          <span className="text-sm text-gray-500 shrink-0" dir="ltr">{files.kb(f.size)}</span>
          {setList && list.length > 1 && (
            <>
              <button type="button" disabled={!i} aria-label={t(["Move up", "تحريك للأعلى"])} onClick={() => move(i, -1)} className="w-10 h-10 flex items-center justify-center rounded-md text-gray-500 hover:text-maroon disabled:opacity-30"><FaArrowUp size={12} aria-hidden="true" /></button>
              <button type="button" disabled={i === list.length - 1} aria-label={t(["Move down", "تحريك للأسفل"])} onClick={() => move(i, 1)} className="w-10 h-10 flex items-center justify-center rounded-md text-gray-500 hover:text-maroon disabled:opacity-30"><FaArrowDown size={12} aria-hidden="true" /></button>
            </>
          )}
          {setList && <button type="button" aria-label={t(["Remove", "إزالة"])} onClick={() => setList(list.filter((_, k) => k !== i))} className="w-10 h-10 flex items-center justify-center rounded-md text-gray-500 hover:text-maroon"><FaTrash size={12} aria-hidden="true" /></button>}
        </li>
      ))}
    </ul>
  );
};

/** Runs a job, showing progress and a plain error. */
const useJob = () => {
  const [state, setState] = useState({ busy: false, note: "", error: "" });
  const run = async (job, fail = ["This file could not be converted. It may be protected with a password or damaged.", "تعذر تحويل هذا الملف، فقد يكون محمياً بكلمة مرور أو تالفاً."]) => {
    setState({ busy: true, note: "", error: "" });
    try {
      const note = await job((n) => setState((s) => ({ ...s, note: n })));
      setState({ busy: false, note: note || "", error: "" });
    } catch (e) {
      setState({ busy: false, note: "", error: e?.message === "no-text" ? t(["No text was found: it is probably a scan. Choose Keep the look instead.", "لم يُعثر على نص، فالملف غالباً صورة ممسوحة. اختر الحفاظ على الشكل بدلاً من ذلك."]) : t(fail) });
    }
  };
  const Status = () => (
    <>
      {state.busy && <p role="status" className="text-gray-700">{t(["Working…", "جارٍ العمل…"])} {state.note}</p>}
      {!state.busy && state.note && <p role="status" className="text-green-800 font-medium">{state.note}</p>}
      {state.error && <p role="alert" className="text-red-700">{state.error}</p>}
    </>
  );
  return [state.busy, run, Status];
};

const saved = (n) => t([`Saved ${n} file${n > 1 ? "s" : ""} to your device.`, `تم حفظ ${n} ملف على جهازك.`]);

const Merge = () => {
  const [list, setList] = useState([]);
  const [busy, run, Status] = useJob();
  return (
    <div className="flex flex-col gap-4">
      <Drop accept={kinds.pdf} multiple onFiles={(f) => setList([...list, ...f])} label={["Choose the PDFs to join", "اختر ملفات PDF لدمجها"]} />
      {list.length > 0 && <FileList list={list} setList={setList} />}
      <button type="button" disabled={list.length < 2 || busy} onClick={() => run(async () => { download(await files.mergePdfs(list), "merged.pdf"); return saved(1); })} className={`${primaryButton} self-start`}><FaDownload size={14} aria-hidden="true" /> {t(["Join into one PDF", "دمج في ملف PDF واحد"])}</button>
      <Status />
    </div>
  );
};

const Split = () => {
  const [file, setFile] = useState(null);
  const [count, setCount] = useState(0);
  const [pages, setPages] = useState("");
  const [turn, setTurn] = useState("0");
  const [busy, run, Status] = useJob();
  useEffect(() => {
    if (!file) return;
    files.pageCount(file).then(setCount).catch(() => setCount(0));
  }, [file]);
  const chosen = files.parsePages(pages, count);
  return (
    <div className="flex flex-col gap-4">
      <Drop accept={kinds.pdf} onFiles={([f]) => { setFile(f); setPages(""); }} label={["Choose a PDF", "اختر ملف PDF"]} />
      {file && <FileList list={[file]} />}
      {count > 0 && (
        <>
          <p className="text-gray-700">{t([`${count} pages`, `${count} صفحة`])}</p>
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block text-sm font-medium text-gray-700">
              {t(["Pages to keep, e.g. 1-3, 5", "الصفحات المطلوبة، مثال: 1-3، 5"])}
              <input type="text" dir="ltr" inputMode="numeric" value={pages} placeholder={`1-${count}`} onChange={(e) => setPages(e.target.value)} className="mt-1.5 w-full min-h-[44px] px-3 bg-white border border-gray-300 rounded-md focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20" />
            </label>
            <SelectField label={["Turn pages", "تدوير الصفحات"]} value={turn} options={[["0", ["No", "بدون"]], ["90", ["Right", "يميناً"]], ["180", ["Upside down", "مقلوب"]], ["270", ["Left", "يساراً"]]]} onChange={setTurn} />
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" disabled={busy || (!chosen.length && turn === "0")} onClick={() => run(async () => { download(await files.pickPages(file, chosen.length ? chosen : [...Array(count).keys()], Number(turn)), `${files.baseName(file.name)}-pages.pdf`); return saved(1); })} className={primaryButton}><FaDownload size={14} aria-hidden="true" /> {t(["Save these pages as one PDF", "حفظ هذه الصفحات في ملف واحد"])}</button>
            <button type="button" disabled={busy} onClick={() => run(async (note) => { const parts = await files.splitAll(file); parts.forEach((b, i) => { note(`${i + 1}/${parts.length}`); download(b, `${files.baseName(file.name)}-page-${i + 1}.pdf`); }); return saved(parts.length); })} className={plainButton}>{t(["Every page as its own PDF", "كل صفحة في ملف منفصل"])}</button>
          </div>
        </>
      )}
      <Status />
    </div>
  );
};

const ToImages = () => {
  const [file, setFile] = useState(null);
  const [format, setFormat] = useState("jpg");
  const [scale, setScale] = useState("2");
  const [busy, run, Status] = useJob();
  return (
    <div className="flex flex-col gap-4">
      <Drop accept={kinds.pdf} onFiles={([f]) => setFile(f)} label={["Choose a PDF", "اختر ملف PDF"]} />
      {file && <FileList list={[file]} />}
      <div className="grid grid-cols-2 gap-4">
        <SelectField label={["Picture type", "نوع الصورة"]} value={format} options={[["jpg", "JPG"], ["png", "PNG"], ["webp", "WebP"]].map(([k, l]) => [k, [l, l]])} onChange={setFormat} />
        <SelectField label={["Quality", "الجودة"]} value={scale} options={[["1", ["Screen (small)", "للشاشة (صغير)"]], ["2", ["Good (150 dpi)", "جيدة (150 نقطة)"]], ["4", ["Print (300 dpi)", "للطباعة (300 نقطة)"]]]} onChange={setScale} />
      </div>
      <button type="button" disabled={!file || busy} onClick={() => run(async (note) => {
        const canvases = await files.pdfToCanvases(file, { scale: Number(scale), onPage: (a, b) => note(`${a}/${b}`) });
        for (const [i, c] of canvases.entries()) download(await files.convertImage(c, format, 0.9), `${files.baseName(file.name)}-${i + 1}.${format}`);
        return saved(canvases.length);
      })} className={`${primaryButton} self-start`}><FaDownload size={14} aria-hidden="true" /> {t(["Save every page as a picture", "حفظ كل صفحة كصورة"])}</button>
      <Status />
    </div>
  );
};

const FromImages = () => {
  const [list, setList] = useState([]);
  const [page, setPage] = useState("a4");
  const [busy, run, Status] = useJob();
  return (
    <div className="flex flex-col gap-4">
      <Drop accept={kinds.image} multiple onFiles={(f) => setList([...list, ...f])} label={["Choose pictures or photos of documents", "اختر صوراً أو صور مستندات"]} />
      {list.length > 0 && <FileList list={list} setList={setList} />}
      <SelectField label={["Pages", "الصفحات"]} value={page} options={[["a4", ["A4, each picture fitted", "A4 مع ملاءمة كل صورة"]], ["fit", ["The size of each picture", "بحجم كل صورة"]]]} onChange={setPage} />
      <button type="button" disabled={!list.length || busy} onClick={() => run(async () => {
        const canvases = [];
        for (const f of list) canvases.push(await files.canvasOf(f));
        download(await files.imagesToPdf(canvases, { a4: page === "a4" }), "pictures.pdf");
        return saved(1);
      }, ["One of the pictures could not be opened. iPhone HEIC photos open in Safari; elsewhere save them as JPG first.", "تعذر فتح إحدى الصور. صور HEIC من آيفون تفتح في سفاري، وفي غيره احفظها بصيغة JPG أولاً."])} className={`${primaryButton} self-start`}><FaDownload size={14} aria-hidden="true" /> {t(["Make the PDF", "إنشاء ملف PDF"])}</button>
      <Status />
    </div>
  );
};

const PdfToWord = () => {
  const [file, setFile] = useState(null);
  const [look, setLook] = useState("text");
  const [busy, run, Status] = useJob();
  return (
    <div className="flex flex-col gap-4">
      <Drop accept={kinds.pdf} onFiles={([f]) => setFile(f)} label={["Choose a PDF", "اختر ملف PDF"]} />
      {file && <FileList list={[file]} />}
      <SelectField label={["Word file", "ملف وورد"]} value={look} options={[["text", ["Editable text", "نص قابل للتعديل"]], ["pictures", ["Keep the look (pages as pictures)", "الحفاظ على الشكل (الصفحات كصور)"]]]} onChange={setLook} />
      <p className="text-sm text-gray-600">{t(["Editable text keeps the words and headings; tables and columns become plain lines. For a scanned PDF choose Keep the look, or ask our typing centre to retype it.", "النص القابل للتعديل يحافظ على الكلمات والعناوين، وتتحول الجداول والأعمدة إلى أسطر. للملف الممسوح اختر الحفاظ على الشكل أو اطلب من مركز الطباعة إعادة كتابته."])}</p>
      <button type="button" disabled={!file || busy} onClick={() => run(async () => { download(await files.pdfToWord(file, { pictures: look === "pictures" }), `${files.baseName(file.name)}.docx`); return saved(1); })} className={`${primaryButton} self-start`}><FaDownload size={14} aria-hidden="true" /> {t(["Make the Word file", "إنشاء ملف وورد"])}</button>
      <Status />
    </div>
  );
};

const WordToPdf = () => {
  const [file, setFile] = useState(null);
  const [busy, run, Status] = useJob();
  return (
    <div className="flex flex-col gap-4">
      <Drop accept={kinds.word} onFiles={([f]) => setFile(f)} label={["Choose a Word file (.docx)", "اختر ملف وورد (.docx)"]} />
      {file && <FileList list={[file]} />}
      <p className="text-sm text-gray-600">{t(["The print window opens: choose Save as PDF. Pictures, headings, lists and tables are kept; exact fonts and page breaks can differ from Word.", "تفتح نافذة الطباعة: اختر حفظ بصيغة PDF. تبقى الصور والعناوين والقوائم والجداول، وقد تختلف الخطوط وفواصل الصفحات قليلاً عن وورد."])}</p>
      <button type="button" disabled={!file || busy} onClick={() => run(async () => { files.printHtml(await files.wordToHtml(file), files.baseName(file.name)); return t(["Choose Save as PDF in the print window.", "اختر حفظ بصيغة PDF في نافذة الطباعة."]); }, ["This Word file could not be read. Only .docx files work; open old .doc files in Word and save them as .docx.", "تعذرت قراءة ملف وورد. تعمل ملفات .docx فقط؛ افتح ملفات .doc القديمة في وورد واحفظها بصيغة .docx."])} className={`${primaryButton} self-start`}><FaDownload size={14} aria-hidden="true" /> {t(["Make the PDF", "إنشاء ملف PDF"])}</button>
      <Status />
    </div>
  );
};

const Shrink = () => {
  const [file, setFile] = useState(null);
  const [level, setLevel] = useState("0.6");
  const [busy, run, Status] = useJob();
  return (
    <div className="flex flex-col gap-4">
      <Drop accept={kinds.pdf} onFiles={([f]) => setFile(f)} label={["Choose a PDF", "اختر ملف PDF"]} />
      {file && <FileList list={[file]} />}
      <SelectField label={["How small", "مستوى التصغير"]} value={level} options={[["0.75", ["A little, keeps it sharp", "قليلاً مع الوضوح"]], ["0.6", ["Medium", "متوسط"]], ["0.4", ["Smallest", "أصغر حجم"]]]} onChange={setLevel} />
      <p className="text-sm text-gray-600">{t(["Pages become pictures, so the text can no longer be selected. Good for scans and forms with a size limit.", "تتحول الصفحات إلى صور فلا يمكن تحديد النص بعدها. مناسب للمستندات الممسوحة والنماذج ذات الحد الأقصى للحجم."])}</p>
      <button type="button" disabled={!file || busy} onClick={() => run(async () => {
        const blob = await files.shrinkPdf(file, Number(level), Number(level) > 0.7 ? 1.8 : 1.4);
        download(blob, `${files.baseName(file.name)}-small.pdf`);
        return t([`Done: ${files.kb(file.size)} → ${files.kb(blob.size)}`, `تم: ${files.kb(file.size)} ← ${files.kb(blob.size)}`]);
      })} className={`${primaryButton} self-start`}><FaDownload size={14} aria-hidden="true" /> {t(["Make it smaller", "تصغير الحجم"])}</button>
      <Status />
    </div>
  );
};

const Images = () => {
  const [list, setList] = useState([]);
  const [format, setFormat] = useState("jpg");
  const [busy, run, Status] = useJob();
  return (
    <div className="flex flex-col gap-4">
      <Drop accept={kinds.image} multiple onFiles={(f) => setList([...list, ...f])} label={["Choose pictures: JPG, PNG, WebP, GIF, BMP, SVG", "اختر الصور: JPG وPNG وWebP وGIF وBMP وSVG"]} />
      {list.length > 0 && <FileList list={list} setList={setList} />}
      <SelectField label={["Change to", "تحويل إلى"]} value={format} options={files.imageFormats.map(([k, l]) => [k, Array.isArray(l) ? l : [l, l]])} onChange={setFormat} />
      <button type="button" disabled={!list.length || busy} onClick={() => run(async (note) => {
        for (const [i, f] of list.entries()) {
          note(`${i + 1}/${list.length}`);
          download(await files.convertImage(await files.canvasOf(f), format), `${files.baseName(f.name)}.${format}`);
        }
        return saved(list.length);
      }, ["One of the pictures could not be opened. iPhone HEIC photos open in Safari; elsewhere save them as JPG first.", "تعذر فتح إحدى الصور. صور HEIC من آيفون تفتح في سفاري، وفي غيره احفظها بصيغة JPG أولاً."])} className={`${primaryButton} self-start`}><FaDownload size={14} aria-hidden="true" /> {t(["Convert", "تحويل"])}</button>
      <Status />
    </div>
  );
};

const tabs = [
  ["merge", ["Merge PDF", "دمج PDF"], Merge],
  ["split", ["Split PDF", "تقسيم PDF"], Split],
  ["pdf-word", ["PDF to Word", "PDF إلى وورد"], PdfToWord],
  ["word-pdf", ["Word to PDF", "وورد إلى PDF"], WordToPdf],
  ["pdf-image", ["PDF to picture", "PDF إلى صورة"], ToImages],
  ["image-pdf", ["Picture to PDF", "صورة إلى PDF"], FromImages],
  ["compress", ["Make PDF smaller", "تصغير PDF"], Shrink],
  ["image", ["Picture converter", "محول الصور"], Images],
];

const FileConverter = () => {
  const { hash } = useLocation();
  const [open, setOpen] = useState(() => (tabs.some(([k]) => `#${k}` === hash) ? hash.slice(1) : "merge"));
  useEffect(() => { if (tabs.some(([k]) => `#${k}` === hash)) setOpen(hash.slice(1)); }, [hash]);
  const Tool = tabs.find(([k]) => k === open)[2];
  return (
    <div className="max-w-3xl flex flex-col gap-6">
      <div role="tablist" aria-label={t(["Converter", "المحول"])} className="flex flex-wrap gap-2">
        {tabs.map(([key, label]) => (
          <button key={key} type="button" role="tab" aria-selected={open === key} onClick={() => setOpen(key)} className={tab(open === key)}>{t(label)}</button>
        ))}
      </div>
      <Tool key={open} />
      <p className="text-sm text-gray-600">{t(["Your files stay on your device: everything is done in this browser. For scans that must become editable text, our typing centre retypes them.", "تبقى ملفاتك على جهازك، فكل شيء يتم في هذا المتصفح. لتحويل المستندات الممسوحة إلى نص قابل للتعديل، يعيد مركز الطباعة كتابتها."])}</p>
    </div>
  );
};

export default FileConverter;
