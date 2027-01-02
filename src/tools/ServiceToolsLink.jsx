import { t } from "../i18n";

/** A thin strip above a service page's banner that leads to its tools. */
const ServiceToolsLink = ({ product }) => (
  <a href="#planner" className="block bg-limestone text-center text-sm font-semibold text-maroon px-5 py-2.5 underline-offset-4 hover:underline focus-visible:underline">
    {product
      ? t(["See it on your own photo and work out quantities", "شاهده على صورتك واحسب الكميات"])
      : t(["Work out quantities for this service", "احسب الكميات لهذه الخدمة"])}
  </a>
);

export default ServiceToolsLink;
