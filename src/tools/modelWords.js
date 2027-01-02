// Names, sizes and buttons used all over the 3D maker.

import { kinds } from "./modelParts";
import { plainButton } from "./ui";
import { t } from "../i18n";

export const CM = ["cm", "سم"];
export const small = `${plainButton} !px-3 text-sm`;
export const round = (n) => Math.round(n * 10) / 10;
export const sizeText = (size) => size.map(round).join(" × ");
export const partName = (p) => t(p.name || kinds.find(([k]) => k === p.kind)[1]);
export const thingName = (parts) => (parts.length > 1 ? t(parts[0].of || ["Merged product", "منتج مدمج"]) : partName(parts[0]));
