import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Entries, PaperDesk, TextArea, Wide } from "./PaperDesk";
import { company, drawDocument, newNumber, quotedItem, units } from "./documents";
import SendOrder from "./SendOrder";
import { paperFonts } from "./paper";
import { today } from "./dates";
import { NumberField, SelectField, TextField, plainButton, remember } from "./ui";
import { navGroups } from "../data/navigation";
import { isArabic, t } from "../i18n";

const language = isArabic ? "ar" : "en";
const blank = { service: "", name: "", detail: "", qty: "1", unit: "job", price: "" };
/** Every service as [address, "Division: Service"]. Called while drawing, when the language is loaded. */
const services = () => navGroups.flatMap((g) => g.divisions.flatMap((d) => d.items.map(({ to, label }) => [to, `${t(d.label)}: ${t(label)}`, label])));

const load = async (address) => {
  const img = new Image();
  img.src = address;
  return img.decode().then(() => img, () => null);
};

/** A quotation from the company, written while the customer says what they need. */
const GetQuotation = () => {
  const [number] = useState(() => newNumber("quotation"));
  const [who, setWho] = useState(() => ({ name: "", phone: "", place: "", notes: "", ...remember.get("customer", {}) }));
  const [items, setItems] = useState(() => {
    const brought = remember.get("quote-items", []);
    return brought.length ? brought : [blank];
  });
  const [logo, setLogo] = useState(null);
  const [pictures, setPictures] = useState([]);
  const addresses = items.map((item) => item.picture || "").join("|");
  useEffect(() => remember.set("customer", who), [who]);
  useEffect(() => remember.set("quote-items", items.filter((item) => item.name)), [items]);
  useEffect(() => { load("/logo-512.png").then(setLogo); }, []);
  useEffect(() => {
    let current = true;
    Promise.all(addresses.split("|").map((address) => (address ? load(address) : null))).then((all) => current && setPictures(all));
    return () => { current = false; };
  }, [addresses]);
  const set = (key) => (value) => setWho((now) => ({ ...now, [key]: value }));

  const draw = useCallback(
    (k) =>
      drawDocument({
        kind: "quotation", official: true, lang: language, color: "#8A1538", currency: "QAR", number, date: today(), until: today(15), from: company(language),
        to: { name: who.name, more: [who.phone && `\u2066${who.phone}\u2069`, who.place].filter(Boolean).join("\n") }, items, notes: who.notes,
      }, logo, pictures, k),
    [number, who, items, logo, pictures]
  );

  const list = services();
  const choose = (service, item) => {
    const label = list.find(([to]) => to === service)?.[2];
    return { ...quotedItem(service, { qty: item.qty, unit: item.unit }), name: label ? t(label) : "", detail: item.detail, service };
  };
  const message = [
    t(["Hello Ehan Tech, please confirm the price of this quotation.", "مرحباً إيهان تيك، أرجو تأكيد أسعار عرض السعر هذا."]),
    `${t(["Number", "الرقم"])}: ${number}`,
    ...[[["Name", "الاسم"], who.name], [["Place", "الموقع"], who.place]].filter(([, text]) => text).map(([label, text]) => `${t(label)}: ${text}`),
    "",
    ...items.filter((item) => item.name).map((item, i) => `${i + 1}. ${item.name} (${item.qty} ${t(units.find(([k]) => k === item.unit)[1])})${item.detail ? `\n${item.detail}` : ""}`),
    ...(who.notes ? ["", who.notes] : []),
  ].join("\n");

  return (
    <PaperDesk draw={draw} name={number} title={`${t(["Quotation", "عرض سعر"])} ${number}`} actions={<SendOrder number={number} message={(links) => [message, ...(links || [])].join("\n")} pictures={async () => { await paperFonts(); return draw(6).pages.map(({ canvas }, i) => ({ canvas, name: `${number}-${i + 1}` })); }} whatsappLabel={["Send it to us to confirm prices", "أرسله إلينا لتأكيد الأسعار"]} className={plainButton} />}>
      <div className="grid sm:grid-cols-2 gap-4">
        <TextField label={["Your name or company", "اسمك أو اسم شركتك"]} value={who.name} onChange={set("name")} />
        <TextField label={["Phone", "الهاتف"]} maxLength={30} value={who.phone} onChange={set("phone")} />
        <Wide><TextField label={["Where the work is", "موقع العمل"]} rows={2} maxLength={240} value={who.place} onChange={set("place")} /></Wide>
      </div>
      <h3 className="mt-4 text-xl font-semibold text-ink">{t(["What you need", "ما تحتاجه"])}</h3>
      <Entries items={items} onChange={setItems} blank={blank} add={["Add another item", "أضف بنداً آخر"]} name={["Item", "البند"]}>
        {(item, change) => (
          <>
            {item.service !== undefined && (
              <Wide><SelectField label={["Service", "الخدمة"]} value={item.service} options={[["", ["Choose a service", "اختر خدمة"]], ...list]} onChange={(service) => change(choose(service, item))} /></Wide>
            )}
            <Wide><TextField label={["Description", "البيان"]} rows={2} maxLength={300} value={item.name} onChange={(name) => change({ name })} /></Wide>
            <Wide><TextArea label={["Sizes, colour and anything else", "المقاسات واللون وأي تفاصيل أخرى"]} rows={item.detail.split("\n").length > 3 ? 6 : 2} maxLength={900} value={item.detail} onChange={(detail) => change({ detail })} /></Wide>
            <NumberField label={["Quantity", "الكمية"]} value={item.qty} onChange={(qty) => change({ qty })} />
            <SelectField label={["Unit", "الوحدة"]} value={item.unit} options={units} onChange={(unit) => change({ unit })} />
          </>
        )}
      </Entries>
      <TextArea label={["When you need it, and notes", "الموعد المطلوب وملاحظات"]} rows={3} value={who.notes} onChange={set("notes")} />
      <p className="text-gray-700">
        {t(["Want to show us what you mean?", "هل تريد أن توضح لنا فكرتك؟"])}{" "}
        <Link to="/design-your-product-qatar" className="font-semibold text-maroon underline underline-offset-4 hover:no-underline">{t(["Design it first, with a picture and sizes", "صممه أولاً بالصورة والمقاسات"])}</Link>
      </p>
    </PaperDesk>
  );
};

export default GetQuotation;
