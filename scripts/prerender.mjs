/**
 * Runs after `vite build`. Social apps (Facebook, Instagram, WhatsApp, X,
 * TikTok, Snapchat, LinkedIn, Telegram) read a link's preview from the raw
 * HTML and never run JavaScript, so a single-page app would show the same
 * preview for every page. This script writes one HTML file per route, with
 * that page's title, description, canonical link, Open Graph, Twitter card
 * and structured data already in the <head>:
 *
 *   dist/index.html              -> /
 *   dist/furniture-qatar.html    -> /furniture-qatar   (Firebase cleanUrls,
 *                                                       Netlify pretty URLs)
 *   dist/ar/index.html           -> /ar                (Arabic, right to left)
 *   dist/ar/furniture-qatar.html -> /ar/furniture-qatar
 *
 * The body gets the page heading, text and links too, so search engines can
 * read every page before any JavaScript runs; React replaces it on load.
 *
 * It also writes dist/sitemap.xml, dist/robots.txt, dist/feed.xml, dist/llms.txt and dist/404.html (sent
 * with a real "not found" status for unknown addresses).
 * Route text lives in src/data/seo.js (English) and src/i18n (Arabic);
 * banner photos in src/data/media.js.
 */
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { keywordsFor, seoPages, fullTitle } from "../src/data/seo.js";
import { bannerSizes, getPageMedia } from "../src/data/media.js";
import { countries, embassies, visaPapers } from "../src/data/embassies.js";
import { jobSiteOf, visaCentres, workAbroad } from "../src/data/travelLinks.js";
import { levels } from "../src/data/professions.js";
import { mainServices, navGroups, companyLinks, toolLinks, areasServed } from "../src/data/navigation.js";
import { site } from "../src/data/site.js";
import { words, services, getArabicSeo, fullArabicTitle } from "../src/i18n/arSource.js";
import { faqs } from "../src/data/faqs.js";
import { employers, sectors } from "../src/data/employers.js";
import { linkGroups } from "../src/data/officialLinks.js";
import { kinds, places } from "../src/data/qatarMap.js";
import { checkRooms, newcomerSteps, numberGroups } from "../src/data/helpData.js";
import { articles, getArticleByPath, guidesFor } from "../src/data/articles.js";
import { bodies } from "../src/pages/blogs/articleBodies.js";
import { guideGroups } from "../src/data/guideList.js";
import { getToolPage, helpGroups, quickHelp } from "../src/data/tools.js";
import { gallery } from "../src/data/gallery.js";
import { getPortfolioPage, allPortfolio, portfolioPath } from "../src/data/portfolio.js";
import { policyText } from "../src/data/legal.js";
import { updates } from "../src/data/updates.js";
import { designGroups, designKeywords, designs, designsFor, getDesign, groupOf, similar, wordsAbout } from "../src/data/designs.js";
import { heroSizes, heroText, heroWork } from "../src/data/homeNeeds.js";
import { getMakePage, makeFor, makePages } from "../src/data/makePages.js";
import { getFurniturePage } from "../src/data/furniturePages.js";
import { getBusinessPage } from "../src/data/businessList.js";
import { businessWords, steps } from "../src/data/businessWords.js";
import { workPhotos } from "../src/data/workPhotos.js";
import { answersFor, neighbours } from "../src/data/serviceWords.js";

import { documentMenu } from "../src/data/tools.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = resolve(root, "dist");
const template = readFileSync(resolve(dist, "index.html"), "utf8");
/** The text of the guides: { parts, asked } by address. */
const guideText = Object.assign({}, ...(await Promise.all(Object.keys(guideGroups).map((group) => import(`../src/pages/blogs/guides/${group}.js`)))).map((m) => m.default));

const START = "<!--seo:start-->";
const END = "<!--seo:end-->";
if (!template.includes(START) || !template.includes(END)) {
  throw new Error("dist/index.html has no <!--seo:start--> / <!--seo:end--> block");
}

