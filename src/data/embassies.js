// Embassies in Doha and where to apply for each country's visa, for the embassies page.
// Addresses, phones and emails: Qatar's Ministry of Foreign Affairs (read November-December 2026)
// and OpenStreetMap. A line without an address links to the ministry's own page for that country.
// Checked January 2027. country code | address | phone | email | website | lat,lon | visa website

const lines = `
AU||+974 4007 8500||https://qatar.embassy.gov.au/|25.31936,51.52791|https://immi.homeaffairs.gov.au/
BH||||https://www.mofa.gov.bh/|25.26639,51.51423|https://www.evisa.gov.bh/
BD|Zone 43, Street 820, Building 153, P.O. Box 2080|+974 4467 1927|mission.doha@mofa.gov.bd||25.25019,51.51283|https://www.visa.gov.bd/
BE||+974 4493 1542||https://qatar.diplomatie.belgium.be/|25.32268,51.50299|https://visaonweb.diplomatie.be/
BA||+974 4411 3828|||25.31859,51.53022|
BR||+974 4483 8812|||25.35657,51.49666|
CA||+974 4419 9000|||25.31944,51.52805|https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada.html
CN|||||25.36128,51.50275|https://www.visaforchina.cn/
DZ||+974 4483 5880|||25.34182,51.51832|
EG|Diplomatic Area, Dafna - Onaiza, P.O. Box 2899|+974 4483 2424||||https://visa2egypt.gov.eg/
ET|Zone 66, Street 847, Building 26, P.O. Box 24856|+974 4421 8549|doha.embassy@mfa.gov.et|||https://www.evisa.gov.et/
FR|Dafna Street||||25.3299,51.53659|https://france-visas.gouv.fr/
DE||||https://doha.diplo.de/|25.31074,51.49514|https://visa.vfsglobal.com/one-pager/germany/qatar/english/
GH|Zone 66, Street 576, Villa 7, P.O. Box 5931|+974 4436 4486|doha@mfa.gov.gh|||
GN|Zone 66, Street 980, Building 40||||
IN|Zone 63, Street 941, Villas 86 and 90, Onaiza, P.O. Box 2788|+974 4425 5777|amb.doha@mea.gov.in|https://indianembassyqatar.gov.in|25.32956,51.51732|https://indianvisaonline.gov.in/evisa/
ID|Zone 66, Al Salmiya Street, Building 21|+974 4465 7945||https://kemlu.go.id/doha/en|25.34917,51.51123|https://evisa.imigrasi.go.id/
IR|||||25.33095,51.53134|
IT||+974 4483 1828||https://ambdoha.esteri.it|25.32048,51.52921|https://vistoperitalia.esteri.it/
JO|Zone 66, Street 905, Onaiza, P.O. Box 2366||||
KE|Zone 66, Street 562, Villa 10, P.O. Box 23091|+974 4493 1870|information@kenyaembassydoha.com|||https://www.etakenya.go.ke/
XK|||||25.32042,51.52911|
KW|Dafna Street||||25.33145,51.53191|https://kuwaitvisa.moi.gov.kw/
KG|Al Lejbailat, Villa 7||||25.32107,51.50278|https://evisa.e-gov.kg/
LB|Zone 66, Street 10, Building 55|+974 4493 3330||https://www.lebaneseembassyqatar.com|25.3435,51.51803|
MY|||||25.34421,51.51434|https://malaysiavisa.imi.gov.my/
MA|Zone 66, Street 905, Building 109, P.O. Box 3242|+974 4483 1884|m.embassydoha@maec.gov.ma|||https://www.acces-maroc.ma/
NP|Zone 56, Street 681, Villa 24, Ain Khalid, P.O. Box 23002|||||https://nepaliport.immigration.gov.np/
NL|||||25.32041,51.52924|https://www.netherlandsworldwide.nl/
NG|||||25.33231,51.51785|https://immigration.gov.ng/
MK|||||25.3273,51.51734|
OM||+974 4493 1514|||25.34486,51.51846|https://evisa.rop.gov.om/
PK|Zone 61, Street 801, Building 218, West Bay, P.O. Box 334|+974 4483 2525|parepdoha@mofa.gov.pk|||https://visa.nadra.gov.pk/
PS|||||25.32852,51.51729|
PY||+974 4493 5218|||25.35026,51.51486|
PE|||||25.32123,51.49879|
PH|Zone 68, Street 860, Jelaiah, P.O. Box 24900||||25.35445,51.49498|https://evisa.gov.ph/
PL|||||25.36025,51.51586|https://secure.e-konsulat.gov.pl/
PT||+974 4486 4691||https://doha.embaixadaportugal.mne.gov.pt|25.34516,51.50489|https://vistos.mne.gov.pt/
RU|Zone 66, Street 804, Villa 8, P.O. Box 15404|+974 4483 6231||https://qatar.mid.ru|25.36076,51.51444|https://evisa.kdmid.ru/
SA|||||25.33031,51.53636|https://visa.visitsaudi.com/
SG|Umm Ghuwaifa Street|+974 4412 8082||https://www.mfa.gov.sg/Doha|25.35944,51.51521|https://www.ica.gov.sg/
ZA||+974 4485 7111||https://www.dirco.gov.za/doha/|25.3631,51.50154|
LK|Zone 47, Al Raheeb Road (Street 860), Building 21, P.O. Box 19075|+974 4499 8660|slemb.doha@mfa.gov.lk|||https://eta.gov.lk/
SD|Diplomatic Area, Onaiza, P.O. Box 2999|+974 4483 1474|||25.32441,51.51867|
CH|Wadi Al Humra Street, Building 807|+974 4020 3400||https://www.eda.admin.ch/doha|25.35924,51.49572|https://www.swiss-visa.ch/
SY||+974 4020 8222|||25.35267,51.51836|
TH|Al Eithar Street, Building 122|+974 4493 4426|||25.3323,51.51859|https://www.thaievisa.go.th/
TN|Zone 63, Al Eithar Street, Villa 10, P.O. Box 21185|+974 4016 2222|at.doha@diplomatie.gov.tn|||
TR|Zone 66, Al Rabwa Street, Building 310|+974 4495 1300|||25.34345,51.51593|https://www.evisa.gov.tr/
UG|Zone 66, Street 544, Building 9, P.O. Box 5503|+974 4427 7339|doha@mofa.go.ug|||https://visas.immigration.go.ug/
UA|Street 815|+974 4414 7297||https://qatar.mfa.gov.ua/|25.35384,51.50471|https://evisa.mfa.gov.ua/
GB|Zone 66, Al Shabab Street||||25.34204,51.51611|https://www.gov.uk/standard-visitor
US|22 February Street|+974 4496 6000||https://qa.usembassy.gov|25.30373,51.47143|https://ceac.state.gov/genniv/
UY||+974 4411 3833|||25.32079,51.49874|
VN|||||25.36033,51.50186|https://evisa.gov.vn/
JP||||||https://www.evisa.mofa.go.jp/
KR||||||https://www.visa.go.kr/
GR||||||https://www.mfa.gr/en/
ES|Zone 66, Wadi Umm Sarma (Street 563), Villa 9, P.O. Box 24616|+974 4429 0555||https://www.exteriores.gob.es/Embajadas/doha/en/||https://qatar.blsspainvisa.com/
HU||||https://doha.mfa.gov.hu/||https://visa.vfsglobal.com/qat/en/hun/
AT||||||https://visa.vfsglobal.com/one-pager/germany/qatar/english/
FI||||||https://visa.vfsglobal.com/one-pager/finland/qatar/english/
SE||||||https://www.migrationsverket.se/
AZ||||||https://evisa.gov.az/
AM||||||https://evisa.mfa.am/
GE||||||https://www.evisa.gov.ge/
KZ||||||https://www.vmp.gov.kz/
UZ||||||https://e-visa.gov.uz/
TJ||||||https://www.evisa.tj/
TZ||||||https://visa.immigration.go.tz/
RW||||||https://irembo.gov.rw/
DJ||||||https://www.evisa.gouv.dj/
IQ||||||https://evisa.iq/
MV||||||https://imuga.immigration.gov.mv/
AE||||||https://icp.gov.ae/`;
// The other countries with an embassy in Doha.
const more = "AF AL AO AR BY BJ BN BG BF BI CF TD CO CD CR HR CU CY CZ DO EC SV ER SZ GM GT GW GY HT HN CI LR LY MW ML MT MR MX MD MZ NE PA RO SN RS SL SO SS TG TM VE YE ZM".split(" ");

