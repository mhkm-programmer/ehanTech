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
 * It also writes dist/sitemap.xml, dist/robots.txt and dist/404.html (sent
 * with a real "not found" status for unknown addresses).
 * Route text lives in src/data/seo.js (English) and src/i18n (Arabic);
 * banner photos in src/data/media.js.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { seoPages, fullTitle } from "../src/data/seo.js";
import { bannerSizes, getPageMedia } from "../src/data/media.js";
import { navGroups, companyLinks, toolLinks, areasServed } from "../src/data/navigation.js";
import { site } from "../src/data/site.js";
import { words, services, getArabicSeo, fullArabicTitle } from "../src/i18n/ar.js";
import { faqs } from "../src/data/faqs.js";
import { articles, getArticleByPath } from "../src/data/articles.js";
import { bodies } from "../src/pages/blogs/articleBodies.js";
import { getToolPage } from "../src/data/tools.js";
import { gallery } from "../src/data/gallery.js";
import { getPortfolioPage, portfolioPages, portfolioPath } from "../src/data/portfolio.js";
import { privacy, terms } from "../src/data/legal.js";
import { updates } from "../src/data/updates.js";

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
const otherLinks = [...toolLinks, ...companyLinks, { label: "Contact Us", to: "/contact" }];
for (const link of otherLinks) trail[link.to] = [{ name: link.label, path: link.to }];
const portfolioPaths = new Set(portfolioPages.map(portfolioPath));
const isService = (path) => Boolean(trail[path]) && !otherLinks.some((l) => l.to === path);

const business = {
  "@type": ["LocalBusiness", "GeneralContractor"],
  "@id": `${site.url}/#business`,
  name: site.name,
  legalName: site.name,
  alternateName: [site.shortName, site.arabicName],
  foundingDate: site.founded,
  url: `${site.url}/`,
  logo: `${site.url}${site.logoPng}`,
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
    opens: "07:00",
    closes: "23:59",
  },
  founder: { "@type": "Person", name: site.owner, jobTitle: "Owner and CEO" },
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    telephone: site.phone,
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
  if (path !== "/") {
    const here = [...(path.startsWith("/blog/") ? trail["/blog"] : portfolioPaths.has(path) ? trail["/portfolio"] : []), { name: seo.title, path }];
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
    });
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

function headFor(path, seo, lang) {
  const media = getPageMedia(path);
  const title = titleFor(seo, lang);
  const url = urlFor(path, lang);
  const tags = [
    `<link rel="preload" as="image" imagesrcset="${esc(media.srcSet)}" imagesizes="${bannerSizes}" fetchpriority="high" />`,
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(seo.description)}" />`,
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

// Plain content for the empty page, styled inline to match the real banner.
function bodyFor(path, seo, lang) {
  const i = lang === "ar" ? 1 : 0;
  const href = (p) => (lang === "ar" ? `/ar${p === "/" ? "" : p}` : p);
  const links = (list) =>
    `<ul>${list.map((l) => `<li><a href="${href(l.to)}">${esc(word(l.label, lang))}</a></li>`).join("")}</ul>`;
  const section = (title, html) => `<h2>${esc(title)}</h2>${html}`;
  const p = (text) => `<p>${esc(text)}</p>`;
  const parts = [];

  const divisions = navGroups.flatMap((g) => g.divisions);
  const division = divisions.find((d) => d.to === path || d.items.some((item) => item.to === path));
  const arabic = lang === "ar" && services[path];
  if (arabic) parts.push(arabic.flat(Infinity).filter((text) => typeof text === "string" && text !== seo.description).map(p).join(""));
  if (division) parts.push(section(word(division.label, lang), links([division, ...division.items].filter((l) => l.to !== path))));
  if (path === "/" || path === "/service" || path === "/sitemap") for (const d of divisions) parts.push(section(word(d.label, lang), links([d, ...d.items])));
  if (path === "/faq") for (const topic of faqs) parts.push(section(topic.topic[i], topic.items.map(({ q, a }) => `<h3>${esc(q[i])}</h3>${p(a[i])}`).join("")));
  if (path === "/blog") parts.push(links(articles.map((a) => ({ to: `/blog/${a.slug}`, label: a.title[i] }))));
  if (path === "/portfolio" || path === "/sitemap") parts.push(links(portfolioPages.map((w) => ({ to: portfolioPath(w), label: w.title[i] }))));
  const work = getPortfolioPage(path);
  if (work) {
    parts.push(gallery.filter((g) => g.category === work.category).map((g) => `<figure><img src="${g.thumb}" alt="${esc(g.caption[i])}" loading="lazy" /><figcaption>${esc(g.caption[i])}</figcaption></figure>`).join(""));
    parts.push(`<ul>${[...work.choose, ...work.send].map((x) => `<li>${esc(x[i])}</li>`).join("")}</ul>`);
  }
  const legal = { "/terms": terms, "/privacy-policy": privacy }[path];
  if (legal) for (const s of legal) parts.push(section(s.title[i], [...(s.text || []), ...(s.list || [])].map((x) => p(x[i])).join("")));
  if (path === "/updates") for (const u of updates) parts.push(section(u.title[i], p(u.date) + p(u.text[i])));
  const article = getArticleByPath(path);
  if (article) for (const part of bodies[article.slug]) parts.push(section(part.heading[i], part.text.map((text) => p(text[i])).join("")));
  const tool = getToolPage(path);
  if (tool?.steps) parts.push(`<ol>${tool.steps.map((s) => `<li>${esc(s[i])}</li>`).join("")}</ol>`);

  return `<div id="root"><main>
      <div style="background:#8A1538;color:#fff;min-height:440px;padding:140px 8% 60px">
        <h1 style="font-size:2.4rem;font-weight:700;line-height:1.15;max-width:34rem">${esc(seo.title)}</h1>
        <p style="margin-top:1rem;font-size:1.1rem;max-width:34rem">${esc(seo.description)}</p>
        <p style="margin-top:1rem"><a href="tel:${site.phone}" dir="ltr">${site.phone}</a></p>
      </div>
      <div style="padding:40px 8%">${parts.join("")}${links([{ label: "Home", to: "/" }, ...otherLinks])}</div>
    </main></div>`;
}
const emptyRoot = '<div id="root"></div>';
if (!template.includes(emptyRoot)) throw new Error("dist/index.html has no empty #root element");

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
    writeFileSync(target, page.replace(blockRe, () => headFor(path, seo, lang)).replace(emptyRoot, () => bodyFor(path, seo, lang)));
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
    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(urlFor(p))}"/>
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
