import { useEffect, useMemo, useRef, useState } from "react";
import { FaCheck, FaCopy, FaDownload, FaImage } from "react-icons/fa";
import { mainColours, matches, nearRal, roomOf, toCmyk, toHex, toRgb } from "./colours";
import { orderNumber } from "./orderPhotos";
import SendOrder from "./SendOrder";
import { FileButton, download, photoError, photoToCanvas, plainButton, primaryButton, toBlob } from "./ui";
import { t } from "../i18n";

const starts = ["#8A1538", "#2F5D70", "#7C8F83", "#C7A57C", "#E8DFCF", "#B26A4F"].map((hex) => ({ hex, share: 1 / 6 }));
const styles = [["light", ["Light", "فاتح"]], ["warm", ["Warm", "دافئ"]], ["bold", ["Bold", "جريء"]], ["dark", ["Dark", "داكن"]]];

/** A plain room in the colours, to see them together. */
const Room = ({ c }) => (
  <svg viewBox="0 0 600 340" role="img" aria-label={t(["A room in these colours", "غرفة بهذه الألوان"])} className="w-full rounded">
    <rect width="600" height="250" fill={c.wall} /><rect x="0" width="190" height="250" fill={c.second} />
    <path d="M0 250H600V340H0Z" fill={c.floor} /><path d="M0 250H600" stroke="#fff" strokeWidth="7" />
    <rect x="478" y="78" width="84" height="172" fill={c.door} stroke="rgba(0,0,0,.25)" strokeWidth="2" /><circle cx="492" cy="168" r="4" fill="#C8A464" />
    <rect x="262" y="46" width="136" height="104" fill="#CFE4EC" stroke="#fff" strokeWidth="7" /><path d="M330 46V150" stroke="#fff" strokeWidth="6" />
    <path d="M236 38h38q-8 90 4 205h-42Z M386 38h38v205h-42q12-115 4-205Z" fill={c.curtain} /><path d="M226 38H434" stroke="#C8A464" strokeWidth="6" />
    <path d="M30 218q0-14 14-14h16v-34q0-14 14-14h132q14 0 14 14v34h16q14 0 14 14v52q0 8-8 8H38q-8 0-8-8Z" fill={c.sofa} /><path d="M60 204v34h160v-34M140 160v78" stroke="rgba(0,0,0,.22)" strokeWidth="3" fill="none" />
    <ellipse cx="350" cy="300" rx="150" ry="26" fill={c.second} opacity=".6" />
  </svg>
);

