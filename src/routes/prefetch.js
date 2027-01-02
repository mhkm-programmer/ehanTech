import { matchRoutes } from "react-router-dom";
import { basename } from "../i18n";

/**
 * Starts downloading a page as soon as someone points at, touches or tabs to a
 * link to it, so it is usually there by the time they click.
 */
export function prefetchOnHover(router) {
  if (navigator.connection?.saveData) return;
  const onPoint = (e) => {
    const link = e.target.closest?.("a[href]");
    if (!link || link.origin !== window.location.origin) return;
    const route = matchRoutes(router.routes, link.pathname, basename)?.at(-1)?.route;
    route?.element?.type?.preload?.().catch(() => {}); // the click itself will report a failure
  };
  for (const type of ["pointerover", "touchstart", "focusin"]) document.addEventListener(type, onPoint, { passive: true });
}
