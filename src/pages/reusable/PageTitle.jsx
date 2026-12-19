import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { site } from "../../data/site";
import { normalizePath } from "../../data/seo";
import { getPageMedia } from "../../data/media";
import { getFullTitle, getLocalSeo, lang, pathIn } from "../../i18n";

const DEFAULT_DESCRIPTION =
  "Ehan Tech Construction and Trading Services: construction, aluminium & glass, tents, interiors, furniture, cleaning, manpower, events, digital and retail services in Qatar.";
const DEFAULT_KEYWORDS =
  "Ehan Tech, construction Qatar, contracting Doha, aluminium glass Qatar, curtains Qatar, furniture Qatar, cleaning services Qatar, manpower supply Qatar, events Qatar, mobile shop Qatar, printing Qatar";

const setMeta = (key, content, attr = "name") => {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

const setLink = (rel, href) => {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
};

// Keeps the tab title and the search/social tags in step with the current
// route. Text comes from src/data/seo.js when the route is listed there,
// otherwise from the props the page passes in.
const PageTitle = ({ title, description, keywords = DEFAULT_KEYWORDS, image }) => {
  const { pathname } = useLocation();

  useEffect(() => {
    const path = normalizePath(pathname);
    const seo = getLocalSeo(path);
    const media = getPageMedia(path);

    const pageTitle = getFullTitle(seo?.title || title || site.shortName);
    const pageDescription = seo?.description || description || DEFAULT_DESCRIPTION;
    const pageImage = image || media.share;
    const pageUrl = `${site.url}${pathIn(lang, path)}`;

    document.title = pageTitle;
    setMeta("description", pageDescription);
    setMeta("keywords", keywords);

    setMeta("og:title", pageTitle, "property");
    setMeta("og:description", pageDescription, "property");
    setMeta("og:image", pageImage, "property");
    setMeta("og:image:alt", media.alt, "property");
    setMeta("og:url", pageUrl, "property");
    setMeta("og:locale", `${lang}_QA`, "property");

    setMeta("twitter:title", pageTitle);
    setMeta("twitter:description", pageDescription);
    setMeta("twitter:image", pageImage);
    setMeta("twitter:image:alt", media.alt);

    setLink("canonical", pageUrl);
  }, [pathname, title, description, keywords, image]);

  return null;
};

export default PageTitle;
