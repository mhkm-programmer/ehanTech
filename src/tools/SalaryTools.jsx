import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { FaCheckCircle, FaDownload, FaExclamationTriangle, FaFileCsv, FaImage, FaMagic, FaTimesCircle, FaTrash } from "react-icons/fa";
import { DateField, Entries, PaperDesk, TextArea, Wide, usePicture } from "./PaperDesk";
import { blankEmployee, drawSlip, salaryOf } from "./salary";
import { accountOf, drawAccount, drawPayroll } from "./statements";
import { bankOfIban, banks, checkSif, readCsv, repairSif, sifName, sifRows, sifText } from "./wps";
import { money } from "./documents";
import { FileButton, NumberField, SelectField, TextField, download, photoError, photoToCanvas, plainButton, primaryButton, remember } from "./ui";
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
    {Number(e.deduct) > 0 && <TextField label={["Reason for the other deductions", "سبب الاستقطاعات الأخرى"]} maxLength={80} value={e.why || ""} onChange={(v) => change({ why: v })} />}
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

/** Logo and stamp, kept with the other details on this device. */
const Marks = ({ s, set }) => {
  const [bad, setBad] = useState(false);
  const add = (key) => async (file) => {
    try {
      const canvas = await photoToCanvas(file, 480);
      set(key)(canvas.toDataURL(file.type === "image/jpeg" ? "image/jpeg" : "image/png", 0.9));
      setBad(false);
    } catch { setBad(true); }
  };
  return (
    <div className="grid sm:grid-cols-2 gap-4">
      {[["logo", ["Add your logo", "أضف شعارك"], ["Change the logo", "تغيير الشعار"]], ["stamp", ["Add a stamp or signature", "أضف ختماً أو توقيعاً"], ["Change the stamp", "تغيير الختم"]]].map(([key, first, again]) => (
        <div key={key} className="flex flex-wrap items-center gap-2" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); if (e.dataTransfer.files[0]) add(key)(e.dataTransfer.files[0]); }}>
          {s[key] && <img src={s[key]} alt="" className="h-12 w-auto max-w-[6rem] object-contain" />}
          <FileButton onFile={add(key)}><FaImage size={14} aria-hidden="true" /> {t(s[key] ? again : first)}</FileButton>
          {s[key] && <button type="button" aria-label={t(["Remove", "إزالة"])} onClick={() => set(key)("")} className={`${plainButton} !px-3`}><FaTrash size={13} aria-hidden="true" /></button>}
        </div>
      ))}
      {bad && <p role="alert" className="text-red-700">{t(photoError)}</p>}
    </div>
  );
};

/** Language, month, company and logo: the same on every paper here. */
const Company = ({ s, set }) => (
  <>
    <Marks s={s} set={set} />
    <div className="grid sm:grid-cols-2 gap-4">
      <SelectField label={["Language", "اللغة"]} value={s.lang} options={[["en", "English"], ["ar", "العربية"]]} onChange={set("lang")} />
      <MonthField label={["Month", "الشهر"]} value={s.month} onChange={set("month")} />
      <Wide><TextField label={["Company name", "اسم الشركة"]} maxLength={80} value={s.company} onChange={set("company")} /></Wide>
    </div>
    <TextArea label={["Company address and phone", "عنوان الشركة وهاتفها"]} rows={2} value={s.companyMore} onChange={set("companyMore")} />
  </>
);

