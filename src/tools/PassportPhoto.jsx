import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FaCamera, FaDownload, FaMagic, FaTimes } from "react-icons/fa";
import { PageActions } from "./PaperDesk";
import { findBody, guessBody, moveBody } from "./body";
import { cutOut, headOf, personMask } from "./cutout";
import { SizeField, Slider, Swatches, Tick, classes } from "./controls";
import { FileButton, SelectField, ShareButton, download, photoError, photoToCanvas, plainButton, primaryButton } from "./ui";
import { clearClothes, drawNeck, drawOutfit, drawOutfitSample, outfitColours, outfits, tieColours } from "./outfits";
import { t } from "../i18n";

const sizes = [
  ["35x45", ["35 x 45 mm, the most common", "35 × 45 مم، الأكثر استخداماً"]],
  ["38x48", ["38 x 48 mm", "38 × 48 مم"]],
  ["40x60", ["40 x 60 mm", "40 × 60 مم"]],
  ["51x51", ["51 x 51 mm (2 x 2 inch)", "51 × 51 مم (2 × 2 بوصة)"]],
  ["30x40", ["30 x 40 mm", "30 × 40 مم"]],
  ["own", ["Another size", "مقاس آخر"]],
];
const papers = [["photo", ["Photo paper, 10 x 15 cm", "ورق صور 10 × 15 سم"]], ["a4", ["A4 paper", "ورق A4"]]];
const paperSize = { photo: [152, 102], a4: [210, 297] };
const colors = [["#FFFFFF", ["White", "أبيض"]], ["#D8E6F3", ["Light blue", "أزرق فاتح"]], ["#2F6DB5", ["Blue", "أزرق"]], ["#E8E8E8", ["Light grey", "رمادي فاتح"]], ["#C8102E", ["Red", "أحمر"]]];
const HEAD = [0.09, 0.7]; // space above the head, and the head's height, as shares of the photo
const MM = ["mm", "مم"];

/** How many photos fit on a sheet, upright or with the sheet turned. */
const layout = ([w, h], paper) => {
  const [gap, edge] = [2, 4];
  const count = ([pw, ph]) => [Math.floor((pw - edge * 2 + gap) / (w + gap)), Math.floor((ph - edge * 2 + gap) / (h + gap))];
  const ways = [paper, [...paper].reverse()].map((size) => ({ size, grid: count(size) }));
  return { gap, ...ways.sort((a, b) => b.grid[0] * b.grid[1] - a.grid[0] * a.grid[1])[0] };
};

const layerOf = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });

const freshCloth = { colour: "", tieColour: tieColours[0][0], lift: 0, size: 1 };
const freshSpot = { x: 0, y: 0, zoom: 1, turn: 0 };
const MOST = 8; // photos kept at once

/** A person kept for the sheet, small. */
const SmallPhoto = ({ picture, ratio }) => {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current.getContext("2d");
    const { width, height } = ref.current;
    const k = Math.max(width / picture.width, height / picture.height);
    c.clearRect(0, 0, width, height);
    c.drawImage(picture, (width - picture.width * k) / 2, 0, picture.width * k, picture.height * k);
  }, [picture, ratio]);
  return <canvas ref={ref} width={Math.round(120 * ratio)} height="120" aria-hidden="true" className="block h-16 w-auto rounded-sm" />;
};

/** One of the clothes to choose from, shown on a plain figure. */
const OutfitTile = ({ kind, label, on, onPick }) => {
  const ref = useRef(null);
  useEffect(() => drawOutfitSample(ref.current, kind), [kind]);
  return (
    <button type="button" aria-pressed={on} onClick={onPick} className={`shrink-0 w-[5.5rem] sm:w-auto p-1.5 rounded-md border bg-white text-xs sm:text-sm leading-tight text-ink ${classes.focus} ${on ? "border-maroon ring-1 ring-maroon font-semibold" : "border-gray-300 hover:border-maroon"}`}>
      <canvas ref={ref} width="168" height="192" aria-hidden="true" className="block w-full h-auto rounded-sm mb-1.5" />
      {t(label)}
    </button>
  );
};

