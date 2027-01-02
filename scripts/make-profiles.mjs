/**
 * Writes the company profiles offered on the Portfolio page, in English and
 * Arabic, to public/downloads/. The text comes from src/data and src/i18n, so
 * run this again after changing services, the address or the phone number:
 *
 *   npm run profiles
 *
 * It prints the pages with Google Chrome or Edge, and needs the internet for
 * the photos. Set CHROME to the browser's path if it is not found.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { areasServed, navGroups } from "../src/data/navigation.js";
import { getPageMedia } from "../src/data/media.js";
import { registration, steps } from "../src/data/company.js";
import { gallery } from "../src/data/gallery.js";
import { designGroups, designs, sizeOfDesign } from "../src/data/designs.js";
import { profiles } from "../src/data/profiles.js";
import { site } from "../src/data/site.js";
import { services, words } from "../src/i18n/arSource.js";
import { intros, points } from "./profileText.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const asset = (path) => pathToFileURL(join(root, "public", path)).href;
const browser = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((path) => path && existsSync(path));
if (!browser) throw new Error("No Chrome or Edge found. Set CHROME to its path.");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const divisions = navGroups.flatMap((g) => g.divisions);
const photo = (path) => esc(getPageMedia(path).image.replace("auto=format", "fm=jpg").replace(/w=\d+/, "w=1300"));
const ltr = (text) => `<bdi dir="ltr">${esc(text)}</bdi>`;

const css = `
@font-face { font-family: R; src: url("${asset("fonts/readex-pro-latin.woff2")}"); font-weight: 160 700; unicode-range: U+0000-05FF, U+2000-2BFF; }
@font-face { font-family: R; src: url("${asset("fonts/readex-pro-arabic.woff2")}"); font-weight: 160 700; unicode-range: U+0600-06FF, U+0750-077F, U+08A0-08FF, U+FB50-FDFF, U+FE70-FEFF; }
@page { size: 210mm 297mm; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font: 400 10pt/1.55 R, sans-serif; color: #1d1a1b; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { position: relative; width: 210mm; height: 297mm; overflow: hidden; break-after: page; }
.page:last-child { break-after: auto; }
.in { padding: 0 18mm; }
h1 { font-size: 34pt; line-height: 1.12; font-weight: 700; letter-spacing: -.01em; }
h2 { font-size: 23pt; line-height: 1.2; font-weight: 700; }
h3 { font-size: 11.5pt; line-height: 1.35; font-weight: 600; color: #8A1538; }
[dir=rtl] h1 { letter-spacing: 0; line-height: 1.35; }
img { display: block; object-fit: cover; }
.cover { background: #8A1538; color: #fff; }
.cover > img { width: 210mm; height: 158mm; }
.edge { position: absolute; inset-block: 158mm 0; inset-inline-start: 0; width: 26mm; height: 139mm; }
[dir=rtl] .edge { transform: scaleX(-1); }
.cover .text { position: absolute; inset-inline: 38mm 18mm; top: 174mm; }
.cover .sub { margin-top: 4mm; font-size: 13pt; color: #ffffffd9; }
.cover .foot { position: absolute; inset-inline: 38mm 18mm; bottom: 16mm; font-size: 9.5pt; line-height: 1.7; }
.logo { position: absolute; top: 14mm; inset-inline-start: 18mm; width: 25mm; height: 25mm; }
.lead { margin-top: 5mm; font-size: 12pt; line-height: 1.6; max-width: 150mm; }
dl { margin-top: 9mm; border-bottom: .25mm solid #d9d4cb; }
dl div { display: grid; grid-template-columns: 48mm 1fr; gap: 4mm; padding: 2.6mm 0; border-top: .25mm solid #d9d4cb; }
dt { color: #6b6460; } dd { font-weight: 600; }
.steps { margin-top: 5mm; display: grid; grid-template-columns: 1fr 1fr; gap: 6mm 10mm; list-style: none; }
.steps li { display: grid; grid-template-columns: 9mm 1fr; }
.steps b { font-size: 17pt; line-height: 1.1; color: #8A1538; }
.steps h3 { color: #1d1a1b; }
.band { width: 210mm; height: 74mm; }
.grid { margin-top: 7mm; display: grid; grid-template-columns: 1fr 1fr; column-gap: 11mm; }
.grid > div { border-top: .25mm solid #d9d4cb; padding: 2.5mm 0 2.8mm; break-inside: avoid; }
.many { font-size: 8.8pt; line-height: 1.5; }
.few { row-gap: 2mm; } .few > div { padding: 4mm 0; }
.few ul { margin-top: 2mm; padding-inline-start: 4.5mm; } .few li::marker { color: #8A1538; }
.big { display: grid; grid-template-columns: 74mm 1fr; gap: 10mm; margin-top: 10mm; }
.big img { width: 74mm; height: 96mm; }
.big h2 { color: #8A1538; } .big ul { margin-top: 4mm; padding-inline-start: 5mm; font-size: 11pt; line-height: 1.85; } .big li::marker { color: #8A1538; }
.photos { margin-top: 7mm; display: grid; grid-template-columns: 1fr 1fr; gap: 5mm 6mm; }
.photos img { width: 100%; height: 50mm; } .photos p { margin-top: 1.2mm; font-size: 9pt; color: #6b6460; }
.end { background: #8A1538; color: #fff; }
.end dl, .end dl div { border-color: #ffffff47; } .end dt { color: #ffffffbf; } .end dd { font-size: 12pt; }
.no { position: absolute; bottom: 8mm; inset-inline: 18mm; display: flex; justify-content: space-between; font-size: 8pt; color: #6b6460; }
`;

const say = {
  en: { profile: "Company profile", about: "About the company", how: "How we work", areas: "Where we work", photos: "Photos from our sites", contact: "Talk to us", call: "Phone and WhatsApp", email: "Email", hours: "Opening hours", address: "Address", web: "Website", quote: "Send photos, a drawing or a short description. You can also design products, work out quantities and make a quotation on our website.", note: "Photos on the cover and service pages are illustrations." },
  ar: { profile: "ملف الشركة", about: "عن الشركة", how: "كيف نعمل", areas: "مناطق العمل", photos: "صور من مواقعنا", contact: "تواصل معنا", call: "الهاتف وواتساب", email: "البريد الإلكتروني", hours: "ساعات العمل", address: "العنوان", web: "الموقع الإلكتروني", quote: "أرسل لنا صوراً أو مخططاً أو وصفاً قصيراً. ويمكنك أيضاً تصميم المنتجات وحساب الكميات وإنشاء عرض سعر في موقعنا.", note: "صور الغلاف وصفحات الخدمات توضيحية." },
};
const addressAr = "محل 304، سوق الحراج، مبنى 30، شارع 850، منطقة 26، نجمة، الدوحة - قطر";

/** The points as one sentence-like line. Names and short forms keep their capitals. */
const inLine = (list, arabic) =>
  arabic ? list.join("، ") : list.map((x, n) => (n && /^[A-Z][a-z]/.test(x) && !/^(Arabic|Google|Facebook|LinkedIn)/.test(x) ? x[0].toLowerCase() + x.slice(1) : x)).join(", ");

