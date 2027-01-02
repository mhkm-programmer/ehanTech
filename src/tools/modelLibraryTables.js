// Made-to-measure tables (tawla) of steel and wood, and more office furniture, for the 3D
// library. `makeTawla` also makes the table that a customer puts together in TawlaMaker.jsx.

import { lookOf, newPart } from "./modelParts";

const part = (name, kind, size, at, look, colour, more = {}) => newPart(kind, size.map((n) => Math.max(n, 0.2)), at, { name, look, colour: colour || lookOf(look)[2], ...more });
const W = { top: ["Top", "السطح"], leg: ["Leg", "رجل"], frame: ["Frame", "إطار"], shelf: ["Shelf", "رف"], base: ["Base", "القاعدة"], seat: ["Seat", "المقعد"], back: ["Back", "ظهر"], arm: ["Arm", "ذراع"], pole: ["Pole", "عمود"], wheel: ["Wheel", "عجلة"], side: ["Side", "جانب"], panel: ["Panel", "لوح"], drawer: ["Drawer front", "واجهة درج"], handle: ["Handle", "مقبض"], light: ["Light", "إضاءة"], sign: ["Sign", "لافتة"], door: ["Door", "باب"] };
const four = (w, d) => [[-w, -d], [w, -d], [-w, d], [w, d]];
let leaves = 0;
const leafId = () => `tl${Date.now().toString(36)}${(leaves += 1)}`;

/* ── The table a customer makes ───────────────────────────── */

export const tawlaShapes = [["rect", ["Rectangle", "مستطيلة"]], ["square", ["Square", "مربعة"]], ["round", ["Round", "دائرية"]], ["oval", ["Oval", "بيضاوية"]], ["soft", ["Rounded corners", "زوايا دائرية"]], ["wave", ["Natural wood edge", "حافة خشب طبيعية"]]];
export const tawlaLegs = [["u", ["Square steel frames", "إطارات حديد مربعة"]], ["four", ["Four legs", "أربع أرجل"]], ["x", ["X legs", "أرجل متقاطعة X"]], ["a", ["A legs", "أرجل بشكل A"]], ["pin", ["Thin steel legs", "أرجل حديد رفيعة"]], ["one", ["One post", "عمود واحد"]], ["panel", ["Solid sides", "جوانب مصمتة"]]];
export const tawlaKinds = [
  ["dining", ["Dining table", "طاولة طعام"], { w: 200, d: 95, h: 76, seats: 8 }], ["coffee", ["Coffee table", "طاولة قهوة"], { w: 110, d: 60, h: 42 }], ["majlis", ["Majlis table", "طاولة مجلس"], { w: 80, d: 80, h: 36, shape: "square" }],
  ["office", ["Office table", "طاولة مكتب"], { w: 150, d: 75, h: 75 }], ["meeting", ["Meeting table", "طاولة اجتماعات"], { w: 300, d: 120, h: 75, seats: 10 }], ["restaurant", ["Restaurant table", "طاولة مطعم"], { w: 80, d: 80, h: 76, legs: "one", shape: "square", seats: 4 }],
  ["garden", ["Garden table", "طاولة حديقة"], { w: 180, d: 90, h: 75, slats: true, seats: 6 }], ["work", ["Workshop table", "طاولة ورشة"], { w: 200, d: 75, h: 90, top: "steel", shelf: true }], ["side", ["Side table", "طاولة جانبية"], { w: 45, d: 45, h: 55, shape: "round", legs: "pin" }], ["console", ["Entrance console", "كونسول مدخل"], { w: 130, d: 38, h: 82 }],
];
export const usualTawla = { kind: "dining", shape: "rect", w: 200, d: 95, h: 76, thick: 4, top: "walnut", topColour: lookOf("walnut")[2], legs: "u", bar: 6, frame: "darkmetal", frameColour: lookOf("darkmetal")[2], shelf: false, drawers: 0, slats: false, seats: 0 };

