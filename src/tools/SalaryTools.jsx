import { useCallback, useEffect, useId, useState } from "react";
import { FaDownload, FaExclamationTriangle } from "react-icons/fa";
import { Entries, PaperDesk, TextArea } from "./PaperDesk";
import { blankEmployee, drawSlip, salaryOf, sifFile, sifName } from "./salary";
import { money } from "./documents";
import { NumberField, SelectField, TextField, download, primaryButton, remember } from "./ui";
import { isArabic, t } from "../i18n";

// A salary slip with the overtime and deductions worked out, and the WPS salary
// file for every employee of the month. Nothing leaves the device.

const thisMonth = () => new Date().toISOString().slice(0, 7);
const tab = (on) => `min-h-[44px] px-4 rounded-full border text-sm font-semibold ${on ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-700 hover:border-maroon hover:text-maroon"}`;

const MonthField = ({ label, value, onChange }) => {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">{t(label)}</label>
      <input id={id} type="month" value={value} onChange={(e) => onChange(e.target.value)} className="mt-1.5 w-full min-h-[44px] px-3 bg-white border border-gray-300 rounded-md text-ink focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20" />
    </div>
  );
};

/** The money fields of one employee. `change` takes the changed values. */
const PayFields = ({ e, change }) => (
  <>
    <NumberField label={["Basic salary", "الراتب الأساسي"]} unit="QAR" value={e.basic} onChange={(v) => change({ basic: v })} />
    <NumberField label={["Housing allowance", "بدل السكن"]} unit="QAR" value={e.housing} onChange={(v) => change({ housing: v })} />
    <NumberField label={["Transport allowance", "بدل المواصلات"]} unit="QAR" value={e.transport} onChange={(v) => change({ transport: v })} />
    <NumberField label={["Food allowance", "بدل الطعام"]} unit="QAR" value={e.food} onChange={(v) => change({ food: v })} />
    <NumberField label={["Other allowance", "بدلات أخرى"]} unit="QAR" value={e.other} onChange={(v) => change({ other: v })} />
    <NumberField label={["Overtime hours", "ساعات العمل الإضافي"]} unit={["hours", "ساعة"]} value={e.ot1} onChange={(v) => change({ ot1: v })} />
    <NumberField label={["Night, rest day or holiday hours", "ساعات ليلية أو راحة أو عطلة"]} unit={["hours", "ساعة"]} value={e.ot2} onChange={(v) => change({ ot2: v })} />
    <NumberField label={["Unpaid absence", "غياب بدون أجر"]} unit={["days", "يوم"]} value={e.absent} onChange={(v) => change({ absent: v })} />
    <NumberField label={["Salary advance", "سلفة على الراتب"]} unit="QAR" value={e.advance} onChange={(v) => change({ advance: v })} />
    <NumberField label={["Loan instalment", "قسط قرض"]} unit="QAR" value={e.loan} onChange={(v) => change({ loan: v })} />
    <NumberField label={["Other deductions", "استقطاعات أخرى"]} unit="QAR" value={e.deduct} onChange={(v) => change({ deduct: v })} />
  </>
);

const Rates = ({ s, set }) => (
  <details className="rounded-md border border-gray-200 bg-gray-50 p-4">
    <summary className="cursor-pointer font-medium text-ink min-h-[28px]">{t(["Overtime rates", "نسب العمل الإضافي"])}</summary>
    <div className="mt-3 grid sm:grid-cols-3 gap-4">
      <NumberField label={["Working hours a day", "ساعات العمل يومياً"]} unit={["hours", "ساعة"]} value={s.hours} onChange={set("hours")} />
      <NumberField label={["Overtime rate", "نسبة العمل الإضافي"]} unit="%" value={s.rate1} onChange={set("rate1")} />
      <NumberField label={["Night, rest day, holiday", "ليلي، راحة، عطلة"]} unit="%" value={s.rate2} onChange={set("rate2")} />
    </div>
    <p className="mt-3 text-sm text-gray-600">
      {t(["Hourly rate = basic salary ÷ 30 ÷ working hours a day. 125% and 150% are the usual Qatar rates; check them against the employment contract and the Labour Law.", "أجر الساعة = الراتب الأساسي ÷ 30 ÷ ساعات العمل اليومية. نسبتا 125% و150% هما المعتادتان في قطر، فتحقق منهما وفق عقد العمل وقانون العمل."])}
    </p>
  </details>
);

