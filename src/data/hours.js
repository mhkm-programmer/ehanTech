// Opening hours in Doha. The words shown on the site are in site.js.
// Office: Saturday to Thursday, 7 AM to midnight. Friday: emergency services.
// WhatsApp takes messages day and night.

const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Qatar", weekday: "short", hour: "numeric", hourCycle: "h23" });

/** "open", "emergency" (Friday) or "closed", now or at a given time. */
export const officeState = (now = new Date()) => {
  const part = (type) => parts.formatToParts(now).find((p) => p.type === type).value;
  if (part("weekday") === "Fri") return "emergency";
  return Number(part("hour")) >= 7 ? "open" : "closed";
};
export const stateNames = {
  open: ["Office open now", "المكتب مفتوح الآن"],
  emergency: ["Friday: emergency services", "الجمعة: خدمات الطوارئ"],
  closed: ["Office opens at 7 AM. WhatsApp is open", "يفتح المكتب 7 صباحاً. واتساب متاح"],
};