const cross = (t) => { const k = t * 0.8; return [[0, 0], [t, 0], [0.5, 0.5 - k], [1 - t, 0], [1, 0], [0.5 + k, 0.5], [1, 1], [1 - t, 1], [0.5, 0.5 + k], [t, 1], [0, 1], [0.5 - k, 0.5]]; };
const letterA = (t) => [[0, 0], [t, 0], [0.5 - t * 0.35, 0.8], [0.5 + t * 0.35, 0.8], [1 - t, 0], [1, 0], [0.5 + t * 1.3, 1], [0.5 - t * 1.3, 1]];
const oval = Array.from({ length: 60 }, (_, i) => [0.5 + Math.cos((i * Math.PI) / 30) / 2, 0.5 + Math.sin((i * Math.PI) / 30) / 2]);
const softRect = (w, d, r) => { const [rx, ry] = [r / w, r / d]; return [[1 - rx, 1 - ry, 0], [rx, 1 - ry, 1], [rx, ry, 2], [1 - rx, ry, 3]].flatMap(([x, y, q]) => Array.from({ length: 9 }, (_, i) => { const a = (q + i / 8) * (Math.PI / 2); return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; })); };
// The two long sides follow the tree, as on a slab of solid wood.
const natural = [...Array.from({ length: 25 }, (_, i) => [i / 24, 0.035 + 0.03 * Math.sin(i * 0.9) + 0.018 * Math.sin(i * 2.3 + 1)]), ...Array.from({ length: 25 }, (_, i) => [1 - i / 24, 0.965 - 0.028 * Math.sin(i * 0.8 + 2) - 0.016 * Math.sin(i * 2.1)])];

