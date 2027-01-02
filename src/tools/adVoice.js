// What the voice of a video ad says, and where the voice and music come from.

import { ctas } from "./adText";

export const aiVoiceOn = import.meta.env?.VITE_AI_VOICE === "on" && !!import.meta.env.VITE_APIKEY;

/** Google's ready voices: [name, how it sounds]. Each one speaks Arabic and English. */
export const aiVoices = [
  ["Kore", ["Woman, clear and firm", "صوت نسائي واضح"]],
  ["Aoede", ["Woman, light and friendly", "صوت نسائي ودود"]],
  ["Leda", ["Woman, young", "صوت نسائي شبابي"]],
  ["Charon", ["Man, calm and informative", "صوت رجالي هادئ"]],
  ["Puck", ["Man, lively", "صوت رجالي حيوي"]],
  ["Orus", ["Man, firm", "صوت رجالي قوي"]],
];

const linesOf = (text) => text.split("\n").map((line) => line.trim()).filter(Boolean);
const stop = (text) => (/[.!?؟…]$/.test(text) ? text : `${text}.`);

/** The words for the voice, made from the product text. f is the ads maker's form. */
export function adScript(f, points, language) {
  const ar = language === "ar";
  const [what, offer, name, place, phone] = ["what", "offer", "name", "place", "phone"].map((key) => f[key].trim());
  const cta = ctas.find(([key]) => key === f.cta)[1][ar ? 1 : 0];
  const first = f.headline.trim().replace(/\n+/g, " ") || what;
  const said = linesOf(points);
  const parts = ar
    ? [
        first && stop(first),
        ...said.map(stop),
        offer && stop(`العرض: ${offer}`),
        (name || place) && stop([name && `لدى ${name}`, place && `في ${place}`].filter(Boolean).join(" ")),
        stop(phone ? `${cta} على الرقم ${phone}` : cta),
      ]
    : [
        first && stop(first),
        ...said.map(stop),
        offer && stop(`Our offer: ${offer}`),
        (name || place) && stop([name && `At ${name}`, place && `${name ? "in" : "In"} ${place}`].filter(Boolean).join(" ")),
        stop(phone ? `${cta}: ${phone}` : cta),
      ];
  return parts.filter(Boolean).join(" ");
}

/** The product lines, one for each picture in turn. */
export const captionsFor = (points) => linesOf(points);

/* ── The visitor's own device voice: to listen only, browsers do not let it be saved ── */
export const deviceVoice = (language) => window.speechSynthesis?.getVoices().find((voice) => voice.lang.toLowerCase().startsWith(language)) || null;
export function sayOnDevice(text, language, onEnd) {
  const say = new SpeechSynthesisUtterance(text);
  say.lang = language === "ar" ? "ar-SA" : "en-GB";
  say.voice = deviceVoice(language);
  say.onend = say.onerror = onEnd;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(say);
}

/* ── AI voice: Gemini through Firebase AI Logic, see README "AI voice for video ads" ── */
let service = null;
const connect = async () => {
  const env = import.meta.env;
  const [{ getApps, initializeApp }, { GoogleAIBackend, ResponseModality, getAI, getGenerativeModel }] = await Promise.all([import("firebase/app"), import("firebase/ai")]);
  const app = getApps()[0] || initializeApp({ apiKey: env.VITE_APIKEY, projectId: env.VITE_PROJECTID, appId: env.VITE_APPID, storageBucket: env.VITE_STORAGEBUCKET });
  if (env.VITE_RECAPTCHA_KEY) {
    const { ReCaptchaEnterpriseProvider, initializeAppCheck } = await import("firebase/app-check");
    initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(env.VITE_RECAPTCHA_KEY), isTokenAutoRefreshEnabled: true });
  }
  const ai = getAI(app, { backend: new GoogleAIBackend() });
  return (voiceName) => getGenerativeModel(ai, {
    model: env.VITE_AI_VOICE_MODEL || "gemini-3.8-flash-tts",
    generationConfig: { responseModalities: [ResponseModality.AUDIO], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } } },
  });
};

