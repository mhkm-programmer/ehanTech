import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { FaDownload, FaLocationArrow, FaPrint, FaSearch, FaTrashAlt, FaWhatsapp } from "react-icons/fa";
import { inQatar } from "../data/qatarMap";
import { ShareButton, TextField, download, plainButton, primaryButton, remember, toBlob } from "./ui";
import { CopyButton, tab } from "./textUi";
import { paperFonts } from "./paper";
import { isArabic, lang, t } from "../i18n";

// Address points of Qatar's Centre for GIS, open to anyone, asked from the visitor's own browser.
const SERVICE = "https://services.gisqatar.org.qa/server/rest/services/Vector/QARS_wgs84/MapServer/0/query";
const ask = async (part) => {
  const query = new URLSearchParams({ outFields: "ZONE_NO,STREET_NO,BUILDING_NO", outSR: "4326", f: "json", ...part });
  const answer = await fetch(`${SERVICE}?${query}`, { signal: AbortSignal.timeout(20000) }).then((r) => r.json());
  if (!answer.features) throw new Error("no answer");
  return answer.features.map(({ attributes: a, geometry: g }) => ({ zone: a.ZONE_NO, street: a.STREET_NO, building: a.BUILDING_NO, lat: g?.y, lon: g?.x }));
};
const OFFICIAL = "https://portal.moi.gov.qa";
const digits = (s) => s.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\D/g, "").slice(0, 5);

const longText = (a) => t([`Zone ${a.zone}, Street ${a.street}, Building ${a.building}, Qatar`, `منطقة ${a.zone}، شارع ${a.street}، مبنى ${a.building}، قطر`]);
const nameOf = (a) => a.label || (a.zone ? longText(a) : a.name);
const mapsLink = (a) => `https://www.google.com/maps/search/?api=1&query=${a.lat.toFixed(6)},${a.lon.toFixed(6)}`;
const metres = (a, b) => Math.hypot((a.lat - b.lat) * 111320, (a.lon - b.lon) * 111320 * Math.cos((a.lat * Math.PI) / 180));

/** The address as a picture to send or to print and hang by the door. */
async function drawCard(a) {
  await paperFonts();
  const { default: QRCode } = await import("qrcode");
  const W = 1200, H = 760, canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const c = canvas.getContext("2d"), font = (px, w) => { c.font = `${w} ${px}px "Readex Pro", system-ui, sans-serif`; };
  c.fillStyle = "#fff"; c.fillRect(0, 0, W, H);
  c.fillStyle = "#8A1538"; c.fillRect(0, 0, W, 150);
  c.fillStyle = "#fff"; c.direction = isArabic ? "rtl" : "ltr"; c.textAlign = "start"; font(52, 700);
  let head = a.label || t(["My address", "عنواني"]); while (c.measureText(head).width > W - 120) head = `${head.slice(0, -2)}…`;
  c.fillText(head, isArabic ? W - 60 : 60, 95);
  const rows = a.zone ? [["Zone", "منطقة", a.zone], ["Street", "شارع", a.street], ["Building", "مبنى", a.building]] : [];
  rows.forEach(([en, ar, n], i) => {
    const y = 205 + i * 142;
    c.fillStyle = "#F4F1EC"; c.beginPath(); c.roundRect(60, y, 640, 122, 14); c.fill();
    c.fillStyle = "#5C5764"; font(30, 600); c.direction = "ltr"; c.textAlign = "left"; c.fillText(en, 90, y + 73); c.direction = "rtl"; c.textAlign = "right"; c.fillText(ar, 670, y + 73);
    c.fillStyle = "#1F1D24"; font(66, 700); c.direction = "ltr"; c.textAlign = "center"; c.fillText(String(n), 380, y + 84);
  });
  if (!rows.length) { c.fillStyle = "#1F1D24"; font(40, 600); c.direction = isArabic ? "rtl" : "ltr"; c.textAlign = "center"; const words = a.name.split(" "); let line = "", y = 290; for (const w of words) { if (c.measureText(`${line} ${w}`).width > 620) { c.fillText(line, 380, y); line = w; y += 60; } else line = `${line} ${w}`.trim(); } c.fillText(line, 380, y); }
  const code = document.createElement("canvas");
  await QRCode.toCanvas(code, mapsLink(a), { width: 380, margin: 1, errorCorrectionLevel: "M" });
  c.drawImage(code, 760, 205, 380, 380);
  c.fillStyle = "#1F1D24"; font(25, 600); c.direction = isArabic ? "rtl" : "ltr"; c.textAlign = "center"; c.fillText(t(["Scan for directions", "امسح للوصول"]), 950, 625);
  c.fillStyle = "#5C5764"; font(22, 500); c.direction = "ltr"; c.fillText(`${a.lat.toFixed(6)}, ${a.lon.toFixed(6)}`, 950, 662);
  font(20, 400); c.fillText("ehantechs.com", 380, 700);
  return canvas;
}

