// Conversions between the languages used in Qatar that need no server.

const digitSets = {
  en: "0123456789",
  ar: "٠١٢٣٤٥٦٧٨٩",
  fa: "۰۱۲۳۴۵۶۷۸۹",
  hi: "०१२३४५६७८९",
  bn: "০১২৩৪৫৬৭৮৯",
  ta: "௦௧௨௩௪௫௬௭௮௯",
  ml: "൦൧൨൩൪൫൬൭൮൯",
  th: "๐๑๒๓๔๕๖๗๘๙",
};
export const digitNames = [["en", ["English 0-9", "إنجليزية 0-9"]], ["ar", ["Arabic ٠-٩", "عربية ٠-٩"]], ["fa", ["Urdu and Persian ۰-۹", "أردية وفارسية ۰-۹"]], ["hi", ["Hindi and Nepali ०-९", "هندية ونيبالية ०-९"]], ["bn", ["Bangla ০-৯", "بنغالية ০-৯"]], ["th", ["Thai ๐-๙", "تايلاندية ๐-๙"]], ["ta", ["Tamil ௦-௯", "تاميلية ௦-௯"]], ["ml", ["Malayalam ൦-൯", "مالايالامية ൦-൯"]]];

/** Every digit in `text`, whatever its script, written in `to`. */
export function convertDigits(text, to) {
  const target = digitSets[to];
  let out = "";
  for (const ch of text) {
    let done = false;
    for (const set of Object.values(digitSets)) {
      const i = set.indexOf(ch);
      if (i >= 0) { out += target[i]; done = true; break; }
    }
    if (!done) out += to === "ar" && ch === "," ? "،" : ch;
  }
  return out;
}

/* ── Arabic names in English letters ──────────────────── */

// Spellings people use on Qatar ID cards and passports for common names.
const known = {
  "محمد": "Mohammed", "أحمد": "Ahmed", "احمد": "Ahmed", "محمود": "Mahmoud", "علي": "Ali", "عمر": "Omar", "عثمان": "Othman",
  "خالد": "Khalid", "حسن": "Hassan", "حسين": "Hussein", "إبراهيم": "Ibrahim", "ابراهيم": "Ibrahim", "يوسف": "Yousef",
  "عبدالله": "Abdullah", "عبد الله": "Abdullah", "عبدالرحمن": "Abdulrahman", "عبد الرحمن": "Abdulrahman", "عبدالعزيز": "Abdulaziz",
  "عبد العزيز": "Abdulaziz", "سلمان": "Salman", "سعيد": "Saeed", "سعد": "Saad", "فهد": "Fahad", "ناصر": "Nasser", "جاسم": "Jassim",
  "حمد": "Hamad", "تميم": "Tamim", "مريم": "Maryam", "فاطمة": "Fatima", "عائشة": "Aisha", "نورة": "Noora", "نور": "Noor",
  "سارة": "Sara", "زينب": "Zainab", "خديجة": "Khadija", "ليلى": "Layla", "هند": "Hind", "آل": "Al", "بن": "bin", "بنت": "bint",
  "مصطفى": "Mustafa", "طارق": "Tariq", "ماجد": "Majid", "راشد": "Rashid", "سالم": "Salem", "منصور": "Mansour", "كريم": "Karim",
  "رحمن": "Rahman", "رحيم": "Rahim", "حسنة": "Hasna", "أمينة": "Amina", "قطر": "Qatar", "الدوحة": "Doha",
  "فيصل": "Faisal", "سلطان": "Sultan", "يعقوب": "Yaqoub", "بلال": "Bilal", "عيسى": "Eisa", "موسى": "Musa", "حمزة": "Hamza",
  "زياد": "Ziad", "وليد": "Waleed", "رامي": "Rami", "سامي": "Sami", "هاني": "Hani", "شيخة": "Sheikha", "لولوة": "Lulwa",
  "ثاني": "Thani", "الكواري": "Al-Kuwari", "الشمري": "Al-Shammari", "العطية": "Al-Attiyah", "المري": "Al-Marri",
  "الهاجري": "Al-Hajri", "النعيمي": "Al-Nuaimi", "السليطي": "Al-Sulaiti", "المهندي": "Al-Mohannadi", "الكبيسي": "Al-Kubaisi",
  "المناعي": "Al-Mannai", "الخليفي": "Al-Khulaifi", "الدوسري": "Al-Dosari", "الأنصاري": "Al-Ansari", "الهاشمي": "Al-Hashemi",
  "رحمة": "Rahma", "ياسر": "Yasser", "عادل": "Adel", "جمال": "Jamal", "نبيل": "Nabeel", "منيرة": "Muneera", "حمدان": "Hamdan",
};
const letters = {
  "ا": "a", "أ": "a", "إ": "i", "آ": "aa", "ء": "", "ؤ": "u", "ئ": "i", "ب": "b", "ت": "t", "ث": "th", "ج": "j", "ح": "h",
  "خ": "kh", "د": "d", "ذ": "dh", "ر": "r", "ز": "z", "س": "s", "ش": "sh", "ص": "s", "ض": "d", "ط": "t", "ظ": "z", "ع": "a",
  "غ": "gh", "ف": "f", "ق": "q", "ك": "k", "ل": "l", "م": "m", "ن": "n", "ه": "h", "ة": "a", "و": "w", "ي": "y", "ى": "a",
  "َ": "a", "ُ": "u", "ِ": "i", "ّ": "", "ْ": "", "ً": "an", "ٌ": "un", "ٍ": "in", "ـ": "",
};
const spellWord = (word) => {
  if (known[word]) return known[word];
  let w = word;
  let start = "";
  if (w.startsWith("ال") && w.length > 3) {
    // Names on Qatar papers keep "Al-" even before sun letters (Al-Shammari).
    start = "Al-";
    w = w.slice(2);
  }
  if (w.startsWith("عبد") && w.length > 4) return `Abdul${spellWord(w.slice(3)).replace(/^Al-/, "").toLowerCase()}`;
  let out = "";
  [...w].forEach((ch, i) => {
    const next = w[i + 1];
    // و and ي after a consonant usually read as the long vowels oo and ee.
    if (ch === "و" && i > 0 && !/[اوي]/.test(w[i - 1])) out += next && /[اوي]/.test(next) ? "w" : "o";
    else if (ch === "ي" && i > 0 && i < w.length - 1 && !/[اوي]/.test(w[i - 1])) out += "ee";
    else if (ch === "ي" && i === w.length - 1) out += "i";
    else out += letters[ch] ?? ch;
    // Add a short vowel between two consonants so the name can be read.
    const isCons = (c) => c && letters[c] !== undefined && !"اأإآويىة\u064E\u064F\u0650".includes(c);
    if (isCons(ch) && isCons(next) && i < w.length - 2 && i % 2 === 0) out += "a";
  });
  const body = out.replace(/aa+/g, "aa").replace(/ee+/g, "ee");
  return start + body.charAt(0).toUpperCase() + body.slice(1);
};

