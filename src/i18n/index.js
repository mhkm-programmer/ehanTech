import { fullTitle, normalizePath } from "../data/paths";

/**
 * Language support. Arabic lives under /ar (for example /ar/contact), so each
 * language has its own address that can be shared and indexed by Google.
 * The router uses `basename`, so normal <Link to="/contact"> links stay in the
 * current language. Switching language is a full page load, which is why the
 * language can be a constant here.
 */
export const isArabic =
  typeof window !== "undefined" && /^\/ar(\/|$)/.test(window.location.pathname);
export const lang = isArabic ? "ar" : "en";
export const dir = isArabic ? "rtl" : "ltr";
export const basename = isArabic ? "/ar" : "/";

let ar = null;

/** Sets <html lang dir> and, for Arabic only, downloads the translations. */
export async function loadLanguage() {
  document.documentElement.lang = `${lang}-QA`;
  document.documentElement.dir = dir;
  if (isArabic) ar = await import("./ar");
}

/**
 * Translate. Pass an [english, arabic] pair for page copy, or a plain English
 * string for menu labels and shared words listed in ar.js.
 * Call it while rendering, not at the top of a module.
 */
export const t = (text) =>
  Array.isArray(text) ? text[isArabic ? 1 : 0] : ar?.words[text] ?? text;

/** Arabic title and description of a route, or null. See localSeo.js for both languages. */
export const arabicSeo = (pathname) => (isArabic && ar?.getArabicSeo(normalizePath(pathname))) || null;

/** Browser-tab title with the brand name added. */
export const getFullTitle = (title) =>
  isArabic && ar ? ar.fullArabicTitle(title) : fullTitle(title);

/** Arabic body copy of a service page, or null when not applicable. */
export const getArabicService = (pathname) =>
  (isArabic && ar?.services[normalizePath(pathname)]) || null;

/** Address of the same page in English or Arabic. */
export const pathIn = (language, pathname) => {
  const path = normalizePath(pathname);
  if (language === "en") return path;
  return path === "/" ? "/ar" : `/ar${path}`;
};