const PassportPhoto = () => {
  const [photo, setPhoto] = useState(null);
  const [mask, setMask] = useState(null);
  const [body, setBody] = useState(null); // face, neck and shoulders, see body.js
  const [size, setSize] = useState("35x45");
  const [own, setOwn] = useState([35, 45]);
  const [color, setColor] = useState("#FFFFFF");
  const [change, setChange] = useState(true);
  const [spot, setSpot] = useState(freshSpot); // x, y: shares of the photo's own size
  const [light, setLight] = useState(0);
  const [paper, setPaper] = useState("photo");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);
  const [single, setSingle] = useState(null);
  const [outfit, setOutfit] = useState("none");
  const [cloths, setCloths] = useState({}); // each kind of clothes keeps its own colour and fit
  const [others, setOthers] = useState([]); // earlier photos with everything chosen for them
  const [together, setTogether] = useState(true); // the sheet shows everyone
  const [count, setCount] = useState(0); // 0 fills the sheet
  const view = useRef(null);
  const drag = useRef(null);
  const placed = useRef(false); // a kept photo came back with its own place

  // The same person ready for other clothes, with their own collar taken away.
  const bare = change ? body?.bare : null;
  const cloth = useMemo(() => ({ ...freshCloth, ...cloths[outfit] }), [cloths, outfit]);
  const setCloth = (next) => setCloths({ ...cloths, [outfit]: next });

  const [w, h] = useMemo(() => (size === "own" ? own : size.split("x").map(Number)), [size, own]);
  const person = useMemo(() => (photo && mask && change ? cutOut(photo, mask) : photo), [photo, mask, change]);
  const sheet = layout([w, h], paperSize[paper]);
  const [across, down] = sheet.grid;
  const fits = across * down;
  const copies = count > 0 ? Math.min(count, fits) : fits;

  const now = useMemo(() => ({ person, bare, mask, body, spot, light, outfit, cloth }), [person, bare, mask, body, spot, light, outfit, cloth]);
  /** Draws the finished photo of `who` at `k` pixels per millimetre. */
  const draw = useCallback((k, who = now) => {
    const { person, bare, mask, body, spot, light, outfit, cloth } = who;
    const canvas = document.createElement("canvas");
    [canvas.width, canvas.height] = [Math.round(w * k), Math.round(h * k)];
    const c = canvas.getContext("2d");
    c.fillStyle = change ? color : "#FFFFFF";
    c.fillRect(0, 0, canvas.width, canvas.height);
    // At zoom 1 the picture just covers the frame.
    const scale = Math.max(canvas.width / person.width, canvas.height / person.height) * spot.zoom;
    const place = new DOMMatrix()
      .translate(canvas.width / 2, canvas.height / 2)
      .rotate(spot.turn)
      .scale(scale)
      .translate(spot.x * person.width - person.width / 2, spot.y * person.height - person.height / 2);
    const draped = (picture) => {
      const layer = layerOf(canvas.width, canvas.height);
      const l = layer.getContext("2d");
      l.imageSmoothingQuality = "high";
      l.setTransform(place);
      l.drawImage(picture, 0, 0, person.width, person.height);
      l.setTransform(1, 0, 0, 1, 0, 0);
      return layer;
    };
    const figure = draped((outfit !== "none" && bare) || person);
    if (outfit !== "none") {
      const head = {
        x: canvas.width / 2,
        y: (HEAD[0] + HEAD[1] / 2) * canvas.height,
        rx: (HEAD[1] * canvas.height * 0.74) / 2,
        ry: (HEAD[1] / 2) * canvas.height,
      };
      const frame = body ? moveBody(body, place) : guessBody(canvas.width, canvas.height, head);
      // The person's own shoulders go first, so nothing of the old clothes shows.
      if (mask && change && body) {
        clearClothes(figure.getContext("2d"), outfit, frame, cloth);
        if (outfit !== "abaya") drawNeck(c, frame, cloth);
      }
      c.drawImage(figure, 0, 0);
      drawOutfit(c, outfit, frame, { ...cloth, outline: mask ? draped(mask) : null });
    } else c.drawImage(figure, 0, 0);
    if (light) {
      c.globalCompositeOperation = light > 0 ? "soft-light" : "multiply";
      c.globalAlpha = Math.abs(light);
      c.fillStyle = light > 0 ? "#FFFFFF" : "#9A9A9A";
      c.fillRect(0, 0, canvas.width, canvas.height);
    }
    return canvas;
  }, [now, w, h, color, change]);

  /** Where the picture goes so the head is straight, in the right place and at the right size. */
  const headSpot = useCallback((image, shape, found) => {
    const outline = !found && shape && headOf(shape);
    if (!found && !outline) return freshSpot;
    const crown = found ? found.head.crown : [outline.middle, outline.top];
    const tall = found ? Math.hypot(crown[0] - found.head.chin[0], crown[1] - found.head.chin[1]) : outline.height;
    const turn = found ? Math.min(Math.max(-found.head.tilt, -0.26), 0.26) : 0;
    const cover = Math.max(w / image.width, h / image.height);
    const zoom = Math.min(Math.max((HEAD[1] * h) / (tall * cover), 0.5), 5);
    // The crown goes to the middle, just under the top edge.
    const down = ((HEAD[0] - 0.5) * h) / (cover * zoom);
    return {
      x: 0.5 - (crown[0] - down * Math.sin(turn)) / image.width,
      y: 0.5 - (crown[1] - down * Math.cos(turn)) / image.height,
      zoom,
      turn: Math.round((turn * 1800) / Math.PI) / 10,
    };
  }, [w, h]);
  useEffect(() => {
    if (placed.current) { placed.current = false; return; }
    if (photo && (mask || body)) setSpot(headSpot(photo, mask, body));
  }, [photo, mask, body, headSpot]);

  const keepNow = () => ({ id: `${Date.now()}`, photo, mask, body, spot, light, outfit, cloths, frame: `${w}x${h}`, small: draw(4) });
  /** Brings a kept photo back to be changed; the one on screen is kept in its place. */
  const bringBack = (who) => {
    const mine = keepNow();
    setOthers((all) => all.map((o) => (o.id === who.id ? mine : o)));
    placed.current = who.frame === `${w}x${h}`;
    setPhoto(who.photo);
    setMask(who.mask);
    setBody(who.body);
    setSpot(who.spot);
    setLight(who.light);
    setOutfit(who.outfit);
    setCloths(who.cloths);
  };
  const finishedOf = (who) => ({
    ...who,
    person: who.mask && change ? cutOut(who.photo, who.mask) : who.photo,
    bare: change ? who.body?.bare : null,
    cloth: { ...freshCloth, ...who.cloths[who.outfit] },
    spot: who.frame === `${w}x${h}` ? who.spot : headSpot(who.photo, who.mask, who.body),
  });

  useEffect(() => {
    if (!person) return undefined;
    const picture = draw(12);
    const c = view.current.getContext("2d");
    c.drawImage(picture, 0, 0);
    const job = setTimeout(() => draw(23.62).toBlob(setSingle, "image/jpeg", 0.95), 300); // 600 dots per inch
    return () => clearTimeout(job);
  }, [draw, person]);

  const open = async (file) => {
    try {
      const image = await photoToCanvas(file, 2400);
      setProblem(null);
      // The photo that was here stays, with its clothes and place.
      if (photo) {
        const mine = keepNow();
        setOthers((all) => [...all, mine]);
        setOutfit("none");
        setCloths({});
        setLight(0);
      }
      setMask(null);
      setBody(null);
      setSpot(freshSpot);
      setPhoto(image);
      setBusy(true);
      let shape = null;
      try {
        shape = await personMask(image);
      } catch {
        setProblem(["The background could not be changed on this device. Take the photo in front of a plain wall, then place it by hand.", "تعذر تغيير الخلفية على هذا الجهاز. التقط الصورة أمام جدار سادة ثم اضبطها يدوياً."]);
      }
      try {
        setBody(await findBody(image, shape));
      } catch {
        setBody(null); // the clothes are placed by the oval instead
      }
      setMask(shape);
      setBusy(false);
    } catch {
      setProblem(photoError);
    }
  };
  const move = (e) => {
    if (!drag.current) return;
    const box = view.current.getBoundingClientRect();
    const { from, at } = drag.current;
    const a = (-at.turn * Math.PI) / 180;
    const [dx, dy] = [((e.clientX - from[0]) / box.width) * w, ((e.clientY - from[1]) / box.height) * h];
    const scale = Math.max(w / person.width, h / person.height) * at.zoom;
    setSpot({ ...at, x: at.x + (dx * Math.cos(a) - dy * Math.sin(a)) / scale / person.width, y: at.y + (dx * Math.sin(a) + dy * Math.cos(a)) / scale / person.height });
  };

  /** A sheet of copies with lines to cut along, at true size. */
  const build = async () => {
    const k = 11.81; // 300 dots per inch
    const [pw, ph] = sheet.size;
    const canvas = document.createElement("canvas");
    [canvas.width, canvas.height] = [Math.round(pw * k), Math.round(ph * k)];
    const c = canvas.getContext("2d");
    c.fillStyle = "#FFFFFF";
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.scale(k, k);
    const everyone = [draw(k), ...(together ? others.map((o) => draw(k, finishedOf(o))) : [])];
    const [left, top] = [(pw - across * (w + sheet.gap) + sheet.gap) / 2, (ph - down * (h + sheet.gap) + sheet.gap) / 2];
    c.strokeStyle = "#B5B5B5";
    c.lineWidth = 0.1;
    for (let j = 0; j < down; j++)
      for (let i = 0; i < across; i++) {
        const [x, y] = [left + i * (w + sheet.gap), top + j * (h + sheet.gap)];
        if (j * across + i >= copies) continue;
        c.drawImage(everyone[Math.floor(((j * across + i) * everyone.length) / copies)], x, y, w, h);
        c.strokeRect(x, y, w, h);
      }
    return [{ canvas, size: sheet.size }];
  };

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-2 gap-6 lg:gap-12 lg:items-start">
      <div className={`${photo ? "stay p-3" : "p-5"} lg:p-8 bg-limestone rounded-md flex flex-col items-center gap-2 lg:gap-5`}>
        {photo ? (
          <>
            <div className="relative w-full max-w-[calc(26dvh*var(--shape))] lg:max-w-[340px] shadow-md ring-1 ring-black/10" style={{ aspectRatio: `${w} / ${h}`, "--shape": w / h }}>
              <canvas
                ref={view}
                width={Math.round(w * 12)}
                height={Math.round(h * 12)}
                role="img"
                aria-label={t(["Your photo in the chosen size", "صورتك بالمقاس المختار"])}
                onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { from: [e.clientX, e.clientY], at: spot }; }}
                onPointerMove={move}
                onPointerUp={() => { drag.current = null; }}
                onPointerCancel={() => { drag.current = null; }}
                className="block w-full h-full touch-none cursor-move"
              />
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none" fill="none" stroke="#8A1538" strokeWidth="1.2" strokeDasharray="4 4">
                <ellipse cx="50" cy={(HEAD[0] + HEAD[1] / 2) * 100} rx={((HEAD[1] * h * 0.74) / w / 2) * 100} ry={(HEAD[1] / 2) * 100} vectorEffect="non-scaling-stroke" />
              </svg>
            </div>
            <p className="text-center text-sm lg:text-base text-gray-700">{busy ? t(["Finding the face and changing the background...", "جارٍ تحديد الوجه وتغيير الخلفية..."]) : t(["Drag the photo so the head fills the oval. The line is not printed.", "اسحب الصورة حتى يملأ الرأس الشكل البيضاوي. الخط لا يُطبع."])}</p>
          </>
        ) : (
          <div className="min-h-[340px] flex flex-col items-center justify-center gap-4 text-center">
            <p className="text-lg text-gray-700 max-w-md">{t(["Stand facing the camera in even light, without glasses or a hat. Keep your shoulders in the picture.", "قف مواجهاً للكاميرا في إضاءة متساوية بدون نظارة أو قبعة، مع ظهور الكتفين في الصورة."])}</p>
            <FileButton onFile={open} className={primaryButton}><FaCamera size={16} aria-hidden="true" /> {t(["Take or choose a photo", "التقط أو اختر صورة"])}</FileButton>
          </div>
        )}
        {problem && <p role="alert" className="text-red-700">{t(problem)}</p>}
      </div>

      <div className="flex flex-col gap-5">
        <SelectField label={["Photo size", "مقاس الصورة"]} value={size} options={sizes} onChange={setSize} />
        {size === "own" && (
          <div className="grid grid-cols-2 gap-4">
            <SizeField label={["Width", "العرض"]} unit={MM} value={own[0]} onChange={(n) => setOwn([Math.min(Math.max(n, 15), 90), own[1]])} />
            <SizeField label={["Height", "الارتفاع"]} unit={MM} value={own[1]} onChange={(n) => setOwn([own[0], Math.min(Math.max(n, 15), 90)])} />
          </div>
        )}
        {photo && (
          <>
            {mask && <Tick label={["Change the background", "تغيير الخلفية"]} checked={change} onChange={setChange} />}
            {mask && change && <Swatches label={["Background", "الخلفية"]} colors={colors} value={color} onChange={setColor} />}
            <div className="rounded-md border border-gray-200 p-4 flex flex-col gap-4">
              <div role="group" aria-label={t(["Clothes", "الملابس"])}>
                <p className="text-sm font-medium text-gray-700">{t(["Clothes: tap one and it is fitted to your neck and shoulders", "الملابس: اضغط على أي منها لتُضبط على رقبتك وكتفيك"])}</p>
                <div className="mt-2 -mx-4 px-4 sm:mx-0 sm:px-0 flex sm:grid sm:grid-cols-4 gap-2 relative overflow-x-auto no-scrollbar">
                  {outfits.map(([kind, label]) => (
                    <OutfitTile key={kind} kind={kind} label={label} on={outfit === kind} onPick={() => setOutfit(kind)} />
                  ))}
                </div>
              </div>
              {outfit !== "none" && (
                <>
                  {!body && !busy && <p role="alert" className="text-red-700">{t(["No face was found, so the clothes are placed by the oval. Use a photo from the front with both shoulders showing.", "لم يتم العثور على وجه، لذلك وُضعت الملابس حسب الشكل البيضاوي. استخدم صورة أمامية تظهر فيها الكتفان."])}</p>}
                  <Swatches label={["Colour", "اللون"]} colors={outfitColours[outfit]} value={cloth.colour || outfitColours[outfit][0][0]} onChange={(colour) => setCloth({ ...cloth, colour })} />
                  {outfit === "suit" && <Swatches label={["Tie", "ربطة العنق"]} colors={tieColours} value={cloth.tieColour} onChange={(tieColour) => setCloth({ ...cloth, tieColour })} />}
                  <div className="grid grid-cols-2 gap-4">
                    <Slider label={["Up or down", "أعلى أو أسفل"]} min={-0.3} max={0.3} step={0.01} value={cloth.lift} onChange={(lift) => setCloth({ ...cloth, lift })} />
                    <Slider label={["Width", "العرض"]} min={0.75} max={1.3} step={0.01} value={cloth.size} onChange={(v) => setCloth({ ...cloth, size: v })} />
                  </div>
                  <p className="text-sm text-gray-600">{t(["Use the sliders only if you want to adjust the fit. Some offices do not accept changed clothes.", "استخدم الأشرطة فقط إذا أردت تعديل المقاس. بعض الجهات لا تقبل تغيير الملابس."])}</p>
                </>
              )}
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <Slider label={["Zoom", "تكبير"]} min={0.5} max={5} step={0.01} value={spot.zoom} onChange={(zoom) => setSpot({ ...spot, zoom })} />
              <Slider label={["Straighten", "تعديل الميل"]} min={-15} max={15} step={0.5} value={spot.turn} onChange={(turn) => setSpot({ ...spot, turn })} />
              <Slider label={["Brightness", "الإضاءة"]} min={-0.5} max={0.5} value={light} onChange={setLight} />
            </div>
            <div className="flex flex-wrap gap-3">
              {(mask || body) && <button type="button" onClick={() => setSpot(headSpot(photo, mask, body))} className={plainButton}><FaMagic size={14} aria-hidden="true" /> {t(["Place the head for me", "اضبط الرأس تلقائياً"])}</button>}
              {!busy && others.length < MOST - 1 && <FileButton onFile={open}><FaCamera size={15} aria-hidden="true" /> {t(["Add another photo", "أضف صورة أخرى"])}</FileButton>}
            </div>
            {others.length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-700">{t(["Kept photos. Tap one to change it.", "الصور المحفوظة. اضغط على أي منها لتعديلها."])}</p>
                <ul className="mt-2 flex gap-3 relative overflow-x-auto no-scrollbar py-1">
                  {others.map((o, i) => (
                    <li key={o.id} className="shrink-0 flex items-start gap-1">
                      <button type="button" disabled={busy} aria-label={t([`Photo ${i + 1}`, `صورة ${i + 1}`])} onClick={() => bringBack(o)} className={`p-1 rounded-md border border-gray-300 bg-white hover:border-maroon ${classes.focus}`}><SmallPhoto picture={o.small} ratio={w / h} /></button>
                      <button type="button" aria-label={t([`Remove photo ${i + 1}`, `إزالة الصورة ${i + 1}`])} onClick={() => setOthers((all) => all.filter((x) => x.id !== o.id))} className={`w-8 h-8 flex items-center justify-center rounded-full text-gray-600 hover:text-maroon ${classes.focus}`}><FaTimes size={13} aria-hidden="true" /></button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="border-t border-gray-200 pt-5">
              <h3 className="text-lg font-semibold text-ink">{t(["One photo, for online forms", "صورة واحدة للنماذج الإلكترونية"])}</h3>
              <div className="mt-3 flex flex-wrap gap-3">
                <button type="button" disabled={!single} onClick={() => download(single, `photo-${w}x${h}mm.jpg`)} className={primaryButton}><FaDownload size={14} aria-hidden="true" /> {t(["Save the photo", "حفظ الصورة"])}</button>
                {single && <ShareButton blob={single} name={`photo-${w}x${h}mm.jpg`} />}
              </div>
            </div>
            <div className="border-t border-gray-200 pt-5">
              <h3 className="text-lg font-semibold text-ink">{t([`A sheet to print, ${copies} photos`, `ورقة للطباعة، ${copies} صور`])}</h3>
              <div className="mt-3 flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <SelectField label={["Paper", "الورق"]} value={paper} options={papers} onChange={setPaper} />
                  <label className="block text-sm font-medium text-gray-700">
                    {t(["How many photos", "عدد الصور"])}
                    <input type="number" inputMode="numeric" min="1" max={fits} dir="ltr" placeholder={t([`All ${fits}`, `الكل ${fits}`])} value={count || ""} onChange={(e) => setCount(Math.max(0, Math.min(fits, Math.round(Number(e.target.value)) || 0)))} className="mt-1.5 w-full min-h-[44px] px-3 bg-white border border-gray-300 rounded-md text-ink focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20" />
                  </label>
                </div>
                <div className="flex flex-wrap gap-2">
                  {[2, 4, 6, 8].filter((n) => n <= fits).map((n) => (
                    <button key={n} type="button" aria-pressed={copies === n} onClick={() => setCount(n)} className={`min-h-[40px] px-4 rounded-full border text-sm font-semibold ${copies === n ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-700"}`}>{t([`${n} photos`, `${n} صور`])}</button>
                  ))}
                  <button type="button" aria-pressed={count === 0} onClick={() => setCount(0)} className={`min-h-[40px] px-4 rounded-full border text-sm font-semibold ${count === 0 ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-700"}`}>{t([`Fill the sheet (${fits})`, `ملء الورقة (${fits})`])}</button>
                </div>
                {others.length > 0 && <Tick label={["Put all the kept photos on the sheet", "ضع كل الصور المحفوظة على الورقة"]} checked={together} onChange={setTogether} />}
                <PageActions build={build} name={`photos-${w}x${h}mm`} title={t(["Passport photos", "صور شخصية"])} />
              </div>
            </div>
          </>
        )}
        <p className="text-sm text-gray-600">{t(["Offices ask for different sizes and backgrounds, and some refuse edited photos. Check their rules first. Print at 100% size.", "تختلف المقاسات والخلفيات المطلوبة من جهة إلى أخرى، وبعض الجهات لا تقبل الصور المعدلة. تأكد من الشروط أولاً واطبع بحجم 100%."])}</p>
      </div>
    </div>
  );
};

export default PassportPhoto;