/** The parts of a table from what the customer chose: see `usualTawla`. */
export const makeTawla = (given) => {
  const o = { ...usualTawla, ...given };
  const square = ["square", "round"].includes(o.shape);
  const [w, d] = [o.w, square ? o.w : o.d];
  const low = o.h - o.thick;
  const top = (kind, size, at, more) => part(W.top, kind, size, at, o.top, o.topColour, more);
  const metal = (name, size, at, more) => part(name, "box", size, at, o.frame, o.frameColour, more);
  const parts = [];
  if (o.slats && ["rect", "square"].includes(o.shape)) { const n = Math.max(Math.round(d / 11), 3); for (let i = 0; i < n; i += 1) parts.push(top("box", [w, o.thick, d / n - 1.2], [0, low, -d / 2 + (d / n) * (i + 0.5)])); } else if (o.shape === "round") parts.push(top("cylinder", [w, o.thick, d], [0, low, 0]));
  else if (["oval", "soft", "wave"].includes(o.shape)) parts.push(top("plate", [w, o.thick, d], [0, low, 0], { outline: o.shape === "oval" ? oval : o.shape === "soft" ? softRect(w, d, Math.min(w, d) * 0.16) : natural }));
  else parts.push(top("box", [w, o.thick, d], [0, low, 0]));
  const curved = ["round", "oval"].includes(o.shape);
  const [iw, id] = curved ? [w * 0.6, d * 0.6] : [w - Math.min(w * 0.14, 30), d - Math.min(d * 0.14, 14)];
  const b = o.bar;
  if (o.legs === "four" || o.legs === "pin") {
    const thick = o.legs === "pin" ? Math.max(b * 0.4, 1.6) : b;
    for (const [x, z] of four(iw / 2 - thick / 2, id / 2 - thick / 2)) parts.push(o.legs === "pin" ? part(W.leg, "cylinder", [thick, low, thick], [x, 0, z], o.frame, o.frameColour) : metal(W.leg, [thick, low, thick], [x, 0, z]));
    const rail = Math.min(b, 5);
    for (const s of [-1, 1]) parts.push(metal(W.frame, [iw - thick * 2, rail, Math.min(thick, 3)], [0, low - rail, s * (id / 2 - thick / 2)]), metal(W.frame, [Math.min(thick, 3), rail, id - thick * 2], [s * (iw / 2 - thick / 2), low - rail, 0]));
  } else if (o.legs === "u") {
    for (const s of [-1, 1]) { const x = s * (iw / 2 - b / 2); for (const e of [-1, 1]) parts.push(metal(W.leg, [b, low, b], [x, 0, e * (id / 2 - b / 2)])); parts.push(metal(W.frame, [b, b, id - b * 2], [x, 0, 0]), metal(W.frame, [b, b, id - b * 2], [x, low - b, 0])); }
    if (w > 110) parts.push(metal(W.frame, [iw - b * 2, Math.min(b, 5), Math.min(b, 5)], [0, low - Math.min(b, 5), 0]));
  } else if (o.legs === "x" || o.legs === "a") {
    for (const s of [-1, 1]) parts.push(part(W.leg, "cutout", [id, low, b], [s * (iw / 2 - b / 2), 0, 0], o.frame, o.frameColour, { turn: 90, outline: o.legs === "x" ? cross(Math.min(b / id, 0.14)) : letterA(Math.min((b * 1.1) / id, 0.16)) }));
    parts.push(metal(W.frame, [iw - b * 2, Math.min(b, 5), Math.min(b, 5)], [0, low * (o.legs === "x" ? 0.47 : 0.85), 0]));
  } else if (o.legs === "one") {
    const spots = w > 150 ? [-w * 0.26, w * 0.26] : [0];
    const foot = Math.min(d * 0.6, 60);
    for (const x of spots) parts.push(part(W.base, "cylinder", [foot, 2.5, foot], [x, 0, 0], o.frame, o.frameColour), part(W.leg, "cylinder", [b + 3, low - 4, b + 3], [x, 2.5, 0], o.frame, o.frameColour), metal(W.frame, [foot * 0.9, 1.5, foot * 0.9], [x, low - 1.5, 0]));
  } else for (const s of [-1, 1]) parts.push(part(W.side, "box", [o.thick, low, id], [s * (iw / 2 - o.thick / 2), 0, 0], o.top, o.topColour));
  if (o.shelf && o.legs !== "one") parts.push(part(W.shelf, "box", [iw - b * 2 - 1, 2.5, id - b * 2], [0, Math.max(low * 0.25, 8), 0], o.top, o.topColour));
  if (o.drawers) {
    const long = iw - b * 2 - 6;
    const high = Math.min(12, low * 0.3);
    for (let i = 0; i < o.drawers; i += 1) {
      const leaf = leafId();
      const each = long / o.drawers;
      const x = -long / 2 + each * (i + 0.5);
      const front = id / 2 - 3;
      parts.push(part(W.drawer, "box", [each - 1, high, 1.8], [x, low - high, front], o.top, o.topColour, { opens: "out", leaf }), part(["Drawer box", "صندوق الدرج"], "box", [each - 5, high * 0.7, Math.min(id * 0.6, 45)], [x, low - high + 1, front - Math.min(id * 0.6, 45) / 2 - 1], "white", null, { leaf }), metal(W.handle, [Math.min(14, each * 0.4), 1.2, 1.8], [x, low - high / 2, front + 1.8], { leaf }));
    }
  }
  // Chairs round it, plain ones, so its size can be judged.
  if (o.seats) {
    const seat = Math.min(o.h * 0.6, 46);
    const place = (x, z, turn) => { const a = (turn * Math.PI) / 180; const put = (name, kind, size, [px, y, pz], look, colour) => part(name, kind, size, [x + px * Math.cos(a) + pz * Math.sin(a), y, z - px * Math.sin(a) + pz * Math.cos(a)], look, colour, { turn, of: ["Chair", "كرسي"] }); return [...four(18, 18).map(([lx, lz]) => put(W.leg, "box", [2.6, seat, 2.6], [lx, 0, lz], o.frame, o.frameColour)), put(W.seat, "soft", [43, 7, 43], [0, seat, 0], "fabric", "#8C8579"), put(W.back, "soft", [42, 38, 6], [0, seat + 9, -20], "fabric", "#8C8579")]; };
    if (o.shape === "round" || o.shape === "square") for (let i = 0; i < o.seats; i += 1) { const a = (i / o.seats) * Math.PI * 2; const far = w / 2 + 18; parts.push(...place(-Math.sin(a) * far, -Math.cos(a) * far, (a * 180) / Math.PI)); }
    else { const ends = o.seats > 5 ? 2 : 0; const row = Math.max(Math.ceil((o.seats - ends) / 2), 1); for (let i = 0; i < row; i += 1) { const x = -w / 2 + (w * (i + 0.5)) / row; parts.push(...place(x, -(d / 2 + 16), 0)); if (row + i < o.seats - ends) parts.push(...place(x, d / 2 + 16, 180)); } if (ends) parts.push(...place(-(w / 2 + 18), 0, 90), ...place(w / 2 + 18, 0, 270)); }
  }
  return parts;
};

