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
 * It also writes dist/sitemap.xml and dist/robots.txt.
 * Route text lives in src/data/seo.js (English) and src/i18n (Arabic);
 * banner photos in src/data/media.js.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { seoPages, fullTitle } from "../src/data/seo.js";
import { getPageMedia } from "../src/data/media.js";
import { navGroups, companyLinks, areasServed } from "../src/data/navigation.js";
import { site } from "../src/data/site.js";
import { words, getArabicSeo, fullArabicTitle } from "../src/i18n/ar.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = resolve(root, "dist");
const template = readFileSync(resolve(dist, "index.html"), "utf8");

const START = "<!--seo:start-->";
const END = "<!--seo:end-->";
if (!template.includes(START) || !template.includes(END)) {
  throw new Error("dist/index.html has no <!--seo:start--> / <!--seo:end--> block");
}

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const urlFor = (path, lang = "en") =>
  lang === "ar" ? `${site.url}/ar${path === "/" ? "" : path}` : `${site.url}${path}`;
const word = (text, lang) => (lang === "ar" && words[text]) || text;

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
for (const link of companyLinks) trail[link.to] = [{ name: link.label, path: link.to }];
const isService = (path) => Boolean(trail[path]) && !companyLinks.some((l) => l.to === path);

const business = {
  "@type": ["LocalBusiness", "GeneralContractor"],
  "@id": `${site.url}/#business`,
  name: site.name,
  legalName: site.name,
  alternateName: [site.shortName, site.arabicName],
  foundingDate: site.founded,
  url: `${site.url}/`,
  logo: site.logo,
  image: site.defaultImage,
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
    opens: "08:00",
    closes: "18:00",
  },
  sameAs: Object.values(site.social).filter(Boolean),
};

function structuredData(path, seo, media, lang) {
  const graph = [business];
  const pageUrl = urlFor(path, lang);
  graph.push({
    "@type": "WebPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: titleFor(seo, lang),
    description: seo.description,
    primaryImageOfPage: { "@type": "ImageObject", url: media.share },
    isPartOf: { "@type": "WebSite", "@id": `${site.url}/#website`, url: `${site.url}/`, name: site.shortName },
    about: { "@id": business["@id"] },
    inLanguage: lang,
  });
  if (path !== "/") {
    const here = [...(path.startsWith("/blog/") ? trail["/blog"] : []), { name: seo.title, path }];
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
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}

const titleFor = (seo, lang) => (lang === "ar" ? fullArabicTitle(seo.title) : fullTitle(seo.title));

function headFor(path, seo, lang) {
  const media = getPageMedia(path);
  const title = titleFor(seo, lang);
  const url = urlFor(path, lang);
  const tags = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(seo.description)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<link rel="alternate" hreflang="en-qa" href="${esc(urlFor(path))}" />`,
    `<link rel="alternate" hreflang="ar-qa" href="${esc(urlFor(path, "ar"))}" />`,
    `<link rel="alternate" hreflang="x-default" href="${esc(urlFor(path))}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Ehan Tech Qatar" />`,
    `<meta property="og:locale" content="${lang}_QA" />`,
    `<meta property="og:locale:alternate" content="${lang === "ar" ? "en" : "ar"}_QA" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(seo.description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(media.share)}" />`,
    `<meta property="og:image:secure_url" content="${esc(media.share)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(media.alt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(seo.description)}" />`,
    `<meta name="twitter:image" content="${esc(media.share)}" />`,
    `<meta name="twitter:image:alt" content="${esc(media.alt)}" />`,
  ];
  if (site.googleVerification) tags.push(`<meta name="google-site-verification" content="${esc(site.googleVerification)}" />`);
  if (site.twitterHandle) tags.push(`<meta name="twitter:site" content="${esc(site.twitterHandle)}" />`);
  if (site.social.facebookAppId) tags.push(`<meta property="fb:app_id" content="${esc(site.social.facebookAppId)}" />`);
  tags.push(`<script type="application/ld+json">${structuredData(path, seo, media, lang)}</script>`);
  return `${START}\n    ${tags.join("\n    ")}\n    ${END}`;
}

const blockRe = new RegExp(`${START}[\\s\\S]*?${END}`);
let written = 0;
const arabicTemplate = template.replace(/<html[^>]*>/, '<html lang="ar-QA" dir="rtl">');
for (const [path, english] of Object.entries(seoPages)) {
  const arabic = getArabicSeo(path);
  if (!arabic) throw new Error(`No Arabic title and description for ${path} (see src/i18n)`);
  const file = path === "/" ? "index.html" : `${path.slice(1)}.html`;
  for (const [target, page, seo, lang] of [
    [resolve(dist, file), template, english, "en"],
    [resolve(dist, "ar", file), arabicTemplate, arabic, "ar"],
  ]) {
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, page.replace(blockRe, () => headFor(path, seo, lang)));
    written++;
  }
}

// Sitemap and robots
const today = new Date().toISOString().slice(0, 10);
const priority = (p) => (p === "/" ? "1.0" : navGroups.some((g) => g.divisions.some((d) => d.to === p)) ? "0.9" : "0.7");
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${Object.keys(seoPages)
  .flatMap((p) => [[p, "en"], [p, "ar"]])
  .map(([p, lang]) => {
    const m = getPageMedia(p);
    return `  <url>
    <loc>${esc(urlFor(p, lang))}</loc>
    <xhtml:link rel="alternate" hreflang="en-qa" href="${esc(urlFor(p))}"/>
    <xhtml:link rel="alternate" hreflang="ar-qa" href="${esc(urlFor(p, "ar"))}"/>
    <lastmod>${today}</lastmod>
    <changefreq>${p === "/" ? "weekly" : "monthly"}</changefreq>
    <priority>${priority(p)}</priority>
    <image:image><image:loc>${esc(m.share)}</image:loc></image:image>
  </url>`;
  })
  .join("\n")}
</urlset>
`;
writeFileSync(resolve(dist, "sitemap.xml"), sitemap);

if (!existsSync(resolve(root, "public", "robots.txt"))) {
  writeFileSync(resolve(dist, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
}

console.log(`prerender: wrote ${written} pages, sitemap.xml (${written} URLs) and robots.txt`);
