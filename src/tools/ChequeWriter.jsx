import { useEffect, useMemo, useRef, useState } from "react";
import { FaDownload, FaFilePdf, FaFolderOpen, FaPlus, FaPrint, FaRulerCombined, FaTrash } from "react-icons/fa";
import { banks, chequeTexts, cleanLayout, countries, countryOf, drawCheques, fieldNames, readAmount, usualPrinter, wordRows } from "./cheque";
import ChequeSetup, { chip, tapped, taps } from "./ChequeSetup";
import { makePdf, paperFonts, printPages } from "./paper";
import { DateField } from "./PaperDesk";
import { LateField, Section, Tick } from "./controls";
import { FileButton, SelectField, TextField, download, plainButton, primaryButton, remember } from "./ui";
import { today } from "./dates";
import { isArabic, t } from "../i18n";

const own = ["Another bank", "بنك آخر"];
const later = (date, months) => { const [y, m, d] = date.split("-").map(Number); const last = new Date(y, m - 1 + months + 1, 0).getDate(); const next = new Date(y, m - 1 + months, Math.min(d, last)); return [next.getFullYear(), String(next.getMonth() + 1).padStart(2, "0"), String(next.getDate()).padStart(2, "0")].join("-"); };

/** The leaf with the writing on it: each piece can be dragged to its line. */
const Leaf = ({ layout, texts, photo, chosen, moving, tapping, onTap, onChoose, onMove }) => {
  const box = useRef(null);
  const drag = useRef(null);
  const [w, h] = layout.size;
  const at = (e) => { const r = box.current.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * w, ((e.clientY - r.top) / r.height) * h]; };
  const step = (key, by) => { const f = layout[key]; onMove(key, { x: Math.round((f.x + by[0]) * 10) / 10, y: Math.round((f.y + by[1]) * 10) / 10 }); };
  return (
    <svg
      ref={box} dir="ltr" viewBox={`0 0 ${w} ${h}`} role="group" aria-label={t(["Your cheque leaf", "ورقة الشيك"])}
      onClick={tapping ? (e) => onTap(at(e)) : undefined}
      onPointerMove={(e) => { const d = drag.current; if (!d) return; const [x, y] = at(e); onMove(d.key, { x: Math.round((x - d.dx) * 2) / 2, y: Math.round((y - d.dy) * 2) / 2 }); }}
      onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
      className={`block w-full h-auto rounded-sm shadow-md ring-1 ring-black/15 bg-white ${tapping ? "cursor-crosshair" : moving ? "touch-none" : ""}`}
    >
      {photo ? <image href={photo} x="0" y="0" width={w} height={h} preserveAspectRatio="none" /> : (
        <g fill="none" stroke="#C9CFD5" strokeWidth="0.25">
          <rect width={w} height={h} fill="#F4F7F6" stroke="none" />
          <text x={w / 2} y={h - 4} textAnchor="middle" fontSize="3.4" fill="#8B949C" stroke="none">{t(["Sample leaf. Only the black writing is printed, on your own cheque.", "ورقة توضيحية. تُطبع الكتابة السوداء فقط على شيكك الأصلي."])}</text>
          <path d={`M${layout.payee.x} ${layout.payee.y + 1.4}h${layout.payee.w}M${layout.words.x} ${layout.words.y + 1.4}h${layout.words.w}M${layout.words.x} ${layout.words.y + layout.words.line + 1.4}h${layout.words.w}`} />
          <rect x={layout.amount.x - 2} y={layout.amount.y - 6} width={layout.amount.w} height="9" fill="#FFFFFF" />
          {layout.date.boxed && Array.from({ length: 8 }, (_, i) => <rect key={i} x={layout.date.x + i * layout.date.gap} y={layout.date.y - 4.6} width={layout.date.gap} height="6.4" fill="#FFFFFF" />)}
          <path d={`M${w - 62} ${h - 20}h52`} />
          <text x={w - 36} y={h - 15.5} textAnchor="middle" fontSize="3" fill="#8B949C" stroke="none">{t(["You sign here by hand", "توقّع هنا بيدك"])}</text>
        </g>
      )}
      {Object.keys(fieldNames).filter((key) => layout[key].on && (texts[key] || moving)).map((key) => {
        const f = layout[key];
        const text = texts[key] || t(fieldNames[key]);
        const px = f.pt * 0.3528;
        const rtl = /[\u0600-\u06FF]/.test(text);
        const words = { fontSize: px, fontWeight: 600, fill: "#000", direction: rtl ? "rtl" : "ltr", textAnchor: "start" };
        const x = rtl ? f.x + f.w : f.x;
        const wide = key === "date" && f.boxed ? f.gap * 8 : f.w;
        const { rows, small } = key === "words" ? wordRows(text, f) : { rows: [] };
        return (
          <g
            key={key} tabIndex={moving ? 0 : -1} role={moving ? "button" : undefined} aria-label={moving ? t(fieldNames[key]) : undefined} className={moving ? "cursor-move focus:outline-none" : ""}
            onPointerDown={moving && !tapping ? (e) => { const [px0, py0] = at(e); box.current.setPointerCapture(e.pointerId); drag.current = { key, dx: px0 - f.x, dy: py0 - f.y }; onChoose(key); } : undefined}
            onKeyDown={moving ? (e) => { const by = { ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0], ArrowUp: [0, -0.5], ArrowDown: [0, 0.5] }[e.key]; if (by) { e.preventDefault(); onChoose(key); step(key, by); } } : undefined}
          >
            {key === "cross" ? (
              <g transform={`translate(${f.x} ${f.y}) rotate(-24)`}><path d={`M0 ${-px * 1.25}H${f.w}M0 ${px * 0.55}H${f.w}`} stroke="#000" strokeWidth="0.35" /><text x={f.w / 2} y="0" fontSize={px} fontWeight="600" textAnchor="middle">{text}</text></g>
            ) : key === "date" && f.boxed && texts.date ? [...text].map((d, i) => <text key={i} x={f.x + f.gap * (i + 0.5)} y={f.y} fontSize={px} fontWeight="600" textAnchor="middle">{d}</text>)
              : key === "words" ? rows.map((r, i) => <text key={i} x={x} y={f.y + i * f.line} {...words} fontSize={px * (small || 1)}>{r}</text>)
                : <text x={x} y={f.y} {...words}>{text}</text>}
            {moving && key !== "cross" && <rect x={f.x - 1} y={f.y - px * 1.2} width={wide + 2} height={(key === "words" ? f.line : 0) + px * 1.7} fill={chosen === key ? "#8A153822" : "transparent"} stroke="#8A1538" strokeWidth="0.3" strokeDasharray="1 0.8" />}
            {moving && key === "cross" && <rect x={f.x} y={f.y - f.w * 0.42 - px} width={f.w * 0.92} height={f.w * 0.42 + px * 2} fill={chosen === key ? "#8A153822" : "transparent"} stroke="#8A1538" strokeWidth="0.3" strokeDasharray="1 0.8" />}
          </g>
        );
      })}
    </svg>
  );
};

