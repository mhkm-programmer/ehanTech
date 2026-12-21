import { useCallback, useEffect, useMemo, useState } from "react";
import { FaImage, FaTrash } from "react-icons/fa";
import { DateField, Entries, PaperDesk, TextArea, Wide, usePicture } from "./PaperDesk";
import { currencies, documentKinds, drawDocument, money, newNumber, payments, sums, units } from "./documents";
import { today } from "./dates";
import { Section, Swatches, classes } from "./controls";
import { FileButton, NumberField, SelectField, TextField, photoError, photoToCanvas, plainButton, remember } from "./ui";
import { isArabic, t } from "../i18n";

const colors = [["#8A1538", ["Maroon", "عنابي"]], ["#24405E", ["Navy", "كحلي"]], ["#2F5D50", ["Green", "أخضر"]], ["#3B3A40", ["Charcoal", "فحمي"]], ["#B4531A", ["Orange", "برتقالي"]]];
const blankItem = { name: "", detail: "", qty: "1", unit: "pc", price: "" };
const fresh = (kind) => ({ kind, number: newNumber(kind), date: today(), until: today(15) });
const start = () => ({
  ...fresh("quotation"), lang: isArabic ? "ar" : "en", color: "#8A1538", currency: "QAR", from: { name: "", more: "" }, logo: "", to: { name: "", more: "" },
  items: [blankItem], discount: "", tax: "", paid: "", notes: "", amount: "", method: "cash", methodMore: "", forWhat: "",
});
const kindName = (kind) => t(documentKinds.find(([k]) => k === kind)[1]);

