// The open jobs in Qatar for the jobs page. Two sources are put together: what the employers'
// systems answer to this browser now, and public/jobs-now.json, which scripts/jobs.mjs writes.

import { detailOf, feeds, jobsOf } from "../data/jobFeeds";

const ask = async (url) => {
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 15000);
  try {
    const answer = await fetch(url, { signal: stop.signal, credentials: "omit", referrerPolicy: "no-referrer" });
    if (!answer.ok) throw new Error(`${answer.status}`);
    return await answer.json();
  } finally { clearTimeout(timer); }
};

const TOO_OLD = 30 * 86400000;
let kept = null; // { at, jobs, asked, answered, filed, emails, dead }
const savedFile = async () => {
  try {
    const file = await ask(`/jobs-now.json?d=${new Date().toISOString().slice(0, 10)}`);
    return file && Array.isArray(file.jobs) ? file : null;
  } catch { return null; }
};
const good = (j) => j && typeof j.title === "string" && typeof j.firm === "string" && /^https:\/\//.test(j.url);

/**
 * Reads everything; `onPart(state)` is called each time more has come. Within half an hour the
 * answer of before is given again, unless `fresh`.
 */
export const loadJobs = async (onPart, fresh) => {
  if (!fresh && kept && Date.now() - kept.at < 1800000) { onPart({ ...kept, done: true }); return; }
  const now = new Map(), state = { at: Date.now(), asked: 0, answered: 0, filed: "", emails: {}, dead: [] };
  const live = feeds.filter((f) => f.live);
  state.asked = live.length;
  const show = (done) => {
    const jobs = [...now.values()].flat().sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
    onPart({ ...state, jobs, done });
    if (done && state.answered) kept = { ...state, jobs };
  };
  await Promise.all([
    savedFile().then((file) => {
      if (!file) return;
      state.emails = file.emails || {};
      state.dead = file.dead || [];
      if (Date.now() - Date.parse(file.at) > TOO_OLD) return;
      state.filed = file.at;
      for (const f of feeds) if (!now.has(f.firm)) { const list = file.jobs.filter((j) => good(j) && j.firm === f.firm); if (list.length) now.set(f.firm, list); }
      show(false);
    }),
    ...live.map(async (f) => {
      // What an employer's system says now takes the place of what was written down earlier.
      try { now.set(f.firm, await jobsOf(f, ask)); state.answered += 1; show(false); } catch { /* its jobs of the last refresh stay */ }
    }),
  ]);
  show(true);
};

const adverts = new Map();
/** True when the whole advert can be shown here; the others are read on the employer's own page. */
export const hasAdvert = (job) => feeds.some((f) => f.live && f.firm === job.firm);
/** The advert of a job (see detailOf), kept while the page is open. */
export const advertOf = (job) => {
  const key = `${job.firm} ${job.id}`;
  if (!adverts.has(key)) adverts.set(key, detailOf(feeds.find((f) => f.live && f.firm === job.firm), job, ask).then((d) => ({ ...d, apply: /^https:\/\//.test(d.apply) ? d.apply : job.url }), (error) => { adverts.delete(key); throw error; }));
  return adverts.get(key);
};
