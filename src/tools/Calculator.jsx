import { useState } from "react";
import { calculators, format } from "./calculators";
import QuotationButton from "./QuotationButton";
import { countedItem } from "./documents";
import { NumberField, SelectField, WhatsappButton } from "./ui";
import { t } from "../i18n";

const QAR = ["QAR", "ر.ق"];

// Shows one calculator from calculators.js. The answer updates while typing.
// Give it `key={name}` so the fields start fresh when the calculator changes.
const Calculator = ({ name }) => {
  const calc = calculators[name];
  const [values, setValues] = useState(() => Object.fromEntries(calc.fields.map((f) => [f.k, String(f.v)])));
  const [price, setPrice] = useState("");

  const isBad = (f) => {
    const n = parseFloat(values[f.k]);
    return !Number.isFinite(n) || n < 0 || (n === 0 && !f.zero) || (f.whole && !Number.isInteger(n));
  };
  const ok = !calc.fields.some(isBad);
  const result = ok
    ? calc.run(Object.fromEntries(calc.fields.map((f) => [f.k, parseFloat(values[f.k])])))
    : null;
  const rate = parseFloat(price);
  const total = result && rate > 0 ? result.qty * rate : null;

  const fieldText = (f) => {
    const option = f.options?.find(([v]) => String(v) === values[f.k]);
    return `${t(f.label)}: ${option ? t(option[1]) : `${values[f.k]} ${t(f.unit)}`}`;
  };
  const summary = result
    ? [
        t(["Hello Ehan Tech, I used your calculator:", "مرحباً إيهان تيك، استخدمت الحاسبة في موقعكم:"]),
        t(calc.title),
        ...calc.fields.map(fieldText),
        "",
        ...result.rows.map((r) => `${t(r.label)}: ${format(r.value, r.digits)} ${t(r.unit)}`),
        "",
        t(["Please send me a quote.", "أرجو إرسال عرض سعر."]),
      ].join("\n")
    : "";

  const [main, ...others] = result?.rows || [];

  return (
    <div className="grid lg:grid-cols-12 border border-gray-200 rounded overflow-hidden bg-white">
      <div className="lg:col-span-7 p-6 sm:p-8">
        <h3 className="text-xl font-semibold text-ink">{t(calc.title)}</h3>
        <div className="mt-6 grid grid-cols-1 min-[420px]:grid-cols-2 gap-x-5 gap-y-5">
          {calc.fields.map((f) =>
            f.options ? (
              <SelectField key={f.k} label={f.label} value={values[f.k]} options={f.options} onChange={(v) => setValues((s) => ({ ...s, [f.k]: v }))} />
            ) : (
              <NumberField key={f.k} label={f.label} unit={f.unit} value={values[f.k]} invalid={isBad(f)} onChange={(v) => setValues((s) => ({ ...s, [f.k]: v }))} />
            )
          )}
          {!calc.noPrice && (
            <NumberField
              label={result ? [`Price per ${result.unit[0]}, if you know it`, `السعر لكل ${result.unit[1]}، إن كنت تعرفه`] : ["Unit price", "سعر الوحدة"]}
              unit={QAR}
              value={price}
              onChange={setPrice}
            />
          )}
        </div>
      </div>

      <div className="lg:col-span-5 bg-limestone p-6 sm:p-8 flex flex-col" aria-live="polite">
        {result ? (
          <>
            <p className="text-gray-600">{t(main.label)}</p>
            <p className="mt-1 text-4xl font-bold text-maroon">
              <bdi dir="ltr">{format(main.value, main.digits)}</bdi> <span className="text-xl font-semibold">{t(main.unit)}</span>
            </p>
            {result.note && <p className="mt-3 font-medium text-ink">{t(result.note)}</p>}
            <dl className="mt-6">
              {others.map((r) => (
                <div key={r.label[0]} className="flex justify-between gap-4 py-2.5 border-t border-gray-300">
                  <dt className="text-gray-600">{t(r.label)}</dt>
                  <dd className="font-semibold text-ink whitespace-nowrap">
                    <bdi dir="ltr">{format(r.value, r.digits)}</bdi> {t(r.unit)}
                  </dd>
                </div>
              ))}
              {total !== null && (
                <div className="flex justify-between gap-4 py-3 border-t-2 border-maroon text-lg">
                  <dt className="font-semibold text-ink">{t(["Estimated cost", "التكلفة التقديرية"])}</dt>
                  <dd className="font-bold text-maroon whitespace-nowrap">
                    <bdi dir="ltr">{format(total, 0)}</bdi> {t(QAR)}
                  </dd>
                </div>
              )}
            </dl>
            <div className="mt-auto pt-6">
              <div className="flex flex-wrap gap-3">
                <WhatsappButton text={summary}>{t(["Ask for a quote", "اطلب عرض سعر"])}</WhatsappButton>
                <QuotationButton items={() => [countedItem(t(calc.title), result.qty, result.unit, calc.fields.map(fieldText).join("\n"))]} />
              </div>
              <p className="mt-4 text-sm text-gray-600">
                {t(["A first estimate. We confirm quantities after measuring on site.", "تقدير أولي. نؤكد الكميات بعد القياس في الموقع."])}
              </p>
            </div>
          </>
        ) : (
          <p className="text-gray-700">{t(["Fill in every field with a number above zero to see the answer.", "املأ جميع الحقول بأرقام أكبر من صفر لعرض النتيجة."])}</p>
        )}
      </div>
    </div>
  );
};

export default Calculator;