/** The text read aloud, as an AudioBuffer. Throws when the service cannot be reached. */
export async function speak(text, voiceName, ctx) {
  service ||= connect().catch((error) => { service = null; throw error; });
  const model = (await service)(voiceName);
  const { response } = await model.generateContent([{ type: "text", text, speechMetadata: { style: "a warm, confident advertisement, at an easy pace" } }]);
  const data = response.inlineDataParts()?.[0]?.inlineData.data;
  if (!data) throw new Error("no sound came back");
  const bytes = Uint8Array.from(atob(data), (ch) => ch.charCodeAt(0));
  if (String.fromCharCode(...bytes.slice(0, 4)) === "RIFF") return ctx.decodeAudioData(bytes.buffer);
  // Bare 16-bit samples at 24 kHz, without the header of a sound file.
  const samples = new Int16Array(bytes.buffer, 0, bytes.length >> 1);
  const buffer = ctx.createBuffer(1, samples.length, 24000);
  buffer.getChannelData(0).set(Float32Array.from(samples, (v) => v / 32768));
  return buffer;
}

/* ── Music made here from notes, so there is nothing to license ── */
export const tunes = [
  ["none", ["No music", "بدون موسيقى"]],
  ["bright", ["Bright", "مرحة"]],
  ["calm", ["Calm", "هادئة"]],
  ["gulf", ["Oud and drum", "عود وإيقاع"]],
];
const scores = {
  bright: { beat: 0.25, wave: "triangle", notes: [60, 64, 67, 72, 67, 64, 67, 64, 57, 60, 64, 69, 64, 60, 64, 60, 53, 57, 60, 65, 60, 57, 60, 57, 55, 59, 62, 67, 62, 59, 62, 59], bass: [36, 33, 29, 31], drum: [0, 4] },
  calm: { beat: 0.5, wave: "sine", notes: [60, 67, 72, 67, 57, 64, 69, 64, 53, 60, 65, 60, 55, 62, 67, 62], bass: [36, 33, 29, 31], drum: [] },
  gulf: { beat: 0.25, wave: "sawtooth", notes: [62, 63, 66, 67, 66, 63, 62, 0, 62, 66, 67, 69, 67, 66, 63, 62, 67, 69, 70, 69, 67, 66, 67, 0, 66, 67, 66, 63, 62, 63, 62, 0], bass: [38, 38, 43, 38], drum: [0, 3, 6] },
};
const made = {};
export function tune(key) {
  const score = scores[key];
  if (!score) return Promise.resolve(null);
  made[key] ||= (async () => {
    const { beat, wave, notes, bass, drum } = score;
    const length = notes.length * beat;
    const c = new OfflineAudioContext(2, Math.round(length * 44100), 44100);
    const soft = c.createBiquadFilter();
    Object.assign(soft, { type: "lowpass" }).frequency.value = 1900;
    soft.connect(c.destination);
    const note = (pitch, at, long, loud, type) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type;
      o.frequency.value = 440 * 2 ** ((pitch - 69) / 12);
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(loud, at + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, Math.min(at + long, length));
      o.connect(g).connect(soft);
      o.start(at);
      o.stop(Math.min(at + long, length));
    };
    notes.forEach((pitch, i) => pitch && note(pitch, i * beat, beat * 2.4, 0.16, wave));
    const bar = notes.length / bass.length;
    bass.forEach((pitch, i) => note(pitch, i * bar * beat, bar * beat, 0.24, "sine"));
    notes.forEach((_, i) => {
      if (!drum.includes(i % 8)) return;
      const o = c.createOscillator();
      const g = c.createGain();
      o.frequency.setValueAtTime(130, i * beat);
      o.frequency.exponentialRampToValueAtTime(48, i * beat + 0.12);
      g.gain.setValueAtTime(0.4, i * beat);
      g.gain.exponentialRampToValueAtTime(0.001, i * beat + 0.18);
      o.connect(g).connect(c.destination);
      o.start(i * beat);
      o.stop(i * beat + 0.2);
    });
    return c.startRendering();
  })();
  return made[key];
}
