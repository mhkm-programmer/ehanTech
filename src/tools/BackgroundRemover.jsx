import { useCallback, useEffect, useRef, useState } from "react";
import { FaArrowsAlt, FaCamera, FaDownload, FaEraser, FaImage, FaPaintBrush, FaUndo } from "react-icons/fa";
import { copyOf, cutOut, personMask, plainMask, solidMask, trimmed } from "./cutout";
import { Slider, Swatches } from "./controls";
import { drawLayers, pictureLayer } from "./designLayers";
import { LayerPanel, LayerStage } from "./LayerEditor";
import { FileButton, SelectField, ShareButton, download, photoError, photoToCanvas, plainButton, primaryButton, toBlob } from "./ui";
import { t } from "../i18n";

const subjects = [["person", ["A person", "شخص"]], ["plain", ["A product, logo or signature on a plain background", "منتج أو شعار أو توقيع على خلفية سادة"]]];
const backs = [["clear", ["None (transparent)", "بدون (شفافة)"]], ["colour", ["A colour", "لون"]], ["picture", ["My own picture", "صورة من جهازي"]]];
const colors = [["#FFFFFF", ["White", "أبيض"]], ["#D8E6F3", ["Light blue", "أزرق فاتح"]], ["#2F6DB5", ["Blue", "أزرق"]], ["#E8E8E8", ["Light grey", "رمادي فاتح"]], ["#8A1538", ["Maroon", "عنابي"]]];

