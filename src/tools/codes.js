// Barcodes (Code 128) and typing helpers for the text tools.

// Code 128: each value is drawn as bar, space, bar, space, bar, space widths.
const CODE128 = (
  "212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 " +
  "123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 " +
  "232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 " +
  "313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 " +
  "111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 " +
  "111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 " +
  "114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112"
).split(" ");
const START_B = 104;
const START_C = 105;
const CODE_B = 100;
const CODE_C = 99;
const STOP = 106;

/** Whether text can go in a Code 128 barcode: printable English letters, digits and signs. */
export const fitsCode128 = (text) => /^[\x20-\x7e]+$/.test(text);

/**
 * The values of a Code 128 barcode for `text`, check value and stop included.
 * Long runs of digits are packed two to a value (code C), the rest is code B.
 */
export function code128Values(text) {
  const values = [];
  const digitsAt = (i) => /^\d*/.exec(text.slice(i))[0].length;
  let set = digitsAt(0) >= 4 && digitsAt(0) % 2 === 0 ? "C" : "B";
  values.push(set === "C" ? START_C : START_B);
  for (let i = 0; i < text.length; ) {
    const run = digitsAt(i);
    if (set === "B" && run >= 6) {
      // Switch to digits, leaving an odd digit out in code B first.
      if (run % 2) values.push(text.charCodeAt(i++) - 32);
      values.push(CODE_C);
      set = "C";
      continue;
    }
    if (set === "C") {
      if (run >= 2) {
        values.push(Number(text.slice(i, i + 2)));
        i += 2;
        continue;
      }
      values.push(CODE_B);
      set = "B";
    }
    values.push(text.charCodeAt(i++) - 32);
  }
  const check = values.reduce((sum, v, i) => sum + v * (i || 1), 0) % 103;
  return [...values, check, STOP];
}

/** Draws a Code 128 barcode with the text under it. Returns false when the text cannot be coded. */
export function drawCode128(canvas, text, { module = 3, height = 120, label = true, dark = "#000000", light = "#FFFFFF" } = {}) {
  if (!fitsCode128(text)) return false;
  const widths = code128Values(text).flatMap((v) => [...CODE128[v]].map(Number));
  const quiet = 10;
  const modules = widths.reduce((a, b) => a + b, 0) + quiet * 2;
  const textHeight = label ? 34 : 0;
  canvas.width = modules * module;
  canvas.height = height + textHeight + 20;
  const c = canvas.getContext("2d");
  c.fillStyle = light;
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.fillStyle = dark;
  let x = quiet;
  widths.forEach((w, i) => {
    if (i % 2 === 0) c.fillRect(x * module, 10, w * module, height);
    x += w;
  });
  if (label) {
    c.font = `500 ${Math.min(26, module * 9)}px ui-monospace, "Courier New", monospace`;
    c.textAlign = "center";
    c.textBaseline = "top";
    c.fillText(text, canvas.width / 2, height + 18, canvas.width - module * 20);
  }
  return true;
}

// Typing Bangla with English letters, the way phonetic keyboards do it:
// "ami banglay gan gai" becomes "আমি বাংলায় গান গাই".
const consonants = [
  ["kkh", "ক্ষ"], ["ng", "ং"], ["chh", "ছ"], ["kh", "খ"], ["gh", "ঘ"], ["Ng", "ঙ"], ["ch", "চ"], ["jh", "ঝ"], ["NG", "ঞ"],
  ["Th", "ঠ"], ["Dh", "ঢ"], ["Rh", "ঢ়"], ["th", "থ"], ["dh", "ধ"], ["ph", "ফ"], ["bh", "ভ"], ["sh", "শ"], ["Sh", "ষ"],
  ["k", "ক"], ["g", "গ"], ["c", "চ"], ["j", "জ"], ["T", "ট"], ["D", "ড"], ["R", "ড়"], ["N", "ণ"], ["t", "ত"], ["d", "দ"],
  ["n", "ন"], ["p", "প"], ["f", "ফ"], ["b", "ব"], ["v", "ভ"], ["m", "ম"], ["z", "য"], ["y", "য়"], ["Y", "য়"], ["r", "র"],
  ["l", "ল"], ["s", "স"], ["S", "শ"], ["h", "হ"], ["x", "ক্স"], ["q", "ক"], ["w", "ও"], ["J", "জ"], ["K", "ক"], ["G", "গ"],
  ["P", "প"], ["B", "ব"], ["M", "ম"], ["L", "ল"], ["H", "হ"], ["C", "চ"], ["F", "ফ"], ["V", "ভ"], ["Z", "য"], ["X", "ক্স"], ["Q", "ক"], ["W", "ও"],
];
// [letters, vowel on its own, vowel sign after a consonant]
const vowels = [
  ["rri", "ঋ", "ৃ"], ["oi", "ঐ", "ৈ"], ["OI", "ঐ", "ৈ"], ["ou", "ঔ", "ৌ"], ["OU", "ঔ", "ৌ"], ["aa", "আ", "া"], ["ee", "ঈ", "ী"], ["oo", "ঊ", "ূ"],
  ["A", "আ", "া"], ["I", "ঈ", "ী"], ["U", "ঊ", "ূ"], ["E", "এ", "ে"], ["O", "ও", "ো"],
  ["a", "আ", "া"], ["i", "ই", "ি"], ["u", "উ", "ু"], ["e", "এ", "ে"], ["o", "অ", ""],
];
const others = [["t``", "ৎ"], ["^", "ঁ"], ["..", "।"], [".", "।"], ["0", "০"], ["1", "১"], ["2", "২"], ["3", "৩"], ["4", "৪"], ["5", "৫"], ["6", "৬"], ["7", "৭"], ["8", "৮"], ["9", "৯"]];
const byLength = (list) => [...list].sort((a, b) => b[0].length - a[0].length);
const C = byLength(consonants);
const V = byLength(vowels);
const O = byLength(others);
const HASANTA = "্";

