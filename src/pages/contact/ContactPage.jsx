import { useState } from "react";
import { Link } from "react-router-dom";
import { FaWhatsapp, FaPhoneAlt, FaEnvelope, FaMapMarkerAlt, FaClock, FaGlobe } from "react-icons/fa";
import PageTitle from "../reusable/PageTitle";
import PageHero from "../reusable/PageHero";
import OfficeMap from "../reusable/OfficeMap";
import Phone from "../reusable/Phone";
import { sendMail } from "../share/contact";
import { mainServices } from "../../data/navigation";
import { site } from "../../data/site";
import { t } from "../../i18n";

const empty = { name: "", email: "", phone: "", service: "", message: "" };
const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Souq Al Haraz, Najma, Doha, Qatar")}`;

const field =
  "mt-2 w-full px-4 py-3 bg-white border border-gray-300 rounded-md text-ink placeholder:text-gray-400 focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20";

const quick = "min-h-[52px] px-6 inline-flex items-center justify-center gap-2.5 rounded-md border border-maroon text-maroon font-semibold hover:bg-maroon hover:text-white";

const ContactPage = () => {
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState("idle"); // idle | sending | sent | failed

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  // The phone number and the service travel inside the message, in the customer's language.
  const letter = () => [form.service, form.message, form.phone && t([`Phone: ${form.phone}`, `الهاتف: ${form.phone}`])].filter(Boolean).join("\n");
  const chat = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent([t(["Hello Ehan Tech", "مرحباً إيهان تيك"]) + (form.name && `, ${form.name}`), letter()].filter(Boolean).join("\n"))}`;

  const onSubmit = (e) => {
    e.preventDefault();
    setStatus("sending");
    sendMail({ ...form, message: letter() })
      .then(() => {
        setStatus("sent");
        setForm(empty);
      })
      .catch(() => setStatus("failed"));
  };

  const details = [
    { icon: FaPhoneAlt, label: ["Phone", "الهاتف"], value: <Phone />, href: `tel:${site.phone}` },
    { icon: FaWhatsapp, label: ["WhatsApp", "واتساب"], value: <Phone />, href: `https://wa.me/${site.whatsapp}` },
    { icon: FaEnvelope, label: ["Email", "البريد الإلكتروني"], value: site.email, href: `mailto:${site.email}` },
    { icon: FaGlobe, label: ["Website", "الموقع الإلكتروني"], value: <bdi dir="ltr">{site.domain}</bdi>, href: site.url },
    {
      icon: FaMapMarkerAlt,
      label: ["Office", "المكتب"],
      value: `${t(site.address.street)}${t([", Doha, Qatar", "، الدوحة، قطر"])}`,
      href: directions,
    },
    {
      icon: FaClock,
      label: ["Opening hours", "ساعات العمل"],
      value: <>{t(site.hours)}<br />{t(site.friday)}<br />{t(site.whatsappHours)}</>,
    },
  ];

  return (
    <>
      <PageTitle />
      <PageHero
        title={["Contact us", "اتصل بنا"]}
        subtitle={[
          "WhatsApp is the quickest. You can also call, write, or visit us in Souq Al Haraz, Najma, Doha.",
          "واتساب هو الأسرع، ويمكنك أيضاً الاتصال أو الكتابة أو زيارتنا في سوق الحراج بمنطقة نجمة في الدوحة.",
        ]}
      />

      <section aria-label={t(["Quick contact", "تواصل سريع"])} className="border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-5 grid grid-cols-2 sm:flex gap-3">
          <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer" className="min-h-[52px] px-3 sm:px-6 inline-flex items-center justify-center gap-2.5 rounded-md bg-[#157A3C] text-white font-semibold hover:bg-[#11642F]"><FaWhatsapp size={20} aria-hidden="true" /> {t(["WhatsApp us", "راسلنا عبر واتساب"])}</a>
          <a href={directions} target="_blank" rel="noopener noreferrer" className={quick}><FaMapMarkerAlt size={16} aria-hidden="true" /> {t(["Directions", "الاتجاهات"])}</a>
        </div>
      </section>

      <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-14">
          <div className="lg:col-span-5">
            <h2 className="text-3xl font-bold text-ink tracking-tight">{t(["Reach us directly", "تواصل معنا مباشرة"])}</h2>
            <dl className="mt-8 border-b border-gray-200">
              {details.map(({ icon: Icon, label, value, href }) => (
                <div key={label[0]} className="flex gap-4 py-5 border-t border-gray-200">
                  <Icon size={17} className="text-maroon mt-1 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <dt className="text-sm text-gray-500">{t(label)}</dt>
                    <dd className="mt-1 font-medium text-ink break-words">
                      {href ? (
                        <a
                          href={href}
                          {...(href.startsWith("https") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                          className="hover:text-maroon focus-visible:text-maroon underline decoration-gray-300 underline-offset-4"
                        >
                          {value}
                        </a>
                      ) : (
                        value
                      )}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-7 bg-limestone rounded p-6 sm:p-10">
            <h2 className="text-3xl font-bold text-ink tracking-tight">{t(["Send a message", "أرسل رسالة"])}</h2>
            <p className="mt-3 text-gray-600">
              {t(["Tell us about the job and we will reply within 24 hours.", "أخبرنا عن العمل المطلوب وسنرد خلال 24 ساعة."])}
            </p>

            <p className="mt-2 text-gray-600">
              {t(["Need a price?", "تحتاج إلى سعر؟"])}{" "}
              <Link to="/get-quotation-qatar" className="font-semibold text-maroon underline underline-offset-4 hover:no-underline">{t(["Make a quotation now", "أنشئ عرض سعر الآن"])}</Link>
            </p>

            <form onSubmit={onSubmit} className="mt-8 space-y-6">
              <div className="grid sm:grid-cols-2 gap-6">
                <label className="block font-medium text-ink">
                  {t(["Full name", "الاسم الكامل"])}
                  <input type="text" name="name" autoComplete="name" required value={form.name} onChange={onChange} className={field} />
                </label>
                <label className="block font-medium text-ink">
                  {t(["Email address", "البريد الإلكتروني"])}
                  <input type="email" name="email" autoComplete="email" required value={form.email} onChange={onChange} className={field} />
                </label>
              </div>
              <div className="grid sm:grid-cols-2 gap-6">
                <label className="block font-medium text-ink">
                  {t(["Phone or WhatsApp number", "رقم الهاتف أو واتساب"])}
                  <input type="tel" name="phone" autoComplete="tel" dir="ltr" value={form.phone} onChange={onChange} className={field} />
                </label>
                <label className="block font-medium text-ink">
                  {t(["Service", "الخدمة"])}
                  <select name="service" value={form.service} onChange={onChange} className={field}>
                    <option value="">{t(["Choose, or leave empty", "اختر أو اتركه فارغاً"])}</option>
                    {mainServices.map(({ to, label }) => <option key={to} value={t(label)}>{t(label)}</option>)}
                    <option value={t(["Something else", "شيء آخر"])}>{t(["Something else", "شيء آخر"])}</option>
                  </select>
                </label>
              </div>
              <label className="block font-medium text-ink">
                {t(["What do you need?", "ما الذي تحتاجه؟"])}
                <textarea
                  name="message"
                  rows={6}
                  required
                  value={form.message}
                  onChange={onChange}
                  placeholder={t(["Type of work, location and when you need it", "نوع العمل والموقع والموعد المطلوب"])}
                  className={field}
                />
              </label>
              <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={status === "sending"}
                className="w-full sm:w-auto bg-maroon text-white px-8 py-3.5 rounded-md font-semibold hover:bg-maroon-deep disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon transition-colors"
              >
                {status === "sending" ? t(["Sending...", "جارٍ الإرسال..."]) : t(["Send message", "إرسال الرسالة"])}
              </button>
              <a href={chat} target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto min-h-[52px] px-6 inline-flex items-center justify-center gap-2.5 rounded-md border border-[#157A3C] bg-white text-[#157A3C] font-semibold hover:bg-[#157A3C] hover:text-white"><FaWhatsapp size={19} aria-hidden="true" /> {t(["Send it on WhatsApp", "أرسلها عبر واتساب"])}</a>
              </div>
              <p role="status" className={`font-medium ${status === "failed" ? "text-red-700" : "text-green-700"}`}>
                {status === "sent" && t(["Message sent. We will reply within 24 hours.", "تم إرسال الرسالة. سنرد خلال 24 ساعة."])}
                {status === "failed" && (
                  <>
                    {t(["The message was not sent. Please call us on", "لم يتم إرسال الرسالة. يرجى الاتصال بنا على"])} <Phone />
                  </>
                )}
              </p>
            </form>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <OfficeMap className="h-[420px]" />
      </div>
    </>
  );
};

export default ContactPage;
