// The things that can be put on a drawing. Each has its usual size in metres and is
// drawn from simple marks for any size: [mark, ...numbers], in metres from its corner.
// "r" box (x, y, w, h, round), "c" oval (cx, cy, rx, ry), "l" line (x1, y1, x2, y2),
// "p" path. A last "f" makes the mark solid and "d" makes it dashed.

import { moreGroups, moreItems } from "./drawingSymbolsMore";

const cushions = (w, d, n, arm = 0.18) => [
  ["r", 0, 0, w, d, 0.08],
  ["r", 0, 0, w, 0.22, 0.08],
  ["r", 0, 0, arm, d, 0.06],
  ["r", w - arm, 0, arm, d, 0.06],
  ...Array.from({ length: n }, (_, i) => ["r", arm + (i * (w - arm * 2)) / n, 0.22, (w - arm * 2) / n, d - 0.24, 0.05]),
];
const bed = (pillows) => (w, d) => [
  ["r", 0, 0, w, d, 0.05],
  ...Array.from({ length: pillows }, (_, i) => ["r", (w / pillows) * i + 0.08, 0.1, w / pillows - 0.16, 0.36, 0.08]),
  ["l", 0, 0.62, w, 0.62],
  ["l", 0, 0.76, w, 0.76],
];
const chairs = (w, d, across) => {
  const out = [["r", 0, 0.42, w, d - 0.84, 0.05]];
  for (let i = 0; i < across; i++) {
    const x = ((i + 0.5) * w) / across - 0.21;
    out.push(["r", x, 0, 0.42, 0.38, 0.08], ["r", x, d - 0.38, 0.42, 0.38, 0.08]);
  }
  return out;
};
const box = (w, d) => [["r", 0, 0, w, d]];
const crossed = (w, d) => [["r", 0, 0, w, d], ["l", 0, 0, w, d], ["l", w, 0, 0, d]];
const rows = (n) => (w, d) => [["r", 0, 0, w, d], ...Array.from({ length: n - 1 }, (_, i) => ["l", 0, ((i + 1) * d) / n, w, ((i + 1) * d) / n])];
const handle = (x, y, w, h) => ["r", x, y, w, h, 0.01, "f"];

