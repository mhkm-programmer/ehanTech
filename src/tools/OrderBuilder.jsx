import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FaCheck, FaCopy, FaDownload, FaEnvelope, FaPlus, FaShareAlt, FaTrash, FaWhatsapp } from "react-icons/fa";
import { rates } from "../data/rates";
import { shopNames, shops } from "../data/shop";
import { site } from "../data/site";
import { t } from "../i18n";
import { PictureButton, Swatches } from "./controls";
import PhotoDrop from "./PhotoDrop";
import { money } from "./documents";
import { drawItem, previewColours, wordy } from "./shopPreview";
import { SelectField, TextField, download, plainButton, primaryButton, remember, toBlob, whatsappLink } from "./ui";

// Choose a product, answer its questions, add a name and a logo or photo when it
// can be personalised, see it, and send the whole order to us on WhatsApp.
// Nothing is paid or stored on our side: the order is the WhatsApp message.

const field = "mt-1.5 w-full min-h-[44px] px-3 bg-white border border-gray-300 rounded-md text-ink focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20";
const chip = (on) => `min-h-[44px] px-4 rounded-full border text-sm font-semibold transition-colors ${on ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-700 hover:border-maroon hover:text-maroon"}`;

const priceOf = (id) => rates[`shop:${id}`]?.[0];

const ways = {
  repair: [["bring", ["I will bring it to the shop", "سأحضره إلى المحل"]], ["collect", ["Please collect it from me", "استلموه مني"]]],
  typing: [["visit", ["I will visit the shop", "سأزور المحل"]], ["delivery", ["Deliver to me", "التوصيل إلي"]]],
  photo: [["visit", ["I will visit the studio", "سأزور الاستوديو"]], ["delivery", ["Deliver to me", "التوصيل إلي"]]],
  other: [["delivery", ["Deliver to me", "التوصيل إلي"]], ["pickup", ["I will pick it up from the shop", "سأستلمه من المحل"]]],
  furniture: [["measure", ["Please visit to measure", "أرجو زيارتي للقياس"]], ["sizes", ["I sent my sizes, quote first", "أرسلت المقاسات، أريد السعر أولاً"]], ["showroom", ["I will visit the shop", "سأزور المحل"]]],
};
const times = [["", ["Any time", "أي وقت"]], ["morning", ["Morning", "صباحاً"]], ["afternoon", ["Afternoon", "ظهراً"]], ["evening", ["Evening", "مساءً"]]];

const orderNumber = () => {
  const d = new Date();
  const two = (n) => String(n).padStart(2, "0");
  return `ET-${String(d.getFullYear()).slice(2)}${two(d.getMonth() + 1)}${two(d.getDate())}-${Math.floor(100 + Math.random() * 900)}`;
};

const Preview = ({ shape, colour, text, line2, image, choices, onCanvas }) => {
  const ref = useRef(null);
  useEffect(() => {
    drawItem(ref.current, shape, { colour, text, line2, image, choices: JSON.parse(choices) });
    onCanvas(ref.current);
  }, [shape, colour, text, line2, image, choices, onCanvas]);
  return <canvas ref={ref} role="img" aria-label={t(["Preview of your design", "معاينة تصميمك"])} className="block w-full max-w-[320px] h-auto rounded-md mx-auto" />;
};

const Field = ({ label, children }) => {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">{t(label)}</label>
      {children(id)}
    </div>
  );
};

/** Where an item is: [shop, group index], or null. */
const findItem = (shopKeys, id) => {
  for (const key of shopKeys) {
    const g = shops[key].findIndex((group) => group.items.some((i) => i.id === id));
    if (g >= 0) return [key, g];
  }
  return null;
};

