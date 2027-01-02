// @baked
// The Arabic words and page titles, worked out while building (see src/data/light.js).
import { getArabicSeo, services, words as all } from "./arSource.js";
import { seoPages } from "../data/seo.js";

export const words = all;
export const texts = Object.fromEntries(Object.keys(seoPages).filter((path) => !path.startsWith("/blog/") && !services[path]).map((path) => [path, getArabicSeo(path)]).filter(([, seo]) => seo).map(([path, seo]) => [path, [seo.title, seo.description]]));
/** The services take their description from their own text. */
export const serviceTitles = Object.fromEntries(Object.keys(services).map((path) => [path, getArabicSeo(path)]).filter(([path, seo]) => seo && seo.description === services[path][0]).map(([path, seo]) => [path, seo.title]));
export const otherTexts = Object.fromEntries(Object.keys(services).map((path) => [path, getArabicSeo(path)]).filter(([path, seo]) => seo && seo.description !== services[path][0]).map(([path, seo]) => [path, [seo.title, seo.description]]));
