import { useEffect, useId, useRef, useState } from "react";
import { FaCheck, FaPalette } from "react-icons/fa";
import { t } from "../../i18n";

// The visitor's look: light, dark or as the device is set, and an accent colour.
// The choice is kept on the device. index.html has a short copy of `apply` that
// runs before the page shows, so keep the two in step (same key, same sums).

const KEY = "ehan-theme";

export const accents = [
  ["maroon", ["Qatar maroon", "عنابي قطري"], [138, 21, 56]],
  ["navy", ["Navy", "كحلي"], [30, 58, 110]],
  ["green", ["Green", "أخضر"], [22, 101, 72]],
  ["teal", ["Teal", "تركوازي"], [16, 104, 122]],
  ["bronze", ["Bronze", "برونزي"], [140, 94, 36]],
  ["purple", ["Purple", "بنفسجي"], [92, 45, 128]],
  ["charcoal", ["Charcoal", "فحمي"], [44, 46, 52]],
];

const modes = [
  ["light", ["Light", "فاتح"]],
  ["dark", ["Dark", "داكن"]],
  ["auto", ["Same as my device", "حسب إعداد جهازي"]],
];

const saved = () => {
  try {
    return { mode: "light", accent: "maroon", ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch {
    return { mode: "light", accent: "maroon" };
  }
};

const darkWanted = (mode) => mode === "dark" || (mode === "auto" && window.matchMedia("(prefers-color-scheme: dark)").matches);

const apply = ({ mode, accent }) => {
  const root = document.documentElement;
  const rgb = (accents.find(([key]) => key === accent) || accents[0])[2];
  const times = (k) => rgb.map((v) => Math.round(v * k)).join(" ");
  root.classList.toggle("dark", darkWanted(mode));
  root.style.setProperty("--accent", rgb.join(" "));
  root.style.setProperty("--accent-dark", times(0.65));
  root.style.setProperty("--accent-deep", times(0.44));
  root.style.setProperty("--accent-light", rgb.map((v) => Math.round(v + (255 - v) * 0.5)).join(" "));
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", darkWanted(mode) ? "#121216" : `rgb(${rgb.join(",")})`);
  try {
    localStorage.setItem(KEY, JSON.stringify({ mode, accent, rgb }));
  } catch {
    // Private browsing: the choice lasts until the page is closed.
  }
};

/** `slim` is the version for the thin line above the header. */
const ThemeMenu = ({ slim = false }) => {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState({ mode: "light", accent: "maroon" });
  const box = useRef(null);
  const id = useId();

  useEffect(() => setTheme(saved()), []);

  // "Same as my device" follows the device when it changes between light and dark.
  useEffect(() => {
    if (theme.mode !== "auto") return undefined;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const follow = () => apply(theme);
    media.addEventListener("change", follow);
    return () => media.removeEventListener("change", follow);
  }, [theme]);

  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    const escape = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", escape); };
  }, [open]);

  const choose = (next) => {
    const value = { ...theme, ...next };
    setTheme(value);
    apply(value);
  };

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-label={t(["Colours and dark mode", "الألوان والوضع الداكن"])}
        title={t(["Colours and dark mode", "الألوان والوضع الداكن"])}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className={`flex items-center justify-center transition-colors ${slim ? "h-9 px-1 hover:text-white" : "w-11 h-11 rounded-md text-gray-700 hover:text-maroon hover:bg-gray-100"}`}
      >
        <FaPalette size={slim ? 14 : 18} aria-hidden="true" />
      </button>
      {open && (
        <div id={id} className="absolute end-0 top-full mt-2 z-[60] w-64 rounded-lg bg-white border border-gray-200 shadow-2xl p-4 text-start">
          <fieldset>
            <legend className="text-sm font-semibold text-gray-900">{t(["Look", "المظهر"])}</legend>
            <div className="mt-2 flex flex-col gap-1">
              {modes.map(([key, label]) => (
                <button key={key} type="button" aria-pressed={theme.mode === key} onClick={() => choose({ mode: key })} className={`flex items-center justify-between min-h-[40px] px-3 rounded-md text-sm font-medium ${theme.mode === key ? "bg-maroon text-white" : "text-gray-700 hover:bg-gray-100"}`}>
                  {t(label)} {theme.mode === key && <FaCheck size={12} aria-hidden="true" />}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="mt-4">
            <legend className="text-sm font-semibold text-gray-900">{t(["Colour", "اللون"])}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {accents.map(([key, label, rgb]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={theme.accent === key}
                  aria-label={t(label)}
                  title={t(label)}
                  onClick={() => choose({ accent: key })}
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-white ring-offset-2 ${theme.accent === key ? "ring-2 ring-gray-900" : ""}`}
                  style={{ backgroundColor: `rgb(${rgb.join(",")})` }}
                >
                  {theme.accent === key && <FaCheck size={12} aria-hidden="true" />}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
      )}
    </div>
  );
};

export default ThemeMenu;
