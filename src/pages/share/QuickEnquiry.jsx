import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaCheck, FaEnvelope, FaFacebookF, FaLink, FaLinkedinIn, FaPinterestP, FaTelegramPlane, FaTwitter, FaWhatsapp } from "react-icons/fa";
import { site } from "../../data/site";
import { normalizePath } from "../../data/seo";
import { getPageMedia } from "../../data/media";
import { getLocalSeo, lang, pathIn, t } from "../../i18n";
import { mailLink, sendMail } from "./contact";

// Above the footer of every page: ask us about what is on the page, by WhatsApp or by email,
// without leaving it; and buttons to pass the page on.

const field = "mt-1.5 w-full min-h-[48px] px-3.5 bg-white border border-gray-300 rounded-md text-ink placeholder:text-gray-400 focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20";
const button = "inline-flex items-center justify-center gap-2.5 min-h-[50px] px-6 rounded-md font-semibold disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
/** Pages that have a form of their own, or where asking would be in the way. */
const without = new Set(["/contact", "/get-quotation-qatar", "/order-pictures", "/privacy-policy", "/terms"]);

const copy = (text) => navigator.clipboard.writeText(text);

/** Passes the page on. The last button gives a ready link for someone's own website. */
const ShareRow = ({ url, title, picture }) => {
  const [done, setDone] = useState("");
  const [u, x] = [encodeURIComponent(url), encodeURIComponent(title)];
  const places = [
    ["WhatsApp", FaWhatsapp, `https://wa.me/?text=${x}%0A${u}`], ["Facebook", FaFacebookF, `https://www.facebook.com/sharer/sharer.php?u=${u}`], ["X", FaTwitter, `https://twitter.com/intent/tweet?text=${x}&url=${u}`],
    ["LinkedIn", FaLinkedinIn, `https://www.linkedin.com/sharing/share-offsite/?url=${u}`], ["Telegram", FaTelegramPlane, `https://t.me/share/url?url=${u}&text=${x}`], ["Pinterest", FaPinterestP, `https://pinterest.com/pin/create/button/?url=${u}&media=${encodeURIComponent(picture)}&description=${x}`],
    [t(["Email", "البريد"]), FaEnvelope, `mailto:?subject=${x}&body=${u}`],
  ];
  const take = (kind, text) => copy(text).then(() => { setDone(kind); setTimeout(() => setDone(""), 2200); }, () => {});
  const small = "min-h-[44px] px-3.5 inline-flex items-center gap-2 rounded-md border border-gray-300 bg-white text-sm font-semibold text-ink hover:border-maroon hover:text-maroon focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <h3 className="me-2 font-semibold text-ink">{t(["Share this page", "شارك هذه الصفحة"])}</h3>
      {places.map(([name, Icon, href]) => (
        <a key={name} href={href} {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })} aria-label={t([`Share on ${name}`, `شارك عبر ${name}`])} title={name} className="w-11 h-11 grid place-items-center rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-maroon hover:border-maroon hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon"><Icon size={16} aria-hidden="true" /></a>
      ))}
      <button type="button" onClick={() => take("link", url)} className={small}>{done === "link" ? <FaCheck size={13} aria-hidden="true" /> : <FaLink size={13} aria-hidden="true" />} {done === "link" ? t(["Copied", "تم النسخ"]) : t(["Copy link", "انسخ الرابط"])}</button>
      <button type="button" onClick={() => take("html", `<a href="${url}">${title.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</a>`)} className={small}>{done === "html" ? t(["Copied", "تم النسخ"]) : t(["Copy link for your website", "انسخ رابطاً لموقعك"])}</button>
    </div>
  );
};

