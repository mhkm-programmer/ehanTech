// Employers with work in Qatar, for the jobs page. Not a ranking.
// One line each: name | Arabic name | website | careers page (only pages found on the employer's own site).
// A line without a website has the live searches only.

export const sectors = {
  energy: ["Oil, gas and energy", "النفط والغاز والطاقة"],
  bank: ["Banks and finance", "البنوك والتمويل"],
  insurance: ["Insurance", "التأمين"],
  public: ["Government and public bodies", "الجهات الحكومية والعامة"],
  build: ["Contracting and construction", "المقاولات والبناء"],
  engineer: ["Engineering consultants", "الاستشارات الهندسية"],
  health: ["Hospitals and clinics", "المستشفيات والعيادات"],
  school: ["Schools and universities", "المدارس والجامعات"],
  hotel: ["Hotels", "الفنادق"],
  food: ["Food, restaurants and delivery", "الأغذية والمطاعم والتوصيل"],
  shop: ["Shops and malls", "المتاجر والمجمعات"],
  move: ["Aviation, transport and logistics", "الطيران والنقل والخدمات اللوجستية"],
  tech: ["Telecom and technology", "الاتصالات والتقنية"],
  estate: ["Real estate and facilities", "العقارات وإدارة المرافق"],
  group: ["Trading and holding groups", "المجموعات التجارية والقابضة"],
  media: ["Media, culture and sport", "الإعلام والثقافة والرياضة"],
  office: ["Consulting, audit and staffing", "الاستشارات والتدقيق والتوظيف"],
};

