// Languages for typing, speaking and translating, with on-screen letters for the
// scripts most keyboards in Qatar do not have. [code, name, speech code, letters]

const rows = (...lines) => lines.map((line) => line.split(" "));
const hindi = rows("अ आ इ ई उ ऊ ऋ ए ऐ ओ औ", "ा ि ी ु ू ृ े ै ो ौ ं ः ँ ् ़", "क ख ग घ ङ च छ ज झ ञ", "ट ठ ड ढ ण त थ द ध न", "प फ ब भ म य र ल व श ष स ह", "क्ष त्र ज्ञ श्र ।");

export const typingLanguages = [
  ["ar", ["Arabic", "العربية"], "ar-QA", rows("ض ص ث ق ف غ ع ه خ ح ج د ذ", "ش س ي ب ل ا ت ن م ك ط", "ئ ء ؤ ر لا ى ة و ز ظ", "أ إ آ َ ُ ِ ّ ْ ً ، ؛ ؟")],
  ["en", ["English", "الإنجليزية"], "en-US", null],
  ["hi", ["Hindi", "الهندية"], "hi-IN", hindi],
  ["ta", ["Tamil", "التاميلية"], "ta-IN", rows("அ ஆ இ ஈ உ ஊ எ ஏ ஐ ஒ ஓ ஔ ஃ", "ா ி ீ ு ூ ெ ே ை ொ ோ ௌ ்", "க ங ச ஞ ட ண த ந ப ம", "ய ர ல வ ழ ள ற ன ஜ ஷ ஸ ஹ")],
  ["tl", ["Filipino", "الفلبينية"], "fil-PH", null],
  ["th", ["Thai", "التايلاندية"], "th-TH", rows("ก ข ค ฆ ง จ ฉ ช ซ ฌ ญ", "ฎ ฏ ฐ ฑ ฒ ณ ด ต ถ ท ธ น", "บ ป ผ ฝ พ ฟ ภ ม ย ร ล ว", "ศ ษ ส ห ฬ อ ฮ ะ ั า ำ ิ ี ึ ื ุ ู", "เ แ โ ใ ไ ็ ่ ้ ๊ ๋ ์ ๆ ฯ ฿")],
  ["bn", ["Bangla", "البنغالية"], "bn-BD", rows("অ আ ই ঈ উ ঊ ঋ এ ঐ ও ঔ", "া ি ী ু ূ ৃ ে ৈ ো ৌ ং ঃ ঁ ্", "ক খ গ ঘ ঙ চ ছ জ ঝ ঞ", "ট ঠ ড ঢ ণ ত থ দ ধ ন", "প ফ ব ভ ম য র ল শ ষ স হ", "ড় ঢ় য় ৎ ক্ষ ।")],
  ["ur", ["Urdu", "الأردية"], "ur-PK", rows("ا ب پ ت ٹ ث ج چ ح خ", "د ڈ ذ ر ڑ ز ژ س ش ص ض", "ط ظ ع غ ف ق ک گ ل م ن ں", "و ہ ھ ء ی ے آ ئ ؤ ۃ ، ؟ ۔")],
  ["ml", ["Malayalam", "المالايالامية"], "ml-IN", rows("അ ആ ഇ ഈ ഉ ഊ ഋ എ ഏ ഐ ഒ ഓ ഔ", "ാ ി ീ ു ൂ ൃ െ േ ൈ ൊ ോ ൗ ം ഃ ്", "ക ഖ ഗ ഘ ങ ച ഛ ജ ഝ ഞ", "ട ഠ ഡ ഢ ണ ത ഥ ദ ധ ന", "പ ഫ ബ ഭ മ യ ര ല വ ശ ഷ സ ഹ ള ഴ റ", "ൺ ൻ ർ ൽ ൾ")],
  ["ne", ["Nepali", "النيبالية"], "ne-NP", hindi],
  ["si", ["Sinhala", "السنهالية"], "si-LK", rows("අ ආ ඇ ඈ ඉ ඊ උ ඌ එ ඒ ඔ ඕ", "ා ැ ෑ ි ී ු ූ ෙ ේ ො ෝ ෞ ං ්", "ක ඛ ග ඝ ච ජ ඤ ට ඨ ඩ ණ", "ත ථ ද ධ න ප ඵ බ භ ම", "ය ර ල ව ශ ෂ ස හ ළ ෆ ඳ ඟ ඹ")],
  ["te", ["Telugu", "التيلوغوية"], "te-IN", rows("అ ఆ ఇ ఈ ఉ ఊ ఋ ఎ ఏ ఐ ఒ ఓ ఔ", "ా ి ీ ు ూ ృ ె ే ై ొ ో ౌ ం ః ్", "క ఖ గ ఘ చ ఛ జ ఝ", "ట ఠ డ ఢ ణ త థ ద ధ న", "ప ఫ బ భ మ య ర ల వ శ ష స హ ళ ఱ")],
  ["fa", ["Persian", "الفارسية"], "fa-IR", rows("ض ص ث ق ف غ ع ه خ ح ج چ", "ش س ی ب ل ا ت ن م ک گ", "ظ ط ز ر ذ د پ و ژ ئ آ ، ؟")],
  ["id", ["Indonesian", "الإندونيسية"], "id-ID", null],
  ["tr", ["Turkish", "التركية"], "tr-TR", rows("ç ğ ı ö ş ü â î", "Ç Ğ İ Ö Ş Ü")],
  ["fr", ["French", "الفرنسية"], "fr-FR", rows("à â æ ç é è ê ë î ï ô œ ù û ü ÿ", "À Â Ç É È Ê Ë Î Ï Ô Œ Ù « »")],
  ["es", ["Spanish", "الإسبانية"], "es-ES", rows("á é í ó ú ü ñ ¿ ¡", "Á É Í Ó Ú Ü Ñ")],
  ["de", ["German", "الألمانية"], "de-DE", rows("ä ö ü ß Ä Ö Ü €")],
  ["ru", ["Russian", "الروسية"], "ru-RU", rows("й ц у к е н г ш щ з х ъ", "ф ы в а п р о л д ж э", "я ч с м и т ь б ю ё")],
  ["zh-CN", ["Chinese", "الصينية"], "zh-CN", null],
];

/** Every language the Translate tab offers: those above and a few more. */
export const translateLanguages = [
  ...typingLanguages.map(([code, name]) => [code, name]),
  ["am", ["Amharic", "الأمهرية"]], ["sw", ["Swahili", "السواحلية"]], ["gu", ["Gujarati", "الغوجاراتية"]], ["kn", ["Kannada", "الكانادا"]], ["mr", ["Marathi", "الماراثية"]], ["pa", ["Punjabi", "البنجابية"]],
  ["ps", ["Pashto", "البشتوية"]], ["vi", ["Vietnamese", "الفيتنامية"]], ["my", ["Burmese", "البورمية"]], ["ko", ["Korean", "الكورية"]], ["ja", ["Japanese", "اليابانية"]], ["it", ["Italian", "الإيطالية"]], ["pt", ["Portuguese", "البرتغالية"]], ["uk", ["Ukrainian", "الأوكرانية"]],
];