const [english, arabic] = ["en", "ar"].map((l) => new Intl.DisplayNames([l], { type: "region" }));
const shortNames = { PS: ["Palestine", "فلسطين"], CD: ["DR Congo", "الكونغو الديمقراطية"] };
export const embassies = [...lines.trim().split("\n"), ...more].map((line) => {
  const [code, address = "", phone = "", email = "", web = "", at = "", visa = ""] = line.split("|");
  return { code, names: shortNames[code] || [english.of(code), arabic.of(code)], address, phone, email, web, at, visa, page: `https://mofa.gov.qa/en/qatar-and-the-world?country=${code.toLowerCase()}` };
});

/* Countries without an embassy in Doha that we know of, and who takes the visa application here. */
const away = { DK: "https://visa.vfsglobal.com/qat/en/hun/", LV: "https://visa.vfsglobal.com/qat/en/hun/", SI: "https://visa.vfsglobal.com/one-pager/germany/qatar/english/", SK: "https://visa.vfsglobal.com/one-pager/netherlands/qatar/english/", NO: "https://visa.vfsglobal.com/one-pager/norway/qatar/english/", IE: "https://www.irishimmigration.ie/", NZ: "https://www.immigration.govt.nz/" };
export const countries = [...embassies, ...Object.entries(away).map(([code, visa]) => ({ code, names: [english.of(code), arabic.of(code)], away: true, address: "", phone: "", email: "", web: "", at: "", visa }))];