const lines = {
  energy: `
QatarEnergy|قطر للطاقة|qatarenergy.qa|https://careerportal.qatarenergy.qa/jobs
QatarEnergy LNG|قطر للطاقة للغاز الطبيعي المسال|qatarenergylng.qa|https://careers.qatargas.com/
North Oil Company|شركة نفط الشمال|northoil.com
Oryx GTL|أوريكس جي تي إل|oryxgtl.com.qa|https://oryxgtl.com.qa/careers/qatarization/
Shell Qatar|شل قطر|shell.com.qa
Gulf Drilling International (GDI)|الخليج العالمية للحفر|gdi.com.qa|https://www.gdi.com.qa/join-us/
Gulf International Services|الخليج الدولية للخدمات|gis.com.qa
QAFCO|قافكو|careers.qafco.qa|https://careers.qafco.qa/go/All-Current-Job-Opportunities/9159855/
QAPCO|قابكو|qapco.com
Q-Chem|كيوكيم|qchem.com.qa
Qatalum|قطالوم|qatalum.com
Industries Qatar|صناعات قطر|iq.com.qa
Mesaieed Petrochemical Holding|مسيعيد للبتروكيماويات القابضة|mphc.com.qa
Tasneea|تصنيع|tasneea.com
Qatar Mining|قطر للتعدين|qatarmining.com
Marafeq Qatar|مرافق قطر|marafeq.com.qa
Qatar Cool|قطر كول|qatarcool.com
Woqod|وقود
Qatar Electricity and Water Company (QEWC)|شركة الكهرباء والماء القطرية
Qatar Steel|قطر ستيل
QatarEnergy Marketing|قطر للطاقة للتسويق
QatarEnergy Trading|قطر للطاقة للتجارة
Siraj Energy|سراج للطاقة
Dolphin Energy|دولفين للطاقة
QVC, Qatar Vinyl Company|شركة قطر للفينيل
QCON|كيوكون|qcon.com.qa
Petroserv|بتروسيرف
Saipem||saipem.com
McDermott||mcdermott.com
Petrofac||petrofac.com
Chiyoda||chiyodacorp.com
Technip Energies
Worley||worley.com
KBR||kbr.com
SLB (Schlumberger)||slb.com
Halliburton||halliburton.com
Baker Hughes||bakerhughes.com
Weatherford||weatherford.com
TotalEnergies||totalenergies.com
ExxonMobil||exxonmobil.com
ConocoPhillips||conocophillips.com
ACWA Power|أكوا باور|acwapower.com
Veolia||veolia.com
Engie||engie.com
Siemens||siemens.com
ABB||abb.com
Schneider Electric||se.com
Honeywell||honeywell.com`,
  bank: `
QNB Group|مجموعة QNB|https://www.qnb.com
Commercial Bank|البنك التجاري|cbq.qa|https://www.cbq.qa/EN/Careers/Pages/default.aspx
Doha Bank|بنك الدوحة|dohabank.com.qa|https://www.dohabank.com.qa/careers/
Qatar Islamic Bank (QIB)|مصرف قطر الإسلامي|https://www.qib.com.qa|https://www.qib.com.qa/en/about-us/careers/opportunities
QIIB|الدولي الإسلامي|qiib.com.qa|https://www.qiib.com.qa/Vacancies/Register
Dukhan Bank|بنك دخان|dukhanbank.com|https://www.dukhanbank.com/careers
AlRayan Bank|مصرف الريان|alrayan.com|https://www.alrayan.com/en/careers
Ahli Bank|البنك الأهلي|ahlibank.com.qa
Qatar Development Bank|بنك قطر للتنمية|qdb.qa|https://www.qdb.qa/About/Careers
Lesha Bank|بنك لشا
HSBC Qatar||hsbc.com.qa
Standard Chartered Qatar||sc.com
Arab Bank Qatar|البنك العربي|arabbank.com.qa
Mashreq Qatar|المشرق|https://www.mashreq.com
Al Fardan Exchange|الفردان للصرافة|alfardanexchange.com.qa
Al Zaman Exchange|الزمان للصرافة|alzamanexchange.com
Gulf Exchange|الخليج للصرافة|gulfexchange.com.qa
City Exchange|سيتي للصرافة|cityexchange.com.qa
Al Sadd Exchange|السد للصرافة|alsaddexchange.com
Al Dar for Exchange Works|الدار لأعمال الصرافة|eldaar.com
Islamic Exchange|الإسلامية للصرافة
Qatar Investment Authority|جهاز قطر للاستثمار
Qatar Stock Exchange|بورصة قطر
Edaa|إيداع`,
  insurance: `
Qatar Insurance Company (QIC)|شركة قطر للتأمين|qatarinsurance.com
Qatar General Insurance and Reinsurance|القطرية العامة للتأمين وإعادة التأمين|qgirco.com
Doha Insurance Group|مجموعة الدوحة للتأمين|dig.com.qa
Beema|بيمه|beema.com.qa
Al Koot Insurance|الكوت للتأمين|alkoot.com.qa
QIIC, Qatar Islamic Insurance|الإسلامية القطرية للتأمين|qiic.com.qa
Al Khaleej Takaful|الخليج التكافلي
Gulf Insurance Group|مجموعة الخليج للتأمين
AXA||axa.com
GlobeMed Qatar||globemedqatar.com
MedGulf Takaful|ميدغلف تكافل`,
  public: `
Kawader, public jobs for Qataris|منصة كوادر|https://kawader.gov.qa|https://kawader.gov.qa/home
Ministry of Labour|وزارة العمل|mol.gov.qa
Hamad Medical Corporation|مؤسسة حمد الطبية|hamad.qa|https://hamad.qa/EN/Join-Us/HR/Pages/default.aspx
Primary Health Care Corporation|مؤسسة الرعاية الصحية الأولية|phcc.gov.qa|https://www.phcc.gov.qa/careers
Ashghal|أشغال|ashghal.gov.qa|https://www.ashghal.gov.qa/en/Careers/Pages/Working-Environment.aspx
Kahramaa|كهرماء|km.qa|https://www.km.qa/Careers/Pages/JobOpportunities.aspx
Qatar Central Bank|مصرف قطر المركزي|qcb.gov.qa|https://www.qcb.gov.qa/en/Pages/careers.aspx
Qatar Foundation|مؤسسة قطر|https://www.qf.org.qa|https://www.qf.org.qa/job-seekers
Qatar Museums|متاحف قطر|qm.org.qa|https://qm.org.qa/en/about-us/careers-and-opportunities/working-at-qatar-museums/
Qatar Financial Centre|مركز قطر للمال|https://www.qfc.qa|https://www.qfc.qa/en/about-us/life-at-qfc/
Qatar Free Zones Authority|هيئة المناطق الحرة|qfz.gov.qa|https://qfz.gov.qa/authority/careers/
Qatar Financial Centre Regulatory Authority|هيئة تنظيم مركز قطر للمال|qfcra.com
Qatar Financial Markets Authority|هيئة قطر للأسواق المالية|qfma.org.qa
Civil Aviation Authority|الهيئة العامة للطيران المدني|caa.gov.qa
Ministry of Education and Higher Education|وزارة التربية والتعليم والتعليم العالي|edu.gov.qa
Ministry of Public Health|وزارة الصحة العامة|moph.gov.qa
Ministry of Municipality|وزارة البلدية|mm.gov.qa
Ministry of Commerce and Industry|وزارة التجارة والصناعة|moci.gov.qa
Ministry of Transport|وزارة المواصلات|mot.gov.qa
Ministry of Communications and Information Technology|وزارة الاتصالات وتكنولوجيا المعلومات|mcit.gov.qa
General Authority of Customs|الهيئة العامة للجمارك|customs.gov.qa
General Tax Authority|الهيئة العامة للضرائب|gta.gov.qa
Communications Regulatory Authority|هيئة تنظيم الاتصالات|cra.gov.qa
National Planning Council|المجلس الوطني للتخطيط|npc.qa
Civil Service and Government Development Bureau|ديوان الخدمة المدنية والتطوير الحكومي|cgb.gov.qa
National Cyber Security Agency|الوكالة الوطنية للأمن السيبراني
Invest Qatar|وكالة ترويج الاستثمار|invest.qa
Qatar Chamber|غرفة قطر|qatarchamber.com
Visit Qatar|زوروا قطر|visitqatar.com
Qatar Charity|قطر الخيرية|qcharity.org
Qatar Red Crescent|الهلال الأحمر القطري|qrcs.org.qa
Education Above All|مؤسسة التعليم فوق الجميع
Silatech|صلتك
Qatar Post|بريد قطر|qatarpost.qa`,
  build: `
UCC Holding|يو سي سي القابضة|uccholding.com|https://careers.powerholding-intl.com/
Power International Holding|مجموعة باور إنترناشونال القابضة||https://careers.powerholding-intl.com/
Estithmar Holding|استثمار القابضة|https://estithmarholding.com|https://estithmarholding.com/Careers
Urbacon Trading and Contracting|أورباكون للتجارة والمقاولات||https://careers.powerholding-intl.com/
HBK Contracting|حمد بن خالد للمقاولات|hbkcontracting.com|http://hbkcontracting.com/jobs/
Midmac Contracting|مدماك للمقاولات||https://careers.midmac.net/
Galfar Al Misnad|جلفار المسند|galfarqatar.com.qa
Al Jaber Group|مجموعة الجابر|aljabergroup.com
Al Jaber Engineering|الجابر للهندسة
Al Darwish Engineering|الدرويش للهندسة
Redco Construction Almana|ردكو المانع للإنشاءات
Qatar Building Company|شركة قطر للبناء
Bojamhoor Trading and Contracting|بوجمهور للتجارة والمقاولات
Boom Construction|بوم للإنشاءات
Al Seal Contracting and Trading|السيل للمقاولات والتجارة
Al Mohannadi Group|مجموعة المهندي|almohannadi.com
Al Sraiya Trading and Contracting|السريع للتجارة والمقاولات
Tadmur Contracting|تدمر للمقاولات|tadmur.com
Petra Construction
Bin Omran Trading and Contracting|بن عمران للتجارة والمقاولات
Medgulf Construction|ميدغلف للإنشاءات
CCC, Consolidated Contractors|اتحاد المقاولين|ccc.net
CDC, Construction Development Company
Lubna Construction
Al Balagh Trading and Contracting|البلاغ للتجارة والمقاولات
Al Huda Engineering Works|الهدى للأعمال الهندسية
Imperial Trading and Contracting|إمبريال للتجارة والمقاولات
Marbu Contracting|ماربو للمقاولات
Generic Engineering
Promer Qatar
Construction and Reconstruction Engineering Company (CRC)
Seashore Group|مجموعة سي شور
Madina Group|مجموعة المدينة
Nasser Bin Khaled Contracting|ناصر بن خالد للمقاولات
Gulf Contracting Company|الخليج للمقاولات
Alec Qatar||alec.ae
Besix Qatar||besix.com
Bam International||bam.com
Porr Qatar||porr-group.com
Strabag Qatar||strabag.com
Webuild (Salini Impregilo)||webuildgroup.com
Acciona||acciona.com
FCC Construcción||fcc.es
Vinci Construction||vinci-construction.com
QDVC|كيو دي في سي
Bouygues Bâtiment International||bouygues-construction.com
Larsen and Toubro||larsentoubro.com
Tekfen||tekfen.com.tr
Hyundai Engineering and Construction
Samsung C and T||samsungcnt.com
Daewoo E and C||daewooenc.com
GS E and C||gsenc.com
CSCEC||cscec.com
PowerChina||powerchina.cn
China Railway Construction (CRCC)||crcc.cn
Jan De Nul||jandenul.com
Deme Group||deme-group.com
Van Oord||vanoord.com
Boskalis||boskalis.com
Laing O'Rourke||laingorourke.com
Voltas Qatar||voltas.com
Doka Qatar||doka.com
Peri Qatar||peri.com
Readymix Qatar|ريدي مكس قطر|readymixqatar.com
HBK Readymix|حمد بن خالد للخرسانة الجاهزة
Qatar Primary Materials Company|القطرية للمواد الأولية
Qatar National Cement Company|قطر الوطنية لصناعة الأسمنت
Al Khalij Cement|الخليج للأسمنت
JBK Controls||jbkcontrols.com
Otis Qatar||otis.com
Kone Qatar||kone.com
Schindler Qatar||schindler.com
TK Elevator||tkelevator.com
Johnson Controls||johnsoncontrols.com`,
  engineer: `
Astad|أستاد|astad.qa
KEO International Consultants||keo.com
Khatib and Alami|خطيب وعلمي|khatibalami.com
Dar Al Handasah|دار الهندسة|dar.com
Arab Engineering Bureau|المكتب العربي للشؤون الهندسية
CEG International|سي إي جي إنترناشونال
AECOM||aecom.com
Jacobs||jacobs.com
Parsons||parsons.com
AtkinsRéalis||atkinsrealis.com
WSP||wsp.com
Mott MacDonald||mottmac.com
Arup||arup.com
Hill International||hillintl.com
Turner and Townsend||turnerandtownsend.com
Egis||egis-group.com
Systra||systra.com
COWI||cowi.com
Ramboll||ramboll.com
Buro Happold||burohappold.com
Gensler||gensler.com
HOK||hok.com
Populous||populous.com
Hatch||hatch.com
Dorsch Qatar
QDC, Qatar Design Consortium|كونسورتيوم قطر للتصميم
Gulf Engineering and Industrial Consultancy
Fugro
Gulf Laboratories|مختبرات الخليج
Bureau Veritas
SGS
TÜV Rheinland
Applus Velosi
Intertek`,
  health: `
Sidra Medicine|سدرة للطب|sidra.org|https://www.sidra.org/career-opportunities/
Aspetar|سبيتار|aspetar.com|https://www.aspetar.com/en/professionals/careers/vacancies
Al Ahli Hospital|المستشفى الأهلي
Al Emadi Hospital|مستشفى العمادي|alemadihospital.com.qa|https://alemadihospital.com.qa/careers.php
Doha Clinic Hospital|مستشفى عيادة الدوحة|https://dohaclinichospital.com
Turkish Hospital|المستشفى التركي
The View Hospital|مستشفى ذا فيو|viewhospital.com
Aster DM Healthcare Qatar|أستر قطر|asterqatar.com
Naseem Healthcare|نسيم الربيع الطبي|https://naseemhealthcare.com|https://naseemhealthcare.com/career/
Kims Health Qatar||kimshealth.org
Medicare Group|مجموعة الرعاية الطبية|medicare.com.qa
American Hospital Clinics||americanhospitalclinics.com
Elite Medical Center
Feto Maternal Centre
Al Wehda Medical Center|مركز الوحدة الطبي
Wellcare Pharmacies|صيدليات ويل كير
Kulud Pharmacy|صيدلية خلود
Al Hayat Medical Center|مركز الحياة الطبي
Queen Hospital|مستشفى كوين
Al Jazeera Medical Center
Planet Medical Center
Atlas Medical Center
Badr Al Samaa Medical Centre|بدر السماء الطبي
Reem Medical Center
Magrabi Eye Hospital|مغربي للعيون
QLife Pharma|كيولايف فارما
Qatar Pharma|قطر فارما`,
  school: `
Qatar University|جامعة قطر|qu.edu.qa|https://qu.edu.qa/en-us/about/Pages/careers.aspx
Hamad Bin Khalifa University|جامعة حمد بن خليفة|hbku.edu.qa|https://www.hbku.edu.qa/en/careers
University of Doha for Science and Technology|جامعة الدوحة للعلوم والتكنولوجيا|udst.edu.qa|https://www.udst.edu.qa/open-vacancies
Community College of Qatar|كلية المجتمع في قطر|ccq.edu.qa
Lusail University|جامعة لوسيل|lu.edu.qa
Doha Institute for Graduate Studies|معهد الدوحة للدراسات العليا|dohainstitute.edu.qa
Carnegie Mellon University in Qatar|جامعة كارنيجي ميلون في قطر|cmu.edu
Weill Cornell Medicine Qatar|وايل كورنيل للطب قطر
Georgetown University in Qatar|جامعة جورجتاون في قطر|qatar.georgetown.edu
Northwestern University in Qatar|جامعة نورثويسترن في قطر|qatar.northwestern.edu
VCUarts Qatar|جامعة فرجينيا كومنولث كلية فنون التصميم في قطر|qatar.vcu.edu
Texas A and M University at Qatar|جامعة تكساس إي أند أم في قطر|qatar.tamu.edu
University of Calgary in Qatar|جامعة كالجاري في قطر|ucalgary.edu.qa
Doha College|كلية الدوحة|dohacollege.com
American School of Doha|المدرسة الأمريكية في الدوحة|asd.edu.qa
Doha British School|مدرسة الدوحة البريطانية|dohabritishschool.com
Sherborne Qatar|شيربورن قطر|sherborneqatar.org
Park House English School||parkhouseschool.com
Newton Schools||newtonschools.sch.qa
SEK International School Qatar||sek.qa
Nord Anglia Education (Compass)||nordangliaeducation.com
Middle East International School (MES)||mesqatar.org
GEMS American Academy Qatar
Birla Public School
DPS Modern Indian School
Ideal Indian School
Shantiniketan Indian School
Bhavan's Public School
Pak Shamaa School
Bangladesh MHM School
Philippine School Doha
Al Jazeera Academy|أكاديمية الجزيرة
Qatar International School|مدرسة قطر الدولية
King's College Doha
Royal Grammar School Guildford Qatar`,
  hotel: `
Katara Hospitality|كتارا للضيافة|katarahospitality.com
Marriott hotels (Marriott, W, Sheraton, Westin, St. Regis, Ritz-Carlton)|فنادق ماريوت|marriott.com
Hilton hotels|فنادق هيلتون|hilton.com
IHG hotels (InterContinental, Crowne Plaza, Holiday Inn)|فنادق IHG|ihg.com
Accor hotels (Fairmont, Raffles, Sofitel, Mövenpick, Pullman, ibis)|فنادق أكور|accor.com
Hyatt hotels|فنادق حياة|hyatt.com
Four Seasons Doha|فورسيزونز الدوحة|fourseasons.com
Mandarin Oriental Doha|ماندارين أورينتال الدوحة|mandarinoriental.com
Banyan Tree Doha|بانيان تري الدوحة|banyantree.com
Rotana (Oryx Rotana, City Centre Rotana)|روتانا|rotana.com
Kempinski Doha|كمبينسكي الدوحة|kempinski.com
Millennium Hotels Doha|ميلينيوم الدوحة|millenniumhotels.com
Radisson Blu Doha|راديسون بلو الدوحة|radissonhotels.com
Wyndham hotels|فنادق ويندهام|wyndhamhotels.com
Shangri-La|شانغريلا|shangri-la.com
Dusit Doha|دوسيت الدوحة|dusit.com
Centara West Bay|سنتارا الخليج الغربي|centarahotelsresorts.com
Minor hotels (Anantara Banana Island, Avani, Tivoli Souq Waqif)|أنانتارا جزيرة البنانا وتيفولي|anantara.com
Retaj Hotels|ريتاج للفنادق|retajhotels.com
Warwick Doha|وارويك الدوحة|warwickhotels.com
Steigenberger Doha|شتيجنبرجر الدوحة|steigenberger.com
Meliá Doha|ميليا الدوحة|melia.com
The Ascott (Citadines, Somerset)||discoverasr.com
Zulal Wellness Resort|زلال|zulal.com
Al Najada and Souq Waqif Boutique Hotels|فنادق سوق واقف
Premier Inn Doha
La Cigale Hotel|فندق لاسيجال
Al Messila Resort|منتجع المسيلة
Hilton Salwa Beach Resort|منتجع شاطئ سلوى هيلتون|hilton.com`,
  food: `
Baladna|بلدنا|baladna.com
Widam Food|ودام الغذائية|widam.com.qa
Hassad Food|حصاد الغذائية
Mahaseel|محاصيل
Zad Holding|زاد القابضة
Qatar Flour Mills|المطاحن القطرية
Dandy Company|شركة داندي
Gulf Food Production
Qatar National Import and Export (QNIE)
Ali Bin Ali FMCG|علي بن علي
Almarai|المراعي|almarai.com
Nestlé||nestle.com
PepsiCo||pepsico.com
Coca-Cola (Al Ahlia)||coca-cola.com
Rayyan Mineral Water|الريان للمياه المعدنية
Talabat|طلبات|talabat.com
Snoonu|سنونو|snoonu.com
Rafeeq|رفيق
Keeta
Americana Restaurants|أمريكانا للمطاعم
McDonald's Qatar (Al Mana Restaurants)|ماكدونالدز قطر|mcdonalds.com
KFC, Pizza Hut Qatar
Jollibee Qatar||jollibee.com
Nando's Qatar||nandos.qa
Starbucks (Alshaya)||starbucks.com|https://www.alshaya.com/qa/en/careers/vacancies
Tim Hortons||timhortons.com
Costa Coffee||costacoffee.com
Tea Time|تي تايم|teatimeqatar.com
Newrest Gulf
Sodexo Qatar||sodexo.com
Compass Catering
Amwaj Catering|أمواج لخدمات التموين
Turkey Central|تركي سنترال
Al Baker Bakeries
Opera Patisserie`,
  shop: `
Lulu Hypermarket|لولو هايبرماركت|luluhypermarket.com
Al Meera|الميرة|almeera.com.qa|https://group.almeera.com.qa/en/careers
Carrefour (Majid Al Futtaim)|كارفور|carrefourqatar.com|https://careers.majidalfuttaim.com/global/en
Monoprix Qatar|مونوبري قطر|monoprix.qa
Alshaya Group (H&M, Starbucks, Boots and others)|مجموعة الشايع|alshaya.com|https://www.alshaya.com/qa/en/careers/vacancies
IKEA Qatar|ايكيا قطر|ikea.com|https://jobs.ikea.com/en
Azadea Group (Zara, Virgin and others)|مجموعة أزاديا|azadea.com
Apparel Group||apparelgroup.com
Landmark Group (Centrepoint, Max, Home Centre)|مجموعة لاند مارك|landmarkgroup.com
Chalhoub Group|مجموعة شلهوب|chalhoubgroup.com
Safari Hypermarket|سفاري هايبرماركت|https://safarihypermarket.com
Family Food Centre|مركز التموين العائلي
Ansar Gallery|أنصار جاليري|https://ansargallery.com
Grand Mall Hypermarket|جراند مول هايبرماركت
Mega Mart|ميغا مارت
Spar Qatar|سبار قطر
Al Rawabi Group|مجموعة الروابي
Food Palace Hypermarket
Retail Mart
Masskar Hypermarket|مسكر هايبرماركت
Saudia Hypermarket|السعودية هايبرماركت
Quality Hypermarket|كواليتي هايبرماركت
Paris Hypermarket
Nesto Hypermarket
Souq Al Baladi|السوق البلدي
Jarir Bookstore|مكتبة جرير|https://jarirbookstore.com
Virgin Megastore Qatar||virginmegastore.qa
Fnac Qatar||fnac.qa
Sharaf DG||sharafdg.com
Extra|إكسترا|extra.com
51 East|51 إيست
Blue Salon|بلو صالون|bluesalon.com
Homes R Us||homesrus.qa
Home Centre||homecentre.com
Pan Emirates||panemirates.com
Decathlon Qatar
Galeries Lafayette Doha
Printemps Doha
Villaggio Mall|فيلاجيو مول
Mall of Qatar|قطر مول
Doha Festival City|دوحة فستيفال سيتي
City Center Doha|سيتي سنتر الدوحة
Place Vendôme Qatar|بلاس فاندوم قطر
Lagoona Mall|لاجونا مول
Hyatt Plaza|حياة بلازا
Alfardan Jewellery|الفردان للمجوهرات
Al Majed Oud|الماجد للعود
Malabar Gold and Diamonds
Joyalukkas
Damas Jewellery|داماس للمجوهرات`,
  move: `
Qatar Airways|الخطوط الجوية القطرية|qatarairways.com|https://careers.qatarairways.com/global/SearchJobs/Any
Hamad International Airport|مطار حمد الدولي|dohahamadairport.com|https://careers.qatarairways.com/global/SearchJobs/Any
Qatar Duty Free|قطر للسوق الحرة||https://careers.qatarairways.com/global/SearchJobs/Any
Qatar Aircraft Catering Company|القطرية لتموين الطائرات||https://careers.qatarairways.com/global/SearchJobs/Any
Qatar Aviation Services|القطرية لخدمات الطيران||https://careers.qatarairways.com/global/SearchJobs/Any
Qatar Executive|القطرية لطائرات رجال الأعمال|qatarexec.com.qa|https://careers.qatarairways.com/global/SearchJobs/Any
Gulf Helicopters|هليكوبتر الخليج|gulfhelicopters.com
Qatar Rail|سكك الحديد القطرية (الريل)|qr.com.qa|https://corp.qr.com.qa/English/HumanResources/Pages/Careers.aspx
RKH Qitarat (Doha Metro and Lusail Tram)|آر كي إتش قطارات
Mowasalat (Karwa)|مواصلات (كروة)|mowasalat.com
Milaha|ملاحة|milaha.com|https://www.milaha.com/en/careers
Nakilat|ناقلات|nakilat.com|https://www.nakilat.com/current-vacancies/
Mwani Qatar|موانئ قطر|mwani.com.qa
QTerminals|كيوتيرمنلز
GWC, Gulf Warehousing Company|الخليج للمخازن|gwclogistics.com
Aramex Qatar|أرامكس قطر|aramex.com
DHL Qatar||dhl.com
FedEx Qatar||fedex.com
UPS Qatar
DSV||dsv.com
Kuehne+Nagel||kuehne-nagel.com
Agility|أجيليتي|agility.com
Swissport||swissport.com
Uber Qatar
Naqel Express|ناقل
Al Million Taxi|المليون تاكسي
Al Ijarah Taxi|الإجارة تاكسي
Al Dana Limousine|الدانة ليموزين
Darwish Travel|الدرويش للسفر
Regency Travel and Tours|ريجنسي للسفر|https://regencyholidays.com
Tawfeeq Travel|توفيق للسفر`,
  tech: `
Ooredoo|Ooredoo|ooredoo.qa|https://careers.ooredoo.qa/ooredoo/VacancySearch.aspx?businessunitid=651&pageid=8100
Vodafone Qatar|فودافون قطر|vodafone.qa|https://www.vodafone.qa/en/about-us/careers/qatarization/recruitment
Meeza|ميزة|meeza.net
Malomatia|معلوماتية
Qatar Data Machine (QDM)
QSTP, Qatar Science and Technology Park|واحة قطر للعلوم والتكنولوجيا|qstp.org.qa
Es'hailSat|سهيل سات
QNBN, Qatar National Broadband Network|الشبكة الوطنية القطرية للنطاق العريض
Gulf Business Machines Qatar||gbmqatar.com
Mannai ICT|المناعي لتقنية المعلومات
Mekdam Holding|مقدام القابضة|mekdam.com
Microsoft Qatar||microsoft.com
Google Cloud Qatar||google.com
IBM||ibm.com
Oracle||oracle.com
SAP||sap.com
Cisco||cisco.com
Huawei||huawei.com
Nokia||nokia.com
Ericsson||ericsson.com
Dell Technologies||dell.com
HP||hp.com
Accenture||accenture.com
Tata Consultancy Services||tcs.com
Wipro||wipro.com
Infosys||infosys.com
HCLTech||hcltech.com
Tech Mahindra||techmahindra.com
Capgemini||capgemini.com
Kyndryl||kyndryl.com
DXC Technology||dxc.com
NTT Data||ntt.com
Salesforce||salesforce.com
Amazon Web Services||https://aws.amazon.com
Fortinet||fortinet.com
Palo Alto Networks||paloaltonetworks.com
Samsung Gulf||samsung.com
iHorizons|آي هورايزنز
Diyar United|ديار المتحدة
Techno Q|تكنو كيو
Ibtechar|ابتكار`,
  estate: `
Barwa Real Estate|بروة العقارية|barwa.com.qa|https://www.barwa.com.qa/careers
Qatari Diar|الديار القطرية|qataridiar.com|https://www.qataridiar.com/careers
United Development Company (The Pearl Island)|الشركة المتحدة للتنمية|https://udcqatar.com|https://udcqatar.com/Qatarization
Msheireb Properties|مشيرب العقارية|msheireb.com
Ezdan Holding|إزدان القابضة|ezdanholding.qa
Mazaya Qatar|مزايا قطر|mazayaqatar.com
Lusail City|مدينة لوسيل|lusail.com
Waseef|وصيف|waseef.qa
Al Asmakh Real Estate|الأصمخ العقارية
Regency Group Holding|مجموعة ريجنسي القابضة
Al Emadi Enterprises|العمادي للمشاريع
Al Bandary Real Estate|البنداري العقارية
Al Waab City|مدينة الوعب
Cushman and Wakefield Qatar||cushwake.com
CBRE Qatar||cbre.com
Knight Frank Qatar
FGRealty
Property Finder Qatar
Elegancia Facilities Management|إليغانسيا لإدارة المرافق|eleganciaservices.com|https://estithmarholding.com/Careers
Apleona Qatar||apleona.com
Como Facility Management|كومو لإدارة المرافق
Emcor Facilities Services||emcor.com
EFS Facilities Services
G4S Qatar||g4s.com
Securitas Qatar||securitas.com
OCS Qatar||ocs.com
Serco||serco.com
Al Jaber Facilities Management
Cayan Facilities Management
Mosanada|مساندة
Facilities Management and Maintenance Company (FMM)
Clean City
Seashore Recycling
Al Haya Waste Management|الحياة لإدارة النفايات
Boom Waste Management
Rentokil Boecker Qatar
National Pest Control Qatar`,
  group: `
Al Faisal Holding|الفيصل القابضة|alfaisalholding.com
Aamal Company|أعمال|aamal.qa
Mannai Corporation|مؤسسة المناعي
Alfardan Group|مجموعة الفردان|alfardan.com.qa
Almana Group|مجموعة المانع|almana.com
Al Saad Holding|السعد القابضة|https://alsaadholding.com
Abu Issa Holding|أبو عيسى القابضة|abuissa.com
Al Muftah Group|مجموعة المفتاح|almuftah.com
Darwish Holding|درويش القابضة|darwishholding.com
Nasser Bin Khaled Holding (Mercedes-Benz)|ناصر بن خالد القابضة
Abdullah Abdulghani and Bros (Toyota)|عبد الله عبد الغني وإخوانه|toyotaqatar.com
Saleh Al Hamad Al Mana (Nissan)|صالح الحمد المانع|nissanqatar.com
Ali Bin Ali Holding|علي بن علي القابضة
Al Jassim Group|مجموعة الجاسم|aljassim.com
Al Nasr Holding|النصر القابضة|alnasrholding.com
Al Majed Group|مجموعة الماجد|almajedgroup.me
Al Futtaim|الفطيم|alfuttaim.com
Salam International|السلام العالمية
Teyseer Group|مجموعة تيسير
Tadmur Holding|تدمر القابضة|tadmurholding.com
Al Attiyah Group|مجموعة العطية
Al Emadi Holding|العمادي القابضة
Qatar Industrial Manufacturing Company|قطر للصناعات التحويلية
Investment Holding Group|مجموعة الاستثمار القابضة
Al Sulaiteen Group|مجموعة السليطين
Al Kaabi Group|مجموعة الكعبي
Al Meer Group|مجموعة المير
Al Misnad Group|مجموعة المسند
Al Mirqab Capital|المرقاب كابيتال
Jaidah Group|مجموعة الجيدة
Jaidah Automotive (Chevrolet)|الجيدة للسيارات
Q-Auto (Audi, Volkswagen)|كيو أوتو
Alfardan Automobiles (BMW)|الفردان للسيارات
Domasco (Honda, GAC, Volvo)|دوماسكو
Oasis Cars
Auto Class Cars
Al Wajba Motors
United Cars Almana (Jeep, Dodge)
Qatar Automobiles Company (Mitsubishi)
Al Attiya Motors
Teyseer Motors (Suzuki)
Gulf Automobiles and Trading
Bin Yousef Group|مجموعة بن يوسف
Blue Star Trading
Al Hattab Holding|الحطاب القابضة
Al Khayarin Group|مجموعة الخيارين
Al Abdulghani Motors
Al Malki Holding|المالكي القابضة
International Trading and Contracting Co. (ITCC)
Byrne Equipment Rental
Altaaqa Global||altaaqa.com
Nass Group||nassgroup.com`,
  media: `
Al Jazeera Media Network|شبكة الجزيرة الإعلامية|aljazeera.net|https://careers.aljazeera.net/vacancies/
beIN Media Group|مجموعة beIN الإعلامية|beinmediagroup.com
Qatar Media Corporation|المؤسسة القطرية للإعلام
Qatar News Agency|وكالة الأنباء القطرية|qna.org.qa
Gulf Times|جلف تايمز|gulf-times.com
The Peninsula|ذا بننسولا|thepeninsulaqatar.com
Qatar Tribune|قطر تريبيون|qatar-tribune.com
Al Sharq|الشرق|al-sharq.com
Al Raya|الراية|raya.com
Al Arab|العرب|alarab.qa
Al Watan|الوطن
Lusail News|لوسيل|lusailnews.net
Katara Cultural Village|كتارا|katara.net
Doha Film Institute|مؤسسة الدوحة للأفلام
Media City Qatar|المدينة الإعلامية قطر
Aspire Zone Foundation|أسباير زون|aspirezone.qa|https://aspirezone.qa/en/careers/join-aspire
Aspire Academy|أكاديمية أسباير||https://aspirezone.qa/en/careers/join-aspire
Supreme Committee for Delivery and Legacy|اللجنة العليا للمشاريع والإرث
Qatar Football Association|الاتحاد القطري لكرة القدم|qfa.qa
Qatar Stars League|دوري نجوم قطر|qsl.qa
Qatar National Library|مكتبة قطر الوطنية
Generation Amazing|الجيل المبهر
Doha Quest|دوحة كويست
KidZania Doha|كيدزانيا الدوحة
Qatar Racing and Equestrian Club|نادي السباق والفروسية
Lusail International Circuit|حلبة لوسيل الدولية`,
  office: `
PwC Middle East||pwc.com|https://www.pwc.com/m1/en/careers/experienced-jobs.html
Deloitte||deloitte.com
EY||ey.com
KPMG Qatar||kpmg.com
Grant Thornton||grantthornton.com
Baker Tilly||bakertilly.com
BDO Qatar
Crowe Qatar
Forvis Mazars Qatar
Rödl and Partner Qatar
McKinsey and Company
Boston Consulting Group
Bain and Company
Strategy and Middle East
Al Tamimi and Company|التميمي ومشاركوه
Sultan Al Abdulla and Partners|سلطان العبدالله ومشاركوه
Al Sulaiti Law Firm|السليطي للمحاماة
Michael Page||michaelpage.ae
Hays||hays.ae
Robert Half||roberthalf.ae
Adecco||adecco.com
ManpowerGroup||manpowergroup.com
NES Fircroft||nesfircroft.com
Airswift||airswift.com
Brunel||brunel.net
Transguard Group||transguardgroup.com`,
};

