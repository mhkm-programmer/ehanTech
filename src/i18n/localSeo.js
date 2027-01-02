import { normalizePath } from "../data/paths";
import { pageTexts } from "../data/pageTexts";
import { arabicSeo } from ".";

/** Title and description of a route in the current language, or null. */
export const getLocalSeo = (pathname) => {
  const text = pageTexts[normalizePath(pathname)];
  return arabicSeo(pathname) || (text ? { title: text[0], description: text[1] } : null);
};