/* Which files each page needs, so the browser fetches them together with the site itself. */
const manifest = JSON.parse(readFileSync(resolve(dist, ".vite/manifest.json"), "utf8"));
const source = (file) => readFileSync(resolve(root, "src", file), "utf8");
const importsIn = (text, base) => Object.fromEntries([...text.matchAll(/const (\w+) = (?:page|lazy)\(\(\) => import\("([^"]+)"\)/g)].map(([, name, path]) => [name, resolve(root, base, path).slice(root.length + 1).replace(/\\/g, "/")]));
const routesText = source("routes/Routes.jsx");
const pageFiles = importsIn(routesText, "src/routes");
const toolText = source("pages/tools/ToolPage.jsx");
const toolFiles = importsIn(toolText, "src/pages/tools");
const inManifest = (path) => path && Object.keys(manifest).find((key) => key.replace(/\.jsx?$/, "") === path.replace(/\.jsx?$/, ""));
const filesOf = (key, found = new Set()) => { const one = manifest[key]; if (!one || one.isEntry || found.has(one.file)) return found; found.add(one.file); (one.imports || []).forEach((k) => filesOf(k, found)); return found; };
const neededBy = (path) => {
  const name = path.startsWith("/portfolio/") ? "PortfolioDetail" : path.startsWith("/blog/") ? "ArticlePage" : getDesign(path) ? "DesignPage" : getMakePage(path) ? "MakePage" : getFurniturePage(path) ? "FurniturePage" : getBusinessPage(path) ? "BusinessPage" : getToolPage(path) ? "ToolPage" : routesText.match(new RegExp(`path: "${path}", element: <(\\w+)`))?.[1];
  const files = [inManifest(pageFiles[name])];
  const guide = path.startsWith("/blog/") && getArticleByPath(path);
  if (guide?.guide) files.push(inManifest(`src/pages/blogs/guides/${guide.group}.js`));
  const tool = getToolPage(path) && toolText.match(new RegExp(`"${path}": (\\w+)`))?.[1];
  if (tool && !["ModelMaker", "HomeDesigner"].includes(tool)) files.push(inManifest(toolFiles[tool]));
  const found = new Set();
  files.filter(Boolean).forEach((key) => filesOf(key, found));
  return [...found].filter((f) => !/assets\/(react)-/.test(f));
};

/** The large parts of the 3D tools: fetched at once, but after everything the page itself needs. */
const neededLater = (path) => {
  const tool = getToolPage(path) && toolText.match(new RegExp(`"${path}": (\\w+)`))?.[1];
  if (!["ModelMaker", "HomeDesigner"].includes(tool)) return [];
  const first = new Set(neededBy(path));
  return [...filesOf(inManifest(toolFiles[tool]))].filter((f) => !/assets\/(react)-/.test(f) && !first.has(f));
};

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const urlFor = (path, lang = "en") =>
  lang === "ar" ? `${site.url}/ar${path === "/" ? "" : path}` : `${site.url}${path}`;
const word = (text, lang) => Array.isArray(text) ? text[lang === "ar" ? 1 : 0] : (lang === "ar" && words[text]) || text;

// Where each route sits in the menus, for breadcrumbs.
const trail = {};
for (const group of navGroups) {
  for (const div of group.divisions) {
    trail[div.to] = [{ name: div.label, path: div.to }];
    for (const item of div.items || []) {
      trail[item.to] = [
        { name: div.label, path: div.to },
        { name: item.label, path: item.to },
      ];
    }
  }
}
const otherLinks = [...toolLinks, ...companyLinks, { label: "Contact Us", to: "/contact" }];
for (const link of otherLinks) trail[link.to] = [{ name: link.label, path: link.to }];
const portfolioPaths = new Set(allPortfolio.map(portfolioPath));
for (const m of makePages) trail[m.to] = [...trail[m.home].slice(-1), { name: m.label, path: m.to }];
const isMake = (path) => Boolean(getMakePage(path));
const isService = (path) => Boolean(trail[path]) && !isMake(path) && !otherLinks.some((l) => l.to === path);

const business = {
  "@type": ["LocalBusiness", "GeneralContractor"],
  "@id": `${site.url}/#business`,
  name: site.name,
  legalName: site.name,
  alternateName: [site.shortName, site.arabicName],
  foundingDate: site.founded,
  url: `${site.url}/`,
  logo: `${site.url}${site.logoPng}`,
  image: [site.defaultImage, `${site.url}${site.logoPng}`],
  slogan: site.tagline,
  hasMap: "https://g.co/kgs/s1RK9fh",
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Services in Qatar",
    itemListElement: navGroups.flatMap((g) => g.divisions).map((d) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: d.label, url: `${site.url}${d.to}` } })),
  },
  telephone: site.phone,
  email: site.email,
  priceRange: "$$",
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address.street,
    addressLocality: site.address.city,
    addressCountry: site.address.country,
  },
  areaServed: [
    { "@type": "Country", name: "Qatar" },
    ...areasServed.map((name) => ({ "@type": "Place", name: `${name}, Qatar` })),
  ],
  currenciesAccepted: "QAR",
  knowsLanguage: ["en", "ar"],
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
    opens: "07:00",
    closes: "23:59",
  },
  founder: { "@type": "Person", name: site.owner, jobTitle: "Owner and CEO" },
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    telephone: site.phone,
    email: site.email,
    url: `https://wa.me/${site.whatsapp}`,
    availableLanguage: ["en", "ar"],
    hoursAvailable: { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: "00:00", closes: "23:59" },
  },
  sameAs: Object.values(site.social).filter(Boolean),
};

const website = {
  "@type": "WebSite",
  "@id": `${site.url}/#website`,
  url: `${site.url}/`,
  name: site.shortName,
  alternateName: site.name,
  inLanguage: ["en", "ar"],
  publisher: { "@id": business["@id"] },
};

