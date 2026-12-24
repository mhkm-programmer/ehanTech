import { site } from "../../data/site";
import { lang, t } from "../../i18n";

const query = encodeURIComponent(`${site.address.street}, ${site.address.city}, Qatar`);

const OfficeMap = ({ className = "" }) => (
  <div className={`min-h-[320px] rounded overflow-hidden bg-limestone ${className}`}>
    <iframe
      title={t(["Ehan Tech office location on Google Maps", "موقع مكتب إيهان تيك على خرائط جوجل"])}
      src={`https://www.google.com/maps?q=${query}&hl=${lang}&output=embed`}
      className="w-full h-full min-h-[320px] border-0"
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
    />
  </div>
);

export default OfficeMap;
