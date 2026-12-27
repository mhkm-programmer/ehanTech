import { Suspense, lazy, useState } from "react";
import { FaBullhorn, FaPhoneAlt } from "react-icons/fa";
import SendOrder from "./SendOrder";
import { site } from "../data/site";
import { t } from "../i18n";

const AdvertDialog = lazy(() => import("./AdvertDialog"));
const button = "inline-flex items-center justify-center gap-2.5 min-h-[48px] px-5 rounded-md font-semibold disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

/** Under every design tool: ask for the price of what is on the screen, call, or make an advert of it. */
const DesignConnect = ({ name, disabled, ...order }) => {
  const [picture, setPicture] = useState(null);
  const make = async () => { const [first] = await order.pictures(); if (first) setPicture(first.canvas); };
  return (
    <aside aria-label={t(["Ask us about this design", "اسألنا عن هذا التصميم"])} className="connect mt-4 rounded bg-maroon text-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
      <div className="min-w-0 flex-1 basis-72">
        <p className="text-lg sm:text-xl font-bold leading-tight">{t(["Like this design? We make it for you.", "أعجبك التصميم؟ ننفذه لك."])}</p>
        <p className="mt-0.5 text-white/85 truncate">{name}</p>
      </div>
      <div className="flex flex-wrap gap-2 w-full sm:w-auto">
        {!disabled && <SendOrder {...order} whatsappLabel={["Ask the price", "اسأل عن السعر"]} className={`${button} flex-1 sm:flex-none bg-white text-[#157A3C] hover:bg-limestone`} />}
        <a href={`tel:${site.phone}`} className={`${button} flex-1 sm:flex-none border border-white/50 hover:bg-white/10`}><FaPhoneAlt size={14} aria-hidden="true" /> {t(["Call", "اتصل"])}</a>
        <button type="button" disabled={disabled} onClick={make} className={`${button} flex-1 sm:flex-none border border-white/50 hover:bg-white/10`}><FaBullhorn size={15} aria-hidden="true" /> {t(["Make an advert", "أنشئ إعلاناً"])}</button>
      </div>
      {picture && <Suspense fallback={null}><AdvertDialog picture={picture} name={name} onClose={() => setPicture(null)} /></Suspense>}
    </aside>
  );
};

export default DesignConnect;
