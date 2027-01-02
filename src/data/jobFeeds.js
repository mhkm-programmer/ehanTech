// Where open jobs in Qatar are read from: the employers' own recruiting systems, which give their
// open jobs to everyone. Plain data and functions only, because both the jobs page (src/tools/liveJobs.js)
// and the refresh on your computer (scripts/jobs.mjs) use it.
//   live: the visitor's browser may ask it directly, so these are always up to date.
//   The others answer only to a computer, and are read each time the jobs are refreshed.
// `firm` is the employer's name exactly as in employers.js. Checked January 2027.

const MARRIOTT = "Marriott hotels (Marriott, W, Sheraton, Westin, St. Regis, Ritz-Carlton)";
export const feeds = [
  { firm: MARRIOTT, kind: "oracle", host: "ejwl.fa.us2.oraclecloud.com", site: "MI_CS_1", live: true },
  { firm: "Accor hotels (Fairmont, Raffles, Sofitel, Mövenpick, Pullman, ibis)", kind: "smart", id: "AccorHotel", live: true },
  { firm: "Egis", kind: "smart", id: "EgisGroup", live: true },
  { firm: "SGS", kind: "smart", id: "SGS", live: true },
  { firm: "AECOM", kind: "smart", id: "AECOM2", live: true },
  { firm: "Talabat", kind: "smart", id: "DeliveryHero", live: true },
  { firm: "HEC Paris in Qatar", kind: "smart", id: "HECParisInQatar", live: true },
  { firm: "Doka Qatar", kind: "smart", id: "UmdaschGroup", live: true },
  { firm: "Scale AI Qatar", kind: "green", id: "scaleai", live: true },
  { firm: "Hilton hotels", kind: "oracle", host: "efet.fa.us2.oraclecloud.com", site: "CX_1009" },
  { firm: "Qatar Foundation", kind: "oracle", host: "fa-eolw-saasfaprod1.fa.ocs.oraclecloud.com", site: "CX" },
  { firm: "Sidra Medicine", kind: "oracle", host: "fa-epxn-saasfaprod1.fa.ocs.oraclecloud.com", site: "CX_7001" },
  { firm: "Aspetar", kind: "oracle", host: "eipb.fa.em2.oraclecloud.com", site: "CX_5" },
  { firm: "Malomatia", kind: "oracle", host: "fa-eyhb-saasfaprod1.fa.ocs.oraclecloud.com", site: "CX_1" },
  { firm: "Milaha", kind: "oracle", host: "ejqa.fa.em2.oraclecloud.com", site: "CX_4" },
  { firm: "Landmark Group (Centrepoint, Max, Home Centre)", kind: "oracle", host: "efhi.fa.em3.oraclecloud.com", site: "CX_1" },
  { firm: "Apparel Group", kind: "oracle", host: "ediu.fa.em2.oraclecloud.com", site: "CX_1013" },
  { firm: "Al Shirawi Qatar", kind: "oracle", host: "eijc.fa.em2.oraclecloud.com", site: "CX" },
  { firm: "Qatar Investment Authority", kind: "oracle", host: "fa-esgr-saasfaprod1.fa.ocs.oraclecloud.com", site: "CX_1" },
];

const inQatar = (s) => /\b(qatar|doha|lusail|al khor|al wakra|ras laffan|mesaieed|dukhan)\b/i.test(s || "");
const day = (s) => (/^\d{4}-\d{2}-\d{2}/.exec(s || "") || [""])[0];
const town = (s) => { const first = (s || "").split(/[,;]/)[0].trim(); return !first || /^qatar$/i.test(first) ? "" : first.slice(0, 40); };
/** Takes the system's own codes out of a job's name. */
const tidy = (s) => String(s || "").replace(/^\d{6,}\.\s*/, "").replace(/_.*$/, "").replace(/\s+/g, " ").trim().slice(0, 110);

