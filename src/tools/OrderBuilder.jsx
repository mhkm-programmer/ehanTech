import { Suspense, lazy, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { FaArrowRight, FaCheck, FaCopy, FaDownload, FaExchangeAlt, FaPen, FaPlus, FaSearch, FaTimes, FaTrash, FaTruck } from "react-icons/fa";
import { rates } from "../data/rates";
import { itemPicture, pageShops, shopNames, shops } from "../data/shop";
import { site } from "../data/site";
import { t } from "../i18n";
import { Swatches, Tick } from "./controls";
import { LayerPanel, LayerStage } from "./LayerEditor";
import { newLayer, pictureLayer } from "./designLayers";
import DesignStrip from "./DesignStrip";
import { smallPicture } from "./designStore";
import { useDesigns } from "./useDesigns";
import FloatPreview from "./FloatPreview";
import { formatOf } from "./printFormats";
import { getMakePage, makePath } from "../data/makePages";
import PhotoDrop from "./PhotoDrop";
import SendOrder from "./SendOrder";
import { money } from "./documents";
import { copyCanvas, orderNumber, uploadsReady } from "./orderPhotos";
import { darkFace, drawItem, previewColours, wordy } from "./shopPreview";
import { loadReal } from "./realShapes";
import { IdeaField, SelectField, TextField, download, plainButton, remember, toBlob } from "./ui";

const PrintStudio = lazy(() => import("./PrintStudio"));
const ProductPicker = lazy(() => import("./ProductPicker"));

// Three steps: choose a product; answer its questions, add photos, a logo or a name
// and watch the preview; then send the whole order on WhatsApp or by email.
// Photos belong to the product they were added to and go with the order.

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
const papers = ["moi", "labour", "hukoomi", "company", "attest"];
for (const key of papers) ways[key] = [["visit", ["I will visit the office", "سأزور المكتب"]], ["online", ["Answer me on WhatsApp first", "أجيبوني على واتساب أولاً"]]];
ways.digital = [["online", ["Talk on WhatsApp or by phone", "نتحدث على واتساب أو الهاتف"]], ["visit", ["I will visit the office", "سأزور المكتب"]], ["come", ["Please visit my shop or office", "أرجو زيارة محلي أو مكتبي"]]];
const times = [["", ["Any time", "أي وقت"]], ["morning", ["Morning", "صباحاً"]], ["afternoon", ["Afternoon", "ظهراً"]], ["evening", ["Evening", "مساءً"]]];

const Preview = ({ shape, photo, colour, text, line2, photos, choices, title, rows, layers, plain, onCanvas }) => {
  const ref = useRef(null);
  const [picture, setPicture] = useState(null); // a photo of something that is not printed on
  const [arrived, setArrived] = useState(0);
  useEffect(() => {
    let live = true;
    loadReal(shape).then(() => live && setArrived((n) => n + 1));
    setPicture(null);
    if (shape === "picture") { const image = new Image(); image.onload = () => live && setPicture(image); image.src = photo; }
    return () => { live = false; };
  }, [shape, photo]);
  useEffect(() => {
    drawItem(ref.current, shape, { colour, text, line2, image: photos[0], images: photos, choices: JSON.parse(choices), title, rows: JSON.parse(rows), layers, plain, picture });
    onCanvas(ref.current);
  }, [shape, colour, text, line2, photos, choices, title, rows, layers, plain, picture, arrived, onCanvas]);
  return <canvas ref={ref} role="img" aria-label={t(["Preview of your design", "معاينة تصميمك"])} className="block w-full h-auto rounded-md" />;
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

const Thumb = ({ canvas }) => {
  const src = useMemo(() => canvas.toDataURL("image/jpeg", 0.5), [canvas]);
  return <img src={src} alt="" className="w-11 h-11 object-cover rounded ring-1 ring-black/10" />;
};

/** What a useful photo shows, for each shop. */
const photoHint = (shop, item) => {
  if (item.custom) return ["The first one is placed on the product. Add more if you want to show us anything else.", "توضع الصورة الأولى على المنتج، ويمكنك إضافة صور أخرى توضح ما تريد."];
  if (shop === "repair") return ["Show us the device and the damage.", "صوّر الجهاز والعطل."];
  if (shop === "typing") return ["A clear photo of each page.", "صورة واضحة لكل صفحة."];
  if (papers.includes(shop)) return ["Only what the request needs. Cover card numbers and codes.", "فقط ما يحتاجه الطلب. غطِّ أرقام البطاقات والرموز."];
  if (shop === "digital") return ["Your logo, your shop or an example you like.", "شعارك أو محلك أو مثال يعجبك."];
  if (shop === "photo") return ["The photos you want us to print or edit.", "الصور التي تريد طباعتها أو تعديلها."];
  if (shop === "furniture") return ["The place it goes, or a design you like.", "المكان المخصص له أو تصميم يعجبك."];
  return ["A picture of the one you want, or of yours to match.", "صورة للمنتج الذي تريده أو لجهازك لنختار ما يناسبه."];
};

/** Where an item is: [shop, group index], or null. */
const findItem = (shopKeys, id) => {
  for (const key of shopKeys) {
    const g = shops[key].findIndex((group) => group.items.some((i) => i.id === id));
    if (g >= 0) return [key, g];
  }
  return null;
};

const findOne = (shopKeys, id) => shopKeys.flatMap((key) => shops[key].flatMap((g) => g.items)).find((i) => i.id === id);
const plainWord = (v) => v.toLowerCase().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه");

const everyShop = Object.keys(shops);
/** A personalised item takes its colour from the swatches beside the preview. */
const tidy = (item) => (item.custom ? { ...item, fields: item.fields.filter((q) => q.key !== "colour") } : item);
/** A product nobody has touched yet. */
const blank = (id) => ({ itemId: id, photos: [], name: "", line2: "", layers: [], plain: false, extra: [], answers: {}, qty: 1, colour: findOne(everyShop, id)?.tint || previewColours[0][0], design: null, sure: false });
/** The page on which a product is made. */
const pageOf = (id) => {
  if (makePath(id)) return makePath(id);
  const [shop] = findItem(everyShop, id);
  const pages = Object.entries(pageShops).filter(([, keys]) => keys.includes(shop)).sort((a, b) => a[1].length - b[1].length);
  return `${pages[0][0]}?item=${id}`;
};
const formatFor = (item, answers) => formatOf(item.id, Object.fromEntries(item.fields.map((q) => [q.key, answers[q.key] ?? q.options?.[0][1]])));
/** Whether the customer put something of their own on it. */
const personalOf = (v) => !!v.design?.touched || v.photos.length > 0 || !!v.name.trim() || !!v.line2.trim() || v.layers.length > 0 || v.extra.some(([, q]) => q.trim());

// These lay several photos out by themselves.
const manyPhotos = new Set(["frame"]);

/** `only` is the one item of a product page: the list of products is left out. */
const OrderBuilder = ({ shopKeys, quote = false, only }) => {
  const [stored, setStored] = useState(false); // photos can go with the message as a link
  useEffect(() => { let here = true; uploadsReady().then((yes) => { if (here) setStored(yes); }); return () => { here = false; }; }, []);
  // A menu link such as ?item=business-cards opens with that item chosen.
  const [params] = useSearchParams();
  const asked = only || params.get("item");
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
    pickItem(asked);
  }, [asked, shopKeys]); // eslint-disable-line react-hooks/exhaustive-deps
  const [photos, setPhotos] = useState([]);
  const [allItems, setAllItems] = useState(false);
  const [looking, setLooking] = useState(""); // what is typed in the search
  const item = useMemo(() => tidy(groups.flatMap((g) => g.items).find((i) => i.id === itemId) || groups[0].items[0]), [groups, itemId]);
  const [answers, setAnswers] = useState({});
  const [qty, setQty] = useState(1);
  const [colour, setColour] = useState(item.tint || previewColours[0][0]);
  const [name, setName] = useState("");
  const [line2, setLine2] = useState("");
  const [layers, setLayers] = useState([]); // the customer's own parts, see designLayers.js
  const [chosenLayer, setChosenLayer] = useState(null);
  const [plain, setPlain] = useState(false); // the sample design is off
  const [design, setDesign] = useState(null); // what was made in the print studio
  const [extra, setExtra] = useState([]); // questions the customer added: [name, answer]
  const [sure, setSure] = useState(false); // put in the order as it is, with nothing of their own on it
  const [picking, setPicking] = useState(false); // the window with every product
  const [who, setWho] = useState(() => remember.get("order-details", { name: "", phone: "", area: "" }));
  const [way, setWay] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");
  const [number] = useState(orderNumber);
  const [copied, setCopied] = useState(false);
  const [missing, setMissing] = useState(false);
  const canvas = useRef(null);
  const keepCanvas = useCallback((c) => { canvas.current = c; }, []);
  const studio = useRef(null);
  const root = useRef(null);
  const wayList = ways[shop] || ways.other;
  const delivers = ["delivery", "collect"].includes(way || wayList[0][0]);

  useEffect(() => remember.set("order-details", who), [who]);

  const format = useMemo(() => formatFor(item, answers), [item, answers]);
  // The drawing code for sending comes with the studio, so it is there once a design is.
  const pictures3 = useRef(null);
  const [drawable, setDrawable] = useState(false);
  /* Every product that is designed or added waits in one row, and all of them are the order. They are
     still there on another page of the shop, and on the next visit. */
  const value = useMemo(() => ({ itemId: item.id, photos, name, line2, layers, plain, extra, answers, qty, colour, design, sure }), [item, photos, name, line2, layers, plain, extra, answers, qty, colour, design, sure]);
  const go = useNavigate();
  const { state: came } = useLocation();
  const studios = useRef({}); // what the print studio had open, by design
  const load = (v) => {
    setPhotos(v.photos); setName(v.name); setLine2(v.line2); setLayers(v.layers); setPlain(v.plain); setExtra(v.extra); setAnswers(v.answers); setQty(v.qty); setColour(v.colour); setDesign(v.design); setSure(v.sure);
    setChosenLayer(null);
    const place = findItem(shopKeys, v.itemId);
    if (place) { setShop(place[0]); setGroup(place[1]); setItemId(v.itemId); }
  };
  const designs = useDesigns({
    shelf: quote ? "quote" : "order", value, changed: sure || personalOf(value) || Object.keys(answers).length > 0,
    show: () => {
      const own = personalOf(value), print = value.design?.touched && pictures3.current ? pictures3.current(value.design)[0].canvas : null;
      const seen = print || (own && !format && (item.custom || layers.length > 0) ? canvas.current : null);
      return { title: item.label, picture: value.design?.touched && !print ? "" : seen ? smallPicture(seen) : itemPicture(item.id), preview: seen && !print ? copyCanvas(seen) : null };
    },
    onOpen: load, again: drawable,
    read: (v) => findOne(everyShop, v?.itemId) && { ...blank(v.itemId), ...v },
    resume: (list) => list.find((d) => d.id === came?.design) || (asked && list.findLast((d) => d.value.itemId === asked)),
  });
  const prints = !!format || designs.list.some((d) => d.value.design?.touched);
  useEffect(() => { if (prints) import("./PrintStudio").then((m) => { pictures3.current = m.designPictures; setDrawable(true); }); }, [prints]);
  const pickItem = (id) => {
    if (id === item.id) return;
    const was = designs.all().findLast((d) => d.value.itemId === id);
    if (was) { designs.open(was.id); return; }
    designs.begin();
    load(blank(id));
  };
  const openDesign = (id) => {
    const found = designs.all().find((d) => d.id === id);
    if (!found) return;
    const mine = only ? found.value.itemId === only : findItem(shopKeys, found.value.itemId);
    if (mine) designs.open(id); else go(pageOf(found.value.itemId), { state: { design: id } });
  };
  /** Another product, here or on its own page. */
  const change = (id) => {
    setPicking(false);
    if (id !== item.id && (only || !findItem(shopKeys, id))) { go(pageOf(id)); return; }
    if (!only) choose(id);
  };
  const another = () => { designs.begin(); load(blank(item.id)); };
  const pickShop = (key) => {
    setShop(key);
    setGroup(0);
    pickItem(shops[key][0].items[0].id);
    setAllItems(false);
  };

  const chosenOf = (one, v) => one.fields.map((q) => [q.label, v.answers[q.key] ?? (q.options ? q.options[0][1] : "")]).filter(([, a]) => (Array.isArray(a) ? a[0] : a));
  const chosen = chosenOf(item, value);
  // Something without a printed face gets a blank sheet once the customer draws on it.
  const board = !item.custom && layers.length > 0;
  const designed = !format && (item.custom || board);
  /**
   * The first photo sits in the product's own place. Another one does not push it out:
   * it goes on top as a part that can be moved.
   */
  const takePhotos = (next) => {
    const fresh = next.slice(photos.length);
    const full = plain || (photos.length > 0 && !manyPhotos.has(item.shape));
    if (format || !item.custom || !fresh.length || (!full && (fresh.length === 1 || manyPhotos.has(item.shape)))) { setPhotos(next); return; }
    const [stays, goes] = full ? [photos, fresh] : [fresh.slice(0, 1), fresh.slice(1)];
    const added = goes.map((image, i) => pictureLayer(image, layers.length + i));
    setPhotos(stays);
    setLayers((now) => [...now, ...added]);
    setChosenLayer(added.at(-1).id);
  };
  /** Turns the photo and the words in the form into parts that can be moved about. */
  const placeMyself = (on) => {
    setPlain(on);
    if (!on) return;
    const ink = darkFace(item.shape, colour, true) ? "#FFFFFF" : "#1F1D24";
    const text = (words, y, size) => words.trim() && newLayer("text", { text: words.trim(), y, size, colour: ink, font: "plain", bold: true, back: "" });
    const image = photos[0];
    const added = [
      image && newLayer("picture", { image, ratio: image.height / image.width, size: Math.min(130, (130 * image.width) / image.height), mask: "none", y: 170 }),
      text(name, image ? 255 : 195, 26),
      text(line2, image ? 285 : 230, 16),
    ].filter(Boolean);
    setLayers((now) => [...now, ...added]);
    setName("");
    setLine2("");
    setPhotos((now) => now.slice(1));
  };
  /** One design as a line of the order. */
  const lineOf = (v, key, preview) => {
    const item = tidy(findOne(everyShop, v.itemId)), format = formatFor(item, v.answers); // eslint-disable-line no-shadow
    const { name, line2, layers, colour, extra, photos, qty } = v, made = format && v.design?.touched ? v.design : null; // eslint-disable-line no-shadow
    const details = [...chosenOf(item, v)];
    if (made) {
      const { name: company, line, phone, more } = made.info;
      details.push([["Size", "المقاس"], made.format.size.map((n) => Math.round(n) / 10).join(" × ") + " cm"]);
      if (made.format.clear) details.push([["Colour", "اللون"], previewColours.find(([c]) => c === made.colour)?.[1] || made.colour]);
      details.push([["On the design", "على التصميم"], [company, line, phone, more].filter((v) => v.trim()).join(" | ")]);
    }
    if (item.custom && !format) {
      details.push([["Colour", "اللون"], previewColours.find(([c]) => c === colour)?.[1] || colour]);
      if (name.trim()) details.push([["Name or text", "الاسم أو النص"], name.trim()]);
      if (wordy.has(item.shape) && line2.trim()) details.push([["Second line", "السطر الثاني"], line2.trim()]);
    }
    const written = layers.filter((l) => l.type === "text" && l.text.trim()).map((l) => l.text.trim().replace(/\s*\n\s*/g, " / "));
    if (written.length) details.push([["Text on the design", "النص على التصميم"], written.join(" | ")]);
    layers.filter((l) => l.qr !== undefined).forEach((l) => details.push([["QR code opens", "رمز QR يفتح"], l.qr]));
    extra.filter(([, v]) => v.trim()).forEach(([label, v]) => details.push([label.trim() ? [label.trim(), label.trim()] : ["Note", "ملاحظة"], v.trim()]));
    // The pictures in the design go along in full quality too.
    const used = layers.flatMap((l) => (l.type === "grid" ? l.grid.cells.flatMap((q) => q.image || []) : l.type === "picture" && l.qr === undefined ? [l.image] : []));
    return { key, preview, made, id: item.id, label: item.label, unit: item.unit, qty: Math.max(1, Math.round(qty) || 1), details, photos: [...new Set([...photos, ...used])], price: priceOf(item.id) };
  };

  // What is on the screen is the order until something was made or added; then it is all of those.
  const waiting = designs.all();
  const lines = waiting.length ? waiting.map((d) => lineOf(d.value, d.id, d.preview)) : [lineOf(value, designs.active, null)];
  const photoCount = lines.reduce((n, l) => n + l.photos.length + (l.made ? 1 + l.made.sides.length : 0), 0);
  const priced = lines.every((l) => l.price !== undefined);
  const total = lines.reduce((s, l) => s + (l.price || 0) * l.qty, 0);
  const show = (v) => (Array.isArray(v) ? t(v) : v);

  const message = (links) => {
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
    if (delivers) out.push(`${t(["Delivery charge", "رسوم التوصيل"])}: ${t(["to be added, please confirm", "تُضاف، يرجى تأكيدها"])}`);
    if (who.area) out.push(`${t(["Area or address", "المنطقة أو العنوان"])}: ${who.area}`);
    if (date || time) out.push(`${t(["Preferred day", "اليوم المفضل"])}: ${[date, time && t(times.find(([k]) => k === time)[1])].filter(Boolean).join(", ")}`);
    if (notes.trim()) out.push(`${t(["Notes", "ملاحظات"])}: ${notes.trim()}`);
    if (links) out.push("", `${t(["Photos", "الصور"])}:`, ...links);
    else if (photoCount) out.push("", t([`Photos: ${photoCount}, sent right after this message.`, `الصور: ${photoCount}، تصل بعد هذه الرسالة مباشرة.`]));
    return out.join("\n");
  };

  const ready = who.name.trim() && who.phone.trim();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message(null));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  const pictures = () =>
    lines.flatMap((l, i) => {
      const shown = l.key === designs.active ? (designed && personalOf(value) ? canvas.current : null) : l.preview;
      return [
        ...(l.made && pictures3.current ? pictures3.current(l.made).map((p) => ({ canvas: p.canvas, name: `${number}-${i + 1}-${l.id}-${p.name}` })) : []),
        ...(shown ? [{ canvas: shown, name: `${number}-${i + 1}-${l.id}-design` }] : []),
        ...l.photos.map((p, n) => ({ canvas: p, name: `${number}-${i + 1}-${l.id}-photo-${n + 1}` })),
      ];
    });
  const check = () => {
    setMissing(!ready);
    return !!ready;
  };
  const savePicture = async () => canvas.current && download(await toBlob(canvas.current), `${number}-${item.id}.png`);


  // The brand that was chosen, to show its own models.
  const brandField = item.fields.find((q) => q.key === "brand");
  const brandOf = brandField && (answers.brand || brandField.options[0][1])[0];
  const first = only ? 1 : 2;
  const wanted = plainWord(looking.trim()).split(/\s+/).filter(Boolean);
  // The search goes through every shop on the page, also by the names of models.
  const found = wanted.length ? shopKeys.flatMap((key) => shops[key].flatMap((g) => g.items.filter((i) => { const words = plainWord([i.id, ...i.label, ...g.label, JSON.stringify(i.fields.map((q) => q.ideas || ""))].join(" ")); return wanted.every((word) => words.includes(word)); }))) : null;
  const items = found || (groups[group] || groups[0]).items;
  const row = "-mx-5 px-5 sm:mx-0 sm:px-0 flex sm:flex-wrap gap-2 relative overflow-x-auto no-scrollbar";
  const step = (n, label) => (
    <h3 className="flex items-center gap-3 text-lg sm:text-xl font-bold text-ink">
      <span className="w-8 h-8 shrink-0 rounded-full bg-maroon text-white text-sm flex items-center justify-center" aria-hidden="true">{n}</span>
      {label}
    </h3>
  );
  const choose = (id) => {
    const place = findItem(shopKeys, id);
    setShop(place[0]);
    setGroup(place[1]);
    pickItem(id);
    // On a phone the list fills the screen, so show the product that was chosen.
    if (window.innerWidth < 1024) studio.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div ref={root} className="flex flex-col gap-8 lg:gap-10">
      {!format && <FloatPreview source={() => canvas.current} area={root} />}
      {!only && <div className="min-w-0 flex flex-col gap-4">
        {step(1, t(papers.includes(shop) || shop === "digital" ? ["Choose a service", "اختر الخدمة"] : ["Choose a product", "اختر المنتج"]))}
        {shopKeys.length > 1 && (
          <div role="group" aria-label={t(["Shop", "المتجر"])} className={row}>
            {shopKeys.map((key) => (
              <button key={key} type="button" aria-pressed={shop === key} onClick={() => pickShop(key)} className={`shrink-0 ${chip(shop === key)}`}>{t(shopNames[key])}</button>
            ))}
          </div>
        )}
        {groups.length > 1 && (
          <div role="group" aria-label={t(["Category", "الفئة"])} className={row}>
            {groups.map((g, i) => (
              <button key={i} type="button" aria-pressed={group === i} onClick={() => { setGroup(i); setAllItems(false); pickItem(g.items[0].id); }} className={`shrink-0 ${chip(group === i)}`}>{t(g.label)}</button>
            ))}
          </div>
        )}
        <label className="relative block sm:max-w-md">
          <span className="sr-only">{t(["Search the products", "ابحث في المنتجات"])}</span>
          <FaSearch size={14} aria-hidden="true" className="absolute top-1/2 -translate-y-1/2 start-3.5 text-gray-500" />
          <input type="search" dir="auto" value={looking} onChange={(e) => { setLooking(e.target.value); setAllItems(false); }} placeholder={t(["Search: power bank, iPhone 18, mug", "ابحث: باور بانك، كوب، ساعة"])} className={`${field} !mt-0 ps-10`} />
        </label>
        {found && !found.length && <p role="status" className="text-gray-700">{t(["Nothing with that name. Choose the nearest product and write what you want in the notes.", "لا يوجد منتج بهذا الاسم. اختر الأقرب واكتب ما تريده في الملاحظات."])}</p>}
        <div role="group" aria-label={t(["Product", "المنتج"])} className="grid grid-cols-2 min-[480px]:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {items.map((i, n) => (
            <button key={i.id} type="button" aria-pressed={i.id === item.id} onClick={() => choose(i.id)} className={`group flex-col overflow-hidden rounded-lg border bg-white text-start transition-colors ${n > 5 && !allItems && i.id !== item.id ? "hidden sm:flex" : "flex"} ${i.id === item.id ? "border-maroon ring-2 ring-maroon" : "border-gray-200 hover:border-maroon"}`}>
              <span className="block w-full aspect-square overflow-hidden bg-[#ECECEB]"><img src={itemPicture(i.id)} alt="" width="320" height="320" loading="lazy" decoding="async" className="w-full h-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105" /></span>
              <span className={`flex-1 px-3 py-2.5 text-sm font-semibold leading-snug ${i.id === item.id ? "text-maroon" : "text-ink"}`}>{t(i.label)}</span>
            </button>
          ))}
        </div>
        {items.length > 6 && !allItems && (
          <button type="button" onClick={() => setAllItems(true)} className={`sm:hidden ${plainButton}`}>{t([`Show all ${items.length}`, `عرض الكل (${items.length})`])}</button>
        )}
      </div>}

      <div ref={studio} className="min-w-0 flex flex-col gap-4 scroll-mt-20 lg:scroll-mt-24">
        <DesignStrip designs={designs.list} active={designs.active} fresh={{ title: item.label, picture: itemPicture(item.id) }} onOpen={openDesign} onNew={() => setPicking(true)} onRemove={(id) => designs.remove(id, () => load(blank(item.id)), true)}
          newLabel={["Another product", "منتج آخر"]} title={["My designs and order", "تصاميمي وطلبي"]} note={["Everything here goes in one order.", "كل ما هنا يُرسل في طلب واحد."]} />
        {picking && <Suspense fallback={null}><ProductPicker shopKeys={quote ? shopKeys : [...shopKeys, ...["printing", "photo", "typing", "mobile", "computer", "perfume", "watch", "sunglasses", "wallet"].filter((key) => !shopKeys.includes(key))]} now={item.id} onPick={change} onClose={() => setPicking(false)} /></Suspense>}
        {step(first, item.custom ? t(["Make it yours", "صمّمه على ذوقك"]) : t(["Tell us the details", "أخبرنا بالتفاصيل"]))}
        {!only && getMakePage(item.id) && !format && <Link to={makePath(item.id)} className="self-start inline-flex items-center gap-2 min-h-[44px] font-semibold text-maroon underline underline-offset-4">{t(["Open this product on its own page", "افتح هذا المنتج في صفحته"])} <FaArrowRight size={11} aria-hidden="true" className="rtl:rotate-180" /></Link>}
        {format && (
          <div className="rounded-lg border border-gray-200 bg-white">
            <Suspense fallback={<div className="min-h-[520px]" />}><PrintStudio key={`${item.id} ${designs.active}`} tint={item.tint} format={format} name={t(item.label)} onChange={setDesign} kept={studios.current[designs.active] || (design?.touched ? { past: [design], future: [], other: {}, now: { info: design.info, look: design.look, colour: design.colour, own: design.own, sides: design.sides } } : null)} onKeep={(left) => { studios.current[designs.active] = left; }} /></Suspense>
          </div>
        )}
        <div className={`rounded-lg border border-gray-200 bg-white ${format ? "" : "lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] items-start"}`}>
          {/* The preview stays in view while the options below it are changed. */}
          {!format && <div className={`sticky top-16 lg:top-24 z-20 flex ${layers.length ? "flex-col gap-1" : "gap-4"} lg:flex-col lg:gap-4 items-center p-3 sm:p-4 lg:p-6 bg-white rounded-t-lg border-b lg:border-b-0 border-gray-200 shadow-[0_6px_12px_-8px_rgba(0,0,0,0.25)] lg:shadow-none`}>
            <div className={`shrink-0 lg:w-full lg:max-w-[460px] ${layers.length ? "w-[min(80vw,38dvh)]" : "w-32 min-[400px]:w-40"}`}>
            <LayerStage layers={layers} chosen={chosenLayer} onChoose={setChosenLayer} onChange={setLayers}>
            <Preview
              shape={item.shape === "slip" && !photos.length && !layers.length ? "picture" : item.shape}
              photo={itemPicture(item.id)}
              layers={layers}
              plain={plain || board}
              colour={colour}
              text={name}
              line2={line2}
              photos={photos}
              choices={JSON.stringify(Object.fromEntries(item.fields.filter((q) => q.options).map((q) => [q.key, (answers[q.key] || q.options[0][1])[0]])))}
              title={t(item.label)}
              rows={JSON.stringify(chosen.map(([label, v]) => [t(label), show(v)]))}
              onCanvas={keepCanvas}
            />
            </LayerStage>
            </div>
            <div className={`min-w-0 lg:w-full lg:text-center ${layers.length ? "w-full flex items-center justify-between gap-3 [&>p+p]:hidden lg:block lg:[&>p+p]:block" : "flex-1"}`}>
              <p className="font-bold text-ink leading-snug">{t(item.label)}</p>
              <p className="mt-1 text-sm text-gray-600">
                {priceOf(item.id) !== undefined
                  ? <><strong dir="ltr">QAR {money(priceOf(item.id))}</strong> {t(["each", "للقطعة"])}</>
                  : t(["Price sent on WhatsApp", "السعر على واتساب"])}
              </p>
              <button type="button" onClick={() => setPicking(true)} className="mt-1 me-4 min-h-[44px] inline-flex items-center gap-2 text-sm font-semibold text-maroon hover:underline"><FaExchangeAlt size={12} aria-hidden="true" /> {t(["Change product", "غيّر المنتج"])}</button>
              <button type="button" onClick={savePicture} className="mt-1 min-h-[44px] inline-flex items-center gap-2 text-sm font-semibold text-maroon hover:underline"><FaDownload size={12} aria-hidden="true" /> {t(["Save preview", "حفظ المعاينة"])}</button>
            </div>
          </div>}

          <div className="min-w-0 flex flex-col gap-5 p-4 sm:p-6">
            <PhotoDrop
              photos={photos}
              onChange={takePhotos}
              label={format ? ["Other photos or files for us (optional)", "صور أخرى لنا (اختياري)"] : plain ? ["Your photos", "صورك"] : item.custom ? ["Your photo or logo", "صورتك أو شعارك"] : ["Your photos (optional)", "صورك (اختياري)"]}
              hint={format ? ["A design you like, or a picture of the place.", "تصميم يعجبك أو صورة للمكان."] : plain ? ["Each photo goes on the product as its own layer. The ones before it stay.", "تُضاف كل صورة على المنتج كطبقة مستقلة وتبقى الصور السابقة."] : photoHint(shop, item)}
            />
            {item.custom && !format && (
              <>
                {!plain && <div className={wordy.has(item.shape) ? "grid sm:grid-cols-2 gap-4" : ""}>
                  <TextField label={wordy.has(item.shape) ? ["Company or name", "اسم الشركة أو الاسم"] : ["Name or text on it", "الاسم أو النص عليه"]} rows={2} value={name} maxLength={160} onChange={setName} />
                  {wordy.has(item.shape) && <TextField label={["Second line: title, phone or date", "السطر الثاني: المسمى أو الهاتف أو التاريخ"]} rows={2} value={line2} maxLength={200} onChange={setLine2} />}
                </div>}
                <Swatches label={["Colour", "اللون"]} colors={previewColours} value={colour} onChange={setColour} />
              </>
            )}
            {!format && (item.custom || layers.length > 0 || ["typing", "photo", "furniture"].includes(shop)) && <div className="rounded-md border border-gray-200 p-4 flex flex-col gap-4">
              <div>
                <h4 className="font-bold text-ink">{t(["Design it freely", "صمّم بحرية"])}</h4>
                <p className="mt-1 text-sm text-gray-600">{t(["Add as many texts, pictures and shapes as you like. Drag them on the product; pull the corner to size or turn.", "أضف ما تشاء من النصوص والصور والأشكال. اسحبها على المنتج، واسحب الزاوية لتغيير الحجم أو الدوران."])}</p>
              </div>
              {item.custom && <Tick label={["Start from a plain product and place everything myself", "ابدأ بمنتج فارغ وأضع كل شيء بنفسي"]} checked={plain} onChange={placeMyself} />}
              <LayerPanel layers={layers} chosen={chosenLayer} onChoose={setChosenLayer} onChange={setLayers} ink={darkFace(item.custom ? item.shape : "slip", colour, plain || board) ? "#FFFFFF" : "#1F1D24"} />
            </div>}
            <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-4">
              {item.fields.map((q) =>
                q.options ? (
                  <SelectField key={q.key} label={q.label} value={answers[q.key] ? q.options.find(([, l]) => l === answers[q.key])?.[0] : q.options[0][0]} options={q.options} onChange={(v) => setAnswers({ ...answers, [q.key]: q.options.find(([k]) => k === v)[1], ...(q.key === "brand" && { model: "" }) })} />
                ) : q.ideas ? (
                  <IdeaField key={q.key} label={q.label} value={answers[q.key] || ""} ideas={Array.isArray(q.ideas) ? q.ideas : q.ideas[brandOf] || (brandOf ? [] : Object.values(q.ideas).flat())} hint={q.key === "model" && item.fields.some((x) => x.key === "model") && !["repair"].includes(shop)} onChange={(v) => setAnswers({ ...answers, [q.key]: v })} />
                ) : (
                  <TextField key={q.key} label={q.label} rows={1} value={answers[q.key] || ""} maxLength={600} onChange={(v) => setAnswers({ ...answers, [q.key]: v })} />
                ),
              )}
              {!papers.includes(shop) && shop !== "digital" && <Field label={["Quantity", "الكمية"]}>
                {(id) => <input id={id} type="number" inputMode="numeric" min="1" dir="ltr" value={qty} onChange={(e) => setQty(e.target.value)} className={field} />}
              </Field>}
            </div>
            <div className="flex flex-col gap-3">
              {extra.map(([label, value], n) => (
                <div key={n} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_44px] gap-2 items-end">
                  <TextField label={["Name of the field", "اسم الحقل"]} maxLength={40} placeholder={t(["Such as: back side", "مثال: الوجه الخلفي"])} value={label} onChange={(v) => setExtra(extra.map((e, k) => (k === n ? [v, e[1]] : e)))} />
                  <TextField label={["What you want", "ما تريده"]} rows={1} maxLength={600} value={value} onChange={(v) => setExtra(extra.map((e, k) => (k === n ? [e[0], v] : e)))} />
                  <button type="button" aria-label={t(["Remove this field", "إزالة هذا الحقل"])} onClick={() => setExtra(extra.filter((_, k) => k !== n))} className="h-11 flex items-center justify-center text-gray-500 hover:text-maroon"><FaTimes size={14} aria-hidden="true" /></button>
                </div>
              ))}
              {extra.length < 12 && <button type="button" onClick={() => setExtra([...extra, ["", ""]])} className={`${plainButton} self-start`}><FaPlus size={13} aria-hidden="true" /> {t(["Add your own field", "أضف حقلاً خاصاً بك"])}</button>}
            </div>
            <div className="flex flex-wrap items-center gap-2 border-t border-gray-200 pt-4">
              {designs.list.some((d) => d.id === designs.active)
                ? <p role="status" className="min-h-[44px] inline-flex items-center gap-2 font-semibold text-green-800"><FaCheck size={14} aria-hidden="true" /> {t(["In your order", "ضمن طلبك"])}</p>
                : <button type="button" onClick={() => setSure(true)} className={plainButton}><FaPlus size={13} aria-hidden="true" /> {t(["Add to my order", "أضف إلى طلبي"])}</button>}
              <button type="button" onClick={() => setPicking(true)} className={plainButton}><FaExchangeAlt size={13} aria-hidden="true" /> {t(["Another product", "منتج آخر"])}</button>
              {designs.list.some((d) => d.id === designs.active) && <button type="button" onClick={another} className={plainButton}><FaCopy size={13} aria-hidden="true" /> {t(["Another of this, different design", "واحد آخر بتصميم مختلف"])}</button>}
            </div>
          </div>
        </div>
      </div>

      <div className="min-w-0 flex flex-col gap-4">
        {step(first + 1, quote ? t(["Send for a quotation", "أرسل لطلب عرض السعر"]) : t(["Send your order", "أرسل طلبك"]))}
        <div className="rounded-lg border border-gray-200 bg-white p-4 sm:p-6 grid lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-6 lg:gap-10 items-start">
          <div className="min-w-0">
            <p className="font-bold text-ink">{t(["Your order", "طلبك"])} <span className="text-sm font-medium text-gray-500" dir="ltr">{number}</span></p>
            <ul className="mt-2 divide-y divide-gray-100">
              {lines.map((l, i) => (
                <li key={l.key} className="py-3 flex items-start justify-between gap-3">
                  <img src={waiting[i]?.picture || itemPicture(l.id)} alt="" className="w-14 h-14 shrink-0 object-contain rounded border border-gray-200 bg-white" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-gray-900">{t(l.label)} × {l.qty}</p>
                    <p className="text-sm text-gray-600 break-words">{l.details.map(([, v]) => show(v)).filter(Boolean).join(", ")}</p>
                    {l.photos.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {l.photos.map((p, n) => <Thumb key={n} canvas={p} />)}
                      </div>
                    )}
                  </div>
                  {waiting.length > 0 && (
                    <div className="shrink-0 flex">
                      {l.key !== designs.active && <button type="button" aria-label={t([`Change ${l.label[0]}`, `تعديل ${l.label[1]}`])} onClick={() => { openDesign(l.key); studio.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }} className="w-11 h-11 flex items-center justify-center rounded-md text-gray-600 hover:text-maroon"><FaPen size={13} aria-hidden="true" /></button>}
                      <button type="button" aria-label={t([`Remove ${l.label[0]}`, `إزالة ${l.label[1]}`])} onClick={() => designs.remove(l.key, () => load(blank(item.id)), true)} className="w-11 h-11 flex items-center justify-center rounded-md text-gray-600 hover:text-maroon"><FaTrash size={13} aria-hidden="true" /></button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
            {waiting.length > 1 && <button type="button" onClick={() => { designs.clear(); load(blank(item.id)); }} className="min-h-[44px] text-sm font-semibold text-maroon underline underline-offset-4">{t(["Empty the order", "إفراغ الطلب"])}</button>}
            {priced && <p className="pt-3 border-t border-gray-200 font-semibold text-gray-900">{t(["Total", "الإجمالي"])}: <span dir="ltr">QAR {money(total)}</span></p>}
          </div>

          <div className="min-w-0 flex flex-col gap-4">
            <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-4">
              <TextField label={["Your name", "اسمك"]} value={who.name} maxLength={60} onChange={(v) => setWho({ ...who, name: v })} />
              <Field label={["Phone or WhatsApp", "الهاتف أو واتساب"]}>
                {(id) => <input id={id} type="tel" inputMode="tel" dir="ltr" autoComplete="tel" value={who.phone} onChange={(e) => setWho({ ...who, phone: e.target.value })} className={field} />}
              </Field>
              <SelectField label={["How", "الطريقة"]} value={way || wayList[0][0]} options={wayList} onChange={setWay} />
              <TextField label={["Area or address", "المنطقة أو العنوان"]} rows={1} value={who.area} maxLength={300} onChange={(v) => setWho({ ...who, area: v })} />
              <Field label={["Preferred day", "اليوم المفضل"]}>
                {(id) => <input id={id} type="date" value={date} onChange={(e) => setDate(e.target.value)} className={field} />}
              </Field>
              <SelectField label={["Preferred time", "الوقت المفضل"]} value={time} options={times} onChange={setTime} />
            </div>
            {delivers && <p className="flex gap-2.5 text-sm text-gray-700"><FaTruck className="mt-1 shrink-0 text-maroon" aria-hidden="true" /> {t(site.delivery)}</p>}
            <Field label={["Notes", "ملاحظات"]}>
              {(id) => <textarea id={id} dir="auto" rows={2} maxLength={400} value={notes} onChange={(e) => setNotes(e.target.value)} className={`${field} py-2`} />}
            </Field>
            {missing && !ready && <p role="alert" className="text-red-700">{t(["Please write your name and phone number.", "يرجى كتابة اسمك ورقم هاتفك."])}</p>}
            <SendOrder
              number={number}
              message={message}
              pictures={pictures}
              check={check}
              subject={quote ? t([`Quotation request ${number}`, `طلب عرض سعر ${number}`]) : t([`Order ${number}`, `طلب ${number}`])}
              whatsappLabel={quote ? ["Ask for a quotation on WhatsApp", "اطلب عرض سعر على واتساب"] : ["Send order on WhatsApp", "أرسل الطلب على واتساب"]}
              emailLabel={quote ? ["Ask by email", "اطلب بالبريد"] : ["Email the order", "أرسل الطلب بالبريد"]}
            />
            <button type="button" onClick={copy} className="self-start min-h-[44px] inline-flex items-center gap-2 text-sm font-semibold text-maroon hover:underline">
              {copied ? <FaCheck size={13} aria-hidden="true" /> : <FaCopy size={13} aria-hidden="true" />} {copied ? t(["Copied", "تم النسخ"]) : t(["Copy the order text", "نسخ نص الطلب"])}
            </button>
            <p className="text-sm text-gray-600">
              {stored
                ? t(["Your photos are uploaded to us when you press send, and the message carries their links.", "تُرفع صورك إلينا عند الإرسال، وتحمل الرسالة روابطها."])
                : photoCount
                  ? t(["Your order and your photos go to our WhatsApp chat together. On a computer, paste the order picture with Ctrl+V.", "يصل طلبك وصورك معاً إلى محادثتنا على واتساب. وعلى الكمبيوتر الصق صورة الطلب بالضغط على Ctrl+V."])
                  : t(["Nothing is paid here. We reply with the price and when it is ready.", "لا يوجد دفع هنا. سنرد بالسعر وموعد التجهيز."])}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderBuilder;
