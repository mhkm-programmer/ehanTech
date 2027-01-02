import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { FaArrowDown, FaArrowUp, FaBookOpen, FaChevronLeft, FaChevronRight, FaDownload, FaFilePdf, FaImages, FaMagic, FaPlus, FaRedo, FaTimes, FaTrashAlt, FaUndo } from "react-icons/fa";
import DesignStrip from "./DesignStrip";
import SendOrder from "./SendOrder";
import { Slider } from "./controls";
import { MOST_PAGES, MOST_PHOTOS, drawPage, emptyBook, fitIn, highOf, layOut, layouts, newPage, newSlot, occasions, photosIn, place, placeCover, readPhoto, sizes, styleOf, styles } from "./bookPages";
import { orderNumber } from "./orderPhotos";
import { makePdf, paperFonts } from "./paper";
import { FileButton, SelectField, TextField, download, plainButton, primaryButton } from "./ui";
import { useDesigns } from "./useDesigns";
import { smallPicture } from "./designStore";
import { isArabic, t } from "../i18n";

const chip = (on) => `min-h-[44px] px-3.5 rounded-md border text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon ${on ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-ink hover:border-maroon hover:text-maroon"}`;
const bindings = [["hard", ["Hard cover", "غلاف صلب"]], ["soft", ["Soft cover", "غلاف مرن"]], ["leather", ["Leather look", "شكل جلد"]], ["ring", ["Rings", "سلك"]]];
const papers = [["gloss", ["Shiny photo paper", "ورق صور لامع"]], ["matt", ["Matt photo paper", "ورق صور مطفي"]], ["thick", ["Thick lay-flat pages", "صفحات سميكة مفتوحة"]]];
const said = (list, key) => t(list.find(([k]) => k === key)[1]);

const reducer = ({ past, now, future, key }, action) => {
  if (action.type === "undo") return past.length ? { past: past.slice(0, -1), now: past.at(-1), future: [now, ...future] } : { past, now, future };
  if (action.type === "redo") return future.length ? { past: [...past, now], now: future[0], future: future.slice(1) } : { past, now, future };
  if (action.type === "open") return { past: [], now: action.value, future: [] };
  const next = action.edit(now);
  return next === now ? { past, now, future, key } : { past: action.key && action.key === key ? past : [...past.slice(-39), now], now: next, future: [], key: action.key };
};

/** Addresses of the kept photos for <img>, made once for each. */
const addresses = new WeakMap();
const srcOf = (photo) => { if (!addresses.has(photo.blob)) addresses.set(photo.blob, URL.createObjectURL(photo.blob)); return addresses.get(photo.blob); };

