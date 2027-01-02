// Where to book the visa appointment, insurance, tickets and hotels, and where the official jobs
// and events of each country are. Official sites only; most were opened in January 2027. Parked or
// dead addresses must not come in here, so open a new one before adding it.

const one = (name) => `https://visa.vfsglobal.com/one-pager/${name}/qatar/english/`;
const vfs = (code) => `https://visa.vfsglobal.com/qat/en/${code}/`;
/** Visa centres in Doha: [name, address, the country that runs it when it is another one]. */
export const visaCentres = {
  GB: ["VFS Global", vfs("gbr")], FR: ["VFS Global", vfs("fra")], CA: ["VFS Global", vfs("can")], AU: ["VFS Global", vfs("aus")],
  HU: ["VFS Global", vfs("hun")], DK: ["VFS Global", vfs("hun"), "HU"], LV: ["VFS Global", vfs("hun"), "HU"],
  DE: ["VFS Global", one("germany")], AT: ["VFS Global", one("germany"), "DE"], SI: ["VFS Global", one("germany"), "DE"], FI: ["VFS Global", one("finland")],
  NL: ["VFS Global", one("netherlands")], SE: ["VFS Global", one("netherlands"), "NL"], SK: ["VFS Global", one("netherlands"), "NL"],
  IT: ["VFS Global", one("italy")], GR: ["VFS Global", one("greece")], BE: ["VFS Global", one("belgium")], CH: ["VFS Global", one("switzerland")],
  HR: ["VFS Global", one("croatia")], PT: ["VFS Global", one("portugal")], BG: ["VFS Global", one("bulgaria")], NO: ["VFS Global", one("norway")], UA: ["VFS Global", one("ukraine")],
  ES: ["BLS International", "https://qatar.blsspainvisa.com/"], US: ["US Embassy", "https://www.usvisascheduling.com/"],
};

const eures = "https://eures.europa.eu/index_en";
/** The public job site of each country. */
const jobSites = {
  CA: "https://www.jobbank.gc.ca/findajob/foreign-candidates", DE: "https://www.make-it-in-germany.com/en/working-in-germany/job-listings", AU: "https://www.workforceaustralia.gov.au/",
  NZ: "https://www.immigration.govt.nz/", GB: "https://www.gov.uk/find-a-job", IE: "https://jobsireland.ie/", US: "https://seasonaljobs.dol.gov/", SG: "https://www.mycareersfuture.gov.sg/",
  JP: "https://www.hellowork.mhlw.go.jp/", KR: "https://www.eps.go.kr/", TR: "https://www.iskur.gov.tr/", SE: "https://arbetsformedlingen.se/", NO: "https://arbeidsplassen.nav.no/",
  FI: "https://tyomarkkinatori.fi/en", AT: "https://www.ams.at/", CH: "https://www.job-room.ch/", PT: "https://www.iefp.pt/", ES: "https://www.sepe.es/", BE: "https://www.leforem.be/",
  HR: "https://www.hzz.hr/", FR: "https://www.francetravail.fr/", ZA: "https://essa.labour.gov.za/",
  ...Object.fromEntries("BG CY CZ DK GR HU IT LV NL PL RO SI SK".split(" ").map((c) => [c, eures])),
};
/** Government offices that list approved jobs abroad for their own citizens. */
export const workAbroad = {
  IN: ["eMigrate", "https://www.emigrate.gov.in/"], BD: ["Overseas Employment Platform", "https://www.oep.gov.bd/"], PK: ["Bureau of Emigration", "https://beoe.gov.pk/foreign-jobs"],
  LK: ["SLBFE", "https://www.slbfe.lk/"], NP: ["Department of Foreign Employment", "https://dofe.gov.np/"], PH: ["Department of Migrant Workers", "https://dmw.gov.ph/"],
  KE: ["NEAIMS", "https://neaims.go.ke/"], ET: ["Labour Market Information System", "https://lmis.gov.et/"], UG: ["EEMIS", "https://eemis.mglsd.go.ug/"], ID: ["SIAPkerja", "https://siapkerja.kemnaker.go.id/"],
};
export const jobSiteOf = (code) => jobSites[code];
export const isEures = (code) => jobSites[code] === eures;