function structuredData(path, seo, media, lang) {
  const graph = [business, website];
  const i = lang === "ar" ? 1 : 0;
  const pageUrl = urlFor(path, lang);
  graph.push({
    "@type": "WebPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: titleFor(seo, lang),
    description: seo.description,
    primaryImageOfPage: { "@type": "ImageObject", url: media.share },
    isPartOf: { "@id": website["@id"] },
    about: { "@id": business["@id"] },
    inLanguage: lang,
  });
  if (path === "/") graph.push({ "@type": "ItemList", name: i ? "روابط الموقع" : "Site links", itemListElement: [...mainServices.slice(0, 8).map((l) => [l.to, l.label]), ...quickHelp.slice(0, 4), ["/service", ["All services", "كل الخدمات"]], ["/contact", ["Contact us", "اتصل بنا"]]].map(([to, label], n) => ({ "@type": "SiteNavigationElement", position: n + 1, name: label[i], url: urlFor(to, lang) })) });
  if (path !== "/") {
    const design = getDesign(path);
    const here = design ? [...trail["/designs"], { name: design.name[i], path }] : [...(path.startsWith("/blog/") ? trail["/blog"] : portfolioPaths.has(path) ? trail["/portfolio"] : []), { name: seo.title, path }];
    const crumbs = [{ name: "Home", path: "/" }, ...(trail[path] || here)];
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: word(c.name, lang),
        item: urlFor(c.path, lang),
      })),
    });
    if (isService(path)) {
      graph.push({
        "@type": "Service",
        name: seo.title,
        description: seo.description,
        url: pageUrl,
        image: media.share,
        provider: { "@id": business["@id"] },
        areaServed: { "@type": "Country", name: "Qatar" },
      });
    }
  }
  const design = getDesign(path);
  if (design) {
    graph.push({
      "@type": "ImageObject",
      "@id": `${pageUrl}#picture`,
      contentUrl: media.share,
      name: design.name[i],
      caption: seo.description,
      width: 800,
      height: 600,
      creator: { "@id": business["@id"] },
      creditText: site.shortName,
      copyrightNotice: site.name,
    });
  }
  const make = getMakePage(path);
  if (make) graph.push({ "@type": "Service", name: make.label[i], description: seo.description, url: pageUrl, image: media.share, serviceType: make.label[0], provider: { "@id": business["@id"] }, areaServed: { "@type": "Country", name: "Qatar" } });
  // The page's own pictures, so that image search knows what they show.
  if (!design) graph.push(...picturesOf(path, lang).slice(0, 8).map((x) => ({ "@type": "ImageObject", contentUrl: x.src, name: x.title, caption: x.caption, creator: { "@id": business["@id"] }, creditText: site.shortName, copyrightNotice: site.name })));
  // What a page lists: the services of a division, or the ready designs.
  const listed = path === "/designs" ? designs.slice(0, 60).map((d) => [d.name[i], d.path]) : navGroups.flatMap((g) => g.divisions).find((d) => d.to === path)?.items.map((l) => [word(l.label, lang), l.to]);
  if (listed) graph.push({ "@type": "ItemList", name: seo.title, numberOfItems: listed.length, itemListElement: listed.map(([name, to], n) => ({ "@type": "ListItem", position: n + 1, name, url: urlFor(to, lang) })) });
  if (path === "/faq") {
    graph.push({
      "@type": "FAQPage",
      "@id": `${pageUrl}#faq`,
      inLanguage: lang,
      mainEntity: faqs.flatMap((topic) =>
        topic.items.map(({ q, a }) => ({ "@type": "Question", name: q[i], acceptedAnswer: { "@type": "Answer", text: a[i] } }))
      ),
    });
  }
  if (getArticleByPath(path)) {
    graph.push({
      "@type": "Article",
      headline: seo.title,
      description: seo.description,
      image: media.share,
      inLanguage: lang,
      mainEntityOfPage: { "@id": `${pageUrl}#webpage` },
      author: { "@id": business["@id"] },
      publisher: { "@id": business["@id"] },
      ...(getArticleByPath(path).date && { datePublished: getArticleByPath(path).date, dateModified: getArticleByPath(path).date }),
      about: { "@type": "Service", name: word(trail[getArticleByPath(path).service]?.at(-1).name || seo.title, lang), url: urlFor(getArticleByPath(path).service, lang), provider: { "@id": business["@id"] } },
    });
    const asked = guideText[getArticleByPath(path).slug]?.asked;
    if (asked) graph.push({ "@type": "FAQPage", "@id": `${pageUrl}#questions`, inLanguage: lang, mainEntity: asked.map(([q, a]) => ({ "@type": "Question", name: q[i], acceptedAnswer: { "@type": "Answer", text: a[i] } })) });
  }
  if (getToolPage(path) && path !== "/tools") {
    graph.push({
      "@type": "WebApplication",
      name: seo.title,
      description: seo.description,
      url: pageUrl,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      inLanguage: lang,
      offers: { "@type": "Offer", price: 0, priceCurrency: "QAR" },
      provider: { "@id": business["@id"] },
    });
  }
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}

const titleFor = (seo, lang) => (lang === "ar" ? fullArabicTitle(seo.title) : fullTitle(seo.title));

const makeKeywords = ({ label: [en, ar] }) => [en, `${en} Qatar`, `${en} Doha`, `design ${en} online`, `${en} price Qatar`, ar, `${ar} قطر`, `تصميم ${ar}`, "Ehan Tech"].join(", ");
const galleryByName = Object.fromEntries(gallery.map((g) => [g.src.match(/([^/]+)\.webp$/)[1], g]));
/** Every picture of our own that a page shows: photos of our work, 3D designs and printed samples. */
function picturesOf(path, lang) {
  const i = lang === "ar" ? 1 : 0;
  const place = i ? "قطر" : "Qatar";
  const comma = i ? "، " : ", ";
  const list = [];
  const add = (src, title, caption) => { if (src && !list.some((x) => x.src.endsWith(src))) list.push({ src: `${site.url}${src}`, title, caption: caption || title }); };
  const work = (g) => add(g.src, `${g.caption[i]}${comma}${place}`, i ? `${g.caption[1]}، من أعمال إيهان تيك في قطر` : `${g.caption[0]}, work by Ehan Tech in Qatar`);
  const design = (d) => add(d.picture, `${d.name[i]}${comma}${place}`, i ? `${d.name[1]}، تصميم ثلاثي الأبعاد من إيهان تيك في الدوحة` : `${d.name[0]}, 3D design by Ehan Tech, Doha`);
  const make = getMakePage(path);
  const furniture = getFurniturePage(path);
  if (getDesign(path)) design(getDesign(path));
  if (make) add(make.picture, `${make.label[i]}${comma}${place}`, i ? `${make.label[1]}، نموذج من إيهان تيك في الدوحة` : `${make.label[0]}, sample by Ehan Tech, Doha`);
  if (furniture) { add(`/photos/pages/${furniture.picture}.webp`, `${furniture.label[i]}${comma}${place}`, furniture.title[i]); furniture.types.forEach(([key]) => { const d = designs.find((q) => q.key === key); if (d) design(d); }); }
  const business = getBusinessPage(path);
  if (business) add(`/photos/pages/${business.picture}.webp`, `${business.label[i]}${comma}${place}`, business.title[i]);
  (workPhotos[path] || []).forEach((name) => galleryByName[name] && work(galleryByName[name]));
  if (path === "/gallery") gallery.forEach(work);
  const job = getPortfolioPage(path);
  if (job?.from) designs.filter((d) => job.from.includes(d.service)).slice(0, 24).forEach(design);
  else if (job) gallery.filter((g) => g.category === job.category).forEach(work);
  if (path === "/designs") designs.forEach(design);
  else if (isService(path)) designsFor(path).slice(0, 12).forEach(design);
  if (makeFor(path).length) makeFor(path).forEach((m) => add(m.picture, `${m.label[i]}${comma}${place}`));
  return list;
}

