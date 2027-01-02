import { useEffect, useId, useRef, useState } from "react";
import { FaCheck, FaUniversalAccess, FaVolumeUp } from "react-icons/fa";
import { t } from "../../i18n";

// Help with seeing and hearing the site: bigger text, stronger contrast, no movement,
// underlined links, and the page read aloud (ReadAloud.jsx). Kept on the device.
// index.html has a short copy of `apply` that runs before the page shows.

const KEY = "ehan-access";
const none = { size: 0, contrast: false, still: false, links: false };
const saved = () => {
  try {
    return { ...none, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch {
    return none;
  }
};
const apply = (choice) => {
  const list = document.documentElement.classList;
  list.toggle("text-l", choice.size === 1);
  list.toggle("text-xl2", choice.size === 2);
  for (const key of ["contrast", "still", "links"]) list.toggle(key, choice[key]);
  try {
    localStorage.setItem(KEY, JSON.stringify(choice));
  } catch {
    // Private browsing: the choice lasts until the page is closed.
  }
};

const sizes = [["Normal", "عادي"], ["Large", "كبير"], ["Largest", "أكبر"]];
const switches = [
  ["contrast", ["Stronger contrast", "تباين أقوى"]],
  ["links", ["Underline links", "وضع خط تحت الروابط"]],
  ["still", ["Stop movement", "إيقاف الحركة"]],
];
const choiceButton = (on) => `min-h-[44px] px-3 rounded-md text-sm font-medium ${on ? "bg-maroon text-white" : "text-gray-700 hover:bg-gray-100"}`;

/** `slim`: in the thin line above the header. `up`: opens upwards and shows its name, for the footer. */
const AccessMenu = ({ slim = false, up = false, onRead }) => {
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState(none);
  const box = useRef(null);
  const opener = useRef(null);
  const id = useId();
  const name = t(["Accessibility", "إمكانية الوصول"]);

  useEffect(() => {
    if (!open) return undefined;
    setChoice(saved()); // another copy of this menu may have changed it
    const away = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    const escape = (e) => { if (e.key === "Escape") { setOpen(false); opener.current?.focus(); } };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", escape); };
  }, [open]);

  const choose = (more) => {
    const next = { ...saved(), ...more };
    setChoice(next);
    apply(next);
  };
  const read = () => {
    setOpen(false);
    onRead?.();
    window.dispatchEvent(new Event("ehan-read"));
  };

  return (
    <div ref={box} className="relative">
      <button
        ref={opener}
        type="button"
        aria-label={up ? undefined : name}
        title={up ? undefined : name}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className={`flex items-center justify-center gap-2 ${up ? "min-h-[44px] text-white/85 hover:text-white" : slim ? "h-9 px-1 hover:text-white" : "w-11 h-11 rounded-md text-gray-700 hover:text-maroon hover:bg-gray-100"}`}
      >
        <FaUniversalAccess size={slim ? 15 : 19} aria-hidden="true" /> {up && name}
      </button>
      {open && (
        <div id={id} className={`absolute z-[60] w-72 rounded-lg bg-white border border-gray-200 shadow-2xl p-4 text-start text-gray-900 ${up ? "bottom-full mb-2 start-0 md:start-auto md:end-0" : `top-full mt-2 ${slim ? "end-0" : "-end-12"}`}`}>
          <button type="button" onClick={read} className="w-full min-h-[44px] px-3 rounded-md border border-gray-300 text-sm font-semibold flex items-center justify-center gap-2 hover:border-maroon hover:text-maroon">
            <FaVolumeUp size={15} aria-hidden="true" /> {t(["Read this page aloud", "اقرأ هذه الصفحة بصوت"])}
          </button>
          <fieldset className="mt-4">
            <legend className="text-sm font-semibold">{t(["Text size", "حجم النص"])}</legend>
            <div className="mt-2 grid grid-cols-3 gap-1">
              {sizes.map((label, i) => <button key={label[0]} type="button" aria-pressed={choice.size === i} onClick={() => choose({ size: i })} className={choiceButton(choice.size === i)}>{t(label)}</button>)}
            </div>
          </fieldset>
          <div className="mt-3 flex flex-col gap-1">
            {switches.map(([key, label]) => (
              <button key={key} type="button" role="switch" aria-checked={choice[key]} onClick={() => choose({ [key]: !choice[key] })} className={`flex items-center justify-between ${choiceButton(choice[key])}`}>
                {t(label)} {choice[key] && <FaCheck size={12} aria-hidden="true" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AccessMenu;