/** Writes cheques: words from the amount, a place for each thing on the customer's own leaf, and the print. */
const ChequeWriter = () => {
  const [country, setCountry] = useState(() => remember.get("cheque-country", "QA"));
  const [bank, setBank] = useState(() => remember.get("cheque-bank", "QNB"));
  const [kept, setKept] = useState(() => remember.get("cheque-layouts", {})); // one layout for each bank
  const base = `${country} ${bank}`;
  const [book, setBook] = useState(() => remember.get("cheque-book", "")); // "" is the first cheque book of the bank
  const slot = kept[`${base}#${book}`] ? `${base}#${book}` : base;
  const books = Object.keys(kept).filter((k) => k.startsWith(`${base}#`));
  const layout = useMemo(() => cleanLayout(kept[slot], country), [kept, slot, country]);
  const [c, setC] = useState(() => ({ payee: "", amount: "", number: "", date: today(), crossed: true, stars: true, language: isArabic ? "ar" : "en", note: "", money: ["", ""], moneyAr: ["", ""] }));
  const [count, setCount] = useState(1);
  const [every, setEvery] = useState("1");
  const [photo, setPhoto] = useState(null);
  const [moving, setMoving] = useState(false);
  const [chosen, setChosen] = useState("payee");
  const [printer, setPrinter] = useState(() => { const mine = remember.get("cheque-print", {}); return { ...usualPrinter, ...mine }; });
  const [tapAt, setTapAt] = useState(null); // the place that is waited for, see ChequeSetup.jsx
  const lastTap = useRef(null);
  const prompt = useRef(null);
  const waiting = tapAt !== null;
  useEffect(() => { if (waiting) prompt.current.scrollIntoView({ block: "start", behavior: "smooth" }); }, [waiting]);
  const [log, setLog] = useState(() => remember.get("cheque-log", []));
  const [problem, setProblem] = useState(null);
  useEffect(() => remember.set("cheque-country", country), [country]);
  useEffect(() => remember.set("cheque-bank", bank), [bank]);
  useEffect(() => remember.set("cheque-book", book), [book]);
  useEffect(() => remember.set("cheque-layouts", kept), [kept]);
  useEffect(() => remember.set("cheque-print", printer), [printer]);
  useEffect(() => remember.set("cheque-log", log), [log]);
  const [, setFonts] = useState(false); // drawn again with the right letters once they are here
  useEffect(() => { paperFonts().then(() => setFonts(true)); }, []);

  const [, , code, usualMoney, usualAr, decimals] = countryOf(country);
  const set = (key) => (value) => setC((now) => ({ ...now, [key]: value }));
  const place = (key, values) => setKept((all) => ({ ...all, [slot]: { ...layout, name: all[slot]?.name, [key]: Array.isArray(values) ? values : { ...layout[key], ...values } } }));
  const tap = (at) => { const [key] = taps[tapAt]; place(key, tapped(layout, tapAt, at, lastTap.current)); lastTap.current = at; setChosen(key); setTapAt(tapAt + 1 < taps.length ? tapAt + 1 : null); };
  const nameOf = (k) => kept[k]?.name || (k === base ? t(["First cheque book", "دفتر الشيكات الأول"]) : t(["Another cheque book", "دفتر شيكات آخر"]));
  const bankName = bank === "other" ? t(own) : bank;
  const pickBook = (id) => { setBook(id); setPhoto(null); setTapAt(null); };
  const addBook = () => { const id = Date.now().toString(36); setKept((all) => ({ ...all, [`${base}#${id}`]: { ...layout, name: `${t(["Cheque book", "دفتر شيكات"])} ${books.length + 2}` } })); pickBook(id); setMoving(true); };
  const rename = (name) => setKept((all) => ({ ...all, [slot]: { ...layout, name } }));
  const dropBook = () => { setKept((all) => Object.fromEntries(Object.entries(all).filter(([k]) => k !== slot))); pickBook(""); };
  const saveSetup = () => download(new Blob([JSON.stringify({ ehanCheques: 1, layouts: kept, printer })], { type: "application/json" }), "cheque-setup.json");
  const openSetup = async (file) => {
    try {
      const got = JSON.parse(await file.text());
      if (got.ehanCheques !== 1 || !got.layouts) throw new Error("not ours");
      const known = Object.entries(got.layouts).filter(([k]) => countries.some(([key]) => k.startsWith(`${key} `)));
      setKept((all) => ({ ...all, ...Object.fromEntries(known.map(([k, v]) => [k.slice(0, 80), { ...cleanLayout(v, k.slice(0, 2)), name: typeof v.name === "string" ? v.name.slice(0, 40) : undefined }])) }));
      const p = got.printer || {};
      const list = (given, usual) => (Array.isArray(given) && given.length === usual.length && given.every(Number.isFinite) ? given : usual);
      const one = (given, options, usual) => (options.includes(given) ? given : usual);
      setPrinter({ way: one(p.way, ["end", "across", "sheet"], "end"), first: one(p.first, ["left", "right"], "left"), guide: one(p.guide, ["left", "middle", "right"], "middle"), page: one(p.page, ["a4", "letter", "own"], "a4"), at: list(p.at, usualPrinter.at), fix: list(p.fix, usualPrinter.fix) });
      setProblem(null);
    } catch { setProblem(["This is not a cheque setup file from this page.", "هذا ليس ملف إعداد شيكات من هذه الصفحة."]); }
  };
  const list = useMemo(() => Array.from({ length: count }, (_, i) => ({ ...c, date: i ? later(c.date, i * Number(every)) : c.date })), [c, count, every]);
  const texts = chequeTexts(c, country, layout);
  const amount = readAmount(c.amount, decimals);
  const ready = c.payee.trim() && amount !== null && c.date;
  const check = () => { setProblem(ready ? null : ["Write who it is for, the amount and the date.", "اكتب اسم المستفيد والمبلغ والتاريخ."]); return ready; };
  const numberOf = (i) => { const n = c.number.trim(); return /^\d{1,15}$/.test(n) ? String(Number(n) + i).padStart(n.length, "0") : i ? "" : n; };
  const keepLog = () => setLog((all) => [...list.map((q, i) => ({ id: `${Date.now()}-${i}`, date: q.date, payee: q.payee.trim(), amount, code, bank, number: numberOf(i), note: q.note })), ...all].slice(0, 500));
  const print = async () => { if (!check()) return; await paperFonts(); printPages(drawCheques(list, country, layout, printer)); keepLog(); };
  const pdf = async () => { if (!check()) return; await paperFonts(); download(await makePdf(drawCheques(list, country, layout, printer), "Cheque"), "cheque.pdf"); keepLog(); };
  const test = async () => { await paperFonts(); printPages(drawCheques([{ ...c, payee: c.payee || "TEST", amount: c.amount || "12345.50" }], country, layout, printer, { test: true })); };
  const saveLog = () => { const cell = (v) => `"${String(v ?? "").replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"`; download(new Blob([`\ufeff${[["Cheque no.", "Date", "Pay to", "Amount", "Currency", "Bank", "Note"], ...log.map((l) => [l.number, l.date, l.payee, l.amount, l.code, l.bank, l.note])].map((r) => r.map(cell).join(",")).join("\r\n")}`], { type: "text/csv;charset=utf-8" }), "cheques.csv"); };
  const known = [...new Set(log.map((l) => l.payee))].filter((n) => n !== c.payee.trim() && n.toLowerCase().includes(c.payee.trim().toLowerCase())).slice(0, 4);
  const old = kept[slot];

  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-6 lg:gap-10 items-start">
      <div className="order-2 lg:order-1 min-w-0 flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
          <SelectField label={["Country", "الدولة"]} value={country} options={countries.map(([k, name]) => [k, name])} onChange={(k) => { setCountry(k); setBank((banks[k] || [t(own)])[0]); pickBook(""); }} />
          {banks[country] ? <SelectField label={["Bank", "البنك"]} value={bank} options={[...banks[country].map((b) => [b, [b, b]]), ["other", own]]} onChange={(b) => { setBank(b); pickBook(""); }} /> : <TextField label={["Bank", "البنك"]} value={bank} onChange={setBank} />}
        </div>
        <div className="flex flex-wrap items-end gap-2">
          {books.length > 0 && <div className="flex-1 min-w-[10rem]"><SelectField label={["Cheque book", "دفتر الشيكات"]} value={slot} options={[base, ...books].map((k) => [k, [nameOf(k), nameOf(k)]])} onChange={(k) => pickBook(k === base ? "" : k.slice(base.length + 1))} /></div>}
          <button type="button" onClick={addBook} className={plainButton}><FaPlus size={11} aria-hidden="true" /> {t(["Cheque book of another size", "دفتر شيكات بمقاس آخر"])}</button>
        </div>
        <TextField label={["Pay to", "ادفعوا لأمر"]} maxLength={90} value={c.payee} onChange={set("payee")} />
        {known.length > 0 && <div role="group" aria-label={t(["Names used before", "أسماء مستخدمة سابقاً"])} className="-mt-2 flex flex-wrap gap-2">{known.map((n) => <button key={n} type="button" dir="auto" onClick={() => set("payee")(n)} className="min-h-[40px] px-3 rounded-full border border-gray-300 text-sm text-gray-800 hover:border-maroon hover:text-maroon">{n}</button>)}</div>}
        <div className="grid grid-cols-2 gap-4">
          <TextField label={[`Amount${code ? `, ${code}` : ""}`, `المبلغ${code ? ` (${code})` : ""}`]} maxLength={16} placeholder="1500.00" value={c.amount} onChange={set("amount")} />
          <DateField label={["Date", "التاريخ"]} value={c.date} onChange={set("date")} />
        </div>
        <TextField label={["Cheque number, for your list only", "رقم الشيك، لقائمتك فقط"]} maxLength={20} value={c.number} onChange={set("number")} />
        {texts.words && <p className="p-3 rounded-md bg-limestone text-ink font-medium" dir="auto">{texts.words}</p>}
        <div role="group" aria-label={t(["Language of the words", "لغة الكتابة"])} className="flex gap-2">
          {[["en", "English"], ["ar", "العربية"]].filter(([k]) => k === "en" || usualAr).map(([k, name]) => <button key={k} type="button" aria-pressed={c.language === k} onClick={() => set("language")(k)} className={chip(c.language === k)}>{name}</button>)}
        </div>
        <div className="grid sm:grid-cols-2 gap-x-4">
          <Tick label={["Cross it: A/C payee only", "تسطير: للمستفيد الأول فقط"]} checked={c.crossed} onChange={set("crossed")} />
          <Tick label={["Stars, so nothing can be added", "نجوم لمنع الإضافة"]} checked={c.stars} onChange={set("stars")} />
        </div>
        <Section title={["Several cheques, such as monthly rent", "عدة شيكات مثل الإيجار الشهري"]}>
          <div className="grid grid-cols-2 gap-4">
            <LateField label={["How many", "العدد"]} unit="" value={count} min={1} max={36} onChange={(n) => setCount(Math.round(n))} />
            <SelectField label={["One every", "شيك كل"]} value={every} options={[["1", ["Month", "شهر"]], ["2", ["2 months", "شهرين"]], ["3", ["3 months", "3 أشهر"]], ["6", ["6 months", "6 أشهر"]], ["12", ["Year", "سنة"]]]} onChange={setEvery} />
          </div>
          {count > 1 && <ol className="columns-2 sm:columns-3 text-sm text-gray-700 list-decimal list-inside" dir="ltr">{list.map((q) => <li key={q.date}>{q.date.split("-").reverse().join("/")}</li>)}</ol>}
        </Section>
        <Section title={["Note and money words", "ملاحظة وكلمات العملة"]}>
          <TextField label={["Note on the cheque, such as an invoice number", "ملاحظة على الشيك مثل رقم الفاتورة"]} value={c.note} onChange={(v) => { set("note")(v); if (v && !layout.note.on) place("note", { on: true }); }} />
          <div className="grid grid-cols-2 gap-4">
            {[0, 1].map((i) => { const key = c.language === "ar" ? "moneyAr" : "money"; return <TextField key={i} label={i ? ["Small money", "أجزاء العملة"] : ["Money", "العملة"]} placeholder={(c.language === "ar" ? usualAr : usualMoney)?.[i]} value={c[key][i]} onChange={(v) => set(key)(c[key].map((q, n) => (n === i ? v : q)))} />; })}
          </div>
        </Section>
        <Section title={["Keep or move my setup", "حفظ الإعداد أو نقله"]}>
          <p className="text-sm text-gray-700">{t(["Save the sizes and places of your cheques as a file, then open it on another computer or phone. The file has no names or amounts in it.", "احفظ مقاسات شيكاتك ومواضعها كملف، ثم افتحه على كمبيوتر أو هاتف آخر. لا يحتوي الملف على أسماء أو مبالغ."])}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={saveSetup} className={plainButton}><FaDownload size={13} aria-hidden="true" /> {t(["Save my setup", "حفظ الإعداد"])}</button>
            <FileButton accept="application/json,.json" onFile={openSetup}><FaFolderOpen size={13} aria-hidden="true" /> {t(["Open a setup", "فتح إعداد"])}</FileButton>
          </div>
        </Section>
      </div>

      <div className={`order-1 lg:order-2 min-w-0 ${moving ? "" : "lg:sticky lg:top-24"} flex flex-col gap-4`}>
        {tapAt !== null && (
          <div ref={prompt} role="status" className="scroll-mt-24 rounded-md bg-maroon text-white p-3 sm:p-4 flex flex-wrap items-center gap-3">
            <p className="flex-1 min-w-[12rem] text-lg font-semibold">{t(taps[tapAt][2])}</p>
            <bdi dir="ltr" className="text-sm">{tapAt + 1} / {taps.length}</bdi>
            <button type="button" onClick={() => setTapAt(tapAt + 1 < taps.length ? tapAt + 1 : null)} className="min-h-[44px] px-4 rounded-md bg-white text-maroon text-sm font-semibold">{t(["Skip", "تخطٍ"])}</button>
            <button type="button" onClick={() => setTapAt(null)} className="min-h-[44px] px-4 rounded-md border border-white/60 text-sm font-semibold">{t(["Stop", "إيقاف"])}</button>
          </div>
        )}
        <Leaf layout={layout} texts={texts} photo={photo} chosen={chosen} moving={moving} tapping={moving && tapAt !== null} onTap={tap} onChoose={setChosen} onMove={place} />
        <p className="-mt-2 text-sm text-gray-700"><bdi dir="ltr">{layout.size.join(" × ")} mm</bdi>{!old && <span className="ms-2 font-semibold text-maroon">{t([`Not fitted to your ${bankName} cheque yet`, `لم يُضبط بعد على شيك ${bankName}`])}</span>}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={print} className={primaryButton}><FaPrint size={14} aria-hidden="true" /> {count > 1 ? t([`Print ${count} cheques`, `اطبع ${count} شيكاً`]) : t(["Print the cheque", "اطبع الشيك"])}</button>
          <button type="button" onClick={pdf} className={plainButton}><FaFilePdf size={14} aria-hidden="true" /> PDF</button>
          <button type="button" aria-pressed={moving} onClick={() => { setMoving(!moving); setTapAt(null); }} className={`${chip(moving)} inline-flex items-center gap-2`}><FaRulerCombined size={14} aria-hidden="true" /> {moving ? t(["Close the setup", "إغلاق الإعداد"]) : t(["Fit it to my cheque", "اضبطه على شيكي"])}</button>
        </div>
        {problem && <p role="alert" className="text-red-700">{t(problem)}</p>}
        {moving && books.includes(slot) && <div className="flex flex-wrap items-end gap-2"><div className="flex-1 min-w-[10rem]"><TextField label={["Name of this cheque book", "اسم دفتر الشيكات"]} maxLength={40} value={old.name || ""} onChange={rename} /></div><button type="button" onClick={dropBook} className={plainButton}><FaTrash size={12} aria-hidden="true" /> {t(["Remove this book", "حذف هذا الدفتر"])}</button></div>}
        {moving && <ChequeSetup key={slot} name={bankName} layout={layout} place={place} chosen={chosen} onChoose={setChosen} measured={!!old} photo={photo} onPhoto={setPhoto} onTapAt={setTapAt} printer={printer} onPrinter={(values) => setPrinter((now) => ({ ...now, ...values }))} onTest={test} onReset={() => setKept((all) => Object.fromEntries(Object.entries(all).filter(([k]) => k !== slot || k.includes("#")).map(([k, v]) => (k === slot ? [k, { ...cleanLayout(null, country), name: v.name }] : [k, v]))))} />}
        <p className="text-sm text-gray-700">{t(["Everything stays on your device. Only words are printed, on a cheque your bank gave you. Check them before you sign.", "كل شيء يبقى على جهازك. تُطبع الكلمات فقط على شيك صادر من بنكك. راجعها قبل التوقيع."])}</p>
        {log.length > 0 && (
          <Section title={[`Cheques written (${log.length})`, `الشيكات المكتوبة (${log.length})`]}>
            <ul className="max-h-72 overflow-y-auto relative text-sm">{log.map((l) => <li key={l.id} className="py-2 border-b border-gray-100 flex items-center gap-3"><span className="flex-1 min-w-0"><span className="block font-semibold text-ink truncate" dir="auto">{l.payee}</span><span className="text-gray-600">{l.number ? `${l.number}, ` : ""}{l.date.split("-").reverse().join("/")}, {l.bank}</span></span><bdi dir="ltr" className="font-semibold">{l.code} {l.amount}</bdi><button type="button" aria-label={t(["Use again", "استخدمه مرة أخرى"])} title={t(["Use again", "استخدمه مرة أخرى"])} onClick={() => setC((now) => ({ ...now, payee: l.payee, amount: String(l.amount), note: l.note || "" }))} className="w-10 h-10 grid place-items-center text-gray-600 hover:text-maroon"><FaPlus size={12} aria-hidden="true" /></button><button type="button" aria-label={t(["Delete", "حذف"])} onClick={() => setLog(log.filter((q) => q.id !== l.id))} className="w-10 h-10 grid place-items-center text-gray-600 hover:text-maroon"><FaTrash size={12} aria-hidden="true" /></button></li>)}</ul>
            <button type="button" onClick={saveLog} className={`${plainButton} self-start`}><FaDownload size={13} aria-hidden="true" /> {t(["Save the list for Excel", "حفظ القائمة لبرنامج Excel"])}</button>
          </Section>
        )}
      </div>
    </div>
  );
};

export default ChequeWriter;