export function banglaPhonetic(input) {
  let out = "";
  let afterConsonant = false;
  for (let i = 0; i < input.length; ) {
    const rest = input.slice(i);
    const vowel = V.find(([k]) => rest.startsWith(k));
    if (vowel) {
      out += afterConsonant ? vowel[2] : vowel[1];
      i += vowel[0].length;
      afterConsonant = false;
      continue;
    }
    const other = O.find(([k]) => rest.startsWith(k));
    if (other) {
      out += other[1];
      i += other[0].length;
      afterConsonant = false;
      continue;
    }
    const consonant = C.find(([k]) => rest.startsWith(k));
    if (consonant) {
      // Two consonants together make a joined letter; "ng" at a word's end stays ং.
      if (afterConsonant && consonant[1] !== "ং") out += HASANTA;
      out += consonant[1];
      i += consonant[0].length;
      afterConsonant = consonant[1] !== "ং" && consonant[1] !== "ঁ";
      continue;
    }
    out += input[i++];
    afterConsonant = false;
  }
  return out;
}

export const keyboards = {
  ar: {
    label: ["Arabic", "العربية"],
    rows: [
      "١ ٢ ٣ ٤ ٥ ٦ ٧ ٨ ٩ ٠",
      "ض ص ث ق ف غ ع ه خ ح ج د",
      "ش س ي ب ل ا ت ن م ك ط",
      "ئ ء ؤ ر لا ى ة و ز ظ ذ",
      "أ إ آ ـ ، ؟ . : ً ٌ ٍ َ ُ ِ ّ ْ",
    ],
  },
  bn: {
    label: ["Bangla", "البنغالية"],
    rows: [
      "অ আ ই ঈ উ ঊ ঋ এ ঐ ও ঔ",
      "া ি ী ু ূ ৃ ে ৈ ো ৌ ্ ং ঃ ঁ",
      "ক খ গ ঘ ঙ চ ছ জ ঝ ঞ ট ঠ ড ঢ ণ",
      "ত থ দ ধ ন প ফ ব ভ ম য র ল শ ষ",
      "স হ ড় ঢ় য় ৎ । ০ ১ ২ ৩ ৪ ৫ ৬ ৭ ৮ ৯",
    ],
  },
};

const titleCase = (s) => s.toLowerCase().replace(/(^|[\s\-(/"'])(\p{L})/gu, (_, a, b) => a + b.toUpperCase());
const sentenceCase = (s) => s.toLowerCase().replace(/(^\s*|[.!?]\s+|\n\s*)(\p{L})/gu, (_, a, b) => a + b.toUpperCase());

export const caseChanges = [
  ["upper", ["UPPER CASE", "أحرف كبيرة"], (s) => s.toUpperCase()],
  ["lower", ["lower case", "أحرف صغيرة"], (s) => s.toLowerCase()],
  ["title", ["Title Case", "أول كل كلمة كبير"], titleCase],
  ["sentence", ["Sentence case", "أول الجملة كبير"], sentenceCase],
  ["spaces", ["Remove extra spaces", "حذف المسافات الزائدة"], (s) => s.split("\n").map((l) => l.replace(/\s+/g, " ").trim()).join("\n").replace(/\n{3,}/g, "\n\n")],
  ["lines", ["Join lines", "دمج الأسطر"], (s) => s.replace(/\s*\n\s*/g, " ").trim()],
];

export const countText = (s) => ({
  words: (s.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || []).length,
  characters: [...s].length,
  noSpaces: [...s.replace(/\s/g, "")].length,
  lines: s ? s.split("\n").length : 0,
});