/** Countries one Schengen visa covers, so that the papers below fit. */
export const schengen = "AT BE BG HR CZ DK EE FI FR DE GR HU IS IT LV LI LT LU MT NL NO PL PT RO SK SI ES SE CH".split(" ");

/** Parts of the world, for the filters. A country that is in none of them belongs to Africa. */
export const regions = [
  ["arab", ["Arab countries", "الدول العربية"], "AE BH DJ DZ EG IQ JO KW LB LY MA MR OM PS SA SD SO SY TN YE"],
  ["asia", ["Asia", "آسيا"], "AF AM AZ BD BN CN GE ID IN IR JP KG KR KZ LK MV MY NP PH PK SG TH TJ TM TR UZ VN"],
  ["europe", ["Europe", "أوروبا"], `${schengen.join(" ")} AL BA BY CY GB IE MD MK RS RU UA XK`],
  ["africa", ["Africa", "أفريقيا"], ""],
  ["america", ["America, Australia and New Zealand", "أمريكا وأستراليا ونيوزيلندا"], "AR AU BR CA CO CR CU DO EC GT GY HN HT MX NZ PA PE PY SV US UY VE"],
].map(([key, label, codes]) => ({ key, label, codes: codes.split(" ") }));
export const regionOf = (code) => (regions.find((r) => r.codes.includes(code)) || regions[3]).key;

/** Other names people type: [words, country codes]. */
export const otherNames = [
  ["usa america united states امريكا أمريكا", ["US"]], ["uk england britain london scotland بريطانيا انجلترا إنجلترا لندن", ["GB"]], ["uae dubai emirates abu dhabi دبي ابوظبي أبوظبي", ["AE"]], ["turkey istanbul اسطنبول إسطنبول", ["TR"]],
  ["ksa riyadh jeddah umrah عمرة الرياض جدة", ["SA"]], ["holland هولندا", ["NL"]], ["korea كوريا", ["KR"]], ["czech republic", ["CZ"]], ["ivory coast", ["CI"]], ["burma", []], ["schengen europe شنغن أوروبا اوروبا", schengen],
];

