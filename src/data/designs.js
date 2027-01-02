// The gallery of ready 3D designs: one page for each, at /designs/…. The facts come from
// designList.js; the words are made from them here, for the page itself, for search engines
// (scripts/prerender.mjs) and for the sitemap. Plain data only, so Node can read it too.

import { lookNames, roomNames, rows } from "./designList.js";

/** [key, name, what people search for] */
export const designGroups = [
  ["sets", ["Whole rooms and shops", "غرف ومحلات كاملة"], ["room design", "تصميم غرف"]],
  ["runs", ["L, U, round and own shapes", "أشكال L وU ودائرية وخاصة"], ["L shape and U shape kitchen design", "تصميم مطبخ حرف L وU"]],
  ["homes", ["Rooms, flats, villas and buildings", "غرف وشقق وفلل ومبانٍ"], ["3D house plan", "مخطط منزل ثلاثي الأبعاد"]],
  ["living", ["Living room and majlis", "غرفة المعيشة والمجلس"], ["living room and majlis design", "تصميم مجلس وغرفة معيشة"]],
  ["bedroom", ["Bedroom", "غرفة النوم"], ["bedroom furniture design", "تصميم أثاث غرف النوم"]],
  ["kitchen", ["Kitchen and dining", "المطبخ والطعام"], ["kitchen cabinet design", "تصميم خزائن مطبخ"]],
  ["bath", ["Bathroom and laundry", "الحمام والغسيل"], ["bathroom design", "تصميم حمامات"]],
  ["office", ["Office and school", "المكتب والمدرسة"], ["office furniture design", "تصميم أثاث مكتبي"]],
  ["kids", ["Children", "الأطفال"], ["children's room furniture", "أثاث غرف الأطفال"]],
  ["doors", ["Doors, windows and gates", "الأبواب والنوافذ والبوابات"], ["door, window and gate design", "تصميم أبواب ونوافذ وبوابات"]],
  ["building", ["Building and stairs", "البناء والسلالم"], ["staircase and building design", "تصميم سلالم ومبانٍ"]],
  ["outdoor", ["Garden, tents and shades", "الحديقة والخيام والمظلات"], ["tent, pergola and shade design", "تصميم خيام وبرجولات ومظلات"]],
  ["shop", ["Shop and restaurant", "المحل والمطعم"], ["shop fitting and counter design", "تصميم محلات وكاونترات"]],
  ["chef", ["Restaurant kitchen", "مطبخ المطعم"], ["restaurant kitchen equipment and steel tables", "تجهيز مطابخ المطاعم وطاولات ستيل"]],
  ["care", ["Prayer room, clinic and gym", "المصلى والعيادة والنادي"], ["prayer room, clinic and gym furniture", "أثاث مصليات وعيادات ونوادٍ"]],
  ["fit", ["Handles, sinks, lights and fittings", "المقابض والأحواض والإضاءة"], ["cabinet handles, sinks, lights and fittings", "مقابض خزائن وأحواض وإضاءة وإكسسوارات"]],
  ["signs", ["Signs and events", "اللافتات والفعاليات"], ["sign board and event stand design", "تصميم لافتات وأجنحة فعاليات"]],
  ["gifts", ["Printing and gifts", "الطباعة والهدايا"], ["printed gifts and branding", "هدايا مطبوعة ودعاية"]],
  ["digital", ["Phones and electronics", "الهواتف والإلكترونيات"], ["phones and electronics", "هواتف وإلكترونيات"]],
];

