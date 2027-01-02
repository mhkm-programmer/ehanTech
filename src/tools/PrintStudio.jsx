import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { FaDownload, FaFilePdf, FaImage, FaRedo, FaUndo } from "react-icons/fa";
import { LayerPanel, LayerStage } from "./LayerEditor";
import { Swatches, classes } from "./controls";
import { covered, extent, retext, spread } from "./designLayers";
import { makeSides, monogram, paletteOf, palettes, sampleInfo, templatesFor } from "./printTemplates";
import { drawMock, drawSide, readyMock, sideCanvas } from "./printMock";
import { makePdf } from "./paper";
import { previewColours } from "./shopPreview";
import { FileButton, TextField, download, photoError, photoToCanvas, plainButton, remember, toBlob } from "./ui";
import { t } from "../i18n";

const tab = (on) => `min-h-[44px] px-4 rounded-md border text-sm font-semibold transition-colors ${on ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-800 hover:border-maroon hover:text-maroon"}`;
const papers = [["#FFFFFF", ["White", "أبيض"]], ["#FBF5EA", ["Cream", "كريمي"]], ["#1D1C20", ["Black", "أسود"]], ["#8A1538", ["Maroon", "عنابي"]], ["#17305C", ["Navy", "كحلي"]], ["#1F5A44", ["Green", "أخضر"]], ["#D9B779", ["Gold", "ذهبي"]], ["#E9EDF0", ["Light grey", "رمادي فاتح"]]];

/** A small picture of a ready design. */
const Thumb = ({ format, look, info, colour, name, on, onPick }) => {
  const ref = useRef(null);
  useEffect(() => {
    const [side] = makeSides(format, look.template, look.palette, info, colour);
    if (format.clear) {
      const c = ref.current;
      const art = sideCanvas(side, format, 150);
      [c.width, c.height] = [art.width, art.height];
      const g = c.getContext("2d");
      g.fillStyle = format.family === "stamp" ? "#FFFFFF" : colour;
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(art, 0, 0);
    } else drawSide(ref.current, side, format, 150);
  }, [format, look.template, look.palette, info, colour]);
  return (
    <button type="button" aria-pressed={on} onClick={onPick} className={`shrink-0 w-28 p-1.5 rounded-md border bg-white text-xs leading-snug text-ink ${classes.focus} ${on ? "border-maroon ring-1 ring-maroon" : "border-gray-300 hover:border-maroon"}`}>
      <span className="h-20 grid place-items-center"><canvas ref={ref} aria-hidden="true" className="max-w-full max-h-20 shadow ring-1 ring-black/10" /></span>
      <span className="block mt-1.5">{t(name)}</span>
    </button>
  );
};

/** Undo and redo; edits in a row with the same key count as one. */
const reducer = ({ past, now, future, key }, action) => {
  if (action.type === "undo") return past.length ? { past: past.slice(0, -1), now: past.at(-1), future: [now, ...future] } : { past, now, future };
  if (action.type === "redo") return future.length ? { past: [...past, now], now: future[0], future: future.slice(1) } : { past, now, future };
  const next = action.edit(now);
  return next === now ? { past, now, future, key } : { past: action.key && action.key === key ? past : [...past.slice(-39), now], now: next, future: [], key: action.key };
};

/** The pictures of a design to send: the finished product, then each side ready to print. */
export const designPictures = (design) => [
  { name: "finished", canvas: drawMock(document.createElement("canvas"), design.sides, design.format, design.colour) },
  ...design.sides.map((side, i) => ({ name: design.sides.length > 1 ? ["front", "back"][i] : "print", canvas: sideCanvas(side, design.format, Math.max(...design.format.size) > 400 ? 1000 : 1400) })),
];

/**
 * The live editor of a printed product. Every piece of a ready design can be changed, moved
 * or removed. `onChange(design)` hears of each change: { format, sides, colour, info, touched }.
 */