/** Groups of [key, label, width, depth, draw]. Those in "front" are seen from the front. */
const firstGroups = [
  { key: "living", label: ["Living and majlis", "الصالة والمجلس"], items: [
    ["sofa3", ["Sofa, 3 seats", "كنبة 3 مقاعد"], 2.2, 0.9, (w, d) => cushions(w, d, 3)],
    ["sofa2", ["Sofa, 2 seats", "كنبة مقعدين"], 1.6, 0.9, (w, d) => cushions(w, d, 2)],
    ["armchair", ["Armchair", "كرسي مريح"], 0.9, 0.9, (w, d) => cushions(w, d, 1)],
    ["corner-sofa", ["Corner sofa", "كنبة زاوية"], 2.6, 2.0, (w, d) => [["p", `M0 0H${w}V0.95H0.95V${d}H0Z`], ["p", `M0.22 ${d}V0.22H${w}`], ["l", 0.95, 0.22, 0.95, 0.95], ["l", 0.22, 0.95, 0.95, 0.95], ["l", (w + 0.95) / 2, 0.22, (w + 0.95) / 2, 0.95]]],
    ["majlis", ["Majlis seat", "جلسة مجلس"], 3, 0.8, (w, d) => [["r", 0, 0, w, d], ["r", 0, 0, w, 0.2], ...Array.from({ length: Math.max(1, Math.round(w / 0.9)) }, (_, i, n = Math.max(1, Math.round(w / 0.9))) => ["r", (i * w) / n + 0.05, 0.05, w / n - 0.1, 0.26, 0.05])]],
    ["coffee", ["Coffee table", "طاولة قهوة"], 1.1, 0.6, (w, d) => [["r", 0, 0, w, d, 0.06], ["r", 0.08, 0.08, w - 0.16, d - 0.16, 0.03]]],
    ["round-table", ["Round table", "طاولة دائرية"], 1, 1, (w, d) => [["c", w / 2, d / 2, w / 2, d / 2]]],
    ["tv", ["TV unit", "وحدة تلفزيون"], 1.8, 0.4, (w, d) => [["r", 0, 0, w, d], ["r", w * 0.14, d * 0.3, w * 0.72, 0.07, 0, "f"]]],
    ["carpet", ["Carpet", "سجادة"], 2.4, 1.6, (w, d) => [["r", 0, 0, w, d], ["r", 0.12, 0.12, w - 0.24, d - 0.24, 0, "d"]]],
    ["curtain", ["Curtain", "ستارة"], 2, 0.15, (w, d) => [["p", `M0 ${d / 2}${Array.from({ length: Math.max(2, Math.round(w / 0.2)) }, (_, i, n = Math.max(2, Math.round(w / 0.2))) => `q${w / n / 2} ${i % 2 ? d : -d} ${w / n} 0`).join("")}`]]],
    ["plant", ["Plant", "نبتة"], 0.5, 0.5, (w, d) => [["c", w / 2, d / 2, w / 2, d / 2], ...[0, 1, 2, 3, 4, 5].map((i) => ["l", w / 2, d / 2, w / 2 + (Math.cos(i * 1.047) * w) / 2, d / 2 + (Math.sin(i * 1.047) * d) / 2])]],
  ] },
  { key: "bed", label: ["Bedroom", "غرفة النوم"], items: [
    ["king", ["King bed", "سرير كينج"], 1.8, 2, bed(2)],
    ["queen", ["Queen bed", "سرير كوين"], 1.5, 2, bed(2)],
    ["single", ["Single bed", "سرير مفرد"], 1, 2, bed(1)],
    ["bedside", ["Bedside table", "طاولة جانبية"], 0.5, 0.45, (w, d) => [["r", 0, 0, w, d], ["c", w / 2, d / 2, 0.12, 0.12]]],
    ["wardrobe", ["Wardrobe", "خزانة ملابس"], 2, 0.6, (w, d) => [["r", 0, 0, w, d], ["l", 0.05, d / 2, w - 0.05, d / 2], ...Array.from({ length: Math.round(w / 0.16) - 1 }, (_, i) => ["l", 0.16 * (i + 1), d * 0.24, 0.16 * (i + 1) + 0.03, d * 0.76])]],
    ["dresser", ["Dressing table", "تسريحة"], 1.1, 0.45, (w, d) => [["r", 0, 0, w, d], ["r", w * 0.2, 0, w * 0.6, 0.06, 0, "f"], ["c", w / 2, d + 0.22, 0.2, 0.18]]],
    ["crib", ["Baby bed", "سرير طفل"], 1.2, 0.6, (w, d) => [["r", 0, 0, w, d], ["r", 0.06, 0.06, w - 0.12, d - 0.12, 0.05]]],
  ] },
  { key: "kitchen", label: ["Kitchen and dining", "المطبخ والطعام"], items: [
    ["counter", ["Counter", "سطح مطبخ"], 2, 0.6, (w, d) => [["r", 0, 0, w, d], ["l", 0, d - 0.04, w, d - 0.04]]],
    ["island", ["Kitchen island", "جزيرة مطبخ"], 1.8, 0.9, (w, d) => [["r", 0, 0, w, d, 0.03], ["r", 0.05, 0.05, w - 0.1, d - 0.1, 0.02]]],
    ["sink", ["Kitchen sink", "حوض مطبخ"], 0.9, 0.5, (w, d) => [["r", 0, 0, w, d, 0.04], ["r", 0.05, 0.1, w * 0.45, d - 0.15, 0.05], ["r", w * 0.58, 0.1, w * 0.36, d - 0.15, 0.05], ["c", w / 2, 0.06, 0.03, 0.03]]],
    ["cooker", ["Cooker", "موقد"], 0.6, 0.6, (w, d) => [["r", 0, 0, w, d], ...[[0.27, 0.3], [0.73, 0.3], [0.27, 0.73], [0.73, 0.73]].map(([x, y]) => ["c", w * x, d * y, w * 0.16, d * 0.16])]],
    ["fridge", ["Fridge", "ثلاجة"], 0.8, 0.7, (w, d) => [["r", 0, 0, w, d], ["l", 0, d - 0.07, w, d - 0.07], ["l", w * 0.15, d - 0.03, w * 0.6, d - 0.03]]],
    ["washer", ["Washing machine", "غسالة"], 0.6, 0.6, (w, d) => [["r", 0, 0, w, d, 0.03], ["c", w / 2, d / 2, w * 0.33, d * 0.33]]],
    ["dining4", ["Dining table, 4", "طاولة طعام 4"], 1.2, 1.6, (w, d) => chairs(w, d, 2)],
    ["dining6", ["Dining table, 6", "طاولة طعام 6"], 1.8, 1.7, (w, d) => chairs(w, d, 3)],
    ["dining8", ["Dining table, 8", "طاولة طعام 8"], 2.4, 1.8, (w, d) => chairs(w, d, 4)],
  ] },
  { key: "bath", label: ["Bathroom", "الحمام"], items: [
    ["toilet", ["Toilet", "مرحاض"], 0.4, 0.7, (w) => [["r", 0, 0, w, 0.2, 0.03], ["c", w / 2, 0.45, w * 0.46, 0.25], ["c", w / 2, 0.46, w * 0.3, 0.17]]],
    ["basin", ["Wash basin", "مغسلة"], 0.6, 0.45, (w, d) => [["r", 0, 0, w, d, 0.05], ["c", w / 2, d * 0.55, w * 0.38, d * 0.34], ["c", w / 2, d * 0.14, 0.025, 0.025]]],
    ["vanity", ["Vanity, 2 basins", "مغسلة مزدوجة"], 1.4, 0.5, (w, d) => [["r", 0, 0, w, d], ["c", w * 0.27, d * 0.55, 0.22, 0.16], ["c", w * 0.73, d * 0.55, 0.22, 0.16]]],
    ["shower", ["Shower", "دش"], 0.9, 0.9, (w, d) => [...crossed(w, d), ["c", w / 2, d / 2, 0.05, 0.05]]],
    ["bathtub", ["Bathtub", "حوض استحمام"], 1.7, 0.75, (w, d) => [["r", 0, 0, w, d, 0.05], ["r", 0.08, 0.08, w - 0.16, d - 0.16, 0.25], ["c", 0.25, d / 2, 0.03, 0.03]]],
    ["bidet", ["Bidet", "شطافة"], 0.4, 0.6, (w, d) => [["c", w / 2, d / 2, w / 2, d / 2], ["c", w / 2, d * 0.55, w * 0.3, d * 0.3]]],
  ] },
  { key: "office", label: ["Office and shop", "المكتب والمتجر"], items: [
    ["desk", ["Desk and chair", "مكتب وكرسي"], 1.4, 1.2, (w, d) => [["r", 0, 0, w, 0.7], ["c", w / 2, d - 0.25, 0.25, 0.25], ["r", w * 0.32, 0.12, w * 0.36, 0.05, 0, "f"]]],
    ["meeting", ["Meeting table", "طاولة اجتماعات"], 3, 1.9, (w, d) => chairs(w, d, 5)],
    ["office-chair", ["Office chair", "كرسي مكتب"], 0.6, 0.6, (w, d) => [["c", w / 2, d / 2, w / 2, d / 2], ["p", `M${w * 0.12} ${d * 0.3}A${w * 0.45} ${d * 0.45} 0 0 1 ${w * 0.88} ${d * 0.3}`]]],
    ["filing", ["Filing cabinet", "خزانة ملفات"], 0.9, 0.45, (w, d) => [["r", 0, 0, w, d], ["l", w / 2, 0, w / 2, d]]],
    ["reception", ["Reception desk", "مكتب استقبال"], 2.2, 1, (w, d) => [["p", `M0 0H${w}V${d}H${w - 0.6}V0.6H0Z`]]],
    ["shelf", ["Shop shelves", "رفوف متجر"], 2, 0.5, rows(3)],
    ["till", ["Cash counter", "كاونتر دفع"], 1.2, 0.6, (w, d) => [["r", 0, 0, w, d], ["r", w * 0.6, d * 0.2, w * 0.25, d * 0.35]]],
  ] },
  { key: "build", label: ["Doors, stairs, points", "الأبواب والدرج والنقاط"], items: [
    ["double-door", ["Double door", "باب مزدوج"], 1.6, 0.8, (w, d) => [["l", 0, 0, 0, d], ["l", w, 0, w, d], ["p", `M0 ${d}A${w / 2} ${d} 0 0 0 ${w / 2} 0`, "d"], ["p", `M${w} ${d}A${w / 2} ${d} 0 0 1 ${w / 2} 0`, "d"]]],
    ["sliding-door", ["Sliding door", "باب منزلق"], 2, 0.16, (w, d) => [["r", 0, 0, w * 0.54, d / 2], ["r", w * 0.46, d / 2, w * 0.54, d / 2]]],
    ["stairs", ["Stairs", "درج"], 1, 3, (w, d) => [...rows(Math.max(2, Math.round(d / 0.28)))(w, d), ["l", w / 2, d - 0.1, w / 2, 0.15], ["p", `M${w / 2 - 0.1} 0.3L${w / 2} 0.12L${w / 2 + 0.1} 0.3`]]],
    ["column", ["Column", "عمود"], 0.4, 0.4, (w, d) => [["r", 0, 0, w, d, 0, "f"]]],
    ["lift", ["Lift", "مصعد"], 1.6, 1.6, crossed],
    ["ac", ["AC unit", "مكيف"], 0.9, 0.25, (w, d) => [["r", 0, 0, w, d, 0.04], ["l", 0.06, d * 0.7, w - 0.06, d * 0.7]]],
    ["light", ["Ceiling light", "إضاءة سقف"], 0.35, 0.35, (w, d) => [["c", w / 2, d / 2, w / 2, d / 2], ["l", w * 0.15, d * 0.15, w * 0.85, d * 0.85], ["l", w * 0.85, d * 0.15, w * 0.15, d * 0.85]]],
    ["socket", ["Socket", "مقبس"], 0.25, 0.25, (w, d) => [["r", 0, 0, w, d, 0.04], ["c", w * 0.32, d / 2, 0.02, 0.02], ["c", w * 0.68, d / 2, 0.02, 0.02]]],
    ["switch", ["Light switch", "مفتاح إضاءة"], 0.25, 0.25, (w, d) => [["r", 0, 0, w, d, 0.04], ["l", w / 2, d * 0.2, w / 2, d * 0.8]]],
  ] },
  { key: "outdoor", label: ["Outdoor", "الخارج"], items: [
    ["car", ["Car", "سيارة"], 1.9, 4.6, (w, d) => [["r", 0, 0, w, d, 0.4], ["r", w * 0.12, d * 0.24, w * 0.76, d * 0.14, 0.1], ["r", w * 0.12, d * 0.38, w * 0.76, d * 0.36, 0.08], ["r", w * 0.14, d * 0.76, w * 0.72, d * 0.1, 0.08]]],
    ["tree", ["Tree", "شجرة"], 2, 2, (w, d) => [["c", w / 2, d / 2, w / 2, d / 2], ["c", w / 2, d / 2, w * 0.36, d * 0.36, "d"], ["c", w / 2, d / 2, 0.1, 0.1, "f"]]],
    ["pool", ["Swimming pool", "مسبح"], 6, 3, (w, d) => [["r", 0, 0, w, d, 0.3], ["r", 0.25, 0.25, w - 0.5, d - 0.5, 0.2]]],
    ["tent", ["Majlis tent", "خيمة مجلس"], 6, 4, crossed],
    ["pergola", ["Pergola", "برجولة"], 4, 3, (w, d) => [["r", 0, 0, w, d], ...Array.from({ length: Math.round(w / 0.4) - 1 }, (_, i) => ["l", 0.4 * (i + 1), 0, 0.4 * (i + 1), d])]],
    ["parking", ["Parking shade", "مظلة سيارات"], 5.5, 5, (w, d) => [["r", 0, 0, w, d, 0, "d"], ["p", `M0 ${d / 2}Q${w / 4} ${d * 0.36} ${w / 2} ${d / 2}T${w} ${d / 2}`]]],
    ["gate", ["Gate", "بوابة"], 4, 0.15, (w, d) => [["r", 0, 0, 0.2, d, 0, "f"], ["r", w - 0.2, 0, 0.2, d, 0, "f"], ["r", 0.2, d * 0.3, w - 0.4, d * 0.4]]],
  ] },
  { key: "front", label: ["Cabinet front view", "واجهة الخزائن"], items: [
    ["f-body", ["Cabinet body", "هيكل خزانة"], 2, 2.4, (w, d) => [["r", 0, 0, w, d], ["r", 0.02, 0.02, w - 0.04, d - 0.1]]],
    ["f-door", ["Door", "درفة"], 0.5, 1.8, (w, d) => [["r", 0, 0, w, d], ["r", 0.05, 0.05, w - 0.1, d - 0.1], handle(w - 0.04, d / 2 - 0.09, 0.015, 0.18)]],
    ["f-door2", ["Double door", "درفتان"], 1, 1.8, (w, d) => [["r", 0, 0, w / 2, d], ["r", w / 2, 0, w / 2, d], handle(w / 2 - 0.04, d / 2 - 0.09, 0.015, 0.18), handle(w / 2 + 0.025, d / 2 - 0.09, 0.015, 0.18)]],
    ["f-glass", ["Glass door", "درفة زجاج"], 0.5, 1.2, (w, d) => [["r", 0, 0, w, d], ["r", 0.05, 0.05, w - 0.1, d - 0.1], ["l", w * 0.25, d * 0.4, w * 0.6, d * 0.2], ["l", w * 0.3, d * 0.55, w * 0.75, d * 0.3]]],
    ["f-drawer", ["Drawer", "درج"], 0.8, 0.2, (w, d) => [["r", 0, 0, w, d], handle(w / 2 - 0.09, d / 2 - 0.008, 0.18, 0.015)]],
    ["f-drawers", ["Set of 3 drawers", "مجموعة 3 أدراج"], 0.8, 0.6, (w, d) => [0, 1, 2].flatMap((i) => [["r", 0, (i * d) / 3, w, d / 3], handle(w / 2 - 0.09, ((i + 0.5) * d) / 3 - 0.008, 0.18, 0.015)])],
    ["f-shelves", ["Open shelves", "رفوف مفتوحة"], 0.8, 1.2, (w, d) => rows(Math.max(2, Math.round(d / 0.35)))(w, d)],
    ["f-rail", ["Hanging rail", "علاقة ملابس"], 1, 1.4, (w, d) => [["r", 0, 0, w, d], ["l", 0.02, 0.1, w - 0.02, 0.1], ...Array.from({ length: Math.round(w / 0.12) - 1 }, (_, i) => ["l", 0.12 * (i + 1), 0.1, 0.12 * (i + 1), d * 0.6])]],
    ["f-mirror", ["Mirror", "مرآة"], 0.6, 1.5, (w, d) => [["r", 0, 0, w, d, 0.02], ["l", w * 0.2, d * 0.3, w * 0.6, d * 0.12], ["l", w * 0.3, d * 0.5, w * 0.8, d * 0.25]]],
    ["f-tv", ["TV screen", "شاشة تلفزيون"], 1.23, 0.71, (w, d) => [["r", 0, 0, w, d, 0.01], ["r", 0.02, 0.02, w - 0.04, d - 0.04, 0, "f"]]],
    ["f-top", ["Worktop", "سطح"], 2, 0.04, (w, d) => [["r", 0, 0, w, d, 0, "f"]]],
    ["f-leg", ["Leg", "رجل"], 0.05, 0.7, box],
    ["f-basin", ["Wash basin with tap", "مغسلة مع خلاط"], 0.6, 0.42, (w, d) => [["p", `M0 ${d * 0.45}H${w}Q${w * 0.94} ${d} ${w * 0.72} ${d}H${w * 0.28}Q${w * 0.06} ${d} 0 ${d * 0.45}Z`], ["p", `M${w * 0.5} ${d * 0.45}V${d * 0.1}Q${w * 0.5} 0 ${w * 0.6} 0Q${w * 0.68} 0 ${w * 0.68} ${d * 0.16}`]]],
    ["f-hob", ["Cooker, front", "موقد من الأمام"], 0.6, 0.12, (w, d) => [["r", 0, d * 0.55, w, d * 0.45, 0.01], ...[0.25, 0.75].map((x) => ["p", `M${w * (x - 0.16)} ${d * 0.55}V${d * 0.2}H${w * (x + 0.16)}V${d * 0.55}`]), ...[0.3, 0.5, 0.7].map((x) => ["c", w * x, d * 0.78, 0.012, 0.012, "f"])]],
    ["f-light", ["LED strip", "شريط إضاءة"], 1.6, 0.03, (w, d) => [["r", 0, 0, w, d, 0, "d"]]],
  ] },
];