/** The service page a design belongs to: the first of these that its key matches, else its group's. */
const services = [
  [/^(sink|basintap|showerset|towelset|dishwasher)/, "/plumbing-services-qatar"], [/^(lightstrip|spotlights|walllights|pendantset|sockets)$/, "/lighting-work-qatar"], [/^acgrille$/, "/ac-maintenance-qatar"], [/^(wallmoulding|slatpanel)$/, "/wall-panels-qatar"], [/^mirrorround$/, "/mirror-installation-qatar"],
  [/^(hobgas|ovenbuilt|microwave|platerack|drawertray|pulloutbasket)$/, "/custom-kitchens-qatar"], [/^(lockset|smartlock)$/, "/wooden-doors-qatar"], [/^(monitorarm|cabletray|clinicdesk)$/, "/office-tables-qatar"], [/^prayerrows$/, "/carpet-installation-qatar"], [/^(legframe|leghairpin)$/, "/custom-tawla-tables-qatar"],
  [/^(karakstand|sushibelt|vegshelf|coldroom|salonreception)$|^unit-(shop|display|pharmacy)$|^set-(juice|supermarket|salon)$|^home-supermarket$/, "/shop-fit-out-qatar"], [/^(neonsign|directory|pylon|backlitwall)$/, "/sign-boards-qatar"],
  [/^(kosha|set-kosha|buffetline|eventgate)$/, "/wedding-decoration-qatar"], [/^(majliswood|set-family)$/, "/majlis-furniture-qatar"], [/^(tentmajlis4|villatent|cabanapool)$/, "/tents-outdoor-works-qatar"], [/^bed(arch|wallpanel)$|^set-(hotel|girls)$/, "/custom-beds-qatar"],
  [/^unit-(shoes|entrance|bedroomwall|sliding|books|sideboard|laundry|kids)$|^(bookladder|tvarch|dressisland)$/, "/wardrobes-cabinets-qatar"], [/^(spicerack|unit-kitchen|unit-pantry|barcounter)$/, "/custom-kitchens-qatar"], [/^(libraryoffice|unit-office|unit-lockers)$/, "/office-storage-cabinets-qatar"],
  [/^(lecture|nurserytable|softplay|set-training|home-nursery)$/, "/training-school-furniture-qatar"], [/^callcentre$/, "/office-workstations-qatar"], [/^deskwave$/, "/executive-desks-qatar"], [/^villadoor$/, "/wooden-doors-qatar"], [/^automaticdoor$/, "/glass-doors-qatar"], [/^(windowbars|firedoor|louvredoor)$/, "/metal-doors-window-grills-qatar"],
  [/^(mezzanine|watertankstand|ladderfixed|trolley|home-warehouse)$/, "/steel-structures-qatar"], [/^(shadewalk)$/, "/car-parking-shades-qatar"], [/^planterwall$/, "/landscaping-artificial-grass-qatar"], [/^fireplacewall$/, "/wall-panels-qatar"], [/^(cctv|videodoorbell|posmachine|videowall)$/, "/computer-accessories-shop-qatar"], [/^home-(townhouse|courtyard|beach|penthouse)$/, "/construction-work-qatar"],
  [/^nameplate$|shopsign|letters3d|totem|lightbox|projectingsign|channelletters/, "/sign-boards-qatar"], [/^(set-kitchen|run-kitchen|run-island|kitchen|island$|islandmarble|tallunit|hood|ovenwall|pantry|coffeecorner|breakfastbar)/, "/custom-kitchens-qatar"],
  [/^(majlis$|majlisu|majlisroyal|floormajlis|set-majlis|run-seat-(u|l|u-gold)$)/, "/majlis-furniture-qatar"], [/wooddoor|doubledoor|archdoor|pivotdoor|barndoor|mashrabiya/, "/wooden-doors-qatar"],
  [/^set-(perfume|fashion|cafe)$|^home-(shop|cafe|restaurant|salon)$|fashion|gondola|clothesrail|bakery|pharmacy|fruitstand|barber|salon|abayarack|fittingroom|menuwall|cashdesk|flowerstand|restaurantset|shoewall/, "/shop-fit-out-qatar"],
  [/^(set-garden|set-pool|fountain|verticalgarden|planter|planterdivider|firepit|swingset|lanterns)$/, "/landscaping-artificial-grass-qatar"], [/^(cabin|guardhouse|entrancecanopy)$/, "/steel-structures-qatar"],
  [/^counterstool$/, "/office-chairs-qatar"], [/^tawla/, "/custom-tawla-tables-qatar"], [/^reception|set-reception/, "/reception-desks-qatar"], [/workstation|cubicle|sixstation|set-office/, "/office-workstations-qatar"], [/^manager|executive|set-manager|standdesk/, "/executive-desks-qatar"],
  [/^(meeting|boardroom|roundmeeting)$/, "/meeting-tables-qatar"], [/^(filing|filerack|lockers|credenza|pedestal|bookwall|safe|serverrack)$/, "/office-storage-cabinets-qatar"], [/visitorsofa|^waiting/, "/office-sofas-waiting-seats-qatar"],
  [/^(trainingtable|trainingchair|schooldesk|classroom|whiteboard)$/, "/training-school-furniture-qatar"], [/phonebooth|officepod/, "/office-pods-partitions-qatar"],
  [/^run-seat|sofa|majlis|chester|recliner|armchair|corner$|ottoman|daybed/, "/sofa-sets-qatar"], [/^run-(kitchen|wardrobe|cabinet|shelves|island)|wardrobe|walkin|bookshelf|shelves|cabinet|tv$|slattv|floattv|^display$|chest$|islanddrawers|dishes|pantry|tallunit|hood|ovenwall/, "/wardrobes-cabinets-qatar"],
  [/^run-counter|counter|cashdesk|reception/, "/office-renovation-qatar"], [/bed$|bunk|cot/, "/custom-beds-qatar"], [/curtain/, "/curtains-blinds-qatar"], [/shower/, "/shower-glass-qatar"], [/mirror|vanity|hollywood/, "/mirror-installation-qatar"],
  [/partition|phonebooth|officepod|divider/, "/glass-partitions-qatar"], [/(office|exec|mesh|staff|visitor)chair$/, "/office-chairs-qatar"], [/desk|meeting/, "/office-tables-qatar"],
  [/glassdoor|bifold|frenchwindow|steeldoor|shopfront/, "/glass-doors-qatar"], [/window/, "/aluminium-windows-qatar"], [/slidinggate|garage|shutter/, "/sliding-gates-qatar"], [/gate|fence|boundary/, "/steel-gates-qatar"], [/wooddoor|doubledoor|archdoor|pivotdoor|barndoor|securitydoor|mashrabiya/, "/carpenters-qatar"], [/slidingdoor/, "/aluminium-doors-qatar"],
  [/glassrail/, "/balustrades-qatar"], [/stairs|spiral|ramp/, "/stairs-service-qatar"], [/pergola|gazebo|sailshade|umbrella/, "/pergola-works-qatar"], [/carport/, "/car-parking-shades-qatar"], [/tent|popup|desert/, "/tents-outdoor-works-qatar"], [/pool|fountain|jacuzzi/, "/construction-work-qatar"],
  [/kiosk|foodcart/, "/kiosk-fabrication-qatar"], [/exhibition|set-event|stepandrepeat|promotable/, "/exhibition-booth-design-qatar"], [/wedding|balloons|photobooth|cake|roundtableevent/, "/wedding-decoration-qatar"], [/stage|podium|ledscreen|dancefloor|entrancearch|crowdline/, "/stage-setup-qatar"],
  [/laptop|computer|printer|gamingdesk|projector|headphones/, "/computer-accessories-shop-qatar"], [/repairbench/, "/mobile-computer-repair-qatar"], [/perfume/, "/perfume-attar-qatar"], [/watch/, "/watches-qatar"], [/sunglasses|glasseswall/, "/sunglasses-qatar"],
  [/home-(villa|duplex|farm|building|tower|labour)/, "/construction-work-qatar"], [/home-(office|clinic|shop|cafe|restaurant|salon|classroom)/, "/office-renovation-qatar"],
];
const usual = { sets: "/furniture-qatar", runs: "/furniture-qatar", homes: "/villa-renovation-qatar", living: "/home-furniture-qatar", bedroom: "/home-furniture-qatar", kitchen: "/home-furniture-qatar", bath: "/plumbing-services-qatar", office: "/office-furniture-qatar", kids: "/home-furniture-qatar", doors: "/aluminium-glass-metal-works-qatar", building: "/construction-work-qatar", outdoor: "/outdoor-seating-qatar", shop: "/furniture-qatar", signs: "/printing-services-qatar", gifts: "/printing-services-qatar", digital: "/mobile-accessories-shop-qatar", chef: "/stainless-steel-fabrication-qatar", care: "/furniture-qatar", fit: "/wardrobes-cabinets-qatar" };