const Slip = ({ s, set }) => {
  const e = s.employee;
  const change = (changes) => set("employee")({ ...e, ...changes });
  const [logo, stamp] = [usePicture(s.logo), usePicture(s.stamp)];
  const draw = useCallback((k) => drawSlip(s, logo, stamp, k), [s, logo, stamp]);
  const f = salaryOf(e, s);
  return (
    <PaperDesk draw={draw} name={`salary-slip-${s.month}`} title={t(["Salary slip", "قسيمة الراتب"])}>
      <Company s={s} set={set} />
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

const Staff = ({ s, set }) => (
  <Entries items={s.staff} onChange={set("staff")} blank={blankEmployee} add={["Add an employee", "إضافة موظف"]} name={["Employee", "الموظف"]}>
    {(e, ch) => (
      <>
        <TextField label={["Name, as on the Qatar ID", "الاسم كما في البطاقة الشخصية"]} maxLength={70} value={e.name} onChange={(v) => ch({ name: v })} />
        <TextField label={["Qatar ID", "البطاقة الشخصية"]} maxLength={11} value={e.qid} onChange={(v) => ch({ qid: v })} />
        {!e.qid && <TextField label={["Visa ID (if no QID)", "رقم التأشيرة (إن لم توجد بطاقة)"]} maxLength={12} value={e.visa} onChange={(v) => ch({ visa: v })} />}
        <TextField label={["IBAN", "الآيبان"]} maxLength={40} value={e.iban} onChange={(v) => ch({ iban: v, ...(bankOfIban(v) ? { bank: bankOfIban(v) } : {}) })} />
        <BankField label={["Bank", "البنك"]} value={e.bank} onChange={(v) => ch({ bank: v })} />
        <NumberField label={["Working days", "أيام العمل"]} unit={["days", "يوم"]} value={e.days} onChange={(v) => ch({ days: v })} />
        <PayFields e={e} change={ch} />
        <p className="sm:col-span-2 font-semibold text-ink">{t(["Net salary", "صافي الراتب"])}: <span dir="ltr">QAR {money(salaryOf(e, s).net)}</span></p>
      </>
    )}
  </Entries>
);
const BankField = ({ label, value, onChange }) => (
  <SelectField label={label} value={value} options={[["", ["Choose the bank", "اختر البنك"]], ...banks.map(([code, name]) => [code, `${code} - ${name}`]), ...(value && !banks.some(([code]) => code === value) ? [[value, value]] : [])]} onChange={onChange} />
);

/** What a check found: first what gets the file refused, then what to look at. */
const Findings = ({ result }) => {
  const bad = result.problems.filter((p) => p.bad);
  const look = result.problems.filter((p) => !p.bad);
  return (
    <div role="status" className="flex flex-col gap-3">
      {!bad.length ? (
        <p className="flex gap-2 rounded-md border border-green-300 bg-green-50 p-3 font-semibold text-green-900"><FaCheckCircle className="shrink-0 mt-1" aria-hidden="true" /> {t([`Passed. ${result.people} employees, QAR ${money(result.total)}.`, `اجتاز الفحص. ${result.people} موظف، ${money(result.total)} ر.ق.`])}</p>
      ) : (
        <p className="flex gap-2 rounded-md border border-red-300 bg-red-50 p-3 font-semibold text-red-800"><FaTimesCircle className="shrink-0 mt-1" aria-hidden="true" /> {t([`${bad.length} to correct before you send it.`, `${bad.length} يجب تصحيحها قبل الإرسال.`])}</p>
      )}
      {[[bad, "text-red-800"], [look, "text-amber-900"]].map(([list, colour], i) => list.length > 0 && (
        <div key={i}>
          {i === 1 && <p className="mb-1 text-sm font-semibold text-gray-700">{t(["Worth a look", "يستحسن مراجعتها"])}</p>}
          <ul className={`max-h-80 overflow-y-auto divide-y divide-gray-200 text-sm ${colour}`}>
            {list.map((p, k) => <li key={k} className="py-2 break-words">{p.line > 0 && <span className="font-semibold">{t(["Line", "السطر"])} {p.line}. </span>}<bdi>{t(p.text)}</bdi></li>)}
          </ul>
        </div>
      ))}
    </div>
  );
};

/** Checks a salary file made anywhere else. */
const CheckFile = () => {
  const [file, setFile] = useState(null); // { name, rows, fixed }
  const [bad, setBad] = useState(false);
  const [over, setOver] = useState(false);
  const open = async (chosen) => {
    if (!chosen) return;
    try {
      if (/\.xlsx?$/i.test(chosen.name)) throw new Error("excel");
      setFile({ name: chosen.name, rows: readCsv(await chosen.text()) });
      setBad(false);
    } catch { setBad(true); }
  };
  const result = useMemo(() => file && checkSif(file.rows, file.name), [file]);
  const mendable = result?.problems.some((p) => p.fix);
  const mend = () => { const rows = repairSif(file.rows); setFile({ rows, name: sifName(rows), fixed: true }); };
  return (
    <div className="flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-5">
      <h3 className="text-lg font-bold text-gray-900">{t(["Check a SIF file you already have", "افحص ملف SIF لديك"])}</h3>
      <div onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); open(e.dataTransfer.files[0]); }} className={`rounded-md border-2 border-dashed p-5 text-center ${over ? "border-maroon bg-maroon/5" : "border-gray-300"}`}>
        <p className="mb-3 text-sm text-gray-600">{t(["Drop the CSV file here. It is checked on your device and not sent anywhere.", "أفلت ملف CSV هنا. يُفحص على جهازك ولا يُرسل إلى أي جهة."])}</p>
        <FileButton accept=".csv,text/csv" onFile={open}><FaFileCsv size={15} aria-hidden="true" /> {t(["Choose the file", "اختر الملف"])}</FileButton>
      </div>
      {bad && <p role="alert" className="text-red-700">{t(["This is not a CSV file. In Excel, choose Save as and then CSV.", "هذا ليس ملف CSV. في إكسل اختر حفظ باسم ثم CSV."])}</p>}
      {file && (
        <>
          <p className="font-semibold text-ink break-all" dir="ltr">{file.name}</p>
          <Findings result={result} />
          <div className="flex flex-wrap gap-3">
            {mendable && <button type="button" onClick={mend} className={primaryButton}><FaMagic size={14} aria-hidden="true" /> {t(["Fix what can be fixed", "أصلح ما يمكن إصلاحه"])}</button>}
            {file.fixed && <button type="button" onClick={() => download(new Blob([sifText(file.rows)], { type: "text/csv" }), file.name)} className={plainButton}><FaDownload size={14} aria-hidden="true" /> {t(["Save the corrected file", "احفظ الملف المصحح"])}</button>}
          </div>
          {(mendable || file.fixed) && <p className="text-sm text-gray-600">{t(["This corrects totals, net salaries, counts, numbering, spaces, bank names and the file name. Wrong IDs, names and IBANs are yours to correct.", "يصحح هذا المجاميع وصافي الرواتب والعدد والترقيم والمسافات وأسماء البنوك واسم الملف. أما الأرقام والأسماء والآيبان الخاطئة فتصححها أنت."])}</p>}
        </>
      )}
    </div>
  );
};

