// Whole rooms made from the products of the library, as a start: each product in them can
// be moved, changed or removed by itself.

import { copyParts, newId, turnAll } from "./modelParts";
import { library } from "./modelLibrary";
import { restyle } from "./modelStyles";

const products = new Map(library.map(([key, , name, make]) => [key, { name, make }]));
/** A product at a place in the room, [x, z] or [x, z, height], turned, with its own group. */
const put = (key, [x, z, y = 0], turn = 0) => {
  const { name, make } = products.get(key);
  return copyParts(turnAll(make(), turn), [x, y, z], newId("g")).map((p) => ({ ...p, of: name }));
};
const room = (things, style) => () => { const all = things.flatMap((one) => put(...one)); return style ? restyle(all, style) : all; };

/** [key, name, () => parts, the place it looks best in] */
export const sets = [
  ["set-majlis", ["Majlis with TV wall", "مجلس مع جدار تلفاز"], room([["majlisu", [0, 0]], ["tv", [0, -195]], ["lamp", [-245, -170]], ["lamp", [245, -170]]], "majlis"), "room"],
  ["set-living", ["Living room", "غرفة معيشة"], room([["sofa3", [0, 0]], ["armchair", [-165, 90], 60], ["armchair", [165, 90], -60], ["coffee", [0, 100]], ["lamp", [-140, -10]], ["wallshelves", [0, -58]]]), "room"],
  ["set-bedroom", ["Main bedroom", "غرفة نوم رئيسية"], room([["bed", [0, 0]], ["nightstand", [-130, -82]], ["nightstand", [130, -82]], ["wardrobe", [300, -80]], ["dresser", [-265, -82]], ["storagebox", [0, 145]]]), "room"],
  ["set-guest", ["Guest bedroom, dark", "غرفة ضيوف داكنة"], room([["canopybed", [0, 0]], ["nightstand", [-135, -80]], ["nightstand", [135, -80]], ["mirrorstand", [230, -80]], ["ottoman", [0, 160]]], "night"), "room"],
  ["set-dressing", ["Dressing room", "غرفة ملابس"], room([["walkin", [0, 0]], ["mirrorstand", [255, 0]], ["ottoman", [0, 130]], ["coatstand", [-230, 0]]]), "tiles"],
  ["set-kitchen", ["Kitchen with island", "مطبخ مع جزيرة"], room([["kitchen", [0, 0]], ["island", [0, 175]], ["barstool", [-50, 260], 180], ["barstool", [50, 260], 180], ["fridge", [205, 0]]]), "tiles"],
  ["set-dining", ["Dining room", "غرفة طعام"], room([["dining10", [0, 130]], ["dishes", [-110, 0]], ["coffeecorner", [80, 0]]], "emerald"), "room"],
  ["set-bath", ["Bathroom", "حمام"], room([["doublevanity", [0, 0]], ["toilet", [140, 0]], ["shower", [-165, 25]], ["towelcabinet", [195, -6]]]), "tiles"],
  ["set-kids", ["Children's room", "غرفة أطفال"], room([["bunk", [0, 0]], ["kidsdesk", [190, -20]], ["teepee", [-190, 0]], ["toyshelf", [310, -40]], ["kidsbooks", [-190, 130], 60]]), "room"],
  ["set-manager", ["Manager's office", "مكتب مدير"], room([["bookwall", [0, -170]], ["manager", [0, 40]], ["officechair", [0, -50]], ["armchair", [-60, 165], 180], ["armchair", [60, 165], 180]]), "room"],
  ["set-office", ["Open office", "مكتب مفتوح"], room([["workstation", [-150, 60]], ["workstation", [150, 60]], ["phonebooth", [340, -40]], ["lockers", [0, -140]], ["whiteboard", [-330, -80]]]), "studio"],
  ["set-reception", ["Reception and waiting", "استقبال وانتظار"], room([["reception", [0, 0]], ["waiting", [-300, 120], 60], ["totem", [230, 40]], ["planter", [240, 150]]]), "tiles"],
  ["set-perfume", ["Perfume shop", "محل عطور"], room([["perfume", [0, 0]], ["showcase", [-90, 170]], ["showcase", [90, 170]], ["jewelry", [250, 0]]], "night"), "shop"],
  ["set-fashion", ["Clothes shop", "محل ملابس"], room([["shoewall", [0, 0]], ["clothesrail", [-210, 60], 40], ["abayarack", [240, 40]], ["mannequin", [-90, 150]], ["mannequin", [90, 150]], ["counter", [0, 260]]]), "shop"],
  ["set-cafe", ["Coffee shop", "مقهى"], room([["bakery", [-100, 0]], ["counter", [90, 0]], ["round", [-150, 260]], ["round", [150, 260]], ["standee", [260, 60]], ["lightbox", [-230, 0, 90]]], "industrial"), "shop"],
  ["set-garden", ["Garden sitting area", "جلسة حديقة"], room([["pergola", [0, 0]], ["bbq", [330, -40]], ["planter", [-290, 60]], ["lanterns", [240, 170]]]), "garden"],
  ["set-pool", ["Pool and loungers", "مسبح وكراسي استلقاء"], room([["pool", [0, 0]], ["lounger", [-180, -330]], ["lounger", [0, -330]], ["umbrella", [230, -350]]], "sea"), "garden"],
  ["set-desert", ["Desert camp", "مخيم صحراوي"], room([["majlistent", [0, 0]], ["floormajlis", [430, 90]], ["lanterns", [-330, 210]], ["lanterns", [330, 260]]]), "desert"],
  ["set-wedding", ["Wedding stage", "منصة زفاف"], room([["weddingarch", [0, 0]], ["balloons", [-340, 0]], ["photobooth", [320, 0]], ["crowdline", [0, 350]], ["cake", [230, 130]]]), "dark"],
  ["set-event", ["Exhibition area", "منطقة معرض"], room([["exhibition", [0, 0]], ["rollup", [-240, 60]], ["rollup", [240, 60]], ["podium", [0, 230]], ["letters3d", [0, 330]]]), "shop"],
  ["set-family", ["Family living room", "صالة عائلية"], room([["sofacurved", [0, 0]], ["tvarch", [-330, 60], 90], ["plantbig", [240, -60]]], "majlis"), "room"],
  ["set-library", ["Home library", "مكتبة منزلية"], room([["bookladder", [0, 0]], ["armchair", [-90, 150], 30], ["armchair", [90, 150], -30], ["roundcoffee", [0, 190]], ["rug", [0, 170]]]), "room"],
  ["set-hotel", ["Hotel style bedroom", "غرفة نوم فندقية"], room([["bedwallpanel", [0, 0]], ["vanitylong", [330, -80]], ["recliner", [-270, 20], 50], ["ruground", [-270, 40]]], "night"), "room"],
  ["set-girls", ["Girl's bedroom", "غرفة نوم بنات"], room([["bedarch", [0, 0]], ["wardrobearch", [290, -80]], ["vanitylong", [-260, -80]], ["ruground", [0, 190]]]), "room"],
  ["set-juice", ["Juice and karak corner", "ركن عصير وكرك"], room([["karakstand", [0, 0]], ["round", [-230, 160]], ["round", [230, 160]], ["coldroom", [-290, -40]]]), "shop"],
  ["set-supermarket", ["Small supermarket", "بقالة"], room([["vegshelf", [-220, -60]], ["vegshelf", [0, -60]], ["coldroom", [250, -60]], ["fruitstand", [-130, 160]], ["cashdesk", [180, 200]]]), "shop"],
  ["set-salon", ["Ladies' salon", "صالون سيدات"], room([["salonreception", [0, 0]], ["salonmirror", [290, -80]], ["salonmirror", [440, -80]], ["salonwash", [-250, 30], 40]]), "shop"],
  ["set-kosha", ["Wedding hall front", "واجهة قاعة أفراح"], room([["kosha", [0, 0]], ["roundtableevent", [-270, 420]], ["roundtableevent", [270, 420]], ["eventgate", [420, 60], -30]]), "dark"],
  ["set-majlisoutdoor", ["Outdoor majlis by the pool", "مجلس خارجي عند المسبح"], room([["pergolalouvre", [0, 0]], ["pool", [0, 420]], ["cabanapool", [470, 40], -30], ["palm", [-340, 40]]]), "garden"],
  ["set-training", ["Training hall", "قاعة تدريب"], room([["lecture", [0, 0]], ["videowall", [-380, 60], 60], ["podium", [-250, 200], 60]]), "tiles"],
];