/** Official visitor sites, with what is on. */
export const visitSites = {
  AU: "https://www.australia.com/", AT: "https://www.austria.info/", AZ: "https://azerbaijan.travel/", AM: "https://armenia.travel/", BH: "https://www.bahrain.com/", CA: "https://travel.destinationcanada.com/",
  CH: "https://www.myswitzerland.com/", CZ: "https://www.visitczechia.com/", DE: "https://www.germany.travel/", DK: "https://www.visitdenmark.com/", ES: "https://www.spain.info/gcc/en/", FI: "https://www.visitfinland.com/",
  FR: "https://www.france.fr/", GB: "https://www.visitbritain.com/", GE: "https://georgia.travel/", GR: "https://www.visitgreece.gr/", HR: "https://croatia.hr/", HU: "https://visithungary.com/",
  ID: "https://www.indonesia.travel/", IN: "https://www.incredibleindia.gov.in/", IT: "https://www.italia.it/en", JO: "https://international.visitjordan.com/", JP: "https://www.japan.travel/", KE: "https://magicalkenya.com/",
  KR: "https://english.visitkorea.or.kr/", KZ: "https://kazakhstan.travel/", LK: "https://www.srilanka.travel/", MA: "https://www.visitmorocco.com/", MV: "https://visitmaldives.com/", MY: "https://www.malaysia.travel/",
  NL: "https://www.holland.com/", NO: "https://www.visitnorway.com/", PT: "https://www.visitportugal.com/", RW: "https://visitrwanda.com/", SA: "https://www.visitsaudi.com/", SE: "https://visitsweden.com/",
  SG: "https://www.visitsingapore.com/", TH: "https://www.tourismthailand.org/", TN: "https://www.discovertunisia.com/", TR: "https://goturkiye.com/", TZ: "https://www.tanzaniatourism.go.tz/", AE: "https://www.visitdubai.com/",
  VN: "https://vietnam.travel/", ZA: "https://www.southafrica.net/",
};

/* Links that are the same for every country. `to` is the English name of the country. */
export const insurance = [["QIC", "https://qic.online/en/schengen-travel-insurance"], ["Qatar Islamic Insurance", "https://www.qiic.com.qa/"]];
export const schengenInsurers = "https://doha.diplo.de/qa-en/service/visa/schengenvisa/-/2583276";
/** The European Commission's own page on when, where and how to apply. */
export const schengenRules = "https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/applying-schengen-visa_en";
export const flights = (to) => [["Google Flights", `https://www.google.com/travel/flights?q=${encodeURIComponent(to ? `Flights from Doha to ${to}` : "Flights from Doha")}`], ["Qatar Airways", "https://www.qatarairways.com/en/payment-options/hold-my-booking.html"]];
export const hotels = (to) => [["Booking.com", to ? `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(to)}` : "https://www.booking.com/"], ["Agoda", "https://www.agoda.com/"]];
export const events = [
  [["Events in Qatar", "فعاليات قطر"], ["The official Qatar calendar: shows, sport, festivals", "تقويم قطر الرسمي: عروض ورياضة ومهرجانات"], "https://visitqatar.com/intl-en/events-calendar"],
  [["European Job Days", "أيام التوظيف الأوروبية"], ["Free online job fairs of the European Union", "معارض توظيف مجانية عبر الإنترنت من الاتحاد الأوروبي"], "https://europeanjobdays.eu/en"],
  [["Jobs in Europe (EURES)", "وظائف أوروبا (EURES)"], ["The European Union's own job site", "موقع الوظائف الرسمي للاتحاد الأوروبي"], eures],
];