const newLine = () => ({ date: new Date().toISOString().slice(0, 10), details: "", debit: "", credit: "" });
const Statement = ({ s, set }) => {
  const a = s.account;
  const change = (changes) => set("account")({ ...a, ...changes });
  const payroll = s.statement === "payroll";
  const [logo, stamp] = [usePicture(s.logo), usePicture(s.stamp)];
  const draw = useCallback((k) => (s.statement === "payroll" ? drawPayroll : drawAccount)(s, logo, stamp, k), [s, logo, stamp]);
  return (
    <PaperDesk draw={draw} name={`${payroll ? "salary" : "account"}-statement-${s.month}`} title={payroll ? t(["Monthly salary statement", "كشف الرواتب الشهري"]) : t(["Statement of account", "كشف حساب"])}>
      <div role="group" aria-label={t(["Kind of statement", "نوع الكشف"])} className="grid grid-cols-2 gap-2">
        {[["account", ["Customer account", "حساب عميل"]], ["payroll", ["Staff salaries", "رواتب الموظفين"]]].map(([key, label]) => <button key={key} type="button" aria-pressed={s.statement === key} onClick={() => set("statement")(key)} className={`${plainButton} ${s.statement === key ? "!bg-maroon !border-maroon !text-white" : ""}`}>{t(label)}</button>)}
      </div>
      <Company s={s} set={set} />
      {payroll ? <><Rates s={s} set={set} /><Staff s={s} set={set} /></> : (
        <>
          <TextField label={["Customer name", "اسم العميل"]} maxLength={80} value={a.name} onChange={(name) => change({ name })} />
          <TextArea label={["Customer address and phone", "عنوان العميل وهاتفه"]} rows={2} maxLength={300} value={a.more} onChange={(more) => change({ more })} />
          <NumberField label={["Balance from last month", "رصيد الشهر السابق"]} unit="QAR" value={a.opening} onChange={(opening) => change({ opening })} />
          <Entries items={a.lines} onChange={(list) => change({ lines: list })} blank={newLine()} add={["Add a line", "أضف سطراً"]} name={["Line", "السطر"]}>
            {(l, ch) => (
              <>
                <DateField label={["Date", "التاريخ"]} value={l.date} onChange={(date) => ch({ date })} />
                <TextField label={["Details, such as Invoice 105", "البيان مثل فاتورة 105"]} maxLength={100} value={l.details} onChange={(details) => ch({ details })} />
                <NumberField label={["Charged", "المبلغ المستحق"]} unit="QAR" value={l.debit} onChange={(debit) => ch({ debit })} />
                <NumberField label={["Paid", "المبلغ المدفوع"]} unit="QAR" value={l.credit} onChange={(credit) => ch({ credit })} />
              </>
            )}
          </Entries>
          <p role="status" className="font-semibold text-ink">{t(["Balance due", "الرصيد المستحق"])}: <span dir="ltr">QAR {money(accountOf(a).balance)}</span></p>
          <TextArea label={["Notes, such as bank details", "ملاحظات مثل بيانات البنك"]} rows={2} maxLength={400} value={a.notes} onChange={(notes) => change({ notes })} />
        </>
      )}
    </PaperDesk>
  );
};