const PrintStudio = ({ format: given, name, onChange, kept = null, onKeep, tint = "#FFFFFF" }) => {
  // The same format stays the same object, so nothing is drawn twice.
  const key = JSON.stringify(given);
  const format = useMemo(() => JSON.parse(key), [key]);
  const ready = templatesFor(format.family);
  const [state, dispatch] = useReducer(reducer, null, () => {
    // Every product begins clean. What was made before for this one comes back.
    if (kept) return kept;
    const info = { ...sampleInfo(), logo: null };
    const look = { template: ready[0][0], palette: "maroon" };
    const colour = tint; // the product's own colour to begin with
    return { past: [], future: [], now: { info, look, colour, own: false, sides: makeSides(format, look.template, look.palette, info, colour) } };
  });
  const { now } = state;
  const [other, setOther] = useState(() => kept?.other || {}); // what was made of each ready design, by its name
  const plainInfo = useMemo(() => ({ ...sampleInfo(), logo: null }), []);
  const plainWords = useMemo(() => { const { logo, ...words } = plainInfo; return JSON.stringify(words); }, [plainInfo]); // eslint-disable-line no-unused-vars
  const [at, setAt] = useState(0);
  const [view, setView] = useState("design"); // or "finished"
  const [chosen, setChosen] = useState(null);
  const [bad, setBad] = useState(false);
  const [all, setAll] = useState(false); // every ready design at once, not in one row
  const canvas = useRef(null);
  const finished = useRef(null);
  const [sx] = spread(format.aspect);
  const side = now.sides[Math.min(at, now.sides.length - 1)];
  const edit = useCallback((change, same) => dispatch({ edit: change, key: same }), []);

  // Another size or shape lays the ready design out again, unless it was changed by hand.
  const shape = useRef(key);
  useEffect(() => {
    if (shape.current === key) return;
    shape.current = key;
    edit((d) => ({ ...d, sides: d.own && d.sides.length === (format.sides || 1) ? d.sides : makeSides(format, d.look.template, d.look.palette, d.info, d.colour) }));
  }, [key, format, edit]);
  const [mocked, setMocked] = useState(0); // goes up when the picture of the product has arrived
  useEffect(() => { let live = true; readyMock(format).then(() => live && setMocked((n) => n + 1)); return () => { live = false; }; }, [format]);
  const [fonts, setFonts] = useState(false);
  useEffect(() => { let live = true; document.fonts?.ready.then(() => live && setFonts(true)); return () => { live = false; }; }, []);
  useEffect(() => { if (view === "design") drawSide(canvas.current, side, format, 800); else drawMock(finished.current, now.sides, format, now.colour); }, [side, format, view, now.sides, now.colour, fonts, mocked]);
  const touched = state.past.length > 0;
  const tell = useRef(onChange);
  tell.current = onChange;
  useEffect(() => { tell.current({ format, sides: now.sides, colour: now.colour, info: now.info, look: now.look, own: now.own, touched }); }, [format, now, touched]);
  // The name, phone and address are kept for the button "Use my details", never put in by themselves.
  const [mine] = useState(() => remember.get("print-info", null));
  useEffect(() => { if (touched) { const { logo, ...words } = now.info; if (JSON.stringify(words) !== plainWords) remember.set("print-info", words); } }, [now.info, touched, plainWords]); // eslint-disable-line no-unused-vars
  const last = useRef(null);
  last.current = touched ? { ...state, other } : null;
  const keep = useRef(onKeep);
  keep.current = onKeep;
  useEffect(() => () => keep.current?.(last.current), []);

  const setLayers = (next) => edit((d) => { const i = Math.min(at, d.sides.length - 1); const layers = typeof next === "function" ? next(d.sides[i].layers) : next; return { ...d, own: true, sides: d.sides.map((s, k) => (k === i ? { ...s, layers } : s)) }; }, `layers ${at}`);
  const setLook = (look) => {
    setChosen(null); setView("design");
    const next = look.template && look.template !== now.look.template ? look.template : null;
    if (next) {
      // Another ready design begins clean, and this one waits as it was left.
      setAt(0);
      setOther({ ...other, [now.look.template]: now });
      edit((d) => other[next] || { ...d, look: { ...d.look, template: next }, info: plainInfo, own: false, sides: makeSides(format, next, d.look.palette, plainInfo, d.colour) });
      return;
    }
    edit((d) => { const all2 = { ...d.look, ...look }; return { ...d, look: all2, own: false, sides: keepPhotos(d.sides, makeSides(format, all2.template, all2.palette, d.info, d.colour)) }; });
  };
  /** The words and the logo of the design before, put on this one. */
  const bring = (words) => edit((d) => { const info = { ...d.info, ...words }; return { ...d, info, own: false, sides: keepPhotos(d.sides, makeSides(format, d.look.template, d.look.palette, info, d.colour)) }; });
  const fresh = () => { setChosen(null); setAt(0); setOther({}); edit((d) => ({ ...d, info: plainInfo, own: false, colour: tint, sides: makeSides(format, d.look.template, d.look.palette, plainInfo, tint) })); };
  // The last design in this studio that has words of the customer.
  const brought = Object.entries(other).filter(([k, d]) => k !== now.look.template && d.info !== plainInfo && d.info.name !== plainInfo.name).at(-1)?.[1].info || mine;
  /** Photos and logos that were added go along to another ready design. */
  const keepPhotos = (old, next) => {
    const photos = old.flatMap((s) => s.layers).filter((l) => l.role === "photo" && !l.sample).map((l) => l.image);
    return next.map((s) => ({ ...s, layers: s.layers.map((l) => (l.role === "photo" && photos.length ? { ...l, image: covered(photos.shift(), l.ratio), sample: false } : l)) }));
  };
  /** One of the customer's details changes everywhere it is shown. */
  const setInfo = (role, value) => edit((d) => ({
    ...d, info: { ...d.info, [role]: value },
    sides: d.sides.map((s) => ({ ...s, layers: s.layers.map((l) => {
      if (role === "logo" && l.role === "logo") { const long = l.size * Math.max(1, l.ratio); const image = value || monogram(d.info.name, l.back, l.mark); const ratio = image.height / image.width; return { ...l, image, ratio, size: ratio > 1 ? long / ratio : long }; }
      if (role === "name" && l.role === "logo" && !d.info.logo) return { ...l, image: monogram(value, l.back, l.mark) };
      if (l.role !== role || role === "logo") return l;
      if (l.type === "arc") return { ...l, text: value.replace(/\n/g, " ").toUpperCase() };
      let next = retext(l, value, sx);
      const room = 400 * sx * 0.94;
      if (extent(next)[0] > room) next = { ...next, size: Math.max((next.size * room) / extent(next)[0], 6), x: 200 };
      return next;
    }) })),
  }), `info ${role}`);
  const addPhotos = async (files) => {
    try {
      const images = await Promise.all([...files].map((f) => photoToCanvas(f, 1800)));
      setBad(false);
      // They fill the empty places first.
      edit((d) => ({ ...d, own: true, sides: d.sides.map((s) => ({ ...s, layers: s.layers.map((l) => (l.role === "photo" && l.sample && images.length ? { ...l, image: covered(images.shift(), l.ratio), sample: false } : l)) })) }));
    } catch { setBad(true); }
  };
  const addLogo = async (file) => { try { setInfo("logo", await photoToCanvas(file, 900)); setBad(false); } catch { setBad(true); } };
  const places = now.sides.flatMap((s) => s.layers).filter((l) => l.role === "photo");
  const savePdf = async () => download(await makePdf(now.sides.map((s) => { const art = sideCanvas(s, format, 1400); const page = Object.assign(document.createElement("canvas"), { width: art.width, height: art.height }); const c = page.getContext("2d"); c.fillStyle = "#FFFFFF"; c.fillRect(0, 0, page.width, page.height); c.drawImage(art, 0, 0); return { canvas: page, size: format.size }; }), name), "design.pdf");
  const savePicture = async () => { for (const { name: part, canvas: picture } of designPictures({ ...now, format }).slice(view === "design" ? 1 : 0, view === "design" ? undefined : 1)) download(await toBlob(picture), `design-${part}.png`); };
  const mm = Math.max(...format.size) >= 1000 ? `${format.size.map((n) => n / 1000).join(" × ")} m` : `${format.size.map((n) => n / 10).join(" × ")} cm`;
  const backdrop = format.clear && format.family !== "stamp" ? now.colour : "#FFFFFF";

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-start">
      <div className="sticky top-16 lg:top-24 z-20 p-3 sm:p-4 lg:p-6 bg-limestone rounded-t-lg lg:rounded-s-lg lg:rounded-te-none border-b lg:border-b-0 border-gray-200">
        <div className="flex gap-2 mb-3 relative overflow-x-auto no-scrollbar [&>*]:shrink-0">
          {now.sides.map((_, i) => <button key={i} type="button" aria-pressed={view === "design" && at === i} onClick={() => { setAt(i); setChosen(null); setView("design"); }} className={tab(view === "design" && at === i)}>{now.sides.length > 1 ? t([["Front", "الأمام"], ["Back", "الخلف"]][i]) : t(["Your design", "تصميمك"])}</button>)}
          <button type="button" aria-pressed={view === "finished"} onClick={() => setView("finished")} className={tab(view === "finished")}>{t(["Finished", "الشكل النهائي"])}</button>
          <button type="button" aria-label={t(["Undo", "تراجع"])} disabled={!state.past.length} onClick={() => dispatch({ type: "undo" })} className={`${plainButton} !px-3`}><FaUndo size={13} aria-hidden="true" /></button>
          <button type="button" aria-label={t(["Redo", "إعادة"])} disabled={!state.future.length} onClick={() => dispatch({ type: "redo" })} className={`${plainButton} !px-3`}><FaRedo size={13} aria-hidden="true" /></button>
        </div>
        <div className={`mx-auto ${view === "design" ? "" : "hidden"}`} style={{ width: `min(100%, calc(${format.aspect} * min(46dvh, 520px)))` }}>
          <div className="shadow-lg ring-1 ring-black/10 rounded-md" style={{ backgroundColor: backdrop }}>
            <LayerStage layers={side.layers} chosen={chosen} onChoose={setChosen} onChange={setLayers} aspect={format.aspect}>
              <canvas ref={canvas} role="img" aria-label={t(["Your design", "تصميمك"])} className="block w-full h-auto" />
            </LayerStage>
          </div>
        </div>
        <canvas ref={finished} width="800" height="800" role="img" aria-label={t(["The finished product", "المنتج النهائي"])} className={`mx-auto rounded-md w-[min(100%,46dvh)] lg:w-full h-auto ${view === "finished" ? "block" : "hidden"}`} />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-gray-700">
          <span className="hidden sm:inline">{view === "design" ? t(["Tap any piece to change it. Drag to move it.", "اضغط على أي جزء لتعديله، واسحبه لتحريكه."]) : t(["This is how it will look.", "هكذا سيبدو المنتج."])}</span>
          <strong className="font-semibold text-ink" dir="ltr">{mm}</strong>
        </div>
      </div>

      <div className="min-w-0 flex flex-col gap-6 p-4 sm:p-6">
        <div>
          <h4 className="font-bold text-ink">{t(["Choose a ready design", "اختر تصميماً جاهزاً"])}</h4>
          <div className={`mt-2 -mx-1 px-1 py-1 flex gap-2 relative ${all ? "flex-wrap" : "overflow-x-auto"}`}>
            {ready.map(([template, label]) => <Thumb key={template} format={format} look={{ ...now.look, template }} info={template === now.look.template ? now.info : other[template]?.info || plainInfo} colour={now.colour} name={label} on={!now.own && now.look.template === template} onPick={() => setLook({ template })} />)}
          </div>
          {ready.length > 5 && <button type="button" onClick={() => setAll(!all)} className="mt-1 min-h-[40px] text-sm font-semibold text-maroon underline underline-offset-4">{all ? t(["Show them in one row", "عرضها في صف واحد"]) : t([`See all ${ready.length} designs`, `عرض كل التصاميم (${ready.length})`])}</button>}
          {format.family !== "stamp" && <div role="group" aria-label={t(["Colours", "الألوان"])} className="mt-3 flex flex-wrap gap-2">
            {palettes.map(([palette, label, main, second]) => <button key={palette} type="button" aria-pressed={now.look.palette === palette} aria-label={t(label)} title={t(label)} onClick={() => setLook({ palette })} className={`w-11 h-11 rounded-full overflow-hidden border-4 ${classes.focus} ${now.look.palette === palette ? "border-maroon" : "border-white ring-1 ring-gray-300"}`} style={{ background: `linear-gradient(135deg, ${main} 50%, ${second} 50%)` }} />)}
            {[0, 1].map((n) => { const [, , ...two] = paletteOf(now.look.palette); return <label key={n} className="inline-flex items-center gap-2 text-sm font-medium text-gray-700">{n ? t(["Second", "الثاني"]) : t(["Your own", "من اختيارك"])}<input type="color" value={two[n]} onChange={(e) => setLook({ palette: `own ${n ? two[0] : e.target.value} ${n ? e.target.value : two[1]}` })} className="w-11 h-11 rounded border border-gray-300 bg-white" /></label>; })}
          </div>}
        </div>
        <div className="flex flex-col gap-3">
          <h4 className="font-bold text-ink">{t(["Your details", "بياناتك"])}</h4>
          <div className="flex flex-wrap gap-2 empty:hidden">
            {brought && brought !== now.info && <button type="button" onClick={() => bring(brought)} className={`${plainButton} !px-3 text-sm`}>{t(["Use my details from the design before", "استخدم بياناتي من التصميم السابق"])}</button>}
            {touched && <button type="button" onClick={fresh} className={`${plainButton} !px-3 text-sm`}>{t(["Start again, clean", "ابدأ من جديد"])}</button>}
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <TextField label={["Company or name", "الشركة أو الاسم"]} rows={1} maxLength={180} value={now.info.name} onChange={(v) => setInfo("name", v)} />
            <TextField label={["What you do", "نشاطك"]} rows={1} maxLength={270} value={now.info.line} onChange={(v) => setInfo("line", v)} />
            <TextField label={["Phone", "الهاتف"]} rows={1} maxLength={120} value={now.info.phone} onChange={(v) => setInfo("phone", v)} />
            <TextField label={["Address or website", "العنوان أو الموقع"]} rows={1} maxLength={270} value={now.info.more} onChange={(v) => setInfo("more", v)} />
          </div>
          <div className="flex flex-wrap gap-2">
            <FileButton onFile={addLogo} className={plainButton}><FaImage size={14} aria-hidden="true" /> {now.info.logo ? t(["Change the logo", "تغيير الشعار"]) : t(["Add your logo", "أضف شعارك"])}</FileButton>
            {places.length > 0 && <FileButton multiple onFile={addPhotos} className={plainButton}><FaImage size={14} aria-hidden="true" /> {t(["Add your photos", "أضف صورك"])} ({places.filter((l) => !l.sample).length}/{places.length})</FileButton>}
          </div>
          {bad && <p role="alert" className="text-red-700">{t(photoError)}</p>}
        </div>
        {format.clear && format.family !== "stamp"
          ? <Swatches label={["Colour of the product", "لون المنتج"]} colors={previewColours} value={now.colour} onChange={(colour) => edit((d) => ({ ...d, colour, sides: d.own ? d.sides : makeSides(format, d.look.template, d.look.palette, d.info, colour) }), "colour")} />
          : format.family !== "stamp" && <Swatches label={["Background", "الخلفية"]} colors={papers} value={side.paper || "#FFFFFF"} onChange={(paper) => edit((d) => ({ ...d, own: true, sides: d.sides.map((s, i) => (i === at ? { ...s, paper } : s)) }), "paper")} />}
        <div>
          <h4 className="mb-2 font-bold text-ink">{t(["Add or change anything", "أضف أو غيّر أي شيء"])}</h4>
          <LayerPanel layers={side.layers} chosen={chosen} onChoose={(id) => { setChosen(id); setView("design"); }} onChange={setLayers} ink="#1F1D24" aspect={format.aspect} whole={["Cover the whole side", "تغطية الوجه كاملاً"]} />
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={savePicture} className={plainButton}><FaDownload size={13} aria-hidden="true" /> {t(["Save picture", "حفظ الصورة"])}</button>
          <button type="button" onClick={savePdf} className={plainButton}><FaFilePdf size={14} aria-hidden="true" /> {t(["Save PDF for printing", "حفظ PDF للطباعة"])}</button>
        </div>
      </div>
    </div>
  );
};

export default PrintStudio;
