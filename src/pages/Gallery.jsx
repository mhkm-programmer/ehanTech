import { useEffect, useState } from "react";
import Modal from "react-modal";
import { FaChevronLeft, FaChevronRight, FaTimes } from "react-icons/fa";
import PageTitle from "./reusable/PageTitle";
import PageHero from "./reusable/PageHero";
import FilterBar from "./reusable/FilterBar";
import ContactCta from "./reusable/ContactCta";
import { gallery, galleryCategories } from "../data/gallery";
import { dir, isArabic, t } from "../i18n";

Modal.setAppElement("#root");

const control =
  "w-11 h-11 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white transition-colors";

const Gallery = () => {
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState(null); // index in `shown`, or null
  const shown = gallery.filter((p) => filter === "all" || p.category === filter);
  const count = shown.length;
  const current = open === null ? null : shown[open];
  const step = (n) => setOpen((i) => (i + n + count) % count);

  // Arrow keys follow the reading direction.
  useEffect(() => {
    if (open === null) return;
    const onKey = (e) => {
      const forward = isArabic ? "ArrowLeft" : "ArrowRight";
      const back = isArabic ? "ArrowRight" : "ArrowLeft";
      if (e.key === forward) setOpen((i) => (i + 1) % count);
      if (e.key === back) setOpen((i) => (i - 1 + count) % count);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, count]);

  return (
    <>
      <PageTitle />
      <PageHero
        title={["Photo gallery", "معرض الصور"]}
        subtitle={[
          "Majlis seating, curtains, kitchens, feature walls, doors and office furniture from our own jobs.",
          "مجالس وستائر ومطابخ وديكور جدران وأبواب وأثاث مكتبي من أعمالنا.",
        ]}
      />

      <section className="py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h2 className="text-3xl sm:text-4xl font-bold text-ink tracking-tight">{t(["Browse by type of work", "تصفح حسب نوع العمل"])}</h2>
          <div className="mt-8">
            <FilterBar options={galleryCategories} value={filter} onChange={setFilter} label={["Filter photos", "تصفية الصور"]} />
          </div>
          <p className="mt-4 text-sm text-gray-500" aria-live="polite">
            {t([`${count} photos`, `عدد الصور: ${count}`])}
          </p>

          <ul className="mt-8 grid grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-8">
            {shown.map((p, i) => (
              <li key={p.src}>
                <button
                  type="button"
                  onClick={() => setOpen(i)}
                  className="group block w-full text-start focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-maroon rounded"
                >
                  <span className="block overflow-hidden rounded bg-limestone aspect-[4/3]">
                    <img
                      src={p.src}
                      alt=""
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                    />
                  </span>
                  <span className="block mt-3 text-sm sm:text-base font-medium text-ink">{t(p.caption)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ContactCta title={["Want something similar?", "هل تريد تصميماً مشابهاً؟"]} />

      <Modal
        isOpen={current !== null}
        onRequestClose={() => setOpen(null)}
        contentLabel={t(["Photo viewer", "عارض الصور"])}
        className="absolute inset-0 flex flex-col outline-none"
        overlayClassName="fixed inset-0 z-[1100] bg-black/90"
      >
        {current && (
          <div dir={dir} className="flex flex-col h-full text-white" onClick={(e) => e.target === e.currentTarget && setOpen(null)}>
            <div className="flex items-center justify-between p-4">
              <bdi dir="ltr" className="text-sm text-white/70">{open + 1} / {count}</bdi>
              <button type="button" onClick={() => setOpen(null)} aria-label={t(["Close", "إغلاق"])} className={control}>
                <FaTimes size={18} />
              </button>
            </div>
            <div className="flex-1 min-h-0 flex items-center justify-between gap-3 px-3 sm:px-6">
              <button type="button" onClick={() => step(-1)} aria-label={t(["Previous photo", "الصورة السابقة"])} className={`${control} shrink-0`}>
                <FaChevronLeft size={16} className="rtl:rotate-180" />
              </button>
              <img src={current.src} alt={t(current.caption)} className="max-h-full min-w-0 max-w-full object-contain rounded" />
              <button type="button" onClick={() => step(1)} aria-label={t(["Next photo", "الصورة التالية"])} className={`${control} shrink-0`}>
                <FaChevronRight size={16} className="rtl:rotate-180" />
              </button>
            </div>
            <p className="p-5 text-center">{t(current.caption)}</p>
          </div>
        )}
      </Modal>
    </>
  );
};

export default Gallery;