const Wps = ({ s, set }) => {
  const w = s.wps;
  const change = (changes) => set("wps")({ ...w, ...changes });
  const people = s.staff.filter((e) => e.name || e.qid || e.visa);
  const result = useMemo(() => checkSif(sifRows({ ...s.wps, month: s.month }, s.staff, s)), [s]);
  const refused = result.problems.some((p) => p.bad);
  const save = () => {
    const rows = sifRows({ ...w, month: s.month }, s.staff, s);
    download(new Blob([sifText(rows)], { type: "text/csv" }), sifName(rows));
  };
  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.7fr)] gap-8 items-start">
      <div className="min-w-0 flex flex-col gap-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <MonthField label={["Salary month", "شهر الراتب"]} value={s.month} onChange={set("month")} />
          <TextField label={["Employer ID (establishment no.)", "رقم المنشأة"]} maxLength={8} value={w.employerId} onChange={(v) => change({ employerId: v })} />
          <TextField label={["Payer QID, only if a person pays", "البطاقة الشخصية للدافع إن كان شخصاً"]} maxLength={11} value={w.payerQid} onChange={(v) => change({ payerQid: v })} />
          <TextField label={["Company IBAN", "آيبان الشركة"]} maxLength={40} value={w.payerIban} onChange={(v) => change({ payerIban: v, ...(bankOfIban(v) ? { payerBank: bankOfIban(v) } : {}) })} />
          <BankField label={["Company bank", "بنك الشركة"]} value={w.payerBank} onChange={(v) => change({ payerBank: v })} />
        </div>
        <Rates s={s} set={set} />
        <Staff s={s} set={set} />
      </div>
      <div className="min-w-0 flex flex-col gap-6">
        <div className="flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-5">
          <h3 className="text-lg font-bold text-gray-900">{t(["Salary file", "ملف الرواتب"])}</h3>
          {people.length > 0 ? <Findings result={result} /> : <p className="text-gray-600">{t(["Add your employees. The file is checked while you type.", "أضف موظفيك. يُفحص الملف أثناء الكتابة."])}</p>}
          <button type="button" disabled={!people.length || refused} onClick={save} className={`${primaryButton} self-start`}><FaDownload size={14} aria-hidden="true" /> {t(["Save the SIF file (CSV)", "حفظ ملف SIF (CSV)"])}</button>
          <p className="flex gap-3 text-sm text-gray-700 bg-amber-50 border border-amber-200 rounded-md p-3">
            <FaExclamationTriangle className="shrink-0 mt-0.5 text-amber-600" aria-hidden="true" />
            <span>{t(["Checked against the published WPS file format. Your bank also compares the IDs and IBANs with its own records, which cannot be done here. Do not open the saved file in Excel: it changes long numbers.", "يُفحص وفق مواصفات ملف نظام حماية الأجور المنشورة. يقارن بنكك أيضاً الأرقام والآيبان بسجلاته وهذا غير ممكن هنا. لا تفتح الملف المحفوظ في إكسل لأنه يغيّر الأرقام الطويلة."])}</span>
          </p>
        </div>
        <CheckFile />
      </div>
    </div>
  );
};

const SalaryTools = () => {
  const [s, setS] = useState(() => ({
    lang: isArabic ? "ar" : "en", month: thisMonth(), company: "", companyMore: "", hours: "8", rate1: "125", rate2: "150",
    employee: { ...blankEmployee }, staff: [{ ...blankEmployee }],
    wps: { employerId: "", payerQid: "", payerBank: "", payerIban: "" },
    logo: "", stamp: "", statement: "account", account: { name: "", more: "", opening: "", lines: [newLine()], notes: "" },
    ...remember.get("salary", {}),
  }));
  const [view, setView] = useState("slip");
  useEffect(() => remember.set("salary", s), [s]);
  const set = (key) => (value) => setS((now) => ({ ...now, [key]: value }));
  return (
    <div className="flex flex-col gap-8">
      <div role="tablist" aria-label={t(["Tools", "الأدوات"])} className="flex flex-wrap gap-2">
        {[["slip", ["Salary slip", "قسيمة الراتب"]], ["wps", ["WPS salary file (SIF)", "ملف الرواتب لنظام حماية الأجور"]], ["statement", ["Monthly statement", "كشف شهري"]]].map(([key, label]) => (
          <button key={key} type="button" role="tab" aria-selected={view === key} onClick={() => setView(key)} className={tab(view === key)}>{t(label)}</button>
        ))}
      </div>
      <div role="tabpanel">{view === "slip" ? <Slip s={s} set={set} /> : view === "wps" ? <Wps s={s} set={set} /> : <Statement s={s} set={set} />}</div>
    </div>
  );
};

export default SalaryTools;
