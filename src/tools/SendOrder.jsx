import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FaCheck, FaDownload, FaEnvelope, FaTimes, FaWhatsapp } from "react-icons/fa";
import { site } from "../data/site";
import { t } from "../i18n";
import { canShare, toFiles, uploadFiles, uploadsReady } from "./orderPhotos";
import { orderSheet } from "./orderSheet";
import { download, plainButton, primaryButton, remember, toBlob, whatsappLink } from "./ui";

const green = `${primaryButton} !bg-[#1DA851] hover:!bg-[#178f45]`;
const onPhone = () => window.matchMedia("(pointer: coarse)").matches;

/** Puts a picture on the clipboard, so it can be pasted into WhatsApp Web. */
const copyPicture = async (canvas) => {
  if (!navigator.clipboard?.write || typeof ClipboardItem === "undefined") return false;
  try {
    await navigator.clipboard.write([new ClipboardItem({ "image/png": toBlob(canvas) })]);
    return true;
  } catch {
    return false;
  }
};

/**
 * WhatsApp and email buttons that also get the customer's pictures to us.
 *   message(links)  the text to send; links is a list of photo addresses, or null
 *   pictures()      [{ canvas, name }] to go with it, now or as a promise; an empty list sends text only
 *   check()         false stops the sending, e.g. when the name is missing
 *
 * A WhatsApp link can only carry text. Where pictures can be stored, the text carries a
 * link to them, so one tap sends everything. Otherwise a phone shares the order and its
 * pictures together; WhatsApp lists us to share with only once there is a chat, so a new
 * customer sends the order text first and the pictures after it. On a computer the order picture, which has all the details,
 * is already on the clipboard, ready to paste.
 *
 * `className` gives a single WhatsApp button for a toolbar, without the email one.
 */
