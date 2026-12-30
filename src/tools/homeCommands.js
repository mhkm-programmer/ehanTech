// The command line of the home designer: short words with sizes behind them, as in AutoCAD.
// "ROOM 500,400 kitchen", "MOVE 100,0", "DOOR 90". Used by HomeDesigner.jsx.

import { areaOf, heartOf, holeKind, inWall, inside, newHole, newRoom, rect, roomKinds, spanOf } from "./homes";
import { copyRoom, growRoom, mirrorRoom, splitRoom, turnRoom } from "./homeOps";
import { newId } from "./modelParts";

/** [name, short forms, how it is written, what it does] */
export const commands = [
  ["ROOM", ["REC", "RECT", "RECTANG", "R"], "ROOM 500,400 kitchen", ["Adds a room of this size", "يضيف غرفة بهذا المقاس"]],
  ["PLINE", ["PL", "LINE", "L"], "PLINE 0,0 500,0 @0,400 @-500,0", ["Draws a room from corner to corner. @ counts from the last corner. Alone: draw it with taps", "يرسم غرفة زاوية بعد زاوية. الرمز @ يحسب من آخر زاوية. وحده: ارسم بالضغط"]],
  ["DOOR", ["D"], "DOOR 90", ["Puts a door in the chosen room", "يضع باباً في الغرفة المحددة"]],
  ["WINDOW", ["W", "WIN"], "WINDOW 150,130", ["Puts a window in the chosen room", "يضع نافذة في الغرفة المحددة"]],
  ["SIZE", ["STRETCH", "S"], "SIZE 600,450", ["Gives the chosen room, door or window this size", "يعطي الغرفة أو الباب أو النافذة المحددة هذا المقاس"]],
  ["MOVE", ["M"], "MOVE 100,-50", ["Moves what is chosen: right, then down", "يحرك المحدد: يميناً ثم لأسفل"]],
  ["COPY", ["CO", "CP"], "COPY 300,0", ["Copies what is chosen", "ينسخ المحدد"]],
  ["ARRAY", ["AR"], "ARRAY 4,120", ["Makes this many in a row, this far apart", "ينشئ هذا العدد في صف بهذه المسافة"]],
  ["ROTATE", ["RO"], "ROTATE 90", ["Turns what is chosen", "يدوّر المحدد"]],
  ["MIRROR", ["MI"], "MIRROR", ["Turns it left to right", "يعكسه يميناً ويساراً"]],
  ["SCALE", ["SC"], "SCALE 1.2", ["Larger or smaller", "أكبر أو أصغر"]],
  ["OFFSET", ["O"], "OFFSET 30", ["Moves every wall of the chosen room out by this much, or in with a minus", "يحرك كل جدران الغرفة للخارج بهذا القدر، أو للداخل بعلامة سالب"]],
  ["DIVIDE", ["DIV"], "DIVIDE 2", ["Splits the chosen room with walls", "يقسم الغرفة المحددة بجدران"]],
  ["ERASE", ["E", "DEL", "DELETE"], "ERASE", ["Removes what is chosen", "يحذف المحدد"]],
  ["SELECT", ["SE"], "SELECT kitchen", ["Chooses a room by its name", "يختار غرفة باسمها"]],
  ["RENAME", ["REN"], "RENAME Guest room", ["Names the chosen room", "يسمي الغرفة المحددة"]],
  ["HEIGHT", ["H"], "HEIGHT 320", ["Height of the walls", "ارتفاع الجدران"]],
  ["DIST", ["DI"], "DIST 0,0 300,400", ["Distance between two points", "المسافة بين نقطتين"]],
  ["AREA", ["AA"], "AREA", ["Area of the chosen room, or of the floor", "مساحة الغرفة المحددة أو الطابق"]],
  ["LIST", ["LI"], "LIST", ["Sizes of what is chosen", "مقاسات المحدد"]],
  ["GRID", ["SNAP"], "GRID 5", ["Drawing keeps to steps of this many centimetres", "يلتزم الرسم بخطوات بهذا العدد من السنتيمترات"]],
  ["ORTHO", ["F8"], "ORTHO", ["Straight lines only, on or off", "خطوط مستقيمة فقط، تشغيل أو إيقاف"]],
  ["LAYER", ["LA"], "LAYER furniture", ["Shows or hides: dimensions, names, furniture, grid", "إظهار أو إخفاء: المقاسات والأسماء والأثاث والشبكة"]],
  ["PLAN", ["2D"], "PLAN", ["The floor plan", "المخطط"]], ["3D", ["VIEW", "3DORBIT"], "3D", ["The 3D view", "العرض ثلاثي الأبعاد"]], ["WALK", ["3DWALK"], "WALK", ["Walk inside", "تجوّل في الداخل"]],
  ["UNDO", ["U"], "UNDO", ["Takes back the last change", "يتراجع عن آخر تغيير"]], ["REDO", [], "REDO", ["Brings it back", "يعيده"]],
  ["DXF", ["EXPORT", "SAVEAS"], "DXF", ["Saves this floor for AutoCAD", "يحفظ هذا الطابق لبرنامج AutoCAD"]],
];
const find = (word) => commands.find(([name, short]) => name === word || short.includes(word));

