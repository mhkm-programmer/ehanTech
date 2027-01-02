// The Arabic side of the site for the browser. The texts themselves are in arSource.js and servicesAr.js.
import { otherTexts, serviceTitles, texts, words } from "./arData.js";
import { services } from "./servicesAr.js";

export { services, words };

/** Arabic { title, description } for a route, or null if there is none. */
export function getArabicSeo(path) {
  const own = texts[path] || otherTexts[path];
  if (own) return { title: own[0], description: own[1] };
  return serviceTitles[path] ? { title: serviceTitles[path], description: services[path][0] } : null;
}

export const fullArabicTitle = (title) =>
  title.includes("إيهان تيك") ? title : `${title} | إيهان تيك قطر`;