/** An Arabic name or phrase written in English letters, as it is usually spelled in Qatar. */
export const spellArabic = (text) =>
  text
    .split(/(\s+)/)
    .map((part, i, all) => {
      if (/\s/.test(part) || !/[\u0600-\u06FF]/.test(part)) return part;
      const pair = `${part} ${all[i + 2] || ""}`;
      if (known[pair]) { all[i + 2] = ""; return known[pair]; }
      return spellWord(part);
    })
    .join("")
    .replace(/\s+/g, " ")
    .trim();

/* ── Hijri and Gregorian dates ─────────────────────────── */

const hijriParts = (date) => {
  const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC" }).formatToParts(date);
  const get = (type) => Number(parts.find((p) => p.type === type)?.value);
  return { day: get("day"), month: get("month"), year: get("year") };
};
export const hijriMonths = [
  ["Muharram", "محرم"], ["Safar", "صفر"], ["Rabi al-Awwal", "ربيع الأول"], ["Rabi al-Thani", "ربيع الآخر"], ["Jumada al-Ula", "جمادى الأولى"],
  ["Jumada al-Akhirah", "جمادى الآخرة"], ["Rajab", "رجب"], ["Shaban", "شعبان"], ["Ramadan", "رمضان"], ["Shawwal", "شوال"],
  ["Dhu al-Qadah", "ذو القعدة"], ["Dhu al-Hijjah", "ذو الحجة"],
];

/** "2025-02-23" → { day, month, year } in the Umm al-Qura calendar. */
export const toHijri = (iso) => hijriParts(new Date(`${iso}T00:00:00Z`));

/** A Hijri day, month and year → "YYYY-MM-DD", or "" when there is no such day. */
export function fromHijri(day, month, year) {
  if (!(day >= 1 && day <= 30 && month >= 1 && month <= 12 && year >= 1300 && year <= 1600)) return "";
  // Start near the right day (a Hijri year is about 354.37 days) and walk to it.
  const guess = Date.UTC(622, 6, 16) + ((year - 1) * 354.367 + (month - 1) * 29.53 + (day - 1)) * 86400000;
  for (let shift = -40; shift <= 40; shift++) {
    const d = new Date(guess + shift * 86400000);
    const h = hijriParts(d);
    if (h.day === day && h.month === month && h.year === year) return d.toISOString().slice(0, 10);
  }
  return "";
}

/** A link that opens Google Translate with the text filled in. */
export const translateLink = (text, to, from = "auto") =>
  `https://translate.google.com/?sl=${from}&tl=${to}&text=${encodeURIComponent(text)}&op=translate`;