const Slip = ({ s, set }) => {
  const e = s.employee;
  const change = (changes) => set("employee")({ ...e, ...changes });
  const draw = useCallback((k) => drawSlip(s, k), [s]);
  const f = salaryOf(e, s);
  return (
    <PaperDesk draw={draw} name={`salary-slip-${s.month}`} title={t(["Salary slip", "قسيمة الراتب"])}>
      <div className="grid sm:grid-cols-2 gap-4">
        <SelectField label={["Language", "اللغة"]} value={s.lang} options={[["en", "English"], ["ar", "العربية"]]} onChange={set("lang")} />
        <MonthField label={["Month", "الشهر"]} value={s.month} onChange={set("month")} />
        <TextField label={["Company name", "اسم الشركة"]} maxLength={80} value={s.company} onChange={set("company")} />
      </div>
      <TextArea label={["Company address and phone", "عنوان الشركة وهاتفها"]} rows={2} value={s.companyMore} onChange={set("companyMore")} />
      <div className="grid sm:grid-cols-2 gap-4">
        <TextField label={["Employee name", "اسم الموظف"]} maxLength={80} value={e.name} onChange={(v) => change({ name: v })} />
        <TextField label={["Employee no.", "الرقم الوظيفي"]} value={e.number} onChange={(v) => change({ number: v })} />
        <TextField label={["Qatar ID", "البطاقة الشخصية"]} value={e.qid} onChange={(v) => change({ qid: v })} />
        <TextField label={["Job title", "المسمى الوظيفي"]} value={e.job} onChange={(v) => change({ job: v })} />
        <TextField label={["Bank", "البنك"]} value={e.bank} onChange={(v) => change({ bank: v })} />
        <TextField label={["IBAN or account (optional)", "الآيبان أو رقم الحساب (اختياري)"]} maxLength={40} value={e.iban} onChange={(v) => change({ iban: v })} />
        <PayFields e={e} change={change} />
      </div>
      <Rates s={s} set={set} />
      <p role="status" className="rounded-md bg-white border border-gray-200 p-4 text-gray-800">
        {t(["Hourly rate", "أجر الساعة"])} <span dir="ltr">QAR {money(f.hourly)}</span> · {t(["Overtime", "العمل الإضافي"])} <span dir="ltr">QAR {money(f.overtime)}</span> · {t(["Deductions", "الاستقطاعات"])} <span dir="ltr">QAR {money(f.deductions)}</span>
        <br /><strong className="text-lg">{t(["Net salary", "صافي الراتب"])}: <span dir="ltr">QAR {money(f.net)}</span></strong>
      </p>
    </PaperDesk>
  );
};