/** Every address that has to be read for a feed. `seen` is how many jobs the pages before have given. */
const PAGE = { smart: 100, oracle: 100, green: 1e6 };
const address = (f, seen) => ({
  smart: () => `https://api.smartrecruiters.com/v1/companies/${f.id}/postings?country=qa&limit=100&offset=${seen}`,
  oracle: () => `https://${f.host}/hcmRestApi/resources/latest/recruitingCEJobRequisitions?onlyData=true&expand=requisitionList.secondaryLocations&finder=findReqs;siteNumber=${f.site},location=Qatar,limit=100,offset=${seen},sortBy=POSTING_DATES_DESC`,
  green: () => `https://boards-api.greenhouse.io/v1/boards/${f.id}/jobs`,
}[f.kind]());

/** The hotel or brand inside a group, when the group says it. */
const brandOf = (f, j) => { const field = (name) => j.customField?.find((c) => name.test(c.fieldLabel))?.valueLabel || ""; const brand = field(/^hotel region/i) || field(/^brands?$/i); return brand && !f.firm.toLowerCase().includes(brand.toLowerCase()) ? { brand: brand.replace(/\b([A-Z])([A-Z]{3,})\b/g, (_, a, b) => a + b.toLowerCase()).slice(0, 60) } : {}; };

/** What came back, as [how many there are in all, the rows of this page, the jobs in Qatar]. */
const read = {
  smart: (f, got) => [got.totalFound, got.content, got.content.filter((j) => j.location?.country === "qa").map((j) => ({ id: j.id, title: tidy(j.name), place: town(j.location.city), date: day(j.releasedDate), url: `https://jobs.smartrecruiters.com/${f.id}/${j.id}`, type: j.typeOfEmployment?.label || "", ...brandOf(f, j) }))],
  oracle: (f, got) => {
    const { TotalJobsCount, requisitionList: list = [] } = got.items[0];
    return [TotalJobsCount, list, list.filter((j) => j.PrimaryLocationCountry === "QA").map((j) => ({ id: String(j.Id), title: tidy(j.Title), place: town(j.PrimaryLocation), date: day(j.PostedDate), url: `https://${f.host}/hcmUI/CandidateExperience/en/sites/${f.site}/job/${j.Id}` }))];
  },
  green: (f, got) => [got.jobs.length, got.jobs, got.jobs.filter((j) => inQatar(j.location?.name)).map((j) => ({ id: String(j.id), title: tidy(j.title), place: "Doha", date: day(j.first_published || j.updated_at), url: j.absolute_url }))],
};

const label = (x) => (typeof x === "string" ? x : x?.label || "");
/** The whole advert of one job, straight from the employer: { type, level, field, closes, ref, apply, parts: [[heading, html]] }. */
export const detailOf = async (f, job, get) => {
  if (f.kind === "smart") {
    const d = await get(`https://api.smartrecruiters.com/v1/companies/${f.id}/postings/${job.id}`);
    const s = d.jobAd?.sections || {};
    return { type: label(d.typeOfEmployment), level: label(d.experienceLevel), field: d.department?.label || (d.function?.id === "other" ? "" : label(d.function)), closes: day(d.unpublishOn), ref: d.refNumber || "", apply: d.applyUrl, parts: ["jobDescription", "qualifications", "additionalInformation", "companyDescription"].map((k) => [k, s[k]?.text || ""]) };
  }
  if (f.kind === "oracle") {
    const got = await get(`https://${f.host}/hcmRestApi/resources/latest/recruitingCEJobRequisitionDetails?expand=all&onlyData=true&finder=ById;Id=%22${encodeURIComponent(job.id)}%22,siteNumber=${f.site}`);
    const d = got.items[0];
    return { type: d.JobSchedule || "", level: d.RequisitionType || "", field: d.Category || d.JobFunction || "", closes: day(d.ExternalPostedEndDate), ref: String(d.Id), apply: job.url, parts: [["jobDescription", d.ExternalDescriptionStr], ["responsibilities", d.ExternalResponsibilitiesStr], ["qualifications", d.ExternalQualificationsStr], ["companyDescription", d.OrganizationDescriptionStr || d.CorporateDescriptionStr]].map(([k, v]) => [k, v || ""]) };
  }
  const d = await get(`https://boards-api.greenhouse.io/v1/boards/${f.id}/jobs/${job.id}`);
  return { type: "", level: "", field: d.departments?.[0]?.name || "", closes: day(d.application_deadline), ref: "", apply: job.url, parts: [["jobDescription", d.content || ""]] };
};

