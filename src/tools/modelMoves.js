// The ways a 3D design is filmed, for the preview (ModelPlayer.jsx) and for the videos people
// save (video.js), so what is recorded is what was seen.

import { places } from "./modelStage";
import { restyle, styles } from "./modelStyles";

const smooth = (t) => t * t * (3 - 2 * t);
export const between = (t, a, b) => smooth(Math.min(Math.max((t - a) / (b - a), 0), 1));
const { sin, cos, PI } = Math;
const wave = (p) => sin(p * PI * 2);
const from = (a, rise) => [sin(a), rise, cos(a)];

/**
 * [key, name, what it does, (stage, { front, parts }) => (p) => …], with p from 0 to 1.
 * `front` is true with a wall or a picture behind the design: the camera then stays in
 * front of it.
 */
export const moves = [
  ["tour", ["All round", "دوران كامل"], ["Goes round the design, then opens it", "يدور حول التصميم ثم يفتحه"], (stage, { front }) => (p) => {
    stage.pose({ open: between(p, 0.6, 0.74) - between(p, 0.88, 0.99) });
    stage.look(from(front ? sin((p - 0.8) * PI * 2) * 0.85 : p * PI * 2 + 0.5, 0.3 + 0.12 * wave(p)), true);
  }],
  ["open", ["Doors and drawers", "الأبواب والأدراج"], ["Opens them one after another", "يفتحها واحداً تلو الآخر"], (stage) => (p) => {
    stage.pose({ open: (i, n) => { const at = 0.1 + (0.5 * i) / n; return between(p, at, at + 0.16) - between(p, 0.84, 0.97); } });
    stage.look(from(0.5 * wave(p), 0.3), true, 1 - 0.1 * sin(p * PI));
  }],
  ["build", ["Built piece by piece", "تركيب قطعة قطعة"], ["The parts come together from the floor up", "تتجمع القطع من الأرض إلى الأعلى"], (stage) => (p) => {
    stage.pose({ build: Math.min(p / 0.66, 1), open: between(p, 0.72, 0.82) - between(p, 0.9, 0.99) });
    stage.look(from(-0.7 + 1.3 * smooth(p), 0.36), true, 1.08 - 0.12 * between(p, 0.5, 0.9));
  }],
  ["apart", ["Taken apart", "عرض القطع"], ["Shows every part, then closes again", "يعرض كل قطعة ثم يعيدها"], (stage) => (p) => {
    const t = between(p, 0.15, 0.42) - between(p, 0.68, 0.92);
    stage.pose({ apart: t });
    stage.look(from(0.65 + 0.35 * wave(p), 0.34), true, 1 + 0.5 * t);
  }],
  ["close", ["Close up", "لقطة قريبة"], ["Glides past the details", "يمر قرب التفاصيل"], (stage) => (p) => {
    stage.pose({});
    const near = between(p, 0.05, 0.25) - between(p, 0.8, 0.98);
    stage.look(from(-0.75 + 1.5 * smooth(p), 0.22), true, 1 - 0.45 * near, near * 0.22 * cos(p * PI * 2));
  }],
  ["colours", ["In other colours", "بألوان أخرى"], ["Changes the materials as it turns", "يغيّر الخامات أثناء الدوران"], (stage, { parts }) => {
    const looks = [parts, ...styles.slice(0, 5).map(([key]) => restyle(parts, key))];
    let shown = -1;
    return (p) => {
      const now = Math.min(Math.floor(p * looks.length), looks.length - 1);
      if (now !== shown) { shown = now; stage.show(looks[now]); }
      stage.pose({});
      stage.look(from(0.75 * wave(p), 0.3), true);
    };
  }],
];
/** The moves that show something for these parts. */
export const movesFor = (parts) => moves.filter(([key]) => key !== "open" || parts.some((p) => p.opens));

/** Puts a design in a stage and gives the function that shows it at `p` of the film. */
export const playModel = (stage, { parts, place, photo, move }) => {
  stage.show(parts);
  stage.setPlace(place, photo);
  const setting = (places.find(([key]) => key === place) || places[0])[2];
  const all = movesFor(parts);
  const [, , , make] = all.find(([key]) => key === move) || all[0];
  const frame = make(stage, { front: Boolean(setting.wall || photo), parts });
  return { frame: (p) => stage.clean(() => frame(p)), backdrop: setting.back };
};
