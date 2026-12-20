import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import ToolList from "../pages/reusable/ToolList";
import { t } from "../i18n";

const ProductDesigner = lazy(() => import("./ProductDesigner"));
const Calculator = lazy(() => import("./Calculator"));
const RoomsPlanner = lazy(() => import("./RoomsPlanner"));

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
  const [near, setNear] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: "600px" });
    watcher.observe(ref.current);
    return () => watcher.disconnect();
  }, []);

  return (
    <section id="planner" ref={ref} className="py-20 md:py-24 scroll-mt-28">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-16">
        {related && (
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold text-ink tracking-tight">{t(["Do it yourself, free", "أنجزها بنفسك مجاناً"])}</h2>
            <p className="mt-4 mb-8 text-lg text-gray-600 leading-relaxed max-w-2xl">
              {t(["Make it here, then print it or send it. Or visit us and we will do it for you.", "أنشئها هنا ثم اطبعها أو أرسلها، أو زرنا وسنقوم بها نيابة عنك."])}
            </p>
            <ToolList only={related} />
          </div>
        )}
        {product && (
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold text-ink tracking-tight">
              {t(["See it before you order", "شاهده قبل أن تطلب"])}
            </h2>
            <p className="mt-4 mb-8 text-lg text-gray-600 leading-relaxed max-w-2xl">
              {t(["Upload a photo, choose the style, size and colour, and add anything else you need. Open the 3D view to see it from every side.", "ارفع صورة ثم اختر النوع والمقاس واللون وأضف ما تحتاجه. افتح العرض ثلاثي الأبعاد لتشاهده من كل الجهات."])}
            </p>
            <div className="min-h-[560px]">
              {near && <Suspense fallback={null}><ProductDesigner product={product} style={style} /></Suspense>}
            </div>
            <p className="mt-6">
              <Link to="/design-your-product-qatar" className={textLink}>{t(["Design another product", "صمم منتجاً آخر"])}</Link>
            </p>
          </div>
        )}
        <div>
          <h2 className="text-3xl sm:text-4xl font-bold text-ink tracking-tight">
            {t(["Work out what you need", "احسب ما تحتاجه"])}
          </h2>
          <p className="mt-4 mb-8 text-lg text-gray-600 leading-relaxed max-w-2xl">
            {t(["Enter your sizes to see quantities straight away, then send them to us for a quote.", "أدخل المقاسات لعرض الكميات فوراً، ثم أرسلها إلينا للحصول على عرض سعر."])}
          </p>
          <div className="min-h-[420px]">
            {near && (
              <Suspense fallback={null}>
                {calculator === "rooms" ? <RoomsPlanner /> : <Calculator name={calculator} />}
              </Suspense>
            )}
          </div>
          <p className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
            <Link to="/measuring-tools-qatar" className={textLink}>{t(["Measure from a photo", "قِس من صورة"])}</Link>
            <Link to="/floor-plan-drawing-qatar" className={textLink}>{t(["Draw a floor plan", "ارسم مخططاً"])}</Link>
          </p>
        </div>
      </div>
    </section>
  );
};

export default ServiceTools;