/** The page's picture, with our own cards in the language of the page. */
const mediaFor = (path, lang) => {
  const make = getMakePage(path);
  if (make) { return { srcSet: `${make.picture} 640w`, share: `${site.url}${make.picture}`, alt: `${make.label[lang === "ar" ? 1 : 0]} | Ehan Tech`, own: true, square: true }; }
 const design = getDesign(path); if (design) return { srcSet: `${design.picture} 800w`, share: `${site.url}${design.picture}`, alt: design.name[lang === "ar" ? 1 : 0], own: true }; const m = getPageMedia(path); return lang === "ar" ? { ...m, share: m.share.replace(`${site.url}/og/`, `${site.url}/og/ar/`) } : m; };

function headFor(path, seo, lang) {
  const media = mediaFor(path, lang);
  const title = titleFor(seo, lang);
  const url = urlFor(path, lang);
  const tags = [
    ...neededBy(path).map((file) => `<link rel="modulepreload" crossorigin href="/${file}" />`),
    ...neededLater(path).map((file) => `<link rel="modulepreload" crossorigin fetchpriority="low" href="/${file}" />`),
    ...(lang === "ar" ? [`<link rel="modulepreload" crossorigin href="/${manifest["src/i18n/ar.js"].file}" />`] : []),
    ...(studios.includes(path) ? [] : path === "/"
      ? [`<link rel="preload" as="image" imagesrcset="/photos/${heroWork[0][0]}-s.webp 560w, /photos/${heroWork[0][0]}.webp 1080w" imagesizes="${heroSizes}" fetchpriority="high" />`]
      : [`<link rel="preload" as="image" imagesrcset="${esc(media.srcSet)}" imagesizes="${bannerSizes}" fetchpriority="high" />`]),
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(seo.description)}" />`,
    `<meta name="keywords" content="${esc(getDesign(path) ? designKeywords(getDesign(path)) : getMakePage(path) ? makeKeywords(getMakePage(path)) : keywordsFor(path))}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<link rel="alternate" hreflang="en-qa" href="${esc(urlFor(path))}" />`,
    `<link rel="alternate" hreflang="ar-qa" href="${esc(urlFor(path, "ar"))}" />`,
    `<link rel="alternate" hreflang="x-default" href="${esc(urlFor(path))}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(site.name)}" />`,
    `<meta property="og:locale" content="${lang}_QA" />`,
    `<meta property="og:locale:alternate" content="${lang === "ar" ? "en" : "ar"}_QA" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(seo.description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(media.share)}" />`,
    `<meta property="og:image:secure_url" content="${esc(media.share)}" />`,
    `<meta property="og:image:width" content="${media.square ? 640 : media.own ? 800 : 1200}" />`,
    `<meta property="og:image:height" content="${media.square ? 640 : media.own ? 600 : 630}" />`,
    `<meta property="og:image:alt" content="${esc(media.alt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(seo.description)}" />`,
    `<meta name="twitter:image" content="${esc(media.share)}" />`,
    `<meta name="twitter:image:alt" content="${esc(media.alt)}" />`,
  ];
  if (site.googleVerification) tags.push(`<meta name="google-site-verification" content="${esc(site.googleVerification)}" />`);
  for (const [name, code] of Object.entries(site.verification)) if (code) tags.push(`<meta name="${name}" content="${esc(code)}" />`);
  if (site.twitterHandle) tags.push(`<meta name="twitter:site" content="${esc(site.twitterHandle)}" />`);
  if (site.social.facebookAppId) tags.push(`<meta property="fb:app_id" content="${esc(site.social.facebookAppId)}" />`);
  tags.push(`<script type="application/ld+json">${structuredData(path, seo, media, lang)}</script>`);
  return `${START}\n    ${tags.join("\n    ")}\n    ${END}`;
}

/** Tools that open under a short white bar instead of a banner (src/pages/tools/StudioPage.jsx). */
const studios = ["/3d-model-maker-qatar", "/home-design-3d-qatar", "/design-your-product-qatar", "/redesign-photo-qatar", "/floor-plan-drawing-qatar"];

