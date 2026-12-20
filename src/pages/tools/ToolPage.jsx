import { lazy, useState } from "react";
import { useLocation } from "react-router-dom";
import PageTitle from "../reusable/PageTitle";
import PageHero from "../reusable/PageHero";
import ContactCta from "../reusable/ContactCta";
import ToolList from "../reusable/ToolList";
import { getToolPage } from "../../data/tools";
import { normalizePath } from "../../data/seo";
import { calculators } from "../../tools/calculators";
import { SelectField } from "../../tools/ui";
import { t } from "../../i18n";

const ProductDesigner = lazy(() => import("../../tools/ProductDesigner"));
const RoomsPlanner = lazy(() => import("../../tools/RoomsPlanner"));
const Calculator = lazy(() => import("../../tools/Calculator"));
const DrawingPad = lazy(() => import("../../tools/DrawingPad"));
const GetQuotation = lazy(() => import("../../tools/GetQuotation"));
const DocumentMaker = lazy(() => import("../../tools/DocumentMaker"));
const CvMaker = lazy(() => import("../../tools/CvMaker"));
const LetterMaker = lazy(() => import("../../tools/LetterMaker"));
const PassportPhoto = lazy(() => import("../../tools/PassportPhoto"));
const BackgroundRemover = lazy(() => import("../../tools/BackgroundRemover"));
const ImageTools = lazy(() => import("../../tools/ImageTools"));
const part = (name) => lazy(() => import("../../tools/MeasuringTools").then((m) => ({ default: m[name] })));
const PhotoMeasure = part("PhotoMeasure");
const ScreenRuler = part("ScreenRuler");
const ScaleConverter = part("ScaleConverter");
const UnitConverter = part("UnitConverter");

const Calculators = () => {
  const [name, setName] = useState("paint");
  return (
    <div className="space-y-12">
      <RoomsPlanner />
      <div>
        <div className="max-w-sm mb-6">
          <SelectField
            label={["Choose a calculator", "اختر الحاسبة"]}
            value={name}
            options={Object.entries(calculators).map(([key, c]) => [key, c.title])}
            onChange={setName}
          />
        </div>
        <Calculator key={name} name={name} />
      </div>
    </div>
  );
};

const Measuring = () => (
  <div className="space-y-8">
    <PhotoMeasure />
    <ScreenRuler />
    <ScaleConverter />
    <UnitConverter />
  </div>
);

const content = {
  "/tools": ToolList,
  "/design-your-product-qatar": () => <ProductDesigner />,
  "/material-calculator-qatar": Calculators,
  "/measuring-tools-qatar": Measuring,
  "/floor-plan-drawing-qatar": DrawingPad,
  "/get-quotation-qatar": GetQuotation,
  "/quotation-invoice-receipt-maker-qatar": DocumentMaker,
  "/cv-maker-qatar": CvMaker,
  "/letter-maker-qatar": LetterMaker,
  "/passport-photo-maker-qatar": PassportPhoto,
  "/background-remover-qatar": BackgroundRemover,
  "/image-resize-pdf-tools-qatar": ImageTools,
};

const ToolPage = () => {
  const path = normalizePath(useLocation().pathname);
  const page = getToolPage(path);
  const Tool = content[path];

  return (
    <>
      <PageTitle />
      <PageHero title={page.title} subtitle={page.description} />
      <section className="py-16 md:py-20">
        <h2 className="sr-only">{t(page.label)}</h2>
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Tool />
        </div>
      </section>
      {page.steps && (
        <section className="bg-limestone py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <h2 className="text-3xl font-bold text-ink tracking-tight">{t(["How to use it", "طريقة الاستخدام"])}</h2>
            <ol className="mt-8 grid md:grid-cols-3 gap-8 list-decimal list-inside marker:text-maroon marker:font-bold">
              {page.steps.map((step) => (
                <li key={step[0]} className="text-lg text-gray-700 leading-relaxed">{t(step)}</li>
              ))}
            </ol>
          </div>
        </section>
      )}
      <ContactCta />
    </>
  );
};

export default ToolPage;
