import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FaDownload } from "react-icons/fa";
import PageTitle from "./reusable/PageTitle";
import { storedPicture } from "../tools/orderPhotos";
import { plainButton } from "../tools/ui";
import { t } from "../i18n";

/** The pictures of one order. Its link is in the customer's WhatsApp message; nothing else leads here. */
const OrderPictures = () => {
  const [query] = useSearchParams();
  const order = query.get("o") || "";
  const count = Math.min(Math.max(Number.parseInt(query.get("n"), 10) || 0, 0), 20);
  const [pictures, setPictures] = useState(null); // null while they load

  useEffect(() => {
    let live = true;
    setPictures(null);
    Promise.all(Array.from({ length: order ? count : 0 }, (_, i) => storedPicture(order, i).catch(() => null))).then((found) => live && setPictures(found));
    return () => { live = false; };
  }, [order, count]);

  const found = pictures?.filter(Boolean) || [];
  const lost = pictures ? pictures.length - found.length : 0;
  return (
    <section className="max-w-7xl mx-auto px-5 sm:px-8 py-10 md:py-16">
      <PageTitle title="Order pictures" />
      <h1 className="text-3xl sm:text-4xl font-bold text-ink tracking-tight">{t(["Order pictures", "صور الطلب"])}</h1>
      {order && <p className="mt-3 text-lg text-gray-600">{t(["Order", "الطلب"])} <bdi dir="ltr" className="font-semibold text-ink">{order.replace(/-[0-9a-f]{8}-[0-9a-f-]{27}$/, "")}</bdi></p>}
      <p role="status" className="mt-3 text-gray-700">
        {!pictures
          ? t(["Opening the pictures…", "جارٍ فتح الصور…"])
          : !found.length
            ? t(["No pictures were found for this link. Check that the whole link was copied, or ask the customer to send the pictures in the chat.", "لم نجد صوراً لهذا الرابط. تأكد من نسخ الرابط كاملاً أو اطلب من العميل إرسال الصور في المحادثة."])
            : lost > 0 && t([`${lost} of ${pictures.length} pictures could not be opened. Reload the page to try again.`, `تعذر فتح ${lost} من ${pictures.length} صور. أعد تحميل الصفحة للمحاولة.`])}
      </p>
      <ul className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {found.map((p, i) => (
          <li key={p.name + i} className="flex flex-col gap-3">
            <img src={p.src} alt={t([`Order picture ${i + 1}`, `صورة الطلب ${i + 1}`])} className="w-full aspect-square object-contain rounded bg-limestone" />
            <a href={p.src} download={p.name} className={plainButton}><FaDownload size={14} aria-hidden="true" /> {t([`Save picture ${i + 1}`, `احفظ الصورة ${i + 1}`])}</a>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default OrderPictures;