const QuickEnquiry = () => {
  const path = normalizePath(useLocation().pathname);
  const [form, setForm] = useState({ name: "", reach: "", need: "" });
  const [status, setStatus] = useState("idle"); // idle, sending, sent, failed, opened
  const [missing, setMissing] = useState(false);
  // Pages without words of their own in seo.js, such as the ready designs, are named by their tab.
  const [tab, setTab] = useState("");
  useEffect(() => { const job = setTimeout(() => setTab(document.title.split(" | ")[0]), 400); return () => clearTimeout(job); }, []);
  const title = getLocalSeo(path)?.title || tab || site.shortName;
  const url = `${site.url}${pathIn(lang, path)}`;
  const set = (key) => (e) => { setForm({ ...form, [key]: e.target.value }); setMissing(false); };
  const about = path === "/" ? "" : title;
  const message = [
    t(["Hello Ehan Tech,", "مرحباً إيهان تيك،"]),
    form.need.trim() || t([`I would like to know more about: ${about}`, `أرغب في معرفة المزيد عن: ${about}`]),
    form.name.trim() && `${t(["Name", "الاسم"])}: ${form.name.trim()}`,
    form.reach.trim() && `${t(["Phone or email", "الهاتف أو البريد"])}: ${form.reach.trim()}`,
    `${t(["Page", "الصفحة"])}: ${url}`,
  ].filter(Boolean).join("\n");
  const subject = about ? t([`Enquiry: ${about}`, `استفسار: ${about}`]) : t(["Enquiry from the website", "استفسار من الموقع"]);

  const email = async (e) => {
    e.preventDefault();
    // Without a way to reply there is no use in sending it.
    if (!form.reach.trim() || !form.need.trim()) { setMissing(true); return; }
    setStatus("sending");
    try {
      const reach = form.reach.trim();
      await sendMail({ name: form.name.trim() || t(["Website visitor", "زائر الموقع"]), email: reach.includes("@") ? reach : site.email, message });
      setStatus("sent");
      setForm({ name: "", reach: "", need: "" });
    } catch {
      setStatus("failed");
    }
  };

  if (path === "/order-pictures") return null;
  return (
    <section aria-label={t(["Ask us and share", "اسألنا وشارك"])} className="bg-limestone border-t border-gray-200 -mb-16 md:-mb-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 md:py-16">
        {!without.has(path) && (
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-14 pb-10 mb-8 border-b border-gray-300">
            <div className="lg:col-span-5">
              <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">{t(["Ask us now", "اسألنا الآن"])}</h2>
              <p className="mt-3 text-lg text-gray-700 leading-relaxed">{about ? t([`Tell us what you need for ${about}. Send it on WhatsApp or by email from here.`, `أخبرنا بما تحتاجه بخصوص ${about}، وأرسله من هنا على واتساب أو بالبريد.`]) : t(["Tell us what you need. Send it on WhatsApp or by email from here.", "أخبرنا بما تحتاجه، وأرسله من هنا على واتساب أو بالبريد."])}</p>
              <p className="mt-4 text-gray-700">
                <a href={`tel:${site.phone}`} className="font-semibold text-maroon hover:underline"><bdi dir="ltr">{site.phoneDisplay}</bdi></a><br />
                <a href={mailLink(subject, message)} className="font-semibold text-maroon hover:underline break-all">{site.email}</a><br />
                <Link to="/get-quotation-qatar" className="font-semibold text-maroon hover:underline">{t(["Make a full quotation", "أنشئ عرض سعر كاملاً"])}</Link>
              </p>
            </div>
            <form onSubmit={email} noValidate className="lg:col-span-7 flex flex-col gap-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="text-sm font-medium text-gray-700">{t(["Your name", "اسمك"])}<input type="text" autoComplete="name" maxLength={80} value={form.name} onChange={set("name")} className={field} /></label>
                <label className="text-sm font-medium text-gray-700">{t(["Phone or email", "الهاتف أو البريد الإلكتروني"])}<input type="text" dir="auto" autoComplete="tel" maxLength={100} value={form.reach} onChange={set("reach")} aria-invalid={missing && !form.reach.trim()} className={field} /></label>
              </div>
              <label className="text-sm font-medium text-gray-700">{t(["What do you need?", "ما الذي تحتاجه؟"])}<textarea rows={3} dir="auto" maxLength={1500} value={form.need} onChange={set("need")} aria-invalid={missing && !form.need.trim()} placeholder={t(["Type of work, sizes, place and when", "نوع العمل والمقاسات والمكان والموعد"])} className={`${field} py-3`} /></label>
              <div className="flex flex-col sm:flex-row gap-3">
                <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className={`${button} bg-[#157A3C] text-white hover:bg-[#11642F] focus-visible:outline-[#157A3C]`}><FaWhatsapp size={20} aria-hidden="true" /> {t(["Send on WhatsApp", "أرسل على واتساب"])}</a>
                <button type="submit" disabled={status === "sending"} className={`${button} bg-maroon text-white hover:bg-maroon-deep focus-visible:outline-maroon`}><FaEnvelope size={16} aria-hidden="true" /> {status === "sending" ? t(["Sending…", "جارٍ الإرسال…"]) : t(["Send by email", "أرسل بالبريد"])}</button>
              </div>
              <p role="status" className={`font-medium ${status === "failed" || missing ? "text-red-700" : "text-green-800"}`}>
                {missing && t(["Please write what you need and a phone number or email, so we can reply.", "يرجى كتابة ما تحتاجه ورقم هاتف أو بريد لنتمكن من الرد."])}
                {!missing && status === "sent" && t(["Sent. We will reply soon.", "تم الإرسال. سنرد عليك قريباً."])}
                {!missing && status === "failed" && <>{t(["It was not sent.", "لم يتم الإرسال."])} <a href={mailLink(subject, message)} className="underline">{t(["Open it in your mail app instead", "افتحه في تطبيق البريد لديك"])}</a></>}
              </p>
            </form>
          </div>
        )}
        <ShareRow url={url} title={`${title} | ${t([site.shortName, "إيهان تيك"])}`} picture={getPageMedia(path).share} />
      </div>
    </section>
  );
};

export default QuickEnquiry;
