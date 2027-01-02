// Ready colour styles: each changes the materials of a whole design at once.

import { lookOf } from "./modelParts";

/** Which material of a style takes the place of a look. Glass, plants and lights stay. */
const roles = {
  wood: ["oak", "walnut", "teak", "ash", "rattan"],
  paint: ["white", "black", "gloss", "plastic"],
  metal: ["steel", "darkmetal", "gold", "copper"],
  cloth: ["fabric", "velvet", "leather", "canvas"],
  stone: ["marble", "darkmarble", "granite", "stone", "tile", "brick"],
};
const roleOf = (look) => Object.keys(roles).find((role) => roles[role].includes(look));

/** [key, name, { role: [look, colour] }]; `accent` is for pillows and printed parts. */
export const styles = [
  ["majlis", ["Qatari majlis", "مجلس قطري"], { wood: ["walnut"], paint: ["white", "#EFE6D8"], metal: ["gold"], cloth: ["velvet", "#8A1538"], stone: ["marble"], accent: ["fabric", "#D8C39A"] }],
  ["modern", ["Modern white", "أبيض عصري"], { wood: ["white"], paint: ["gloss"], metal: ["steel"], cloth: ["fabric", "#D5D8DB"], stone: ["marble"], accent: ["fabric", "#8FA3B0"] }],
  ["night", ["Black and gold", "أسود وذهبي"], { wood: ["black"], paint: ["black"], metal: ["gold"], cloth: ["velvet", "#2B2B31"], stone: ["darkmarble"], accent: ["velvet", "#C8A464"] }],
  ["natural", ["Natural oak", "بلوط طبيعي"], { wood: ["oak"], paint: ["white"], metal: ["darkmetal"], cloth: ["fabric", "#CFC5B4"], stone: ["stone"], accent: ["fabric", "#8C9A7B"] }],
  ["emerald", ["Emerald", "زمردي"], { wood: ["walnut"], paint: ["paint", "#1F4D43"], metal: ["gold"], cloth: ["velvet", "#24594D"], stone: ["marble"], accent: ["fabric", "#E3D6B8"] }],
  ["sea", ["Pearl and sea", "لؤلؤ وبحر"], { wood: ["ash"], paint: ["white", "#F4F1EC"], metal: ["steel"], cloth: ["fabric", "#3F6A85"], stone: ["tile"], accent: ["fabric", "#EDE7DC"] }],
  ["desert", ["Desert sand", "رمل الصحراء"], { wood: ["teak"], paint: ["paint", "#E2CFAE"], metal: ["copper"], cloth: ["fabric", "#C49A6C"], stone: ["stone", "#D9C7A7"], accent: ["fabric", "#7A3E2A"] }],
  ["industrial", ["Industrial", "صناعي"], { wood: ["walnut"], paint: ["paint", "#4A4D52"], metal: ["darkmetal"], cloth: ["leather"], stone: ["brick"], accent: ["leather", "#3A2A22"] }],
  ["blush", ["Soft rose", "وردي ناعم"], { wood: ["oak", "#D9BFA0"], paint: ["paint", "#F1DEDB"], metal: ["gold"], cloth: ["velvet", "#D9A6A8"], stone: ["marble"], accent: ["fabric", "#F6EFE8"] }],
  ["garden", ["Garden", "حديقة"], { wood: ["rattan"], paint: ["paint", "#DDE3D2"], metal: ["darkmetal"], cloth: ["canvas", "#F1EADB"], stone: ["granite"], accent: ["fabric", "#6D8757"] }],
  ["royal", ["Royal navy", "كحلي ملكي"], { wood: ["walnut"], paint: ["paint", "#1F2A44"], metal: ["gold"], cloth: ["velvet", "#1F2A44"], stone: ["marble"], accent: ["velvet", "#C8A464"] }],
  ["scandi", ["Light Nordic", "إسكندنافي فاتح"], { wood: ["oak", "#E0C9A6"], paint: ["white", "#FFFFFF"], metal: ["white"], cloth: ["fabric", "#E9E6E0"], stone: ["tile", "#F4F2EE"], accent: ["fabric", "#C9D3CF"] }],
  ["terracotta", ["Terracotta", "تراكوتا"], { wood: ["teak"], paint: ["paint", "#C98B7A"], metal: ["copper"], cloth: ["fabric", "#B5573C"], stone: ["brick", "#C27A5B"], accent: ["fabric", "#F1DEC9"] }],
  ["hotel", ["Hotel lobby", "ردهة فندق"], { wood: ["walnut", "#5A3E2B"], paint: ["paint", "#E8DFD0"], metal: ["gold"], cloth: ["leather", "#8B6B4E"], stone: ["darkmarble"], accent: ["velvet", "#5B2A38"] }],
  ["office", ["Clean office", "مكتب عملي"], { wood: ["ash"], paint: ["white"], metal: ["steel"], cloth: ["fabric", "#5B6168"], stone: ["granite"], accent: ["fabric", "#3F6A85"] }],
  ["candy", ["Bright for children", "ألوان مرحة للأطفال"], { wood: ["oak", "#EBCFA3"], paint: ["paint", "#7FC8C2"], metal: ["white"], cloth: ["fabric", "#F2B84B"], stone: ["tile", "#FFFFFF"], accent: ["fabric", "#EE8472"] }],
];

/** The same parts in the materials of a style. */
export const restyle = (parts, key) => {
  const set = styles.find(([k]) => k === key)[2];
  return parts.map((p) => {
    const role = roleOf(p.look);
    const next = role === "cloth" && ["Pillow", "Arm rest"].includes(p.name?.[0]) ? set.accent : set[role];
    return next ? { ...p, look: next[0], colour: next[1] || lookOf(next[0])[2] } : p;
  });
};
/** Three colours that show what a style is like. */
export const swatches = (key) => { const set = styles.find(([k]) => k === key)[2]; return ["wood", "cloth", "metal"].map((role) => set[role][1] || lookOf(set[role][0])[2]); };
