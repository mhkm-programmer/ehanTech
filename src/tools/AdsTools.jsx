import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { FaDownload, FaSyncAlt } from "react-icons/fa";
import { drawDesign, ideasFor, layouts, sizes } from "./designs";
import { adLines, ctas, platforms } from "./adText";
import { CopyButton, area, tab } from "./textUi";
import { PictureButton, Slider, Tick } from "./controls";
import { drawLayers, pictureLayer } from "./designLayers";
import { LayerPanel, LayerStage } from "./LayerEditor";
import { adChannels, adSums, adTimes, areas, budgetFor, interestsFor, languages, whereToSet } from "./adPlan";
import { SelectField, ShareButton, download, plainButton, primaryButton, toBlob } from "./ui";
import { isArabic, t } from "../i18n";

const VideoAd = lazy(() => import("./VideoAd"));

// Social media ads from a few keywords: picture designs in every platform's size, and
// ad text cut to each platform's limits. Everything is made in the browser.

const Input = ({ label, value, onChange, placeholder, rows, type = "text" }) => (
  <label className="block text-sm font-medium text-gray-700">
    {t(label)}
    {rows ? (
      <textarea dir="auto" rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={`${area} resize-y leading-relaxed`} />
    ) : (
      <input type={type} dir="auto" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={area} />
    )}
  </label>
);

const useForm = () => {
  const [f, setF] = useState({ what: "", headline: "", offer: "", name: "", place: "", phone: "", cta: "order" });
  return [f, (key) => (v) => setF((old) => ({ ...old, [key]: v }))];
};

const Fields = ({ f, set }) => (
  <div className="flex flex-col gap-4">
    <Input rows={2} label={["Keywords: what you are advertising", "الكلمات: ما الذي تعلن عنه"]} value={f.what} onChange={set("what")} placeholder={t(["e.g. iPhone covers, AC cleaning, Eid offer", "مثال: أغطية آيفون، تنظيف مكيفات، عرض العيد"])} />
    <Input rows={3} label={["Words on the picture (optional, one row per line)", "الكلمات على الصورة (اختياري، كل سطر في صف)"]} value={f.headline} onChange={set("headline")} placeholder={t(["Leave empty to use the keywords", "اتركه فارغاً لاستخدام الكلمات"])} />
    <div className="grid grid-cols-2 gap-4">
      <Input label={["Offer or price", "العرض أو السعر"]} value={f.offer} onChange={set("offer")} placeholder={t(["e.g. 20% off, from QAR 25", "مثال: خصم 20%، من 25 ريال"])} />
      <SelectField label={["Button", "الزر"]} value={f.cta} options={ctas} onChange={set("cta")} />
    </div>
    <div className="grid grid-cols-3 gap-3">
      <Input label={["Shop name", "اسم المحل"]} value={f.name} onChange={set("name")} />
      <Input label={["Area", "المنطقة"]} value={f.place} onChange={set("place")} />
      <Input label={["Phone", "الهاتف"]} value={f.phone} onChange={set("phone")} />
    </div>
  </div>
);

/** The design with the customer's own pictures, words and shapes over it. */
const paint = (canvas, design) => {
  drawDesign(canvas, design);
  drawLayers(canvas.getContext("2d"), design.layers, canvas.width, canvas.height);
};

const Thumb = ({ design, chosen, onPick, label }) => {
  const ref = useRef(null);
  useEffect(() => { paint(ref.current, design); }, [design]);
  return (
    <button type="button" aria-pressed={chosen} aria-label={label} onClick={onPick} className={`rounded-md overflow-hidden border-2 bg-white ${chosen ? "border-maroon" : "border-transparent hover:border-gray-300"}`}>
      <canvas ref={ref} className="block w-full h-auto" />
    </button>
  );
};