const ColourFinder = () => {
  const [photo, setPhoto] = useState(null);
  const [found, setFound] = useState(starts);
  const [colour, setColour] = useState(starts[0].hex);
  const [style, setStyle] = useState("light");
  const [copied, setCopied] = useState("");
  const [problem, setProblem] = useState(null);
  const [mark, setMark] = useState(null);
  const [number] = useState(orderNumber);
  const view = useRef(null);
  useEffect(() => { if (!photo || !view.current) return; view.current.width = photo.width; view.current.height = photo.height; view.current.getContext("2d").drawImage(photo, 0, 0); }, [photo]);
  const open = async (file) => { setProblem(null); try { const c = await photoToCanvas(file, 1200); const list = mainColours(c); setPhoto(c); setFound(list); setColour(list[0]?.hex || starts[0].hex); setMark(null); } catch { setProblem(photoError); } };
  const pick = (e) => {
    const b = view.current.getBoundingClientRect();
    const [x, y] = [((e.clientX - b.left) / b.width) * photo.width, ((e.clientY - b.top) / b.height) * photo.height];
    // The middle of a few pixels, so one speck does not decide.
    const { data } = photo.getContext("2d").getImageData(Math.max(0, Math.round(x) - 2), Math.max(0, Math.round(y) - 2), 5, 5);
    const sum = [0, 0, 0]; let n = 0;
    for (let i = 0; i < data.length; i += 4) if (data[i + 3]) { n += 1; for (const k of [0, 1, 2]) sum[k] += data[i + k]; }
    if (n) { setColour(toHex(sum.map((v) => v / n))); setMark([x / photo.width, y / photo.height]); }
  };
  const copy = async (text) => { try { await navigator.clipboard.writeText(text); setCopied(text); setTimeout(() => setCopied(""), 1500); } catch { setProblem(["Copying was not allowed. Select the code and copy it.", "لم يُسمح بالنسخ. حدّد الرمز وانسخه."]); } };
  const rgb = toRgb(colour);
  const near = nearRal(colour);
  const codes = [["HEX", colour], ["RGB", rgb.join(", ")], ["CMYK", toCmyk(rgb).join(", ")], ["RAL", `${near[0]} ${near[1]}`]];
  const groups = useMemo(() => matches(colour), [colour]);
  const room = roomOf(colour, style);
  const parts = [["wall", ["Wall", "الجدار"]], ["second", ["Feature wall", "الجدار المميز"]], ["door", ["Door", "الباب"]], ["floor", ["Floor", "الأرضية"]], ["sofa", ["Sofa", "الكنبة"]], ["curtain", ["Curtain", "الستارة"]]];
  const card = () => {
    const c = Object.assign(document.createElement("canvas"), { width: 1200, height: 900 });
    const g = c.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, 1200, 900);
    g.fillStyle = colour; g.fillRect(0, 0, 1200, 300);
    g.fillStyle = rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11 > 150 ? "#1F1D24" : "#fff";
    g.font = '700 64px "Readex Pro", Arial'; g.fillText(colour, 60, 150);
    g.font = '500 30px "Readex Pro", Arial'; g.fillText(`RGB ${rgb.join(", ")}   CMYK ${toCmyk(rgb).join(", ")}   near RAL ${near[0]}`, 60, 220);
    parts.forEach(([key, name], i) => { g.fillStyle = room[key]; g.fillRect(60 + i * 182, 350, 165, 150); g.strokeStyle = "#ddd"; g.strokeRect(60 + i * 182, 350, 165, 150); g.fillStyle = "#1F1D24"; g.font = '600 22px "Readex Pro", Arial'; g.fillText(t(name), 60 + i * 182, 534); g.font = '500 20px "Readex Pro", Arial'; g.fillText(room[key], 60 + i * 182, 562); });
    found.slice(0, 8).forEach((f, i) => { g.fillStyle = f.hex; g.fillRect(60 + i * 135, 620, 120, 120); g.fillStyle = "#1F1D24"; g.font = '500 20px "Readex Pro", Arial'; g.fillText(f.hex, 60 + i * 135, 770); });
    g.fillStyle = "#8A1538"; g.font = '600 26px "Readex Pro", Arial'; g.fillText("Ehan Tech, Doha, Qatar  www.ehantechs.com", 60, 850);
    return c;
  };
  const message = (links) => [t(["Hello Ehan Tech, I chose these colours on your website.", "مرحباً إيهان تيك، اخترت هذه الألوان في موقعكم."]), `${t(["Order no.", "رقم الطلب"])}: ${number}`, "", `${colour} (RAL ${near[0]})`, ...parts.map(([key, name]) => `${t(name)}: ${room[key]}`), ...(links ? ["", ...links] : [])].join("\n");
  const Dab = ({ hex, big }) => <button type="button" title={hex} aria-label={hex} aria-pressed={hex === colour} onClick={() => setColour(hex)} className={`${big ? "h-14" : "h-11"} flex-1 min-w-[44px] rounded border border-black/10 ${hex === colour ? "ring-2 ring-offset-2 ring-maroon" : ""}`} style={{ background: hex }} />;

  return (
    <div className="border border-gray-200 rounded bg-white grid lg:grid-cols-2">
      <div className="p-4 sm:p-6 bg-limestone min-w-0">
        <div className="flex flex-wrap gap-2">
          <FileButton onFile={open} className={primaryButton}><FaImage size={14} aria-hidden="true" /> {t(["Open a photo", "افتح صورة"])}</FileButton>
          <label className={`${plainButton} cursor-pointer`}>{t(["Choose a colour", "اختر لوناً"])} <input type="color" value={colour} onChange={(e) => setColour(e.target.value.toUpperCase())} className="w-9 h-7 bg-transparent" /></label>
        </div>
        {problem && <p role="alert" className="mt-3 text-red-700">{t(problem)}</p>}
        {photo ? (
          <div className="relative mt-4 w-fit mx-auto">
            <canvas ref={view} onPointerDown={pick} onPointerMove={(e) => { if (e.buttons) pick(e); }} aria-label={t(["Your photo. Tap it to pick a colour.", "صورتك. اضغط عليها لاختيار لون."])} role="img" className="block max-w-full max-h-[52dvh] rounded cursor-crosshair touch-none" />
            {mark && <span aria-hidden="true" className="absolute w-9 h-9 -ml-[18px] -mt-[18px] rounded-full border-4 border-white shadow-lg pointer-events-none" style={{ left: `${mark[0] * 100}%`, top: `${mark[1] * 100}%`, background: colour }} />}
          </div>
        ) : <div className="mt-4"><Room c={room} /></div>}
        <h3 className="mt-5 font-bold text-ink">{photo ? t(["Main colours of the photo", "الألوان الرئيسية في الصورة"]) : t(["Colours to start from", "ألوان للبدء"])}</h3>
        <div className="mt-2 flex flex-wrap gap-2">{found.map((f) => <Dab key={f.hex} hex={f.hex} big />)}</div>
        <div className="mt-5 grid sm:grid-cols-2 gap-2">
          {codes.map(([name, value]) => <button key={name} type="button" onClick={() => copy(value)} className="min-h-[48px] px-3 rounded-md border border-gray-300 bg-white flex items-center gap-2 text-start hover:border-maroon"><span className="w-12 text-sm text-gray-600">{name}</span><bdi dir="ltr" className="flex-1 min-w-0 truncate font-semibold text-ink">{value}</bdi>{copied === value ? <FaCheck size={13} aria-hidden="true" className="text-green-700" /> : <FaCopy size={13} aria-hidden="true" className="text-gray-500" />}</button>)}
        </div>
        <p className="mt-2 text-sm text-gray-600">{t(["RAL is the nearest common shade on a screen. Check it on a real colour card before you buy paint.", "رقم RAL هو أقرب درجة شائعة على الشاشة. راجعها على بطاقة ألوان حقيقية قبل شراء الدهان."])}</p>
      </div>
      <div className="p-4 sm:p-6 min-w-0 flex flex-col gap-5 lg:border-s border-gray-200">
        <div>
          <h3 className="font-bold text-ink">{t(["In a room", "في غرفة"])}</h3>
          <div className="my-3 flex flex-wrap gap-2">{styles.map(([key, name]) => <button key={key} type="button" aria-pressed={style === key} onClick={() => setStyle(key)} className={`min-h-[40px] px-4 rounded-full border text-sm font-semibold ${style === key ? "bg-maroon border-maroon text-white" : "border-gray-300 text-gray-700"}`}>{t(name)}</button>)}</div>
          {photo && <Room c={room} />}
          <dl className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm">{parts.map(([key, name]) => <div key={key} className="flex items-center gap-2"><span aria-hidden="true" className="w-8 h-8 rounded border border-black/10 shrink-0" style={{ background: room[key] }} /><div><dt className="text-gray-600">{t(name)}</dt><dd className="font-semibold text-ink">{room[key]}</dd></div></div>)}</dl>
        </div>
        {groups.map(([name, list]) => <div key={name[0]}><h3 className="text-sm font-semibold text-gray-700">{t(name)}</h3><div className="mt-1.5 flex gap-2">{list.map((hex, i) => <Dab key={i} hex={hex} />)}</div></div>)}
        <button type="button" onClick={async () => download(await toBlob(card()), `${number}-colours.png`)} className={plainButton}><FaDownload size={14} aria-hidden="true" /> {t(["Save the colour card", "احفظ بطاقة الألوان"])}</button>
        <SendOrder number={number} message={message} pictures={() => [{ canvas: card(), name: `${number}-colours` }]} subject={t([`Colours ${number}`, `ألوان ${number}`])} whatsappLabel={["Paint it in these colours", "نفّذ الدهان بهذه الألوان"]} emailLabel={["Ask by email", "اطلب بالبريد"]} />
      </div>
    </div>
  );
};

export default ColourFinder;
