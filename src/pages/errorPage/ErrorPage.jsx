import { Suspense, lazy, useEffect, useState } from "react";
import { useRouteError } from "react-router-dom";
import { FaHome, FaRedo, FaWhatsapp } from "react-icons/fa";
import PageTitle from "../reusable/PageTitle";
import Loader, { Ready } from "../reusable/Loader";
import { site } from "../../data/site";
import { t } from "../../i18n";

const NotFound = lazy(() => import("./NotFound"));
const button = "inline-flex items-center justify-center gap-2.5 min-h-[50px] px-5 rounded-md font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon";

/** A part of the page could not be fetched: the site was updated while this window was open, or the connection dropped. */
const missingPart = (error) => /dynamically imported module|Importing a module script|preload CSS|module script failed|ChunkLoad/i.test(String(error?.message || error));
const MARK = "ehan-reloaded";
/** Reloads once by itself. A second failure within a minute is shown to the visitor. */
const reloadOnce = () => {
  try {
    if (Date.now() - Number(sessionStorage.getItem(MARK) || 0) < 60000) return false;
    sessionStorage.setItem(MARK, String(Date.now()));
  } catch { return false; }
  window.location.reload();
  return true;
};

const Broken = () => {
  const error = useRouteError();
  const [waiting] = useState(() => missingPart(error) && navigator.onLine !== false && reloadOnce());
  useEffect(() => { if (error) console.error(error); }, [error]);
  if (waiting) return <Loader />;
  const offline = navigator.onLine === false;
  return (
    <main className="min-h-screen bg-white grid place-items-center px-5 py-12">
      <Ready />
      <PageTitle title={t(["Something went wrong", "حدث خطأ"])} />
      <div className="max-w-xl">
        <img src={site.logo} alt="Ehan Tech" width="64" height="64" />
        <h1 className="mt-6 text-3xl sm:text-4xl font-bold text-ink tracking-tight">{offline ? t(["You are offline", "لا يوجد اتصال بالإنترنت"]) : t(["This page did not open", "لم تُفتح هذه الصفحة"])}</h1>
        <p className="mt-3 text-lg text-gray-700 leading-relaxed">{offline ? t(["Check your internet, then open it again.", "تحقق من الإنترنت ثم افتحها مرة أخرى."]) : t(["Open it again. Designs you saved here are still on your device. If it stays like this, tell us which page it was.", "افتحها مرة أخرى. التصاميم التي حفظتها ما زالت على جهازك. وإذا استمرت المشكلة فأخبرنا بالصفحة."])}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => window.location.reload()} className={`${button} bg-maroon text-white hover:bg-maroon-dark`}><FaRedo size={14} aria-hidden="true" /> {t(["Open it again", "افتحها مرة أخرى"])}</button>
          <a href={t(["/", "/ar"])} className={`${button} border border-gray-300 text-ink hover:border-maroon hover:text-maroon`}><FaHome size={16} aria-hidden="true" /> {t("Home")}</a>
          <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`${t(["Hello Ehan Tech, this page does not open:", "مرحباً إيهان تيك، هذه الصفحة لا تفتح:"])} ${window.location.href}`)}`} target="_blank" rel="noopener noreferrer" className={`${button} border border-gray-300 text-ink hover:border-maroon hover:text-maroon`}><FaWhatsapp size={18} aria-hidden="true" className="text-[#1DA851]" /> {t(["Tell us", "أخبرنا"])}</a>
        </div>
      </div>
    </main>
  );
};

/** Unknown addresses, inside the normal page. `broken`: the page itself failed, so it stands alone. */
const ErrorPage = ({ broken = false }) => (broken ? <Broken /> : <Suspense fallback={<Loader />}><NotFound /></Suspense>);

export default ErrorPage;
