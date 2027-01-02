import { useCallback, useEffect, useMemo, useState } from "react";
import { FaImage, FaTrash } from "react-icons/fa";
import { useLocation } from "react-router-dom";
import { DateField, Entries, PaperDesk, TextArea, Wide, usePicture } from "./PaperDesk";
import { company, currencies, documentKinds, drawDocument, money, newNumber, nextNumber, noteNumber, payments, sums, units } from "./documents";
import { today } from "./dates";
import { Section, Swatches, classes } from "./controls";
import { FileButton, NumberField, SelectField, TextField, photoError, photoToCanvas, plainButton, remember } from "./ui";
import { isArabic, t } from "../i18n";
import { ownPapers } from "../data/tools";
import { site } from "../data/site";

const colors = [["#8A1538", ["Maroon", "عنابي"]], ["#24405E", ["Navy", "كحلي"]], ["#2F5D50", ["Green", "أخضر"]], ["#3B3A40", ["Charcoal", "فحمي"]], ["#B4531A", ["Orange", "برتقالي"]]];
const blankItem = { name: "", detail: "", qty: "1", unit: "pc", price: "" };
const BOOK = "ehan-tech-numbers"; // the last number used of each kind and year
const fresh = (kind, own) => ({ kind, number: own ? nextNumber(kind, remember.get(BOOK, {})) : newNumber(kind), date: today(), until: today(15) });
const start = () => ({
  ...fresh("quotation"), lang: isArabic ? "ar" : "en", color: "#8A1538", currency: "QAR", from: { name: "", more: "" }, logo: "", to: { name: "", more: "" },
  items: [blankItem], discount: "", tax: "", paid: "", notes: "", bank: "", stamp: "", amount: "", method: "cash", methodMore: "", forWhat: "",
});
const kindName = (kind) => t(documentKinds.find(([k]) => k === kind)[1]);

/** Ehan Tech's own papers start with the company's details and logo. */
const ehanTech = () => ({ from: company(isArabic ? "ar" : "en"), logo: site.logoPng });
const kindIn = (hash) => documentKinds.find(([k]) => `#${k}` === hash)?.[0];

