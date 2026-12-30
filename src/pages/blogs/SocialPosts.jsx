import { useState } from "react";
import { FaCheck, FaCopy } from "react-icons/fa";
import { site } from "../../data/site";
import { isArabic, lang, pathIn, t } from "../../i18n";

const tag = (text) => `#${text.replace(/&/g, " ").replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_|_$/g, "")}`;

/** Ready words to post about a guide, for each kind of platform. */
const SocialPosts = ({ article, name, parts }) => {
  const [done, setDone] = useState("");
  const url = `${site.url}${pathIn(lang, `/blog/${article.slug}`)}`;
  const tags = [tag(name), t(["#Qatar", "#قطر"]), t(["#Doha", "#الدوحة"]), t(["#EhanTech", "#إيهان_تيك"])];
  const [title, summary] = [t(article.title), t(article.summary)];
  const points = parts.map((p) => `• ${t(p.heading)}`).join("\n");
  const posts = [
    [["Facebook and LinkedIn", "فيسبوك ولينكدإن"], `${title}\n\n${summary}\n\n${points}\n\n${t(["Read the full guide", "اقرأ الدليل كاملاً"])}: ${url}\n\n${tags.join(" ")}`],
    [["Instagram and TikTok", "إنستغرام وتيك توك"], `${title}\n\n${points}\n\n${t(["Full guide on our website", "الدليل كاملاً في موقعنا"])}: ${site.url.replace(/^https?:\/\//, "")}\n${t(["Ask us on WhatsApp", "اسألنا على واتساب"])}: ${site.phoneDisplay}\n\n${tags.join(" ")}`],
    [["X and WhatsApp", "إكس وواتساب"], `${title}\n${url}\n${tags.slice(0, 3).join(" ")}`],
    [["Google Business Profile", "ملف جوجل التجاري"], `${title}. ${summary} ${t(["Call or WhatsApp", "اتصل أو راسلنا على واتساب"])} ${site.phoneDisplay}. ${url}`],
  ];
  const copy = async (key, text) => { try { await navigator.clipboard.writeText(text); setDone(key); setTimeout(() => setDone(""), 2000); } catch { setDone(""); } };
  return (
    <details className="mt-14 border border-gray-300 rounded-md">
      <summary className="px-5 min-h-[56px] flex items-center cursor-pointer font-semibold text-ink">{t(["Share it: ready posts for each platform", "شاركه: منشورات جاهزة لكل منصة"])}</summary>
      <div className="px-5 pb-5 grid sm:grid-cols-2 gap-5">
        {posts.map(([label, text]) => (
          <div key={label[0]} className="flex flex-col">
            <label className="text-sm font-semibold text-gray-700">{t(label)}<textarea readOnly rows={6} dir={isArabic ? "rtl" : "ltr"} value={text} onFocus={(e) => e.target.select()} className="mt-1.5 w-full p-3 text-sm font-normal text-gray-700 bg-limestone border border-gray-200 rounded-md resize-y" /></label>
            <button type="button" onClick={() => copy(label[0], text)} className="mt-2 self-start min-h-[44px] px-4 inline-flex items-center gap-2 rounded-md border border-gray-300 bg-white font-semibold text-ink hover:border-maroon hover:text-maroon">{done === label[0] ? <FaCheck size={13} aria-hidden="true" /> : <FaCopy size={13} aria-hidden="true" />} {done === label[0] ? t(["Copied", "تم النسخ"]) : t(["Copy", "نسخ"])}</button>
          </div>
        ))}
      </div>
    </details>
  );
};

export default SocialPosts;
