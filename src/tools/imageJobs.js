// The image toolbox: what each tool asks and how it makes its picture. Everything is
// done on the visitor's device. The page itself is ImageLab.jsx.
//
// A tool: { id, group, label, about, start, fields, area, many, png, make }
//   start   the answers it opens with
//   fields  [kind, key, label, ...]: number, choice, slider, colour, words, tick, picture
//   area    asks the visitor to mark a part: [left, top, right, bottom] as shares
//   many    takes all the pictures at once and makes one
//   png     saves as PNG by default, for see-through parts
//   make    (picture or pictures, answers, area) => a canvas, or several

import { cutOut, personMask } from "./cutout";
import { fonts } from "./designLayers";
import { tune } from "./picture";

const PX = ["px", "بكسل"];
const canvasOf = (w, h, back) => {
  const canvas = Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.min(9000, Math.round(w))), height: Math.max(1, Math.min(9000, Math.round(h))) });
  const c = canvas.getContext("2d");
  c.imageSmoothingQuality = "high";
  if (back) {
    c.fillStyle = back;
    c.fillRect(0, 0, canvas.width, canvas.height);
  }
  return [canvas, c];
};
const copy = (p) => {
  const [canvas, c] = canvasOf(p.width, p.height);
  c.drawImage(p, 0, 0);
  return [canvas, c];
};
/** Draws `p` in a box: `fill` covers it, otherwise the whole picture shows. */
const place = (c, p, x, y, w, h, fill) => {
  const k = fill ? Math.max(w / p.width, h / p.height) : Math.min(w / p.width, h / p.height);
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.drawImage(p, x + (w - p.width * k) / 2, y + (h - p.height * k) / 2, p.width * k, p.height * k);
  c.restore();
};
/** A blur every browser can do: the picture is made small in steps, then large again. */
const blurred = (p, amount) => {
  let now = p;
  const least = Math.max(3, Math.min(p.width, p.height) / (1 + amount * 60));
  while (Math.min(now.width, now.height) / 2 > least) {
    const [half, c] = canvasOf(now.width / 2, now.height / 2);
    c.drawImage(now, 0, 0, half.width, half.height);
    now = half;
  }
  while (now.width * 2 < p.width) {
    const [twice, c] = canvasOf(now.width * 2, now.height * 2);
    c.drawImage(now, 0, 0, twice.width, twice.height);
    now = twice;
  }
  const [out, c] = canvasOf(p.width, p.height);
  c.drawImage(now, 0, 0, out.width, out.height);
  return out;
};
const blocks = (p, across) => {
  const n = Math.max(2, Math.round(across));
  const [small, s] = canvasOf(n, (n * p.height) / p.width);
  s.drawImage(p, 0, 0, small.width, small.height);
  const [out, c] = canvasOf(p.width, p.height);
  c.imageSmoothingEnabled = false;
  c.drawImage(small, 0, 0, out.width, out.height);
  return out;
};
const recolour = (p, change) => {
  const [out, c] = copy(p);
  const pixels = c.getImageData(0, 0, out.width, out.height);
  change(pixels.data);
  c.putImageData(pixels, 0, 0);
  return out;
};
const grey = (d, i) => d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
const boxOf = (p, [l, t, r, b]) => [l * p.width, t * p.height, (r - l) * p.width, (b - t) * p.height];
const rounded = (c, w, h, r) => { c.beginPath(); c.roundRect(0, 0, w, h, r); };
const spots = [["nw", ["Top left", "أعلى اليسار"]], ["n", ["Top", "أعلى"]], ["ne", ["Top right", "أعلى اليمين"]], ["c", ["Middle", "الوسط"]], ["sw", ["Bottom left", "أسفل اليسار"]], ["s", ["Bottom", "أسفل"]], ["se", ["Bottom right", "أسفل اليمين"]]];
const spotAt = (spot, W, H, w, h, gap) => [
  spot.includes("w") ? gap : spot.includes("e") ? W - w - gap : (W - w) / 2,
  spot[0] === "n" ? gap : spot[0] === "s" ? H - h - gap : (H - h) / 2,
];
const letters = (o) => fonts.find(([k]) => k === o.font)[2];
const fontField = ["choice", "font", ["Letters", "الخط"], fonts];

