import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaDownload } from "react-icons/fa";
import { avatarColours, compose, drawAvatar, drawCard, emojiSets, initialsOf, kinds, lengths, suggestEmoji } from "./writer";
import { Box, CopyButton, area, tab } from "./textUi";
import { drawDesign, ideasFor } from "./designs";
import { Swatches } from "./controls";
import { SelectField, ShareButton, download, plainButton, primaryButton, toBlob } from "./ui";
import { isArabic, t } from "../i18n";

// Write a post from keywords, pick emoji, make an avatar or a picture card.

const Input = ({ label, value, onChange, placeholder }) => (
  <label className="block text-sm font-medium text-gray-700">
    {t(label)}
    <input type="text" dir="auto" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={area} />
  </label>
);
const swatches = avatarColours.map((c) => [c, [c, c]]);

/** Three square pictures made from the same keywords; tap one to save it. */
const KeywordPictures = ({ f }) => {
  const refs = [useRef(null), useRef(null), useRef(null)];
  const ideas = ideasFor(`${f.what} ${f.extra}`);
  const title = f.what.trim() || t(["Your keywords here", "كلماتك هنا"]);
  const sub = [f.name, f.contact || f.place].map((s) => s.trim()).filter(Boolean).join(" · ");
  const designs = [["bold", 0], ["frame", 1], ["badge", 0]].map(([layout, p]) => ({ layout, w: 1080, h: 1080, title, sub, cta: t(["Message us", "راسلنا"]), price: f.extra.trim().split(/\s+/).slice(0, 3).join(" "), emoji: ideas.emoji[0] || "", palette: ideas.palettes[p % ideas.palettes.length], rtl: isArabic || /[\u0600-\u06FF]/.test(title) }));
  const key = JSON.stringify(designs);
  useEffect(() => { designs.forEach((d, i) => drawDesign(refs[i].current, d)); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const save = async (i) => download(await toBlob(refs[i].current), `post-${i + 1}.png`);
  return (
    <div>
      <p className="text-sm font-medium text-gray-700">{t(["Pictures from your keywords: tap one to save it", "صور من كلماتك: اضغط على صورة لحفظها"])}</p>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {refs.map((ref, i) => (
          <button key={i} type="button" onClick={() => save(i)} aria-label={t([`Save picture ${i + 1}`, `حفظ الصورة ${i + 1}`])} className="rounded-md overflow-hidden border border-gray-200 hover:border-maroon">
            <canvas ref={ref} className="block w-full h-auto" />
          </button>
        ))}
      </div>
      <Link to="/social-media-ads-maker-qatar" className="mt-2 inline-block text-sm font-semibold text-maroon underline underline-offset-4">{t(["More designs and ad sizes", "تصاميم ومقاسات إعلانية أكثر"])}</Link>
    </div>
  );
};

const Writer = () => {
  const [kind, setKind] = useState("offer");
  const [length, setLength] = useState("medium");
  const [f, setF] = useState({ name: "", what: "", extra: "", contact: "", place: "" });
  const [text, setText] = useState("");
  const [edited, setEdited] = useState(false);
  const set = (key) => (v) => { setF({ ...f, [key]: v }); setEdited(false); };
  const both = { en: compose(kind, f, "en", length), ar: compose(kind, f, "ar", length) };
  useEffect(() => { if (!edited) setText(`${both[isArabic ? "ar" : "en"]}`); }, [both.en, both.ar, edited]); // eslint-disable-line react-hooks/exhaustive-deps
  const other = isArabic ? both.en : both.ar;
  return (
    <div className="grid lg:grid-cols-2 gap-8 items-start">
      <div className="flex flex-col gap-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <SelectField label={["What is it for?", "لأي غرض؟"]} value={kind} options={kinds} onChange={(k) => { setKind(k); setEdited(false); }} />
          <SelectField label={["Length", "الطول"]} value={length} options={lengths} onChange={(l) => { setLength(l); setEdited(false); }} />
        </div>
        <Input label={["Keywords: product, service or greeting", "كلمات: المنتج أو الخدمة أو التهنئة"]} value={f.what} onChange={set("what")} placeholder={t(["e.g. iPhone covers, Eid Mubarak, sales staff", "مثال: أغطية آيفون، عيد مبارك، موظف مبيعات"])} />
        <Input label={["Details: price, dates, sizes (optional)", "التفاصيل: السعر أو التاريخ أو المقاس (اختياري)"]} value={f.extra} onChange={set("extra")} placeholder={t(["e.g. from QAR 25 until Friday", "مثال: ابتداءً من 25 ريال حتى الجمعة"])} />
        <div className="grid sm:grid-cols-3 gap-4">
          <Input label={["Shop name", "اسم المحل"]} value={f.name} onChange={set("name")} />
          <Input label={["Area", "المنطقة"]} value={f.place} onChange={set("place")} />
          <Input label={["Phone", "الهاتف"]} value={f.contact} onChange={set("contact")} />
        </div>
      </div>
      <div className="flex flex-col gap-4">
        <Box label={["Your post (you can edit it)", "منشورك (يمكنك تعديله)"]} value={text} onChange={(v) => { setText(v); setEdited(true); }} rows={8} />
        <div className="flex flex-wrap gap-3">
          <CopyButton text={text} />
          {edited && <button type="button" onClick={() => setEdited(false)} className={plainButton}>{t(["Write it again", "إعادة الكتابة"])}</button>}
        </div>
        <KeywordPictures f={f} />
        <details className="rounded-md border border-gray-200 bg-white p-4">
          <summary className="cursor-pointer font-semibold text-ink">{t(["Also in Arabic", "بالإنجليزية أيضاً"])}</summary>
          <p dir={isArabic ? "ltr" : "rtl"} className="mt-3 whitespace-pre-line text-gray-800">{other}</p>
          <div className="mt-3"><CopyButton text={other} /></div>
        </details>
      </div>
    </div>
  );
};

const Emoji = () => {
  const [text, setText] = useState("");
  const box = useRef(null);
  const put = (e) => {
    const el = box.current;
    const [a, b] = [el.selectionStart ?? el.value.length, el.selectionEnd ?? el.value.length];
    const next = el.value.slice(0, a) + e + el.value.slice(b);
    setText(next);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + e.length, a + e.length); });
  };
  const fits = suggestEmoji(text, 8);
  return (
    <div className="flex flex-col gap-5">
      <Box label={["Your text", "نصك"]} value={text} onChange={setText} rows={4} boxRef={box} />
      {fits.length > 0 && (
        <div>
          <p className="text-sm font-medium text-gray-700">{t(["Suits your words", "تناسب كلماتك"])}</p>
          <div className="mt-2 flex flex-wrap gap-2">{fits.map((e) => <button key={e} type="button" onClick={() => put(e)} className="w-12 h-12 text-2xl rounded-md border border-maroon bg-white">{e}</button>)}</div>
        </div>
      )}
      {emojiSets.map(([name, list]) => (
        <div key={name}>
          <p className="text-sm font-medium text-gray-700">{t(name)}</p>
          <div className="mt-2 flex flex-wrap gap-2">{list.map((e) => <button key={e} type="button" aria-label={e} onClick={() => put(e)} className="w-12 h-12 text-2xl rounded-md border border-gray-200 bg-white hover:border-maroon">{e}</button>)}</div>
        </div>
      ))}
      <div><CopyButton text={text} /></div>
    </div>
  );
};

