import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FaCheck, FaDownload, FaEnvelope, FaShareAlt, FaTimes, FaWhatsapp } from "react-icons/fa";
import { site } from "../data/site";
import { t } from "../i18n";
import { canShare, toFiles, uploadFiles, uploadsOn } from "./orderPhotos";
import { orderSheet } from "./orderSheet";
import { download, plainButton, primaryButton, toBlob, whatsappLink } from "./ui";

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
 * A WhatsApp link can only carry text. With uploads on, the text carries a link to each
 * picture. Without them, the chat with us opens with the text, and coming back to the
 * page asks for the one tap that sends the pictures into that chat. On a computer the
 * order picture is already on the clipboard, ready to paste.
 */
const SendOrder = ({ number, message, pictures, check = () => true, subject, whatsappLabel, emailLabel }) => {
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState(null); // { files, text, way, copied }: pictures still to be sent
  const [ask, setAsk] = useState(false); // the reminder over the page
  const [saved, setSaved] = useState(false);
  const [sent, setSent] = useState(false);
  const sendButton = useRef(null);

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
    // On a phone, or with uploads, the tab opens on the tap itself, or browsers block it.
    // On a computer the page has to stay in front until the picture is on the clipboard.
    const early = way !== "email" && (uploadsOn || onPhone());
    const tab = early ? window.open("", "_blank") : null;
    setBusy(true);
    try {
      const list = await pictures();
      if (!list.length) { open(way, text, tab); return; }
      if (uploadsOn) {
        try {
          open(way, message(await uploadFiles(number, await toFiles(list))), tab);
          return;
        } catch {
          // No connection to the store: the customer sends the pictures instead.
        }
      }
      if (early) open(way, text, tab);
      const sheet = await orderSheet(number, text, list);
      const copied = !early && (await copyPicture(sheet));
      const files = await toFiles([{ canvas: sheet, name: `${number}-order` }, ...list]);
      setLeft({ files, text, way, copied });
      if (early) setAsk(true);
      else open(way, text);
    } finally {
      setBusy(false);
    }
  };

  const share = () =>
    navigator.share({ files: left.files, text: left.text }).then(() => { setLeft(null); setAsk(false); setSent(true); }, () => {});
  const save = () => {
    left.files.forEach((f) => download(f, f.name));
    setSaved(true);
  };
  const count = left?.files.length || 0;
  const shareable = left && canShare(left.files);
  const steps = !left ? null
    : shareable && onPhone()
      ? ["Press the button, choose WhatsApp, then Ehan Tech. Your design, photos and order details go together.", "اضغط الزر واختر واتساب ثم إيهان تيك. يُرسل التصميم والصور وتفاصيل الطلب معاً."]
      : left.copied
        ? ["Your order picture is copied. Click in the chat, press Ctrl + V (Cmd + V on a Mac) and send. It shows the design, the photos and the details.", "تم نسخ صورة طلبك. اضغط داخل المحادثة ثم Ctrl + V وأرسل. تظهر فيها التصميم والصور والتفاصيل."]
        : ["Save the pictures, then attach them in the same chat or email.", "احفظ الصور ثم أرفقها في المحادثة نفسها أو البريد."];

  const box = left && (
    <>
      <p className="text-lg font-bold text-ink">{t(["Last step: send your design and photos", "الخطوة الأخيرة: أرسل التصميم والصور"])}</p>
      <p className="leading-relaxed text-gray-700">{t(steps)}</p>
      <div className="grid sm:flex sm:flex-wrap gap-2">
        {shareable && (
          <button ref={ask ? sendButton : undefined} type="button" onClick={share} className={left.copied && !onPhone() ? plainButton : `${green} min-h-[52px] text-base`}>
            <FaShareAlt size={15} aria-hidden="true" /> {t([`Send ${count} pictures`, `أرسل الصور (${count})`])}
          </button>
        )}
        <button type="button" onClick={save} className={plainButton}>
          {saved ? <FaCheck size={13} aria-hidden="true" /> : <FaDownload size={13} aria-hidden="true" />} {saved ? t(["Saved to this device", "تم الحفظ على الجهاز"]) : t(["Save the pictures", "احفظ الصور"])}
        </button>
      </div>
    </>
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="grid sm:flex sm:flex-wrap gap-3">
        <button type="button" disabled={busy} onClick={() => send("whatsapp")} className={green}>
          <FaWhatsapp size={18} aria-hidden="true" /> {busy ? t(["Preparing your pictures…", "جارٍ تجهيز الصور…"]) : t(whatsappLabel)}
        </button>
        <button type="button" disabled={busy} onClick={() => send("email")} className={plainButton}>
          <FaEnvelope size={14} aria-hidden="true" /> {t(emailLabel)}
        </button>
      </div>
      {sent && <p role="status" className="font-semibold text-green-800">{t(["Thank you. We reply on WhatsApp with the price.", "شكراً لك. سنرد على واتساب بالسعر."])}</p>}
      {left && !ask && <div role="status" className="p-4 rounded-lg bg-amber-50 border border-amber-300 flex flex-col gap-3">{box}</div>}
      {left && ask && createPortal(
        <div className="fixed inset-0 z-[1100] bg-black/50 flex items-end sm:items-center justify-center" onClick={() => setAsk(false)}>
          <div role="dialog" aria-modal="true" aria-label={t(["Send your design and photos", "أرسل التصميم والصور"])} onClick={(e) => e.stopPropagation()} className="relative w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-lg p-5 pt-6 sm:p-7 flex flex-col gap-4 shadow-2xl">
            <button type="button" onClick={() => setAsk(false)} aria-label={t(["Close", "إغلاق"])} className="absolute end-2 top-2 w-11 h-11 flex items-center justify-center text-gray-500 hover:text-maroon"><FaTimes size={16} aria-hidden="true" /></button>
            {box}
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
};

export default SendOrder;
