import { figures } from "../../data/company";
import { t } from "../../i18n";

const KeyFigures = ({ className = "" }) => (
  <dl className={`grid grid-cols-1 sm:grid-cols-3 gap-px bg-gray-300/70 rounded overflow-hidden ${className}`}>
    {figures.map((f) => (
      <div key={f.value} className="bg-white p-6 sm:p-7">
        <dt className="sr-only">{t(f.label)}</dt>
        <dd>
          <span className="block text-4xl font-bold text-maroon tracking-tight">
            <bdi dir="ltr">{f.value}</bdi>
          </span>
          <span className="block mt-2 text-sm text-gray-600 leading-snug">{t(f.label)}</span>
        </dd>
      </div>
    ))}
  </dl>
);

export default KeyFigures;
