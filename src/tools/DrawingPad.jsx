import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaDownload, FaEraser, FaFont, FaPencilAlt, FaPlus, FaRegSquare, FaSlash, FaUndo, FaDoorOpen } from "react-icons/fa";
import { format } from "./calculators";
import { NumberField, SelectField, TextField, WhatsappButton, download, plainButton, primaryButton, remember, toBlob } from "./ui";
import { isArabic, t } from "../i18n";

const W = 1200;
const H = 800;
const M = ["m", "م"];
const M2 = ["m²", "م²"];

const tools = [
  ["room", ["Room", "غرفة"], FaRegSquare],
  ["wall", ["Wall", "جدار"], FaSlash],
  ["door", ["Door", "باب"], FaDoorOpen],
  ["pen", ["Pen", "قلم"], FaPencilAlt],
  ["text", ["Text", "نص"], FaFont],
  ["erase", ["Eraser", "ممحاة"], FaEraser],
];
const colors = [["#1F1D24", ["Black", "أسود"]], ["#8A1538", ["Maroon", "عنابي"]], ["#14627A", ["Blue", "أزرق"]], ["#3F6B3A", ["Green", "أخضر"]]];
const sheets = ["6", "12", "24", "48"].map((n) => [n, [`${n} m wide`, `عرض ${n} م`]]);

const lengthOf = (s) => Math.hypot(s.x2 - s.x1, s.y2 - s.y1);
const boxOf = (s) => ({ x: Math.min(s.x1, s.x2), y: Math.min(s.y1, s.y2), w: Math.abs(s.x2 - s.x1), h: Math.abs(s.y2 - s.y1) });