const OLDEST = 200; // days: older ones have usually been forgotten, not left open
/** The open jobs in Qatar of one employer, newest first. `get(url)` gives the answer as an object. */
export const jobsOf = async (f, get, now = Date.now()) => {
  const all = [];
  for (let seen = 0, turn = 0; turn < 6; turn += 1) {
    const [total, rows, jobs] = read[f.kind](f, await get(address(f, seen)));
    all.push(...jobs);
    seen += rows.length;
    if (!rows.length || seen >= total || rows.length < PAGE[f.kind]) break;
  }
  const ids = new Set();
  return all.filter((j) => j.title && /^https:\/\//.test(j.url) && !ids.has(j.id) && ids.add(j.id) && (!j.date || now - Date.parse(j.date) < OLDEST * 86400000)).map((j) => ({ ...j, firm: f.firm }));
};

/* What kind of work a job is, from the words in its name. The first that fits counts. */
const kinds = [
  ["health", ["Health care", "الرعاية الصحية"], /nurs|physician|doctor|clinic|medic(?!al writer)|patient|pharma|physio|surg|radiolog|laborator|lab tech|dent|therap(?!.*spa)|psych|midwi|pathol|cssd/i],
  ["it", ["IT and technology", "التقنية"], /software|developer|data|cyber|network|\bit\b|siem|cloud|systems? (engineer|admin)|solutions? (engineer|architect)|machine learning|\bai\b|devops|digital|infrastructure arch/i],
  ["food", ["Kitchen and restaurants", "المطابخ والمطاعم"], /chef|cook|commis|kitchen|barista|bar(tender|man| )|waiter|waitress|host(ess)?\b|restaurant|dining|f ?& ?b|f&b|food|steward|pastry|baker|butcher|banquet|culinary|sommelier|demi/i],
  ["hotel", ["Hotels and guests", "الفنادق والضيافة"], /guest|front (office|desk)|concierge|bell|valet|housekeep|room attendant|laundry|spa\b|recreation|butler|reservation|night audit|hotel|lifeguard|wellness|door(man|person)|rooms? /i],
  ["build", ["Engineering and construction", "الهندسة والبناء"], /engineer|architect|site|construct|survey|draught|draft|planner|planning|technician|electric|plumb|mechanic|hvac|welder|inspector|hse|safety|qa\/?qc|maintenance|scaffold|cad|bim|marine|facilit|carpent|paint(er)?\b/i],
  ["sell", ["Shops and sales", "المتاجر والمبيعات"], /sales|store|retail|merchandis|cashier|brand|visual|stock|account (manager|executive)|business develop|customer/i],
  ["move", ["Drivers and logistics", "السائقون والخدمات اللوجستية"], /driver|logistic|warehouse|transport|supply chain|procure|purchas|buyer|inventory|fleet|rider|cargo|crew|vessel/i],
  ["teach", ["Education and research", "التعليم والبحث"], /teach|lectur|professor|research|instructor|tutor|librar|academic|faculty|curricul|trainer|coach|education|learning|school/i],
  ["office", ["Office, finance and HR", "المكاتب والمالية والموارد البشرية"], /account|financ|audit|payroll|\bhr\b|human res|talent|recruit|admin|secret|assistant|legal|counsel|officer|manager|director|coordinat|analyst|specialist|consultant|market|communicat|public relation|executive|intern\b|invest|policy|program/i],
];
export const workKinds = [...kinds.map(([key, label]) => [key, label]), ["other", ["Other work", "أعمال أخرى"]]];
export const kindOfJob = (title) => kinds.find(([, , rule]) => rule.test(title))?.[0] || "other";
/** Jobs that are only for citizens say so in their name. */
export const forQataris = (title) => /qatari[sz]ation|qatari (national|only)|for qataris|nationals? only|al nokheda/i.test(title);