/** The top of the page before the scripts are there, in the look of the page itself. */
function topFor(path, seo, i) {
  const h1 = esc(seo.title), text = esc(seo.description);
  if (path === "/") return `<section class="bg-white"><div class="max-w-7xl mx-auto px-5 sm:px-8 pt-8 pb-8 lg:py-12 grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div class="lg:col-span-5"><h1 class="text-[2.15rem] leading-[1.1] sm:text-5xl xl:text-[3.4rem] font-bold tracking-tight text-ink">${esc(heroText.title[i])}</h1><p class="mt-4 text-lg text-gray-700 leading-relaxed max-w-xl">${esc(heroText.text[i])}</p><div class="mt-6 max-w-xl h-12 rounded-md border border-gray-300"></div>
        <p class="mt-4 grid sm:flex gap-3"><a href="https://wa.me/${site.whatsapp}" class="inline-flex items-center justify-center min-h-[52px] px-6 rounded-md font-semibold whitespace-nowrap bg-maroon text-white">${i ? "عرض سعر مجاني" : "Get a free quote"}</a><a href="tel:${site.phone}" dir="ltr" class="inline-flex items-center justify-center min-h-[52px] px-6 rounded-md font-semibold whitespace-nowrap border border-gray-300 text-ink">${site.phone}</a></p></div>
        <div class="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">${heroWork.map(([name, label], n) => `<span class="relative block overflow-hidden rounded-lg bg-limestone ${n ? "aspect-[4/3] sm:aspect-auto" : "col-span-2 row-span-2 aspect-[5/4] sm:aspect-square"}"><img src="/photos/${name}-s.webp"${n ? ' loading="lazy"' : ` srcset="/photos/${name}-s.webp 560w, /photos/${name}.webp 1080w" sizes="${heroSizes}" fetchpriority="high"`} alt="${esc(label[i])}" width="560" height="560" class="absolute inset-0 w-full h-full object-cover" /></span>`).join("")}</div>
      </div></section>`;
  if (studios.includes(path)) return `<div class="bg-white border-b border-gray-200" style="padding:14px 20px"><h1 class="text-lg leading-tight sm:text-2xl font-bold tracking-tight text-ink">${h1}</h1><p class="text-gray-700" style="margin-top:6px">${text}</p></div><div class="bg-limestone" style="min-height:70vh"></div>`;
  const board = { "/jobs-careers-qatar": ["Jobs in Qatar", "وظائف في قطر"], "/embassies-visas-qatar": ["Embassies and visas", "السفارات والتأشيرات"] }[path];
  if (board) return `<section class="bg-maroon-deep text-white"><div class="max-w-[1440px] mx-auto px-5 sm:px-8 pt-8 pb-7 md:pt-11 md:pb-9"><h1 class="text-3xl sm:text-5xl font-bold tracking-tight">${board[i]}</h1><p class="mt-3 text-lg text-white/90 max-w-2xl leading-relaxed">${text}</p><div class="mt-6 max-w-3xl min-h-[54px] rounded-md bg-white"></div></div></section><div class="bg-limestone" style="min-height:70vh"></div>`;
  if (getDesign(path)) return `<div class="max-w-7xl mx-auto px-5 sm:px-8" style="padding-top:70px"><h1 class="text-3xl sm:text-4xl font-bold text-ink tracking-tight leading-tight">${h1}</h1><p class="mt-4 text-lg text-gray-700 leading-relaxed">${text}</p></div>`;
  return `<div class="pre-hero" style="background:#8A1538;color:#fff;padding:56px 8% 60px">
        <h1 style="font-size:2.4rem;font-weight:700;line-height:1.15;max-width:34rem">${h1}</h1>
        <p style="margin-top:1rem;font-size:1.1rem;max-width:34rem">${text}</p>
        <p style="margin-top:1rem"><a href="tel:${site.phone}" dir="ltr">${site.phone}</a></p>
      </div>`;
}

