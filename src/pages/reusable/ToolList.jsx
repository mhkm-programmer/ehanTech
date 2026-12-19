import { Link } from "react-router-dom";
import { toolPages } from "../../data/tools";
import { t } from "../../i18n";

/** Every planning tool with a line about it, on the home and tools pages. */
const ToolList = () => (
  <ul className="border-b border-gray-200">
    {toolPages.slice(1).map((p) => (
      <li key={p.to} className="border-t border-gray-200">
        <Link to={p.to} className="group grid md:grid-cols-12 gap-2 md:gap-8 py-7 focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon">
          <span className="md:col-span-4 text-xl font-semibold text-maroon group-hover:underline underline-offset-4">{t(p.label)}</span>
          <span className="md:col-span-8 text-gray-600 leading-relaxed">{t(p.description)}</span>
        </Link>
      </li>
    ))}
  </ul>
);

export default ToolList;
