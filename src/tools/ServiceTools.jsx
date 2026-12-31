import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import ToolList from "../pages/reusable/ToolList";
import { normalizePath } from "../data/seo";
import { pageShops } from "../data/shop";
import { getBusinessPage } from "../data/businessList";
import { t } from "../i18n";

const ProductDesigner = lazy(() => import("./ProductDesigner"));
const Calculator = lazy(() => import("./Calculator"));
const RoomsPlanner = lazy(() => import("./RoomsPlanner"));
const OrderBuilder = lazy(() => import("./OrderBuilder"));
const ServiceRequest = lazy(() => import("./ServiceRequest"));

const textLink =
  "font-semibold text-maroon underline underline-offset-4 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon";

/** A thin strip above a service page's banner that leads to its tools. */
export const ServiceToolsLink = ({ product }) => (
  <a href="#planner" className="block bg-limestone text-center text-sm font-semibold text-maroon px-5 py-2.5 underline-offset-4 hover:underline focus-visible:underline">
    {product
      ? t(["See it on your own photo and work out quantities", "شاهده على صورتك واحسب الكميات"])
      : t(["Work out quantities for this service", "احسب الكميات لهذه الخدمة"])}
  </a>
);

/**
 * The tools at the end of every service page. `tools` is the page's entry in
 * src/data/tools.js: [calculator, product, style]. They load only when the
 * visitor comes near them, so they never slow the page down.
 */