const Picture = ({ draw, name }) => {
  const ref = useRef(null);
  const [blob, setBlob] = useState(null);
  useEffect(() => {
    draw(ref.current);
    let live = true;
    toBlob(ref.current).then((b) => live && setBlob(b));
    return () => { live = false; };
  }, [draw]);
  return (
    <div className="stay max-lg:-order-1 bg-white rounded-md p-2 lg:p-0 flex lg:flex-col items-center justify-center gap-4">
      <canvas ref={ref} className="w-32 lg:w-full max-w-[320px] h-auto rounded-md" role="img" aria-label={t(["Preview", "معاينة"])} />
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" disabled={!blob} onClick={() => download(blob, name)} className={primaryButton}><FaDownload size={14} aria-hidden="true" /> {t(["Save the picture", "حفظ الصورة"])}</button>
        {blob && <ShareButton blob={blob} name={name} />}
      </div>
    </div>
  );
};

const Avatar = () => {
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("");
  const [colour, setColour] = useState(avatarColours[0]);
  const [shape, setShape] = useState("circle");
  const [style, setStyle] = useState("solid");
  const text = initialsOf(name);
  const draw = (c) => drawAvatar(c, { text, emoji, colour, shape, style });
  return (
    <div className="flex flex-col lg:grid lg:grid-cols-2 gap-6 lg:gap-8 lg:items-start">
      <div className="flex flex-col gap-4">
        <Input label={["Name or shop name", "الاسم أو اسم المحل"]} value={name} onChange={(v) => { setName(v); setEmoji(""); }} />
        <div>
          <p className="text-sm font-medium text-gray-700">{t(["Or an emoji", "أو رمز تعبيري"])}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {["😊", "😎", "🦅", "🐪", "🌙", "⭐", "🌹", "🛠️", "📱", "💼"].map((e) => (
              <button key={e} type="button" aria-pressed={emoji === e} onClick={() => setEmoji(emoji === e ? "" : e)} className={`w-12 h-12 text-2xl rounded-md border bg-white ${emoji === e ? "border-maroon ring-1 ring-maroon" : "border-gray-200"}`}>{e}</button>
            ))}
          </div>
        </div>
        <Swatches label={["Colour", "اللون"]} colors={swatches} value={colour} onChange={setColour} />
        <div className="grid grid-cols-2 gap-4">
          <SelectField label={["Shape", "الشكل"]} value={shape} options={[["circle", ["Round", "دائري"]], ["square", ["Square", "مربع"]]]} onChange={setShape} />
          <SelectField label={["Style", "النمط"]} value={style} options={[["solid", ["Solid", "سادة"]], ["gradient", ["Gradient", "متدرج"]], ["light", ["Light with border", "فاتح بإطار"]]]} onChange={setStyle} />
        </div>
      </div>
      <Picture key={`${text}${emoji}${colour}${shape}${style}`} draw={draw} name="avatar.png" />
    </div>
  );
};