const SendOrder = ({ number, message, pictures, check = () => true, subject, whatsappLabel, emailLabel, className }) => {
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState(null); // { files, text, way, copied }: pictures still to be sent
  const [ask, setAsk] = useState(false); // the reminder over the page
  const [saved, setSaved] = useState(false);
  const [sent, setSent] = useState(false);
  const [chatted, setChatted] = useState(false); // our chat was opened for this order
  const [store, setStore] = useState(false); // pictures can go with the message as a link
  const place = useRef(null);
  const sendButton = useRef(null);

  useEffect(() => {
    let here = true;
    uploadsReady().then((yes) => { if (here) setStore(yes); });
    return () => { here = false; };
  }, []);
  // Coming back from WhatsApp brings up the reminder, wherever the page was left.
  useEffect(() => {
    if (!left) return undefined;
    const back = () => { if (document.visibilityState === "visible") setAsk(true); };
    document.addEventListener("visibilitychange", back);
    window.addEventListener("focus", back);
    return () => {
      document.removeEventListener("visibilitychange", back);
      window.removeEventListener("focus", back);
    };
  }, [left]);
  useEffect(() => {
    if (!ask) return undefined;
    sendButton.current?.focus();
    const close = (e) => { if (e.key === "Escape") setAsk(false); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [ask]);

  const open = (way, text, tab) => {
    const link = way === "email" ? `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}` : whatsappLink(text);
    if (way === "email") { window.location.href = link; return; }
    const page = tab || window.open("", "_blank");
    // Some browsers refuse a new tab after a short wait; then this one goes there.
    if (!page) { window.location.href = link; return; }
    page.opener = null;
    page.location.href = link;
  };

  const send = async (way) => {
    if (!check()) return;
    const text = message(null);
    setLeft(null);
    setAsk(false);
    setSaved(false);
    setSent(false);
    setChatted(false);
    const phone = onPhone();
    // With uploads the tab opens on the tap itself, or browsers block it. Without them the
    // page has to stay in front until the pictures are ready.
    const tab = way !== "email" && store ? window.open("", "_blank") : null;
    setBusy(true);
    try {
      const list = await pictures();
      if (!list.length) { open(way, text, tab); return; }
      if (store) {
        try {
          open(way, message(await uploadFiles(number, await toFiles(list))), tab);
          return;
        } catch {
          // No connection to the store: the customer sends the pictures instead.
        }
      }
      if (tab) open(way, text, tab);
      const sheet = await orderSheet(number, text, list.slice(0, 9)); // of a long book only the first pages
      const copied = !phone && (await copyPicture(sheet));
      const files = await toFiles([{ canvas: sheet, name: `${number}-order` }, ...list]);
      setChatted(!!tab);
      // A phone that has our chat already sends order and pictures straight away, together.
      if (phone && way !== "email" && !tab && remember.get("our-chat", false) && canShare(files)) {
        try { await navigator.share({ files, text }); setSent(true); return; } catch { /* closed, or too late after the tap: the steps follow */ }
      }
      setLeft({ files, text, way, copied, phone, inChat: !!tab });
      if (tab || phone) setAsk(true);
      if (!tab && (way === "email" || !phone)) open(way, text);
    } finally {
      setBusy(false);
    }
  };

  // After a failed upload the order text is in the chat already, so it is not sent twice.
  const share = () =>
    navigator.share({ files: left.files, text: left.inChat || chatted ? number : left.text }).then(() => { setLeft(null); setAsk(false); setSent(true); }, () => {});
  const save = () => {
    left.files.forEach((f) => download(f, f.name));
    setSaved(true);
  };
  const count = left?.files.length || 0;
  const shareable = left && canShare(left.files);
  const steps = !left ? null
    : left.copied
        ? ["Your order picture is copied. Click in the chat, press Ctrl + V (Cmd + V on a Mac) and send. It shows the design, the photos and the details.", "تم نسخ صورة طلبك. اضغط داخل المحادثة ثم Ctrl + V وأرسل. تظهر فيها التصميم والصور والتفاصيل."]
        : ["Save the pictures, then attach them in the same chat or email.", "احفظ الصور ثم أرفقها في المحادثة نفسها أو البريد."];

  // A phone sends in two steps. A customer who has our chat from an earlier order can skip the first.
  const known = chatted || remember.get("our-chat", false);
  const openChat = () => { setChatted(true); remember.set("our-chat", true); };
  const step = "flex gap-3 items-start";
  const mark = (done) => `shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold ${done ? "bg-green-700 text-white" : "bg-maroon text-white"}`;
  const wide = "w-full min-h-[52px] text-base justify-center";

  const box = left && (left.phone && left.way !== "email" ? (
    <>
      <p className="text-lg font-bold text-ink pe-10">{t(["Send your order with its pictures", "أرسل طلبك مع الصور"])}</p>
      <ol className="flex flex-col gap-5">
        <li className={step}>
          <span className={mark(known)} aria-hidden="true">{known ? <FaCheck size={13} /> : 1}</span>
          <div className="flex-1 flex flex-col gap-2">
            <p className="leading-relaxed text-gray-700">{known ? t(["You have our chat already.", "محادثتنا موجودة لديك."]) : t(["First time only: open our chat and send your order. Then come back here for the pictures.", "للمرة الأولى فقط: افتح محادثتنا وأرسل طلبك، ثم ارجع إلى هنا لإرسال الصور."])}</p>
            <a ref={ask && !known ? sendButton : undefined} href={whatsappLink(left.inChat ? left.text : `${left.text}\n\n${t(["I am sending the pictures now.", "سأرسل الصور الآن."])}`)} target="_blank" rel="noopener noreferrer" onClick={openChat} className={known ? plainButton : `${green} ${wide}`}>
              <FaWhatsapp size={18} aria-hidden="true" /> {t(["Open chat with Ehan Tech", "افتح المحادثة مع إيهان تيك"])}
            </a>
          </div>
        </li>
        <li className={step}>
          <span className={mark(false)} aria-hidden="true">2</span>
          <div className="flex-1 flex flex-col gap-2">
            <p className="leading-relaxed text-gray-700">
              {shareable
                ? t(["Send the order and the pictures together: choose WhatsApp, then Ehan Tech.", "أرسل الطلب والصور معاً: اختر واتساب ثم إيهان تيك."])
                : t(["Save the pictures, then attach them in the same chat.", "احفظ الصور ثم أرفقها في المحادثة نفسها."])}
            </p>
            {shareable && (
              <button ref={ask && known ? sendButton : undefined} type="button" onClick={share} className={`${green} ${wide}`}>
                <FaWhatsapp size={18} aria-hidden="true" /> {t([`Send order and ${count} pictures`, `أرسل الطلب والصور (${count})`])}
              </button>
            )}
            <button type="button" onClick={save} className={plainButton}>
              {saved ? <FaCheck size={13} aria-hidden="true" /> : <FaDownload size={13} aria-hidden="true" />} {saved ? t(["Saved to this device", "تم الحفظ على الجهاز"]) : t(["Save the pictures", "احفظ الصور"])}
            </button>
          </div>
        </li>
      </ol>
    </>
  ) : (
    <>
      <p className="text-lg font-bold text-ink">{t(["Last step: send your design and photos", "الخطوة الأخيرة: أرسل التصميم والصور"])}</p>
      <p className="leading-relaxed text-gray-700">{t(steps)}</p>
      <div className="grid sm:flex sm:flex-wrap gap-2">
        {shareable && (
          <button ref={ask ? sendButton : undefined} type="button" onClick={share} className={left.copied ? plainButton : `${green} min-h-[52px] text-base`}>
            <FaWhatsapp size={18} aria-hidden="true" /> {t([`Send ${count} pictures`, `أرسل الصور (${count})`])}
          </button>
        )}
        <button type="button" onClick={save} className={plainButton}>
          {saved ? <FaCheck size={13} aria-hidden="true" /> : <FaDownload size={13} aria-hidden="true" />} {saved ? t(["Saved to this device", "تم الحفظ على الجهاز"]) : t(["Save the pictures", "احفظ الصور"])}
        </button>
      </div>
    </>
  ));

  return (
    <div ref={place} className={className ? "contents" : "flex flex-col gap-4"}>
      {className ? (
        <button type="button" disabled={busy} onClick={() => send("whatsapp")} className={className}>
          <FaWhatsapp size={18} aria-hidden="true" /> {busy ? t(["Preparing your pictures…", "جارٍ تجهيز الصور…"]) : t(whatsappLabel)}
        </button>
      ) : <div className="grid sm:flex sm:flex-wrap gap-3">
        <button type="button" disabled={busy} onClick={() => send("whatsapp")} className={green}>
          <FaWhatsapp size={18} aria-hidden="true" /> {busy ? t(["Preparing your pictures…", "جارٍ تجهيز الصور…"]) : t(whatsappLabel)}
        </button>
        <button type="button" disabled={busy} onClick={() => send("email")} className={plainButton}>
          <FaEnvelope size={14} aria-hidden="true" /> {t(emailLabel)}
        </button>
      </div>}
      {sent && <p role="status" className="font-semibold text-green-800">{t(["Thank you. We reply on WhatsApp with the price.", "شكراً لك. سنرد على واتساب بالسعر."])}</p>}
      {left && !ask && !className && <div role="status" className="p-4 rounded-lg bg-amber-50 border border-amber-300 flex flex-col gap-3">{box}</div>}
      {left && ask && createPortal(
        <div className="fixed inset-0 z-[1100] bg-black/50 flex items-end sm:items-center justify-center" onClick={() => setAsk(false)}>
          <div role="dialog" aria-modal="true" aria-label={t(["Send your design and photos", "أرسل التصميم والصور"])} onClick={(e) => e.stopPropagation()} className="relative w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-lg p-5 pt-6 sm:p-7 flex flex-col gap-4 shadow-2xl">
            <button type="button" onClick={() => setAsk(false)} aria-label={t(["Close", "إغلاق"])} className="absolute end-2 top-2 w-11 h-11 flex items-center justify-center text-gray-500 hover:text-maroon"><FaTimes size={16} aria-hidden="true" /></button>
            {box}
          </div>
        </div>,
        // Inside a full-screen preview the reminder has to belong to it, or it would sit underneath.
        place.current?.closest("dialog") || document.body,
      )}
    </div>
  );
};

export default SendOrder;
