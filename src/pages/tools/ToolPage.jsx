import { lazy, useState } from "react";
import { useLocation } from "react-router-dom";
import { FaChevronDown } from "react-icons/fa";
import PageTitle from "../reusable/PageTitle";
import PageHero from "../reusable/PageHero";
import NextSteps from "./NextSteps";
import ServiceLine from "./ServiceLine";
import StudioPage, { isStudio } from "./StudioPage";
import ToolList from "../reusable/ToolList";
import { getToolPage } from "../../data/tools";
import { normalizePath } from "../../data/paths";
import { calculators } from "../../tools/calculators";
import { SelectField } from "../../tools/ui";
import { t } from "../../i18n";

const ProductDesigner = lazy(() => import("../../tools/ProductDesigner"));
const RoomsPlanner = lazy(() => import("../../tools/RoomsPlanner"));
const Calculator = lazy(() => import("../../tools/Calculator"));
const DrawingPad = lazy(() => import("../../tools/DrawingPad"));
const PhotoRedesign = lazy(() => import("../../tools/PhotoRedesign"));
const ColourFinder = lazy(() => import("../../tools/ColourFinder"));
const WorkPlanner = lazy(() => import("../../tools/WorkPlanner"));
const GetQuotation = lazy(() => import("../../tools/GetQuotation"));
const DocumentMaker = lazy(() => import("../../tools/DocumentMaker"));
const CvMaker = lazy(() => import("../../tools/CvMaker"));
const LetterMaker = lazy(() => import("../../tools/LetterMaker"));
const ChequeWriter = lazy(() => import("../../tools/ChequeWriter"));
const PassportPhoto = lazy(() => import("../../tools/PassportPhoto"));
const BackgroundRemover = lazy(() => import("../../tools/BackgroundRemover"));
const ImageTools = lazy(() => import("../../tools/ImageTools"));
const ImageLab = lazy(() => import("../../tools/ImageLab"));
const SalaryTools = lazy(() => import("../../tools/SalaryTools"));
const TextTools = lazy(() => import("../../tools/TextTools"));
const PhotoRestore = lazy(() => import("../../tools/PhotoRestore"));
const FileConverter = lazy(() => import("../../tools/FileConverter"));
const AdsTools = lazy(() => import("../../tools/AdsTools"));
const CampaignManager = lazy(() => import("../../tools/CampaignManager"));
const OrderBuilder = lazy(() => import("../../tools/OrderBuilder"));
const PrintQuote = () => <OrderBuilder shopKeys={["printing", "photo"]} quote />;
const LanguageTools = lazy(() => import("../../tools/LanguageTools"));
const ModelMaker = lazy(() => import("../../tools/ModelMaker"));
const HomeDesigner = lazy(() => import("../../tools/HomeDesigner"));
const PdfEditor = lazy(() => import("../../tools/PdfEditor"));
const DailyTools = lazy(() => import("../../tools/DailyTools"));
const WriterTools = lazy(() => import("../../tools/WriterTools"));
const QatarMap = lazy(() => import("../../tools/QatarMap"));
const AddressFinder = lazy(() => import("../../tools/AddressFinder"));
const JobsFinder = lazy(() => import("../../tools/JobsFinder"));
const FormsFinder = lazy(() => import("../../tools/FormsFinder"));
const FreeHelp = lazy(() => import("./FreeHelp"));
const ImportantNumbers = lazy(() => import("../../tools/ImportantNumbers"));
const RenewalReminders = lazy(() => import("../../tools/RenewalReminders"));
const CurrencyConverter = lazy(() => import("../../tools/CurrencyConverter"));
const NewInQatar = lazy(() => import("../../tools/NewInQatar"));
const EmbassyFinder = lazy(() => import("../../tools/EmbassyFinder"));
const HomeCheck = lazy(() => import("../../tools/HomeCheck"));
const part = (name) => lazy(() => import("../../tools/MeasuringTools").then((m) => ({ default: m[name] })));
const CameraMeasure = lazy(() => import("../../tools/CameraMeasure"));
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
    <CameraMeasure />
    <PhotoMeasure />
    <ScreenRuler />
    <ScaleConverter />
    <UnitConverter />
  </div>
);

