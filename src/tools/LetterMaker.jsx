import { useCallback, useEffect, useState } from "react";
import { DateField, PaperDesk, TextArea } from "./PaperDesk";
import { drawLetter, letterKinds, letterText } from "./letters";
import { SelectField, TextField, remember } from "./ui";
import { today } from "./dates";
import { isArabic, t } from "../i18n";

const LetterMaker = () => {
  const [l, setL] = useState(() => {
    const lang = isArabic ? "ar" : "en";
    return { kind: "job", lang, from: "", fromMore: "", to: "", toMore: "", date: today(), ...letterText("job", lang), ...remember.get("letter", {}) };
  });
  const set = (key) => (value) => setL((now) => ({ ...now, [key]: value }));
  /** A new kind or language brings its own words. */
  const start = (changes) => setL((now) => ({ ...now, ...changes, ...letterText(changes.kind || now.kind, changes.lang || now.lang) }));
  useEffect(() => remember.set("letter", l), [l]);
  const draw = useCallback((k) => drawLetter(l, k), [l]);
  const left = [l.subject, l.body].join(" ").match(/\[[^\]]+\]/g)?.length;

  return (
    <PaperDesk draw={draw} name="letter" title={l.subject || t(["Letter", "خطاب"])}>
      <div className="grid sm:grid-cols-2 gap-4">
        <SelectField label={["Kind of letter", "نوع الخطاب"]} value={l.kind} options={letterKinds} onChange={(kind) => start({ kind })} />
        <SelectField label={["Language", "اللغة"]} value={l.lang} options={[["en", "English"], ["ar", "العربية"]]} onChange={(lang) => start({ lang })} />
        <TextField label={["Your name", "اسمك"]} value={l.from} onChange={set("from")} />
        <DateField label={["Date", "التاريخ"]} value={l.date} onChange={set("date")} />
      </div>
      <TextArea label={["Your address, phone and email", "عنوانك وهاتفك وبريدك"]} rows={3} value={l.fromMore} onChange={set("fromMore")} />
      <TextField label={["To: name or department", "إلى: الاسم أو القسم"]} maxLength={90} value={l.to} onChange={set("to")} />
      <TextArea label={["Their company and address", "الشركة والعنوان"]} rows={2} value={l.toMore} onChange={set("toMore")} />
      <TextField label={["Subject", "الموضوع"]} maxLength={140} value={l.subject} onChange={set("subject")} />
      <TextField label={["Greeting", "التحية"]} value={l.hello} onChange={set("hello")} />
      <TextArea label={["Letter", "نص الخطاب"]} rows={12} maxLength={8000} value={l.body} onChange={set("body")} />
      {left > 0 && <p role="status" className="text-sm font-medium text-maroon">{t([`Replace the words in [brackets]: ${left} left.`, `استبدل الكلمات بين [الأقواس]: بقي ${left}.`])}</p>}
      <TextField label={["Closing", "الخاتمة"]} value={l.bye} onChange={set("bye")} />
    </PaperDesk>
  );
};

export default LetterMaker;