/** A page on the screen. Without `onPick` it is only a picture. */
const Page = ({ book, made, id, chosen, onPick, onGrab }) => {
  const look = styleOf(book.style);
  return (
    <svg viewBox={`0 0 1000 ${made.H}`} className="block w-full h-auto select-none" style={{ background: made.back, touchAction: onPick && chosen?.slot !== undefined ? "none" : "pan-y" }} role={onPick ? "group" : "img"} aria-label={t(["Page of the book", "صفحة الكتاب"])}>
      {made.photos.map(({ i, slot, box: [x, y, w, h] }) => {
        const photo = slot && book.photos[slot.id], on = chosen?.slot === i;
        return (
          <g key={i} {...(onPick && { "data-slot": i, tabIndex: 0, role: "button", "aria-label": t([`Photo ${i + 1}`, `الصورة ${i + 1}`]), onClick: () => onPick({ slot: i }), onKeyDown: (e) => { if (e.key === "Enter") onPick({ slot: i }); }, onPointerDown: (e) => onGrab?.(e, i), className: "cursor-pointer" })}>
            <clipPath id={`${id}-${i}`}><rect x={x} y={y} width={w} height={h} /></clipPath>
            {photo ? (() => { const [px, py, pw, ph] = fitIn([x, y, w, h], photo, slot); return <image href={srcOf(photo)} x={px} y={py} width={pw} height={ph} preserveAspectRatio="none" clipPath={`url(#${id}-${i})`} />; })() : (
              <><rect x={x} y={y} width={w} height={h} fill={look.accent} opacity=".14" /><text x={x + w / 2} y={y + h / 2 + 16} textAnchor="middle" fontSize="44" fontWeight="600" fill={look.accent} style={{ fontFamily: look.font }}>{t(["+ photo", "+ صورة"])}</text></>
            )}
            {on && <rect x={x + 5} y={y + 5} width={w - 10} height={h - 10} fill="none" stroke="#1D6FA8" strokeWidth="10" />}
          </g>
        );
      })}
      {made.label && <rect x={made.label[0]} y={made.label[1]} width={made.label[2]} height={made.label[3]} fill={look.cover} opacity=".92" pointerEvents="none" />}
      {made.shade && <><linearGradient id={`${id}-shade`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopOpacity="0" /><stop offset="1" stopOpacity=".72" /></linearGradient><rect x="0" y={made.shade[1]} width="1000" height={made.shade[3]} fill={`url(#${id}-shade)`} pointerEvents="none" /></>}
      {made.rules.map(([x, y, w, h]) => <rect key={x} x={x} y={y} width={w} height={h} fill="none" stroke={look.coverInk} strokeWidth="3" pointerEvents="none" />)}
      {made.words.map((q) => (
        <g key={q.key + (q.slot ?? "")} {...(onPick && { onClick: () => onPick(q.slot !== undefined ? { slot: q.slot } : { words: q.key }), className: "cursor-text" })} opacity={q.empty ? 0.5 : 1}>
          {onPick && <rect x={q.box[0]} y={q.box[1]} width={q.box[2]} height={q.box[3]} fill="transparent" />}
          {q.lines.map((l, n) => <text key={n} x={q.x} y={q.y + n * q.step} direction={q.rtl ? "rtl" : "ltr"} textAnchor={q.anchor} fontSize={q.pt} fontWeight={q.weight} fill={q.color} style={{ fontFamily: q.font }}>{l}</text>)}
        </g>
      ))}
    </svg>
  );
};

/** The Memory Book: many photos and words of the customer, made into a book and sent to print. */
const MemoryBook = () => {
  const [{ past, now: book, future }, dispatch] = useReducer(reducer, null, () => ({ past: [], now: emptyBook(), future: [] }));
  const edit = (change, key) => dispatch({ edit: change, key });
  const [at, setAt] = useState(0); // 0 is the cover, then the pages
  const [chosen, setChosen] = useState(null); // { slot } or { words }
  const [per, setPer] = useState(0);
  const [busy, setBusy] = useState("");
  const [problem, setProblem] = useState("");
  const [number] = useState(orderNumber);
  const [fonts, setFonts] = useState(0);
  const stage = useRef(null), field = useRef(null);
  useEffect(() => { let live = true; paperFonts().then(() => live && setFonts(1)); return () => { live = false; }; }, []);

  const count = book.pages.length, page = at ? book.pages[at - 1] : null;
  const made = useMemo(() => [placeCover(book), ...book.pages.map((p) => place(book, p))], [book, fonts]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (at > count) setAt(count); }, [at, count]);
  const go = (n) => { setAt(Math.max(0, Math.min(count, n))); setChosen(null); };
  const usedIds = useMemo(() => new Set([book.cover.slot?.id, ...book.pages.flatMap((p) => p.slots.map((s) => s?.id))].filter(Boolean)), [book]);
  const photoIds = Object.keys(book.photos);

  /* Books kept in this browser */
  const [cover, setCover] = useState("");
  useEffect(() => { const wait = setTimeout(() => drawPage(book, placeCover(book), 300).then((c) => setCover(smallPicture(c)), () => {}), 700); return () => clearTimeout(wait); }, [book]);
  const shelf = useDesigns({
    shelf: "memory-books", value: book, changed: past.length > 0, again: cover,
    show: () => ({ title: book.cover.title ? [book.cover.title, book.cover.title] : ["Memory Book", "كتاب الذكريات"], picture: cover }),
    onOpen: (value) => { dispatch({ type: "open", value }); setAt(0); setChosen(null); },
    read: (v) => (v?.photos && Array.isArray(v.pages) && v.cover ? { ...emptyBook(), ...v } : null), resume: (list, last) => list.find((d) => d.id === last) || list.at(-1),
  });
  const begin = () => { shelf.begin(); dispatch({ type: "open", value: emptyBook() }); setAt(0); setChosen(null); };

  /* Photos */
  const addPhotos = async (files, spot) => {
    const room = MOST_PHOTOS - photoIds.length, list = [].concat(files).sort((a, b) => a.lastModified - b.lastModified).slice(0, room);
    setProblem(files.length > room ? t([`Up to ${MOST_PHOTOS} photos fit in one book.`, `الحد الأقصى ${MOST_PHOTOS} صورة في الكتاب الواحد.`]) : "");
    const added = {};
    let bad = 0;
    for (const [i, file] of list.entries()) {
      setBusy(t([`Opening photo ${i + 1} of ${list.length}…`, `جارٍ فتح الصورة ${i + 1} من ${list.length}…`]));
      try { added[`f${Date.now().toString(36)}${i}`] = await readPhoto(file); } catch { bad += 1; }
    }
    setBusy("");
    if (bad) setProblem(t([`${bad} files could not be opened. Please use JPG, PNG or WebP photos.`, `تعذر فتح ${bad} ملفات. يرجى استخدام صور JPG أو PNG أو WebP.`]));
    const ids = Object.keys(added);
    if (!ids.length) return;
    edit((b) => {
      const next = { ...b, photos: { ...b.photos, ...added } };
      const left = [...ids];
      if (spot) { next.pages = next.pages.map((p) => (p.id === spot.page ? { ...p, slots: p.slots.map((s, i) => (i === spot.slot && left.length ? { ...newSlot(left.shift()), caption: s?.caption || "" } : s)) } : p)); if (!spot.page && left.length) next.cover = { ...next.cover, slot: newSlot(left.shift()) }; }
      // Empty places first, then new pages for the rest.
      next.pages = next.pages.map((p) => ({ ...p, slots: p.slots.map((s) => s || (left.length ? newSlot(left.shift()) : null)) }));
      next.pages = [...next.pages, ...layOut(left, per)].slice(0, MOST_PAGES);
      if (!next.cover.slot) next.cover = { ...next.cover, slot: newSlot(ids[0]) };
      return next;
    });
    if (!spot && !count) setAt(1);
  };
  const again = (how) => { setPer(how); setChosen(null); edit((b) => ({ ...b, pages: layOut(Object.keys(b.photos), how).slice(0, MOST_PAGES) })); setAt(1); };
  const dropPhoto = (id) => edit((b) => { const photos = { ...b.photos }; delete photos[id]; const clean = (s) => (s?.id === id ? null : s); return { ...b, photos, cover: { ...b.cover, slot: clean(b.cover.slot) }, pages: b.pages.map((p) => ({ ...p, slots: p.slots.map(clean) })) }; });

  /* The page on the screen */
  const setPage = (values, key) => edit((b) => ({ ...b, pages: b.pages.map((p, i) => (i === at - 1 ? { ...p, ...(typeof values === "function" ? values(p) : values) } : p)) }), key && `${at} ${key}`);
  const setCoverTo = (values, key) => edit((b) => ({ ...b, cover: { ...b.cover, ...values } }), key && `cover ${key}`);
  const slot = chosen?.slot !== undefined ? (at ? page?.slots[chosen.slot] : book.cover.slot) : null;
  const setSlot = (values, key) => (at ? setPage((p) => ({ slots: p.slots.map((s, i) => (i === chosen.slot ? (values && { ...s, ...values }) : s)) }), key && `slot ${chosen.slot} ${key}`) : setCoverTo({ slot: values && { ...book.cover.slot, ...values } }, key));
  /** A photo from the tray goes to the chosen place, or the first empty one. What was there changes places with it. */
  const putPhoto = (id) => {
    const spot = chosen?.slot ?? (at ? page.slots.findIndex((s) => !s) : 0);
    if (at && spot < 0) { setProblem(t(["Tap the photo on the page that you want to change first.", "اضغط أولاً على الصورة التي تريد تغييرها في الصفحة."])); return; }
    setProblem("");
    if (!at) { setCoverTo({ slot: newSlot(id) }); return; }
    edit((b) => {
      const mine = b.pages[at - 1].slots[spot];
      return { ...b, pages: b.pages.map((p, i) => ({ ...p, slots: p.slots.map((s, k) => (i === at - 1 && k === spot ? { ...newSlot(id), caption: mine?.caption || "" } : s?.id === id ? (mine ? { ...newSlot(mine.id), caption: s.caption } : null) : s)) })) };
    });
  };
  const setLayout = (layout) => { setChosen(null); setPage((p) => { const have = p.slots.filter(Boolean), n = photosIn(layout); return { layout, slots: Array.from({ length: n }, (_, i) => have[i] || null) }; }); };
  const addPage = (layout) => { edit((b) => ({ ...b, pages: [...b.pages.slice(0, at), newPage(layout), ...b.pages.slice(at)].slice(0, MOST_PAGES) })); setAt(at + 1); setChosen(null); };
  const movePage = (by) => { const to = at - 1 + by; if (to < 0 || to >= count) return; edit((b) => { const pages = [...b.pages]; pages.splice(to, 0, pages.splice(at - 1, 1)[0]); return { ...b, pages }; }); setAt(to + 1); };
  const dropPage = () => { edit((b) => ({ ...b, pages: b.pages.filter((_, i) => i !== at - 1) })); setChosen(null); };
  const pick = (what) => {
    setChosen(what);
    if (what.slot !== undefined) { const s = at ? page.slots[what.slot] : book.cover.slot; if (!s) document.getElementById("memory-tray")?.scrollIntoView({ block: "nearest", behavior: "smooth" }); } else setTimeout(() => field.current?.querySelector(`[data-words=${what.words}] input, [data-words=${what.words}] textarea`)?.focus(), 60);
  };
  /** Dragging a chosen photo moves it inside its frame. */
  const grab = (e, i) => {
    if (chosen?.slot !== i || !slot) return;
    const photo = book.photos[slot.id], box = made[at].photos[i].box, [, , pw, ph] = fitIn(box, photo, slot), unit = 1000 / e.currentTarget.ownerSVGElement.getBoundingClientRect().width, from = [e.clientX, e.clientY], start = [slot.x, slot.y], key = `move ${Date.now()}`;
    const keep = (v) => Math.max(-1, Math.min(1, v));
    const move = (q) => setSlot({ x: pw - box[2] > 1 ? keep(start[0] + ((q.clientX - from[0]) * unit * 2) / (pw - box[2])) : 0, y: ph - box[3] > 1 ? keep(start[1] + ((q.clientY - from[1]) * unit * 2) / (ph - box[3])) : 0 }, key);
    const end = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", end); window.removeEventListener("pointercancel", end); };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", end); window.addEventListener("pointercancel", end);
  };

  /* Finished */
  const [, , wcm, hcm] = sizes.find(([k]) => k === book.size);
  const wide = Math.round(wcm >= hcm ? 1800 : (1800 * wcm) / hcm);
  const allPages = async (px) => { await paperFonts(); const out = []; for (const [i, m] of made.entries()) { setBusy(t([`Making page ${i + 1} of ${made.length}…`, `جارٍ تجهيز الصفحة ${i + 1} من ${made.length}…`])); out.push(await drawPage(book, m, px)); } setBusy(""); return out; };
  const savePdf = async () => { try { const list = await allPages(1400); download(await makePdf(list.map((canvas) => ({ canvas, size: [wcm * 10, hcm * 10] })), book.cover.title || "Memory Book"), `${number}-memory-book.pdf`); } catch { setBusy(""); setProblem(t(["The PDF could not be made. Try with fewer photos.", "تعذر إنشاء الملف. جرّب بعدد أقل من الصور."])); } };
  const empties = book.pages.reduce((n, p) => n + p.slots.filter((s) => !s).length, 0);
  const pictures = async () => (await allPages(wide)).map((canvas, i) => ({ canvas, name: `${number}-${i ? `page-${String(i).padStart(2, "0")}` : "cover"}` }));
  const message = (links) => [
    t([`Hello Ehan Tech, please print my Memory Book (${number}):`, `مرحباً إيهان تيك، أرجو طباعة كتاب ذكرياتي (${number}):`]), "",
    !!book.cover.title && `${t(["Title", "العنوان"])}: ${book.cover.title}`, `${t(["Size", "المقاس"])}: ${said(sizes, book.size)}`, `${t(["Pages", "الصفحات"])}: ${count} + ${t(["cover", "الغلاف"])}`, `${t(["Photos", "الصور"])}: ${usedIds.size}`,
    `${t(["Cover", "الغلاف"])}: ${said(bindings, book.binding)}`, `${t(["Paper", "الورق"])}: ${said(papers, book.paper)}`, `${t(["Style", "النمط"])}: ${t(styleOf(book.style).name)}`, `${t(["Copies", "النسخ"])}: ${book.count}`, book.box && t(["With a gift box", "مع علبة هدية"]), book.note.trim() && `${t(["Note", "ملاحظة"])}: ${book.note.trim()}`,
    links?.length && `\n${t(["All pages", "كل الصفحات"])}:\n${links.join("\n")}`,
  ].filter((l) => l !== false && l !== undefined && l !== 0 && l !== null).join("\n");

  const tool = "min-h-[44px] min-w-[44px] px-3 inline-flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white text-sm font-semibold text-ink disabled:opacity-40 enabled:hover:border-maroon enabled:hover:text-maroon focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon";
  const panel = "rounded-md border border-gray-200 bg-white p-4 space-y-3";
  const h3 = "text-lg font-bold text-ink";
  const Fwd = isArabic ? FaChevronLeft : FaChevronRight, Back = isArabic ? FaChevronRight : FaChevronLeft;

  return (
    <div data-memory>
      <DesignStrip designs={shelf.list} active={shelf.active} fresh={photoIds.length ? { title: ["Memory Book", "كتاب الذكريات"], picture: cover } : null} onOpen={shelf.open} onNew={begin} onRemove={(id) => shelf.remove(id, () => dispatch({ type: "open", value: emptyBook() }), false)} title={["My books", "كتبي"]} newLabel={["New book", "كتاب جديد"]} note={["Saved in this browser for 30 days.", "محفوظة في هذا المتصفح 30 يوماً."]} />

      {!photoIds.length && (
        <label onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); addPhotos([...e.dataTransfer.files]); }} className="min-h-[300px] p-8 flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-maroon bg-limestone text-center cursor-pointer hover:bg-white focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-maroon">
          <FaImages size={46} className="text-maroon" aria-hidden="true" />
          <span className="text-2xl font-bold text-ink">{t(["Add all your photos at once", "أضف كل صورك دفعة واحدة"])}</span>
          <span className="text-lg text-gray-700 max-w-xl">{t([`Up to ${MOST_PHOTOS}. They are put on pages for you, oldest first. Then write under them and change anything.`, `حتى ${MOST_PHOTOS} صورة. نرتبها لك على الصفحات من الأقدم، ثم اكتب تحتها وغيّر ما تريد.`])}</span>
          <span className={`${primaryButton} min-h-[52px] text-lg`}>{t(["Choose photos", "اختر الصور"])}</span>
          <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { const files = [...e.target.files]; e.target.value = ""; if (files.length) addPhotos(files); }} />
        </label>
      )}
      {(busy || problem) && <p role="status" className={`my-3 font-semibold ${busy ? "text-ink" : "text-maroon"}`}>{busy || problem}</p>}

      {photoIds.length > 0 && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <button type="button" aria-label={t(["Undo", "تراجع"])} disabled={!past.length} onClick={() => dispatch({ type: "undo" })} className={tool}><FaUndo size={14} aria-hidden="true" /></button>
              <button type="button" aria-label={t(["Redo", "إعادة"])} disabled={!future.length} onClick={() => dispatch({ type: "redo" })} className={tool}><FaRedo size={14} aria-hidden="true" /></button>
              <span className="ms-auto font-semibold text-ink" aria-live="polite">{at ? t([`Page ${at} of ${count}`, `الصفحة ${at} من ${count}`]) : t(["Cover", "الغلاف"])}</span>
            </div>
            <div ref={stage} className="relative bg-limestone rounded-lg p-3 sm:p-6">
              <div className="mx-auto shadow-2xl ring-1 ring-black/10" style={{ maxWidth: `min(100%, ${Math.round((66 * 1000) / highOf(book.size))}vh)` }}><Page book={book} made={made[at]} id={`m${at}`} chosen={chosen} onPick={pick} onGrab={grab} /></div>
              <button type="button" disabled={!at} onClick={() => go(at - 1)} aria-label={t(["Page before", "الصفحة السابقة"])} className="absolute start-1 top-1/2 -translate-y-1/2 w-12 h-12 grid place-items-center rounded-full bg-white/95 shadow-md text-maroon disabled:opacity-30"><Back size={18} aria-hidden="true" /></button>
              <button type="button" disabled={at >= count} onClick={() => go(at + 1)} aria-label={t(["Next page", "الصفحة التالية"])} className="absolute end-1 top-1/2 -translate-y-1/2 w-12 h-12 grid place-items-center rounded-full bg-white/95 shadow-md text-maroon disabled:opacity-30"><Fwd size={18} aria-hidden="true" /></button>
            </div>
            <ol aria-label={t(["All pages", "كل الصفحات"])} className="relative mt-3 flex gap-2 overflow-x-auto no-scrollbar py-1">
              {made.map((m, i) => (
                <li key={i ? book.pages[i - 1].id : "cover"} className="shrink-0"><button type="button" aria-pressed={at === i} onClick={() => go(i)} className={`w-20 rounded border-2 overflow-hidden ${at === i ? "border-maroon" : "border-gray-200 hover:border-maroon"}`}><span className="block pointer-events-none"><Page book={book} made={m} id={`s${i}`} /></span><span className="block text-xs font-semibold py-0.5">{i || t(["Cover", "الغلاف"])}</span></button></li>
              ))}
              <li className="shrink-0"><button type="button" onClick={() => addPage("two")} className="w-20 min-h-[5rem] h-full rounded border-2 border-dashed border-maroon text-maroon text-xs font-semibold flex flex-col items-center justify-center gap-1"><FaPlus aria-hidden="true" /> {t(["Page", "صفحة"])}</button></li>
            </ol>

            <section id="memory-tray" className="mt-4" aria-labelledby="tray-name">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 id="tray-name" className={h3}>{t([`Your photos (${photoIds.length})`, `صورك (${photoIds.length})`])}</h3>
                <FileButton multiple onFile={(files) => addPhotos(files)} className={plainButton}><FaPlus size={13} aria-hidden="true" /> {t(["Add photos", "أضف صوراً"])}</FileButton>
              </div>
              <p className="mt-1 text-sm text-gray-700">{t(["Tap a place on the page, then a photo here.", "اضغط على مكان في الصفحة ثم على صورة هنا."])}</p>
              <ul className="relative mt-2 flex gap-2 overflow-x-auto py-1">
                {photoIds.map((id, i) => (
                  <li key={id} className="relative shrink-0">
                    <button type="button" onClick={() => putPhoto(id)} aria-label={t([`Use photo ${i + 1}`, `استخدم الصورة ${i + 1}`])} className={`block w-20 h-20 rounded-md overflow-hidden border-2 ${usedIds.has(id) ? "border-gray-200" : "border-[#1D6FA8]"} hover:border-maroon`}><img src={srcOf(book.photos[id])} alt="" className="w-full h-full object-cover" /></button>
                    <button type="button" onClick={() => dropPhoto(id)} aria-label={t([`Delete photo ${i + 1}`, `احذف الصورة ${i + 1}`])} className="absolute top-0 end-0 w-8 h-8 grid place-items-start justify-items-end p-1"><span className="w-5 h-5 grid place-items-center rounded-full bg-ink/75 text-white"><FaTimes size={10} aria-hidden="true" /></span></button>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <div ref={field} className="lg:col-span-5 min-w-0 space-y-4">
            {slot && (
              <section className={`${panel} !border-2 !border-[#1D6FA8]`} aria-label={t(["This photo", "هذه الصورة"])}>
                <h3 className={h3}>{t(["This photo", "هذه الصورة"])}</h3>
                {at > 0 && <TextField label={["Words with this photo", "كلمات مع هذه الصورة"]} value={slot.caption} maxLength={140} onChange={(caption) => setSlot({ caption }, "caption")} placeholder={t(["Eid at grandmother's house, 2026", "العيد في بيت الجدة، 2026"])} />}
                <Slider label={["Closer", "تقريب"]} min={1} max={3} step={0.05} value={slot.zoom} onChange={(zoom) => setSlot({ zoom }, "zoom")} />
                <p className="text-sm text-gray-700">{t(["Drag the photo on the page to move it in its frame.", "اسحب الصورة على الصفحة لتحريكها داخل إطارها."])}</p>
                {book.photos[slot.id]?.small && <p className="text-sm font-semibold text-maroon">{t(["This photo is small and may look soft in print. Use the original file if you have it.", "هذه الصورة صغيرة وقد لا تكون واضحة في الطباعة. استخدم الملف الأصلي إن توفر."])}</p>}
                <div className="flex flex-wrap gap-2">
                  <FileButton onFile={(file) => addPhotos([file], { page: page?.id, slot: chosen.slot })} className={plainButton}>{t(["Change it", "غيّرها"])}</FileButton>
                  <button type="button" onClick={() => { setSlot(null); setChosen(null); }} className={`${plainButton} !text-maroon`}><FaTrashAlt size={13} aria-hidden="true" /> {t(["Take it off", "إزالة"])}</button>
                  <button type="button" onClick={() => setChosen(null)} className={`${plainButton} ms-auto`}>{t(["Done", "تم"])}</button>
                </div>
              </section>
            )}
            {at ? page && (
              <section className={panel} aria-labelledby="page-name">
                <h3 id="page-name" className={h3}>{t([`Page ${at}`, `الصفحة ${at}`])}</h3>
                <div role="group" aria-label={t(["Layout", "التوزيع"])} className="flex flex-wrap gap-2">{layouts.map(([key, name]) => <button key={key} type="button" aria-pressed={page.layout === key} onClick={() => setLayout(key)} className={chip(page.layout === key)}>{t(name)}</button>)}</div>
                <div data-words="title"><TextField label={["Heading of the page", "عنوان الصفحة"]} value={page.title} maxLength={60} onChange={(title) => setPage({ title }, "title")} /></div>
                {["story", "words"].includes(page.layout) && <div data-words="text"><TextField label={["Your words", "كلماتك"]} rows={5} value={page.text} maxLength={900} onChange={(text) => setPage({ text }, "text")} /></div>}
                <div className="flex flex-wrap gap-2">
                  <button type="button" disabled={at < 2} onClick={() => movePage(-1)} className={tool}><FaArrowUp size={12} aria-hidden="true" /> {t(["Earlier", "أبكر"])}</button>
                  <button type="button" disabled={at >= count} onClick={() => movePage(1)} className={tool}><FaArrowDown size={12} aria-hidden="true" /> {t(["Later", "لاحقاً"])}</button>
                  <button type="button" onClick={() => addPage("words")} className={tool}><FaPlus size={12} aria-hidden="true" /> {t(["Words page", "صفحة كلمات"])}</button>
                  <button type="button" onClick={dropPage} className={`${tool} !text-maroon`}><FaTrashAlt size={12} aria-hidden="true" /> {t(["Delete page", "حذف الصفحة"])}</button>
                </div>
              </section>
            ) : (
              <section className={panel} aria-labelledby="cover-name">
                <h3 id="cover-name" className={h3}>{t(["Cover", "الغلاف"])}</h3>
                <div className="flex gap-2 overflow-x-auto no-scrollbar py-0.5">{occasions.map(([key, name, title, line]) => <button key={key} type="button" onClick={() => setCoverTo({ title: t(title), line: t(line) })} className={`${chip(book.cover.title === t(title))} shrink-0`}>{t(name)}</button>)}</div>
                <div data-words="title"><TextField label={["Title", "العنوان"]} value={book.cover.title} maxLength={50} onChange={(title) => setCoverTo({ title }, "title")} /></div>
                <div data-words="line"><TextField label={["Line under it", "السطر تحته"]} value={book.cover.line} maxLength={70} onChange={(line) => setCoverTo({ line }, "line")} /></div>
                <div data-words="date"><TextField label={["Names or date", "الأسماء أو التاريخ"]} value={book.cover.date} maxLength={50} onChange={(date) => setCoverTo({ date }, "date")} /></div>
                <div role="group" aria-label={t(["Kind of cover", "نوع الغلاف"])} className="flex gap-2">{[["photo", ["Photo over all of it", "صورة كاملة"]], ["frame", ["Photo in a frame", "صورة في إطار"]]].map(([key, name]) => <button key={key} type="button" aria-pressed={book.cover.layout === key} onClick={() => setCoverTo({ layout: key })} className={chip(book.cover.layout === key)}>{t(name)}</button>)}</div>
              </section>
            )}
            <section className={panel} aria-labelledby="all-name">
              <h3 id="all-name" className={h3}>{t(["The whole book", "الكتاب كله"])}</h3>
              <div role="group" aria-label={t(["Style", "النمط"])} className="flex flex-wrap gap-2">{styles.map(([key, name, paper, , accent, c]) => <button key={key} type="button" title={t(name)} aria-label={t(name)} aria-pressed={book.style === key} onClick={() => edit((b) => ({ ...b, style: key }))} className={`w-12 h-12 rounded-md border border-gray-300 overflow-hidden grid grid-cols-2 ${book.style === key ? "ring-2 ring-offset-2 ring-maroon" : ""}`}><span style={{ background: c }} /><span style={{ background: paper, borderTop: `14px solid ${accent}` }} /></button>)}</div>
              <SelectField label={["Size", "المقاس"]} value={book.size} options={sizes} onChange={(size) => edit((b) => ({ ...b, size }))} />
              <div><p className="mb-2 text-sm font-medium text-gray-700 flex items-center gap-2"><FaMagic size={13} aria-hidden="true" /> {t(["Arrange all photos again", "رتّب كل الصور من جديد"])}</p><div className="flex flex-wrap gap-2">{[[0, ["A mix", "منوّع"]], [1, ["1 on a page", "1 في الصفحة"]], [2, ["2", "2"]], [4, ["4", "4"]], [6, ["6", "6"]]].map(([n, name]) => <button key={n} type="button" onClick={() => again(n)} className={chip(false)}>{t(name)}</button>)}</div><p className="mt-1 text-sm text-gray-600">{t(["Words under photos are cleared. Undo brings them back.", "تُمسح الكلمات تحت الصور. زر التراجع يعيدها."])}</p></div>
            </section>
            <section className={panel} aria-labelledby="order-name">
              <h3 id="order-name" className={`${h3} flex items-center gap-2`}><FaBookOpen className="text-maroon" aria-hidden="true" /> {t(["Print and order", "الطباعة والطلب"])}</h3>
              <div className="grid grid-cols-2 gap-3">
                <SelectField label={["Cover", "الغلاف"]} value={book.binding} options={bindings} onChange={(binding) => edit((b) => ({ ...b, binding }))} />
                <SelectField label={["Paper", "الورق"]} value={book.paper} options={papers} onChange={(paper) => edit((b) => ({ ...b, paper }))} />
                <label className="block text-sm font-medium text-gray-700">{t(["Copies", "عدد النسخ"])}<input type="number" min="1" max="500" value={book.count} onChange={(e) => { const n = Math.max(1, Math.min(500, Number(e.target.value) || 1)); edit((b) => ({ ...b, count: n }), "count"); }} className="mt-1.5 w-full min-h-[44px] px-3 rounded-md border border-gray-300 text-base text-ink" /></label>
                <label className="self-end min-h-[44px] flex items-center gap-2 font-medium text-ink"><input type="checkbox" checked={book.box} onChange={(e) => { const box = e.target.checked; edit((b) => ({ ...b, box })); }} className="w-5 h-5 accent-maroon" /> {t(["Gift box", "علبة هدية"])}</label>
              </div>
              <TextField label={["Anything else?", "ملاحظات أخرى؟"]} rows={2} value={book.note} maxLength={400} onChange={(note) => edit((b) => ({ ...b, note }), "note")} />
              {empties > 0 && <p className="text-sm font-semibold text-maroon">{t([`${empties} places for photos are still empty.`, `ما زال ${empties} من أماكن الصور فارغاً.`])}</p>}
              <SendOrder number={number} message={message} pictures={pictures} subject={t([`Memory Book ${number}`, `كتاب الذكريات ${number}`])} whatsappLabel={["Send my book on WhatsApp", "أرسل كتابي على واتساب"]} emailLabel={["Send by email", "أرسل بالبريد"]} />
              <button type="button" disabled={!!busy} onClick={savePdf} className={plainButton}><FaFilePdf size={15} aria-hidden="true" /> {t(["Save it as a PDF", "احفظه بصيغة PDF"])} <FaDownload size={12} aria-hidden="true" /></button>
              <p className="text-sm text-gray-600">{t(["We reply with the price and the day it is ready. Nothing is printed before you agree.", "نرد بالسعر وموعد التجهيز، ولا نطبع قبل موافقتك."])}</p>
            </section>
          </div>
        </div>
      )}
    </div>
  );
};

export default MemoryBook;