// Shapes are kept in metres and drawn at `k` pixels per metre.
const Shape = ({ s, k, erasing, onErase }) => {
  const hit = erasing ? { onPointerDown: onErase, style: { cursor: "pointer" } } : {};
  const label = { fontSize: 20, fill: s.color, textAnchor: "middle", stroke: "#fff", strokeWidth: 5, paintOrder: "stroke", fontFamily: "Readex Pro, sans-serif" };
  const name = `${format(lengthOf(s), 2)} ${t(M)}`;
  const mid = [((s.x1 + s.x2) / 2) * k, ((s.y1 + s.y2) / 2) * k];
  if (s.type === "room") {
    const b = boxOf(s);
    return (
      <g {...hit}>
        <rect x={b.x * k} y={b.y * k} width={b.w * k} height={b.h * k} fill={s.color} fillOpacity="0.07" stroke={s.color} strokeWidth="8" />
        <text {...label} fontWeight="600" x={mid[0]} y={mid[1] - 4}>{s.text}</text>
        <text {...label} x={mid[0]} y={mid[1] + 22}>{`${format(b.w * b.h, 2)} ${t(M2)}`}</text>
        <text {...label} fontSize="17" x={mid[0]} y={b.y * k - 10}>{`${format(b.w, 2)} ${t(M)}`}</text>
        <text {...label} fontSize="17" transform={`translate(${b.x * k - 10} ${mid[1]}) rotate(-90)`}>{`${format(b.h, 2)} ${t(M)}`}</text>
      </g>
    );
  }
  if (s.type === "wall")
    return (
      <g {...hit}>
        <line x1={s.x1 * k} y1={s.y1 * k} x2={s.x2 * k} y2={s.y2 * k} stroke="transparent" strokeWidth="28" />
        <line x1={s.x1 * k} y1={s.y1 * k} x2={s.x2 * k} y2={s.y2 * k} stroke={s.color} strokeWidth="8" strokeLinecap="square" />
        <text {...label} x={mid[0]} y={mid[1] - 12}>{name}</text>
      </g>
    );
  if (s.type === "door") {
    // The opening, then the leaf standing open with its swing.
    const r = lengthOf(s) * k;
    const angle = (Math.atan2(s.y2 - s.y1, s.x2 - s.x1) * 180) / Math.PI;
    return (
      <g {...hit} transform={`translate(${s.x1 * k} ${s.y1 * k}) rotate(${angle})`}>
        <rect x="0" y={-r} width={r} height={r} fill="transparent" />
        <line x1="0" y1="0" x2={r} y2="0" stroke="#fff" strokeWidth="10" />
        <line x1="0" y1="0" x2="0" y2={-r} stroke={s.color} strokeWidth="4" />
        <path d={`M0 ${-r} A${r} ${r} 0 0 1 ${r} 0`} fill="none" stroke={s.color} strokeWidth="2" strokeDasharray="6 5" />
      </g>
    );
  }
  if (s.type === "text") return <text {...hit} {...label} fontSize="24" fontWeight="600" x={s.x1 * k} y={s.y1 * k}>{s.text}</text>;
  const points = s.points.map(([x, y]) => `${x * k},${y * k}`).join(" ");
  return (
    <g {...hit}>
      <polyline points={points} fill="none" stroke="transparent" strokeWidth="26" />
      <polyline points={points} fill="none" stroke={s.color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

const DrawingPad = () => {
  const navigate = useNavigate();
  const [{ shapes, sheet }, setPlan] = useState(() => remember.get("drawing", { shapes: [], sheet: "12" }));
  const [history, setHistory] = useState([]);
  const [tool, setTool] = useState("room");
  const [color, setColor] = useState(colors[0][0]);
  const [draft, setDraft] = useState(null);
  const [words, setWords] = useState("");
  const [room, setRoom] = useState({ l: "5", w: "4" });
  const svgRef = useRef(null);
  useEffect(() => remember.set("drawing", { shapes, sheet }), [shapes, sheet]);

  const k = W / Number(sheet);
  const snapStep = Number(sheet) > 24 ? 0.5 : Number(sheet) > 12 ? 0.25 : 0.1;
  const change = (next) => {
    setHistory((list) => [...list.slice(-49), shapes]);
    setPlan((p) => ({ ...p, shapes: next }));
  };
  const add = (shape) => change([...shapes, { ...shape, color, id: Math.max(0, ...shapes.map((s) => s.id)) + 1 }]);
  const roomName = () => words.trim() || t([`Room ${shapes.filter((s) => s.type === "room").length + 1}`, `غرفة ${shapes.filter((s) => s.type === "room").length + 1}`]);

  const pointAt = (e, free) => {
    const box = svgRef.current.getBoundingClientRect();
    const snap = (n) => (free ? n : Math.round(n / snapStep) * snapStep);
    const x = Math.min(Math.max((e.clientX - box.left) / box.width, 0), 1) * Number(sheet);
    const y = (Math.min(Math.max((e.clientY - box.top) / box.height, 0), 1) * H) / k;
    return [snap(x), snap(y)].map((n) => Number(n.toFixed(3)));
  };
  const start = (e) => {
    if (tool === "erase" || e.button) return;
    const [x, y] = pointAt(e, tool === "pen");
    if (tool === "text") {
      if (words.trim()) add({ type: "text", x1: x, y1: y, text: words.trim() });
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraft(tool === "pen" ? { type: "pen", points: [[x, y]] } : { type: tool, x1: x, y1: y, x2: x, y2: y, text: tool === "room" ? roomName() : "" });
  };
  const move = (e) => {
    if (!draft) return;
    const [x, y] = pointAt(e, draft.type === "pen");
    if (draft.type === "pen") return setDraft((d) => ({ ...d, points: [...d.points, [x, y]] }));
    let [x2, y2] = [x, y];
    if (draft.type !== "room") {
      // Walls and doors straighten when they are nearly level or upright.
      const [dx, dy] = [Math.abs(x - draft.x1), Math.abs(y - draft.y1)];
      if (dy < dx * 0.14) y2 = draft.y1;
      if (dx < dy * 0.14) x2 = draft.x1;
    }
    setDraft((d) => ({ ...d, x2, y2 }));
  };
  const finish = () => {
    if (!draft) return;
    const b = draft.type === "room" ? boxOf(draft) : null;
    const big = draft.type === "pen" ? draft.points.length > 1 : b ? b.w > 0.2 && b.h > 0.2 : lengthOf(draft) > 0.2;
    if (big) {
      add(draft);
      if (draft.type === "room") setWords("");
    }
    setDraft(null);
  };

  const [rl, rw] = [parseFloat(room.l), parseFloat(room.w)];
  const tall = H / k;
  const fits = rl > 0 && rw > 0 && rl <= Number(sheet) && rw <= tall;
  const addRoom = () => {
    // First free place on the sheet, row by row; the corner when it is full.
    const taken = shapes.filter((s) => s.type === "room").map(boxOf);
    const free = (x, y) => taken.every((b) => x + rl <= b.x + 0.01 || x >= b.x + b.w - 0.01 || y + rw <= b.y + 0.01 || y >= b.y + b.h - 0.01);
    let at = [0, 0];
    search: for (let y = Math.min(0.5, tall - rw); y + rw <= tall + 0.01; y += 0.25)
      for (let x = Math.min(0.5, Number(sheet) - rl); x + rl <= Number(sheet) + 0.01; x += 0.25)
        if (free(x, y)) { at = [x, y]; break search; }
    add({ type: "room", x1: at[0], y1: at[1], x2: at[0] + rl, y2: at[1] + rw, text: roomName() });
    setWords("");
  };

  const rooms = shapes.filter((s) => s.type === "room").map((s) => ({ ...s, ...boxOf(s) }));
  const area = rooms.reduce((sum, r) => sum + r.w * r.h, 0);
  const walls = shapes.filter((s) => s.type === "wall").reduce((sum, s) => sum + lengthOf(s), 0) + rooms.reduce((sum, r) => sum + 2 * (r.w + r.h), 0);

  const save = async () => {
    const copy = svgRef.current.cloneNode(true);
    copy.setAttribute("width", W);
    copy.setAttribute("height", H);
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: "image/svg+xml" }));
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = W * 2;
    canvas.height = H * 2;
    canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    download(await toBlob(canvas), "ehan-tech-floor-plan.png");
  };
  const toCalculator = () => {
    const old = remember.get("rooms", {});
    remember.set("rooms", {
      rates: old.rates || {},
      rooms: rooms.map((r, i) => ({ id: i + 1, name: r.text, l: String(Number(r.w.toFixed(2))), w: String(Number(r.h.toFixed(2))), h: "3", open: "4" })),
    });
    navigate("/material-calculator-qatar");
  };
  const message = [
    t(["Hello Ehan Tech, I drew a plan on your website:", "مرحباً إيهان تيك، رسمت مخططاً في موقعكم:"]),
    ...rooms.map((r) => `${r.text}: ${format(r.w, 2)} x ${format(r.h, 2)} ${t(M)}`),
    `${t(["Total area", "المساحة الكلية"])}: ${format(area, 1)} ${t(M2)}`,
    "",
    t(["I will attach the picture.", "سأرفق الصورة."]),
  ].join("\n");

  return (
    <div className="border border-gray-200 rounded bg-white overflow-hidden">
      <div className="p-4 sm:p-5 flex flex-wrap items-end gap-3 border-b border-gray-200">
        <div role="group" aria-label={t(["Drawing tools", "أدوات الرسم"])} className="flex flex-wrap gap-2">
          {tools.map(([key, label, Icon]) => (
            <button key={key} type="button" aria-pressed={tool === key} onClick={() => setTool(key)} className={`${plainButton} !px-3 ${tool === key ? "!bg-maroon !border-maroon !text-white" : ""}`}>
              <Icon size={14} aria-hidden="true" /> {t(label)}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          {colors.map(([value, label]) => (
            <button key={value} type="button" title={t(label)} aria-label={t(label)} aria-pressed={color === value} onClick={() => setColor(value)} className={`w-10 h-10 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon ${color === value ? "ring-2 ring-offset-2 ring-maroon" : ""}`} style={{ backgroundColor: value }} />
          ))}
        </div>
        <button type="button" disabled={!history.length} onClick={() => { setPlan((p) => ({ ...p, shapes: history[history.length - 1] })); setHistory((list) => list.slice(0, -1)); }} className={`${plainButton} !px-3`}>
          <FaUndo size={13} aria-hidden="true" /> {t(["Undo", "تراجع"])}
        </button>
        <button type="button" disabled={!shapes.length} onClick={() => change([])} className={`${plainButton} !px-3`}>{t(["Clear", "مسح الكل"])}</button>
      </div>

      <div className="grid lg:grid-cols-12">
        <div className="lg:col-span-9 min-w-0 bg-limestone p-3 sm:p-5">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} ${H}`}
            direction={isArabic ? "rtl" : "ltr"}
            role="img"
            aria-label={t([`Floor plan with ${rooms.length} rooms`, `مخطط يحتوي على ${rooms.length} غرف`])}
            className="block w-full h-auto bg-white touch-none select-none cursor-crosshair"
            onPointerDown={start}
            onPointerMove={move}
            onPointerUp={finish}
            onPointerCancel={() => setDraft(null)}
          >
            <rect width={W} height={H} fill="#fff" />
            {Array.from({ length: Math.floor(Number(sheet) * 2) + 1 }, (_, i) => (
              <line key={`x${i}`} x1={(i * k) / 2} x2={(i * k) / 2} y1="0" y2={H} stroke={i % 2 ? "#EEF0F2" : "#D5DADF"} strokeWidth="1.5" />
            ))}
            {Array.from({ length: Math.floor(tall * 2) + 1 }, (_, i) => (
              <line key={`y${i}`} y1={(i * k) / 2} y2={(i * k) / 2} x1="0" x2={W} stroke={i % 2 ? "#EEF0F2" : "#D5DADF"} strokeWidth="1.5" />
            ))}
            {shapes.map((s) => (
              <Shape key={s.id} s={s} k={k} erasing={tool === "erase"} onErase={() => change(shapes.filter((x) => x.id !== s.id))} />
            ))}
            {draft && <Shape s={{ ...draft, color }} k={k} />}
          </svg>
          <p className="mt-3 text-sm text-gray-600">
            {t(["Each dark square is 1 metre. Your drawing is kept in this browser.", "كل مربع داكن يساوي متراً واحداً. يُحفظ الرسم في هذا المتصفح."])}
          </p>
        </div>

        <div className="lg:col-span-3 p-5 space-y-5 min-w-0">
          <TextField label={["Room name or text", "اسم الغرفة أو النص"]} value={words} maxLength={30} onChange={setWords} />
          {tool === "text" && <p className="text-sm text-gray-600">{t(["Type the text here, then press on the drawing to place it.", "اكتب النص هنا ثم اضغط على الرسم لوضعه."])}</p>}
          <div className="grid grid-cols-2 gap-3">
            <NumberField label={["Length", "الطول"]} unit={M} value={room.l} onChange={(v) => setRoom((r) => ({ ...r, l: v }))} />
            <NumberField label={["Width", "العرض"]} unit={M} value={room.w} onChange={(v) => setRoom((r) => ({ ...r, w: v }))} />
          </div>
          <button type="button" onClick={addRoom} disabled={!fits} className={`${plainButton} w-full`}>
            <FaPlus size={12} aria-hidden="true" /> {t(["Add room by size", "أضف غرفة بالمقاس"])}
          </button>
          {!fits && <p className="text-sm text-red-700">{t([`The room must fit on the sheet, ${sheet} x ${format(tall, 0)} m.`, `يجب أن تناسب الغرفة الورقة بمقاس ${sheet} × ${format(tall, 0)} م.`])}</p>}
          <SelectField label={["Sheet size", "حجم الورقة"]} value={sheet} options={sheets} onChange={(v) => setPlan((p) => ({ ...p, sheet: v }))} />
          <dl aria-live="polite">
            {[[["Rooms", "الغرف"], rooms.length, ""], [["Floor area", "مساحة الأرضية"], format(area, 1), t(M2)], [["Wall length", "طول الجدران"], format(walls, 1), t(M)]].map(([label, value, unit]) => (
              <div key={label[0]} className="flex justify-between gap-3 py-2 border-t border-gray-200">
                <dt className="text-gray-600">{t(label)}</dt>
                <dd className="font-semibold text-maroon"><bdi dir="ltr">{value}</bdi> {unit}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-col gap-3">
            <button type="button" onClick={save} disabled={!shapes.length} className={primaryButton}>
              <FaDownload size={14} aria-hidden="true" /> {t(["Save the picture", "حفظ الصورة"])}
            </button>
            <button type="button" onClick={toCalculator} disabled={!rooms.length} className={plainButton}>{t(["Calculate materials", "احسب المواد"])}</button>
            <WhatsappButton text={message} className={plainButton}>{t(["Ask for a quote", "اطلب عرض سعر"])}</WhatsappButton>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DrawingPad;