// Plain content for the empty page, styled inline to match the real banner.
function bodyFor(path, seo, lang) {
  const i = lang === "ar" ? 1 : 0;
  const href = (p) => (lang === "ar" ? `/ar${p === "/" ? "" : p}` : p);
  const links = (list) =>
    `<ul>${list.map((l) => `<li><a href="${href(l.to)}">${esc(word(l.label, lang))}</a></li>`).join("")}</ul>`;
  const section = (title, html) => `<h2>${esc(title)}</h2>${html}`;
  const p = (text) => `<p>${esc(text)}</p>`;
  // Only the names: the pictures themselves are in the sitemap, and here they would hold up the page.
  const pictures = (list) => `<ul>${list.map((d) => `<li><a href="${href(d.path)}">${esc(d.name[i])}</a></li>`).join("")}</ul>`;
  const parts = [];

  const divisions = navGroups.flatMap((g) => g.divisions);
  const division = divisions.find((d) => d.to === path || d.items.some((item) => item.to === path));
  const make = getMakePage(path);
  const makeList = (list) => `<ul>${list.map((m) => `<li><a href="${href(m.to)}">${m.picture ? `<img src="${m.picture}" alt="${esc(m.label[i])}" width="200" height="200" loading="lazy" /> ` : ""}${esc(m.label[i])}</a></li>`).join("")}</ul>`;
  if (make) parts.push(`${make.picture ? `<img src="${make.picture}" alt="${esc(make.label[i])}" width="640" height="640" style="max-width:100%;height:auto" />` : ""}${p(make.about[i])}`, ...make.choices.map(([q, options]) => section(q[i], `<ul>${options.map((o) => `<li>${esc(o[i])}</li>`).join("")}</ul>`)), section(i ? "اصنع شيئاً آخر" : "Make something else", makeList(makePages.filter((m) => m.shop === make.shop && m !== make))));
  if (makeFor(path).length) parts.push(section(i ? "صمّم واطلب أونلاين" : "Design and order online", makeList(makeFor(path))));
  if (path === "/sitemap") parts.push(section(i ? "صمّم واطلب أونلاين" : "Design and order online", makeList(makePages)));
  const furniture = getFurniturePage(path);
  if (furniture) parts.push(section(furniture.heading[i], p(furniture.intro[i])), ...furniture.types.map(([, name, text]) => `<h3>${esc(name[i])}</h3>${p(text[i])}`), ...furniture.choose.map(([name, text]) => `<h3>${esc(name[i])}</h3>${p(text[i])}`));
  const business = getBusinessPage(path);
  if (business) {
    const w = businessWords[path];
    const list = (all) => all.map(([name, text]) => `<h3>${esc(name[i])}</h3>${p(text[i])}`).join("");
    parts.push(section(w.heading[i], p(w.intro[i])), list([...(w.offers || []), ...(w.more?.list || [])]), section(i ? "كيف نعمل" : "How it goes", list(steps[business.group])));
    if (w.bring) parts.push(section(i ? "ما الذي تحضره معك" : "What to bring", `<ul>${w.bring.map((b) => `<li>${esc(b[i])}</li>`).join("")}</ul>`));
    if (w.links) parts.push(section(i ? "المواقع الرسمية" : "Official websites", `<ul>${w.links.map(([name, url]) => `<li><a href="${url}" rel="noopener">${esc(name[i])}</a></li>`).join("")}</ul>`));
    parts.push(section(i ? "معلومات مفيدة" : "Good to know", list(w.good)));
  }
  const arabic = lang === "ar" && !business && services[path];
  if (arabic) parts.push(arabic.flat(Infinity).filter((text) => typeof text === "string" && text !== seo.description).map(p).join(""));
  if (division) parts.push(section(word(division.label, lang), links([division, ...division.items].filter((l) => l.to !== path))));
  if (path === "/" || path === "/service" || path === "/sitemap") for (const d of divisions) parts.push(section(word(d.label, lang), links([d, ...d.items])));
  if (isService(path)) {
    const tr = (text) => word(text, lang);
    const name = word(trail[path].at(-1).name, lang);
    const own = designsFor(path).slice(0, 8);
    if (own.length) parts.push(section(i ? "تصاميم ثلاثية الأبعاد جاهزة" : "Ready 3D designs", pictures(own)));
    parts.push(section(i ? `${name}: إجابات سريعة` : `${name}: quick answers`, answersFor(path, name, tr).map(({ q, a }) => `<h3>${esc(q[i])}</h3>${p(a[i])}`).join("")));
    parts.push(section(i ? "يبحث الناس أيضاً عن" : "People also look for", `<ul>${neighbours(path, tr).map((l) => `<li><a href="${href(l.to)}">${esc(l.words[i])}</a></li>`).join("")}</ul>`));
  }
  if (path === "/designs") for (const [key, name] of designGroups) parts.push(section(name[i], pictures(designs.filter((d) => d.group === key))));
  const design = getDesign(path);
  if (design) {
    const { about, facts } = wordsAbout(design);
    const service = trail[design.service].at(-1);
    parts.push(`<img src="${design.picture}" alt="${esc(design.name[i])}" width="800" height="600" style="max-width:100%;height:auto" />${p(about[i])}<dl>${facts.map(([n, v]) => `<dt>${esc(n[i])}</dt><dd>${esc(v[i])}</dd>`).join("")}</dl>`);
    parts.push(`<p><a href="${href(design.service)}">${esc(word(service.name, lang))}</a>, <a href="${href("/designs")}">${esc(groupOf(design)[1][i])}</a></p>`, section(i ? "تصاميم مشابهة" : "Similar designs", pictures(similar(design))));
  }
  if (path === "/faq") for (const topic of faqs) parts.push(section(topic.topic[i], topic.items.map(({ q, a }) => `<h3>${esc(q[i])}</h3>${p(a[i])}`).join("")));
  if (path === "/blog") parts.push(links(articles.map((a) => ({ to: `/blog/${a.slug}`, label: a.title[i] }))));
  if (path === "/portfolio" || path === "/sitemap") parts.push(links(allPortfolio.map((w) => ({ to: portfolioPath(w), label: w.title[i] }))));
  const work = getPortfolioPage(path);
  if (work) {
    const ideas = work.from ? designs.filter((d) => work.from.includes(d.service)).slice(0, 24) : [];
    if (ideas.length) parts.push(section(i ? "أفكار وتصاميم ثلاثية الأبعاد" : "Design ideas in 3D", pictures(ideas)));
    if (work.services) parts.push(section(i ? "الخدمات" : "Services", `<ul>${work.services.map((to) => { const s = i ? getArabicSeo(to) : seoPages[to]; return `<li><a href="${href(to)}">${esc(s.title)}</a>: ${esc(s.description)}</li>`; }).join("")}</ul>`));
    parts.push(gallery.filter((g) => g.category === work.category).map((g) => `<figure><img src="${g.thumb}" alt="${esc(g.caption[i])}" loading="lazy" /><figcaption>${esc(g.caption[i])}</figcaption></figure>`).join(""));
    parts.push(`<ul>${[...work.choose, ...work.send].map((x) => `<li>${esc(x[i])}</li>`).join("")}</ul>`);
  }
  const legal = policyText[path];
  if (legal) for (const s of legal) parts.push(section(s.title[i], [...(s.text || []), ...(s.list || [])].map((x) => p(x[i])).join("")));
  if (path === "/updates") for (const u of updates) parts.push(section(u.title[i], p(u.date) + p(u.text[i])));
  const article = getArticleByPath(path);
  if (article) {
    for (const part of bodies[article.slug] || guideText[article.slug].parts) parts.push(section(part.heading[i], part.text.map((text) => p(text[i])).join("")));
    if (guideText[article.slug]) parts.push(section(i ? "أسئلة شائعة" : "Common questions", guideText[article.slug].asked.map(([q, a]) => `<h3>${esc(q[i])}</h3>${p(a[i])}`).join("")));
    parts.push(links([{ to: article.service, label: (i ? getArabicSeo(article.service) : seoPages[article.service]).title }, ...articles.filter((a) => a.group === article.group && a !== article).slice(0, 12).map((a) => ({ to: `/blog/${a.slug}`, label: a.title[i] }))]));
  }
  const guides = isService(path) ? guidesFor(path, divisions.find((d) => d.to === path)?.items.map((l) => l.to)) : [];
  if (guides.length) parts.push(section(i ? "أدلة" : "Guides", links(guides.map((a) => ({ to: `/blog/${a.slug}`, label: a.title[i] })))));
  const tool = getToolPage(path);
  if (path === "/jobs-careers-qatar") for (const l of levels) parts.push(section(l.label[i], p(l.jobs.map((j) => j.label[i]).join(i ? "، " : ", "))));
  if (path === "/embassies-visas-qatar") {
    parts.push(section(i ? "السفارات في الدوحة" : "Embassies in Doha", `<ul>${embassies.map((e) => `<li>${esc([e.names[i], e.address && `${e.address}, Doha`, e.phone].filter(Boolean).join(". "))}${e.visa ? ` <a href="${esc(e.visa)}" rel="noopener">${i ? "موقع التأشيرة" : "Visa website"}</a>` : ""}</li>`).join("")}</ul>`));
    const out = (name, url) => `<li><a href="${esc(url)}" rel="noopener">${esc(name)}</a></li>`;
    const nameOf = (c) => countries.find((e) => e.code === c)?.names[i];
    parts.push(section(i ? "مراكز التأشيرات في الدوحة" : "Visa centres in Doha", `<ul>${Object.entries(visaCentres).map(([c, [who, url]]) => out(`${nameOf(c)}: ${who}`, url)).join("")}</ul>`));
    parts.push(section(i ? "مواقع الوظائف الرسمية" : "Official job sites", `<ul>${countries.filter((e) => jobSiteOf(e.code)).map((e) => out(e.names[i], jobSiteOf(e.code))).join("")}${Object.entries(workAbroad).map(([c, [who, url]]) => out(`${nameOf(c)}: ${who}`, url)).join("")}</ul>`));
    for (const g of visaPapers) parts.push(section(g.label[i], `<ul>${g.items.map((x) => `<li>${esc(x[i])}</li>`).join("")}</ul>`));
  }
  if (path === "/jobs-careers-qatar") for (const [key, label] of Object.entries(sectors)) parts.push(section(label[i], p(employers.filter((e) => e.sector === key).map((e) => (i && e.ar) || e.name).join(i ? "، " : ", "))));
  if (path === "/official-forms-links-qatar") for (const g of linkGroups) parts.push(section(g.label[i], `<ul>${g.items.map(([name, owner, , url]) => `<li><a href="${esc(url)}" rel="noopener">${esc(owner[i])}: ${esc(name[i])}</a></li>`).join("")}</ul>`));
  if (path === "/important-numbers-qatar") for (const g of numberGroups) parts.push(section(g.label[i], `<ul>${g.items.map(([name, n, about]) => `<li><a href="tel:${n}">${esc(name[i])}: ${n}</a>. ${esc(about[i])}</li>`).join("")}</ul>`));
  if (path === "/new-in-qatar-checklist") for (const g of newcomerSteps) parts.push(section(g.label[i], g.items.map(([, name, note]) => `<h3>${esc(name[i])}</h3>${p(note[i])}`).join("")));
  if (path === "/home-check-qatar") for (const [, room, items] of checkRooms) parts.push(section(room[i], p(items.map(([, name]) => name[i]).join(i ? "، " : ", "))));
  if (path === "/free-help-qatar" || path === "/") for (const g of helpGroups) parts.push(section(g.label[i], `<ul>${g.tools.map(getToolPage).map((x) => `<li><a href="${href(x.to)}">${esc(x.label[i])}</a>: ${esc(x.description[i])}</li>`).join("")}</ul>`));
  if (path === "/qatar-map-places-visited") for (const [key, label] of Object.entries(kinds)) parts.push(section(label[i], p(places.filter((x) => x.kind === key).map((x) => x.name[i]).join(i ? "، " : ", "))));
  if (tool?.steps) parts.push(`<ol>${tool.steps.map((s) => `<li>${esc(s[i])}</li>`).join("")}</ol>`);

  // The same heading line and banner as the page itself, so it is there at once and stays put.
  return `<div id="root">
    <style>.pre-top{height:36px;background:#3D0917}.pre-bar{height:72px;display:flex;align-items:center;gap:12px;padding:0 24px;max-width:1400px;margin:0 auto}.pre-bar img{width:48px;height:48px}.pre-hero{min-height:calc(100vh - 108px)}@media(max-width:1279px){.pre-line{display:block!important}}@media(max-width:1023px){.pre-top{display:none}.pre-bar{height:64px;padding:0 16px}.pre-bar img{width:40px;height:40px}.pre-hero{min-height:calc(100vh - 112px)}}</style>
    <div class="pre-top"></div>
    <div class="bg-white"><a href="${href("/")}" class="pre-bar text-ink"><img src="${site.logo}" alt="" width="48" height="48" /><strong style="font-size:1.25rem">${esc(lang === "ar" ? "إيهان تيك" : site.shortName)}</strong></a></div>
    <div class="bg-limestone pre-line" style="display:none;height:48px;overflow:hidden;white-space:nowrap;padding:12px 16px;border-bottom:1px solid #e5e7eb">${mainServices.map(({ to, label }) => `<a href="${href(to)}" style="margin-inline-end:20px">${esc(label[i])}</a>`).join("")}</div>
    <main>
      ${topFor(path, seo, i)}
      <div style="padding:40px 8%;content-visibility:auto;contain-intrinsic-size:auto 3000px">${parts.join("")}${links([{ label: "Home", to: "/" }, ...otherLinks])}</div>
    </main></div>`;
}
const emptyRoot = '<div id="root"></div>';
if (!template.includes(emptyRoot)) throw new Error("dist/index.html has no empty #root element");