const Card = () => {
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [colour, setColour] = useState(avatarColours[0]);
  const emoji = suggestEmoji(title, 1)[0] || "";
  const draw = (c) => drawCard(c, { title: title || t(["Your words here", "كلماتك هنا"]), subtitle, colour, emoji, rtl: /[\u0600-\u06FF]/.test(title) });
  return (
    <div className="flex flex-col lg:grid lg:grid-cols-2 gap-6 lg:gap-8 lg:items-start">
      <div className="flex flex-col gap-4">
        <Input label={["Main line", "السطر الرئيسي"]} value={title} onChange={setTitle} placeholder={t(["e.g. 20% off all phone covers", "مثال: خصم 20% على جميع أغطية الهواتف"])} />
        <Input label={["Bottom line: shop, phone or area", "السطر السفلي: المحل أو الهاتف أو المنطقة"]} value={subtitle} onChange={setSubtitle} />
        <Swatches label={["Colour", "اللون"]} colors={swatches} value={colour} onChange={setColour} />
        <p className="text-sm text-gray-600">{t(["A square picture for WhatsApp status, Instagram and Facebook. For a full design with your photos, use the product designer or ask our printing team.", "صورة مربعة لحالة واتساب وإنستغرام وفيسبوك. لتصميم كامل بصورك استخدم مصمم المنتجات أو اطلب فريق الطباعة."])}</p>
      </div>
      <Picture key={`${title}|${subtitle}|${colour}`} draw={draw} name="post.png" />
    </div>
  );
};

const tabs = [
  ["write", ["Write a post", "اكتب منشوراً"], Writer],
  ["emoji", ["Emoji", "الرموز التعبيرية"], Emoji],
  ["avatar", ["Avatar", "الصورة الرمزية"], Avatar],
  ["card", ["Picture card", "بطاقة مصورة"], Card],
];

const WriterTools = () => {
  const { hash } = useLocation();
  const [open, setOpen] = useState(() => (tabs.some(([k]) => `#${k}` === hash) ? hash.slice(1) : "write"));
  useEffect(() => { if (tabs.some(([k]) => `#${k}` === hash)) setOpen(hash.slice(1)); }, [hash]);
  const Tool = tabs.find(([k]) => k === open)[2];
  return (
    <div className="flex flex-col gap-8">
      <div role="tablist" aria-label={t(["Maker", "الصانع"])} className="flex flex-wrap gap-2">
        {tabs.map(([key, label]) => (
          <button key={key} type="button" role="tab" aria-selected={open === key} onClick={() => setOpen(key)} className={tab(open === key)}>{t(label)}</button>
        ))}
      </div>
      <Tool />
      <p className="text-sm text-gray-600">{t(["The wording comes from ready templates filled with your words, so it works offline and costs nothing. Always read it before posting.", "تأتي الصياغة من قوالب جاهزة تُملأ بكلماتك، لذا تعمل دون إنترنت ومجاناً. اقرأها دائماً قبل النشر."])}</p>
    </div>
  );
};

export default WriterTools;
