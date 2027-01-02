// Ready rooms: several products set out together, to change as the customer likes.

import { newId, productLayer, styleDefaults } from "./layers";

/** The kind of data carried by an item dragged from the Add tab. */
export const DRAG = "application/x-ehan-item";

// Each product: [name, style, { color, color2, size, at: [middle, bottom edge] }]
export const rooms = [
  {
    key: "bedroom", label: ["Bedroom", "غرفة نوم"],
    items: [
      ["wall", "paint", { color: "#D9C7A8" }], ["ceiling", "cove"], ["floor", "planks", { color: "#C19A6B" }],
      ["curtain", "sheer", { size: [170, 250], at: [0.235, 0.75] }], ["wardrobe", "sliding", { size: [170, 240], color: "#D8C3A1", at: [0.765, 0.775] }],
      ["ac", "split", { at: [0.5, 0.27] }], ["bed", "panel", { color: "#8B8F94", at: [0.47, 0.92] }], ["lights", "pendant", { size: [50, 70], at: [0.5, 0.25] }],
    ],
  },
  {
    key: "living", label: ["Living room", "غرفة معيشة"],
    items: [
      ["wall", "panels", { color: "#F1EEE6" }], ["ceiling", "stepped"], ["floor", "marble"],
      ["tv", "floating", { size: [230, 200], color: "#6B4A32", at: [0.42, 0.775] }], ["curtain", "wave", { size: [110, 250], at: [0.785, 0.75] }],
      ["ac", "cassette", { at: [0.78, 0.09] }], ["lights", "chandelier", { at: [0.5, 0.3] }], ["sofa", "corner", { color: "#B9A78E", at: [0.6, 0.97] }],
    ],
  },
  {
    key: "majlis", label: ["Majlis", "مجلس"],
    items: [
      ["wall", "slats", { color: "#B98B5E" }], ["ceiling", "cove"], ["floor", "carpet", { color: "#8A1538" }],
      ["curtain", "tied", { size: [150, 250], color: "#8A1538", at: [0.5, 0.75] }], ["ac", "ducted", { at: [0.5, 0.17] }],
      ["sofa", "majlis", { size: [440, 88], color: "#B9A78E", at: [0.5, 0.86] }], ["lights", "chandelier", { size: [120, 120], at: [0.5, 0.33] }],
    ],
  },
  {
    key: "kitchen", label: ["Kitchen", "مطبخ"],
    items: [
      ["wall", "paint", { color: "#F1EEE6" }], ["ceiling", "grid"], ["floor", "tiles", { color: "#D8C3A1" }],
      ["kitchen", "straight", { size: [400, 240], color: "#8E9A86", at: [0.5, 0.79] }], ["lights", "track", { at: [0.5, 0.13] }],
    ],
  },
  {
    key: "office", label: ["Office", "مكتب"],
    items: [
      ["wall", "paint", { color: "#A9C3D1" }], ["ceiling", "grid"], ["floor", "carpet", { color: "#9A958C" }],
      ["cabinet", "storage", { color: "#C19A6B", at: [0.22, 0.78] }], ["curtain", "roller", { size: [180, 150], color: "#EFE9DC", at: [0.6, 0.55] }],
      ["ac", "split", { at: [0.6, 0.23] }], ["desk", "chair", { at: [0.6, 0.86] }], ["desk", "desk", { color: "#C19A6B", at: [0.58, 0.95] }],
    ],
  },
  {
    key: "hall", label: ["Entrance hall with stairs", "مدخل مع درج"],
    items: [
      ["wall", "panels", { color: "#D9C7A8" }], ["ceiling", "cove"], ["floor", "marble"],
      ["door", "glazed", { size: [150, 220], at: [0.24, 0.75] }], ["stairs", "beam", { size: [280, 250], steps: 9, at: [0.62, 0.85] }], ["lights", "chandelier", { at: [0.36, 0.31] }],
    ],
  },
];

// On the sample room, 900 of the 1200 pixels are 500 cm of back wall, and things
// grow towards the viewer.
const put = ([w, h], [cx, bottom]) => {
  const k = (0.75 / 500) * (Math.max(bottom, 0.75) / 0.75);
  const [fw, fh] = [w * k, h * k * 1.5];
  return [[cx - fw / 2, bottom - fh], [cx + fw / 2, bottom - fh], [cx + fw / 2, bottom], [cx - fw / 2, bottom]];
};

export const roomLayers = (key, base) =>
  rooms.find((r) => r.key === key).items.map(([name, style, { at, ...more } = {}]) => {
    const layer = { ...productLayer(name, style, base), id: newId(), ...more };
    return at ? { ...layer, quad: put(more.size || styleDefaults(name, style).size, at) } : layer;
  });