const ServiceTools = ({ tools: [calculator, product, style], related }) => {
  const { pathname, search, hash } = useLocation();
  const shopKeys = pageShops[normalizePath(pathname)];
  // Furniture is made to order: its quote request comes after the designer.
  const madeToOrder = shopKeys?.[0] === "furniture";
  // A menu link to a product (?item=…#order) opens the order form straight away.
  const group = getBusinessPage(normalizePath(pathname))?.group;
  const wantsOrder = !!shopKeys && (hash === "#order" || new URLSearchParams(search).has("item"));
  const [near, setNear] = useState(wantsOrder);
  const ref = useRef(null);
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: "600px" });
    watcher.observe(ref.current);
    return () => watcher.disconnect();
  }, []);
  useEffect(() => {
    if (!wantsOrder) return;
    setNear(true);
    setOpen("order");
    // After the page has opened at the top, move down to the order form.
    const timer = setTimeout(() => document.getElementById("order")?.scrollIntoView({ behavior: "smooth", block: "start" }), 250);
    return () => clearTimeout(timer);
  }, [wantsOrder, search, hash]);

  const intro = (text) => <p className="mb-6 text-gray-600 leading-relaxed max-w-2xl">{t(text)}</p>;
  // Each tool is a tab, so a page shows one at a time instead of a long stack.
  const panels = [];
  const order = shopKeys && [
    "order",
    madeToOrder ? ["Get a quote", "عرض سعر"] : ["Order", "اطلب"],
    <div key="order" id="order" className="scroll-mt-28">
      {intro(madeToOrder
        ? ["Choose the piece, the material, doors, drawers, handles and finish, and send it. We reply with a price, or visit to measure.", "اختر القطعة والخامة والأبواب والأدراج والمقابض والتشطيب ثم أرسلها، وسنرد عليك بالسعر أو نزورك للقياس."]
        : group === "government" ? ["Choose the paper you need, answer the questions and send it on WhatsApp. We reply with the list of papers and our charge. Do not send passwords, card numbers or SMS codes.", "اختر المعاملة وأجب عن الأسئلة وأرسلها على واتساب، وسنرد بقائمة الأوراق وأجرتنا. لا ترسل كلمات المرور أو أرقام البطاقات أو رموز الرسائل."]
        : group ? ["Choose the service, tell us a little about your business and send it on WhatsApp. We reply with questions, a price and a date.", "اختر الخدمة وأخبرنا قليلاً عن نشاطك وأرسلها على واتساب، وسنرد بالأسئلة والسعر والموعد."]
        : ["Choose what you need, add your name, logo or photos, and send it on WhatsApp. We reply with the price and when it is ready.", "اختر ما تحتاجه وأضف اسمك أو شعارك أو صورك وأرسله على واتساب، وسنرد بالسعر وموعد التجهيز."])}
      <div className="min-h-[420px]">{near && <Suspense fallback={null}><OrderBuilder shopKeys={shopKeys} /></Suspense>}</div>
    </div>,
  ];
  if (order && !madeToOrder) panels.push(order);
  const request = !shopKeys && [
    "request",
    ["Ask for this service", "اطلب هذه الخدمة"],
    <div key="request">
      {intro(["Tell us what you need and add photos. The sheet fills in as you type, and the same details and photos come to us on WhatsApp.", "أخبرنا بما تحتاجه وأضف الصور. تمتلئ الورقة أثناء الكتابة وتصلنا التفاصيل والصور نفسها على واتساب."])}
      <div className="min-h-[420px]">{near && <Suspense fallback={null}><ServiceRequest /></Suspense>}</div>
    </div>,
  ];
  if (request && !product) panels.push(request);
  if (product)
    panels.push([
      "design",
      ["See it on your photo", "شاهده على صورتك"],
      <div key="design">
        {intro(["Upload a photo, choose the style, size and colour. Open the 3D view to see it from every side.", "ارفع صورة واختر النوع والمقاس واللون، وافتح العرض ثلاثي الأبعاد لتراه من كل الجهات."])}
        <div data-still className="min-h-[480px]">{near && <Suspense fallback={null}><ProductDesigner product={product} style={style} /></Suspense>}</div>
        <p className="mt-6"><Link to="/design-your-product-qatar" className={textLink}>{t(["Design another product", "صمم منتجاً آخر"])}</Link> <Link to="/3d-model-maker-qatar" className={`${textLink} ms-6`}>{t(["Build your own in 3D", "صمم قطعتك بثلاثة أبعاد"])}</Link></p>
      </div>,
    ]);
  if (order && madeToOrder) panels.push(order);
  if (request && product) panels.push(request);
  if (!(shopKeys && calculator === "order"))
    panels.push([
      "calculate",
      ["Calculator", "الحاسبة"],
      <div key="calculate">
        {intro(["Enter your sizes to see quantities straight away, then send them to us for a quote.", "أدخل المقاسات لعرض الكميات فوراً، ثم أرسلها إلينا للحصول على عرض سعر."])}
        <div className="min-h-[360px]">{near && <Suspense fallback={null}>{calculator === "rooms" ? <RoomsPlanner /> : <Calculator name={calculator} />}</Suspense>}</div>
        <p className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
          <Link to="/measuring-tools-qatar" className={textLink}>{t(["Measure from a photo", "قِس من صورة"])}</Link>
          <Link to="/floor-plan-drawing-qatar" className={textLink}>{t(["Draw a floor plan", "ارسم مخططاً"])}</Link>
        </p>
      </div>,
    ]);
  if (related)
    panels.push([
      "free",
      ["Free tools", "أدوات مجانية"],
      <div key="free">
        {intro(["Make it here, then print it or send it. Or visit us and we will do it for you.", "أنشئها هنا ثم اطبعها أو أرسلها، أو زرنا وسنقوم بها نيابة عنك."])}
        <ToolList only={related} />
      </div>,
    ]);
  const [open, setOpen] = useState(wantsOrder && shopKeys ? "order" : null);
  const shown = panels.find(([k]) => k === open) || panels[0];

  return (
    <section id="planner" ref={ref} className="bg-limestone/40 py-12 md:py-20 scroll-mt-28">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <h2 className="text-2xl sm:text-4xl font-bold text-ink tracking-tight">
          {t(group ? ["Send your request", "أرسل طلبك"] : shopKeys ? ["Order, design and plan", "اطلب وصمّم وخطط"] : ["Plan it and get a price", "خطط واحصل على السعر"])}
        </h2>
        {panels.length > 1 && (
          <div role="tablist" aria-label={t(["Tools", "الأدوات"])} className="mt-5 mb-6 -mx-5 px-5 sm:mx-0 sm:px-0 flex gap-2 relative overflow-x-auto no-scrollbar">
            {panels.map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={shown[0] === key}
                onClick={() => { setOpen(key); setNear(true); }}
                className={`shrink-0 min-h-[44px] px-4 rounded-full border text-sm font-semibold transition-colors ${shown[0] === key ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-700 hover:border-maroon hover:text-maroon"}`}
              >
                {t(label)}
              </button>
            ))}
          </div>
        )}
        <div role="tabpanel" className={panels.length > 1 ? "" : "mt-6"}>{shown?.[2]}</div>
      </div>
    </section>
  );
};

export default ServiceTools;
