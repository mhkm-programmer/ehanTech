// Refreshes the open jobs on the jobs page. Runs by itself before every deploy, and every day when
// AUTO-JOBS.cmd is switched on. It writes public/jobs-now.json:
//   jobs    open jobs in Qatar, from the employers' own recruiting systems (src/data/jobFeeds.js)
//   emails  the address for CVs that an employer shows on its own careers page (looked for once a week)
//   dead    careers pages that no longer exist, so that the page searches instead
// It never stops a deploy: what could not be read keeps its last answer.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { employers } from "../src/data/employers.js";
import { feeds, jobsOf } from "../src/data/jobFeeds.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const file = join(root, "public", "jobs-now.json");
const WEEK = 7 * 86400000, FORGET = 30 * 86400000;
const agent = { "user-agent": "Mozilla/5.0 (compatible; EhanTechJobs/1.0; +https://www.ehantechs.com/jobs-careers-qatar)", "accept-language": "en" };
const ask = (url, kind) => fetch(url, { headers: { ...agent, accept: kind === "json" ? "application/json" : "text/html" }, redirect: "follow", signal: AbortSignal.timeout(20000) });
const getJson = async (url) => { const a = await ask(url, "json"); if (!a.ok) throw new Error(`answer ${a.status}`); return a.json(); };
const inTurns = async (list, many, work) => { let i = 0; await Promise.all(Array.from({ length: many }, async () => { while (i < list.length) { const one = list[i]; i += 1; await work(one); } })); };

const host = (url) => new URL(url).hostname.replace(/^www\./, "");
const base = (h) => h.split(".").slice(/\.(com|gov|org|edu|net|sch|co)\.[a-z]{2}$/.test(h) ? -3 : -2).join(".");
/** The address for CVs on an employer's own page: in its own domain, and of a department, not a person. */
export const emailFor = (html, sites) => {
  const plain = html.replace(/&#64;|\[at\]|\(at\)/gi, "@").replace(/%40/g, "@");
  const own = sites.map(base);
  // alemadihospital.com.qa and alemadiholding.com.qa are one house; gmail.com is not.
  const mine = (d) => own.some((o) => o === d || (/^(.{5,})/.test(d) && [...d].findIndex((c, i) => c !== o[i]) >= 6));
  const found = [...plain.matchAll(/[a-z0-9][a-z0-9._+-]*@[a-z0-9-]+(?:\.[a-z0-9-]+)+/gi)].map(([m]) => m.toLowerCase().replace(/\.$/, "")).filter((m) => mine(base(m.split("@")[1])));
  return found.find((m) => /^[^@]*(career|job|recruit|cv|resume|talent|hiring|vacanc|employment|\bhr\b|^hr)[^@]*@/.test(m)) || "";
};

const main = async () => {
  let old = { jobs: [], emails: {}, dead: [] };
  try { if (existsSync(file)) old = { ...old, ...JSON.parse(readFileSync(file, "utf8")) }; } catch { /* begin again */ }
  const now = new Date(), jobs = [], missed = [];
  await inTurns(feeds, 6, async (f) => {
    try { jobs.push(...await jobsOf(f, getJson)); } catch (e) {
      missed.push(f.firm);
      if (now - Date.parse(old.at || 0) < FORGET) jobs.push(...old.jobs.filter((j) => j.firm === f.firm));
      console.log(`  could not read ${f.firm}: ${e.message}`);
    }
  });
  if (missed.length === feeds.length) { console.log("JOBS: no answer. Is the internet on? The list of before stays."); return; }

  let { emails, dead, looked } = old;
  if (!process.argv.includes("--quick") && now - Date.parse(looked || 0) > WEEK) {
    console.log("Looking at the careers pages of the employers. This happens once a week and takes a few minutes...");
    const next = {}, gone = [];
    await inTurns(employers.filter((e) => e.careers), 14, async (e) => {
      try {
        const a = await ask(e.careers, "html");
        if (a.status === 404 || a.status === 410) { gone.push(e.name); return; }
        if (!a.ok) { if (emails[e.name]) next[e.name] = emails[e.name]; return; }
        const found = emailFor((await a.text()).slice(0, 2e6), [host(e.careers), ...(e.web ? [host(e.web)] : [])]);
        if (found) next[e.name] = found;
      } catch { if (emails[e.name]) next[e.name] = emails[e.name]; }
    });
    // A bad connection must not empty the list.
    if (gone.length < 60) { emails = next; dead = gone; looked = now.toISOString(); }
  }
  jobs.sort((a, b) => b.date.localeCompare(a.date));
  const text = `${JSON.stringify({ at: now.toISOString(), looked: looked || "", jobs, emails, dead })}\n`;
  writeFileSync(file, text);
  const built = join(root, "dist", "jobs-now.json");
  if (process.argv.includes("--built") && existsSync(join(root, "dist", "index.html"))) writeFileSync(built, text);
  console.log(`JOBS: ${jobs.length} open jobs from ${feeds.length - missed.length} employers, ${Object.keys(emails).length} email addresses for CVs.`);
};
if (process.argv[1] && fileURLToPath(import.meta.url).toLowerCase() === process.argv[1].toLowerCase()) main().catch((e) => console.log(`JOBS: not refreshed (${e.message}). The website is not affected.`));