const NUMBER = /^(-?\d*\.?\d+)(mm|cm|m)?$/;
const number = (text) => { const m = NUMBER.exec(text); return m ? Math.round(Number(m[1]) * ({ mm: 0.1, m: 100 }[m[2]] || 1) * 10) / 10 : NaN; };
/** "room 5m,4m Kitchen" becomes { name, list: [[500, 400]], away: [false], words: "kitchen", rest: "Kitchen" }, or null. */
export const readCommand = (text) => {
  const clean = text.trim().replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/،/g, ",").replace(/(\d)\s*[x×*]\s*(?=-?\d)/gi, "$1,").replace(/,\s+/g, ",");
  const [first = "", ...parts] = clean.split(/\s+/);
  const known = find(first.toUpperCase());
  if (!known) return null;
  const [list, away, rest] = [[], [], []];
  for (const part of parts) {
    const bare = part.replace(/^@/, "").toLowerCase();
    const numbers = bare.split(",").map(number);
    if (numbers.every(Number.isFinite) && !rest.length) { list.push(numbers); away.push(part.startsWith("@")); } else rest.push(part);
  }
  return { name: known[0], list, away, words: rest.join(" ").toLowerCase(), rest: rest.join(" ") };
};

const good = (n, min = 30, max = 5000) => Number.isFinite(n) && n >= min && n <= max;
const say = (en, ar) => [en, ar];
const NEED = { room: say("Choose a room first.", "اختر غرفة أولاً."), any: say("Choose something first: tap it, or type SELECT and the name of a room.", "اختر شيئاً أولاً: اضغط عليه أو اكتب SELECT ثم اسم الغرفة."), size: say("Write the size too, such as 500,400.", "اكتب المقاس أيضاً مثل 500,400.") };
const NAMES = { majlis: "majlis", bed: "bedroom", bathroom: "bath", toilet: "bath", wc: "bath", lounge: "living", corridor: "hall", garage: "parking" };
/** The kind of room that a word means. */
const kindOf = (words, usual) => roomKinds.find(([key, [en, ar]]) => words && (key === words || en.toLowerCase().startsWith(words) || ar === words))?.[0] || NAMES[words] || usual;
/** A free place for a door or window in a wall of the room, `w` wide: the longest wall first, or the chosen one. */
const freeSpot = (floor, room, side, w) => {
  const sides = room.points.map((a, i) => { const b = room.points[(i + 1) % room.points.length]; return { i, a, b, long: Math.hypot(b[0] - a[0], b[1] - a[1]) }; }).filter((s) => s.long > w + 20).sort((p, q) => (q.i === side) - (p.i === side) || q.long - p.long);
  for (const { a, b, long } of sides) for (const share of [0.5, 0.28, 0.72, 0.15, 0.85]) {
    const at = Math.min(Math.max(long * share, w / 2 + 10), long - w / 2 - 10) / long;
    const p = [a[0] + (b[0] - a[0]) * at, a[1] + (b[1] - a[1]) * at];
    if (!floor.holes.some((h) => Math.hypot(h.x - p[0], h.z - p[1]) < (h.w + w) / 2 + 5) && inWall(floor.rooms, p)) return p;
  }
  return null;
};

/**
 * Does one command. `api` is what the designer lends: { floor, room, hole, things, side, kind, height, step, ortho, layers },
 * and what it can do. The answer is a pair of words for the visitor, with `bad` when nothing was done.
 */