const OrderBuilder = ({ shopKeys, quote = false }) => {
  // A menu link such as ?item=business-cards opens with that item chosen.
  const [params] = useSearchParams();
  const asked = params.get("item");
  const start = (asked && findItem(shopKeys, asked)) || [shopKeys[0], 0];
  const [shop, setShop] = useState(start[0]);
  const groups = shops[shop];
  const [group, setGroup] = useState(start[1]);
  const [itemId, setItemId] = useState(asked && findItem(shopKeys, asked) ? asked : groups[0].items[0].id);
  useEffect(() => {
    const found = asked && findItem(shopKeys, asked);
    if (!found) return;
    setShop(found[0]);
    setGroup(found[1]);
    setItemId(asked);
  }, [asked, shopKeys]);
  const [photos, setPhotos] = useState([]);
  const [sharing, setSharing] = useState(false);
  const item = useMemo(() => {
    const found = groups.flatMap((g) => g.items).find((i) => i.id === itemId) || groups[0].items[0];
    // A personalised item takes its colour from the swatches beside the preview.
    return found.custom ? { ...found, fields: found.fields.filter((q) => q.key !== "colour") } : found;
  }, [groups, itemId]);
  const [answers, setAnswers] = useState({});
  const [qty, setQty] = useState(1);
  const [colour, setColour] = useState(previewColours[0][0]);
  const [name, setName] = useState("");
  const [line2, setLine2] = useState("");
  const [image, setImage] = useState(null);
  const [cart, setCart] = useState([]);
  const [who, setWho] = useState(() => remember.get("order-details", { name: "", phone: "", area: "" }));
  const [way, setWay] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");
  const [number] = useState(orderNumber);
  const [copied, setCopied] = useState(false);
  const [missing, setMissing] = useState(false);
  const canvas = useRef(null);
  const wayList = ways[shop] || ways.other;

  useEffect(() => remember.set("order-details", who), [who]);

  const pickShop = (key) => {
    setShop(key);
    setGroup(0);
    setItemId(shops[key][0].items[0].id);
    setAnswers({});
  };
  const pickItem = (id) => {
    setItemId(id);
    setAnswers({});
    setQty(1);
  };

  const current = () => {
    const details = item.fields.map((q) => [q.label, answers[q.key] ?? (q.options ? q.options[0][1] : "")]).filter(([, v]) => (Array.isArray(v) ? v[0] : v));
    if (item.custom) {
      details.push([["Colour", "اللون"], previewColours.find(([c]) => c === colour)?.[1] || colour]);
      if (name.trim()) details.push([["Name or text", "الاسم أو النص"], name.trim()]);
      if (wordy.has(item.shape) && line2.trim()) details.push([["Second line", "السطر الثاني"], line2.trim()]);
      if (image) details.push([["Logo or photo", "الشعار أو الصورة"], ["I will send it in this chat", "سأرسلها في هذه المحادثة"]]);
    }
    return { key: `${item.id}-${Date.now()}`, id: item.id, label: item.label, unit: item.unit, qty: Math.max(1, Math.round(qty) || 1), details, price: priceOf(item.id) };
  };
  const addToOrder = () => {
    setCart([...cart, current()]);
    setName("");
    setLine2("");
    setImage(null);
    setQty(1);
  };

  const lines = cart.length ? cart : [current()];
  const priced = lines.every((l) => l.price !== undefined);
  const total = lines.reduce((s, l) => s + (l.price || 0) * l.qty, 0);
  const show = (v) => (Array.isArray(v) ? t(v) : v);

  const message = () => {
    const out = [`${quote ? t(["Quotation request from the website", "طلب عرض سعر من الموقع"]) : t(["New order from the website", "طلب جديد من الموقع"])} - ${site.shortName}`, `${t(["Order no.", "رقم الطلب"])}: ${number}`, ""];
    lines.forEach((l, i) => {
      out.push(`${i + 1}) ${t(l.label)} × ${l.qty}${l.unit ? ` ${t(l.unit)}` : ""}`);
      l.details.forEach(([label, value]) => out.push(`   ${t(label)}: ${show(value)}`));
      out.push(`   ${t(["Price", "السعر"])}: ${l.price !== undefined ? `QAR ${money(l.price)} × ${l.qty} = QAR ${money(l.price * l.qty)}` : t(["please tell me", "يرجى إخباري"])}`);
    });
    out.push("");
    if (priced) out.push(`${t(["Total", "الإجمالي"])}: QAR ${money(total)}`);
    out.push(`${t(["Name", "الاسم"])}: ${who.name}`, `${t(["Phone", "الهاتف"])}: ${who.phone}`);
    out.push(`${t(["How", "الطريقة"])}: ${t((wayList.find(([k]) => k === (way || wayList[0][0])) || wayList[0])[1])}`);
    if (who.area) out.push(`${t(["Area or address", "المنطقة أو العنوان"])}: ${who.area}`);
    if (date || time) out.push(`${t(["Preferred day", "اليوم المفضل"])}: ${[date, time && t(times.find(([k]) => k === time)[1])].filter(Boolean).join(", ")}`);
    if (notes.trim()) out.push(`${t(["Notes", "ملاحظات"])}: ${notes.trim()}`);
    if (photos.length) out.push("", t([`Photos: ${photos.length}. I am attaching them in this chat.`, `الصور: ${photos.length}، سأرفقها في هذه المحادثة.`]));
    else if (lines.some((l) => l.details.some(([label]) => label[0] === "Logo or photo"))) out.push("", t(["I will attach my logo or photo in this chat.", "سأرفق الشعار أو الصورة في هذه المحادثة."]));
    return out.join("\n");
  };

  const ready = who.name.trim() && who.phone.trim();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  // Phones can share the photos and the order together, straight into WhatsApp.
  const files = async () => {
    const list = [...photos];
    if (item.custom && canvas.current) list.unshift(canvas.current);
    const blobs = await Promise.all(list.map((c) => toBlob(c, "image/jpeg", 0.85)));
    return blobs.map((b, i) => new File([b], `${number}-${i + 1}.jpg`, { type: "image/jpeg" }));
  };
  // A wa.me link carries text only. Phones that can share files send the photos with the
  // order in one go; elsewhere the photos are saved and the chat opens to attach them.
  const [saved, setSaved] = useState(0);
  const sendAll = async (e) => {
    e.preventDefault();
    if (!ready) { setMissing(true); return; }
    if (!photos.length) { window.open(whatsappLink(message()), "_blank", "noopener"); return; }
    setSharing(true);
    try {
      const attached = await files();
      const data = { text: message(), files: attached };
      if (navigator.canShare?.(data)) {
        await navigator.share(data);
        return;
      }
      attached.forEach((f) => download(f, f.name));
      setSaved(attached.length);
      window.open(whatsappLink(message()), "_blank", "noopener");
    } catch {
      /* the visitor closed the share sheet */
    } finally {
      setSharing(false);
    }
  };
  const emailLink = `mailto:${site.email}?subject=${encodeURIComponent(quote ? t([`Quotation request ${number}`, `طلب عرض سعر ${number}`]) : t([`Order ${number}`, `طلب ${number}`]))}&body=${encodeURIComponent(message())}`;
  const email = async (e) => {
    if (!ready) { e.preventDefault(); setMissing(true); return; }
    if (photos.length) {
      (await files()).forEach((f) => download(f, f.name));
      setSaved(photos.length + (item.custom ? 1 : 0));
    }
  };
  const savePicture = async () => canvas.current && download(await toBlob(canvas.current), `${number}-${item.id}.png`);

  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] gap-8 lg:gap-12 items-start">
      <div className="min-w-0 flex flex-col gap-6">
        {shopKeys.length > 1 && (
          <div role="group" aria-label={t(["Shop", "المتجر"])} className="flex flex-wrap gap-2">
            {shopKeys.map((key) => (
              <button key={key} type="button" aria-pressed={shop === key} onClick={() => pickShop(key)} className={chip(shop === key)}>{t(shopNames[key])}</button>
            ))}
          </div>
        )}
        {groups.length > 1 && (
          <div role="group" aria-label={t(["Category", "الفئة"])} className="flex flex-wrap gap-2">
            {groups.map((g, i) => (
              <button key={i} type="button" aria-pressed={group === i} onClick={() => { setGroup(i); pickItem(g.items[0].id); }} className={chip(group === i)}>{t(g.label)}</button>
            ))}
          </div>
        )}
        <fieldset>
          <legend className="text-sm font-semibold text-gray-900">{t(["Choose", "اختر"])}</legend>
          <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-2">
            {(groups[group] || groups[0]).items.map((i) => (
              <button key={i.id} type="button" aria-pressed={i.id === item.id} onClick={() => pickItem(i.id)} className={`min-h-[56px] px-3 py-2 rounded-md border text-sm font-medium text-start leading-snug ${i.id === item.id ? "border-maroon ring-1 ring-maroon text-maroon bg-white" : "border-gray-300 bg-white text-gray-800 hover:border-maroon"}`}>
                {t(i.label)}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 sm:p-5 flex flex-col gap-4">
          <h3 className="text-lg font-bold text-gray-900">{t(item.label)}</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            {item.fields.map((q) =>
              q.options ? (
                <SelectField key={q.key} label={q.label} value={answers[q.key] ? q.options.find(([, l]) => l === answers[q.key])?.[0] : q.options[0][0]} options={q.options} onChange={(v) => setAnswers({ ...answers, [q.key]: q.options.find(([k]) => k === v)[1] })} />
              ) : (
                <TextField key={q.key} label={q.label} rows={2} value={answers[q.key] || ""} maxLength={300} onChange={(v) => setAnswers({ ...answers, [q.key]: v })} />
              ),
            )}
            <Field label={["Quantity", "الكمية"]}>
              {(id) => <input id={id} type="number" inputMode="numeric" min="1" dir="ltr" value={qty} onChange={(e) => setQty(e.target.value)} className={field} />}
            </Field>
          </div>
          {item.custom && (
            <div className="flex flex-col gap-4">
              <Swatches label={["Colour", "اللون"]} colors={previewColours} value={colour} onChange={setColour} />
              <div className={wordy.has(item.shape) ? "grid sm:grid-cols-2 gap-4" : ""}>
                <TextField label={wordy.has(item.shape) ? ["Company or name", "اسم الشركة أو الاسم"] : ["Name or text on it", "الاسم أو النص عليه"]} rows={2} value={name} maxLength={160} onChange={setName} />
                {wordy.has(item.shape) && <TextField label={["Second line: title, phone or date", "السطر الثاني: المسمى أو الهاتف أو التاريخ"]} rows={2} value={line2} maxLength={200} onChange={setLine2} />}
              </div>
              <div className="flex flex-wrap gap-3">
                <PictureButton onPicture={setImage}>{image ? t(["Change logo or photo", "تغيير الشعار أو الصورة"]) : t(["Add your logo or photo", "أضف شعارك أو صورتك"])}</PictureButton>
                {image && <button type="button" onClick={() => setImage(null)} className={plainButton}>{t(["Remove", "إزالة"])}</button>}
              </div>
            </div>
          )}
          <p className="text-gray-700">
            {priceOf(item.id) !== undefined
              ? <>{t(["Price", "السعر"])}: <strong dir="ltr">QAR {money(priceOf(item.id))}</strong> {t(["each", "للقطعة"])} · {t(["Total", "الإجمالي"])} <strong dir="ltr">QAR {money(priceOf(item.id) * Math.max(1, Math.round(qty) || 1))}</strong></>
              : t(["We will send you the price on WhatsApp.", "سنرسل لك السعر على واتساب."])}
          </p>
          <button type="button" onClick={addToOrder} className={`${plainButton} self-start`}><FaPlus size={13} aria-hidden="true" /> {t(["Add to order", "أضف إلى الطلب"])}</button>
        </div>
      </div>

      <div className="min-w-0 lg:sticky lg:top-32 flex flex-col gap-5">
        {item.custom && (
          <div className="flex flex-col gap-3">
            <Preview shape={item.shape} colour={colour} text={name} line2={line2} image={image} choices={JSON.stringify(Object.fromEntries(item.fields.filter((q) => q.options).map((q) => [q.key, (answers[q.key] || q.options[0][1])[0]])))} onCanvas={(c) => { canvas.current = c; }} />
            <button type="button" onClick={savePicture} className={`${plainButton} self-center`}><FaDownload size={13} aria-hidden="true" /> {t(["Save the preview", "حفظ المعاينة"])}</button>
          </div>
        )}

        <div className="rounded-lg border border-gray-200 bg-white p-4 sm:p-5 flex flex-col gap-4">
          <h3 className="text-lg font-bold text-gray-900">{t(["Your order", "طلبك"])} <span className="text-sm font-medium text-gray-500" dir="ltr">{number}</span></h3>
          {cart.length ? (
            <ul className="divide-y divide-gray-100">
              {cart.map((l) => (
                <li key={l.key} className="py-2 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900">{t(l.label)} × {l.qty}</p>
                    <p className="text-sm text-gray-600">{l.details.map(([, v]) => show(v)).filter(Boolean).join(" · ")}</p>
                  </div>
                  <button type="button" aria-label={t(["Remove", "إزالة"])} onClick={() => setCart(cart.filter((c) => c.key !== l.key))} className="w-11 h-11 shrink-0 flex items-center justify-center rounded-md text-gray-500 hover:text-maroon"><FaTrash size={13} aria-hidden="true" /></button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-600">{t(["Nothing added yet. If you send now, the item you are looking at is sent.", "لم تتم إضافة شيء بعد. إذا أرسلت الآن فسيُرسل المنتج المعروض."])}</p>
          )}
          {priced && <p className="font-semibold text-gray-900">{t(["Total", "الإجمالي"])}: <span dir="ltr">QAR {money(total)}</span></p>}

          <div className="grid sm:grid-cols-2 gap-4">
            <TextField label={["Your name", "اسمك"]} value={who.name} maxLength={60} onChange={(v) => setWho({ ...who, name: v })} />
            <Field label={["Phone or WhatsApp", "الهاتف أو واتساب"]}>
              {(id) => <input id={id} type="tel" inputMode="tel" dir="ltr" autoComplete="tel" value={who.phone} onChange={(e) => setWho({ ...who, phone: e.target.value })} className={field} />}
            </Field>
            <SelectField label={["How", "الطريقة"]} value={way || wayList[0][0]} options={wayList} onChange={setWay} />
            <TextField label={["Area or address", "المنطقة أو العنوان"]} rows={2} value={who.area} maxLength={240} onChange={(v) => setWho({ ...who, area: v })} />
            <Field label={["Preferred day", "اليوم المفضل"]}>
              {(id) => <input id={id} type="date" value={date} onChange={(e) => setDate(e.target.value)} className={field} />}
            </Field>
            <SelectField label={["Preferred time", "الوقت المفضل"]} value={time} options={times} onChange={setTime} />
          </div>
          <PhotoDrop
            photos={photos}
            onChange={setPhotos}
            label={["Your photos (optional)", "صورك (اختياري)"]}
            hint={["A photo of the design, the place, the device or a sample helps us get it right.", "صورة للتصميم أو المكان أو الجهاز أو عينة تساعدنا على تنفيذه بدقة."]}
          />
          <Field label={["Notes", "ملاحظات"]}>
            {(id) => <textarea id={id} dir="auto" rows={3} maxLength={400} value={notes} onChange={(e) => setNotes(e.target.value)} className={`${field} py-2`} />}
          </Field>
          {missing && !ready && <p role="alert" className="text-red-700">{t(["Please write your name and phone number.", "يرجى كتابة اسمك ورقم هاتفك."])}</p>}
          <div className="flex flex-wrap gap-3">
            <a href={ready ? whatsappLink(message()) : "#"} onClick={sendAll} aria-busy={sharing} className={`${primaryButton} !bg-[#1DA851] hover:!bg-[#178f45]`}>
              {photos.length ? <FaShareAlt size={15} aria-hidden="true" /> : <FaWhatsapp size={18} aria-hidden="true" />}
              {quote
                ? t(["Ask for a quotation on WhatsApp", "اطلب عرض سعر على واتساب"])
                : photos.length ? t([`Send order and ${photos.length} photo${photos.length > 1 ? "s" : ""} on WhatsApp`, `أرسل الطلب و${photos.length} صور على واتساب`]) : t(["Send order on WhatsApp", "أرسل الطلب على واتساب"])}
            </a>
            <a href={ready ? emailLink : "#"} onClick={email} className={plainButton}>
              <FaEnvelope size={14} aria-hidden="true" /> {quote ? t(["Ask by email", "اطلب بالبريد"]) : t(["Email the order", "أرسل الطلب بالبريد"])}
            </a>
            <button type="button" onClick={copy} className={plainButton}>
              {copied ? <FaCheck size={13} aria-hidden="true" /> : <FaCopy size={13} aria-hidden="true" />} {copied ? t(["Copied", "تم النسخ"]) : t(["Copy the order", "نسخ الطلب"])}
            </button>
          </div>
          {saved > 0 && (
            <p role="status" className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-900">
              {t([`Your ${saved} photo${saved > 1 ? "s were" : " was"} saved to this device. In the chat, tap the paperclip and attach ${saved > 1 ? "them" : "it"} before you send.`, `تم حفظ ${saved} صور على جهازك. في المحادثة اضغط على مشبك الورق وأرفقها قبل الإرسال.`])}
            </p>
          )}
          <p className="text-sm text-gray-600">
            {t(["On a phone, your photos go with the order: pick WhatsApp in the share list. On a computer, the photos are saved first, then attach them in the chat or email. Your details stay on this device.", "على الهاتف تُرسل صورك مع الطلب: اختر واتساب من قائمة المشاركة. على الكمبيوتر تُحفظ الصور أولاً ثم أرفقها في المحادثة أو البريد. بياناتك تبقى على هذا الجهاز."])}
          </p>
        </div>
      </div>
    </div>
  );
};

export default OrderBuilder;
