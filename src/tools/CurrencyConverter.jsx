import { useEffect, useState } from "react";
import { FaExchangeAlt } from "react-icons/fa";
import { SelectField, plainButton, remember } from "./ui";
import { CopyButton } from "./textUi";
import { isArabic, lang, t } from "../i18n";

const SERVICE = "https://open.er-api.com/v6/latest/QAR";
// The money people in Qatar send home most, first.
const first = ["INR", "BDT", "NPR", "PKR", "PHP", "LKR", "EGP", "USD", "EUR", "GBP", "SAR", "AED", "BHD", "KWD", "OMR", "JOD", "LBP", "SDG", "TND", "MAD", "TRY", "KES", "UGX", "ETB", "GHS", "NGN", "IDR", "THB", "CNY"];
const names = new Intl.DisplayNames([lang], { type: "currency" });
const nameOf = (code) => { try { return `${names.of(code)} (${code})`; } catch { return code; } };
const show = (n) => n.toLocaleString("en-US", { maximumFractionDigits: n < 1 ? 4 : 2, minimumFractionDigits: 2 });

const CurrencyConverter = () => {
  const [data, setData] = useState(() => remember.get("rates", null));
  const [failed, setFailed] = useState(false);
  const [amount, setAmount] = useState("1000");
  const [from, setFrom] = useState("QAR");
  const [to, setTo] = useState(() => remember.get("money-to", "INR"));
  useEffect(() => {
    let live = true;
    fetch(SERVICE, { signal: AbortSignal.timeout(15000) }).then((r) => r.json()).then((r) => {
      if (r.result !== "success") throw new Error(r.result);
      const now = { rates: r.rates, at: r.time_last_update_unix * 1000 };
      remember.set("rates", now);
      if (live) { setData(now); setFailed(false); }
    }).catch(() => live && setFailed(true));
    return () => { live = false; };
  }, []);
  const rates = data?.rates;
  const codes = rates ? ["QAR", ...first.filter((c) => rates[c]), ...Object.keys(rates).filter((c) => c !== "QAR" && !first.includes(c)).sort()] : ["QAR", ...first];
  const options = codes.map((c) => [c, [nameOf(c), nameOf(c)]]);
  const n = Number(amount.replace(/,/g, "")) || 0;
  const change = (a, b, v) => (rates ? (v / rates[a]) * rates[b] : 0);
  const got = change(from, to, n);
  const day = data && new Date(data.at).toLocaleDateString(isArabic ? "ar-QA-u-nu-latn" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
  const pick = (code) => { setTo(code); remember.set("money-to", code); };
  return (
    <div>
      <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
        <div className="p-5 sm:p-7 rounded-lg bg-limestone">
          <label className="block font-semibold text-ink">{t(["Amount", "المبلغ"])}
            <input inputMode="decimal" dir="ltr" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[^\d.,]/g, "").slice(0, 14))} className="mt-2 w-full h-16 px-4 text-3xl font-bold rounded-md border border-gray-300 bg-white text-ink focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20" />
          </label>
          <div className="mt-4 grid sm:grid-cols-[1fr_auto_1fr] gap-3 items-end">
            <SelectField label={["From", "من"]} value={from} options={options} onChange={setFrom} />
            <button type="button" aria-label={t(["Swap", "تبديل"])} onClick={() => { setFrom(to); pick(from); }} className={`${plainButton} w-full sm:w-auto`}><FaExchangeAlt size={15} aria-hidden="true" /></button>
            <SelectField label={["To", "إلى"]} value={to} options={options} onChange={pick} />
          </div>
          {rates ? (
            <>
              <p aria-live="polite" className="mt-6 text-3xl sm:text-4xl font-bold text-maroon"><bdi dir="ltr">{show(got)} {to}</bdi></p>
              <p className="mt-1 text-gray-700" dir="ltr">1 {from} = {show(change(from, to, 1))} {to}</p>
              <div className="mt-4"><CopyButton text={`${show(n)} ${from} = ${show(got)} ${to}`} /></div>
            </>
          ) : <p role="status" className="mt-6 text-lg text-gray-700">{failed ? t(["Today's rates could not be loaded. Check your connection and open the page again.", "تعذر تحميل أسعار اليوم. تحقق من الاتصال وافتح الصفحة مرة أخرى."]) : t(["Loading today's rates…", "جارٍ تحميل أسعار اليوم…"])}</p>}
        </div>
        <div>
          <h3 className="text-xl font-bold text-ink">{t([`${show(n)} ${from} in other money`, `${show(n)} ${from} بعملات أخرى`])}</h3>
          <ul className="mt-3 divide-y divide-gray-200 border-y border-gray-200">
            {first.slice(0, 11).filter((c) => c !== from).map((c) => <li key={c}><button type="button" onClick={() => pick(c)} aria-pressed={c === to} className={`w-full min-h-[48px] flex items-center justify-between gap-4 text-start ${c === to ? "text-maroon font-bold" : "text-ink hover:text-maroon"}`}><span>{nameOf(c)}</span><span dir="ltr" className="tabular-nums font-semibold">{rates ? show(change(from, c, n)) : "…"}</span></button></li>)}
          </ul>
        </div>
      </div>
      <p className="mt-6 text-sm text-gray-600 max-w-3xl">
        {day && t([`Rates of ${day}, once a day. `, `أسعار ${day}، تُحدّث مرة يومياً. `])}{failed && data && t(["Today's update did not arrive, so these are the last ones we have. ", "لم يصل تحديث اليوم، وهذه آخر أسعار لدينا. "])}
        {t(["Middle market rates, for guidance: exchange houses and banks add a margin or a fee, so ask them for the amount that will arrive.", "أسعار السوق الوسطية للاسترشاد فقط. تضيف محلات الصرافة والبنوك هامشاً أو رسوماً، فاسألهم عن المبلغ الذي سيصل."])}{" "}
        <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener noreferrer" className="underline">Rates By Exchange Rate API</a>
      </p>
    </div>
  );
};

export default CurrencyConverter;
