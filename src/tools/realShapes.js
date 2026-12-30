// Products shown as studio pictures. Each has two in public/photos/real/shapes: the product
// in white, and "-m", which keeps where the chosen colour goes and how that part shines.
// The numbers are in the 400 units of the preview (shopPreview.js).

/**
 * name: { art: [x, y, w, h], turn, over, ink }
 *   art   where the name, logo or design goes
 *   turn  how far it is turned, in degrees
 *   over  printed on a part that does not take the colour: "multiply" on paper, "source-over" on glass
 *   ink   the colour of a name there
 */
export const realShapes = {
  tshirt: { art: [138, 108, 124, 160] }, polo: { art: [120, 172, 160, 130] }, hoodie: { art: [132, 128, 136, 134] }, vest: { art: [138, 134, 124, 104] }, apron: { art: [130, 124, 140, 110] }, cap: { art: [140, 108, 120, 88] },
  mug: { art: [106, 118, 162, 168] }, tumbler: { art: [146, 150, 108, 166] }, papercup: { art: [138, 150, 124, 132] }, perfume: { art: [124, 142, 152, 160] }, attar: { art: [142, 186, 116, 100] },
  case: { art: [134, 136, 132, 208] }, airpods: { art: [90, 222, 200, 74] }, tabletcase: { art: [90, 60, 180, 270] }, popsocket: { art: [116, 124, 168, 152] }, strap: { art: [96, 164, 208, 72] }, powerbank: { art: [114, 66, 172, 236] }, stand: { art: [140, 114, 120, 104] },
  speaker: { art: [118, 122, 164, 172] }, headphones: { art: [292, 236, 66, 54] }, smartwatch: { art: [156, 6, 88, 76] }, watch: { art: [142, 212, 116, 58] },
  wallet: { art: [104, 138, 192, 124] }, cardholder: { art: [102, 192, 196, 86] }, passport: { art: [118, 90, 164, 210] }, organiser: { art: [104, 90, 150, 210] }, belt: { art: [150, 172, 210, 56] }, handbag: { art: [112, 258, 176, 78] }, backpack: { art: [122, 100, 156, 112] }, sleeve: { art: [70, 126, 260, 160] },
  laptop: { art: [92, 112, 216, 176] }, usb: { art: [86, 156, 200, 88] }, drive: { art: [114, 78, 172, 200] }, mousepad: { art: [40, 76, 240, 248] },
  glasses: { art: [66, 172, 90, 50], over: "source-over", ink: "#FFFFFF" }, glassescase: { art: [96, 146, 208, 52] },
  giftbox: { art: [82, 186, 94, 130] }, "giftbox-plain": { art: [92, 152, 216, 180] }, tote: { art: [112, 140, 176, 204] }, paperbag: { art: [106, 134, 188, 204] }, pen: { art: [104, 180, 190, 22], turn: 18 }, umbrella: { art: [130, 88, 140, 84] },
  keychain: { art: [118, 202, 164, 138] }, cushion: { art: [78, 80, 244, 240] }, coaster: { art: [106, 112, 188, 176] }, clock: { art: [126, 222, 148, 62] }, plaque: { art: [88, 108, 224, 156] }, trophy: { art: [132, 316, 136, 54] },
  frame: { art: [84, 69, 232, 262], over: "multiply", ink: "#1F1D24" }, magnet: { art: [72, 102, 256, 196] }, deskflag: { art: [84, 66, 270, 160] }, watchbox: { art: [106, 262, 188, 74] },
};

const shown = {}; // the pictures that are here
const coming = {};
const fetchPicture = (src) => new Promise((done, fail) => { const image = new Image(); image.onload = () => done(image); image.onerror = fail; image.src = src; });
/** The pictures of a product, or undefined until they are here. */
export const realPictures = (name) => shown[name];
/** Fetches the pictures of a product. The old drawing stands in when it does not work. */
export const loadReal = (name) => {
  if (!realShapes[name] || shown[name]) return Promise.resolve(shown[name]);
  coming[name] ||= Promise.all([`/photos/real/shapes/${name}.webp`, `/photos/real/shapes/${name}-m.webp`].map(fetchPicture))
    .then((both) => { shown[name] = both; return both; })
    .catch(() => { delete coming[name]; });
  return coming[name];
};