/** Quotations, invoices, money receipts, delivery notes and purchase orders, kept on the device. */
const Maker = ({ own, hash }) => {
  const store = own ? "document-ehan-tech" : "document";
  const [d, setD] = useState(() => {
    const kept = { ...start(), ...(own && { ...ehanTech(), ...fresh("invoice", true) }), ...remember.get(store, {}) };
    const kind = kindIn(hash);
    return kind && kind !== kept.kind ? { ...kept, ...fresh(kind, own) } : kept;
  });
  useEffect(() => {
    const kind = kindIn(hash);
    if (kind) setD((now) => (now.kind === kind ? now : { ...now, ...fresh(kind, own) }));
  }, [hash, own]);
  const [problem, setProblem] = useState(false);
  const logo = usePicture(d.logo);
  const stamp = usePicture(d.stamp);
  const set = (key) => (value) => setD((now) => ({ ...now, [key]: value }));
  useEffect(() => remember.set(store, d), [store, d]);
  const draw = useCallback((k) => drawDocument(d, logo, null, k, stamp), [d, logo, stamp]);
  const total = useMemo(() => sums(d).total, [d]);

  const addPicture = (key) => async (file) => {
    try {
      set(key)((await photoToCanvas(file, 500)).toDataURL("image/png"));
      setProblem(false);
    } catch {
      setProblem(true);
    }
  };
  /** A number counts as used once its paper has a name, an amount or an item on it. */
  const keepNumber = () => {
    if (own && (d.to.name.trim() || d.amount || d.items.some((i) => i.name.trim() || i.price))) remember.set(BOOK, noteNumber(d.number, remember.get(BOOK, {})));
  };
  /** Moves on to the next paper (a quotation, its invoice, its receipt) with the same people and sums. */
  const turnInto = (kind) => {
    keepNumber();
    const begun = fresh(kind, own);
    setD((now) => {
      const next = { ...now, ...begun };
      return kind === "receipt" ? { ...next, amount: String(sums(now).due || ""), forWhat: `${kindName(now.kind)} ${now.number}` } : next;
    });
  };
  const newOne = () => {
    keepNumber();
    const begun = fresh(d.kind, own);
    setD(({ lang, color, currency, from, logo: mark, tax, notes, bank, stamp: seal }) => ({ ...start(), ...begun, lang, color, currency, from, logo: mark, tax, notes, bank, stamp: seal }));
  };
  const receipt = d.kind === "receipt";
  const delivery = d.kind === "delivery";
  const unit = [d.currency, d.currency];

  return (
    <PaperDesk draw={draw} name={d.number || "document"} title={`${kindName(d.kind)} ${d.number}`}>
      <div role="group" aria-label={t(["Kind of paper", "نوع المستند"])} className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {documentKinds.map(([kind, label]) => (
          <button key={kind} type="button" aria-pressed={d.kind === kind} onClick={() => d.kind !== kind && turnInto(kind)} className={`min-h-[48px] px-2 rounded-md border font-semibold ${classes.focus} ${d.kind === kind ? "bg-maroon border-maroon text-white" : "border-gray-300 bg-white text-ink hover:text-maroon"}`}>{t(label)}</button>
        ))}
      </div>
      <button type="button" onClick={newOne} className={`${plainButton} self-start`}>{t(["Start a new one", "ابدأ مستنداً جديداً"])}</button>

      <Section title={own ? ["Ehan Tech details", "بيانات إيهان تيك"] : ["Your business", "بيانات نشاطك"]} open={!own}>
        <p className="text-sm text-gray-600">{t(["Type this once. It is remembered on this device.", "اكتبها مرة واحدة وستبقى محفوظة على هذا الجهاز."])}</p>
        <div className="flex flex-wrap items-center gap-3">
          {d.logo && <img src={d.logo} alt="" className="h-14 w-auto max-w-[8rem] object-contain" />}
          <FileButton onFile={addPicture("logo")}><FaImage size={15} aria-hidden="true" /> {d.logo ? t(["Change the logo", "تغيير الشعار"]) : t(["Add your logo", "أضف شعارك"])}</FileButton>
          {d.logo && <button type="button" onClick={() => set("logo")("")} className={plainButton}><FaTrash size={13} aria-hidden="true" /> {t(["Remove", "إزالة"])}</button>}
          {problem && <p role="alert" className="text-red-700">{t(photoError)}</p>}
        </div>
        <TextField label={["Business name", "اسم النشاط"]} maxLength={90} value={d.from.name} onChange={(name) => set("from")({ ...d.from, name })} />
        <TextArea label={["Address, phone, email and CR number", "العنوان والهاتف والبريد ورقم السجل التجاري"]} rows={3} value={d.from.more} onChange={(more) => set("from")({ ...d.from, more })} />
        <TextArea label={["Bank details, shown on quotations and invoices", "بيانات البنك، تظهر في عروض الأسعار والفواتير"]} rows={3} maxLength={400} value={d.bank} onChange={set("bank")} />
        <div className="flex flex-wrap items-center gap-3">
          {d.stamp && <img src={d.stamp} alt="" className="h-14 w-auto max-w-[8rem] object-contain" />}
          <FileButton onFile={addPicture("stamp")}><FaImage size={15} aria-hidden="true" /> {d.stamp ? t(["Change the stamp or signature", "تغيير الختم أو التوقيع"]) : t(["Add a stamp or signature", "أضف ختماً أو توقيعاً"])}</FileButton>
          {d.stamp && <button type="button" onClick={() => set("stamp")("")} className={plainButton}><FaTrash size={13} aria-hidden="true" /> {t(["Remove", "إزالة"])}</button>}
        </div>
        <Swatches label={["Colour", "اللون"]} colors={colors} value={d.color} onChange={set("color")} />
      </Section>

      <Section title={["Details", "التفاصيل"]} open>
        <div className="grid sm:grid-cols-2 gap-4">
          <TextField label={["Number", "الرقم"]} value={d.number} maxLength={30} onChange={set("number")} />
          <DateField label={["Date", "التاريخ"]} value={d.date} onChange={set("date")} />
          {!receipt && !delivery && <DateField label={{ invoice: ["Pay by", "تاريخ الاستحقاق"], order: ["Deliver by", "التسليم قبل"] }[d.kind] || ["Valid until", "صالح حتى"]} value={d.until} onChange={set("until")} />}
          <SelectField label={["Language of the paper", "لغة المستند"]} value={d.lang} options={[["en", "English"], ["ar", "العربية"]]} onChange={set("lang")} />
          {!delivery && <SelectField label={["Currency", "العملة"]} value={d.currency} options={currencies} onChange={set("currency")} />}
          <TextField label={receipt ? ["Received from", "استلمنا من"] : d.kind === "order" ? ["Supplier", "المورد"] : ["Customer", "العميل"]} maxLength={90} value={d.to.name} onChange={(name) => set("to")({ ...d.to, name })} />
          {receipt && (
            <>
              <NumberField label={["Amount", "المبلغ"]} unit={unit} value={d.amount} onChange={set("amount")} />
              <SelectField label={["Paid by", "طريقة الدفع"]} value={d.method} options={payments} onChange={set("method")} />
              <TextField label={["Cheque or transfer number", "رقم الشيك أو التحويل"]} value={d.methodMore} onChange={set("methodMore")} />
              <TextField label={["Payment for", "وذلك عن"]} rows={2} maxLength={240} value={d.forWhat} onChange={set("forWhat")} />
            </>
          )}
        </div>
        {!receipt && <TextArea label={d.kind === "order" ? ["Supplier's address and phone", "عنوان المورد وهاتفه"] : ["Customer's address and phone", "عنوان العميل وهاتفه"]} rows={2} value={d.to.more} onChange={(more) => set("to")({ ...d.to, more })} />}
      </Section>

      {!receipt && (
        <>
          <Section title={["Items", "البنود"]} open>
            <Entries items={d.items} onChange={set("items")} blank={blankItem} add={["Add an item", "أضف بنداً"]} name={["Item", "البند"]}>
              {(item, change) => (
                <>
                  <Wide><TextField label={["Description", "البيان"]} rows={2} maxLength={300} value={item.name} onChange={(name) => change({ name })} /></Wide>
                  <Wide><TextField label={["More about it, if needed", "تفاصيل إضافية عند الحاجة"]} rows={2} maxLength={600} value={item.detail} onChange={(detail) => change({ detail })} /></Wide>
                  <div className="grid grid-cols-2 gap-4">
                    <NumberField label={["Quantity", "الكمية"]} value={item.qty} onChange={(qty) => change({ qty })} />
                    <SelectField label={["Unit", "الوحدة"]} value={item.unit} options={units} onChange={(unitOf) => change({ unit: unitOf })} />
                  </div>
                  {!delivery && <NumberField label={["Price for one", "سعر الوحدة"]} unit={unit} value={item.price} onChange={(price) => change({ price })} />}
                </>
              )}
            </Entries>
          </Section>
          <Section title={delivery ? ["Notes", "ملاحظات"] : ["Totals and notes", "المجاميع والملاحظات"]} open>
            {!delivery && <div className="grid sm:grid-cols-3 gap-4">
              <NumberField label={["Discount", "الخصم"]} unit={unit} value={d.discount} onChange={set("discount")} />
              <NumberField label={["Tax", "الضريبة"]} unit={["%", "%"]} value={d.tax} onChange={set("tax")} />
              {d.kind === "invoice" && <NumberField label={["Already paid", "المدفوع"]} unit={unit} value={d.paid} onChange={set("paid")} />}
            </div>}
            {!delivery && <p aria-live="polite" className="text-lg font-semibold text-ink">{t(["Total", "الإجمالي"])}: <bdi dir="ltr" className="text-maroon">{d.currency} {money(total)}</bdi></p>}
            <TextArea label={["Notes: payment, delivery, guarantee", "ملاحظات: الدفع والتسليم والضمان"]} value={d.notes} onChange={set("notes")} />
          </Section>
        </>
      )}
    </PaperDesk>
  );
};

const DocumentMaker = () => {
  const { search, hash } = useLocation();
  const own = search === ownPapers;
  return <Maker key={own ? "own" : "visitor"} own={own} hash={hash} />;
};

export default DocumentMaker;
