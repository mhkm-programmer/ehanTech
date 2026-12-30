// What each printed product of the shop is: its size, how many sides it has, the family of
// ready designs that suit it, and how it is shown finished. Used by PrintStudio.jsx.
// Plain data and sums only, so the build script can read it too.

/**
 * id: { family, size: [width, height] in mm, sides, wide, mock, cut, clear }
 *   wide   sizes such as A4 lie on their side
 *   mock   what the finished picture shows: flat (default), or a product of printMock.js
 *   cut    "circle" or a corner in mm
 *   clear  printed straight on the product, without a background of its own
 */
const formats = {
  "business-cards": { family: "card", size: [90, 54], sides: 2, wide: true },
  "bill-book": { family: "bill", size: [148, 210], mock: "book" },
  letterheads: { family: "letter", size: [210, 297] },
  envelopes: { family: "envelope", size: [220, 110], wide: true },
  stamps: { family: "stamp", size: [40, 40], clear: true, mock: "stamp" },
  "id-cards": { family: "id", size: [54, 86], sides: 2, cut: 3, mock: "lanyard" },
  "id-card": { family: "id", size: [54, 86], sides: 2, cut: 3, mock: "lanyard" },
  files: { family: "cover", size: [230, 310], sides: 2 },
  certificates: { family: "certificate", size: [297, 210], wide: true },
  notebooks: { family: "cover", size: [148, 210], mock: "book" },
  binding: { family: "cover", size: [210, 297], mock: "book" },
  calendars: { family: "calendar", size: [210, 297] },
  "photo-calendar": { family: "calendar", size: [210, 297] },
  flyers: { family: "poster", size: [148, 210], sides: 2 },
  brochures: { family: "folded", size: [297, 210], sides: 2, wide: true },
  menus: { family: "menu", size: [210, 297], sides: 2 },
  invitations: { family: "invite", size: [130, 180] },
  stickers: { family: "label", size: [50, 50], cut: "circle", mock: "sheet" },
  posters: { family: "poster", size: [297, 420] },
  rollup: { family: "tall", size: [850, 2000], mock: "rollup" },
  flex: { family: "wide", size: [3000, 1000], wide: true },
  signboard: { family: "wide", size: [3200, 900], wide: true, mock: "shopfront" },
  vinyl: { family: "wide", size: [1500, 800], wide: true },
  "car-stickers": { family: "wide", size: [600, 400], wide: true },
  acrylic: { family: "plate", size: [297, 210], wide: true },
  tshirts: { family: "gift", size: [280, 350], sides: 2, clear: true, mock: "tshirt" },
  uniforms: { family: "gift", size: [160, 130], sides: 2, clear: true, mock: "polo" },
  mugs: { family: "gift", size: [90, 90], clear: true, mock: "mug" },
  "photo-mug": { family: "gift", size: [90, 90], clear: true, mock: "mug" },
  bottles: { family: "gift", size: [70, 80], clear: true, mock: "tumbler" },
  pens: { family: "wide", size: [60, 20], wide: true, clear: true, mock: "pen" },
  bags: { family: "gift", size: [200, 220], sides: 2, clear: true, mock: "paperbag" },
  "gift-boxes": { family: "gift", size: [180, 180], clear: true, mock: "giftbox-plain" },
  "polo-shirts": { family: "gift", size: [160, 130], sides: 2, clear: true, mock: "polo" },
  hoodies: { family: "gift", size: [280, 280], sides: 2, clear: true, mock: "hoodie" },
  caps: { family: "gift", size: [110, 80], clear: true, mock: "cap" },
  "safety-vests": { family: "gift", size: [240, 200], sides: 2, clear: true, mock: "vest" },
  aprons: { family: "gift", size: [250, 200], clear: true, mock: "apron" },
  "tote-bags": { family: "gift", size: [250, 290], sides: 2, clear: true, mock: "tote" },
  umbrellas: { family: "gift", size: [250, 150], clear: true, mock: "umbrella" },
  keychains: { family: "gift", size: [40, 34], sides: 2, clear: true, mock: "keychain" },
  "mouse-pads": { family: "photo", size: [220, 180], wide: true, mock: "mousepad" },
  coasters: { family: "gift", size: [80, 75], clear: true, mock: "coaster" },
  "paper-cups": { family: "gift", size: [90, 95], clear: true, mock: "papercup" },
  "wall-clocks": { family: "gift", size: [150, 62], wide: true, clear: true, mock: "clock" },
  "printed-powerbanks": { family: "gift", size: [60, 80], sides: 2, clear: true, mock: "powerbank" },
  "printed-usb": { family: "gift", size: [40, 17], wide: true, sides: 2, clear: true, mock: "usb" },
  "wood-plaques": { family: "gift", size: [230, 160], wide: true, clear: true, mock: "plaque" },
  trophies: { family: "gift", size: [70, 27], wide: true, clear: true, mock: "trophy" },
  "desk-flags": { family: "gift", size: [220, 130], sides: 2, clear: true, mock: "deskflag" },
  "fridge-magnets": { family: "photo", size: [80, 60], wide: true, mock: "magnet" },
  "a-frames": { family: "poster", size: [600, 900], sides: 2 },
  backdrops: { family: "wide", size: [4000, 2500], wide: true },
  "name-plates": { family: "wide", size: [250, 80], wide: true },
  "photo-tshirt": { family: "gift", size: [280, 350], sides: 2, clear: true, mock: "tshirt" },
  "photo-magnet": { family: "photo", size: [80, 60], wide: true, mock: "magnet" },
  "photo-cushion": { family: "photo", size: [400, 400], mock: "cushion" },
  "photo-prints": { family: "photo", size: [100, 150] },
  collage: { family: "photo", size: [297, 420] },
  framed: { family: "photo", size: [300, 400], mock: "frame" },
};
const papers = { A0: [841, 1189], A1: [594, 841], A2: [420, 594], A3: [297, 420], A4: [210, 297], A5: [148, 210], A6: [105, 148] };
const units = { mm: 1, cm: 10, m: 1000, "سم": 10, "م": 1000, "ملم": 1 };