/* ── More products for the library ────────────────────────── */

const star = (r, look = "steel") => [0, 72, 144, 216, 288].flatMap((turn) => { const [s, c] = [Math.sin((turn * Math.PI) / 180), Math.cos((turn * Math.PI) / 180)]; return [part(W.base, "box", [4, 4, r], [(s * r) / 2, 6, (c * r) / 2], look, null, { turn }), part(W.wheel, "sphere", [6, 6, 6], [s * r, 0, c * r], "black")]; });
/** A chair on wheels; `back` is the height of its back. */
const swivel = ({ back = 62, look = "leather", colour = "#26262A", arms = true, head = false, frame = "steel", net = false } = {}) => [
  ...star(30, frame), part(W.pole, "cylinder", [5, 34, 5], [0, 10, 0], frame), part(W.seat, "soft", [52, 11, 50], [0, 44, 0], look, colour),
  ...(net ? [part(W.frame, "frame", [50, back, 3], [0, 57, -23], "black"), part(W.back, "box", [44, back - 6, 0.8], [0, 60, -23], "darkglass", colour)] : [part(W.back, "soft", [50, back, 11], [0, 56, -23], look, colour)]),
  ...(head ? [part(["Head rest", "مسند الرأس"], "soft", [32, 16, 9], [0, 60 + back, -23], look, colour)] : []),
  ...(arms ? [-1, 1].flatMap((s) => [part(W.arm, "soft", [7, 4, 30], [s * 30, 66, 0], "black"), part(W.arm, "box", [3, 20, 4], [s * 30, 47, 0], frame)]) : []),
];
const turned = (parts, x, z, turn) => { const a = (turn * Math.PI) / 180; return parts.map((p) => ({ ...p, turn: (p.turn + turn) % 360, at: [x + p.at[0] * Math.cos(a) + p.at[2] * Math.sin(a), p.at[1], z - p.at[0] * Math.sin(a) + p.at[2] * Math.cos(a)] })); };
const visitor = (colour = "#34465C") => [...[-1, 1].flatMap((s) => [part(W.frame, "box", [3, 3, 50], [s * 25, 0, 0], "steel"), part(W.leg, "box", [3, 62, 3], [s * 25, 3, 23.5], "steel"), part(W.arm, "box", [4, 3, 46], [s * 25, 65, 2], "black")]), part(W.seat, "soft", [46, 8, 46], [0, 42, 0], "fabric", colour), part(W.back, "soft", [46, 44, 7], [0, 50, -21], "fabric", colour)];
const monitor = (x, y, z, turn = 0) => [part(["Screen", "شاشة"], "box", [56, 33, 2.4], [x, y + 14, z], "darkglass", "#101215", { turn }), part(W.pole, "box", [4, 15, 2], [x, y, z], "darkmetal", null, { turn })];
const t = (more) => () => makeTawla(more);
const look = (key) => ({ top: key, topColour: lookOf(key)[2] });
const metal = (key) => ({ frame: key, frameColour: lookOf(key)[2] });