const Wps = ({ s, set }) => {
  const w = s.wps;
  const change = (changes) => set("wps")({ ...w, ...changes });
  const people = s.staff.filter((e) => e.name || e.qid);
  const total = people.reduce((sum, e) => sum + salaryOf(e, s).net, 0);
  const missing = people.filter((e) => !e.qid || !e.iban || !e.bank).length;
  const save = () => download(new Blob([sifFile({ ...w, month: s.month }, s.staff, s)], { type: "text/csv" }), sifName(w));
  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.7fr)] gap-8 items-start">
      <div className="min-w-0 flex flex-col gap-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <MonthField label={["Salary month", "شهر الراتب"]} value={s.month} onChange={set("month")} />
          <TextField label={["Employer ID (establishment no.)", "رقم المنشأة"]} value={w.employerId} onChange={(v) => change({ employerId: v })} />
          <TextField label={["Payer QID (if paid by a person)", "البطاقة الشخصية للدافع (إن وجد)"]} value={w.payerQid} onChange={(v) => change({ payerQid: v })} />
          <TextField label={["Company bank short name (e.g. QNB)", "الاسم المختصر لبنك الشركة"]} maxLength={12} value={w.payerBank} onChange={(v) => change({ payerBank: v })} />
          <TextField label={["Company IBAN", "آيبان الشركة"]} maxLength={34} value={w.payerIban} onChange={(v) => change({ payerIban: v })} />
        </div>
        <Rates s={s} set={set} />
        <Entries items={s.staff} onChange={set("staff")} blank={blankEmployee} add={["Add an employee", "إضافة موظف"]} name={["Employee", "الموظف"]}>
          {(e, ch) => (
            <>
              <TextField label={["Name", "الاسم"]} maxLength={80} value={e.name} onChange={(v) => ch({ name: v })} />
              <TextField label={["Qatar ID", "البطاقة الشخصية"]} value={e.qid} onChange={(v) => ch({ qid: v })} />
              <TextField label={["Visa ID (if no QID)", "رقم التأشيرة (إن لم توجد بطاقة)"]} value={e.visa} onChange={(v) => ch({ visa: v })} />
              <TextField label={["Bank short name", "الاسم المختصر للبنك"]} maxLength={12} value={e.bank} onChange={(v) => ch({ bank: v })} />
              <TextField label={["IBAN", "الآيبان"]} maxLength={34} value={e.iban} onChange={(v) => ch({ iban: v })} />
              <NumberField label={["Working days", "أيام العمل"]} unit={["days", "يوم"]} value={e.days} onChange={(v) => ch({ days: v })} />
              <PayFields e={e} change={ch} />
              <p className="sm:col-span-2 font-semibold text-ink">{t(["Net salary", "صافي الراتب"])}: <span dir="ltr">QAR {money(salaryOf(e, s).net)}</span></p>
            </>
          )}
        </Entries>
      </div>
      <div className="min-w-0 lg:sticky lg:top-32 flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-5">
        <h3 className="text-lg font-bold text-gray-900">{t(["Salary file", "ملف الرواتب"])}</h3>
        <p className="text-gray-800">{t([`${people.length} employees · total net salaries`, `${people.length} موظف · إجمالي صافي الرواتب`])} <strong dir="ltr">QAR {money(total)}</strong></p>
        {missing > 0 && <p role="alert" className="text-red-700">{t([`${missing} employees have no Qatar ID, bank or IBAN yet.`, `${missing} موظف بدون بطاقة شخصية أو بنك أو آيبان.`])}</p>}
        <button type="button" disabled={!people.length || !w.employerId} onClick={save} className={`${primaryButton} self-start`}><FaDownload size={14} aria-hidden="true" /> {t(["Save the SIF file (CSV)", "حفظ ملف SIF (CSV)"])}</button>
        <p className="flex gap-3 text-sm text-gray-700 bg-amber-50 border border-amber-200 rounded-md p-3">
          <FaExclamationTriangle className="shrink-0 mt-0.5 text-amber-600" aria-hidden="true" />
          <span>{t(["The file follows the common layout of the Qatar WPS salary information file. Banks and the WPS portal can ask for other columns or codes, so check it with your bank before you upload it. We can prepare and check it for you at the shop.", "يتبع الملف الشكل المعتاد لملف معلومات الرواتب في نظام حماية الأجور في قطر. قد يطلب البنك أو البوابة أعمدة أو رموزاً أخرى، فتحقق منه مع البنك قبل رفعه. يمكننا تجهيزه ومراجعته لك في المحل."])}</span>
        </p>
      </div>
    </div>
  );
};

const SalaryTools = () => {
  const [s, setS] = useState(() => ({
    lang: isArabic ? "ar" : "en", month: thisMonth(), company: "", companyMore: "", hours: "8", rate1: "125", rate2: "150",
    employee: { ...blankEmployee }, staff: [{ ...blankEmployee }],
    wps: { employerId: "", payerQid: "", payerBank: "", payerIban: "" },
    ...remember.get("salary", {}),
  }));
  const [view, setView] = useState("slip");
  useEffect(() => remember.set("salary", s), [s]);
  const set = (key) => (value) => setS((now) => ({ ...now, [key]: value }));
  return (
    <div className="flex flex-col gap-8">
      <div role="tablist" aria-label={t(["Tools", "الأدوات"])} className="flex flex-wrap gap-2">
        <button type="button" role="tab" aria-selected={view === "slip"} onClick={() => setView("slip")} className={tab(view === "slip")}>{t(["Salary slip", "قسيمة الراتب"])}</button>
        <button type="button" role="tab" aria-selected={view === "wps"} onClick={() => setView("wps")} className={tab(view === "wps")}>{t(["WPS salary file (SIF)", "ملف الرواتب لنظام حماية الأجور"])}</button>
      </div>
      <div role="tabpanel">{view === "slip" ? <Slip s={s} set={set} /> : <Wps s={s} set={set} />}</div>
    </div>
  );
};

export default SalaryTools;