/** Sizes that sites and forms ask for: [key, name, width, height] in pixels. */
const known = [
  ["wa", ["WhatsApp picture, 640 × 640", "صورة واتساب، 640 × 640"], 640, 640],
  ["ig", ["Instagram post, 1080 × 1080", "منشور إنستغرام، 1080 × 1080"], 1080, 1080],
  ["ig4", ["Instagram tall post, 1080 × 1350", "منشور إنستغرام طولي، 1080 × 1350"], 1080, 1350],
  ["story", ["Story, Reel or TikTok, 1080 × 1920", "ستوري أو ريلز أو تيك توك، 1080 × 1920"], 1080, 1920],
  ["fb", ["Facebook cover, 1640 × 624", "غلاف فيسبوك، 1640 × 624"], 1640, 624],
  ["yt", ["YouTube banner, 2560 × 1440", "غلاف يوتيوب، 2560 × 1440"], 2560, 1440],
  ["thumb", ["YouTube thumbnail, 1280 × 720", "صورة مصغرة يوتيوب، 1280 × 720"], 1280, 720],
  ["li", ["LinkedIn cover, 1584 × 396", "غلاف لينكدإن، 1584 × 396"], 1584, 396],
  ["600", ["2 × 2 inch, 600 × 600", "2 × 2 بوصة، 600 × 600"], 600, 600],
  ["3545", ["35 × 45 mm photo, 413 × 531", "صورة 35 × 45 مم، 413 × 531"], 413, 531],
  ["46", ["4 × 6 inch print, 1200 × 1800", "طباعة 4 × 6 بوصة، 1200 × 1800"], 1200, 1800],
  ["a4", ["A4 page, 2480 × 3508", "صفحة A4، 2480 × 3508"], 2480, 3508],
];
const fits = [["fill", ["Fill, cut the edges", "ملء مع قص الأطراف"]], ["blur", ["Whole picture, blurred sides", "الصورة كاملة مع جوانب ضبابية"]], ["white", ["Whole picture, white sides", "الصورة كاملة مع جوانب بيضاء"]]];
const into = (p, w, h, fit) => {
  const [out, c] = canvasOf(w, h, "#FFFFFF");
  if (fit === "blur") place(c, blurred(p, 0.7), 0, 0, w, h, true);
  place(c, p, 0, 0, w, h, fit === "fill");
  return out;
};

export const labGroups = [
  ["size", ["Size and KB", "الحجم والمقاس"]],
  ["edit", ["Crop and arrange", "القص والترتيب"]],
  ["add", ["Add to a picture", "إضافة إلى الصورة"]],
  ["look", ["Colour and effects", "الألوان والتأثيرات"]],
  ["make", ["Make something new", "إنشاء جديد"]],
  ["file", ["File and format", "الملف والصيغة"]],
];