const address = (s) => (!s ? "" : s.startsWith("http") ? s : /^[^.]+\.[^.]+$|^[^.]+\.(com|gov|org|edu|net|sch|co)\.[a-z]{2}$/.test(s) ? `https://www.${s}/` : `https://${s}/`);

export const employers = Object.entries(lines).flatMap(([sector, text]) =>
  text.trim().split("\n").map((line) => {
    const [name, ar = "", web = "", careers = ""] = line.split("|");
    return { name, ar, sector, web: address(web), careers };
  }),
);

const q = encodeURIComponent;
const short = (name) => name.replace(/\s*\(.*?\)/g, "").replace(/,.*$/, "").trim();
/** Searches that always show what is open today. */
export const liveSearch = (e) => ({
  linkedin: `https://www.linkedin.com/jobs/search/?keywords=${q(short(e.name))}&location=Qatar`,
  web: `https://www.google.com/search?q=${q(`${short(e.name)} Qatar careers`)}`,
});

/** Job sites that cover all Qatar. */
export const jobSites = [
  ["LinkedIn Jobs", "https://www.linkedin.com/jobs/search/?location=Qatar"],
  ["Indeed Qatar", "https://qa.indeed.com/"],
  ["Bayt", "https://www.bayt.com/"],
  ["GulfTalent", "https://www.gulftalent.com/"],
  ["Naukrigulf", "https://www.naukrigulf.com/"],
  ["Qatar Living", "https://www.qatarliving.com/"],
  ["Gulf Times", "https://www.gulf-times.com/"],
  ["Kawader", "https://kawader.gov.qa/home"],
  ["Ouqoul", "https://ouqoul.gov.qa/"],
];
