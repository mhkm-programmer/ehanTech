// The Qatar WPS salary information file (SIF): making it, reading it and checking it.
// Layout and rules: "Wage Protection System, File Format Specifications", as published
// by Commercial Bank of Qatar for the QCB and Ministry of Labour system.

import { salaryOf } from "./salary";

const n = (v) => Number(String(v ?? "").replace(/,/g, "")) || 0;
const clean = (v) => String(v ?? "").replace(/[,\r\n"]/g, " ").replace(/\s+/g, " ").trim();
const tight = (v) => clean(v).replace(/[\s-]/g, "").toUpperCase();
const pad2 = (v) => String(v).padStart(2, "0");
const cents = (v) => Math.round(v * 100);

export const headerTitles = ["Employer EID", "File Creation Date", "File Creation Time", "Payer EID", "Payer QID", "Payer Bank Short Name", "Payer IBAN", "Salary Year and Month", "Total Salaries", "Total records", "SIF Version"];
export const recordTitles = ["Record Sequence", "Employee QID", "Employee Visa ID", "Employee Name", "Employee Bank Short Name", "Employee Account", "Salary Frequency", "Number of Working days", "Net Salary", "Basic Salary", "Extra hours", "Extra income", "Deductions", "Payment Type", "Notes / Comments", "Housing Allowance", "Food Allowance", "Transportation Allowance", "Over Time Allowance", "Deduction Reason Code", "Extra Field 1", "Extra Field 2"];

/** Short name, name, and the four letters that stand for the bank inside an IBAN. */
export const banks = [
  ["ABQ", "Ahli Bank", "ABQQ"], ["ARB", "Arab Bank", "ARAB"], ["BBQ", "Barwa Bank (now Dukhan Bank)", "BRWA"], ["BNP", "BNP Paribas", "BNPA"],
  ["CBQ", "Commercial Bank", "CBQA"], ["DBQ", "Doha Bank", "DOHB"], ["HSB", "HSBC", "BBME"], ["IBQ", "International Bank of Qatar", "IBQA"],
  ["IIB", "QIIB", "QIIB"], ["KCB", "Al Khaliji", "KLJI"], ["MAR", "Masraf Al Rayan", "MAFR"], ["MSQ", "Mashreq", "MSHQ"], ["QDB", "Qatar Development Bank", "QIDB"],
  ["QIB", "Qatar Islamic Bank", "QISB"], ["QNB", "QNB", "QNBA"], ["SCB", "Standard Chartered", "SCBL"], ["UBL", "United Bank", "UNIL"],
];
const paymentTypes = ["", "Normal Payment", "Settlement Payment", "Partial Payment", "Delayed Payment", "Final Settlement"];
const reasons = ["1", "2", "3", "4", "99"];

/** Whether a Qatar IBAN is right: 29 letters and digits, with check digits that agree. */
export function ibanOk(value) {
  const iban = tight(value);
  if (!/^QA\d{2}[A-Z]{4}[A-Z0-9]{21}$/.test(iban)) return false;
  let left = 0;
  for (const letter of iban.slice(4) + iban.slice(0, 4)) {
    const code = letter >= "A" ? letter.charCodeAt(0) - 55 : Number(letter);
    left = (left * (code > 9 ? 100 : 10) + code) % 97;
  }
  return left === 1;
}
export const bankOfIban = (iban) => banks.find(([, , code]) => tight(iban).slice(4, 8) === code)?.[0] || "";

/** CSV text to rows, with quoted values. */
export function readCsv(text) {
  const rows = [[""]];
  let quoted = false;
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i++) {
    const row = rows[rows.length - 1];
    const ch = src[i];
    if (quoted) {
      if (ch !== '"') row[row.length - 1] += ch;
      else if (src[i + 1] === '"') { row[row.length - 1] += '"'; i++; } else quoted = false;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") row.push("");
    else if (ch === "\n") rows.push([""]);
    else if (ch !== "\r") row[row.length - 1] += ch;
  }
  return rows.map((r) => r.map((v) => v.trim())).filter((r) => r.some(Boolean));
}
const writeCsv = (rows) => rows.map((r) => r.map((v) => (/[^\p{L}\p{N}\s./-]/u.test(v) ? `"${String(v).replace(/"/g, '""')}"` : v)).join(",")).join("\r\n");

/** The rows of the file. w = { employerId, payerId, payerQid, payerBank, payerIban, month } */
export function sifRows(w, employees, opts, now = new Date()) {
  const people = employees.filter((e) => e.name || e.qid || e.visa);
  const figures = people.map((e) => salaryOf(e, opts));
  const byPerson = clean(w.payerQid);
  return [
    headerTitles,
    [tight(w.employerId), `${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}`, `${pad2(now.getHours())}${pad2(now.getMinutes())}`, byPerson ? "" : tight(w.payerId || w.employerId), tight(byPerson), tight(w.payerBank), tight(w.payerIban), String(w.month || "").replace("-", ""), figures.reduce((sum, f) => sum + f.net, 0).toFixed(2), String(people.length), "1"],
    recordTitles,
    ...people.map((e, i) => {
      const f = figures[i];
      // One reason has its own code; several, or another reason, are 99 with a note.
      const why = [[f.absence, "1", "Unpaid absence"], [n(e.advance) + n(e.loan), "4", "Advance or loan payment"], [n(e.deduct), "99", clean(e.why) || "Other deduction"]].filter(([v]) => v > 0);
      const code = !why.length ? "0" : why.length === 1 ? why[0][1] : "99";
      return [
        String(i + 1).padStart(6, "0"), tight(e.qid), e.qid ? "" : tight(e.visa), clean(e.name), tight(e.bank), tight(e.iban), "M",
        String(e.days === "" || e.days === undefined ? 30 : Math.round(n(e.days))), f.net.toFixed(2), f.basic.toFixed(2), String(Number((n(e.ot1) + n(e.ot2)).toFixed(2))),
        // Everything paid on top of the basic salary counts as extra income.
        (f.gross - f.basic).toFixed(2), f.deductions.toFixed(2), "Normal Payment", why.map(([, , note]) => note).join(" and "),
        n(e.housing).toFixed(2), n(e.food).toFixed(2), n(e.transport).toFixed(2), f.overtime.toFixed(2), code, "", "",
      ];
    }),
  ];
}
export const sifText = writeCsv;

/** SIF_EmployerEID_Bank_YYYYMMDD_HHMM.csv, with the date and time that are in the file. */
export const sifName = (rows) => `SIF_${rows[1][0] || "EMPLOYER"}_${rows[1][5] || "BANK"}_${rows[1][1]}_${String(rows[1][2] || "").padStart(4, "0")}.csv`;

const shift = (v) => String(v ?? "").replace(/,/g, "");
const isMoney = (v) => /^\d{1,18}(\.\d{1,2})?$/.test(shift(v));

/**
 * Checks a file against the specification. Returns { problems, people, total }.
 * A problem is { line, bad, text: [en, ar], fix }: `bad` ones get the file refused, the
 * others are worth a look; `fix` marks what repairSif() can put right.
 */
export function checkSif(rows, name) {
  const problems = [];
  const say = (line, bad, en, ar, fix = false) => problems.push({ line, bad, text: [en, ar], fix });
  if (rows.length < 4) {
    say(1, true, "The file needs a title line, a header line, a second title line and at least one employee.", "يجب أن يحتوي الملف على سطر عناوين وسطر بيانات المنشأة وسطر عناوين ثانٍ وموظف واحد على الأقل.");
    return { problems, people: 0, total: 0 };
  }
  const [titles, h, titles2, ...people] = rows;
  if (titles.length < 10) say(1, true, "The first line must hold the 11 header titles.", "يجب أن يحتوي السطر الأول على عناوين البيانات الأحد عشر.", true);
  if (titles2.length < 20) say(3, true, "The third line must hold the titles of the employee columns.", "يجب أن يحتوي السطر الثالث على عناوين أعمدة الموظفين.", true);
  const [eid, date, time, payerEid, payerQid, bank, iban, month, total, count] = h;
  if (!/^\d{7,8}$/.test(eid || "")) say(2, true, "Employer EID must be 7 or 8 digits.", "يجب أن يكون رقم المنشأة 7 أو 8 أرقام.");
  const day = /^(\d{4})(\d\d)(\d\d)$/.exec(date || "");
  if (!day || Number(day[2]) > 12 || Number(day[3]) > 31 || !Number(day[2]) || !Number(day[3])) say(2, true, "File date must be written as YYYYMMDD.", "يجب كتابة تاريخ الملف بالشكل YYYYMMDD.", true);
  if (!/^([01]\d|2[0-3])[0-5]\d$/.test(time || "")) say(2, true, "File time must be four digits, HHMM. Excel often removes the first zero.", "يجب أن يكون وقت الملف أربعة أرقام HHMM. غالباً يحذف إكسل الصفر الأول.", true);
  if (payerEid && payerQid) say(2, true, "Give the payer EID or the payer QID, not both.", "اكتب رقم منشأة الدافع أو بطاقته الشخصية وليس كليهما.", true);
  if (!payerEid && !payerQid) say(2, true, "The payer EID or payer QID is missing.", "رقم منشأة الدافع أو بطاقته الشخصية غير موجود.", true);
  if (payerEid && !/^\d{7,8}$/.test(payerEid)) say(2, true, "Payer EID must be 7 or 8 digits.", "يجب أن يكون رقم منشأة الدافع 7 أو 8 أرقام.");
  if (payerQid && !/^\d{11}$/.test(payerQid)) say(2, true, "Payer QID must be 11 digits.", "يجب أن تكون البطاقة الشخصية للدافع 11 رقماً.");
  const bankCheck = (line, code, account, whose) => {
    const [en, ar] = whose;
    const inIban = bankOfIban(account);
    if (!code) say(line, true, `${en} bank short name is missing.`, `الاسم المختصر لبنك ${ar} غير موجود.`, Boolean(inIban));
    else if (code.length > 4) say(line, true, `${en} bank short name can have at most 4 letters.`, `الاسم المختصر لبنك ${ar} لا يزيد على 4 أحرف.`, Boolean(inIban));
    else if (!banks.some(([b]) => b === code.toUpperCase())) say(line, false, `${en} bank “${code}” is not in the published list. Check it with the bank.`, `بنك ${ar} «${code}» غير موجود في القائمة المنشورة. تحقق منه مع البنك.`);
    else if (inIban && inIban !== code.toUpperCase()) say(line, false, `${en} bank is ${code}, but the IBAN belongs to ${inIban}.`, `بنك ${ar} هو ${code} لكن الآيبان يعود إلى ${inIban}.`, true);
  };
  bankCheck(2, bank, iban, ["Payer", "الدافع"]);
  if (!iban) say(2, true, "Payer IBAN is missing.", "آيبان الدافع غير موجود.");
  else if (!ibanOk(iban)) say(2, true, "Payer IBAN is not correct. A Qatar IBAN has 29 letters and digits and starts with QA.", "آيبان الدافع غير صحيح. يتكون الآيبان القطري من 29 خانة ويبدأ بـ QA.");
  if (/[\s-]/.test(iban || "")) say(2, true, "Payer IBAN must have no spaces.", "يجب ألا يحتوي آيبان الدافع على مسافات.", true);
  if (!/^20\d\d(0[1-9]|1[0-2])$/.test(month || "")) say(2, true, "Salary month must be written as YYYYMM.", "يجب كتابة شهر الراتب بالشكل YYYYMM.", /^20\d\d-(0[1-9]|1[0-2])$/.test(month || ""));

  const ids = new Map();
  const accounts = new Map();
  let sum = 0;
  const frequencies = new Set();
  people.forEach((r, i) => {
    const line = i + 4;
    const who = r[3] || `#${i + 1}`;
    const bad = (en, ar, fix) => say(line, true, `${who}: ${en}`, `${who}: ${ar}`, fix);
    const look = (en, ar, fix) => say(line, false, `${who}: ${en}`, `${who}: ${ar}`, fix);
    if (r.length < 20) { bad(`has ${r.length} columns, 20 to 22 are needed.`, `يحتوي على ${r.length} عموداً والمطلوب 20 إلى 22.`); if (r.length < 13) return; }
    const [seq, qid, visa, fullName, bankCode, account, freq, days, net, basic, hours, extra, less, type, notes, housing, food, transport, over, reason] = r;
    if (Number(seq) !== i + 1 || !/^\d{1,6}$/.test(seq)) bad(`record sequence should be ${String(i + 1).padStart(6, "0")}.`, `يجب أن يكون تسلسل السجل ${String(i + 1).padStart(6, "0")}.`, true);
    else if (seq.length !== 6) look("record sequence lost its zeros, usually in Excel.", "فقد تسلسل السجل أصفاره، غالباً في إكسل.", true);
    if (!qid && !visa) bad("Qatar ID or visa number is missing.", "البطاقة الشخصية أو رقم التأشيرة غير موجود.");
    if (qid && visa) bad("give the Qatar ID or the visa number, not both.", "اكتب البطاقة الشخصية أو رقم التأشيرة وليس كليهما.", true);
    if (qid && !/^[23]\d{10}$/.test(qid)) bad("Qatar ID must be 11 digits and starts with 2 or 3.", "يجب أن تكون البطاقة الشخصية 11 رقماً وتبدأ بـ 2 أو 3.");
    if (visa && visa.length > 12) bad("visa number can have at most 12 characters.", "رقم التأشيرة لا يزيد على 12 خانة.");
    const id = qid || visa;
    if (id && ids.has(id)) bad(`the same ID is already on line ${ids.get(id)}.`, `الرقم نفسه موجود في السطر ${ids.get(id)}.`);
    if (id) ids.set(id, line);
    if (!fullName) bad("name is missing.", "الاسم غير موجود.");
    else if (fullName.split(/\s+/).length < 2) bad("name needs at least two words, as on the Qatar ID.", "يجب أن يتكون الاسم من كلمتين على الأقل كما في البطاقة.");
    else if (fullName.length > 70) bad("name can have at most 70 letters.", "الاسم لا يزيد على 70 حرفاً.");
    bankCheck(line, bankCode, account, [`${who}:`, who]);
    if (!account) bad("account is missing.", "رقم الحساب غير موجود.");
    else if (/^\d(\.\d+)?E\+?\d+$/i.test(account)) bad("Excel has changed the account number. Type it again as text.", "غيّر إكسل رقم الحساب. اكتبه من جديد كنص.");
    else if (/^QA/i.test(account) && !ibanOk(account)) bad("IBAN is not correct. Check every letter and digit.", "الآيبان غير صحيح. تحقق من كل خانة.");
    else if (!/^QA/i.test(account) && bankCode && bank && bankCode.toUpperCase() !== bank.toUpperCase()) bad("is with another bank than the payer, so an IBAN is needed.", "حسابه في بنك غير بنك الدافع، لذلك يلزم الآيبان.");
    if (/\s/.test(account || "")) bad("account must have no spaces.", "يجب ألا يحتوي الحساب على مسافات.", true);
    if (account && accounts.has(tight(account))) look(`uses the same account as line ${accounts.get(tight(account))}.`, `يستخدم حساب السطر ${accounts.get(tight(account))} نفسه.`);
    if (account) accounts.set(tight(account), line);
    if (!/^[MB]$/.test(freq || "")) bad("salary frequency must be M (monthly) or B (every two weeks).", "يجب أن تكون دورية الراتب M (شهري) أو B (كل أسبوعين).", !freq || /^[mb]/i.test(freq));
    frequencies.add(freq);
    if (!/^\d{1,3}$/.test(days || "")) bad("number of working days must be a whole number.", "يجب أن يكون عدد أيام العمل رقماً صحيحاً.");
    const money = { "net salary": [net, "صافي الراتب"], "basic salary": [basic, "الراتب الأساسي"], "extra income": [extra, "الدخل الإضافي"], deductions: [less, "الاستقطاعات"] };
    let right = true;
    for (const [en, [v, ar]] of Object.entries(money)) {
      if (v === "" || v === undefined) { bad(`${en} is missing. Write 0 when there is none.`, `${ar} غير موجود. اكتب 0 إذا لم يوجد.`, en !== "net salary" && en !== "basic salary"); right = right && en !== "net salary" && en !== "basic salary"; }
      else if (!isMoney(v)) { bad(`${en} “${v}” is not a valid amount.`, `${ar} «${v}» مبلغ غير صحيح.`); right = false; }
      else if (v.includes(",")) bad(`${en} must have no commas.`, `يجب ألا يحتوي ${ar} على فواصل.`, true);
    }
    if (hours === "" || hours === undefined) bad("extra hours is missing. Write 0 when there are none.", "الساعات الإضافية غير موجودة. اكتب 0 إذا لم توجد.", true);
    else if (!/^\d{1,3}(\.\d{1,2})?$/.test(hours)) bad("extra hours is not a valid number.", "الساعات الإضافية رقم غير صحيح.");
    if (right) {
      const [N, B, X, D] = [net, basic, extra, less].map((v) => cents(n(v)));
      if (B <= 0) bad("basic salary must be more than 0.", "يجب أن يكون الراتب الأساسي أكبر من 0.");
      if (N !== B + X - D) bad(`net salary should be ${((B + X - D) / 100).toFixed(2)} (basic + extra income − deductions), not ${n(net).toFixed(2)}.`, `يجب أن يكون صافي الراتب ${((B + X - D) / 100).toFixed(2)} (الأساسي + الإضافي − الاستقطاعات) وليس ${n(net).toFixed(2)}.`, B + X - D >= 0);
      if (N < 0 || B + X - D < 0) bad("deductions are more than the salary.", "الاستقطاعات أكبر من الراتب.");
      if (D && !reasons.includes(String(Number(reason)))) bad("has deductions, so a reason code is needed: 1, 2, 3, 4 or 99.", "توجد استقطاعات، لذلك يلزم رمز السبب: 1 أو 2 أو 3 أو 4 أو 99.");
      if (D && Number(reason) === 99 && !notes) bad("reason code 99 needs a note that says why.", "رمز السبب 99 يحتاج إلى ملاحظة توضح السبب.");
      if (Number(days) === 0 && N > 0) look("has 0 working days but a salary.", "أيام العمل 0 مع وجود راتب.");
      const parts = [housing, food, transport, over].reduce((s, v) => s + cents(n(v)), 0);
      if (parts > X) look("allowances are more than the extra income. Allowances must be part of it to be paid.", "البدلات أكبر من الدخل الإضافي. يجب أن تكون ضمنه لتُدفع.");
      sum += N;
    }
    if (type && !paymentTypes.some((p) => p.toLowerCase() === type.toLowerCase())) look(`payment type “${type}” is not one of the usual ones.`, `نوع الدفع «${type}» ليس من الأنواع المعتادة.`);
  });
  if (frequencies.size > 1) say(4, false, "Monthly and two-weekly salaries are better sent in separate files.", "يفضل إرسال الرواتب الشهرية ونصف الشهرية في ملفين منفصلين.");
  if (Number(count) !== people.length) say(2, true, `Total records says ${count || "nothing"}, the file has ${people.length}.`, `عدد السجلات المكتوب ${count || "فارغ"} والموجود ${people.length}.`, true);
  if (!isMoney(total || "") || cents(n(total)) !== sum) say(2, true, `Total salaries says ${total || "nothing"}, the net salaries add up to ${(sum / 100).toFixed(2)}.`, `إجمالي الرواتب المكتوب ${total || "فارغ"} ومجموع الصافي ${(sum / 100).toFixed(2)}.`, true);
  if (name) {
    const right = sifName(rows);
    if (!/^SIF_\d{7,8}_[A-Z]{2,4}_\d{8}_\d{4}\.csv$/i.test(name)) say(0, true, `The file name should be ${right}`, `يجب أن يكون اسم الملف ${right}`, true);
    else if (name.toLowerCase() !== right.toLowerCase()) say(0, true, `The file name does not match what is in the file. It should be ${right}`, `اسم الملف لا يطابق محتواه. يجب أن يكون ${right}`, true);
  }
  return { problems, people: people.length, total: sum / 100 };
}

/** Puts right what has only one right answer. The people and what they are paid stay as they are. */
export function repairSif(rows) {
  const [titles, header, titles2, ...people] = rows.map((r) => [...r]);
  const h = Array.from({ length: 11 }, (_, i) => header[i] || "");
  const now = new Date();
  if (!/^\d{8}$/.test(h[1])) h[1] = `${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}`;
  h[2] = /^\d{1,4}$/.test(h[2]) ? h[2].padStart(4, "0") : `${pad2(now.getHours())}${pad2(now.getMinutes())}`;
  if (!h[3] && !h[4]) h[3] = h[0];
  if (h[3] && h[4]) h[4] = "";
  h[5] = bankOfIban(h[6]) || h[5].toUpperCase();
  h[6] = tight(h[6]);
  h[7] = h[7].replace("-", "");
  let sum = 0;
  const fixed = people.map((row, i) => {
    const r = Array.from({ length: Math.max(22, row.length) }, (_, k) => row[k] || "");
    r[0] = String(i + 1).padStart(6, "0");
    if (r[1] && r[2]) r[2] = "";
    r[4] = bankOfIban(r[5]) || r[4].toUpperCase();
    r[5] = /E\+/i.test(r[5]) ? r[5] : tight(r[5]);
    r[6] = (r[6][0] || "M").toUpperCase();
    if (!r[10]) r[10] = "0";
    for (const k of [8, 9, 11, 12, 15, 16, 17, 18]) if (r[k] !== "" ? isMoney(r[k]) : ![8, 9].includes(k)) r[k] = n(r[k]).toFixed(2);
    if ([9, 11, 12].every((k) => isMoney(r[k]))) {
      const net = n(r[9]) + n(r[11]) - n(r[12]);
      if (net >= 0) r[8] = net.toFixed(2);
    }
    if (!r[19]) r[19] = n(r[12]) ? "" : "0";
    sum += n(r[8]);
    return r;
  });
  h[8] = sum.toFixed(2);
  h[9] = String(people.length);
  return [titles.length >= 10 ? titles : headerTitles, h, titles2.length >= 20 ? titles2 : recordTitles, ...fixed];
}