const blockRe = new RegExp(`${START}[\\s\\S]*?${END}`);
let written = 0;
const arabicTemplate = template.replace(/<html[^>]*>/, '<html lang="ar-QA" dir="rtl">');
/* Every page: those in seo.js, and one for each ready design and each product made live. */
const pages = Object.entries(seoPages).map(([path, english]) => [path, english, getArabicSeo(path)]);
for (const d of designs) { const { title, description } = wordsAbout(d); pages.push([d.path, ...[0, 1].map((i) => ({ title: title[i], description: description[i] }))]); }
for (const m of makePages) pages.push([m.to, ...[0, 1].map((i) => ({ title: m.title[i], description: m.description[i] }))]);
for (const [path, english, arabic] of pages) {
  if (!arabic) throw new Error(`No Arabic title and description for ${path} (see src/i18n)`);
  const file = path === "/" ? "index.html" : `${path.slice(1)}.html`;
  for (const [target, page, seo, lang] of [
    [resolve(dist, file), template, english, "en"],
    [resolve(dist, "ar", file), arabicTemplate, arabic, "ar"],
  ]) {
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, page.replace(/\s*<div id="loader"[^\n]*<\/div>/, "").replace(blockRe, () => headFor(path, seo, lang)).replace(emptyRoot, () => bodyFor(path, seo, lang)));
    written++;
  }
}