/** The white panel at the edge of the cover, with a slanted side. */
const edge = `<svg class="edge" viewBox="0 0 26 139" preserveAspectRatio="none"><path fill="#fff" d="M0 0H26L12 139H0Z"/></svg>`;

/** Chrome keeps JPEG photos as they are in a PDF, but stores WebP ones many times larger. */
const toJpeg = `addEventListener("load", () => document.querySelectorAll('img[src$=".webp"]').forEach((img) => {
  const c = Object.assign(document.createElement("canvas"), { width: img.naturalWidth, height: img.naturalHeight });
  c.getContext("2d").drawImage(img, 0, 0);
  img.src = c.toDataURL("image/jpeg", 0.82);
}))`;

function html(profile, lang) {
  const [i, w] = [lang === "ar" ? 1 : 0, say[lang]];
  const word = (text) => (i && words[text]) || text;
  const intro = (path) => (i ? services[path][0] : intros[path]);
  const list = (path) => (i ? services[path][1].slice(0, 5) : points[path]);
  const address = i ? addressAr : `${site.address.street}, Doha - Qatar`;
  const title = profile.title[i];
  let count = 1;
  const page = (body, kind = "") => {
    count++;
    return `<section class="page ${kind}">${body}${kind ? "" : `<p class="no"><span>${esc(site.name)}</span><span>${count}</span></p>`}</section>`;
  };
  const division = (path) => {
    const d = divisions.find(({ to }) => to === path);
    const items = d.items.map(({ to, label }) => [to, word(label)]);
    if (profile.large) {
      const pairs = items.reduce((all, item, n) => (n % 2 ? all.at(-1).push(item) : all.push([item]), all), []);
      return pairs.map((pair) => page(`<div class="in" style="padding-top:14mm">${pair.map(([to, label]) => `<div class="big"><img src="${photo(to)}" alt=""><div><h2>${esc(label)}</h2><p class="lead" style="font-size:10.5pt">${esc(intro(to))}</p><ul>${list(to).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div></div>`).join("")}</div>`)).join("");
    }
    const many = items.length > 6;
    const cells = items.map(([to, label]) => `<div><h3>${esc(label)}</h3>${many ? `<p>${esc(inLine(list(to), i))}</p>` : `<p>${esc(intro(to))}</p><ul>${list(to).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`}</div>`);
    return page(`<img class="band" src="${photo(profile.bands?.[path] || path)}" alt=""><div class="in" style="padding-top:9mm"><h2>${esc(word(d.label))}</h2>${many ? `<p class="lead" style="margin-top:2.5mm;font-size:10.5pt">${esc(intro(path))}</p>` : ""}<div class="grid ${many ? "many" : "few"}">${cells.join("")}</div></div>`);
  };
  const rows = (pairs) => `<dl>${pairs.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${b}</dd></div>`).join("")}</dl>`;

  const pages = [
    `<section class="page cover"><img src="${photo(profile.photo)}" alt=""><img class="logo" style="width:25mm;height:25mm" src="${asset("logo.svg")}" alt="">${edge}<div class="text"><h1>${esc(title)}</h1><p class="sub">${esc(profile.text[i])}</p></div><p class="foot"><b>${esc(site.name)}</b><br>${esc(w.profile)}<br>${ltr(site.phoneDisplay)}<br>${ltr(site.domain)}</p></section>`,
    page(`<div class="in" style="padding-top:22mm"><h2>${esc(w.about)}</h2><p class="lead">${esc(profile.about[i])}</p>${rows(registration.slice(0, 3).map(({ label, value }) => [label[i], esc(value[i])]).concat([[w.address, esc(address)]]))}
      <h2 style="margin-top:14mm;font-size:17pt">${esc(w.how)}</h2><ol class="steps">${steps.map((s, n) => `<li><b>${n + 1}</b><div><h3>${esc(s.title[i])}</h3><p>${esc(s.text[i])}</p></div></li>`).join("")}</ol>
      <h2 style="margin-top:14mm;font-size:17pt">${esc(w.areas)}</h2><p style="margin-top:3mm;font-size:11pt">${esc(areasServed.map(word).join(i ? "، " : ", "))}</p></div>`),
    ...profile.divisions.map(division),
    ...(profile.photos ? [page(`<div class="in" style="padding-top:20mm"><h2>${esc(w.photos)}</h2><div class="photos">${profile.photos.map((name) => gallery.find((p) => p.src === `/photos/${name}.webp`)).map((p) => `<div><img src="${asset(p.src.slice(1))}" alt=""><p>${esc(p.caption[i])}</p></div>`).join("")}</div></div>`)] : []),
    page(`<div class="in" style="padding-top:34mm"><img src="${asset("logo.svg")}" alt="" style="width:30mm;height:30mm"><h1 style="margin-top:14mm">${esc(w.contact)}</h1><p class="lead">${esc(w.quote)}</p>${rows([[w.call, ltr(site.phoneDisplay)], [w.email, ltr(site.email)], [w.web, ltr(site.url.replace("https://", ""))], [w.address, esc(address)], [w.hours, [site.hours, site.friday, site.whatsappHours].map((h) => esc(word(h))).join("<br>")]])}</div><p style="position:absolute;bottom:12mm;inset-inline:18mm;font-size:8.5pt;opacity:.75">${esc(w.note)}</p>`, "end"),
  ];
  return `<!doctype html><html lang="${lang}" dir="${i ? "rtl" : "ltr"}"><meta charset="utf-8"><title>${esc(`${title} | ${site.shortName}`)}</title><style>${css}</style><body>${pages.join("")}<script>${toJpeg}</script></body></html>`;
}

/** The Design Book: a cover, the list of chapters, then twelve designs on each page, each with a link to change it. */
function bookHtml(profile, lang, pictures) {
  const [i, w] = [lang === "ar" ? 1 : 0, say[lang]];
  const at = (path) => `${site.url}${i ? "/ar" : ""}${path}`;
  const pic = (d) => pathToFileURL(join(pictures, `${d.key}.webp`)).href;
  const chapters = designGroups.map(([key, name]) => [name[i], designs.filter((d) => d.group === key)]).filter(([, list]) => list.length);
  let count = 2;
  const pages = [], index = [];
  for (const [name, list] of chapters) {
    index.push([name, list.length, count + 1, list[Math.min(2, list.length - 1)]]);
    for (let k = 0; k < list.length; k += 12) {
      count += 1;
      const cells = list.slice(k, k + 12).map((d) => `<a class="design" href="${esc(at(d.path))}"><img src="${pic(d)}" alt=""><b>${esc(d.name[i])}</b><span dir="ltr">${d.home ? `${Math.round(d.size[0] / 10000)} m²` : `${sizeOfDesign(d)} cm`}</span></a>`);
      pages.push(`<section class="page"${k ? "" : ` id="c${index.length}"`}><div class="in" style="padding-top:13mm"><h2 style="font-size:18pt">${esc(name)}</h2><div class="designs">${cells.join("")}</div></div><p class="no"><span>${ltr(site.domain)}</span><span>${ltr(site.phoneDisplay)}</span><span>${count}</span></p></section>`);
    }
  }
  const note = i ? "هذه تصاميم ثلاثية الأبعاد وليست صور أعمال منفذة. يمكن تغيير كل مقاس ولون وخامة. اضغط على أي تصميم لفتحه وتعديله وطلب السعر." : "These are 3D designs, not photos of finished jobs. Every size, colour and material can change. Press a design to open it, change it and ask for a price.";
  const front = ["set-library", "kitchengreen", "home-beach", "karakstand", "villadoor", "set-family"].map((key) => designs.find((d) => d.key === key)).filter(Boolean);
  const styles = `.designs{margin-top:5mm;display:grid;grid-template-columns:repeat(3,1fr);gap:8mm 5mm}.design{display:block;color:inherit;text-decoration:none;font-size:8.6pt;line-height:1.35}.design img{width:100%;height:42mm;border:.25mm solid #e5e0d8;margin-bottom:1.2mm}.design b{display:block;font-weight:600}.design span{color:#6b6460}.front{display:grid;grid-template-columns:1fr 1fr;height:190mm}.front img{width:105mm;height:63.4mm}.list{margin-top:8mm;display:grid;grid-template-columns:1fr 1fr;gap:4mm 9mm}.list a{display:grid;grid-template-columns:24mm 1fr auto;gap:4mm;align-items:center;color:inherit;text-decoration:none;border-bottom:.25mm solid #d9d4cb;padding-bottom:3mm}.list img{width:24mm;height:18mm}.list span{color:#6b6460;font-size:9pt}`;
  return `<!doctype html><html lang="${lang}" dir="${i ? "rtl" : "ltr"}"><meta charset="utf-8"><title>${esc(`${profile.title[i]} | ${site.shortName}`)}</title><style>${css}${styles}</style><body>
    <section class="page cover"><div class="front">${front.map((d) => `<img src="${pic(d)}" alt="">`).join("")}</div><div class="in" style="padding-top:12mm;display:flex;gap:10mm;align-items:center"><img src="${asset("logo.svg")}" alt="" style="width:28mm;height:28mm"><div><h1>${esc(profile.title[i])}</h1><p style="margin-top:3mm;font-size:12.5pt">${esc(i ? site.arabicName : site.name)}</p></div></div><p class="in" style="margin-top:8mm;font-size:11pt">${ltr(site.domain)} &nbsp; ${ltr(site.phoneDisplay)}</p></section>
    <section class="page"><div class="in" style="padding-top:18mm"><h2>${esc(i ? "المحتويات" : "Contents")}</h2><p class="lead" style="font-size:10.5pt">${esc(note)}</p><div class="list">${index.map(([name, n, page, d], k) => `<a href="#c${k + 1}"><img src="${pic(d)}" alt=""><div><h3>${esc(name)}</h3><span>${i ? `عدد التصاميم: ${n}` : `${n} designs`}</span></div><b>${page}</b></a>`).join("")}</div></div><p class="no"><span>${esc(site.name)}</span><span>2</span></p></section>
    ${pages.join("")}
    <section class="page end"><div class="in" style="padding-top:34mm"><img src="${asset("logo.svg")}" alt="" style="width:30mm;height:30mm"><h1 style="margin-top:14mm">${esc(w.contact)}</h1><p class="lead">${esc(w.quote)}</p><dl>${[[w.call, ltr(site.phoneDisplay)], [w.email, ltr(site.email)], [w.address, esc(i ? addressAr : `${site.address.street}, Doha - Qatar`)], [w.web, ltr(site.domain)]].map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${b}</dd></div>`).join("")}</dl></div></section>
    <script>${toJpeg.replace("c.width = ", "").replace("width: img.naturalWidth, height: img.naturalHeight", "width: 480, height: 360").replace("drawImage(img, 0, 0)", "drawImage(img, 0, 0, 480, 360)").replace("0.82", "0.74")}</script></body></html>`;
}
/** Takes the pictures of the designs out of their pack. */
const unpack = (into) => {
  mkdirSync(into, { recursive: true });
  const pack = readFileSync(join(root, "scripts/designs.pack"));
  let at = 4 + pack.readUInt32LE(0);
  for (const [name, size] of JSON.parse(pack.subarray(4, at))) { writeFileSync(join(into, name), pack.subarray(at, at + size)); at += size; }
  return into;
};

const folder = join(root, "public/downloads");
mkdirSync(folder, { recursive: true });
const temp = mkdtempSync(join(tmpdir(), "profiles-"));
const pictures = unpack(join(temp, "designs"));
// `npm run profiles -- book` makes only the files with that word in their name.
const only = process.argv[2];
for (const profile of profiles.filter((p) => !only || p.file.en.includes(only)))
  for (const lang of ["en", "ar"]) {
    const source = join(temp, "page.html");
    const out = join(root, "public", profile.file[lang]);
    writeFileSync(source, profile.book ? bookHtml(profile, lang, pictures) : html(profile, lang));
    execFileSync(browser, ["--headless=new", "--disable-gpu", "--allow-file-access-from-files", `--user-data-dir=${join(temp, "chrome")}`, "--no-pdf-header-footer", "--virtual-time-budget=20000", `--print-to-pdf=${out}`, pathToFileURL(source).href], { stdio: "ignore", timeout: 120000 });
    console.log(profile.file[lang], `${Math.round(statSync(out).size / 1024)} KB`);
  }
rmSync(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