/** The format of an item, with the size the customer chose, or null when it is not printed to a design. */
export const formatOf = (id, answers = {}) => {
  const format = formats[id];
  if (!format) return null;
  const said = Array.isArray(answers.size) ? answers.size[0] : answers.size || "";
  const numbers = said.match(/([\d.]+)\s*[×x*]\s*([\d.]+)\s*(mm|cm|m|سم|م|ملم)?/i);
  let size = papers[said.match(/A[0-6]/)?.[0]] || format.size;
  const typed = typeof answers.size === "string";
  if (numbers) size = [numbers[1], numbers[2]].map((n) => Number(n) * (units[(numbers[3] || "cm").toLowerCase()] || 10));
  else if (/^\s*[\d.]+ cm/.test(said)) size = [parseFloat(said) * 10, parseFloat(said) * 10];
  if (!size.every((n) => n > 4 && n < 20000)) size = format.size;
  const shape = Array.isArray(answers.shape) ? answers.shape[0] : "";
  if (id === "stamps") size = { Rectangle: [60, 30], Square: [35, 35], Oval: [55, 38] }[shape] || [40, 40];
  if (!typed && size !== format.size && id !== "stamps") size = [...size].sort((a, b) => (format.wide ? b - a : a - b));
  // Nothing is drawn longer than five times its other side: a banner is shown up to there.
  const [w, h] = size;
  const drawn = w / h > 5 ? [h * 5, h] : h / w > 5 ? [w, w * 5] : size;
  const cut = id === "stickers" && !/Round|^$/.test(shape) ? 6 : format.cut;
  return { ...format, size, aspect: drawn[0] / drawn[1], cut, shape };
};
export const hasStudio = (id) => Boolean(formats[id]);
export const sidesOf = (id) => formats[id]?.sides || 1;