const BackgroundRemover = () => {
  const [photo, setPhoto] = useState(null);
  const [subject, setSubject] = useState("person");
  const [amount, setAmount] = useState(0.25);
  const [masks, setMasks] = useState([]); // the last one is in use, the others are for undo
  const [brush, setBrush] = useState("erase");
  const [width, setWidth] = useState(0.06);
  const [back, setBack] = useState("clear");
  const [color, setColor] = useState("#FFFFFF");
  const [picture, setPicture] = useState(null);
  const [layers, setLayers] = useState([]); // photos added after the first, already cut out
  const [chosen, setChosen] = useState(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);
  const [result, setResult] = useState(null);
  const view = useRef(null);
  const stroke = useRef(null);
  const mask = masks.at(-1);

  const compose = useCallback((shape) => {
    const out = document.createElement("canvas");
    [out.width, out.height] = [photo.width, photo.height];
    const c = out.getContext("2d");
    if (back === "colour") {
      c.fillStyle = color;
      c.fillRect(0, 0, out.width, out.height);
    } else if (back === "picture" && picture) {
      const k = Math.max(out.width / picture.width, out.height / picture.height);
      c.drawImage(picture, (out.width - picture.width * k) / 2, (out.height - picture.height * k) / 2, picture.width * k, picture.height * k);
    }
    c.drawImage(cutOut(photo, shape), 0, 0);
    drawLayers(c, layers, out.width, out.height);
    return out;
  }, [photo, back, color, picture, layers]);
  const show = useCallback((shape) => {
    const canvas = view.current;
    if (!canvas) return;
    const c = canvas.getContext("2d");
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.drawImage(compose(shape), 0, 0);
  }, [compose]);

  const find = async (image, kind, strength) => {
    setBusy(true);
    setProblem(null);
    try {
      setMasks([kind === "person" ? await personMask(image) : plainMask(image, strength)]);
    } catch {
      setMasks([solidMask(image)]);
      setProblem(["The person could not be found automatically on this device. Try the plain background choice or use the eraser.", "تعذر تحديد الشخص تلقائياً على هذا الجهاز. جرّب خيار الخلفية السادة أو استخدم الممحاة."]);
    }
    setBusy(false);
  };
  const open = async (file) => {
    try {
      const image = await photoToCanvas(file, 2000);
      setPhoto(image);
      setMasks([solidMask(image)]);
      find(image, subject, amount);
    } catch {
      setProblem(photoError);
    }
  };

  /** Cuts out another photo and puts it over the ones already there. */
  const addAnother = async (file) => {
    setProblem(null);
    setBusy(true);
    try {
      const image = await photoToCanvas(file, 1600);
      let shape;
      try {
        shape = subject === "person" ? await personMask(image) : plainMask(image, amount);
      } catch {
        shape = solidMask(image);
      }
      const layer = pictureLayer(trimmed(cutOut(image, shape)), layers.length, 0.55);
      setLayers((now) => [...now, layer]);
      setChosen(layer.id);
      setBrush("move");
    } catch {
      setProblem(photoError);
    }
    setBusy(false);
  };

  useEffect(() => {
    if (!mask) return undefined;
    show(mask);
    setResult(null);
    let current = true;
    const job = setTimeout(async () => {
      const blob = await toBlob(compose(mask));
      if (current) setResult(blob);
    }, 250);
    return () => { current = false; clearTimeout(job); };
  }, [mask, show, compose]);

  const paint = (e) => {
    const box = view.current.getBoundingClientRect();
    const [x, y] = [((e.clientX - box.left) / box.width) * photo.width, ((e.clientY - box.top) / box.height) * photo.height];
    const { shape, last } = stroke.current;
    const c = shape.getContext("2d");
    c.globalCompositeOperation = brush === "erase" ? "destination-out" : "source-over";
    c.lineCap = "round";
    c.lineWidth = width * Math.max(photo.width, photo.height);
    c.beginPath();
    c.moveTo(...(last || [x, y]));
    c.lineTo(x, y + 0.01);
    c.stroke();
    stroke.current.last = [x, y];
    show(shape);
  };
  const end = () => {
    if (!stroke.current) return;
    const { shape } = stroke.current;
    stroke.current = null;
    setMasks((all) => [...all.slice(-9), shape]);
  };

  const moving = brush === "move" && layers.length > 0;
  const aspect = photo ? photo.width / photo.height : 1;

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-12 gap-6 lg:gap-8 lg:items-start">
      <div className={`${photo ? "stay" : ""} lg:col-span-8 min-w-0`}>
        {photo ? (
          <div className="relative flex justify-center bg-limestone rounded-md p-3 sm:p-5">
            <LayerStage layers={moving ? layers : []} chosen={chosen} onChoose={setChosen} onChange={setLayers} aspect={aspect}>
            <canvas
              ref={view}
              key={`${photo.width}x${photo.height}`}
              width={photo.width}
              height={photo.height}
              role="img"
              aria-label={t(["Your picture without its background", "صورتك بدون الخلفية"])}
              onPointerDown={(e) => { if (busy || moving) return; e.currentTarget.setPointerCapture(e.pointerId); stroke.current = { shape: copyOf(mask), last: null }; paint(e); }}
              onPointerMove={(e) => stroke.current && paint(e)}
              onPointerUp={end}
              onPointerCancel={end}
              className={`block max-w-full max-h-[36dvh] lg:max-h-[70dvh] w-auto h-auto touch-none ${moving ? "" : "cursor-crosshair"}`}
              style={{ background: "repeating-conic-gradient(#d9d9d9 0 25%, #fff 0 50%) 0 0 / 22px 22px" }}
            />
            </LayerStage>
            {busy && <p role="status" className="absolute inset-x-0 bottom-6 mx-auto w-fit px-5 py-3 rounded-md bg-ink text-white font-medium">{t(["Removing the background...", "جارٍ إزالة الخلفية..."])}</p>}
          </div>
        ) : (
          <div className="min-h-[340px] flex flex-col items-center justify-center gap-4 text-center bg-limestone rounded-md p-8">
            <p className="text-lg text-gray-700 max-w-md">{t(["Choose a photo. The background is removed by itself, and the photo stays on your device.", "اختر صورة لتُزال الخلفية تلقائياً، وتبقى الصورة على جهازك."])}</p>
            <FileButton onFile={open} className={primaryButton}><FaCamera size={16} aria-hidden="true" /> {t(["Choose a photo", "اختر صورة"])}</FileButton>
          </div>
        )}
        {problem && <p role="alert" className="mt-4 text-red-700">{t(problem)}</p>}
      </div>

      <div className="lg:col-span-4 flex flex-col gap-5">
        <SelectField label={["What is in the photo?", "ماذا في الصورة؟"]} value={subject} options={subjects} onChange={(kind) => { setSubject(kind); if (photo) find(photo, kind, amount); }} />
        {subject === "plain" && <Slider label={["How much to remove", "مقدار الإزالة"]} value={amount} onChange={(n) => { setAmount(n); if (photo) setMasks([plainMask(photo, n)]); }} />}
        {photo && (
          <>
            <fieldset>
              <legend className="text-sm font-medium text-gray-700">{layers.length ? t(["Move the added photos, or correct the first one by hand", "حرّك الصور المضافة أو صحح الأولى يدوياً"]) : t(["Correct it by hand: draw on the picture", "صحح يدوياً بالرسم على الصورة"])}</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {[...(layers.length ? [["move", FaArrowsAlt, ["Move", "تحريك"]]] : []), ["erase", FaEraser, ["Erase", "مسح"]], ["keep", FaPaintBrush, ["Bring back", "استرجاع"]]].map(([key, Icon, label]) => (
                  <button key={key} type="button" aria-pressed={brush === key} onClick={() => setBrush(key)} className={`${plainButton} ${brush === key ? "!border-maroon !text-maroon" : ""}`}><Icon size={15} aria-hidden="true" /> {t(label)}</button>
                ))}
                <button type="button" disabled={masks.length < 2} onClick={() => setMasks((all) => all.slice(0, -1))} className={plainButton}><FaUndo size={13} aria-hidden="true" /> {t(["Undo", "تراجع"])}</button>
              </div>
            </fieldset>
            {!moving && <Slider label={["Brush size", "حجم الفرشاة"]} min={0.01} max={0.2} step={0.01} value={width} onChange={setWidth} />}
            <div className="rounded-md border border-gray-200 p-4 flex flex-col gap-3">
              <div>
                <p className="font-semibold text-ink">{t(["Put photos together", "اجمع الصور معاً"])}</p>
                <p className="mt-1 text-sm text-gray-600">{t(["The first photo stays. Each one you add is cut out and placed on top as its own layer.", "تبقى الصورة الأولى، وتُقص كل صورة تضيفها وتوضع فوقها كطبقة مستقلة."])}</p>
              </div>
              <FileButton onFile={addAnother} className={`${primaryButton} self-start`}><FaCamera size={15} aria-hidden="true" /> {t(["Add another photo", "أضف صورة أخرى"])}</FileButton>
              <LayerPanel layers={layers} chosen={chosen} onChoose={(id) => { setChosen(id); if (id) setBrush("move"); }} onChange={setLayers} ink="#1F1D24" aspect={aspect} whole={["Cover the picture", "تغطية الصورة"]} />
            </div>
            <SelectField label={["New background", "الخلفية الجديدة"]} value={back} options={backs} onChange={setBack} />
            {back === "colour" && <Swatches label={["Colour", "اللون"]} colors={colors} value={color} onChange={setColor} />}
            {back === "picture" && <FileButton onFile={(file) => photoToCanvas(file, 2000).then(setPicture, () => setProblem(photoError))}><FaImage size={15} aria-hidden="true" /> {t(["Choose the background", "اختر الخلفية"])}</FileButton>}
            <div className="flex flex-wrap gap-3">
              <button type="button" disabled={!result || busy} onClick={() => download(result, "no-background.png")} className={primaryButton}><FaDownload size={14} aria-hidden="true" /> {t(["Save the picture", "حفظ الصورة"])}</button>
              {result && <ShareButton blob={result} name="no-background.png" />}
              <FileButton onFile={(file) => { setLayers([]); setChosen(null); setBrush("erase"); open(file); }}>{t(["Start again with a new photo", "ابدأ من جديد بصورة أخرى"])}</FileButton>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default BackgroundRemover;