export const designs = rows.map(([key, group, slug, en, ar, size, made, opens, parts]) => ({
  key, group, slug, name: [en, ar], home: group === "homes", size, made, opens, parts, path: `/designs/${slug}`, picture: `/designs/${key}.webp`,
  service: services.find(([rule]) => rule.test(key))?.[1] || usual[group],
  /** Where the design opens to be changed. */
  edit: group === "homes" ? `/home-design-3d-qatar?home=${key.slice(5)}` : `/3d-model-maker-qatar?design=${key}`,
}));
const bySlug = new Map(designs.map((d) => [d.slug, d]));
export const getDesign = (path) => { const m = /^\/designs\/([\w-]+)$/.exec(path.replace(/\/+$/, "")); return (m && bySlug.get(m[1])) || null; };
export const groupOf = (d) => designGroups.find(([key]) => key === d.group);
/** Pages that also show the designs of more special ones. */
const wider = {
  "/office-furniture-qatar": ["/executive-desks-qatar", "/office-workstations-qatar", "/reception-desks-qatar", "/meeting-tables-qatar", "/office-chairs-qatar", "/office-tables-qatar", "/office-storage-cabinets-qatar"],
  "/office-tables-qatar": ["/executive-desks-qatar", "/meeting-tables-qatar"], "/wardrobes-cabinets-qatar": ["/custom-kitchens-qatar"], "/sofa-sets-qatar": ["/majlis-furniture-qatar"], "/carpenters-qatar": ["/wooden-doors-qatar", "/custom-kitchens-qatar"], "/office-renovation-qatar": ["/shop-fit-out-qatar"], "/outdoor-seating-qatar": ["/landscaping-artificial-grass-qatar"],
  "/furniture-qatar": ["/custom-tawla-tables-qatar"], "/home-furniture-qatar": ["/custom-tawla-tables-qatar", "/majlis-furniture-qatar", "/custom-kitchens-qatar"],
};
/** The designs made by a service, or its group's. */
export const designsFor = (path) => designs.filter((d) => d.service === path || wider[path]?.includes(d.service));
/** Others to look at: of the same service first, then of the same group. */
export const similar = (d, most = 8) => {
  const near = (list) => { const at = list.indexOf(d); return [...list.slice(at + 1), ...list.slice(0, at)]; };
  return [...new Set([...near(designs.filter((o) => o.group === d.group && o.service === d.service || o === d)), ...near(designs.filter((o) => o.group === d.group))])].filter((o) => o !== d).slice(0, most);
};

