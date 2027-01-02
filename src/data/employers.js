// Employers with work in Qatar, for the jobs page. Not a ranking.
// One line each: name | Arabic name | website | careers page (the employer's own, or the group it belongs to).
// Checked January 2027. Without a careers page the button searches inside the employer's own website.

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
  estate: ["Real estate", "العقارات"],
  serve: ["Cleaning, security and facilities", "التنظيف والأمن وإدارة المرافق"],
  group: ["Trading and holding groups", "المجموعات التجارية والقابضة"],
  media: ["Media, culture and sport", "الإعلام والثقافة والرياضة"],
  office: ["Consulting, audit and staffing", "الاستشارات والتدقيق والتوظيف"],
};

const lines = {
  energy: `
QatarEnergy|قطر للطاقة|qatarenergy.qa|https://careerportal.qatarenergy.qa/jobs
QatarEnergy LNG|قطر للطاقة للغاز الطبيعي المسال|qatarenergylng.qa|https://careers.qatargas.com/
North Oil Company|شركة نفط الشمال|noc.qa
Oryx GTL|أوريكس جي تي إل|oryxgtl.com.qa|https://oryxgtl.com.qa/careers/qatarization/
Shell Qatar|شل قطر|shell.com.qa|https://www.shell.com.qa/careers.html
Gulf Drilling International (GDI)|الخليج العالمية للحفر|gdi.com.qa|https://www.gdi.com.qa/join-us/
Gulf International Services|الخليج الدولية للخدمات|gis.com.qa
QAFCO|قافكو|careers.qafco.qa|https://careers.qafco.qa/go/All-Current-Job-Opportunities/9159855/
QAPCO|قابكو|qapco.com|https://qapco.com/careers/
Q-Chem|كيوكيم|qchem.com.qa|https://career2.successfactors.eu/career?company=qatarchemi
Qatalum|قطالوم|qatalum.com|https://careers.qatalum.com/
Industries Qatar|صناعات قطر|iq.com.qa
Mesaieed Petrochemical Holding|مسيعيد للبتروكيماويات القابضة|mphc.com.qa
Tasneea|تصنيع|tasneea.com
Qatar Mining|قطر للتعدين|qatarmining.com|https://www.qatarmining.com/careers/
Marafeq Qatar|مرافق قطر|marafeq.com.qa
Qatar Cool|قطر كول|qatarcool.com|https://www.qatarcool.com/careers/
Woqod|وقود|woqod.com|https://www.woqod.com/website/en/careers
Qatar Electricity and Water Company (QEWC)|شركة الكهرباء والماء القطرية|nebrasenergy.qa
Qatar Steel|قطر ستيل|qatarsteel.com.qa|https://www.qatarsteel.com.qa/careers-in-qatar-steel/
QatarEnergy Marketing|قطر للطاقة للتسويق
QatarEnergy Trading|قطر للطاقة للتجارة
Siraj Energy|سراج للطاقة
Dolphin Energy|دولفين للطاقة|dolphinenergy.com|https://www.dolphinenergy.com/en-US/Careers/
QVC, Qatar Vinyl Company|شركة قطر للفينيل
QCON|كيوكون|qcon.com.qa|https://qcon.com.qa/careers/
Petroserv|بتروسيرف
Saipem||saipem.com
McDermott||mcdermott.com|https://www.mcdermott.com/careers/search-apply
Petrofac||petrofac.com|https://www.petrofac.com/careers
Chiyoda||chiyodacorp.com
Technip Energies||ten.com|https://www.ten.com/en/careers
Worley||worley.com|https://www.worley.com/en/careers
KBR||kbr.com|https://careers.kbr.com/
SLB (Schlumberger)||slb.com|https://careers.slb.com/
Halliburton||halliburton.com|https://careers.halliburton.com/
Baker Hughes||bakerhughes.com|https://careers.bakerhughes.com/
Weatherford||weatherford.com|https://careers.weatherford.com/
TotalEnergies||totalenergies.com|https://careers.totalenergies.com/
ExxonMobil||exxonmobil.com|https://careers.exxonmobil.com/
ConocoPhillips||conocophillips.com|https://careers.conocophillips.com/
ACWA Power|أكوا باور|acwapower.com
Veolia||veolia.com|https://jobs.veolia.com/
Engie||engie.com|https://jobs.engie.com/
Siemens||siemens.com|https://jobs.siemens.com/
ABB||abb.com|https://careers.abb/
Schneider Electric||se.com
Honeywell||honeywell.com|https://careers.honeywell.com/`,
  bank: `
QNB Group|مجموعة QNB|https://www.qnb.com
Commercial Bank|البنك التجاري|cbq.qa|https://www.cbq.qa/EN/Careers/Pages/default.aspx
Doha Bank|بنك الدوحة|dohabank.com.qa|https://www.dohabank.com.qa/careers/
Qatar Islamic Bank (QIB)|مصرف قطر الإسلامي|https://www.qib.com.qa|https://www.qib.com.qa/en/about-us/careers/opportunities
QIIB|الدولي الإسلامي|qiib.com.qa|https://www.qiib.com.qa/Vacancies/Register
Dukhan Bank|بنك دخان|dukhanbank.com|https://www.dukhanbank.com/careers
AlRayan Bank|مصرف الريان|alrayan.com|https://www.alrayan.com/en/careers
Ahli Bank|البنك الأهلي|ahlibank.com.qa|https://www.ahlibank.com.qa/en/careers
Qatar Development Bank|بنك قطر للتنمية|qdb.qa|https://www.qdb.qa/About/Careers
Lesha Bank|بنك لشا|leshabank.com|https://www.leshabank.com/careers/
HSBC Qatar||hsbc.com.qa
Standard Chartered Qatar||sc.com
Arab Bank Qatar|البنك العربي|arabbank.com.qa
Mashreq Qatar|المشرق|https://www.mashreq.com
Al Fardan Exchange|الفردان للصرافة|alfardanexchange.com.qa|https://www.alfardanexchange.com.qa/careers/
Al Zaman Exchange|الزمان للصرافة|alzamanexchange.com
Gulf Exchange|الخليج للصرافة|gulfexchange.com.qa|https://www.gulfexchange.com.qa/en/careers
City Exchange|سيتي للصرافة|cityexchange.com.qa
Al Sadd Exchange|السد للصرافة|alsaddexchange.com
Al Dar for Exchange Works|الدار لأعمال الصرافة|eldaar.com
Islamic Exchange|الإسلامية للصرافة
Qatar Investment Authority|جهاز قطر للاستثمار|qia.qa
Qatar Stock Exchange|بورصة قطر|qe.com.qa
Edaa|إيداع
BNP Paribas Qatar||bnpparibas.com
United Bank Limited (UBL) Qatar
Unimoni Exchange Qatar
Lulu Exchange Qatar
Almana Exchange|المانع للصرافة
Al Mirqab Exchange|المرقاب للصرافة
Trust Exchange
Habib Qatar International Exchange
First Finance Company|الأولى للتمويل
Al Jazeera Finance|الجزيرة للتمويل
Qatar Finance House
The Group Securities|المجموعة للأوراق المالية
Qatar Securities Company|قطر للأوراق المالية
CWallet
QPay International`,
  insurance: `
Qatar Insurance Company (QIC)|شركة قطر للتأمين|qic.online
Qatar General Insurance and Reinsurance|القطرية العامة للتأمين وإعادة التأمين|qgirco.com|https://www.qgirco.com/careers/
Doha Insurance Group|مجموعة الدوحة للتأمين|dig.com.qa
Beema|بيمه|beema.com.qa
Al Koot Insurance|الكوت للتأمين|alkoot.com.qa|https://www.alkoot.com.qa/careers
QIIC, Qatar Islamic Insurance|الإسلامية القطرية للتأمين|qiic.com.qa|https://www.qiic.com.qa/about-us/careers/
Al Khaleej Takaful|الخليج التكافلي
Gulf Insurance Group|مجموعة الخليج للتأمين
AXA||axa.com
GlobeMed Qatar||globemedqatar.com
MedGulf Takaful|ميدغلف تكافل
QLM Life and Medical Insurance|كيو إل إم للتأمين
SEIB Insurance
Arabia Insurance Qatar
Libano-Suisse Insurance Qatar
Marsh Qatar||marsh.com
Aon Qatar||aon.com`,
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
Qatar Financial Centre Regulatory Authority|هيئة تنظيم مركز قطر للمال|qfcra.com|https://www.qfcra.com/careers/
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
Qatar Post|بريد قطر|qatarpost.qa|https://qatarpost.qa/careers
Ministry of Interior|وزارة الداخلية|moi.gov.qa
Ministry of Foreign Affairs|وزارة الخارجية|mofa.gov.qa
Ministry of Justice|وزارة العدل|moj.gov.qa
Ministry of Endowments and Islamic Affairs|وزارة الأوقاف والشؤون الإسلامية
Ministry of Environment and Climate Change|وزارة البيئة والتغير المناخي
Ministry of Culture|وزارة الثقافة
Ministry of Sports and Youth|وزارة الرياضة والشباب
Ministry of Social Development and Family|وزارة التنمية الاجتماعية والأسرة
General Retirement and Social Insurance Authority|الهيئة العامة للتقاعد والتأمينات الاجتماعية
Qatar Research, Development and Innovation Council|مجلس قطر للبحوث والتطوير والابتكار
Qatar Fund for Development|صندوق قطر للتنمية
Qatar Social Work Foundation|المؤسسة القطرية للعمل الاجتماعي
State Audit Bureau|ديوان المحاسبة
National Human Rights Committee|اللجنة الوطنية لحقوق الإنسان`,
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
Bin Omran Trading and Contracting|بن عمران للتجارة والمقاولات|binomran.com
Medgulf Construction|ميدغلف للإنشاءات
CCC, Consolidated Contractors|اتحاد المقاولين|ccc.net|https://www.ccc.net/careers/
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
Madina Group|مجموعة المدينة|madinagroup.com|https://www.madinagroup.com/careers
Nasser Bin Khaled Contracting|ناصر بن خالد للمقاولات
Gulf Contracting Company|الخليج للمقاولات
Alec Qatar||alec.ae|https://www.alec.ae/careers
Besix Qatar||besix.com|https://www.besix.com/en/careers
Bam International||bam.com
Porr Qatar||porr-group.com
Strabag Qatar||strabag.com
Webuild (Salini Impregilo)||webuildgroup.com
Acciona||acciona.com
FCC Construcción||fcc.es
Vinci Construction||vinci-construction.com|https://jobs.vinci.com/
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
Van Oord||vanoord.com|https://careers.vanoord.com/
Boskalis||boskalis.com|https://careers.boskalis.com/
Laing O'Rourke||laingorourke.com
Voltas Qatar||voltas.com
Doka Qatar||doka.com
Peri Qatar||peri.com
Readymix Qatar|ريدي مكس قطر|readymixqatar.com
HBK Readymix|حمد بن خالد للخرسانة الجاهزة
Qatar Primary Materials Company|القطرية للمواد الأولية
Qatar National Cement Company|قطر الوطنية لصناعة الأسمنت|qatarcement.com
Al Khalij Cement|الخليج للأسمنت
JBK Controls||jbkcontrols.com
Otis Qatar||otis.com
Kone Qatar||kone.com
Schindler Qatar||schindler.com|https://job.schindler.com/
TK Elevator||tkelevator.com
Johnson Controls||johnsoncontrols.com|https://jobs.johnsoncontrols.com/
Ramaco Trading and Contracting
Amana Qatar Contracting
Dopet
Descon Engineering Qatar
Black Cat Engineering and Construction
Gulf Asia Contracting Company
Consolidated Engineering Systems
Trags Engineering
Shapoorji Pallonji Qatar
Man Enterprise Qatar
Arabian Construction Company Qatar
Al Waha Contracting|الواحة للمقاولات
Smeet
Aluminium Technology and Auxiliary Industries (Alutec)
Techno Steel Construction Qatar
Arabian MEP Contracting Company
Elegancia Steel
Elegancia Electromechanical Services
Al Sulaiteen Industrial Group
Al Jazeera Tent Factory
Qatar Aluminium Extrusion Company (Qalex)
Qatar Aluminium Manufacturing Company (QAMCO)
Qatar Paving Stones
Gulf Spic General Trading and Contracting
Teyseer Contracting
Doha Cables|دوحة كيبلز
Qatar Industrial Gases`,
  engineer: `
Astad|أستاد|astad.qa
KEO International Consultants||keo.com|https://www.keo.com/careers
Khatib and Alami|خطيب وعلمي|khatibalami.com|https://careers.khatibalami.com/
Dar Al Handasah|دار الهندسة|dar.com|https://www.dar.com/careers
Arab Engineering Bureau|المكتب العربي للشؤون الهندسية
CEG International|سي إي جي إنترناشونال
Al Shirawi Qatar||alshirawi.com
AECOM||aecom.com|https://aecom.jobs/
Jacobs||jacobs.com|https://careers.jacobs.com/
Parsons||parsons.com|https://jobs.parsons.com/
AtkinsRéalis||atkinsrealis.com|https://careers.atkinsrealis.com/
WSP||wsp.com|https://www.wsp.com/en-gl/careers
Mott MacDonald||mottmac.com|https://careers.mottmac.com/
Arup||arup.com|https://careers.arup.com/
Hill International||hillintl.com
Turner and Townsend||turnerandtownsend.com
Egis||egis-group.com
Systra||systra.com
COWI||cowi.com
Ramboll||ramboll.com|https://www.ramboll.com/careers
Buro Happold||burohappold.com
Gensler||gensler.com
HOK||hok.com
Populous||populous.com
Hatch||hatch.com
Dorsch Qatar
QDC, Qatar Design Consortium|كونسورتيوم قطر للتصميم
Gulf Engineering and Industrial Consultancy
Fugro||fugro.com|https://www.fugro.com/careers
Gulf Laboratories|مختبرات الخليج
Bureau Veritas||bureauveritas.com|https://careers.bureauveritas.com/
SGS||sgs.com
TÜV Rheinland
Applus Velosi
Intertek||intertek.com|https://www.intertek.com/careers/`,
  health: `
Sidra Medicine|سدرة للطب|sidra.org|https://www.sidra.org/career-opportunities/
Aspetar|سبيتار|aspetar.com|https://www.aspetar.com/en/professionals/careers/vacancies
Al Ahli Hospital|المستشفى الأهلي
Al Emadi Hospital|مستشفى العمادي|alemadihospital.com.qa|https://alemadihospital.com.qa/careers.php
Doha Clinic Hospital|مستشفى عيادة الدوحة|https://dohaclinichospital.com
Turkish Hospital|المستشفى التركي
The View Hospital|مستشفى ذا فيو|viewhospital.com|https://www.viewhospital.com/careers
Aster DM Healthcare Qatar|أستر قطر|asterqatar.com|https://www.asterqatar.com/careers
Naseem Healthcare|نسيم الربيع الطبي|https://naseemhealthcare.com|https://naseemhealthcare.com/career/
Kims Health Qatar||kimshealth.org|https://www.kimshealth.org/career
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
Qatar Pharma|قطر فارما
Royal Medical Center|المركز الطبي الملكي
Korean Medical Center Qatar|المركز الطبي الكوري
Al Abeer Medical Center Qatar|مركز العبير الطبي
Allevia Medical Center
Future Medical Center|مركز المستقبل الطبي
West Bay Medicare
Syrian American Medical Center|المركز السوري الأمريكي الطبي
Apollo Clinic Qatar
Al Shefa Polyclinic|عيادات الشفاء
Al Esraa Medical Center|مركز الإسراء الطبي
Al Tahrir Medical Center|مركز التحرير الطبي
Focus Medical Centre
Riyada Medical Centre|مركز ريادة الطبي
The Cuban Hospital|المستشفى الكوبي
Ebn Sina Medical|ابن سينا الطبية
Al Danah Medical Company
Qatar Diabetes Association|الجمعية القطرية للسكري
Shafallah Center|مركز الشفلح
Naufar|نوفر
Ehsan, Elderly Care Centre|إحسان`,
  school: `
Qatar University|جامعة قطر|qu.edu.qa|https://qu.edu.qa/en-us/about/Pages/careers.aspx
Hamad Bin Khalifa University|جامعة حمد بن خليفة|hbku.edu.qa|https://www.hbku.edu.qa/en/careers
University of Doha for Science and Technology|جامعة الدوحة للعلوم والتكنولوجيا|udst.edu.qa|https://www.udst.edu.qa/open-vacancies
Community College of Qatar|كلية المجتمع في قطر|community.edu.qa
Lusail University|جامعة لوسيل|lu.edu.qa
Doha Institute for Graduate Studies|معهد الدوحة للدراسات العليا|dohainstitute.edu.qa|https://www.dohainstitute.edu.qa/EN/Careers/Pages/default.aspx
Carnegie Mellon University in Qatar|جامعة كارنيجي ميلون في قطر|cmu.edu
Weill Cornell Medicine Qatar|وايل كورنيل للطب قطر
Georgetown University in Qatar|جامعة جورجتاون في قطر|qatar.georgetown.edu
Northwestern University in Qatar|جامعة نورثويسترن في قطر|qatar.northwestern.edu
VCUarts Qatar|جامعة فرجينيا كومنولث كلية فنون التصميم في قطر|qatar.vcu.edu
Texas A and M University at Qatar|جامعة تكساس إي أند أم في قطر|qatar.tamu.edu
University of Calgary in Qatar|جامعة كالجاري في قطر|ucalgary.edu.qa
Doha College|كلية الدوحة|dohacollege.com|https://www.dohacollege.com/careers
American School of Doha|المدرسة الأمريكية في الدوحة|asd.edu.qa
Doha British School|مدرسة الدوحة البريطانية|dohabritishschool.com
Sherborne Qatar|شيربورن قطر|sherborneqatar.org|https://www.sherborneqatar.org/our-story/employment-opportunities
Park House English School||parkhouseschool.com|https://www.parkhouseschool.com/careers
Newton Schools||newtonschools.sch.qa|https://careers.newtonschools.qa/
SEK International School Qatar||sek.qa
Nord Anglia Education (Compass)||nordangliaeducation.com|https://www.nordangliaeducation.com/careers
Middle East International School (MES)||mesqatar.org|https://mesqatar.org/careers/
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
King's College Doha||kingscollegedoha.com|https://www.kingscollegedoha.com/careers/
Royal Grammar School Guildford Qatar||rgsgq.com
ACS Doha International School
Qatar Academy Doha|أكاديمية قطر الدوحة
DeBakey High School Qatar
Swiss International School in Qatar
Lycée Bonaparte Doha
Lycée Voltaire Qatar
German International School Doha
Loyola International School
Olive International School
Podar Pearl School
Noble International School
Rajagiri Public School
Monarch International School
Pearling Season International School
Edison International Academy
Stafford Sri Lankan School Doha
Cambridge International School for Girls
The Hamilton International School
Arab International Academy|الأكاديمية العربية الدولية
AFG College with the University of Aberdeen
Oryx Universal College with Liverpool John Moores University
Barzan University College|كلية برزان الجامعية
University of Foggia in Qatar
HEC Paris in Qatar
Qatar Finance and Business Academy|أكاديمية قطر للمال والأعمال
Starfish Lane Kids
Evolution Sports Qatar`,
  hotel: `
Katara Hospitality|كتارا للضيافة|katarahospitality.com|https://www.katarahospitality.com/careers/
Marriott hotels (Marriott, W, Sheraton, Westin, St. Regis, Ritz-Carlton)|فنادق ماريوت|marriott.com|https://careers.marriott.com/
Hilton hotels|فنادق هيلتون|hilton.com|https://jobs.hilton.com/
IHG hotels (InterContinental, Crowne Plaza, Holiday Inn)|فنادق IHG|ihg.com|https://careers.ihg.com/
Accor hotels (Fairmont, Raffles, Sofitel, Mövenpick, Pullman, ibis)|فنادق أكور|accor.com|https://careers.accor.com/
Hyatt hotels|فنادق حياة|hyatt.com|https://careers.hyatt.com/
Four Seasons Doha|فورسيزونز الدوحة|fourseasons.com|https://careers.fourseasons.com/
Mandarin Oriental Doha|ماندارين أورينتال الدوحة|mandarinoriental.com|https://careers.mandarinoriental.com/
Banyan Tree Doha|بانيان تري الدوحة|banyantree.com
Rotana (Oryx Rotana, City Centre Rotana)|روتانا|rotana.com|https://careers.rotana.com/
Kempinski Doha|كمبينسكي الدوحة|kempinski.com|https://careers.kempinski.com/
Millennium Hotels Doha|ميلينيوم الدوحة|millenniumhotels.com
Radisson Blu Doha|راديسون بلو الدوحة|radissonhotels.com|https://careers.radissonhotels.com/
Wyndham hotels|فنادق ويندهام|wyndhamhotels.com|https://careers.wyndhamhotels.com/
Shangri-La|شانغريلا|shangri-la.com
Dusit Doha|دوسيت الدوحة|dusit.com
Centara West Bay|سنتارا الخليج الغربي|centarahotelsresorts.com
Minor hotels (Anantara Banana Island, Avani, Tivoli Souq Waqif)|أنانتارا جزيرة البنانا وتيفولي|anantara.com|https://careers.minorhotels.com/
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
Hilton Salwa Beach Resort|منتجع شاطئ سلوى هيلتون|hilton.com|https://jobs.hilton.com/
The Torch Doha|فندق الشعلة
Aleph Doha Residences
Waldorf Astoria Doha||hilton.com|https://jobs.hilton.com/
Rosewood Doha|روزوود الدوحة
The Chedi Katara|شيدي كتارا
The Ned Doha
Our Habitas Ras Abrouq
The Outpost Al Barari
Velero Hotel Doha Lusail
Ezdan Hotels|فنادق إزدان
Golden Tulip Doha
Copthorne Hotel Doha
Alwadi Hotel Doha
Mondrian Doha|موندريان الدوحة
Al Aziziyah Boutique Hotel|فندق العزيزية
La Maison Hotel Doha
Century Hotel Doha
Gloria Hotel Doha
Saraya Corniche Hotel
Al Mansour Suites Hotel`,
  food: `
Baladna|بلدنا|baladna.com
Widam Food|ودام الغذائية|widam.com.qa
Hassad Food|حصاد الغذائية|hassad.com|https://www.hassad.com/careers/
Mahaseel|محاصيل
Zad Holding|زاد القابضة|zad.qa
Qatar Flour Mills|المطاحن القطرية
Dandy Company|شركة داندي
Gulf Food Production
Qatar National Import and Export (QNIE)||qnie.com
Ali Bin Ali FMCG|علي بن علي|alibinali.com|https://alibinali.com/careers/
Almarai|المراعي|almarai.com
Nestlé||nestle.com
PepsiCo||pepsico.com
Coca-Cola (Al Ahlia)||coca-cola.com|https://careers.coca-colacompany.com/
Rayyan Mineral Water|الريان للمياه المعدنية
Talabat|طلبات|talabat.com|https://careers.deliveryhero.com/
Snoonu|سنونو|snoonu.com
Rafeeq|رفيق
Keeta
Americana Restaurants|أمريكانا للمطاعم|americanarestaurants.com|https://www.americanarestaurants.com/careers/
McDonald's Qatar (Al Mana Restaurants)|ماكدونالدز قطر|mcdonalds.com
KFC, Pizza Hut Qatar||americanarestaurants.com|https://www.americanarestaurants.com/careers/
Jollibee Qatar||jollibee.com
Nando's Qatar||nandos.qa|https://www.nandos.qa/careers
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
Opera Patisserie
Burger King Qatar|برجر كنج قطر
Subway Qatar|صب واي قطر
Papa John's Qatar|بابا جونز قطر
Domino's Pizza Qatar|دومينوز بيتزا قطر
Hardee's Qatar|هارديز قطر
Texas Chicken Qatar|تكساس تشيكن قطر
Zaatar w Zeit Qatar|زعتر وزيت قطر
Damasca One|دمشقة ون
Al Shami Home Restaurant|مطعم البيت الشامي
Mokarabia Cafe Qatar
Flat White Specialty Coffee
Dunkin' Qatar|دانكن قطر
Caribou Coffee Qatar|كاريبو كوفي قطر
Baskin Robbins Qatar|باسكن روبنز قطر
Chapati and Karak|شباتي وكرك
Al Aker Sweets|حلويات العكر
Paul Qatar|بول قطر
Applebee's Qatar
Hard Rock Cafe Doha
Eataly Doha
Cheesecake Factory Qatar (Alshaya)||alshaya.com
Karak Mqanes|كرك مقانص
Gourmet Foods International
Al Wataniya Poultry Qatar
Arab Qatari Company for Poultry Production (Al Waha)
Ghadeer Dairy|ألبان غدير
Qatar Meat Production`,
  shop: `
Lulu Hypermarket|لولو هايبرماركت|luluhypermarket.com
Al Meera|الميرة|almeera.com.qa|https://group.almeera.com.qa/en/careers
Carrefour (Majid Al Futtaim)|كارفور|carrefourqatar.com|https://careers.majidalfuttaim.com/global/en
Monoprix Qatar|مونوبري قطر|monoprix.qa
Alshaya Group (H&M, Starbucks, Boots and others)|مجموعة الشايع|alshaya.com|https://www.alshaya.com/qa/en/careers/vacancies
IKEA Qatar|ايكيا قطر|ikea.com|https://jobs.ikea.com/en
Azadea Group (Zara, Virgin and others)|مجموعة أزاديا|azadea.com|https://www.azadeagroupholding.com/careers
Apparel Group||apparelgroup.com
Landmark Group (Centrepoint, Max, Home Centre)|مجموعة لاند مارك|landmarkgroup.com|https://careers.landmarkgroup.com/
Chalhoub Group|مجموعة شلهوب|chalhoubgroup.com|https://careers.chalhoubgroup.com/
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
51 East|51 إيست||https://www.darwishholding.com/careers/
Blue Salon|بلو صالون|bluesalon.com
Homes R Us||homesrus.qa
Home Centre||homecentre.com|https://careers.landmarkgroup.com/
Pan Emirates||panemirates.com
Decathlon Qatar
Galeries Lafayette Doha
Printemps Doha
Villaggio Mall|فيلاجيو مول
Mall of Qatar|قطر مول|mallofqatar.com.qa|https://www.mallofqatar.com.qa/en/careers
Doha Festival City|دوحة فستيفال سيتي
City Center Doha|سيتي سنتر الدوحة
Place Vendôme Qatar|بلاس فاندوم قطر|placevendomeqatar.com
Lagoona Mall|لاجونا مول
Hyatt Plaza|حياة بلازا
Alfardan Jewellery|الفردان للمجوهرات|alfardanjewellery.com|https://www.alfardan.com.qa/careers
Al Majed Oud|الماجد للعود
Malabar Gold and Diamonds
Joyalukkas
Damas Jewellery|داماس للمجوهرات
Danube Home Qatar
Video Home and Electronic Centre (Jumbo)|فيديو هوم والمركز الإلكتروني
Al Anees Electronics|الأنيس للإلكترونيات
Starlink Qatar|ستارلينك قطر
Intertec Group Qatar
Modern Home|مودرن هوم
Techno Blue
Rivoli Group Qatar
Al Jaber Watches and Optics|الجابر للساعات والنظارات
Qatar Optics|قطر للنظارات
Daiso Japan Qatar
Miniso Qatar
Brands For Less Qatar
RedTag Qatar
Salam Stores|سلام ستورز
Aster Pharmacy Qatar|صيدليات أستر
Dana Hypermarket|دانة هايبرماركت
Gulf Mall|جلف مول
Landmark Mall|لاندمارك مول
Doha Mall|دوحة مول
Tawar Mall|طوار مول
Al Hazm Mall|الحزم مول
Ezdan Mall|إزدان مول
Dar Al Salam Mall|دار السلام مول
Al Rawnaq Trading|الرونق
Al Mana Fashion Group
Swarovski Qatar
Arabian Oud Qatar|العربية للعود
Abdul Samad Al Qurashi Qatar|عبد الصمد القرشي
Ajmal Perfumes Qatar|أجمل للعطور`,
  move: `
Qatar Airways|الخطوط الجوية القطرية|qatarairways.com|https://careers.qatarairways.com/global/SearchJobs/Any
Hamad International Airport|مطار حمد الدولي|dohahamadairport.com|https://careers.qatarairways.com/global/SearchJobs/Any
Qatar Duty Free|قطر للسوق الحرة||https://careers.qatarairways.com/global/SearchJobs/Any
Qatar Aircraft Catering Company|القطرية لتموين الطائرات||https://careers.qatarairways.com/global/SearchJobs/Any
Qatar Aviation Services|القطرية لخدمات الطيران||https://careers.qatarairways.com/global/SearchJobs/Any
Qatar Executive|القطرية لطائرات رجال الأعمال|qatarexec.com.qa|https://careers.qatarairways.com/global/SearchJobs/Any
Gulf Helicopters|هليكوبتر الخليج|gulfhelicopters.com
Qatar Rail|سكك الحديد القطرية (الريل)|qr.com.qa|https://corp.qr.com.qa/English/HumanResources/Pages/Careers.aspx
RKH Qitarat (Doha Metro and Lusail Tram)|آر كي إتش قطارات|rkhqitarat.com|https://www.rkhqitarat.com/careers/
Mowasalat (Karwa)|مواصلات (كروة)|mowasalat.com
Milaha|ملاحة|milaha.com|https://www.milaha.com/en/careers
Nakilat|ناقلات|nakilat.com|https://www.nakilat.com/current-vacancies/
Mwani Qatar|موانئ قطر|mwani.com.qa
QTerminals|كيوتيرمنلز
GWC, Gulf Warehousing Company|الخليج للمخازن|gwclogistics.com|https://careers.gwclogistics.com/
Aramex Qatar|أرامكس قطر|aramex.com|https://www.aramex.com/ae/en/careers
DHL Qatar||dhl.com|https://careers.dhl.com/
FedEx Qatar||fedex.com|https://careers.fedex.com/
UPS Qatar||ups.com|https://www.jobs-ups.com/global/en
DSV||dsv.com|https://www.dsv.com/en/careers
Kuehne+Nagel||kuehne-nagel.com|https://jobs.kuehne-nagel.com/
Agility|أجيليتي|agility.com|https://agility.com/careers/
Swissport||swissport.com
Uber Qatar||uber.com|https://jobs.uber.com/
Naqel Express|ناقل
Al Million Taxi|المليون تاكسي
Al Ijarah Taxi|الإجارة تاكسي
Al Dana Limousine|الدانة ليموزين
Darwish Travel|الدرويش للسفر
Regency Travel and Tours|ريجنسي للسفر|https://regencyholidays.com
Tawfeeq Travel|توفيق للسفر
Gulf Agency Company (GAC) Qatar
CEVA Logistics Qatar
DB Schenker Qatar
Expeditors Qatar
Inchcape Shipping Services Qatar
Maersk Qatar|ميرسك قطر
MSC Shipping Qatar
CMA CGM Qatar
Crown Relocations Qatar
Hertz Qatar
Avis Qatar
Europcar Qatar
Sixt Qatar
Budget Rent a Car Qatar
Al Muftah Rent-a-Car|المفتاح لتأجير السيارات|almuftah.com|https://almuftah.com/careers/
Pik Delivery Qatar
Qatar Navigation Transport
Karwa Motors|كروة للسيارات
Ali Bin Ali Travel||alibinali.com|https://alibinali.com/careers/
Space Travel Qatar
Fahed Travels`,
  tech: `
Ooredoo|Ooredoo|ooredoo.qa|https://careers.ooredoo.qa/ooredoo/VacancySearch.aspx?businessunitid=651&pageid=8100
Vodafone Qatar|فودافون قطر|vodafone.qa|https://www.vodafone.qa/en/about-us/careers/qatarization/recruitment
Meeza|ميزة|meeza.net
Malomatia|معلوماتية
Qatar Data Machine (QDM)
QSTP, Qatar Science and Technology Park|واحة قطر للعلوم والتكنولوجيا|qstp.org.qa
Es'hailSat|سهيل سات|eshailsat.qa
QNBN, Qatar National Broadband Network|الشبكة الوطنية القطرية للنطاق العريض
Gulf Business Machines Qatar||gbmqatar.com|https://gbmqatar.com/careers/job-openings/
Mannai ICT|المناعي لتقنية المعلومات
Mekdam Holding|مقدام القابضة|mekdam.com
Microsoft Qatar||microsoft.com|https://careers.microsoft.com/
Google Cloud Qatar||google.com|https://www.google.com/about/careers/applications/
IBM||ibm.com|https://www.ibm.com/careers
Oracle||oracle.com|https://careers.oracle.com/
SAP||sap.com|https://jobs.sap.com/
Cisco||cisco.com|https://careers.cisco.com/
Huawei||huawei.com|https://career.huawei.com/
Nokia||nokia.com|https://jobs.nokia.com/
Ericsson||ericsson.com|https://jobs.ericsson.com/
Dell Technologies||dell.com|https://jobs.dell.com/
HP||hp.com|https://jobs.hp.com/
Accenture||accenture.com|https://www.accenture.com/us-en/careers
Tata Consultancy Services||tcs.com|https://www.tcs.com/careers
Wipro||wipro.com|https://careers.wipro.com/
Infosys||infosys.com|https://www.infosys.com/careers/
HCLTech||hcltech.com|https://www.hcltech.com/careers
Tech Mahindra||techmahindra.com|https://careers.techmahindra.com/
Capgemini||capgemini.com|https://www.capgemini.com/careers/
Kyndryl||kyndryl.com|https://www.kyndryl.com/us/en/careers
DXC Technology||dxc.com|https://careers.dxc.com/
NTT Data||ntt.com
Salesforce||salesforce.com|https://careers.salesforce.com/
Amazon Web Services||https://aws.amazon.com|https://www.amazon.jobs/
Fortinet||fortinet.com
Palo Alto Networks||paloaltonetworks.com|https://jobs.paloaltonetworks.com/
Samsung Gulf||samsung.com
iHorizons|آي هورايزنز
Diyar United|ديار المتحدة
Techno Q|تكنو كيو|technoq.com
Ibtechar|ابتكار
Qatar Computing Research Institute|معهد قطر لبحوث الحوسبة
Scale AI Qatar
Alpha Data Qatar
Media Plus Qatar
Visa Qatar||visa.com
Mastercard Qatar||mastercard.com
Siemens Healthineers Qatar||siemens-healthineers.com
GE Healthcare Qatar||gehealthcare.com
Canon Qatar
Xerox Qatar`,
  estate: `
Barwa Real Estate|بروة العقارية|barwa.com.qa|https://www.barwa.com.qa/careers
Qatari Diar|الديار القطرية|qataridiar.com|https://www.qataridiar.com/careers
United Development Company (The Pearl Island)|الشركة المتحدة للتنمية|https://udcqatar.com|https://udcqatar.com/Qatarization
Msheireb Properties|مشيرب العقارية|msheireb.com
Ezdan Holding|إزدان القابضة|ezdanholding.qa
Mazaya Qatar|مزايا قطر|mazayaqatar.com
Lusail City|مدينة لوسيل|lusail.com
Waseef|وصيف|waseef.qa|https://www.waseef.qa/careers
Al Asmakh Real Estate|الأصمخ العقارية|alasmakhrealestate.com
Regency Group Holding|مجموعة ريجنسي القابضة
Al Emadi Enterprises|العمادي للمشاريع
Al Bandary Real Estate|البنداري العقارية
Al Waab City|مدينة الوعب
Cushman and Wakefield Qatar||cushwake.com|https://careers.cushmanwakefield.com/
CBRE Qatar||cbre.com|https://careers.cbre.com/
Knight Frank Qatar
FGRealty||fgrealty.qa
Property Finder Qatar`,
  group: `
Al Faisal Holding|الفيصل القابضة|alfaisalholding.com
Aamal Company|أعمال|aamal.com.qa
Mannai Corporation|مؤسسة المناعي
Alfardan Group|مجموعة الفردان|alfardan.com.qa|https://www.alfardan.com.qa/careers
Almana Group|مجموعة المانع|almana.com|https://almana.com/work-with-us/
Al Saad Holding|السعد القابضة|https://alsaadholding.com
Abu Issa Holding|أبو عيسى القابضة|abuissa.com|https://www.abuissa.com/careers/
Al Muftah Group|مجموعة المفتاح|almuftah.com|https://almuftah.com/careers/
Darwish Holding|درويش القابضة|darwishholding.com|https://www.darwishholding.com/careers/
Nasser Bin Khaled Holding (Mercedes-Benz)|ناصر بن خالد القابضة
Abdullah Abdulghani and Bros (Toyota)|عبد الله عبد الغني وإخوانه|toyotaqatar.com|https://www.toyotaqatar.com/careers
Saleh Al Hamad Al Mana (Nissan)|صالح الحمد المانع|nissanqatar.com
Ali Bin Ali Holding|علي بن علي القابضة|alibinali.com|https://alibinali.com/careers/
Al Jassim Group|مجموعة الجاسم|aljassim.com
Al Nasr Holding|النصر القابضة|alnasrholding.com|https://alnasrholding.com/careers/
Al Majed Group|مجموعة الماجد|almajedgroup.me
Al Futtaim|الفطيم|alfuttaim.com|https://www.alfuttaim.com/en/careers/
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
Alfardan Automobiles (BMW)|الفردان للسيارات|alfardan.com.qa|https://www.alfardan.com.qa/careers
Domasco (Honda, GAC, Volvo)|دوماسكو|domasco.com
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
Altaaqa Global||altaaqa.com|https://www.altaaqa.com/careers
Nass Group||nassgroup.com`,
  media: `
Al Jazeera Media Network|شبكة الجزيرة الإعلامية|aljazeera.net|https://careers.aljazeera.net/vacancies/
beIN Media Group|مجموعة beIN الإعلامية|beinmediagroup.com|https://www.beinmediagroup.com/careers/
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
Doha Film Institute|مؤسسة الدوحة للأفلام|dohafilm.com
Media City Qatar|المدينة الإعلامية قطر
Aspire Zone Foundation|أسباير زون|aspirezone.qa|https://aspirezone.qa/en/careers/join-aspire
Aspire Academy|أكاديمية أسباير||https://aspirezone.qa/en/careers/join-aspire
Supreme Committee for Delivery and Legacy|اللجنة العليا للمشاريع والإرث|sc.qa|https://www.sc.qa/en/careers
Qatar Football Association|الاتحاد القطري لكرة القدم|qfa.qa
Qatar Stars League|دوري نجوم قطر|qsl.qa
Qatar National Library|مكتبة قطر الوطنية|qnl.qa
Generation Amazing|الجيل المبهر
Doha Quest|دوحة كويست|dohaquest.com
KidZania Doha|كيدزانيا الدوحة
Qatar Racing and Equestrian Club|نادي السباق والفروسية
Lusail International Circuit|حلبة لوسيل الدولية
Qatar Olympic Committee|اللجنة الأولمبية القطرية
Msheireb Museums|متاحف مشيرب
Al Rayyan TV|تلفزيون الريان
Marhaba Information Guide|مرحبا
I Love Qatar|أنا أحب قطر
Al Sadd Sports Club|نادي السد الرياضي
Al Arabi Sports Club|النادي العربي الرياضي
Winter Wonderland Lusail
Angry Birds World Doha
Desert Falls Water Park
Meryal Waterpark|ميريال
Fitness First Qatar`,
  office: `
PwC Middle East||pwc.com|https://www.pwc.com/m1/en/careers/experienced-jobs.html
Deloitte||deloitte.com
EY||ey.com|https://careers.ey.com/
KPMG Qatar||kpmg.com
Grant Thornton||grantthornton.com
Baker Tilly||bakertilly.com
BDO Qatar
Crowe Qatar
Forvis Mazars Qatar
Rödl and Partner Qatar
McKinsey and Company||mckinsey.com|https://www.mckinsey.com/careers/home
Boston Consulting Group||bcg.com|https://careers.bcg.com/global/en/
Bain and Company||bain.com|https://www.bain.com/careers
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
Transguard Group||transguardgroup.com|https://www.transguardgroup.com/careers
Eversheds Sutherland Qatar
Clyde and Co Qatar||clydeco.com
Pinsent Masons Qatar||pinsentmasons.com
K and L Gates Doha||klgates.com
Al Ansari and Associates
Sharq Law Firm|الشرق للمحاماة
Protiviti Qatar||protiviti.com
RSM Qatar
Talal Abu-Ghazaleh Qatar|طلال أبو غزاله
TASC Outsourcing Qatar
B2C Solutions Qatar`,
  serve: `
Elegancia Facilities Management|إليغانسيا لإدارة المرافق|eleganciaservices.com|https://estithmarholding.com/Careers
Apleona Qatar||apleona.com
Como Facility Management|كومو لإدارة المرافق
Emcor Facilities Services||emcor.com
EFS Facilities Services||efsme.com|https://efsme.com/careers/
G4S Qatar||g4s.com|https://careers.g4s.com/
Securitas Qatar||securitas.com
OCS Qatar||ocs.com
Serco||serco.com|https://careers.serco.com/
Al Jaber Facilities Management
Cayan Facilities Management
Mosanada|مساندة|mosanada.qa|https://www.mosanada.qa/careers/
Facilities Management and Maintenance Company (FMM)
Clean City
Seashore Recycling
Al Haya Waste Management|الحياة لإدارة النفايات
Boom Waste Management
Rentokil Boecker Qatar
National Pest Control Qatar
Al Asmakh Facilities Management|الأصمخ لإدارة المرافق
Cofely Besix Facility Management
Dulsco Qatar
Averda Qatar
Berkeley Services Qatar
Justlife Qatar
ISS Facility Services Qatar
Engie Solutions Qatar
Imdaad Qatar
Falcon Security Services
Dussmann Gulf Qatar`,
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
const host = (url) => new URL(url).hostname.replace(/^www\./, "");
/** Searches that always show what is open today: on LinkedIn, and on the employer's own website where it is known. */
export const liveSearch = (e) => ({
  linkedin: `https://www.linkedin.com/jobs/search/?keywords=${q(short(e.name))}&location=Qatar`,
  web: `https://www.google.com/search?q=${q(e.web ? `careers OR jobs OR vacancies site:${host(e.web)}` : `${short(e.name)} Qatar careers`)}`,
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