/** The visitor's own quotations, invoices and money receipts. Their details are kept on their device. */
const DocumentMaker = () => {
  const [d, setD] = useState(() => ({ ...start(), ...remember.get("document", {}) }));
  const [problem, setProblem] = useState(false);
  const logo = usePicture(d.logo);
  const set = (key) => (value) => setD((now) => ({ ...now, [key]: value }));
  useEffect(() => remember.set("document", d), [d]);
  const draw = useCallback((k) => drawDocument(d, logo, null, k), [d, logo]);
  const total = useMemo(() => sums(d).total, [d]);

  const addLogo = async (file) => {
    try {
      set("logo")((await photoToCanvas(file, 400)).toDataURL("image/png"));
      setProblem(false);
    } catch {
      setProblem(true);
    }
  };
  /** Moves on to the next paper (a quotation, its invoice, its receipt) with the same people and sums. */
  const turnInto = (kind) =>
    setD((now) => {
      const next = { ...now, ...fresh(kind) };
      return kind === "receipt" ? { ...next, amount: String(sums(now).due || ""), forWhat: `${kindName(now.kind)} ${now.number}` } : next;
    });
  const newOne = () =>
    setD(({ kind, lang, color, currency, from, logo: mark, tax, notes }) => ({ ...start(), ...fresh(kind), lang, color, currency, from, logo: mark, tax, notes }));
  const receipt = d.kind === "receipt";
  const unit = [d.currency, d.currency];

  return (
    <PaperDesk draw={draw} name={d.number || "document"} title={`${kindName(d.kind)} ${d.number}`}>
      <div role="group" aria-label={t(["Kind of paper", "نوع المستند"])} className="grid grid-cols-3 border border-gray-300 rounded-md overflow-hidden">
        {documentKinds.map(([kind, label]) => (
          <button key={kind} type="button" aria-pressed={d.kind === kind} onClick={() => d.kind !== kind && turnInto(kind)} className={`min-h-[48px] px-2 font-semibold ${classes.focus} ${d.kind === kind ? "bg-maroon text-white" : "bg-white text-ink hover:text-maroon"}`}>{t(label)}</button>
        ))}
      </div>
      <button type="button" onClick={newOne} className={`${plainButton} self-start`}>{t(["Start a new one", "ابدأ مستنداً جديداً"])}</button>

      <Section title={["Your business", "بيانات نشاطك"]} open>
        <p className="text-sm text-gray-600">{t(["Type this once. It is remembered on this device.", "اكتبها مرة واحدة وستبقى محفوظة على هذا الجهاز."])}</p>
        <div className="flex flex-wrap items-center gap-3">
          {d.logo && <img src={d.logo} alt="" className="h-14 w-auto max-w-[8rem] object-contain" />}
          <FileButton onFile={addLogo}><FaImage size={15} aria-hidden="true" /> {d.logo ? t(["Change the logo", "تغيير الشعار"]) : t(["Add your logo", "أضف شعارك"])}</FileButton>
          {d.logo && <button type="button" onClick={() => set("logo")("")} className={plainButton}><FaTrash size={13} aria-hidden="true" /> {t(["Remove", "إزالة"])}</button>}
          {problem && <p role="alert" className="text-red-700">{t(photoError)}</p>}
        </div>
        <TextField label={["Business name", "اسم النشاط"]} maxLength={90} value={d.from.name} onChange={(name) => set("from")({ ...d.from, name })} />
        <TextArea label={["Address, phone, email and CR number", "العنوان والهاتف والبريد ورقم السجل التجاري"]} rows={3} value={d.from.more} onChange={(more) => set("from")({ ...d.from, more })} />
        <Swatches label={["Colour", "اللون"]} colors={colors} value={d.color} onChange={set("color")} />
      </Section>

      <Section title={["Details", "التفاصيل"]} open>
        <div className="grid sm:grid-cols-2 gap-4">
          <TextField label={["Number", "الرقم"]} value={d.number} maxLength={30} onChange={set("number")} />
          <DateField label={["Date", "التاريخ"]} value={d.date} onChange={set("date")} />
          {!receipt && <DateField label={d.kind === "invoice" ? ["Pay by", "تاريخ الاستحقاق"] : ["Valid until", "صالح حتى"]} value={d.until} onChange={set("until")} />}
          <SelectField label={["Language of the paper", "لغة المستند"]} value={d.lang} options={[["en", "English"], ["ar", "العربية"]]} onChange={set("lang")} />
          <SelectField label={["Currency", "العملة"]} value={d.currency} options={currencies} onChange={set("currency")} />
          <TextField label={receipt ? ["Received from", "استلمنا من"] : ["Customer", "العميل"]} maxLength={90} value={d.to.name} onChange={(name) => set("to")({ ...d.to, name })} />
          {receipt && (
            <>
              <NumberField label={["Amount", "المبلغ"]} unit={unit} value={d.amount} onChange={set("amount")} />
              <SelectField label={["Paid by", "طريقة الدفع"]} value={d.method} options={payments} onChange={set("method")} />
              <TextField label={["Cheque or transfer number", "رقم الشيك أو التحويل"]} value={d.methodMore} onChange={set("methodMore")} />
              <TextField label={["Payment for", "وذلك عن"]} rows={2} maxLength={240} value={d.forWhat} onChange={set("forWhat")} />
            </>
          )}
        </div>
        {!receipt && <TextArea label={["Customer's address and phone", "عنوان العميل وهاتفه"]} rows={2} value={d.to.more} onChange={(more) => set("to")({ ...d.to, more })} />}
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
                  <NumberField label={["Price for one", "سعر الوحدة"]} unit={unit} value={item.price} onChange={(price) => change({ price })} />
                </>
              )}
            </Entries>
          </Section>
          <Section title={["Totals and notes", "المجاميع والملاحظات"]} open>
            <div className="grid sm:grid-cols-3 gap-4">
              <NumberField label={["Discount", "الخصم"]} unit={unit} value={d.discount} onChange={set("discount")} />
              <NumberField label={["Tax", "الضريبة"]} unit={["%", "%"]} value={d.tax} onChange={set("tax")} />
              {d.kind === "invoice" && <NumberField label={["Already paid", "المدفوع"]} unit={unit} value={d.paid} onChange={set("paid")} />}
            </div>
            <p aria-live="polite" className="text-lg font-semibold text-ink">{t(["Total", "الإجمالي"])}: <bdi dir="ltr" className="text-maroon">{d.currency} {money(total)}</bdi></p>
            <TextArea label={["Notes: payment, delivery, guarantee", "ملاحظات: الدفع والتسليم والضمان"]} value={d.notes} onChange={set("notes")} />
          </Section>
        </>
      )}
    </PaperDesk>
  );
};

export default DocumentMaker;