// Pages that work but stay out of search engines and the sitemap
const hidden = (title) => (html) => html
  .replace(blockRe, () => `${START}\n    <title>${title} | Ehan Tech Qatar</title>\n    ${END}`)
  .replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex" />');
writeFileSync(resolve(dist, "order-pictures.html"), hidden("Order pictures")(template));
writeFileSync(resolve(dist, "ar", "order-pictures.html"), hidden("صور الطلب")(arabicTemplate));

// Unknown addresses
writeFileSync(resolve(dist, "404.html"), hidden("Page not found")(template));

// Sitemap and robots
const paperNames = documentMenu[0].items.map((l) => l.label[0]).join(", ").toLowerCase();
const today = new Date().toISOString().slice(0, 10);
const priority = (p) => (p === "/" ? "1.0" : getDesign(p) ? "0.6" : navGroups.some((g) => g.divisions.some((d) => d.to === p)) ? "0.9" : "0.7");
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pages
  .map(([p]) => p)
  .flatMap((p) => [[p, "en"], [p, "ar"]])
  .map(([p, lang]) => {
    const m = mediaFor(p, lang);
    return `  <url>
    <loc>${esc(urlFor(p, lang))}</loc>
    <xhtml:link rel="alternate" hreflang="en-qa" href="${esc(urlFor(p))}"/>
    <xhtml:link rel="alternate" hreflang="ar-qa" href="${esc(urlFor(p, "ar"))}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(urlFor(p))}"/>
    <lastmod>${today}</lastmod>
    <changefreq>${p === "/" ? "weekly" : "monthly"}</changefreq>
    <priority>${priority(p)}</priority>
${[...new Set([m.share, ...picturesOf(p, lang).map((x) => x.src)])].slice(0, 900).map((src) => `    <image:image><image:loc>${esc(src)}</image:loc></image:image>`).join("\n")}
  </url>`;
  })
  .join("\n")}
</urlset>
`;
writeFileSync(resolve(dist, "sitemap.xml"), sitemap);

// Every search engine and AI assistant may read the site.
writeFileSync(resolve(dist, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);

// News and guides for feed readers and the services that follow them
const items = [
  ...updates.map((u) => ({ title: u.title, text: u.text, link: `${site.url}${u.to}`, id: `${site.url}/updates#${u.date}-${u.to.replace(/\W+/g, "-")}`, date: u.date })),
  ...articles.map((a) => ({ title: a.title, text: a.summary, link: `${site.url}/blog/${a.slug}`, id: `${site.url}/blog/${a.slug}`, date: a.date })),
];
const when = (date) => { const d = new Date(date); return Number.isNaN(d.getTime()) ? "" : `\n    <pubDate>${d.toUTCString()}</pubDate>`; };
writeFileSync(resolve(dist, "feed.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
  <title>Ehan Tech: news and guides</title>
  <link>${site.url}/</link>
  <description>${esc(seoPages["/updates"].description)}</description>
  <language>en-qa</language>
  <atom:link href="${site.url}/feed.xml" rel="self" type="application/rss+xml"/>
${items.map((x) => `  <item>
    <title>${esc(x.title[0])}</title>
    <link>${esc(x.link)}</link>
    <guid isPermaLink="false">${esc(x.id)}</guid>${when(x.date)}
    <description>${esc(x.text[0])}</description>
  </item>`).join("\n")}
</channel></rss>
`);

// A short guide to the site for AI assistants (llmstxt.org)
const line = (p) => `- [${seoPages[p].title}](${site.url}${p}): ${seoPages[p].description}`;
writeFileSync(resolve(dist, "llms.txt"), `# ${site.name}

> ${seoPages["/"].description}

Phone and WhatsApp: ${site.phoneDisplay}. Email: ${site.email}. Office: ${site.address.street}, Doha, Qatar.
Hours: ${site.hours}. ${site.friday}. Every page is also in Arabic under ${site.url}/ar.

${navGroups.map((g) => `## ${g.label}\n\n${g.divisions.flatMap((d) => [d, ...d.items]).map((l) => line(l.to)).filter((l, n, all) => all.indexOf(l) === n).join("\n")}`).join("\n\n")}

## Ready 3D designs (${designs.length}, each with sizes and materials; all at ${site.url}/designs)

${designGroups.map(([key, name]) => `- ${name[0]}: ${designs.filter((d) => d.group === key).map((d) => `[${d.name[0]}](${site.url}${d.path})`).join(", ")}`).join("\n")}

## Printing, typing and photo products to design and order online

${makePages.map((m) => `- [${m.label[0]}](${site.url}${m.to}): ${m.description[0]}`).join("\n")}

## Free tools (papers include: ${paperNames})

${toolLinks.map((l) => line(l.to)).join("\n")}

## Company

${[...companyLinks, { to: "/contact" }].map((l) => line(l.to)).join("\n")}
`);
rmSync(resolve(dist, ".vite"), { recursive: true, force: true }); // only needed above

console.log(`prerender: wrote ${written} pages, sitemap.xml (${written} URLs), robots.txt, feed.xml and llms.txt`);