const Designs = ({ f }) => {
  const [size, setSize] = useState("post");
  const [shade, setShade] = useState(0);
  const [layout, setLayout] = useState("bold");
  const [image, setImage] = useState(null);
  const [logo, setLogo] = useState(null);
  const [layers, setLayers] = useState([]); // pictures after the first, and anything else put on top
  const [chosen, setChosen] = useState(null);
  const [focus, setFocus] = useState({ x: 0.5, y: 0.5, zoom: 1 });
  const [brand, setBrand] = useState("");
  const [blob, setBlob] = useState(null);
  const big = useRef(null);
  const ideas = ideasFor(`${f.what} ${f.offer}`);
  const [, label, w, h] = sizes.find(([k]) => k === size);
  const cta = t(ctas.find(([k]) => k === f.cta)[1]);
  const base = useMemo(() => ({
    title: f.headline.trim() || (f.what.trim() ? `${f.what.trim()}${f.offer.trim() ? ` ${f.offer.trim()}` : ""}` : t(["Your keywords here", "كلماتك هنا"])),
    sub: [f.name, f.phone || f.place].map((s) => s.trim()).filter(Boolean).join(" · "),
    cta,
    price: f.offer.trim().split(/\s+/).slice(0, 3).join(" "),
    emoji: ideas.emoji[0] || "",
    image,
    logo,
    focus,
    layers,
    rtl: isArabic || /[\u0600-\u06FF]/.test(f.what + f.headline),
    palette: brand ? brandPalette(brand, shade) : ideas.palettes[shade % ideas.palettes.length],
  }), [f, cta, ideas.emoji, ideas.palettes, shade, image, logo, focus, layers, brand]);
  // Thumbnails at a fixed small scale, the chosen one at full size.
  const scale = Math.min(1, 360 / Math.max(w, h));
  const thumbs = layouts.map(([key, name]) => ({ key, name, design: { ...base, layout: key, w: Math.round(w * scale), h: Math.round(h * scale) } }));
  useEffect(() => {
    paint(big.current, { ...base, layout, w, h });
    let live = true;
    toBlob(big.current).then((b) => live && setBlob(b));
    return () => { live = false; };
  }, [base, layout, w, h]);
  /** The first photo fills the design's own place. The next ones go on top of it, and it stays. */
  const takePhoto = (picture) => {
    if (!image) { setImage(picture); setFocus({ x: 0.5, y: 0.5, zoom: 1 }); return; }
    const layer = pictureLayer(picture, layers.length);
    setLayers((now) => [...now, layer]);
    setChosen(layer.id);
  };
  const saveAll = async () => {
    const c = document.createElement("canvas");
    for (const [key, , sw, sh] of sizes) {
      paint(c, { ...base, layout, w: sw, h: sh });
      download(await toBlob(c), `ad-${layout}-${key}-${sw}x${sh}.png`);
    }
  };
  return (
    <div className="contents lg:flex flex-col gap-6">
      <div className="grid sm:grid-cols-2 gap-4 items-end">
        <SelectField label={["Where it goes", "مكان النشر"]} value={size} options={sizes.map(([k, l, sw, sh]) => [k, [`${l[0]} (${sw} × ${sh})`, `${l[1]} (${sw} × ${sh})`]])} onChange={setSize} />
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => setShade(shade + 1)} className={plainButton}><FaSyncAlt size={13} aria-hidden="true" /> {t(["Other colours", "ألوان أخرى"])}</button>
          <label className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-gray-700">
            <input type="color" value={brand || "#8A1538"} onChange={(e) => setBrand(e.target.value)} className="w-11 h-11 rounded border border-gray-300 bg-white p-1 cursor-pointer" aria-label={t(["Your brand colour", "لون علامتك"])} />
            {brand ? <button type="button" onClick={() => setBrand("")} className="underline">{t(["Suggested colours", "الألوان المقترحة"])}</button> : t(["Your colour", "لونك"])}
          </label>
        </div>
      </div>
      <div className="rounded-lg border border-gray-200 bg-white p-4 grid sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-3">
          <p className="text-sm font-semibold text-ink">{t(["Your photo", "صورتك"])}</p>
          <div className="flex flex-wrap gap-3">
            <PictureButton max={1600} onPicture={takePhoto}>{image ? t(["Add another photo", "أضف صورة أخرى"]) : t(["Add your photo", "أضف صورتك"])}</PictureButton>
            {image && <button type="button" onClick={() => setImage(null)} className={plainButton}>{t(["Remove the first", "إزالة الأولى"])}</button>}
          </div>
          {image && (
            <>
              <Slider label={["Zoom", "التكبير"]} min={1} max={3} step={0.05} value={focus.zoom} onChange={(zoom) => setFocus({ ...focus, zoom })} />
              <Slider label={["Left or right", "يسار أو يمين"]} min={0} max={1} step={0.01} value={focus.x} onChange={(x) => setFocus({ ...focus, x })} />
              <Slider label={["Up or down", "أعلى أو أسفل"]} min={0} max={1} step={0.01} value={focus.y} onChange={(y) => setFocus({ ...focus, y })} />
            </>
          )}
        </div>
        <div className="flex flex-col gap-3">
          <p className="text-sm font-semibold text-ink">{t(["Your logo", "شعارك"])}</p>
          <div className="flex flex-wrap gap-3">
            <PictureButton max={600} onPicture={setLogo}>{logo ? t(["Change logo", "تغيير الشعار"]) : t(["Add your logo", "أضف شعارك"])}</PictureButton>
            {logo && <button type="button" onClick={() => setLogo(null)} className={plainButton}>{t(["Remove", "إزالة"])}</button>}
          </div>
          <p className="text-sm text-gray-600">{t(["The logo sits in a top corner of every size. A PNG with a clear background looks best.", "يظهر الشعار في زاوية علوية في كل المقاسات، ويفضل ملف PNG بخلفية شفافة."])}</p>
        </div>
      </div>
      <div className="rounded-lg border border-gray-200 bg-white p-4 flex flex-col gap-3">
        <div>
          <p className="text-sm font-semibold text-ink">{t(["Put more on it", "أضف المزيد"])}</p>
          <p className="mt-1 text-sm text-gray-600">{t(["Every picture and text is its own layer. Drag it on the design; pull the corner to size or turn.", "كل صورة ونص طبقة مستقلة. اسحبها على التصميم، واسحب الزاوية لتغيير الحجم أو الدوران."])}</p>
        </div>
        <LayerPanel layers={layers} chosen={chosen} onChoose={setChosen} onChange={setLayers} ink="#1F1D24" aspect={w / h} whole={["Cover the design", "تغطية التصميم"]} />
      </div>
      <div>
        <p className="text-sm font-medium text-gray-700">{t(["Pick a design", "اختر تصميماً"])}</p>
        <div className="mt-2 grid grid-cols-3 lg:grid-cols-6 gap-2 items-start">
          {thumbs.map(({ key, name, design }) => (
            <Thumb key={key} design={design} chosen={layout === key} onPick={() => setLayout(key)} label={t(name)} />
          ))}
        </div>
      </div>
      <div className="stay max-lg:-order-1 bg-white rounded-md p-2 lg:p-0 flex justify-center">
        <div className="w-full max-w-[min(var(--wide),calc(34dvh*var(--shape)))] lg:max-w-[var(--wide)]" style={{ "--wide": `${Math.min(w, h > w ? 300 : 560)}px`, "--shape": w / h }}>
          <LayerStage layers={layers} chosen={chosen} onChoose={setChosen} onChange={setLayers} aspect={w / h}>
            <canvas ref={big} role="img" aria-label={t(label)} className="block w-full h-auto rounded-md shadow-sm" />
          </LayerStage>
        </div>
      </div>
      <div className="flex flex-col items-center gap-4">
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" disabled={!blob} onClick={() => download(blob, `ad-${layout}-${size}.png`)} className={primaryButton}><FaDownload size={14} aria-hidden="true" /> {t(["Save this size", "حفظ هذا المقاس"])}</button>
          <button type="button" onClick={saveAll} className={plainButton}><FaDownload size={14} aria-hidden="true" /> {t([`Save all ${sizes.length} sizes`, `حفظ جميع المقاسات (${sizes.length})`])}</button>
          {blob && <ShareButton blob={blob} name={`ad-${size}.png`} />}
        </div>
      </div>
    </div>
  );
};

