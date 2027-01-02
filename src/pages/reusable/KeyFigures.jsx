import { figures } from "../../data/company";
import { CountUp } from "./CountUp";
import { t } from "../../i18n";

const KeyFigures = ({ className = "", more = [] }) => (
  <dl className={`grid grid-cols-2 ${more.length % 3 ? "sm:grid-cols-4" : "sm:grid-cols-3"} gap-px bg-gray-300/70 rounded overflow-hidden ${className}`}>
    {[...figures, ...more].map((f) => (
      <div key={f.value} className="bg-white p-4 sm:p-7">
        <dt className="sr-only">{t(f.label)}</dt>
        <dd>
          <span className="block text-3xl sm:text-4xl font-bold text-maroon tracking-tight">
            <bdi dir="ltr"><CountUp value={f.value} from={f.from} /></bdi>
          </span>
          <span className="block mt-2 text-sm text-gray-600 leading-snug">{t(f.label)}</span>
        </dd>
      </div>
    ))}
  </dl>
);

export default KeyFigures;