const inside = (name) => (/^[A-Z][a-z' ]/.test(name) && !/^(LED|TV|DJ|French|Arabic|Ramadan)/.test(name) ? name[0].toLowerCase() + name.slice(1) : name);
const list = (words, and) => (words.length < 2 ? words.join("") : and === " و" ? words.join(" و") : `${words.slice(0, -1).join(", ")}${and}${words.at(-1)}`);
export const sizeOfDesign = (d) => d.size.join(" × ");

/** Everything the page says about a design, as [English, Arabic] pairs. */
export const wordsAbout = (d) => {
  const [en, ar] = d.name;
  if (d.home) {
    const [area, floors] = [Math.round(d.size[0] / 10000), d.size[1]];
    const rooms = d.made.map(([kind, n]) => [`${n} × ${roomNames[kind]?.[0].toLowerCase() || kind}`, `${n} × ${roomNames[kind]?.[1] || kind}`]);
    return {
      title: [`${en}: 3D Plan and Design in Qatar`, `${ar}: مخطط وتصميم ثلاثي الأبعاد في قطر`],
      description: [`${en}: furnished 3D plan of ${area} m². Walk through it, move walls and furniture free online, then ask for a price in Doha.`, `${ar}: مخطط ثلاثي الأبعاد مؤثث بمساحة ${area} م². تجوّل فيه وعدّل الجدران والأثاث مجاناً ثم اطلب السعر في الدوحة.`],
      about: [`This plan measures ${area} m²${floors > 1 ? ` over ${floors} floors` : ""}. Open it to move the walls, change doors, windows, floors and furniture, walk inside, and save the plans as a PDF.`, `مساحة هذا المخطط ${area} م²${floors > 1 ? `، وعدد الطوابق ${floors}` : ""}. افتحه لتحريك الجدران وتغيير الأبواب والنوافذ والأرضيات والأثاث والتجول داخله وحفظ المخططات بصيغة PDF.`],
      facts: [[["Area", "المساحة"], [`${area} m²`, `${area} م²`]], [["Floors", "الطوابق"], [String(floors), String(floors)]], [["Rooms", "الغرف"], [list(rooms.map((r) => r[0]), ", "), list(rooms.map((r) => r[1]), "، ")]]],
    };
  }
  const looks = d.made.map((k) => lookNames[k]).filter(Boolean);
  const [doors, drawers] = d.opens || [0, 0];
  const small = Math.max(...d.size) < 60;
  const opening = [[doors && `${doors} opening door${doors > 1 ? "s" : ""}`, drawers && `${drawers} drawer${drawers > 1 ? "s" : ""}`].filter(Boolean), [doors && `أبواب تفتح: ${doors}`, drawers && `أدراج: ${drawers}`].filter(Boolean)];
  const made = [list(looks.map((l) => l[0].toLowerCase()), " and "), list(looks.map((l) => l[1]), " و")];
  return {
    title: [`${en}: 3D Design in Qatar`, `${ar}: تصميم ثلاثي الأبعاد في قطر`],
    description: [`${en}, ${sizeOfDesign(d)} cm, ${made[0]}. See it in 3D, change size and colour free, then ask for a price in Doha.`, `${ar}، ${sizeOfDesign(d)} سم، ${made[1]}. شاهد التصميم ثلاثي الأبعاد وغيّر المقاس واللون مجاناً ثم اطلب السعر في الدوحة.`],
    about: [
      `Shown here: ${d.size[0]} cm wide, ${d.size[1]} cm high and ${d.size[2]} cm deep, in ${made[0]}${opening[0].length ? `, with ${opening[0].join(" and ")}` : ""}. ${small ? "Your own name, logo and colours can go on it." : "Every size, material and colour can be changed to fit your place."}`,
      `المقاس المعروض: عرض ${d.size[0]} سم وارتفاع ${d.size[1]} سم وعمق ${d.size[2]} سم، من ${made[1]}${opening[1].length ? `، ${opening[1].join("، ")}` : ""}. ${small ? "ويمكن وضع اسمك وشعارك وألوانك عليه." : "ويمكن تغيير كل مقاس وخامة ولون ليناسب مكانك."}`,
    ],
    facts: [
      [["Width × height × depth", "العرض × الارتفاع × العمق"], [`${sizeOfDesign(d)} cm`, `${sizeOfDesign(d)} سم`]], [["Shown in", "الخامات المعروضة"], made],
      ...(opening[0].length ? [[["Opens", "الفتح"], [opening[0].join(", "), opening[1].join("، ")]]] : []), [["Parts to change", "القطع القابلة للتعديل"], [String(d.parts), String(d.parts)]],
    ],
  };
};

/** What people type to find a design. */
export const designKeywords = (d) => { const [en] = d.name; const [, , found] = groupOf(d); return [en, `${en} design`, `${en} Qatar`, `${en} Doha`, `${en} price Qatar`, `custom ${inside(en)}`, `${found[0]} Qatar`, d.name[1], `${d.name[1]} قطر`, found[1], "Ehan Tech", "ehantechs.com"].join(", "); };
