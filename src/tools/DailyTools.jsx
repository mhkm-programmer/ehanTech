import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { CopyButton, area, tab } from "./textUi";
import { SelectField } from "./ui";
import { money } from "./documents";
import { t } from "../i18n";

// Everyday calculators. Every result updates as the visitor types.

const Field = ({ label, value, onChange, type = "text", suffix, ...rest }) => (
  <label className="block text-sm font-medium text-gray-700">
    {t(label)}
    <span className="relative block">
      <input type={type} inputMode={type === "text" ? "decimal" : undefined} dir="ltr" value={value} onChange={(e) => onChange(e.target.value)} className={`${area} ${suffix ? "pe-16" : ""}`} {...rest} />
      {suffix && <span className="absolute end-3 top-[calc(50%+3px)] -translate-y-1/2 text-sm text-gray-500">{t(suffix)}</span>}
    </span>
  </label>
);
const num = (v) => {
  const n = Number(String(v).replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
};
const Answer = ({ rows }) => {
  const text = rows.filter(([, v]) => v !== "").map(([l, v]) => `${t(l)}: ${v}`).join("\n");
  return (
    <div className="rounded-md border border-gray-200 bg-white p-4 sm:p-5">
      <dl className="grid gap-3">
        {rows.map(([label, value, big]) => (
          <div key={t(label)} className="flex items-baseline justify-between gap-4 border-b border-gray-100 last:border-0 pb-2 last:pb-0">
            <dt className="text-gray-600">{t(label)}</dt>
            <dd dir="ltr" className={`text-end font-semibold text-ink ${big ? "text-2xl" : "text-lg"}`}>{value === "" ? "—" : value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4"><CopyButton text={text} /></div>
    </div>
  );
};
const QAR = ["QAR", "ر.ق"];

/** Whole years, months and days from `a` to `b` (ISO dates). */
const between = (a, b) => {
  let [from, to] = [new Date(`${a}T00:00:00Z`), new Date(`${b}T00:00:00Z`)];
  if (to < from) [from, to] = [to, from];
  let y = to.getUTCFullYear() - from.getUTCFullYear();
  let m = to.getUTCMonth() - from.getUTCMonth();
  let d = to.getUTCDate() - from.getUTCDate();
  if (d < 0) { m--; d += new Date(Date.UTC(to.getUTCFullYear(), to.getUTCMonth(), 0)).getUTCDate(); }
  if (m < 0) { y--; m += 12; }
  return { y, m, d, days: Math.round((to - from) / 86400000) };
};
const ymd = ({ y, m, d }) => t([`${y} years, ${m} months, ${d} days`, `${y} سنة و${m} شهر و${d} يوم`]);

const Age = () => {
  const today = new Date().toISOString().slice(0, 10);
  const [a, setA] = useState("");
  const [b, setB] = useState(today);
  const [add, setAdd] = useState("90");
  const r = a && b ? between(a, b) : null;
  const plus = a ? new Date(new Date(`${a}T00:00:00Z`).getTime() + num(add) * 86400000).toISOString().slice(0, 10) : "";
  return (
    <div className="grid lg:grid-cols-2 gap-6 items-start">
      <div className="grid sm:grid-cols-2 gap-4">
        <Field type="date" label={["From (or date of birth)", "من (أو تاريخ الميلاد)"]} value={a} onChange={setA} />
        <Field type="date" label={["To", "إلى"]} value={b} onChange={setB} />
        <Field label={["Add days to the first date", "أضف أياماً إلى التاريخ الأول"]} value={add} onChange={setAdd} suffix={["days", "يوم"]} />
      </div>
      <Answer rows={[
        [["Age or time between", "العمر أو المدة"], r ? ymd(r) : "", true],
        [["Total days", "مجموع الأيام"], r ? r.days.toLocaleString("en-US") : ""],
        [["Total weeks", "مجموع الأسابيع"], r ? (r.days / 7).toFixed(1) : ""],
        [[`First date + ${num(add)} days`, `التاريخ الأول + ${num(add)} يوم`], plus],
      ]} />
    </div>
  );
};

/**
 * End of service under Qatar's Labour Law (Article 54): at least three weeks'
 * basic wage for each year of service, counted pro rata, once a worker has served
 * a year. A contract may give more.
 */
const Gratuity = () => {
  const [basic, setBasic] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState(new Date().toISOString().slice(0, 10));
  const [weeks, setWeeks] = useState("3");
  const span = start && end ? between(start, end) : null;
  const years = span ? span.y + span.m / 12 + span.d / 365 : 0;
  const daily = num(basic) / 30;
  const total = years >= 1 ? daily * 7 * num(weeks) * years : 0;
  return (
    <div className="grid lg:grid-cols-2 gap-6 items-start">
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label={["Basic monthly salary", "الراتب الأساسي الشهري"]} value={basic} onChange={setBasic} suffix={QAR} />
        <SelectField label={["Weeks per year", "أسابيع عن كل سنة"]} value={weeks} options={[["3", ["3 weeks (the law's minimum)", "3 أسابيع (الحد الأدنى في القانون)"]], ["4", ["4 weeks (by contract)", "4 أسابيع (حسب العقد)"]], [String(30 / 7), ["30 days (by contract)", "30 يوماً (حسب العقد)"]]]} onChange={setWeeks} />
        <Field type="date" label={["First working day", "أول يوم عمل"]} value={start} onChange={setStart} />
        <Field type="date" label={["Last working day", "آخر يوم عمل"]} value={end} onChange={setEnd} />
      </div>
      <div className="flex flex-col gap-3">
        <Answer rows={[
          [["Service", "مدة الخدمة"], span ? ymd(span) : ""],
          [["Daily basic wage", "الأجر اليومي الأساسي"], basic ? `QAR ${money(daily)}` : ""],
          [["End of service gratuity", "مكافأة نهاية الخدمة"], span && basic ? `QAR ${money(total)}` : "", true],
        ]} />
        {span && years < 1 && <p className="text-red-700">{t(["Gratuity is due after one full year of service.", "تستحق المكافأة بعد إتمام سنة كاملة من الخدمة."])}</p>}
        <p className="text-sm text-gray-600">{t(["An estimate based on Qatar's Labour Law. Unpaid leave, absences and your contract can change the amount: check with your employer or the Ministry of Labour.", "تقدير وفق قانون العمل القطري. قد تغير الإجازات غير المدفوعة والغياب وعقدك المبلغ، فتأكد من جهة العمل أو وزارة العمل."])}</p>
      </div>
    </div>
  );
};

const Loan = () => {
  const [amount, setAmount] = useState("");
  const [rate, setRate] = useState("5");
  const [months, setMonths] = useState("48");
  const p = num(amount);
  const n = Math.max(1, Math.round(num(months)));
  const r = num(rate) / 1200;
  const monthly = p ? (r ? (p * r) / (1 - (1 + r) ** -n) : p / n) : 0;
  return (
    <div className="grid lg:grid-cols-2 gap-6 items-start">
      <div className="grid sm:grid-cols-3 gap-4">
        <Field label={["Loan amount", "مبلغ القرض"]} value={amount} onChange={setAmount} suffix={QAR} />
        <Field label={["Yearly rate", "النسبة السنوية"]} value={rate} onChange={setRate} suffix={["%", "%"]} />
        <Field label={["Months", "الأشهر"]} value={months} onChange={setMonths} />
      </div>
      <div className="flex flex-col gap-3">
        <Answer rows={[
          [["Monthly instalment", "القسط الشهري"], p ? `QAR ${money(monthly)}` : "", true],
          [["Total paid", "إجمالي المدفوع"], p ? `QAR ${money(monthly * n)}` : ""],
          [["Total interest or profit", "إجمالي الفائدة أو الربح"], p ? `QAR ${money(monthly * n - p)}` : ""],
        ]} />
        <p className="text-sm text-gray-600">{t(["A flat estimate on a reducing balance. Banks add fees and their own terms.", "تقدير على رصيد متناقص. تضيف البنوك رسوماً وشروطاً خاصة بها."])}</p>
      </div>
    </div>
  );
};

const Percent = () => {
  const [price, setPrice] = useState("");
  const [pct, setPct] = useState("10");
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const v = num(price);
  const k = num(pct) / 100;
  return (
    <div className="grid lg:grid-cols-2 gap-6 items-start">
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label={["Price or amount", "السعر أو المبلغ"]} value={price} onChange={setPrice} />
          <Field label={["Percent", "النسبة"]} value={pct} onChange={setPct} suffix={["%", "%"]} />
        </div>
        <Answer rows={[
          [[`${num(pct)}% of it`, `${num(pct)}% منه`], price ? money(v * k) : ""],
          [["After the discount", "بعد الخصم"], price ? money(v * (1 - k)) : "", true],
          [["With it added", "بعد الإضافة"], price ? money(v * (1 + k)) : ""],
        ]} />
      </div>
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label={["Old price", "السعر القديم"]} value={a} onChange={setA} />
          <Field label={["New price", "السعر الجديد"]} value={b} onChange={setB} />
        </div>
        <Answer rows={[[["Change", "التغير"], a && b && num(a) ? `${(((num(b) - num(a)) / num(a)) * 100).toFixed(1)}%` : "", true]]} />
      </div>
    </div>
  );
};

const Split = () => {
  const [bill, setBill] = useState("");
  const [people, setPeople] = useState("4");
  const [tip, setTip] = useState("0");
  const total = num(bill) * (1 + num(tip) / 100);
  const each = total / Math.max(1, Math.round(num(people)));
  return (
    <div className="grid lg:grid-cols-2 gap-6 items-start">
      <div className="grid sm:grid-cols-3 gap-4">
        <Field label={["Bill", "الفاتورة"]} value={bill} onChange={setBill} suffix={QAR} />
        <Field label={["People", "الأشخاص"]} value={people} onChange={setPeople} />
        <Field label={["Tip or service", "البقشيش أو الخدمة"]} value={tip} onChange={setTip} suffix={["%", "%"]} />
      </div>
      <Answer rows={[[["Each person pays", "يدفع كل شخص"], bill ? `QAR ${money(each)}` : "", true], [["Total", "الإجمالي"], bill ? `QAR ${money(total)}` : ""]]} />
    </div>
  );
};

const unitSets = {
  length: [["m", ["metres", "متر"], 1], ["cm", ["centimetres", "سنتيمتر"], 0.01], ["mm", ["millimetres", "مليمتر"], 0.001], ["ft", ["feet", "قدم"], 0.3048], ["in", ["inches", "بوصة"], 0.0254], ["yd", ["yards", "ياردة"], 0.9144]],
  area: [["m2", ["square metres", "متر مربع"], 1], ["ft2", ["square feet", "قدم مربع"], 0.09290304], ["cm2", ["square centimetres", "سنتيمتر مربع"], 0.0001], ["yd2", ["square yards", "ياردة مربعة"], 0.83612736]],
  weight: [["kg", ["kilograms", "كيلوغرام"], 1], ["g", ["grams", "غرام"], 0.001], ["lb", ["pounds", "رطل"], 0.45359237], ["t", ["tonnes", "طن"], 1000]],
};
const Units = () => {
  const [kind, setKind] = useState("length");
  const [value, setValue] = useState("1");
  const [from, setFrom] = useState("m");
  const set = unitSets[kind];
  const base = num(value) * (set.find(([k]) => k === from)?.[2] || 1);
  return (
    <div className="grid lg:grid-cols-2 gap-6 items-start">
      <div className="grid sm:grid-cols-3 gap-4">
        <SelectField label={["Measure", "القياس"]} value={kind} options={[["length", ["Length", "الطول"]], ["area", ["Area", "المساحة"]], ["weight", ["Weight", "الوزن"]]]} onChange={(k) => { setKind(k); setFrom(unitSets[k][0][0]); }} />
        <Field label={["Value", "القيمة"]} value={value} onChange={setValue} />
        <SelectField label={["From", "من"]} value={from} options={set.map(([k, l]) => [k, l])} onChange={setFrom} />
      </div>
      <Answer rows={set.filter(([k]) => k !== from).map(([, l, f]) => [l, value ? (base / f).toLocaleString("en-US", { maximumFractionDigits: 4 }) : ""])} />
    </div>
  );
};

const tabs = [
  ["age", ["Age and dates", "العمر والتواريخ"], Age],
  ["gratuity", ["End of service", "نهاية الخدمة"], Gratuity],
  ["loan", ["Loan", "القرض"], Loan],
  ["percent", ["Percent and discount", "النسبة والخصم"], Percent],
  ["split", ["Split a bill", "تقسيم الفاتورة"], Split],
  ["units", ["Units", "الوحدات"], Units],
];

const DailyTools = () => {
  const { hash } = useLocation();
  const pick = () => (tabs.some(([k]) => `#${k}` === hash) ? hash.slice(1) : "age");
  const [open, setOpen] = useState(pick);
  useEffect(() => { if (tabs.some(([k]) => `#${k}` === hash)) setOpen(hash.slice(1)); }, [hash]);
  const Tool = tabs.find(([k]) => k === open)[2];
  return (
    <div className="flex flex-col gap-8">
      <div role="tablist" aria-label={t(["Calculator", "الحاسبة"])} className="flex flex-wrap gap-2">
        {tabs.map(([key, label]) => (
          <button key={key} type="button" role="tab" aria-selected={open === key} onClick={() => setOpen(key)} className={tab(open === key)}>{t(label)}</button>
        ))}
      </div>
      <Tool />
    </div>
  );
};

export default DailyTools;
