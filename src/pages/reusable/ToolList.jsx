import { Link } from "react-router-dom";
import { toolMenu } from "../../data/light";
import { toolAt } from "../../data/trail";
import { t } from "../../i18n";

/** Tools with a line about each: all of them, or `only` the addresses given. */
const ToolList = ({ only }) => (
  <ul className="border-b border-gray-200">
    {(only ? only.map(toolAt) : toolMenu.slice(1)).map((p) => (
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
