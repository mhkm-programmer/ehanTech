import { useEffect, useState } from "react";
import { FaPlus, FaTrashAlt } from "react-icons/fa";
import { format } from "./calculators";
import QuotationButton from "./QuotationButton";
import { countedItem } from "./documents";
import { NumberField, TextField, WhatsappButton, plainButton, remember } from "./ui";
import { t } from "../i18n";

const M = ["m", "م"];
const M2 = ["m²", "م²"];
const QAR = ["QAR", "ر.ق"];

const newRoom = (id, name) => ({ id, name, l: "5", w: "4", h: "3", open: "4" });
const num = (v) => Math.max(parseFloat(v) || 0, 0);

const works = [
  { key: "floor", label: ["Flooring", "الأرضيات"], unit: M2, of: (r) => r.l * r.w },
  { key: "walls", label: ["Wall painting", "دهان الجدران"], unit: M2, of: (r) => Math.max(2 * (r.l + r.w) * r.h - r.open, 0) },
  { key: "ceiling", label: ["Ceiling", "الأسقف"], unit: M2, of: (r) => r.l * r.w },
  { key: "skirting", label: ["Skirting", "النعلات"], unit: M, of: (r) => 2 * (r.l + r.w) },
];

// Adds up a whole project, room by room. Kept in this browser between visits.
const RoomsPlanner = () => {
  const [{ rooms, rates }, setPlan] = useState(() =>
    remember.get("rooms", {
      rooms: [newRoom(1, t(["Living room", "غرفة المعيشة"])), newRoom(2, t(["Bedroom", "غرفة النوم"]))],
      rates: {},
    })
  );
  useEffect(() => remember.set("rooms", { rooms, rates }), [rooms, rates]);

  const setRooms = (change) => setPlan((p) => ({ ...p, rooms: change(p.rooms) }));
  const setRoom = (id, key, value) => setRooms((list) => list.map((r) => (r.id === id ? { ...r, [key]: value } : r)));
  const addRoom = () =>
    setRooms((list) => [...list, newRoom(Math.max(0, ...list.map((r) => r.id)) + 1, t([`Room ${list.length + 1}`, `غرفة ${list.length + 1}`]))]);

  const sizes = rooms.map((r) => ({ l: num(r.l), w: num(r.w), h: num(r.h), open: num(r.open) }));
  const totals = works.map((w) => {
    const qty = sizes.reduce((sum, r) => sum + w.of(r), 0);
    return { ...w, qty, cost: qty * num(rates[w.key]) };
  });
  const cost = totals.reduce((sum, w) => sum + w.cost, 0);

  const summary = [
    t(["Hello Ehan Tech, here is my project:", "مرحباً إيهان تيك، هذه تفاصيل مشروعي:"]),
    ...rooms.map((r) => `${r.name}: ${r.l} x ${r.w} x ${r.h} ${t(M)}`),
    "",
    ...totals.map((w) => `${t(w.label)}: ${format(w.qty, 1)} ${t(w.unit)}`),
    "",
    t(["Please send me a quote.", "أرجو إرسال عرض سعر."]),
  ].join("\n");

  return (
    <div className="border border-gray-200 rounded overflow-hidden bg-white">
      <div className="p-6 sm:p-8">
        <h3 className="text-xl font-semibold text-ink">{t(["Project calculator", "حاسبة المشروع"])}</h3>
        <p className="mt-2 text-gray-600">{t(["Add every room. The totals update as you type.", "أضف جميع الغرف وستتحدث المجاميع أثناء الكتابة."])}</p>
        <ul className="mt-6">
          {rooms.map((r) => (
            <li key={r.id} className="grid grid-cols-2 md:grid-cols-12 gap-4 items-end py-5 border-t border-gray-200">
              <div className="col-span-2 md:col-span-3">
                <TextField label={["Room", "الغرفة"]} value={r.name} onChange={(v) => setRoom(r.id, "name", v)} />
              </div>
              {[
                ["l", ["Length", "الطول"], M],
                ["w", ["Width", "العرض"], M],
                ["h", ["Height", "الارتفاع"], M],
                ["open", ["Openings", "الفتحات"], M2],
              ].map(([key, label, unit]) => (
                <div key={key} className="md:col-span-2">
                  <NumberField label={label} unit={unit} value={r[key]} onChange={(v) => setRoom(r.id, key, v)} />
                </div>
              ))}
              <button
                type="button"
                onClick={() => setRooms((list) => list.filter((x) => x.id !== r.id))}
                disabled={rooms.length === 1}
                aria-label={t([`Remove ${r.name}`, `حذف ${r.name}`])}
                className={`${plainButton} md:col-span-1`}
              >
                <FaTrashAlt size={14} />
              </button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={addRoom} className={`${plainButton} mt-2`}>
          <FaPlus size={12} /> {t(["Add a room", "أضف غرفة"])}
        </button>
      </div>

      <div className="bg-limestone p-6 sm:p-8">
        <h4 className="text-lg font-semibold text-ink">{t(["Project totals", "مجاميع المشروع"])}</h4>
        <ul className="mt-4">
          {totals.map((w) => (
            <li key={w.key} className="grid grid-cols-2 sm:grid-cols-4 gap-4 items-center py-4 border-t border-gray-300">
              <span className="font-medium text-ink">{t(w.label)}</span>
              <span className="text-lg font-bold text-maroon">
                <bdi dir="ltr">{format(w.qty, 1)}</bdi> {t(w.unit)}
              </span>
              <NumberField
                label={[`Price per ${w.unit[0]}`, `السعر لكل ${w.unit[1]}`]}
                unit={QAR}
                value={rates[w.key] || ""}
                onChange={(v) => setPlan((p) => ({ ...p, rates: { ...p.rates, [w.key]: v } }))}
              />
              <span className="font-semibold text-ink sm:text-end">
                {w.cost > 0 && <><bdi dir="ltr">{format(w.cost)}</bdi> {t(QAR)}</>}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-2 pt-5 border-t-2 border-maroon flex flex-wrap items-center justify-between gap-5" aria-live="polite">
          <p className="text-xl font-bold text-ink">
            {cost > 0 ? (
              <>{t(["Estimated cost", "التكلفة التقديرية"])}: <span className="text-maroon"><bdi dir="ltr">{format(cost)}</bdi> {t(QAR)}</span></>
            ) : (
              <span className="text-base font-normal text-gray-600">{t(["Enter prices to see a total, or ask us for them.", "أدخل الأسعار لعرض المجموع أو اطلبها منا."])}</span>
            )}
          </p>
          <div className="flex flex-wrap gap-3">
            <QuotationButton items={() => totals.filter((w) => w.qty > 0).map((w) => countedItem(t(w.label), w.qty, w.unit))} />
            <WhatsappButton text={summary}>{t(["Ask for a quote", "اطلب عرض سعر"])}</WhatsappButton>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoomsPlanner;