const content = {
  "/tools": ToolList,
  "/design-your-product-qatar": () => { const wanted = new URLSearchParams(window.location.search); return <ProductDesigner product={wanted.get("product") || undefined} style={wanted.get("style") || undefined} />; },
  "/3d-model-maker-qatar": ModelMaker,
  "/home-design-3d-qatar": HomeDesigner,
  "/pdf-editor-qatar": PdfEditor,
  "/material-calculator-qatar": Calculators,
  "/measuring-tools-qatar": Measuring,
  "/floor-plan-drawing-qatar": DrawingPad,
  "/redesign-photo-qatar": PhotoRedesign,
  "/colour-finder-qatar": ColourFinder,
  "/work-schedule-planner-qatar": WorkPlanner,
  "/get-quotation-qatar": GetQuotation,
  "/quotation-invoice-receipt-maker-qatar": DocumentMaker,
  "/cv-maker-qatar": CvMaker,
  "/letter-maker-qatar": LetterMaker,
  "/cheque-writer-qatar": ChequeWriter,
  "/passport-photo-maker-qatar": PassportPhoto,
  "/background-remover-qatar": BackgroundRemover,
  "/image-tools-qatar": ImageLab,
  "/image-resize-pdf-tools-qatar": ImageTools,
  "/salary-slip-wps-qatar": SalaryTools,
  "/text-qr-barcode-tools-qatar": TextTools,
  "/photo-restoration-qatar": PhotoRestore,
  "/print-design-quotation-qatar": PrintQuote,
  "/social-media-ads-maker-qatar": AdsTools,
  "/social-media-ads-manager-qatar": CampaignManager,
  "/pdf-word-converter-qatar": FileConverter,
  "/language-converter-qatar": LanguageTools,
  "/daily-calculators-qatar": DailyTools,
  "/text-avatar-maker-qatar": WriterTools,
  "/qatar-map-places-visited": QatarMap,
  "/address-finder-qatar": AddressFinder,
  "/jobs-careers-qatar": JobsFinder,
  "/embassies-visas-qatar": EmbassyFinder,
  "/official-forms-links-qatar": FormsFinder,
  "/free-help-qatar": FreeHelp,
  "/important-numbers-qatar": ImportantNumbers,
  "/renewal-reminders-qatar": RenewalReminders,
  "/currency-converter-qatar": CurrencyConverter,
  "/new-in-qatar-checklist": NewInQatar,
  "/home-check-qatar": HomeCheck,
};

const ToolPage = () => {
  const { pathname, search, key } = useLocation();
  const path = normalizePath(pathname);
  const page = getToolPage(path);
  const Tool = content[path];

  // A link to another ready design opens it clean, also when this tool is open already.
  const tool = <Tool key={/[?&](design|home|product)=/.test(search) ? key : path} />;
  if (isStudio(path)) return (
    <>
      <PageTitle />
      <StudioPage key={path} page={page}>{tool}</StudioPage>
      <NextSteps tool={page} />
    </>
  );
  // These pages have their own top, with the search in it.
  if (path === "/jobs-careers-qatar" || path === "/embassies-visas-qatar") return (
    <>
      <PageTitle />
      {tool}
      <NextSteps tool={page} />
    </>
  );
  return (
    <>
      <PageTitle />
      <PageHero slim title={page.title} subtitle={page.description} />
      <ServiceLine tool={page} />
      <section className="py-6 md:py-14">
        <h2 className="sr-only">{t(page.label)}</h2>
        <div data-still className="max-w-7xl mx-auto px-5 sm:px-8">
          {tool}
        </div>
      </section>
      <NextSteps tool={page} />
      {page.steps && (
        <div className="max-w-7xl mx-auto px-5 sm:px-8 pb-8 md:pb-14">
          <details className="group border-y border-gray-200">
            <summary className="min-h-[56px] flex items-center justify-between gap-4 cursor-pointer list-none text-lg font-bold text-ink">{t(["How to use it", "طريقة الاستخدام"])} <FaChevronDown size={13} aria-hidden="true" className="transition-transform group-open:rotate-180" /></summary>
            <ol className="pb-6 grid md:grid-cols-3 gap-3 md:gap-8 list-decimal list-inside marker:text-maroon marker:font-bold">
              {page.steps.map((step) => <li key={step[0]} className="text-gray-700 leading-relaxed">{t(step)}</li>)}
            </ol>
          </details>
        </div>
      )}
    </>
  );
};

export default ToolPage;
