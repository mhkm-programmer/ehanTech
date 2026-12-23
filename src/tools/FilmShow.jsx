import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FaPen, FaPlay } from "react-icons/fa";
import ModelPlayer from "./ModelPlayer";
import { library } from "./modelLibrary";
import { sets } from "./modelSets";
import { movesFor } from "./modelMoves";
import { wholeSize } from "./modelParts";
import { CM } from "./modelWords";
import { primaryButton } from "./ui";
import { t } from "../i18n";

/** A design by its key: { name, parts, place }. */
const designOf = (key) => {
  const [, , name, make] = library.find(([k]) => k === key) || [];
  if (make) return { name, parts: make(), place: "studio" };
  const [, whole, build, place] = sets.find(([k]) => k === key);
  return { name: whole, parts: build(), place };
};

/** Designs playing in 3D, one at a time: `films` is a list of [design, move, place]. */
const FilmShow = ({ films }) => {
  const [now, setNow] = useState(0);
  const [asked, setAsked] = useState(null); // another way of moving than the usual one
  const [key, usual, where] = films[now];
  const { name, parts, place } = useMemo(() => designOf(key), [key]);
  const names = useMemo(() => films.map(([k]) => designOf(k).name), [films]);
  const choices = movesFor(parts);
  const move = (choices.find(([k]) => k === (asked || usual)) || choices[0])[0];
  return (
    <div className="grid lg:grid-cols-12 gap-6 lg:gap-10">
      <div className="lg:col-span-8 min-w-0">
        <ModelPlayer parts={parts} place={where || place} move={move} className="h-[64vw] sm:h-[52vw] lg:h-[480px] max-h-[62vh]" />
        <div className="mt-1 flex flex-wrap gap-2">
          {choices.map(([k, label]) => <button key={k} type="button" aria-pressed={move === k} onClick={() => setAsked(k)} className={`min-h-[44px] px-3.5 rounded-md border text-sm font-semibold ${move === k ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-800 hover:border-maroon hover:text-maroon"}`}>{t(label)}</button>)}
        </div>
      </div>
      <div className="lg:col-span-4 min-w-0 flex flex-col">
        {films.length > 1 && (
          <ul className="mb-6 border-t border-gray-200">
            {names.map((label, i) => (
              <li key={films[i][0]} className="border-b border-gray-200">
                <button type="button" aria-pressed={i === now} onClick={() => { setNow(i); setAsked(null); }} className={`w-full min-h-[46px] py-2 flex items-center gap-3 text-start font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon ${i === now ? "text-maroon" : "text-ink hover:text-maroon"}`}>
                  <FaPlay size={10} aria-hidden="true" className={i === now ? "" : "opacity-30"} /> {t(label)}
                </button>
              </li>
            ))}
          </ul>
        )}
        <p className="text-lg font-bold text-ink">{t(name)}</p>
        <p className="mt-1 mb-4 text-gray-700">{t(["Shown at", "المقاس المعروض"])} <bdi dir="ltr">{wholeSize(parts).map(Math.round).join(" × ")}</bdi> {t(CM)}. {t(["We make it in your size and colour.", "ننفذه بالمقاس واللون الذي تريده."])}</p>
        <Link to={`/3d-model-maker-qatar?design=${key}`} className={`${primaryButton} self-start`}><FaPen size={13} aria-hidden="true" /> {t(["Change it and make your video", "عدّله وأنشئ الفيديو"])}</Link>
      </div>
    </div>
  );
};

export default FilmShow;