export const symbolGroups = [...firstGroups.map((g) => ({ ...g, front: g.key === "front", items: [...g.items, ...(moreItems[g.key] || [])] })), ...moreGroups];

export const symbols = Object.fromEntries(symbolGroups.flatMap((g) => g.items.map(([key, label, w, h, draw]) => [key, { label, w, h, draw, front: g.front }])));

/* Ready drawings to start from: [label, sheet width, shapes]. */
const room = (x1, y1, x2, y2, text) => ({ type: "room", x1, y1, x2, y2, text: text });
const put = (kind, x, y, turn = 0, w = symbols[kind].w, h = symbols[kind].h) => ({ type: "item", kind, x, y, w, h, turn });
const door = (x1, y1, x2, y2) => ({ type: "door", x1, y1, x2, y2 });
const pane = (x1, y1, x2, y2) => ({ type: "window", x1, y1, x2, y2 });
export const starters = [
  [["One bedroom flat", "شقة غرفة نوم"], "12", (t) => [
    room(1, 0.75, 6, 4.75, t(["Living room", "الصالة"])), room(6, 0.75, 10, 4.75, t(["Bedroom", "غرفة النوم"])), room(1, 4.75, 4.5, 7.25, t(["Kitchen", "المطبخ"])), room(6, 4.75, 8.5, 7.25, t(["Bathroom", "الحمام"])),
    door(5.1, 4.75, 5.9, 4.75), door(6, 4.5, 6, 3.7), door(7.6, 4.75, 8.4, 4.75), pane(2, 0.75, 4, 0.75), pane(7, 0.75, 9, 0.75),
    put("sofa3", 2.2, 3.9, 180), put("coffee", 2.2, 2.8), put("tv", 2.2, 1.1), put("king", 8, 1.85), put("wardrobe", 9.6, 3.6, 90, 1.8), put("counter", 2, 5.15), put("cooker", 3.4, 5.15), put("fridge", 1.5, 6.8, 0), put("toilet", 6.35, 5.2), put("shower", 8, 6.75), put("basin", 7.1, 7, 180),
  ]],
  [["Majlis", "مجلس"], "6", (t) => [room(0.5, 0.5, 5.5, 3.5, t(["Majlis", "المجلس"])), pane(2, 0.5, 4, 0.5), door(4.4, 3.5, 5.3, 3.5), put("majlis", 3, 0.95, 0, 4.2), put("majlis", 0.95, 2.4, 270, 2), put("majlis", 5.05, 2, 90, 1.4), put("carpet", 3, 2.3, 0, 2.4, 1.4), put("coffee", 3, 2.3)]],
  [["Small office", "مكتب صغير"], "12", (t) => [room(1, 1, 8, 6, t(["Office", "المكتب"])), room(8, 1, 11, 6, t(["Meeting room", "غرفة الاجتماعات"])), door(1.4, 6, 2.3, 6), door(8, 5.6, 8, 4.7), pane(2, 1, 6, 1), put("desk", 2.4, 2), put("desk", 4.4, 2), put("desk", 6.4, 2), put("reception", 3.2, 4.8), put("filing", 7.5, 3.6, 90), put("meeting", 9.5, 3.4, 90, 3, 1.9), put("plant", 7.6, 5.6)]],
  [["Wardrobe, front view", "واجهة خزانة ملابس"], "3", () => [put("f-body", 1.5, 1, 0, 2.4, 1.9), put("f-door2", 0.8, 0.96, 0, 0.96, 1.76), put("f-rail", 1.7, 0.66, 0, 0.8, 1.16), put("f-drawers", 1.7, 1.54, 0, 0.8, 0.6), put("f-mirror", 2.4, 0.96, 0, 0.52, 1.76)]],
  [["TV wall, front view", "واجهة تلفزيون"], "3", () => [put("f-body", 1.5, 1.72, 0, 2.4, 0.36), put("f-drawer", 0.72, 1.7, 0, 0.78, 0.24), put("f-drawer", 1.5, 1.7, 0, 0.78, 0.24), put("f-drawer", 2.28, 1.7, 0, 0.78, 0.24), put("f-tv", 1.5, 0.95), put("f-shelves", 0.45, 0.85, 0, 0.35, 1.1), put("f-shelves", 2.55, 0.85, 0, 0.35, 1.1), put("f-light", 1.5, 0.4)]],
  [["Kitchen, front view", "واجهة مطبخ"], "3", () => [put("f-door2", 0.55, 0.5, 0, 0.8, 0.7), put("f-glass", 1.2, 0.5, 0, 0.5, 0.7), put("f-door2", 2.35, 0.5, 0, 0.8, 0.7), put("f-top", 1.5, 1.1, 0, 2.7), put("f-drawers", 0.55, 1.5, 0, 0.8, 0.76), put("f-door2", 1.45, 1.5, 0, 1, 0.76), put("f-door", 2.35, 1.5, 0, 0.8, 0.76)]],
];