/** What people living in Qatar usually need. The embassy's own list decides. */
export const visaPapers = [
  { key: "any", label: ["Most visit visas", "معظم تأشيرات الزيارة"], items: [
    ["Passport valid for at least six months, with empty pages", "جواز سفر صالح ستة أشهر على الأقل مع صفحات فارغة"],
    ["Copy of your QID, valid until after you come back", "نسخة من البطاقة الشخصية سارية حتى بعد عودتك"],
    ["Recent photo with a plain background, in the size they ask for", "صورة حديثة بخلفية سادة وبالمقاس المطلوب"],
    ["Filled-in application form", "نموذج الطلب معبأً"],
    ["Return ticket or booking, and where you will stay", "تذكرة عودة أو حجز، ومكان الإقامة"],
    ["Bank statements of the last months", "كشوف الحساب البنكي للأشهر الأخيرة"],
    ["Letter from your employer with job, salary and leave dates", "خطاب من جهة العمل بالوظيفة والراتب وتواريخ الإجازة"],
  ] },
  { key: "schengen", label: ["Europe, Schengen visa", "أوروبا، تأشيرة شنغن"], items: [
    ["Passport issued in the last 10 years and valid at least three months after the trip", "جواز صادر خلال آخر 10 سنوات وصالح ثلاثة أشهر على الأقل بعد الرحلة"],
    ["Copy of your QID: you must be living in Qatar", "نسخة من البطاقة الشخصية، فيجب أن تكون مقيماً في قطر"],
    ["One biometric photo, 35 x 45 mm", "صورة بيومترية واحدة 35 × 45 مم"],
    ["Travel medical insurance for all Schengen countries and all days", "تأمين طبي للسفر يغطي كل دول شنغن وكل الأيام"],
    ["Flight and hotel booking, or an invitation from your host", "حجز الطيران والفندق أو دعوة من المضيف"],
    ["Employer letter, bank statements, and an entry record from the MOI if they ask for it", "خطاب العمل وكشوف الحساب، وشهادة حركة الدخول من وزارة الداخلية إن طُلبت"],
    ["Apply to the country where you stay longest, in person with an appointment", "قدّم لدى الدولة التي ستقيم فيها أطول مدة، حضورياً وبموعد"],
  ] },
  { key: "usuk", label: ["USA and United Kingdom", "الولايات المتحدة والمملكة المتحدة"], items: [
    ["USA: the DS-160 form online, then the fee, then an interview at the embassy", "الولايات المتحدة: نموذج DS-160 إلكترونياً ثم الرسوم ثم مقابلة في السفارة"],
    ["USA: confirmation page, appointment letter, passport and photo", "الولايات المتحدة: صفحة التأكيد وخطاب الموعد والجواز والصورة"],
    ["United Kingdom: online form, then fingerprints and photo at the visa centre", "المملكة المتحدة: طلب إلكتروني ثم البصمات والصورة في مركز التأشيرات"],
    ["Both: proof of work, money and that you will return to Qatar", "للاثنين: إثبات العمل والقدرة المالية والعودة إلى قطر"],
  ] },
  { key: "home", label: ["At your own embassy", "في سفارة بلدك"], items: [
    ["Passport renewal: old passport, QID copy, photos and their form", "تجديد الجواز: الجواز القديم ونسخة البطاقة والصور والنموذج"],
    ["New baby: birth certificate, both parents' passports and marriage certificate", "مولود جديد: شهادة الميلاد وجوازا الوالدين وعقد الزواج"],
    ["Lost passport: police report first, then the embassy", "فقدان الجواز: بلاغ الشرطة أولاً ثم السفارة"],
    ["Attestation: the original paper, a copy and your QID", "التصديق: الأصل ونسخة والبطاقة الشخصية"],
  ] },
];
