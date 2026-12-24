import { useCallback, useEffect, useState } from "react";
import { FaCamera, FaTrash } from "react-icons/fa";
import { DateField, Entries, PaperDesk, TextArea, Wide, usePicture } from "./PaperDesk";
import { blankCv, cvStyles, drawCv, exampleCv } from "./cv";
import { Section, Swatches } from "./controls";
import { FileButton, SelectField, TextField, photoError, photoToCanvas, plainButton, remember } from "./ui";
import { isArabic, t } from "../i18n";

const colors = [["#8A1538", ["Maroon", "عنابي"]], ["#24405E", ["Navy", "كحلي"]], ["#2F5D50", ["Green", "أخضر"]], ["#3B3A40", ["Charcoal", "فحمي"]], ["#7A5230", ["Brown", "بني"]]];

const CvMaker = () => {
  const [cv, setCv] = useState(() => ({ ...blankCv, lang: isArabic ? "ar" : "en", ...remember.get("cv", {}) }));
  const [problem, setProblem] = useState(false);
  const photo = usePicture(cv.photo);
  const set = (key) => (value) => setCv((now) => ({ ...now, [key]: value }));
  useEffect(() => remember.set("cv", cv), [cv]);

  const draw = useCallback((k) => drawCv(cv, photo, k), [cv, photo]);
  const addPhoto = async (file) => {
    try {
      set("photo")((await photoToCanvas(file, 600)).toDataURL("image/jpeg", 0.9));
      setProblem(false);
    } catch {
      setProblem(true);
    }
  };
  const field = (key, label, maxLength) => <TextField label={label} value={cv[key]} maxLength={maxLength} onChange={set(key)} />;

  return (
    <PaperDesk draw={draw} name={`CV-${(cv.name || "my").trim().replace(/[^\p{L}\p{N}]+/gu, "-")}`} title={cv.name ? `CV ${cv.name}` : "CV"}>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => setCv({ ...exampleCv, style: cv.style, color: cv.color })} className={plainButton}>{t(["Show an example", "عرض مثال"])}</button>
        <button type="button" onClick={() => setCv({ ...blankCv, lang: cv.lang, style: cv.style, color: cv.color })} className={plainButton}>{t(["Clear all", "مسح الكل"])}</button>
      </div>
      <Section title={["Design", "التصميم"]} open>
        <div className="grid sm:grid-cols-2 gap-4">
          <SelectField label={["Layout", "الشكل"]} value={cv.style} options={cvStyles} onChange={set("style")} />
          <SelectField label={["Language of the CV", "لغة السيرة الذاتية"]} value={cv.lang} options={[["en", "English"], ["ar", "العربية"]]} onChange={set("lang")} />
        </div>
        {cv.style !== "plain" && <Swatches label={["Colour", "اللون"]} colors={colors} value={cv.color} onChange={set("color")} />}
      </Section>
      <Section title={["You", "بياناتك"]} open>
        <div className="flex flex-wrap items-center gap-3">
          {cv.photo && <img src={cv.photo} alt="" className="w-16 h-20 object-cover rounded-sm" />}
          <FileButton onFile={addPhoto}><FaCamera size={15} aria-hidden="true" /> {cv.photo ? t(["Change the photo", "تغيير الصورة"]) : t(["Add your photo", "أضف صورتك"])}</FileButton>
          {cv.photo && <button type="button" onClick={() => set("photo")("")} className={plainButton}><FaTrash size={13} aria-hidden="true" /> {t(["Remove", "إزالة"])}</button>}
          {problem && <p role="alert" className="text-red-700">{t(photoError)}</p>}
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          {field("name", ["Full name", "الاسم الكامل"])}
          {field("role", ["Job you want", "الوظيفة المطلوبة"])}
          {field("phone", ["Phone", "الهاتف"])}
          {field("email", ["Email", "البريد الإلكتروني"], 80)}
          {field("place", ["Where you live", "مكان الإقامة"], 80)}
          {field("nationality", ["Nationality", "الجنسية"])}
          <DateField label={["Date of birth, if you want it shown", "تاريخ الميلاد (اختياري)"]} value={cv.birth} onChange={set("birth")} />
          {field("visa", ["Visa status", "حالة الإقامة"])}
          {field("licence", ["Driving licence", "رخصة القيادة"])}
        </div>
        <TextArea label={["Profile", "نبذة"]} hint={["Two or three sentences about your work.", "جملتان أو ثلاث عن عملك."]} value={cv.profile} onChange={set("profile")} />
      </Section>
      <Section title={["Work experience", "الخبرة العملية"]} open>
        <Entries items={cv.work} onChange={set("work")} blank={blankCv.work[0]} add={["Add a job", "أضف وظيفة"]} name={["Job", "الوظيفة"]}>
          {(job, change) => (
            <>
              <TextField label={["Job title", "المسمى الوظيفي"]} value={job.role} onChange={(role) => change({ role })} />
              <TextField label={["Company", "الشركة"]} value={job.company} onChange={(company) => change({ company })} />
              <TextField label={["City", "المدينة"]} value={job.place} onChange={(place) => change({ place })} />
              <TextField label={["From and to", "من وإلى"]} value={job.dates} maxLength={30} onChange={(dates) => change({ dates })} />
              <Wide><TextArea label={["What you did, one point on each line", "مهامك، نقطة في كل سطر"]} value={job.text} onChange={(text) => change({ text })} /></Wide>
            </>
          )}
        </Entries>
      </Section>
      <Section title={["Education", "المؤهلات العلمية"]}>
        <Entries items={cv.study} onChange={set("study")} blank={blankCv.study[0]} add={["Add a course", "أضف مؤهلاً"]} name={["Course", "المؤهل"]}>
          {(s, change) => (
            <>
              <TextField label={["Course or certificate", "الشهادة"]} value={s.course} maxLength={90} onChange={(course) => change({ course })} />
              <TextField label={["School", "الجهة التعليمية"]} value={s.school} maxLength={90} onChange={(school) => change({ school })} />
              <TextField label={["Year", "السنة"]} value={s.dates} maxLength={30} onChange={(dates) => change({ dates })} />
            </>
          )}
        </Entries>
      </Section>
      <Section title={["Skills, languages and more", "المهارات واللغات وغيرها"]}>
        <TextArea label={["Skills, one on each line", "المهارات، واحدة في كل سطر"]} value={cv.skills} onChange={set("skills")} />
        <TextArea label={["Languages, one on each line", "اللغات، واحدة في كل سطر"]} rows={3} value={cv.languages} onChange={set("languages")} />
        <TextArea label={["Anything else", "أي معلومات أخرى"]} rows={3} value={cv.more} onChange={set("more")} />
      </Section>
    </PaperDesk>
  );
};

export default CvMaker;
