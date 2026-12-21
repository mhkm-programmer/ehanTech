import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FaCamera, FaDownload, FaMagic } from "react-icons/fa";
import { PageActions } from "./PaperDesk";
import { cutOut, headOf, personMask } from "./cutout";
import { SizeField, Slider, Swatches, Tick } from "./controls";
import { FileButton, SelectField, ShareButton, download, photoError, photoToCanvas, plainButton, primaryButton } from "./ui";
import { drawOutfit, fitOf, outfitColours, outfits } from "./outfits";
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

const PassportPhoto = () => {
  const [photo, setPhoto] = useState(null);
  const [mask, setMask] = useState(null);
  const [size, setSize] = useState("35x45");
  const [own, setOwn] = useState([35, 45]);
  const [color, setColor] = useState("#FFFFFF");
  const [change, setChange] = useState(true);
  const [spot, setSpot] = useState({ x: 0, y: 0, zoom: 1, turn: 0 }); // x, y: shares of the photo's own size
  const [light, setLight] = useState(0);
  const [paper, setPaper] = useState("photo");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);
  const [single, setSingle] = useState(null);
  const [outfit, setOutfit] = useState("none");
  const [cloth, setCloth] = useState({ colour: "", lift: 0, size: 1 });
  const [autoFit, setAutoFit] = useState(true);
  const [count, setCount] = useState(0); // 0 fills the sheet
  const view = useRef(null);
  const drag = useRef(null);

  const [w, h] = useMemo(() => (size === "own" ? own : size.split("x").map(Number)), [size, own]);
  const person = useMemo(() => (photo && mask && change ? cutOut(photo, mask) : photo), [photo, mask, change]);
  const sheet = layout([w, h], paperSize[paper]);
  const [across, down] = sheet.grid;
  const fits = across * down;
  const copies = count > 0 ? Math.min(count, fits) : fits;

  /** Draws the finished photo at `k` pixels per millimetre. */
  const draw = useCallback((k) => {
    const canvas = document.createElement("canvas");
    [canvas.width, canvas.height] = [Math.round(w * k), Math.round(h * k)];
    const c = canvas.getContext("2d");
    c.fillStyle = change ? color : "#FFFFFF";
    c.fillRect(0, 0, canvas.width, canvas.height);
    // At zoom 1 the picture just covers the frame.
    const scale = Math.max(canvas.width / person.width, canvas.height / person.height) * spot.zoom;
    c.translate(canvas.width / 2, canvas.height / 2);
    c.rotate((spot.turn * Math.PI) / 180);
    c.scale(scale, scale);
    c.translate(spot.x * person.width, spot.y * person.height);
    c.imageSmoothingQuality = "high";
    c.drawImage(person, -person.width / 2, -person.height / 2);
    // Fit the clothes to the person's own neck and shoulders, drawn the same way.
    let outline = null;
    if (outfit !== "none" && autoFit && mask) {
      outline = document.createElement("canvas");
      [outline.width, outline.height] = [canvas.width, canvas.height];
      const o = outline.getContext("2d");
      o.setTransform(c.getTransform());
      o.drawImage(mask, -person.width / 2, -person.height / 2, person.width, person.height);
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    const head = {
      x: canvas.width / 2,
      y: (HEAD[0] + HEAD[1] / 2) * canvas.height,
      rx: (HEAD[1] * canvas.height * 0.74) / 2,
      ry: (HEAD[1] / 2) * canvas.height,
    };
    if (outline) {
      // The clothes are cut to the person's own outline, so they follow the real
      // neck and shoulders and hide the clothes in the photo.
      const fit = fitOf(outline, HEAD[0] + HEAD[1]);
      drawOutfit(c, outfit, canvas.width, canvas.height, head, { ...cloth, fit, part: "shawl" });
      const layer = document.createElement("canvas");
      [layer.width, layer.height] = [canvas.width, canvas.height];
      const l = layer.getContext("2d");
      drawOutfit(l, outfit, canvas.width, canvas.height, head, { ...cloth, fit, cover: true, part: "body" });
      l.globalCompositeOperation = "destination-in";
      l.drawImage(outline, 0, 0);
      c.drawImage(layer, 0, 0);
    } else drawOutfit(c, outfit, canvas.width, canvas.height, head, cloth);
    if (light) {
      c.globalCompositeOperation = light > 0 ? "soft-light" : "multiply";
      c.globalAlpha = Math.abs(light);
      c.fillStyle = light > 0 ? "#FFFFFF" : "#9A9A9A";
      c.fillRect(0, 0, canvas.width, canvas.height);
    }
    return canvas;
  }, [person, mask, w, h, color, change, spot, light, outfit, cloth, autoFit]);

  /** Puts the head in the right place and size. */
  const frameHead = useCallback((image, shape) => {
    const head = shape && headOf(shape);
    if (!head) { setSpot({ x: 0, y: 0, zoom: 1, turn: 0 }); return; }
    const cover = Math.max(w / image.width, h / image.height);
    const zoom = Math.min(Math.max((HEAD[1] * h) / (head.height * cover), 0.5), 5);
    const scale = cover * zoom;
    setSpot({ x: 0.5 - head.middle / image.width, y: 0.5 - head.top / image.height + ((HEAD[0] - 0.5) * h) / (image.height * scale), zoom, turn: 0 });
  }, [w, h]);
  useEffect(() => { if (photo && mask) frameHead(photo, mask); }, [photo, mask, frameHead]);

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
      setMask(null);
      setSpot({ x: 0, y: 0, zoom: 1, turn: 0 });
      setPhoto(image);
      setBusy(true);
      try {
        setMask(await personMask(image));
      } catch {
        setProblem(["The background could not be changed on this device. Take the photo in front of a plain wall, then place it by hand.", "تعذر تغيير الخلفية على هذا الجهاز. التقط الصورة أمام جدار سادة ثم اضبطها يدوياً."]);
      }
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
    const one = draw(k);
    const [left, top] = [(pw - across * (w + sheet.gap) + sheet.gap) / 2, (ph - down * (h + sheet.gap) + sheet.gap) / 2];
    c.strokeStyle = "#B5B5B5";
    c.lineWidth = 0.1;
    for (let j = 0; j < down; j++)
      for (let i = 0; i < across; i++) {
        const [x, y] = [left + i * (w + sheet.gap), top + j * (h + sheet.gap)];
        if (j * across + i >= copies) continue;
        c.drawImage(one, x, y, w, h);
        c.strokeRect(x, y, w, h);
      }
    return [{ canvas, size: sheet.size }];
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-start">
      <div className="bg-limestone rounded-md p-5 sm:p-8 flex flex-col items-center gap-5">
        {photo ? (
          <>
            <div className="relative w-full max-w-[340px] shadow-md ring-1 ring-black/10" style={{ aspectRatio: `${w} / ${h}` }}>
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
            <p className="text-center text-gray-700">{busy ? t(["Finding the face and changing the background...", "جارٍ تحديد الوجه وتغيير الخلفية..."]) : t(["Drag the photo so the head fills the oval. The line is not printed.", "اسحب الصورة حتى يملأ الرأس الشكل البيضاوي. الخط لا يُطبع."])}</p>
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
              <SelectField label={["Clothes", "الملابس"]} value={outfit} options={outfits} onChange={(v) => { setOutfit(v); setCloth({ ...cloth, colour: "" }); }} />
              {outfit !== "none" && (
                <>
                  {mask && <Tick label={["Fit to my neck and shoulders", "ملاءمة الرقبة والكتفين تلقائياً"]} checked={autoFit} onChange={setAutoFit} />}
                  <Swatches label={["Colour", "اللون"]} colors={outfitColours[outfit]} value={cloth.colour || outfitColours[outfit][0][0]} onChange={(colour) => setCloth({ ...cloth, colour })} />
                  <div className="grid grid-cols-2 gap-4">
                    <Slider label={["Up or down", "أعلى أو أسفل"]} min={-0.12} max={0.12} step={0.005} value={cloth.lift} onChange={(lift) => setCloth({ ...cloth, lift })} />
                    <Slider label={["Width", "العرض"]} min={0.6} max={1.5} step={0.01} value={cloth.size} onChange={(v) => setCloth({ ...cloth, size: v })} />
                  </div>
                  <p className="text-sm text-gray-600">{t(["The clothes follow your neck and shoulders. Use the sliders to fine-tune. Some offices do not accept changed clothes.", "تتبع الملابس رقبتك وكتفيك، واستخدم الأشرطة للضبط الدقيق. بعض الجهات لا تقبل تغيير الملابس."])}</p>
                </>
              )}
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <Slider label={["Zoom", "تكبير"]} min={0.5} max={5} step={0.01} value={spot.zoom} onChange={(zoom) => setSpot({ ...spot, zoom })} />
              <Slider label={["Straighten", "تعديل الميل"]} min={-15} max={15} step={0.5} value={spot.turn} onChange={(turn) => setSpot({ ...spot, turn })} />
              <Slider label={["Brightness", "الإضاءة"]} min={-0.5} max={0.5} value={light} onChange={setLight} />
            </div>
            <div className="flex flex-wrap gap-3">
              {mask && <button type="button" onClick={() => frameHead(photo, mask)} className={plainButton}><FaMagic size={14} aria-hidden="true" /> {t(["Place the head for me", "اضبط الرأس تلقائياً"])}</button>}
              <FileButton onFile={open}><FaCamera size={15} aria-hidden="true" /> {t(["Another photo", "صورة أخرى"])}</FileButton>
            </div>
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