/** [key, group, name, () => parts] */
export const tables = [
  ["tawlasteel", "kitchen", ["Tawla, steel frame and wood", "طاولة حديد وخشب"], t({ ...look("oak"), seats: 6, w: 180, d: 90 })],
  ["tawlalive", "kitchen", ["Tawla of natural solid wood", "طاولة خشب طبيعي"], t({ shape: "wave", thick: 6, w: 220, d: 100, legs: "x", bar: 8 })],
  ["tawlaround", "kitchen", ["Round tawla, one post", "طاولة دائرية بعمود واحد"], t({ shape: "round", w: 120, legs: "one", bar: 8, ...look("oak"), seats: 4 })],
  ["tawlamarble", "kitchen", ["Tawla, marble and gold steel", "طاولة رخام وحديد ذهبي"], t({ shape: "soft", ...look("marble"), ...metal("gold"), w: 200, d: 100, thick: 3 })],
  ["tawlaclassic", "kitchen", ["All wood tawla", "طاولة خشب كاملة"], t({ legs: "four", bar: 9, ...look("teak"), ...metal("teak"), w: 180, d: 90, thick: 4 })],
  ["tawlamajlis", "living", ["Majlis tawla with shelf", "طاولة مجلس مع رف"], t({ kind: "majlis", shape: "square", w: 90, h: 38, legs: "four", bar: 5, shelf: true, ...metal("gold") })],
  ["tawlanest", "living", ["Pair of side tawlas", "طاولتان جانبيتان"], () => [...makeTawla({ shape: "round", w: 55, h: 50, legs: "pin", bar: 5, thick: 3 }), ...makeTawla({ shape: "round", w: 42, h: 38, legs: "pin", bar: 5, thick: 3, ...look("marble") }).map((p) => ({ ...p, at: [p.at[0] + 44, p.at[1], p.at[2] + 22] }))]],
  ["tawlagarden", "outdoor", ["Garden tawla with benches", "طاولة حديقة مع مقاعد"], () => [...makeTawla({ slats: true, w: 180, d: 85, h: 75, ...look("teak"), legs: "a", bar: 7 }), ...[-1, 1].flatMap((s) => makeTawla({ slats: true, w: 170, d: 34, h: 45, ...look("teak"), legs: "u", bar: 4, thick: 3 }).map((p) => ({ ...p, at: [p.at[0], p.at[1], p.at[2] + s * 72] })))]],
  ["tawlawork", "building", ["Steel workshop tawla", "طاولة ورشة حديد"], t({ w: 200, d: 75, h: 90, ...look("steel"), ...metal("steel"), legs: "four", bar: 6, shelf: true, drawers: 2, thick: 3 })],
  ["tawlaconsole", "living", ["Entrance tawla with drawers", "كونسول مدخل بأدراج"], t({ w: 130, d: 38, h: 82, legs: "u", bar: 3, drawers: 2, thick: 3 })],

  ["execchair", "office", ["Executive high-back chair", "كرسي مدير بظهر عالٍ"], () => swivel({ back: 74, colour: "#4A2A1E", head: true })],
  ["meshchair", "office", ["Mesh chair with head rest", "كرسي شبك مع مسند رأس"], () => swivel({ back: 64, look: "fabric", colour: "#2B2F36", net: true, head: true, frame: "darkmetal" })],
  ["staffchair", "office", ["Staff chair without arms", "كرسي موظف بدون ذراعين"], () => swivel({ back: 44, look: "fabric", colour: "#1565C0", arms: false, frame: "darkmetal" })],
  ["visitorchair", "office", ["Visitor chair", "كرسي زوار"], () => visitor()],
  ["trainingchair", "office", ["Training chair with writing board", "كرسي تدريب مع لوح كتابة"], () => [...visitor("#1F5A44"), part(["Writing board", "لوح كتابة"], "plate", [30, 2, 38], [20, 69, 20], "oak", null, { outline: softRect(30, 38, 8) })]],
  ["counterstool", "office", ["High counter chair", "كرسي كاونتر مرتفع"], () => [...star(28, "steel"), part(W.pole, "cylinder", [5, 58, 5], [0, 10, 0], "steel"), part(["Foot ring", "حلقة القدم"], "tube", [44, 3, 44], [0, 28, 0], "steel"), part(W.seat, "soft", [44, 9, 42], [0, 68, 0], "leather", "#26262A"), part(W.back, "soft", [42, 34, 7], [0, 78, -19], "leather", "#26262A")]],
  ["roundmeeting", "office", ["Round meeting table, four chairs", "طاولة اجتماعات دائرية وأربعة كراسي"], () => [...makeTawla({ shape: "round", w: 120, h: 74, legs: "one", bar: 9, thick: 3, ...look("ash"), ...metal("steel") }), ...[0, 90, 180, 270].flatMap((a) => turned(swivel({ back: 46, look: "fabric", colour: "#34465C", arms: false }), -Math.sin((a * Math.PI) / 180) * 88, -Math.cos((a * Math.PI) / 180) * 88, a))]],
  ["sixstation", "office", ["Six-person workstation", "محطة عمل لستة أشخاص"], () => [...[-1, 0, 1].flatMap((c) => [-1, 1].flatMap((s) => [part(W.top, "box", [138, 3, 68], [c * 140, 72, s * 35], "white"), ...monitor(c * 140, 75, s * 18, s > 0 ? 0 : 180), ...turned(swivel({ back: 44, look: "fabric", colour: "#34465C", frame: "darkmetal" }), c * 140, s * 92, s > 0 ? 180 : 0)])), ...[-1, 0, 1].map((c) => part(W.panel, "box", [138, 42, 3], [c * 140, 75, 0], "fabric", "#8A1538")), ...[-210, -70, 70, 210].flatMap((x) => [-1, 1].map((s) => part(W.leg, "box", [5, 72, 5], [x * 0.985, 0, s * 62], "darkmetal"))), ...[-210, -70, 70, 210].map((x) => part(W.frame, "box", [5, 5, 124], [x * 0.985, 67, 0], "darkmetal"))]],
  ["receptioncurve", "office", ["Curved reception desk", "مكتب استقبال منحنٍ"], () => { const arc = (r1, r2) => [...Array.from({ length: 25 }, (_, i) => { const a = Math.PI * (i / 24); return [0.5 + (Math.cos(a) * r1) / 2, Math.sin(a) * r1]; }), ...Array.from({ length: 25 }, (_, i) => { const a = Math.PI * (1 - i / 24); return [0.5 + (Math.cos(a) * r2) / 2, Math.sin(a) * r2]; })]; return [part(W.panel, "plate", [320, 104, 160], [0, 0, 0], "walnut", null, { outline: arc(1, 0.95) }), part(W.light, "plate", [322, 3, 161], [0, 8, 0], "light", null, { outline: arc(1, 0.96) }), part(W.top, "plate", [330, 5, 165], [0, 104, 0], "marble", null, { outline: arc(1, 0.8) }), part(W.top, "plate", [302, 3, 151], [0, 72, -3], "white", null, { outline: arc(1, 0.6) }), part(W.sign, "box", [90, 22, 2], [0, 58, 81.5], "gold", null, { text: "WELCOME", ink: "#1F1D24" })]; }],
  ["receptionsmall", "office", ["Small reception with logo", "استقبال صغير مع شعار"], () => [part(W.panel, "box", [160, 108, 4], [0, 0, 30], "gloss"), part(W.panel, "box", [54, 108, 6], [-53, 0, 32], "walnut"), part(W.top, "box", [166, 4, 30], [0, 108, 20], "marble"), part(W.top, "box", [154, 3, 56], [0, 73, 0], "white"), ...[-1, 1].map((s) => part(W.side, "box", [4, 108, 62], [s * 78, 0, 0], "gloss")), part(W.sign, "box", [70, 20, 2], [28, 62, 33.4], "gold", null, { text: "YOUR LOGO", ink: "#1F1D24" }), part(W.light, "box", [156, 1.5, 1.5], [0, 2, 33], "light")]],
  ["credenza", "office", ["Low office cabinet", "خزانة مكتب منخفضة"], () => { const [w, h, d] = [180, 74, 45]; return [part(W.base, "box", [w - 6, 6, d - 6], [0, 0, 0], "darkmetal"), ...[-1, 1].map((s) => part(W.side, "box", [2, h, d], [s * (w / 2 - 1), 6, 0], "walnut")), part(W.top, "box", [w + 2, 3, d + 2], [0, 6 + h, 0], "walnut"), part(W.shelf, "box", [w - 4, 2, d], [0, 6, 0], "walnut"), part(W.shelf, "box", [w - 4, 2, d - 3], [0, 42, 0], "walnut"), part(W.back, "box", [w - 4, h, 1], [0, 6, -d / 2 + 1], "walnut"), ...[0, 1, 2, 3].flatMap((i) => { const leaf = leafId(); const x = -w / 2 + (w / 4) * (i + 0.5); return [part(W.door, "box", [w / 4 - 0.6, h - 1, 1.8], [x, 6.5, d / 2 + 0.9], "white", null, { leaf, opens: i % 2 ? "right" : "left" }), part(W.handle, "box", [1.2, 18, 1.8], [x + (i % 2 ? -1 : 1) * (w / 8 - 4), 46, d / 2 + 2.6], "darkmetal", null, { leaf })]; })]; }],
  ["pedestal", "office", ["Mobile drawer unit", "وحدة أدراج متحركة"], () => [...four(16, 20).map(([x, z]) => part(W.wheel, "sphere", [6, 6, 6], [x, 0, z], "black")), part(["Body", "الهيكل"], "box", [40, 1.6, 50], [0, 6, 0], "white"), ...[-1, 1].map((s) => part(W.side, "box", [1.6, 54, 50], [s * 19.2, 6, 0], "white")), part(W.top, "box", [41, 2, 51], [0, 60, 0], "white"), part(W.back, "box", [38, 52, 1], [0, 7, -24], "white"), ...[[7, 25], [32.5, 13], [46, 13]].flatMap(([y, h]) => { const leaf = leafId(); return [part(W.drawer, "box", [39, h, 1.8], [0, y, 25.9], "white", "#8A1538", { leaf, opens: "out", look: "paint" }), part(["Drawer box", "صندوق الدرج"], "box", [34, h * 0.6, 44], [0, y + 1, 2], "steel", null, { leaf }), part(W.handle, "box", [14, 1.2, 1.8], [0, y + h * 0.7, 27.7], "steel", null, { leaf })]; })]],
  ["trainingtable", "office", ["Training tables and chairs", "طاولات وكراسي تدريب"], () => [-1, 1].flatMap((r) => [...makeTawla({ w: 160, d: 50, h: 74, thick: 2.5, legs: "u", bar: 4, ...look("ash"), ...metal("steel") }).map((p) => ({ ...p, at: [p.at[0], p.at[1], p.at[2] + r * 70] })), ...[-40, 40].flatMap((x) => turned(visitor("#8A1538"), x, r * 70 + 48, 180))])],
  ["filerack", "office", ["Open file shelves", "رفوف ملفات مفتوحة"], () => [...four(58, 17).map(([x, z]) => part(W.leg, "box", [3, 200, 3], [x, 0, z], "darkmetal")), ...[10, 57, 104, 151, 196].map((y) => part(W.shelf, "box", [118, 3, 36], [0, y, 0], "oak")), ...[13, 60, 107].flatMap((y, r) => Array.from({ length: 11 }, (_, i) => part(["File", "ملف"], "box", [7, 32, 26], [-50 + i * 8.4 + r * 5, y, 0], "card", ["#8A1538", "#34465C", "#C8A464", "#1F5A44"][(i + r) % 4])))]],
];
