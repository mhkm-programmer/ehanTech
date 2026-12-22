import { useState } from "react";
import { FaDownload, FaEnvelope, FaShareAlt, FaWhatsapp } from "react-icons/fa";
import { site } from "../data/site";
import { t } from "../i18n";
import { canShare, toFiles, uploadFiles, uploadsOn } from "./orderPhotos";
import { download, plainButton, primaryButton, whatsappLink } from "./ui";

const photoWord = (n) => t([`${n} photo${n > 1 ? "s" : ""}`, `الصور (${n})`]);

/**
 * WhatsApp and email buttons that also get the customer's photos to us.
 *   message(links)  the text to send; links is a list of photo addresses, or null
 *   pictures()      [{ canvas, name }] to go with it; an empty list sends text only
 *   check()         false stops the sending, e.g. when the name is missing
 */
const SendOrder = ({ number, message, pictures, check = () => true, subject, whatsappLabel, emailLabel }) => {
  const [busy, setBusy] = useState(false);
  const [files, setFiles] = useState(null); // photos still to be sent, after the text
  const [saved, setSaved] = useState(false);

  const open = (way, text, tab) => {
    const link = way === "email" ? `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}` : whatsappLink(text);
    if (way === "email") window.location.href = link;
    else if (tab) tab.location.href = link;
    else window.open(link, "_blank", "noopener");
  };

  const send = async (way) => {
    if (!check()) return;
    const list = pictures();
    setFiles(null);
    setSaved(false);
    if (!list.length) { open(way, message(null)); return; }
    if (!uploadsOn) {
      // The order opens at once; the photos wait here for one more tap.
      open(way, message(null));
      setFiles(await toFiles(list));
      return;
    }
    // The tab has to open on the click itself, or browsers block it.
    const tab = way === "email" ? null : window.open("", "_blank");
    if (tab) tab.opener = null;
    setBusy(true);
    const ready = await toFiles(list);
    try {
      open(way, message(await uploadFiles(number, ready)), tab);
    } catch {
      open(way, message(null), tab);
      setFiles(ready);
    } finally {
      setBusy(false);
    }
  };

  const share = () => navigator.share({ files }).then(() => setFiles(null), () => {});
  const save = () => {
    files.forEach((f) => download(f, f.name));
    setSaved(true);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="grid sm:flex sm:flex-wrap gap-3">
        <button type="button" disabled={busy} onClick={() => send("whatsapp")} className={`${primaryButton} !bg-[#1DA851] hover:!bg-[#178f45]`}>
          <FaWhatsapp size={18} aria-hidden="true" /> {busy ? t(["Sending your photos…", "جارٍ إرسال الصور…"]) : t(whatsappLabel)}
        </button>
        <button type="button" disabled={busy} onClick={() => send("email")} className={plainButton}>
          <FaEnvelope size={14} aria-hidden="true" /> {t(emailLabel)}
        </button>
      </div>
      {files && (
        <div role="status" className="p-4 rounded-lg bg-amber-50 border border-amber-300 text-amber-950 flex flex-col gap-3">
          <p className="font-semibold">{t([`One more step: send your ${photoWord(files.length)}`, `خطوة أخيرة: أرسل ${photoWord(files.length)}`])}</p>
          <p className="text-sm leading-relaxed">
            {canShare(files)
              ? t(["Send the order text first. Then come back, press the button and choose the same chat or email.", "أرسل نص الطلب أولاً، ثم ارجع واضغط الزر واختر المحادثة نفسها أو البريد."])
              : t(["Send the order text first. Then save the photos and attach them in the same chat or email.", "أرسل نص الطلب أولاً، ثم احفظ الصور وأرفقها في المحادثة نفسها أو البريد."])}
          </p>
          <div className="flex flex-wrap gap-2">
            {canShare(files) && (
              <button type="button" onClick={share} className={primaryButton}>
                <FaShareAlt size={14} aria-hidden="true" /> {t([`Send ${photoWord(files.length)}`, `أرسل ${photoWord(files.length)}`])}
              </button>
            )}
            <button type="button" onClick={save} className={plainButton}>
              <FaDownload size={13} aria-hidden="true" /> {saved ? t(["Saved to this device", "تم الحفظ على الجهاز"]) : t(["Save photos", "احفظ الصور"])}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SendOrder;