export const labTools = [
  /* ── Size ── */
  { id: "reduce-kb", group: "size", top: true, label: ["Reduce size in KB", "تصغير حجم الصورة"], about: ["Make a picture small enough for an online form.", "صغّر الصورة لتناسب النماذج الإلكترونية."], limit: "50", make: (p) => p },
  { id: "increase-kb", group: "size", label: ["Increase size in KB", "زيادة حجم الصورة"], about: ["For forms that ask for at least so many KB. The picture itself does not change.", "للنماذج التي تطلب حداً أدنى للحجم. لا تتغير الصورة نفسها."], start: { least: "100" }, fields: [["number", "least", ["At least", "الحد الأدنى"], ["KB", "ك.ب"]]], make: (p) => p },
  {
    id: "resize", group: "size", top: true, label: ["Resize in pixels", "تغيير المقاس بالبكسل"], about: ["Leave one side empty to keep the shape.", "اترك أحد البعدين فارغاً للحفاظ على النسبة."],
    start: { w: "1000", h: "", fit: "stretch" },
    fields: [["number", "w", ["Width", "العرض"], PX], ["number", "h", ["Height", "الارتفاع"], PX], ["choice", "fit", ["When both are given", "عند تحديد البعدين"], [["stretch", ["Stretch", "تمديد"]], ...fits]]],
    make: (p, o) => {
      const [w, h] = [parseFloat(o.w) || 0, parseFloat(o.h) || 0];
      if (!w && !h) return p;
      if (w && h && o.fit !== "stretch") return into(p, w, h, o.fit);
      const [out, c] = canvasOf(w || (h * p.width) / p.height, h || (w * p.height) / p.width);
      c.drawImage(p, 0, 0, out.width, out.height);
      return out;
    },
  },
  {
    id: "resize-cm", group: "size", top: true, label: ["Resize in cm, mm or inches", "تغيير المقاس بالسنتيمتر"], about: ["Sets the print size and the dots per inch, such as 3.5 × 4.5 cm.", "يحدد مقاس الطباعة والدقة، مثل 3.5 × 4.5 سم."],
    start: { w: "3.5", h: "4.5", unit: "cm", dpi: "300", fit: "fill" },
    fields: [["number", "w", ["Width", "العرض"]], ["number", "h", ["Height", "الارتفاع"]], ["choice", "unit", ["Unit", "الوحدة"], [["cm", ["cm", "سم"]], ["mm", ["mm", "مم"]], ["in", ["inch", "بوصة"]]]], ["choice", "dpi", ["Dots per inch", "الدقة"], [["200", "200"], ["300", "300"], ["600", "600"]]], ["choice", "fit", ["Shape", "الملاءمة"], fits]],
    make: (p, o) => {
      const k = o.dpi / { cm: 2.54, mm: 25.4, in: 1 }[o.unit];
      const [w, h] = [(parseFloat(o.w) || 1) * k, (parseFloat(o.h) || 1) * k];
      return into(p, Math.min(w, 9000), Math.min(h, 9000), o.fit);
    },
  },
  { id: "dpi", group: "size", label: ["Change DPI", "تغيير الدقة DPI"], about: ["Writes 200, 300 or 600 dots per inch into the file.", "يكتب دقة 200 أو 300 أو 600 نقطة في الملف."], start: { dpi: "300" }, fields: [["choice", "dpi", ["Dots per inch", "الدقة"], [["200", "200"], ["300", "300"], ["600", "600"]]]], make: (p) => p },
  {
    id: "social-size", group: "size", top: true, label: ["Social media and form sizes", "مقاسات التواصل والنماذج"], about: ["WhatsApp, Instagram without cropping, YouTube, passport, A4 and more.", "واتساب وإنستغرام بدون قص ويوتيوب وصور الجواز وA4 وغيرها."],
    start: { size: "ig", fit: "blur" },
    fields: [["choice", "size", ["Size", "المقاس"], known], ["choice", "fit", ["Shape", "الملاءمة"], fits]],
    make: (p, o) => { const [, , w, h] = known.find(([k]) => k === o.size); return into(p, w, h, o.fit); },
  },

  /* ── Crop and arrange ── */
  {
    id: "crop", group: "edit", top: true, area: true, label: ["Crop", "قص الصورة"], about: ["Drag over the part to keep.", "اسحب فوق الجزء الذي تريد الاحتفاظ به."],
    start: { ratio: "free" }, fields: [["choice", "ratio", ["Shape", "النسبة"], [["free", ["Free", "حر"]], ["1", ["Square", "مربع"]], ["0.7778", ["Passport, 35 × 45", "جواز، 35 × 45"]], ["0.8", "4 : 5"], ["0.75", "3 : 4"], ["1.3333", "4 : 3"], ["1.7778", "16 : 9"], ["0.5625", "9 : 16"]]]],
    make: (p, o, area) => { const [x, y, w, h] = boxOf(p, area); const [out, c] = canvasOf(w, h); c.drawImage(p, -x, -y); return out; },
  },
  {
    id: "circle-crop", group: "edit", area: true, png: true, label: ["Circle crop", "قص دائري"], about: ["For profile pictures. Saved with a see-through background.", "لصور الملف الشخصي، تُحفظ بخلفية شفافة."],
    start: { ratio: "1" }, fields: [],
    make: (p, o, area) => { const [x, y, w, h] = boxOf(p, area); const [out, c] = canvasOf(w, h); c.beginPath(); c.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); c.clip(); c.drawImage(p, -x, -y); return out; },
  },
  { id: "round-corners", group: "edit", png: true, label: ["Round corners", "زوايا دائرية"], about: ["Rounds the corners and leaves them see-through.", "يجعل الزوايا دائرية وشفافة."], start: { r: 0.12 }, fields: [["slider", "r", ["Roundness", "درجة الاستدارة"], 0, 0.5, 0.01]], make: (p, o) => { const [out, c] = canvasOf(p.width, p.height); rounded(c, p.width, p.height, o.r * Math.min(p.width, p.height)); c.clip(); c.drawImage(p, 0, 0); return out; } },
  {
    id: "rotate-flip", group: "edit", label: ["Rotate and flip", "تدوير وقلب"], about: ["Turn a picture that is on its side, or mirror it.", "دوّر الصورة المائلة أو اعكسها."],
    start: { turn: "90", flip: "no", fine: 0 },
    fields: [["choice", "turn", ["Turn", "التدوير"], [["0", ["None", "بدون"]], ["90", ["Right", "يمين"]], ["180", ["Upside down", "مقلوب"]], ["270", ["Left", "يسار"]]]], ["choice", "flip", ["Mirror", "العكس"], [["no", ["None", "بدون"]], ["x", ["Left to right", "أفقي"]], ["y", ["Top to bottom", "عمودي"]]]], ["slider", "fine", ["Straighten", "تعديل الميل"], -15, 15, 0.5]],
    make: (p, o) => {
      const side = o.turn === "90" || o.turn === "270";
      const [w, h] = side ? [p.height, p.width] : [p.width, p.height];
      const a = (Math.abs(o.fine) * Math.PI) / 180;
      const zoom = Math.max((w * Math.cos(a) + h * Math.sin(a)) / w, (w * Math.sin(a) + h * Math.cos(a)) / h);
      const [out, c] = canvasOf(w, h);
      c.translate(w / 2, h / 2);
      c.scale(zoom * (o.flip === "x" ? -1 : 1), zoom * (o.flip === "y" ? -1 : 1));
      c.rotate(((Number(o.turn) + o.fine) * Math.PI) / 180);
      c.drawImage(p, -p.width / 2, -p.height / 2);
      return out;
    },
  },
  {
    id: "join", group: "edit", top: true, many: true, label: ["Join pictures and collage", "دمج الصور وكولاج"], about: ["Side by side, one under the other, or in a grid.", "جنباً إلى جنب أو تحت بعضها أو في شبكة."],
    start: { way: "grid", gap: 0.02, back: "#FFFFFF" },
    fields: [["choice", "way", ["Arrange", "الترتيب"], [["row", ["Side by side", "جنباً إلى جنب"]], ["column", ["One under the other", "تحت بعضها"]], ["grid", ["Collage grid", "شبكة كولاج"]]]], ["slider", "gap", ["Space between", "المسافة"], 0, 0.1, 0.005], ["colour", "back", ["Colour between", "لون الفراغ"]]],
    make: (list, o) => {
      const g = Math.round(o.gap * 1600);
      if (o.way === "grid") {
        const across = Math.ceil(Math.sqrt(list.length));
        const down = Math.ceil(list.length / across);
        const cell = Math.min(1000, 2400 / across);
        const [out, c] = canvasOf(across * cell + (across + 1) * g, down * cell + (down + 1) * g, o.back);
        list.forEach((p, i) => {
          const row = Math.floor(i / across);
          const inRow = row === down - 1 ? list.length - row * across : across;
          const w = (out.width - (inRow + 1) * g) / inRow; // the last row fills the width
          place(c, p, g + (i % across) * (w + g), g + row * (cell + g), w, cell, true);
        });
        return out;
      }
      const row = o.way === "row";
      const side = Math.min(1400, Math.max(...list.map((p) => (row ? p.height : p.width))));
      const long = list.map((p) => (row ? (side * p.width) / p.height : (side * p.height) / p.width));
      const total = long.reduce((a, n) => a + n + g, g);
      const [out, c] = row ? canvasOf(total, side + g * 2, o.back) : canvasOf(side + g * 2, total, o.back);
      let at = g;
      list.forEach((p, i) => { c.drawImage(p, row ? at : g, row ? g : at, row ? long[i] : side, row ? side : long[i]); at += long[i] + g; });
      return out;
    },
  },
  {
    id: "split", group: "edit", label: ["Split into a grid", "تقسيم الصورة"], about: ["Cuts one picture into parts, for an Instagram grid.", "يقسم الصورة إلى أجزاء لشبكة إنستغرام."],
    start: { across: "3", down: "3" }, fields: [["choice", "across", ["Across", "أفقياً"], ["1", "2", "3", "4"].map((n) => [n, n])], ["choice", "down", ["Down", "عمودياً"], ["1", "2", "3", "4", "5"].map((n) => [n, n])]],
    make: (p, o) => {
      const [w, h] = [p.width / o.across, p.height / o.down];
      const out = [];
      for (let y = 0; y < o.down; y++) for (let x = 0; x < o.across; x++) { const [part, c] = canvasOf(w, h); c.drawImage(p, -x * w, -y * h); out.push(part); }
      return out;
    },
  },

  /* ── Add ── */
  {
    id: "photo-signature", group: "add", many: true, need: 2, top: true, label: ["Photo with signature", "صورة مع توقيع"], about: ["Choose the photo first, then the signature. For application forms.", "اختر الصورة أولاً ثم التوقيع، لنماذج التقديم."],
    start: { share: 0.22, name: "" }, fields: [["slider", "share", ["Signature height", "ارتفاع التوقيع"], 0.1, 0.4, 0.01], ["words", "name", ["Name or date under it", "الاسم أو التاريخ أسفلها"], 2]],
    make: ([p, sign], o) => {
      const w = 700;
      const h = (w * p.height) / p.width;
      const lines = o.name.split("\n").filter(Boolean);
      const [out, c] = canvasOf(w, h + (sign ? h * o.share : 0) + lines.length * 46 + (lines.length ? 14 : 0), "#FFFFFF");
      c.drawImage(p, 0, 0, w, h);
      if (sign) place(c, sign, 20, h + 6, w - 40, h * o.share - 12, false);
      c.fillStyle = "#1F1D24";
      c.font = `600 34px ${fonts[0][2]}`;
      c.textAlign = "center";
      lines.forEach((line, i) => c.fillText(line, w / 2, out.height - (lines.length - 1 - i) * 46 - 18, w - 30));
      return out;
    },
  },
  {
    id: "add-text", group: "add", top: true, label: ["Add text, name or date", "إضافة نص أو اسم أو تاريخ"], about: ["Write on a picture, or put a name and date strip under a photo.", "اكتب على الصورة أو أضف شريط الاسم والتاريخ أسفلها."],
    start: { words: "", spot: "s", size: 0.07, font: "plain", colour: "#FFFFFF", strip: true, back: "#1F1D24" },
    fields: [["words", "words", ["Text", "النص"], 2], ["choice", "spot", ["Place", "المكان"], spots], fontField, ["slider", "size", ["Size", "الحجم"], 0.02, 0.25, 0.005], ["colour", "colour", ["Text colour", "لون النص"]], ["tick", "strip", ["Colour behind the text", "لون خلف النص"]], ["colour", "back", ["Behind", "لون الخلفية"]]],
    make: (p, o) => {
      const [out, c] = copy(p);
      if (!o.words.trim()) return out;
      const px = o.size * Math.min(p.width, p.height);
      const lines = o.words.split("\n");
      c.font = `700 ${px}px ${letters(o)}`;
      const w = Math.min(Math.max(...lines.map((l) => c.measureText(l).width)) + px, p.width);
      const h = lines.length * px * 1.3 + px * 0.4;
      const [x, y] = spotAt(o.spot, p.width, p.height, w, h, o.strip ? 0 : px * 0.4);
      if (o.strip) {
        c.fillStyle = o.back;
        if (o.spot === "s" || o.spot === "n") c.fillRect(0, y, p.width, h);
        else c.fillRect(x, y, w, h);
      }
      c.fillStyle = o.colour;
      c.textAlign = "center";
      c.textBaseline = "middle";
      lines.forEach((l, i) => c.fillText(l, x + w / 2, y + px * 0.2 + (i + 0.5) * px * 1.3, p.width - px * 0.4));
      return out;
    },
  },
  {
    id: "watermark", group: "add", label: ["Watermark", "علامة مائية"], about: ["Repeats your name or number across the picture, or once in a corner.", "يكرر اسمك أو رقمك على الصورة أو مرة واحدة في الزاوية."],
    start: { words: "", spot: "all", size: 0.06, fade: 0.35, colour: "#FFFFFF", font: "plain" },
    fields: [["words", "words", ["Text", "النص"], 1], ["choice", "spot", ["Place", "المكان"], [["all", ["All over", "على كامل الصورة"]], ...spots]], fontField, ["slider", "size", ["Size", "الحجم"], 0.02, 0.2, 0.005], ["slider", "fade", ["Strength", "الوضوح"], 0.05, 1, 0.05], ["colour", "colour", ["Colour", "اللون"]]],
    make: (p, o) => {
      const [out, c] = copy(p);
      const words = o.words.trim();
      if (!words) return out;
      const px = o.size * Math.min(p.width, p.height);
      c.font = `700 ${px}px ${letters(o)}`;
      c.globalAlpha = o.fade;
      c.fillStyle = o.colour;
      c.textAlign = "center";
      c.textBaseline = "middle";
      const w = c.measureText(words).width;
      if (o.spot === "all") {
        c.translate(p.width / 2, p.height / 2);
        c.rotate(-Math.PI / 7);
        const far = Math.hypot(p.width, p.height) / 2;
        for (let y = -far, row = 0; y < far; y += px * 3.2, row++) for (let x = -far - (row % 2) * w * 0.7; x < far + w; x += w + px * 2.4) c.fillText(words, x, y);
      } else {
        const [x, y] = spotAt(o.spot, p.width, p.height, w, px, px * 0.6);
        c.fillText(words, x + w / 2, y + px / 2);
      }
      return out;
    },
  },
  {
    id: "add-logo", group: "add", label: ["Add a logo", "إضافة شعار"], about: ["Puts your logo on every picture you choose.", "يضع شعارك على كل الصور التي تختارها."],
    start: { logo: null, spot: "se", size: 0.22, fade: 1 },
    fields: [["picture", "logo", ["Your logo", "شعارك"]], ["choice", "spot", ["Place", "المكان"], spots], ["slider", "size", ["Size", "الحجم"], 0.05, 0.8, 0.01], ["slider", "fade", ["Strength", "الوضوح"], 0.1, 1, 0.05]],
    make: (p, o) => {
      const [out, c] = copy(p);
      if (!o.logo) return out;
      const w = o.size * p.width;
      const h = (w * o.logo.height) / o.logo.width;
      c.globalAlpha = o.fade;
      c.drawImage(o.logo, ...spotAt(o.spot, p.width, p.height, w, h, p.width * 0.025), w, h);
      return out;
    },
  },
  {
    id: "border", group: "add", label: ["Add a border", "إضافة إطار"], about: ["A white or coloured frame round the picture.", "إطار أبيض أو ملون حول الصورة."],
    start: { wide: 0.05, colour: "#FFFFFF" }, fields: [["slider", "wide", ["Width", "العرض"], 0.005, 0.25, 0.005], ["colour", "colour", ["Colour", "اللون"]]],
    make: (p, o) => { const b = o.wide * Math.min(p.width, p.height); const [out, c] = canvasOf(p.width + b * 2, p.height + b * 2, o.colour); c.drawImage(p, b, b); return out; },
  },

  /* ── Look ── */
  {
    id: "adjust", group: "look", label: ["Brightness, contrast and colour", "السطوع والتباين والألوان"], about: ["Fix a dark, pale or yellow picture.", "أصلح الصورة الداكنة أو الباهتة أو الصفراء."],
    start: { brightness: 0.1, contrast: 0.1, colour: 0.1, warmth: 0 },
    fields: [["slider", "brightness", ["Brightness", "السطوع"], -1, 1, 0.05], ["slider", "contrast", ["Contrast", "التباين"], -1, 1, 0.05], ["slider", "colour", ["Colour strength", "قوة الألوان"], -1, 1, 0.05], ["slider", "warmth", ["Warmth", "الدفء"], -1, 1, 0.05]],
    make: (p, o) => { const [out, c] = copy(p); const done = tune(c.getImageData(0, 0, p.width, p.height), o); c.putImageData(new ImageData(done.data, p.width, p.height), 0, 0); return out; },
  },
  {
    id: "black-white", group: "look", label: ["Black and white", "أبيض وأسود"], about: ["Grey shades, or pure black and white for stamps and documents.", "درجات رمادية أو أبيض وأسود فقط للأختام والمستندات."],
    start: { kind: "grey", level: 0.5 }, fields: [["choice", "kind", ["Kind", "النوع"], [["grey", ["Shades of grey", "درجات الرمادي"]], ["pure", ["Pure black and white", "أبيض وأسود فقط"]], ["sepia", ["Old brown photo", "بني قديم"]]]], ["slider", "level", ["Balance, for pure", "التوازن للأبيض والأسود"], 0.1, 0.9, 0.02]],
    make: (p, o) => recolour(p, (d) => {
      for (let i = 0; i < d.length; i += 4) {
        let v = grey(d, i);
        if (o.kind === "pure") v = v > o.level * 255 ? 255 : 0;
        [d[i], d[i + 1], d[i + 2]] = o.kind === "sepia" ? [v * 1.07 + 12, v * 0.92 + 6, v * 0.72] : [v, v, v];
      }
    }),
  },
  {
    id: "blur-background", group: "look", top: true, label: ["Blur the background", "تمويه الخلفية"], about: ["Keeps the person sharp. The first use loads about 6 MB.", "يبقي الشخص واضحاً. يحمّل نحو 6 م.ب في أول استخدام."],
    start: { amount: 0.4 }, fields: [["slider", "amount", ["Blur", "التمويه"], 0.05, 1, 0.05]],
    make: async (p, o) => {
      p.person ||= cutOut(p, await personMask(p)); // found once for each picture
      const [out, c] = canvasOf(p.width, p.height);
      c.drawImage(blurred(p, o.amount), 0, 0);
      c.drawImage(p.person, 0, 0);
      return out;
    },
  },
  {
    id: "hide-part", group: "look", top: true, area: true, label: ["Hide a face, number or word", "إخفاء وجه أو رقم أو كلمة"], about: ["Drag over the part to hide it with a blur, blocks or a solid colour.", "اسحب فوق الجزء لإخفائه بالتمويه أو المربعات أو لون ثابت."],
    start: { ratio: "free", kind: "pixel" }, fields: [["choice", "kind", ["Hide with", "طريقة الإخفاء"], [["pixel", ["Blocks", "مربعات"]], ["blur", ["Blur", "تمويه"]], ["black", ["Black box", "مربع أسود"]], ["white", ["White box", "مربع أبيض"]]]]],
    make: (p, o, area) => {
      const [out, c] = copy(p);
      const [x, y, w, h] = boxOf(p, area);
      if (o.kind === "black" || o.kind === "white") {
        c.fillStyle = o.kind;
        c.fillRect(x, y, w, h);
        return out;
      }
      const [part, s] = canvasOf(w, h);
      s.drawImage(p, -x, -y);
      c.drawImage(o.kind === "blur" ? blurred(part, 1) : blocks(part, 8), x, y, w, h);
      return out;
    },
  },
  { id: "blur", group: "look", label: ["Blur a picture", "تمويه الصورة"], about: ["Blurs all of it, for a background or a slide.", "يموّه الصورة كاملة لاستخدامها كخلفية."], start: { amount: 0.3 }, fields: [["slider", "amount", ["Blur", "التمويه"], 0.02, 1, 0.02]], make: (p, o) => blurred(p, o.amount) },
  { id: "pixel-art", group: "look", label: ["Pixel art", "فن البكسل"], about: ["Turns the picture into blocks.", "يحوّل الصورة إلى مربعات."], start: { across: 64 }, fields: [["slider", "across", ["Blocks across", "عدد المربعات"], 8, 200, 1]], make: (p, o) => blocks(p, o.across) },

  /* ── Make ── */
  { id: "signature", group: "make", top: true, own: "signature", png: true, label: ["Make a signature", "إنشاء توقيع"], about: ["Draw it, type it in handwriting, or use a photo of it. Then save it or put it on a PDF.", "ارسمه أو اكتبه بخط يدوي أو استخدم صورته، ثم احفظه أو ضعه على ملف PDF."] },
  { id: "handwriting", group: "make", own: "handwriting", label: ["Text to handwriting", "تحويل النص إلى خط يد"], about: ["Your text written on a ruled page.", "نصك مكتوباً على صفحة مسطرة."] },

  /* ── File ── */
  { id: "convert", group: "file", top: true, own: "convert", label: ["Convert format", "تحويل الصيغة"], about: ["To JPG, PNG, WebP, BMP, PDF, or an ICO website icon.", "إلى JPG أو PNG أو WebP أو BMP أو PDF أو أيقونة موقع ICO."] },
  { id: "file-details", group: "file", own: "details", label: ["Check a file and remove its details", "فحص الملف وإزالة بياناته"], about: ["See its size, DPI, camera, date and location, then save it without them.", "اعرض المقاس والدقة والكاميرا والتاريخ والموقع ثم احفظ الصورة بدونها."] },
  { id: "colour-picker", group: "file", own: "colour", label: ["Pick a colour", "التقاط لون"], about: ["Tap the picture to read its colour code.", "اضغط على الصورة لقراءة رمز اللون."] },
];

/** Tools that have a page of their own. */
export const otherImageTools = [
  ["/passport-photo-maker-qatar", ["Passport photo maker", "صانع صور الجواز"]],
  ["/background-remover-qatar", ["Remove or change the background", "إزالة الخلفية أو تغييرها"]],
  ["/photo-restoration-qatar", ["Repair and sharpen a photo", "ترميم الصور وتوضيحها"]],
  ["/image-resize-pdf-tools-qatar", ["Pictures to PDF", "الصور إلى PDF"]],
  ["/pdf-word-converter-qatar", ["PDF to JPG and Word", "PDF إلى JPG وWord"]],
  ["/social-media-ads-maker-qatar", ["Design a post or ad", "تصميم منشور أو إعلان"]],
];