export const runCommand = (text, api) => {
  const c = readCommand(text);
  const bad = (words) => ({ words, bad: true });
  if (!c) return bad(say("This command is not known. Open the list of commands.", "هذا الأمر غير معروف. افتح قائمة الأوامر."));
  const { floor, room, hole, things } = api;
  const [one = []] = c.list;
  const [a, b] = one;
  const many = things.length > 0;
  const nothing = !room && !hole && !many;
  const done = (en, ar) => ({ words: say(en, ar) });
  const moved = (list, by) => list.map((q) => ({ ...q, x: q.x + by[0], z: q.z + by[1] }));
  switch (c.name) {
    case "ROOM": {
      if (!c.list.length) { api.draw("room", kindOf(c.words, api.kind)); return done("Drag on the plan to draw it.", "اسحب على المخطط لرسمها."); }
      if (!good(a, 60) || !good(b, 60)) return bad(NEED.size);
      const spans = floor.rooms.map((r) => spanOf(r.points));
      const at = c.list[1]?.length === 2 ? c.list[1] : spans.length ? [Math.max(...spans.map((s) => s[2])), Math.min(...spans.map((s) => s[1]))] : [0, 0];
      const made = newRoom(kindOf(c.words, api.kind), rect(at[0], at[1], at[0] + a, at[1] + b));
      api.floorTo((f) => ({ ...f, rooms: [...f.rooms, made] }));
      api.select({ kind: "room", id: made.id });
      return done(`${made.name[0]} ${a} × ${b} cm`, `${made.name[1]} ${a} × ${b} سم`);
    }
    case "PLINE": {
      if (c.list.length < 3) { api.draw("own", kindOf(c.words, api.kind)); return done("Tap each corner. Tap the first one again to finish.", "اضغط على كل زاوية، ثم الأولى مجدداً للإنهاء."); }
      if (c.list.some((p) => p.length !== 2)) return bad(say("Each corner needs two numbers, such as 500,0.", "كل زاوية تحتاج رقمين مثل 500,0."));
      const points = [];
      c.list.forEach(([x, z], i) => { const last = points.at(-1) || [0, 0]; points.push(c.away[i] && i ? [last[0] + x, last[1] + z] : [x, z]); });
      if (points.length > 3 && Math.hypot(points[0][0] - points.at(-1)[0], points[0][1] - points.at(-1)[1]) < 1) points.pop();
      if (areaOf(points) < 5000) return bad(say("This shape is too small or crosses itself.", "هذا الشكل صغير جداً أو يتقاطع مع نفسه."));
      const made = newRoom(kindOf(c.words, api.kind), points);
      api.floorTo((f) => ({ ...f, rooms: [...f.rooms, made] }));
      api.select({ kind: "room", id: made.id });
      return done(`${made.name[0]}, ${points.length} corners`, `${made.name[1]}، ${points.length} زوايا`);
    }
    case "DOOR": case "WINDOW": {
      if (!room) return bad(NEED.room);
      const usual = holeKind(c.name === "WINDOW" ? "window" : a >= 140 ? "double" : "door");
      const w = a ?? usual[2];
      if (!good(w, 30, 1200)) return bad(NEED.size);
      const p = freeSpot(floor, room, api.side, w);
      if (!p) return bad(say("There is no free wall long enough for it.", "لا يوجد جدار خالٍ بطول كافٍ."));
      const made = { ...newHole(usual[0], Math.round(p[0]), Math.round(p[1])), w, ...(good(b, 30, 700) && { h: b }) };
      api.floorTo((f) => ({ ...f, holes: [...f.holes, made] }));
      api.select({ kind: "hole", id: made.id });
      return done(`${usual[1][0]} ${w} cm`, `${usual[1][1]} ${w} سم`);
    }
    case "SIZE": {
      if (hole && good(a, 30, 1200)) { api.floorTo((f) => ({ ...f, holes: f.holes.map((q) => (q.id === hole.id ? { ...q, w: a, ...(good(b, 30, 700) && { h: b }) } : q)) })); return done("Changed.", "تم التغيير."); }
      if (!room) return bad(NEED.room);
      if (!good(a, 60) || !good(b, 60)) return bad(NEED.size);
      const [x0, z0, x1, z1] = spanOf(room.points);
      const put = ([x, z]) => [Math.round(x0 + ((x - x0) * a) / (x1 - x0)), Math.round(z0 + ((z - z0) * b) / (z1 - z0))];
      const near = (q) => q.x > x0 - 10 && q.x < x1 + 10 && q.z > z0 - 10 && q.z < z1 + 10;
      const place = (q) => { if (!near(q)) return q; const [x, z] = put([q.x, q.z]); return { ...q, x, z }; };
      api.floorTo((f) => ({ ...f, rooms: f.rooms.map((r) => (r.id === room.id ? { ...r, points: r.points.map(put) } : r)), holes: f.holes.map(place), things: f.things.map((q) => (inside([q.x, q.z], room.points) ? place(q) : q)) }));
      return done(`${a} × ${b} cm`, `${a} × ${b} سم`);
    }
    case "MOVE": case "COPY": {
      if (nothing) return bad(NEED.any);
      if (!Number.isFinite(a) && c.name === "MOVE") return bad(NEED.size);
      const by = [a ?? 40, b ?? (Number.isFinite(a) ? 0 : 40)];
      if (by.some((n) => Math.abs(n) > 10000)) return bad(NEED.size);
      const copy = c.name === "COPY";
      if (many) {
        const made = moved(things, by).map((q) => (copy ? { ...q, id: newId("t"), up: undefined } : q));
        const ids = new Set(things.map((q) => q.id));
        api.floorTo((f) => ({ ...f, things: copy ? [...f.things, ...made] : f.things.map((q) => (ids.has(q.id) ? made.find((m) => m.id === q.id) : q)) }));
        if (copy) api.select({ kind: "thing", id: made[0].id, ...(made.length > 1 && { ids: made.map((q) => q.id) }) });
      } else if (hole) {
        const p = inWall(floor.rooms, [hole.x + by[0], hole.z + by[1]], 200);
        if (!p) return bad(say("There is no wall there.", "لا يوجد جدار هناك."));
        const made = { ...hole, x: Math.round(p.x), z: Math.round(p.z), ...(copy && { id: newId("h") }) };
        api.floorTo((f) => ({ ...f, holes: copy ? [...f.holes, made] : f.holes.map((q) => (q.id === hole.id ? made : q)) }));
      } else {
        let id = room.id;
        api.floorTo((f) => {
          let from = f;
          let shift = by;
          if (copy) { const made = copyRoom(f, room.id); from = made.floor; const last = from.rooms.at(-1); id = last.id; shift = [room.points[0][0] + by[0] - last.points[0][0], room.points[0][1] + by[1] - last.points[0][1]]; if (!Number.isFinite(a)) shift = [0, 0]; }
          const r = from.rooms.find((q) => q.id === id);
          const own = (q) => (copy ? !f.holes.includes(q) && !f.things.includes(q) : inside([q.x, q.z], r.points) || r.points.some((p, i) => { const e = r.points[(i + 1) % r.points.length]; const long = Math.hypot(e[0] - p[0], e[1] - p[1]); return Math.abs((e[0] - p[0]) * (p[1] - q.z) - (p[0] - q.x) * (e[1] - p[1])) / long < 6 && Math.hypot(q.x - (p[0] + e[0]) / 2, q.z - (p[1] + e[1]) / 2) < long / 2 + 5; }));
          const put = (q) => (own(q) ? { ...q, x: q.x + shift[0], z: q.z + shift[1] } : q);
          return { ...from, rooms: from.rooms.map((q) => (q.id === id ? { ...q, points: q.points.map(([x, z]) => [x + shift[0], z + shift[1]]) } : q)), holes: from.holes.map(put), things: from.things.map(put) };
        });
      }
      return copy ? done("Copied.", "تم النسخ.") : done("Moved.", "تم التحريك.");
    }
    case "ARRAY": {
      if (!many) return bad(say("Choose furniture first.", "اختر قطعة أثاث أولاً."));
      const [count, gap] = [Math.round(a), b ?? 100];
      if (!(count > 1 && count <= 40) || !Number.isFinite(gap)) return bad(say("Write how many and how far apart, such as 4,120.", "اكتب العدد والمسافة مثل 4,120."));
      const made = Array.from({ length: count - 1 }, (_, i) => moved(things, [(i + 1) * gap, 0]).map((q) => ({ ...q, id: newId("t"), up: undefined }))).flat();
      api.floorTo((f) => ({ ...f, things: [...f.things, ...made] }));
      return done(`${count} in a row.`, `${count} في صف.`);
    }
    case "ROTATE": {
      const by = Number.isFinite(a) ? a : 90;
      if (many) { const ids = new Set(things.map((q) => q.id)); api.floorTo((f) => ({ ...f, things: f.things.map((q) => (ids.has(q.id) ? { ...q, turn: (((q.turn + by) % 360) + 360) % 360 } : q)) })); return done(`Turned ${by}°.`, `دُوّر ${by}°.`); }
      if (!room) return bad(NEED.any);
      const times = ((Math.round(by / 90) % 4) + 4) % 4;
      if (Math.abs(by % 90) > 0.1) return bad(say("Rooms turn by 90, 180 or 270.", "الغرف تُدوّر 90 أو 180 أو 270."));
      api.floorTo((f) => { let next = f; for (let i = 0; i < times; i += 1) next = turnRoom(next, room.id); return next; });
      return done(`Turned ${by}°.`, `دُوّر ${by}°.`);
    }
    case "MIRROR": if (room) { api.floorTo((f) => mirrorRoom(f, room.id)); return done("Mirrored.", "تم العكس."); } if (many) { api.mirror(); return done("Mirrored.", "تم العكس."); } return bad(NEED.any);
    case "SCALE": {
      const by = Number.isFinite(a) ? a : NaN;
      if (!(by > 0.1 && by < 10)) return bad(say("Write how many times, such as 1.2.", "اكتب عدد المرات مثل 1.2."));
      if (room) { api.floorTo((f) => growRoom(f, room.id, by)); return done("Done.", "تم."); }
      if (many) { api.grow(by); return done("Done.", "تم."); }
      return bad(NEED.any);
    }
    case "OFFSET": {
      if (!room) return bad(NEED.room);
      if (!Number.isFinite(a) || Math.abs(a) > 1000) return bad(say("Write how far, such as 30.", "اكتب المسافة مثل 30."));
      const [x0, z0, x1, z1] = spanOf(room.points);
      if (Math.min(x1 - x0, z1 - z0) + a * 2 < 60) return bad(say("The room would be too small.", "ستصبح الغرفة صغيرة جداً."));
      const [mx, mz] = heartOf(room.points);
      const out = ([x, z]) => [x + Math.sign(Math.round(x - mx)) * a, z + Math.sign(Math.round(z - mz)) * a];
      api.floorTo((f) => ({ ...f, rooms: f.rooms.map((r) => (r.id === room.id ? { ...r, points: r.points.map(out) } : r)), holes: f.holes.map((h) => { const p = inWall([room], [h.x, h.z], 12); if (!p) return h; const [u, v] = [Math.abs(h.x - x0) < 8 ? -1 : Math.abs(h.x - x1) < 8 ? 1 : 0, Math.abs(h.z - z0) < 8 ? -1 : Math.abs(h.z - z1) < 8 ? 1 : 0]; return { ...h, x: h.x + u * a, z: h.z + v * a }; }) }));
      return done("Done.", "تم.");
    }
    case "DIVIDE": {
      if (!room) return bad(NEED.room);
      const count = Math.round(a || 2);
      if (count < 2 || count > 10) return bad(say("Write a number from 2 to 10.", "اكتب رقماً من 2 إلى 10."));
      const [x0, z0, x1, z1] = spanOf(room.points);
      const next = splitRoom(floor, room.id, { axis: x1 - x0 >= z1 - z0 ? 0 : 1, count });
      const made = next?.floor || next;
      if (!made?.rooms) return bad(say("This room cannot be split this way.", "لا يمكن تقسيم هذه الغرفة بهذه الطريقة."));
      api.floorTo(() => made);
      return done(`Split into ${count}.`, `قُسمت إلى ${count}.`);
    }
    case "ERASE": if (nothing) return bad(NEED.any); api.remove(); return done("Removed. UNDO brings it back.", "تم الحذف. الأمر UNDO يعيده.");
    case "SELECT": {
      const found = floor.rooms.find((r) => r.name.some((n) => n.toLowerCase().includes(c.words)) || kindOf(c.words) === r.kind);
      if (!c.words || !found) return bad(say("No room with this name on this floor.", "لا توجد غرفة بهذا الاسم في هذا الطابق."));
      api.select({ kind: "room", id: found.id });
      return done(`${found.name[0]} is chosen.`, `تم اختيار ${found.name[1]}.`);
    }
    case "RENAME": if (!room) return bad(NEED.room); if (!c.rest) return bad(say("Write the new name too.", "اكتب الاسم الجديد أيضاً.")); { const name = c.rest.slice(0, 60); api.floorTo((f) => ({ ...f, rooms: f.rooms.map((r) => (r.id === room.id ? { ...r, name: [name, name] } : r)) })); return done(name, name); }
    case "HEIGHT": if (!good(a, 200, 700)) return bad(say("Write a height from 200 to 700 cm.", "اكتب ارتفاعاً من 200 إلى 700 سم.")); api.homeTo({ height: a }); return done(`Walls are ${a} cm high.`, `ارتفاع الجدران ${a} سم.`);
    case "DIST": {
      const [p, q] = c.list;
      if (p?.length !== 2 || q?.length !== 2) return bad(say("Write two points, such as 0,0 300,400.", "اكتب نقطتين مثل 0,0 300,400."));
      const to = c.away[1] ? [p[0] + q[0], p[1] + q[1]] : q;
      const n = Math.round(Math.hypot(to[0] - p[0], to[1] - p[1]) * 10) / 10;
      return done(`${n} cm`, `${n} سم`);
    }
    case "AREA": {
      const list = room ? [room] : floor.rooms;
      const m2 = Math.round(list.reduce((sum, r) => sum + areaOf(r.points), 0) / 100) / 100;
      const round = Math.round(list.reduce((sum, r) => sum + r.points.reduce((s, p, i) => { const e = r.points[(i + 1) % r.points.length]; return s + Math.hypot(e[0] - p[0], e[1] - p[1]); }, 0), 0)) / 100;
      return room ? done(`${m2} m², ${round} m round`, `${m2} م²، المحيط ${round} م`) : done(`${m2} m² in ${list.length} rooms`, `${m2} م² في ${list.length} غرف`);
    }
    case "LIST": {
      if (room) { const [x0, z0, x1, z1] = spanOf(room.points); return done(`${room.name[0]}: ${Math.round(x1 - x0)} × ${Math.round(z1 - z0)} cm, at ${Math.round(x0)},${Math.round(z0)}, ${room.points.length} corners`, `${room.name[1]}: ${Math.round(x1 - x0)} × ${Math.round(z1 - z0)} سم، عند ${Math.round(x0)},${Math.round(z0)}، ${room.points.length} زوايا`); }
      if (hole) return done(`${holeKind(hole.kind)[1][0]}: ${hole.w} × ${hole.h} cm, ${hole.y} cm above the floor`, `${holeKind(hole.kind)[1][1]}: ${hole.w} × ${hole.h} سم، ${hole.y} سم فوق الأرض`);
      if (many) return done(things.map((q) => `${q.name[0]} at ${Math.round(q.x)},${Math.round(q.z)}, turned ${Math.round(q.turn)}°`).slice(0, 4).join("; "), things.map((q) => `${q.name[1]} عند ${Math.round(q.x)},${Math.round(q.z)}`).slice(0, 4).join("؛ "));
      return bad(NEED.any);
    }
    case "GRID": if (!good(a, 1, 100)) return bad(say("Write a step from 1 to 100 cm.", "اكتب خطوة من 1 إلى 100 سم.")); api.set({ step: a }); return done(`Drawing in steps of ${a} cm.`, `الرسم بخطوات ${a} سم.`);
    case "ORTHO": { const on = c.words ? c.words === "on" : !api.ortho; api.set({ ortho: on }); return on ? done("Straight lines only.", "خطوط مستقيمة فقط.") : done("Lines go any way.", "الخطوط بأي اتجاه."); }
    case "LAYER": {
      const key = { dimensions: "sizes", dims: "sizes", dim: "sizes", names: "names", text: "names", furniture: "things", grid: "grid" }[c.words.split(" ")[0]];
      if (!key) return bad(say("Write dimensions, names, furniture or grid.", "اكتب dimensions أو names أو furniture أو grid."));
      const on = /\bon$/.test(c.words) || (!/\boff$/.test(c.words) && !api.layers[key]);
      api.set({ layers: { ...api.layers, [key]: on } });
      return on ? done("Shown.", "ظاهر.") : done("Hidden.", "مخفي.");
    }
    case "PLAN": api.view("plan"); return done("Plan", "المخطط");
    case "3D": api.view("3d"); return done("3D", "ثلاثي الأبعاد");
    case "WALK": api.view("walk"); return done("Walk with the arrows.", "امشِ بالأسهم.");
    case "UNDO": case "REDO": api.travel(c.name.toLowerCase()); return done("Done.", "تم.");
    default: api.dxf(); return done("The file is saved.", "تم حفظ الملف.");
  }
};
