// Prayer times for Doha, worked out from the sun without any server.
// Fajr at 18° below the horizon and Isha 90 minutes after Maghrib, as Qatar uses.

const [LAT, LON, ZONE] = [25.2854, 51.531, 3];
const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;

export const prayerNames = { fajr: ["Fajr", "الفجر"], sunrise: ["Sunrise", "الشروق"], dhuhr: ["Dhuhr", "الظهر"], asr: ["Asr", "العصر"], maghrib: ["Maghrib", "المغرب"], isha: ["Isha", "العشاء"] };

/** Minutes after midnight in Doha for a day given as "YYYY-MM-DD". */
export function prayerTimes(iso) {
  const days = Date.parse(`${iso}T09:00:00Z`) / 86400000 + 2440587.5 - 2451545;
  const g = rad(357.529 + 0.98560028 * days);
  const q = 280.459 + 0.98564736 * days;
  const long = rad(q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g));
  const tilt = rad(23.439 - 0.00000036 * days);
  const lean = Math.asin(Math.sin(tilt) * Math.sin(long)); // how far north the sun stands
  const right = deg(Math.atan2(Math.cos(tilt) * Math.sin(long), Math.cos(long))) / 15;
  const equation = ((q / 15 - right + 12) % 24 + 24) % 24 - 12;
  const noon = 12 + ZONE - LON / 15 - equation;
  const lat = rad(LAT);
  /** Hours between noon and the sun standing `angle` degrees above the horizon. */
  const from = (angle) => deg(Math.acos((Math.sin(rad(angle)) - Math.sin(lat) * Math.sin(lean)) / (Math.cos(lat) * Math.cos(lean)))) / 15;
  const shadow = deg(Math.atan(1 / (1 + Math.tan(Math.abs(lat - lean)))));
  const hours = { fajr: noon - from(-18), sunrise: noon - from(-0.833), dhuhr: noon + 1 / 60, asr: noon + from(shadow), maghrib: noon + from(-0.833) };
  hours.isha = hours.maghrib + 1.5;
  return Object.fromEntries(Object.entries(hours).map(([k, h]) => [k, Math.round(h * 60)]));
}

export const clock = (minutes) => {
  const h = Math.floor(minutes / 60) % 24;
  return `${h % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};