/** Colours built around the shop's own colour. */
const brandPalette = (hex, turn) => {
  const mix = (amount) => {
    const n = parseInt(hex.slice(1), 16);
    const ch = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(amount < 0 ? v * (1 + amount) : v + (255 - v) * amount));
    return `#${ch.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  };
  const n = parseInt(hex.slice(1), 16);
  const light = (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 > 150;
  return turn % 2
    ? ["#FFFFFF", mix(0.88), hex, "#1F1D24"]
    : [hex, mix(-0.45), light ? "#1F1D24" : "#FFFFFF", light ? "#1F1D24" : "#FFFFFF"];
};

const NumberBox = ({ label, value, onChange, step }) => (
  <label className="block text-sm font-medium text-gray-700">
    {t(label)}
    <input type="number" inputMode="decimal" min="0" step={step} dir="ltr" value={value} onChange={(e) => onChange(e.target.value)} className={area} />
  </label>
);

const qar = (n) => `QAR ${Math.round(n).toLocaleString("en")}`;
const num = (n) => Math.round(n).toLocaleString("en");

const Budget = () => {
  const [channel, setChannel] = useState("meta");
  const start = (key) => {
    const [, , pay, cost, clickRate, messageRate] = adChannels.find(([k]) => k === key);
    return { pay, cost, clickRate, messageRate };
  };
  const [rates, setRates] = useState({ ...start("meta"), daily: 50, days: 7, closeRate: 25, sale: 150 });
  const [want, setWant] = useState(10);
  const pick = (key) => { setChannel(key); setRates({ ...rates, ...start(key) }); };
  const set = (key) => (v) => setRates({ ...rates, [key]: Math.max(Number(v) || 0, 0) });
  const r = adSums({ ...rates, channel });
  const need = budgetFor(want, { ...rates, channel });
  const Field = ({ k, label, step = 1 }) => <NumberBox label={label} step={step} value={rates[k]} onChange={set(k)} />;
  const rows = [
    [["Total spend", "إجمالي الإنفاق"], qar(r.spend)],
    [["Times the ad is seen", "مرات ظهور الإعلان"], num(r.views)],
    [["People reached (about)", "عدد الأشخاص (تقريباً)"], num(r.reach)],
    [["Clicks", "النقرات"], num(r.clicks)],
    [["Cost per click", "تكلفة النقرة"], `QAR ${r.perClick.toFixed(2)}`],
    [["Messages or enquiries", "الرسائل أو الاستفسارات"], num(r.messages)],
    [["Cost per message", "تكلفة الرسالة"], qar(r.perMessage)],
    [["Sales", "المبيعات"], num(r.sales)],
    [["Cost per sale", "تكلفة البيع"], qar(r.perSale)],
    [["Sales value", "قيمة المبيعات"], qar(r.revenue)],
    [["Return on ad spend", "العائد على الإنفاق"], `${r.roas.toFixed(1)}×`],
  ];
  return (
    <div className="flex flex-col gap-5">
      <SelectField label={["Platform", "المنصة"]} value={channel} options={adChannels.map(([k, l]) => [k, l])} onChange={pick} />
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {Field({ k: "daily", label: ["Budget a day (QAR)", "الميزانية اليومية (ريال)"] })}
        {Field({ k: "days", label: ["Days", "عدد الأيام"] })}
        {Field({ k: "cost", step: 0.1, label: rates.pay === "click" ? ["Cost per click (QAR)", "تكلفة النقرة (ريال)"] : ["Cost per 1,000 views (QAR)", "تكلفة 1000 ظهور (ريال)"] })}
        {Field({ k: "clickRate", step: 0.1, label: ["Click rate %", "نسبة النقر %"] })}
        {Field({ k: "messageRate", step: 0.5, label: ["Clicks that message %", "النقرات التي تراسل %"] })}
        {Field({ k: "closeRate", step: 1, label: ["Messages that buy %", "الرسائل التي تشتري %"] })}
        {Field({ k: "sale", label: ["Average sale (QAR)", "متوسط البيع (ريال)"] })}
      </div>
      <dl className="rounded-lg border border-gray-200 bg-white divide-y divide-gray-100">
        {rows.map(([label, value]) => (
          <div key={label[0]} className="flex items-center justify-between gap-4 px-4 py-2.5">
            <dt className="text-gray-700">{t(label)}</dt>
            <dd dir="ltr" className="font-bold text-ink">{value}</dd>
          </div>
        ))}
      </dl>
      <p className={`rounded-md px-4 py-3 font-medium ${r.roas >= 1 ? "bg-green-50 text-green-900" : "bg-amber-50 text-amber-900"}`}>
        {r.roas >= 1
          ? t([`Each QAR 1 on ads brings about QAR ${r.roas.toFixed(1)} in sales.`, `كل ريال على الإعلانات يجلب نحو ${r.roas.toFixed(1)} ريال من المبيعات.`])
          : t(["At these numbers the ads cost more than the sales bring. Try a better offer, a clearer picture or a lower cost per view.", "بهذه الأرقام تكلف الإعلانات أكثر مما تجلبه المبيعات. جرّب عرضاً أفضل أو صورة أوضح أو تكلفة ظهور أقل."])}
      </p>
      <div className="rounded-lg bg-limestone/60 p-4 grid sm:grid-cols-2 gap-4 items-end">
        <label className="block text-sm font-medium text-gray-700">
          {t(["Customers you want", "عدد العملاء المطلوب"])}
          <input type="number" min="1" dir="ltr" value={want} onChange={(e) => setWant(Math.max(Number(e.target.value) || 0, 0))} className={area} />
        </label>
        <p className="text-ink">{t(["Budget needed:", "الميزانية المطلوبة:"])} <strong dir="ltr">{need ? qar(need) : "—"}</strong>{need > 0 && rates.days > 0 && <span className="text-gray-600"> ({t(["about", "نحو"])} <span dir="ltr">{qar(need / rates.days)}</span> {t(["a day", "يومياً"])})</span>}</p>
      </div>
      <p className="text-sm text-gray-600">{t(["The starting figures are rough averages for small businesses in Qatar, not a promise. After a few days, enter your real numbers from the ad manager.", "الأرقام المبدئية متوسطات تقريبية للأعمال الصغيرة في قطر وليست وعداً. بعد أيام قليلة أدخل أرقامك الفعلية من مدير الإعلانات."])}</p>
    </div>
  );
};

const Audience = ({ f }) => {
  const [channel, setChannel] = useState("meta");
  const [where, setWhere] = useState(["doha", "lusail", "rayyan", "wakrah"]);
  const [radius, setRadius] = useState(15);
  const [age, setAge] = useState([22, 50]);
  const [gender, setGender] = useState("all");
  const [langs, setLangs] = useState(["ar", "en"]);
  const [extra, setExtra] = useState("");
  const suggested = interestsFor(`${f.what} ${f.headline} ${f.offer}`);
  const [off, setOff] = useState([]);
  const toggle = (list, setList, key) => setList(list.includes(key) ? list.filter((k) => k !== key) : [...list, key]);
  const chip = (on) => `min-h-[40px] px-3 rounded-full border text-sm font-medium ${on ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-700 hover:border-maroon"}`;
  const interests = [...suggested.filter(([en]) => !off.includes(en)).map(t), ...extra.split(/[\n,،]/).map((s) => s.trim()).filter(Boolean)];
  const genders = { all: ["Everyone", "الجميع"], men: ["Men", "الرجال"], women: ["Women", "النساء"] };
  const brief = [
    t(["Audience for", "الجمهور لـ"]) + ` ${t(adChannels.find(([k]) => k === channel)[1])}`,
    `${t(["Places", "المواقع"])}: ${where.length ? where.map((k) => t(areas.find(([a]) => a === k)[1])).join(", ") : t(["All of Qatar", "كل قطر"])} (+${radius} km)`,
    `${t(["Age", "العمر"])}: ${age[0]}–${age[1]}${age[1] >= 65 ? "+" : ""}`,
    `${t(["Gender", "الجنس"])}: ${t(genders[gender])}`,
    `${t(["Languages", "اللغات"])}: ${langs.map((k) => t(languages.find(([l]) => l === k)[1])).join(", ")}`,
    `${t(["Interests", "الاهتمامات"])}: ${interests.join(", ") || "—"}`,
    `${t(["Best times", "أفضل الأوقات"])}: ${t(adTimes[0])}`,
    "",
    t(whereToSet[channel]),
  ].join("\n");
  return (
    <div className="flex flex-col gap-5">
      <SelectField label={["Platform", "المنصة"]} value={channel} options={adChannels.map(([k, l]) => [k, l])} onChange={setChannel} />
      <fieldset>
        <legend className="text-sm font-medium text-gray-700">{t(["Where your customers are", "أين يوجد عملاؤك"])}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {areas.map(([key, label]) => (
            <button key={key} type="button" aria-pressed={where.includes(key)} onClick={() => toggle(where, setWhere, key)} className={chip(where.includes(key))}>{t(label)}</button>
          ))}
        </div>
      </fieldset>
      <Slider label={[`Around each place: ${radius} km`, `حول كل موقع: ${radius} كم`]} min={1} max={50} step={1} value={radius} onChange={setRadius} />
      <div className="grid grid-cols-3 gap-4">
        <label className="block text-sm font-medium text-gray-700">{t(["Age from", "العمر من"])}<input type="number" min="13" max="65" dir="ltr" value={age[0]} onChange={(e) => setAge([Math.min(Number(e.target.value) || 13, age[1]), age[1]])} className={area} /></label>
        <label className="block text-sm font-medium text-gray-700">{t(["to", "إلى"])}<input type="number" min="13" max="65" dir="ltr" value={age[1]} onChange={(e) => setAge([age[0], Math.max(Number(e.target.value) || 65, age[0])])} className={area} /></label>
        <SelectField label={["Gender", "الجنس"]} value={gender} options={Object.entries(genders)} onChange={setGender} />
      </div>
      <fieldset>
        <legend className="text-sm font-medium text-gray-700">{t(["Languages they speak", "اللغات التي يتحدثونها"])}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {languages.map(([key, label]) => (
            <button key={key} type="button" aria-pressed={langs.includes(key)} onClick={() => toggle(langs, setLangs, key)} className={chip(langs.includes(key))}>{t(label)}</button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="text-sm font-medium text-gray-700">{t(["Interests from your keywords", "اهتمامات من كلماتك"])}</legend>
        {suggested.length ? (
          <div className="mt-2 flex flex-wrap gap-2">
            {suggested.map(([en, ar]) => (
              <Tick key={en} label={[en, ar]} checked={!off.includes(en)} onChange={() => toggle(off, setOff, en)} />
            ))}
          </div>
        ) : <p className="mt-1 text-sm text-gray-600">{t(["Type your keywords above to see suggestions.", "اكتب كلماتك في الأعلى لرؤية الاقتراحات."])}</p>}
      </fieldset>
      <Input rows={2} label={["More interests (one per line or with commas)", "اهتمامات أخرى (كل واحد في سطر أو بفواصل)"]} value={extra} onChange={setExtra} />
      <div>
        <p className="text-sm font-medium text-gray-700">{t(["Best times in Qatar", "أفضل الأوقات في قطر"])}</p>
        <ul className="mt-2 list-disc ps-5 text-gray-800 space-y-1">{adTimes.map((x) => <li key={x[0]}>{t(x)}</li>)}</ul>
      </div>
      <div className="rounded-lg border border-gray-200 bg-white p-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-bold text-ink">{t(["Your audience", "جمهورك"])}</h3>
          <CopyButton text={brief} />
        </div>
        <p dir="auto" className="mt-2 whitespace-pre-line text-gray-800">{brief}</p>
      </div>
    </div>
  );
};

const Count = ({ text, limit }) => (
  <span dir="ltr" className={`text-xs font-semibold ${text.length > limit ? "text-red-700" : "text-gray-500"}`}>{text.length}/{limit}</span>
);

const Texts = ({ f }) => {
  const [lang, setLang] = useState(isArabic ? "ar" : "en");
  const [only, setOnly] = useState("all");
  const cta = ctas.find(([k]) => k === f.cta)[1][lang === "ar" ? 1 : 0];
  const all = adLines({ ...f, cta }, lang);
  const shown = platforms.filter(([key]) => only === "all" || only === key);
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-4">
        <SelectField label={["Platform", "المنصة"]} value={only} options={[["all", ["All platforms", "كل المنصات"]], ...platforms.map(([k, l]) => [k, l])]} onChange={setOnly} />
        <SelectField label={["Language", "اللغة"]} value={lang} options={[["en", ["English", "الإنجليزية"]], ["ar", ["Arabic", "العربية"]]]} onChange={setLang} />
      </div>
      {shown.map(([key, name]) => (
        <section key={key} className="rounded-lg border border-gray-200 bg-white p-4">
          <h3 className="font-bold text-ink">{t(name)}</h3>
          {all[key].map(([field, label, limit, rows]) => (
            <div key={field} className="mt-3">
              <p className="text-sm font-medium text-gray-600">{t(label)} <span className="text-gray-400">({t(["up to", "حتى"])} {limit})</span></p>
              <ul className="mt-1 flex flex-col gap-2">
                {rows.map((row) => (
                  <li key={row} className="flex items-start justify-between gap-3 rounded-md bg-limestone/60 px-3 py-2">
                    <span dir={lang === "ar" ? "rtl" : "ltr"} className="text-gray-900 min-w-0 break-words">{row}</span>
                    <span className="shrink-0 flex items-center gap-2"><Count text={row} limit={limit} /><CopyButton text={row} /></span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
};

const tips = [
  [["Show the product in the first second, with the price or offer on it.", "اعرض المنتج في الثانية الأولى مع السعر أو العرض."]],
  [["Use the Story size for TikTok, Snapchat and Reels, the square for the feed.", "استخدم مقاس الستوري لتيك توك وسناب والريلز، والمربع للمنشورات."]],
  [["Target Doha and nearby areas, ages that buy your product, and Arabic and English speakers.", "استهدف الدوحة والمناطق القريبة والفئات العمرية المناسبة ومتحدثي العربية والإنجليزية."]],
  [["Start small, such as QAR 20 to 50 a day for a week, then keep the ad that gets the most messages.", "ابدأ بميزانية صغيرة مثل 20 إلى 50 ريالاً يومياً لأسبوع، ثم أبقِ الإعلان الذي يجلب أكثر الرسائل."]],
  [["Send people to WhatsApp: in Qatar most customers prefer to message before buying.", "وجّه العملاء إلى واتساب، فمعظم العملاء في قطر يفضلون المراسلة قبل الشراء."]],
];

const tabs = [
  ["design", ["Ad pictures", "صور الإعلان"]],
  ["video", ["Video ad with voice", "إعلان فيديو بصوت"]],
  ["text", ["Ad text", "نص الإعلان"]],
  ["budget", ["Budget calculator", "حاسبة الميزانية"]],
  ["audience", ["Audience", "الجمهور"]],
  ["tips", ["Tips", "نصائح"]],
];

const AdsTools = () => {
  const { hash } = useLocation();
  const [open, setOpen] = useState(() => (tabs.some(([k]) => `#${k}` === hash) ? hash.slice(1) : "design"));
  const [f, set] = useForm();
  // The video tab stays loaded once opened, so its pictures and voice are not lost.
  const [filming, setFilming] = useState(open === "video");
  useEffect(() => { if (open === "video") setFilming(true); }, [open]);
  return (
    <div className="flex flex-col lg:grid lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-6 lg:gap-8 lg:items-start">
      <div className="flex flex-col gap-5 lg:sticky lg:top-24">
        <Fields f={f} set={set} />
        <p className="text-sm text-gray-600">{t(["Pictures and text are made from your words with ready designs and sentences, not AI, so they are free and instant. Check the wording before you pay for an ad.", "تُصنع الصور والنصوص من كلماتك بتصاميم وجمل جاهزة وليس بالذكاء الاصطناعي، لذا فهي مجانية وفورية. راجع الصياغة قبل الدفع للإعلان."])}</p>
      </div>
      <div className="contents lg:flex min-w-0 flex-col gap-5">
        <div role="tablist" aria-label={t(["Ads maker", "صانع الإعلانات"])} className="max-lg:-order-2 -mx-5 px-5 lg:mx-0 lg:px-0 flex lg:flex-wrap gap-2 relative overflow-x-auto no-scrollbar [&>*]:shrink-0">
          {tabs.map(([key, label]) => (
            <button key={key} type="button" role="tab" aria-selected={open === key} onClick={() => setOpen(key)} className={tab(open === key)}>{t(label)}</button>
          ))}
        </div>
        {open === "design" && <Designs f={f} />}
        {filming && <div className={open === "video" ? "contents" : "hidden"}><Suspense fallback={null}><VideoAd f={f} /></Suspense></div>}
        {open === "text" && <Texts f={f} />}
        {open === "budget" && <Budget />}
        {open === "audience" && <Audience f={f} />}
        {open === "tips" && (
          <ul className="flex flex-col gap-3">
            {tips.map(([tip]) => <li key={tip[0]} className="rounded-md bg-limestone/60 px-4 py-3 text-gray-800">{t(tip)}</li>)}
          </ul>
        )}
      </div>
    </div>
  );
};

export default AdsTools;
