import { useMemo, useState } from "react";
import ModelPlayer from "./ModelPlayer";
import { library } from "./modelLibrary";
import { runs } from "./modelRuns";
import { sets } from "./modelSets";
import { movesFor } from "./modelMoves";
import { t } from "../i18n";

/** A ready design by its key, playing in 3D. */
const DesignPlayer = ({ id }) => {
  const [parts, place] = useMemo(() => {
    const whole = sets.find(([k]) => k === id);
    if (whole) return [whole[2](), whole[3]];
    return [[...library, ...runs].find(([k]) => k === id).at(-1)(), "studio"];
  }, [id]);
  const moves = movesFor(parts);
  const [move, setMove] = useState(moves[0][0]);
  return (
    <div>
      <ModelPlayer parts={parts} place={place} move={move} className="aspect-[4/3] max-h-[70vh]" />
      <div className="p-3 flex flex-wrap gap-2">{moves.map(([k, label]) => <button key={k} type="button" aria-pressed={move === k} onClick={() => setMove(k)} className={`min-h-[44px] px-3.5 rounded-md border text-sm font-semibold ${move === k ? "bg-maroon border-maroon text-white" : "bg-white border-gray-300 text-gray-800 hover:border-maroon"}`}>{t(label)}</button>)}</div>
    </div>
  );
};

export default DesignPlayer;
