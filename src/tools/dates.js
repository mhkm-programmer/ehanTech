const pad = (n) => String(n).padStart(2, "0");

/** Today, or `days` later, as 2026-01-31. */
export const today = (days = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

/** 2026-01-31 as "31 January 2026", in English or Arabic. */
export const longDate = (date, lang) =>
  date ? new Date(`${date}T12:00`).toLocaleDateString(lang === "ar" ? "ar-QA-u-nu-latn" : "en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
