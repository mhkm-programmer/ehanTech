/**
 * Tells Bing, Yandex, Seznam, Naver and the other IndexNow search engines about every page.
 * Run it after each deploy: npm run indexnow
 * The key is not a secret. It is the name of the file public/d53e3b019d9d3b2e984e480f62a4417a.txt,
 * which shows the search engines that the site is ours. (Google does not take part: use
 * Search Console for it.)
 */
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { site } from "../src/data/site.js";

const key = "d53e3b019d9d3b2e984e480f62a4417a";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const urlList = [...readFileSync(resolve(root, "dist/sitemap.xml"), "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const answer = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: new URL(site.url).host, key, keyLocation: `${site.url}/${key}.txt`, urlList }),
});
console.log(answer.ok ? `IndexNow took ${urlList.length} addresses (${answer.status}).` : `IndexNow answered ${answer.status}: ${await answer.text()}`);
if (!answer.ok) process.exitCode = 1;