const Result = ({ a, onSave, saved }) => {
  const [card, setCard] = useState(null);
  const [label, setLabel] = useState(a.label || "");
  const shown = { ...a, label };
  useEffect(() => {
    let live = true;
    const wait = setTimeout(() => drawCard({ ...a, label }).then(toBlob).then((blob) => { if (live) setCard((old) => { if (old) URL.revokeObjectURL(old.url); return { blob, url: URL.createObjectURL(blob) }; }); }), 300);
    return () => { live = false; clearTimeout(wait); };
  }, [a, label]);
  const at = `${a.lat.toFixed(6)},${a.lon.toFixed(6)}`;
  const text = `${label ? `${label}\n` : ""}${a.zone ? longText(a) : a.name}\n${mapsLink(a)}`;
  const print = () => {
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<title>${t(["Address card", "بطاقة العنوان"])}</title><body style="margin:0"><img style="width:100%" src="${card.url}" onload="print()">`);
    w.document.close();
  };
  return (
    <div className="mt-8 grid lg:grid-cols-2 gap-6 lg:gap-10">
      <div>
        <iframe title={t(["The address on the map", "العنوان على الخريطة"])} src={`https://www.google.com/maps?q=${at}&z=17&hl=${lang}&output=embed`} className="w-full h-80 lg:h-[26rem] rounded-lg border-0 bg-limestone" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        <p className="mt-2 text-sm text-gray-600" dir="ltr">{at}</p>
      </div>
      <div className="space-y-5">
        <p aria-live="polite" className="text-2xl font-bold text-ink leading-snug">{a.zone ? longText(a) : a.name}</p>
        {a.far > 5 && <p className="text-gray-700">{t([`The nearest numbered building, about ${Math.round(a.far)} m from you. Check it with the plate on the wall.`, `أقرب مبنى مرقم، على بعد ${Math.round(a.far)} م تقريباً منك. تأكد من اللوحة على الجدار.`])}</p>}
        <div className="flex flex-wrap gap-2">
          <a href={`https://www.google.com/maps/dir/?api=1&destination=${at}`} target="_blank" rel="noopener noreferrer" className={primaryButton}><FaLocationArrow size={13} aria-hidden="true" /> {t(["Directions in Google Maps", "الاتجاهات في خرائط جوجل"])}</a>
          <a href={`https://waze.com/ul?ll=${at}&navigate=yes`} target="_blank" rel="noopener noreferrer" className={plainButton}>Waze</a>
          <a href={`https://maps.apple.com/?ll=${at}&q=${encodeURIComponent(label || (a.zone ? `Building ${a.building}` : a.name))}`} target="_blank" rel="noopener noreferrer" className={plainButton}>Apple Maps</a>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className={plainButton}><FaWhatsapp size={17} aria-hidden="true" /> {t(["Send on WhatsApp", "أرسل عبر واتساب"])}</a>
          <CopyButton text={text} />
        </div>
        <div className="flex items-end gap-2 max-w-md">
          <div className="flex-1"><TextField label={["Give it a name (home, office…)", "سمّه (البيت، المكتب…)"]} value={label} maxLength={40} onChange={setLabel} /></div>
          <button type="button" onClick={() => onSave(shown)} className={plainButton}>{saved ? t(["Saved", "محفوظ"]) : t(["Save", "حفظ"])}</button>
        </div>
        {card && (
          <div className="flex flex-wrap items-end gap-3">
            <img src={card.url} alt={t(["Address card with a QR code", "بطاقة العنوان مع رمز QR"])} className="w-56 rounded border border-gray-200" />
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => download(card.blob, "my-address-qatar.png")} className={plainButton}><FaDownload size={13} aria-hidden="true" /> {t(["Save card", "احفظ البطاقة"])}</button>
              <button type="button" onClick={print} className={plainButton}><FaPrint size={13} aria-hidden="true" /> {t(["Print", "اطبع"])}</button>
              <ShareButton blob={card.blob} name="my-address-qatar.png" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const ways = [["plate", ["Zone, street, building", "منطقة، شارع، مبنى"]], ["here", ["My address now", "عنواني الآن"]], ["name", ["Search by name", "بحث بالاسم"]]];
const silent = ["The address service did not answer. Try again in a minute, or use the official My Address service on the Ministry of Interior website.", "لم تستجب خدمة العناوين. حاول بعد دقيقة أو استخدم خدمة العنوان الرسمية في موقع وزارة الداخلية."];

const AddressFinder = () => {
  const { state } = useLocation();
  const [way, setWay] = useState("plate");
  const [form, setForm] = useState({ zone: "", street: "", building: "", ...state?.plate });
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [options, setOptions] = useState([]);
  const [found, setFound] = useState(null);
  const [kept, setKept] = useState(() => remember.get("addresses", []));
  const result = useRef(null);
  const keep = (list) => { setKept(list); remember.set("addresses", list); };
  const show = (a) => { setFound(a); setOptions([]); setNote(""); setTimeout(() => result.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 80); };
  const run = async (work) => { setBusy(true); setNote(""); setOptions([]); setFound(null); try { await work(); } catch { setNote(t(silent)); } setBusy(false); };

  const byPlate = (e) => {
    e?.preventDefault();
    const { zone, street, building } = form;
    if (!zone || !street) return setNote(t(["Type at least the zone and the street from the blue plate.", "اكتب المنطقة والشارع على الأقل من اللوحة الزرقاء."]));
    run(async () => {
      const where = `ZONE_NO=${+zone} AND STREET_NO=${+street}`;
      if (building) { const [hit] = await ask({ where: `${where} AND BUILDING_NO=${+building}` }); if (hit) return show(hit); }
      const near = await ask({ where, orderByFields: "BUILDING_NO", resultRecordCount: "300" });
      if (!near.length) return setNote(t([`No street ${street} was found in zone ${zone}. Check the numbers on the plate.`, `لا يوجد شارع ${street} في المنطقة ${zone}. تأكد من الأرقام على اللوحة.`]));
      setOptions(near.filter((a, i) => near.findIndex((b) => b.building === a.building) === i));
      setNote(building ? t([`Building ${building} is not listed on this street. These are:`, `المبنى ${building} غير مدرج في هذا الشارع. المباني المدرجة:`]) : t(["Choose the building:", "اختر المبنى:"]));
    });
  };
  // Numbers typed on the first page are looked up at once.
  useEffect(() => { if (state?.plate?.zone && state.plate.street) byPlate(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const byPlace = () => {
    if (!navigator.geolocation) return setNote(t(["This browser cannot give your location.", "هذا المتصفح لا يحدد موقعك."]));
    setBusy(true); setNote(t(["Finding you…", "جارٍ تحديد موقعك…"])); setFound(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const me = { lat: coords.latitude, lon: coords.longitude };
        if (!inQatar(me.lon, me.lat)) { setBusy(false); return setNote(t(["You seem to be outside Qatar.", "يبدو أنك خارج قطر."])); }
        run(async () => {
          for (const distance of ["60", "150", "400"]) {
            const near = await ask({ geometry: `${me.lon},${me.lat}`, geometryType: "esriGeometryPoint", inSR: "4326", distance, units: "esriSRUnit_Meter", resultRecordCount: "1000" });
            if (near.length) { const best = near.map((a) => ({ ...a, far: metres(a, me) })).sort((a, b) => a.far - b.far); show(best[0]); return; }
          }
          show({ ...me, name: t(["My location (no numbered building nearby)", "موقعي (لا يوجد مبنى مرقم قريب)"]) });
        });
      },
      () => { setBusy(false); setNote(t(["Location is switched off for this site. Allow it in your browser and try again.", "الموقع غير مفعّل. اسمح به في متصفحك وحاول مرة أخرى."])); },
      { enableHighAccuracy: true, timeout: 15000 },
    );
  };
  const byName = (e) => {
    e.preventDefault();
    if (name.trim().length < 3) return setNote(t(["Type a few letters of the place.", "اكتب بضعة أحرف من اسم المكان."]));
    run(async () => {
      const query = new URLSearchParams({ format: "json", countrycodes: "qa", limit: "8", "accept-language": lang, q: name.trim() });
      const hits = await fetch(`https://nominatim.openstreetmap.org/search?${query}`, { signal: AbortSignal.timeout(20000) }).then((r) => r.json());
      if (!hits.length) return setNote(t(["Nothing found. Try the English name, or fewer words.", "لا توجد نتائج. جرّب الاسم بالإنجليزية أو كلمات أقل."]));
      setOptions(hits.map((h) => ({ name: h.display_name.split(/[,،]/).slice(0, 4).join(isArabic ? "،" : ","), lat: +h.lat, lon: +h.lon })));
      setNote(t(["Choose the right one:", "اختر الصحيح:"]));
    });
  };

  return (
    <div>
      <div role="group" aria-label={t(["How to look", "طريقة البحث"])} className="flex flex-wrap gap-2">
        {ways.map(([key, label]) => <button key={key} type="button" aria-pressed={way === key} onClick={() => { setWay(key); setNote(""); setOptions([]); }} className={tab(way === key)}>{t(label)}</button>)}
      </div>

      {way === "plate" && (
        <form onSubmit={byPlate} className="mt-6 max-w-3xl">
          <div className="grid grid-cols-3 gap-3 p-4 sm:p-6 rounded-lg bg-[#173F6D] text-white">
            {[["zone", ["Zone", "منطقة"]], ["street", ["Street", "شارع"]], ["building", ["Building", "مبنى"]]].map(([key, label]) => (
              <label key={key} className="block min-w-0"><span className="block text-center font-semibold">{t(label)}</span>
                <input inputMode="numeric" dir="ltr" autoComplete="off" value={form[key]} onChange={(e) => setForm({ ...form, [key]: digits(e.target.value) })} className="mt-2 w-full h-16 sm:h-20 text-center text-3xl sm:text-4xl font-bold rounded-md bg-white text-ink focus:outline focus:outline-4 focus:outline-pearl" />
              </label>
            ))}
          </div>
          <p className="mt-3 text-gray-600">{t(["The three numbers on the plate by the door. No building number? Leave it empty and choose from the list.", "الأرقام الثلاثة على اللوحة بجانب الباب. لا تعرف رقم المبنى؟ اتركه فارغاً واختر من القائمة."])}</p>
          <button disabled={busy} className={`${primaryButton} mt-4`}><FaSearch size={14} aria-hidden="true" /> {busy ? t(["Looking…", "جارٍ البحث…"]) : t(["Find it", "ابحث"])}</button>
        </form>
      )}
      {way === "here" && (
        <div className="mt-6 max-w-2xl">
          <p className="text-lg text-gray-700">{t(["Standing somewhere and need its zone, street and building number? Your browser asks before it shares your location. It goes only to the public address map, never to us.", "هل أنت في مكان وتحتاج إلى رقم المنطقة والشارع والمبنى؟ يسألك المتصفح قبل مشاركة موقعك، ويُرسل إلى خريطة العناوين العامة فقط ولا يصلنا."])}</p>
          <button type="button" disabled={busy} onClick={byPlace} className={`${primaryButton} mt-4`}><FaLocationArrow size={13} aria-hidden="true" /> {busy ? t(["Looking…", "جارٍ البحث…"]) : t(["Show my address", "أظهر عنواني"])}</button>
        </div>
      )}
      {way === "name" && (
        <form onSubmit={byName} className="mt-6 max-w-2xl">
          <TextField label={["Place, street or area", "مكان أو شارع أو منطقة"]} value={name} maxLength={80} onChange={setName} placeholder={t(["Hamad General Hospital, Najma…", "مستشفى حمد العام، نجمة…"])} />
          <button disabled={busy} className={`${primaryButton} mt-4`}><FaSearch size={14} aria-hidden="true" /> {busy ? t(["Looking…", "جارٍ البحث…"]) : t(["Search", "ابحث"])}</button>
          <p className="mt-3 text-sm text-gray-600">{t(["Names from © OpenStreetMap contributors", "الأسماء من © مساهمي OpenStreetMap"])}</p>
        </form>
      )}

      {note && <p role="status" className="mt-6 text-lg font-medium text-ink max-w-3xl">{note} {note === t(silent) && <a href={OFFICIAL} target="_blank" rel="noopener noreferrer" className="text-maroon underline underline-offset-4">portal.moi.gov.qa</a>}</p>}
      {options.length > 0 && (
        <ul className={`mt-3 flex gap-2 max-h-72 overflow-y-auto ${options[0].zone ? "flex-wrap" : "flex-col max-w-2xl"}`}>
          {options.map((a, i) => <li key={i}><button type="button" onClick={() => show(a)} className="min-h-[44px] min-w-[3.5rem] w-full px-4 rounded-md border border-gray-300 bg-white text-start font-medium hover:border-maroon hover:text-maroon">{a.zone ? a.building : a.name}</button></li>)}
        </ul>
      )}
      <div ref={result} className="scroll-mt-24">{found && <Result key={`${found.lat}${found.lon}`} a={found} saved={kept.some((k) => k.lat === found.lat && k.lon === found.lon)} onSave={(a) => keep([a, ...kept.filter((k) => k.lat !== a.lat || k.lon !== a.lon)].slice(0, 30))} />}</div>

      {kept.length > 0 && (
        <section className="mt-10 pt-8 border-t border-gray-200" aria-labelledby="kept-heading">
          <h3 id="kept-heading" className="text-2xl font-bold text-ink">{t(["My saved addresses", "عناويني المحفوظة"])}</h3>
          <p className="mt-1 text-sm text-gray-600">{t(["Kept in this browser only.", "محفوظة في هذا المتصفح فقط."])}</p>
          <ul className="mt-4 divide-y divide-gray-200 border-y border-gray-200">
            {kept.map((a) => (
              <li key={`${a.lat}${a.lon}`} className="flex items-center gap-3">
                <button type="button" onClick={() => show(a)} className="flex-1 min-h-[52px] py-2 text-start"><span className="block font-semibold text-ink">{nameOf(a)}</span>{a.label && <span className="block text-sm text-gray-600">{a.zone ? longText(a) : a.name}</span>}</button>
                <button type="button" onClick={() => keep(kept.filter((k) => k !== a))} aria-label={t(["Remove", "إزالة"])} className="w-11 h-11 grid place-items-center text-gray-500 hover:text-maroon"><FaTrashAlt size={14} aria-hidden="true" /></button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="mt-10 text-sm text-gray-600">{t(["Building numbers come from the public address map of Qatar's Centre for GIS. To register your own National Address, use the Metrash app or the Ministry of Interior website.", "أرقام المباني من خريطة العناوين العامة لمركز نظم المعلومات الجغرافية في قطر. لتسجيل عنوانك الوطني استخدم تطبيق مطراش أو موقع وزارة الداخلية."])}</p>
    </div>
  );
};

export default AddressFinder;
