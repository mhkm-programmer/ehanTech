import { useEffect, useMemo, useRef, useState } from "react";
import { FaCheck, FaDownload, FaLocationArrow, FaMapMarkerAlt, FaPlus, FaRedo, FaTimes } from "react-icons/fa";
import { MAP, areas, fromMap, inQatar, kinds, land, places } from "../data/qatarMap";
import { regions } from "../data/qatarRegions";
import { DOHA, PIN, colorOf, colouring, drawVisitMap, emptyMap, groupOf, legendOf, markOf, markedPlaces, marks, openMap, packMap, placesIn, sizes } from "./visitMap";
import { ShareButton, TextField, download, plainButton, primaryButton, remember, toBlob } from "./ui";
import { tab } from "./textUi";
import ShareLinks from "./shareLinks";
import { t } from "../i18n";

const views = [
  ["all", ["All Qatar", "كل قطر"], [0, 0, MAP.w, MAP.h]],
  ["doha", ["Doha and Lusail", "الدوحة ولوسيل"], DOHA],
  ["centre", ["Central Doha", "وسط الدوحة"], [708, 888, 78, 82]],
  ["north", ["North", "الشمال"], [280, 20, 600, 560]],
  ["west", ["West", "الغرب"], [30, 560, 520, 480]],
  ["south", ["South", "الجنوب"], [60, 1020, 820, 740]],
];
const google = (p) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.own === undefined ? `${p.name[0]}, Qatar` : `${p.lat},${p.lon}`)}`;

const QatarMap = () => {
  const shared = useMemo(() => { const text = new URLSearchParams(window.location.search).get("map"); return text ? openMap(text) : null; }, []);
  const [guest, setGuest] = useState(!!shared);
  const [mine, setMine] = useState(() => { const kept = remember.get("visit-map", null); return { ...emptyMap(), ...(kept && { by: "plan", ...kept }) }; });
  const map = guest ? shared : mine;
  const [view, setView] = useState("all");
  const [adding, setAdding] = useState(false); // the next tap puts a place of their own
  const [chosen, setChosen] = useState(null);
  const [brush, setBrush] = useState("b"); // only for "My plan"
  const [find, setFind] = useState("");
  const [kind, setKind] = useState("");
  const [size, setSize] = useState("square");
  const [picture, setPicture] = useState(null);
  const [note, setNote] = useState("");
  const svg = useRef(null);

  const change = (next) => setMine((m) => { const made = typeof next === "function" ? next(m) : { ...m, ...next }; remember.set("visit-map", made); return made; });
  const [vx, vy, vw, vh] = views.find((v) => v[0] === view)[2];
  const dot = vw / 62;
  const all = markedPlaces(map), count = Object.keys(map.places).length, legend = legendOf(map);

  const toggle = (key) => change((m) => { const next = { ...m.places }; if (next[key] && (m.by !== "plan" || next[key] === brush)) delete next[key]; else next[key] = brush; return { ...m, places: next }; });
  /** Chooses a whole group, or clears it when all of it is chosen already. */
  const toggleAll = (keys) => change((m) => { const full = keys.every((k) => m.places[k]), next = { ...m.places }; for (const k of keys) if (full) delete next[k]; else next[k] ||= brush; return { ...m, places: next }; });
  const tap = (key) => { if (!guest) toggle(key); setChosen(key); };
  const setOwn = (i, part) => change((m) => ({ ...m, own: part ? m.own.map((o, j) => (j === i ? { ...o, ...part } : o)) : m.own.filter((_, j) => j !== i) }));
  const addOwn = (lat, lon) => { change((m) => ({ ...m, own: [...m.own, { name: t(["My place", "مكاني"]), lat, lon, mark: brush }] })); setChosen(`own${mine.own.length}`); setAdding(false); setNote(""); };

  const tapMap = (e) => {
    if (!adding || guest) return;
    const p = svg.current.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
    const at = p.matrixTransform(svg.current.getScreenCTM().inverse()), [lon, lat] = fromMap(at.x, at.y);
    addOwn(lat, lon);
  };
  const here = () => {
    if (!navigator.geolocation) return setNote(t(["This browser cannot give your location.", "هذا المتصفح لا يحدد موقعك."]));
    setNote(t(["Finding you…", "جارٍ تحديد موقعك…"]));
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => (inQatar(coords.longitude, coords.latitude) ? addOwn(coords.latitude, coords.longitude) : setNote(t(["You are outside this map of Qatar.", "أنت خارج خريطة قطر."]))),
      () => setNote(t(["Location is switched off for this site. Tap the map instead.", "الموقع غير مفعّل لهذا الموقع. اضغط على الخريطة بدلاً من ذلك."])),
    );
  };

  useEffect(() => {
    let live = true;
    const wait = setTimeout(() => drawVisitMap(map, size).then((c) => toBlob(c, "image/png")).then((blob) => { if (live) setPicture((old) => { if (old) URL.revokeObjectURL(old.url); return { blob, url: URL.createObjectURL(blob) }; }); }), 350);
    return () => { live = false; clearTimeout(wait); };
  }, [map, size]);

  const link = `${window.location.origin}${window.location.pathname}?map=${packMap(map)}`;
  const words = map.title || t(["My map of Qatar: the places I have visited", "خريطتي في قطر: الأماكن التي زرتها"]);
  const typed = find.trim().toLowerCase();
  const list = places.filter((p) => (!kind || p.kind === kind) && (!typed || p.name.some((n) => n.toLowerCase().includes(typed))));
  const isOwn = chosen?.startsWith("own"), ownAt = isOwn ? +chosen.slice(3) : -1;
  const now = !chosen ? null : isOwn ? all.find((p) => p.id === chosen) : places.find((p) => p.key === chosen);
  const Group = ({ color, label, keys, onPick, on }) => {
    const done = keys.filter((k) => map.places[k]).length, full = done === keys.length;
    return (
      <button type="button" aria-pressed={full} onClick={onPick} style={full ? { background: color, borderColor: color } : { borderColor: on ? color : undefined }} className={`min-h-[52px] px-3 py-2 flex items-center gap-2.5 rounded-md border-2 text-start text-[15px] font-semibold leading-tight ${full ? "text-white" : "border-gray-300 text-ink hover:border-ink"}`}>
        <span aria-hidden="true" className="w-6 h-6 shrink-0 rounded grid place-items-center border-2 border-white" style={{ background: color }}>{full && <FaCheck size={11} />}</span>
        <span className="flex-1">{t(label)}</span><span dir="ltr" className={`text-xs font-medium ${full ? "" : "text-gray-600"}`}>{done}/{keys.length}</span>
      </button>
    );
  };
  const shade = (key) => (map.by === "plan" ? "#5C5764" : colorOf(map, placesIn(key)[0]));

  return (
    <div>
      {guest && (
        <div className="mb-6 p-4 rounded-md bg-maroon text-white flex flex-wrap items-center justify-between gap-4">
          <p className="text-lg font-semibold"><bdi>{map.name || t(["A friend", "صديق"])}</bdi> {t(["shared this map with you", "شارك معك هذه الخريطة"])}</p>
          <button type="button" onClick={() => { setGuest(false); setChosen(null); window.history.replaceState(null, "", window.location.pathname); }} className="min-h-[44px] px-5 rounded-md bg-white text-maroon font-semibold hover:bg-limestone">{t(["Make my own map", "أصنع خريطتي"])}</button>
        </div>
      )}
      <div className="grid lg:grid-cols-12 gap-6 lg:gap-10">
        <div className="min-w-0 lg:col-span-6 lg:sticky lg:top-24 self-start">
          <div className="flex gap-2 mb-3 overflow-x-auto no-scrollbar" role="group" aria-label={t(["Part of the map", "جزء الخريطة"])}>
            {views.map(([key, label]) => <button key={key} type="button" aria-pressed={view === key} onClick={() => setView(key)} className={`${tab(view === key)} shrink-0`}>{t(label)}</button>)}
          </div>
          <svg ref={svg} viewBox={`${vx} ${vy} ${vw} ${vh}`} onClick={tapMap} role="group" aria-label={t(["Map of Qatar", "خريطة قطر"])} className={`w-full h-[min(62vh,44rem)] rounded-lg bg-[#D5E4EA] ${adding ? "cursor-crosshair" : ""}`}>
            <path d={land} fill="#F3EBDC" />
            {places.map((p) => {
              const on = map.places[p.key], fill = on ? colorOf(map, p.key) : "#F3EBDC";
              return (
                <path key={p.key} d={regions[p.key][1]} fill={fill} stroke={on ? fill : "#E4D8C2"} strokeWidth={dot * 0.05} style={{ transition: "fill .25s" }} className={adding ? "" : "cursor-pointer hover:opacity-80"} onClick={() => { if (!adding) tap(p.key); }}>
                  <title>{t(p.name)}</title>
                </path>
              );
            })}
            <g pointerEvents="none" fill="none" strokeLinejoin="round">
              {places.filter((p) => map.places[p.key]).map((p) => <path key={p.key} d={regions[p.key][1]} stroke="#fff" strokeOpacity=".7" strokeWidth={dot * 0.09} />)}
              {areas.map(([key, , d]) => <path key={key} d={d} stroke="#B9A98C" strokeWidth={dot * 0.12} />)}
              {chosen && regions[chosen] && <path d={regions[chosen][1]} stroke="#1F1D24" strokeWidth={dot * 0.3} />}
            </g>
            {all.filter((p) => p.own !== undefined).map((p) => (
              <g key={p.id} className="cursor-pointer" transform={`translate(${p.at[0]} ${p.at[1]}) scale(${dot * 1.3})`} onClick={(e) => { e.stopPropagation(); if (!adding) setChosen(p.id); }}>
                <path d={PIN} fill={groupOf(map, p).color} stroke="#fff" strokeWidth=".25" />
                <title>{t(p.name)}</title>
              </g>
            ))}
            {now && (() => { const [x, y] = now.at, label = t(now.name), wide = Math.min(vw * 0.9, label.length * dot * 1.35 + dot * 2), left = Math.max(vx + dot, Math.min(vx + vw - wide - dot, x - wide / 2)), up = y - vy > dot * 7 ? y - dot * (isOwn ? 6.6 : 4.4) : y + dot * 1.8; return (
              <g pointerEvents="none"><rect x={left} y={up} width={wide} height={dot * 3} rx={dot * 0.6} fill="#1F1D24" /><text x={left + wide / 2} y={up + dot * 2.05} textAnchor="middle" fontSize={dot * 1.75} fill="#fff" textLength={label.length * dot * 1.35 + dot * 2 > vw * 0.9 ? wide - dot : undefined} lengthAdjust="spacingAndGlyphs">{label}</text></g>); })()}
          </svg>
          <p aria-live="polite" className="mt-3 text-lg font-semibold text-ink">{count === places.length ? t(["All of Qatar is full of colour", "امتلأت قطر كلها بالألوان"]) : t([`${count} of ${places.length} places chosen`, `اخترت ${count} من ${places.length} مكاناً`])}</p>
          {legend.length > 0 && <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-gray-800">{legend.map((g) => <li key={g.key} className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="w-4 h-4 rounded-sm" style={{ background: g.color }} /> {t(g.label)} <span className="text-gray-600">{g.count}</span></li>)}</ul>}
          <p className="mt-2 text-xs text-gray-600">{t(["Map © OpenStreetMap contributors, simplified for fun, not for legal use. Borders are approximate.", "الخريطة © مساهمو OpenStreetMap، مبسطة وليست للاستخدام الرسمي. الحدود تقريبية."])}</p>
        </div>

        <div className="min-w-0 lg:col-span-6 space-y-7">
          {now && (
            <div className="p-4 rounded-md border-2 border-ink">
              <div className="flex items-start justify-between gap-3">
                <div><h3 className="text-xl font-bold text-ink">{t(now.name)}</h3>{!isOwn && <p className="text-gray-600">{t(kinds[now.kind])}, {t(areas.find((a) => a[0] === regions[now.key][0])[1])}</p>}</div>
                <button type="button" onClick={() => setChosen(null)} aria-label={t(["Close", "إغلاق"])} className="w-11 h-11 -mt-2 -me-2 grid place-items-center text-gray-600 hover:text-maroon"><FaTimes aria-hidden="true" /></button>
              </div>
              {!guest && isOwn && <div className="mt-2"><TextField label={["Name of the place", "اسم المكان"]} value={mine.own[ownAt]?.name || ""} maxLength={40} onChange={(name) => setOwn(ownAt, { name })} /></div>}
              <div className="mt-3 flex flex-wrap gap-2">
                {!guest && !isOwn && <button type="button" onClick={() => toggle(chosen)} className={map.places[chosen] ? plainButton : primaryButton}>{map.places[chosen] ? t(["Take it off", "إزالة"]) : t(["Choose it", "اختره"])}</button>}
                {!guest && isOwn && <button type="button" onClick={() => { setChosen(null); setOwn(ownAt); }} className={plainButton}>{t(["Remove", "إزالة"])}</button>}
                <a href={google(now)} target="_blank" rel="noopener noreferrer" className={plainButton}><FaMapMarkerAlt size={14} aria-hidden="true" /> {t(["How to get there", "كيف أصل"])}</a>
              </div>
            </div>
          )}

          {guest ? (
            <ul className="divide-y divide-gray-200 border-y border-gray-200">
              {all.map((p) => <li key={p.id}><button type="button" onClick={() => setChosen(p.id)} className="w-full min-h-[48px] flex items-center gap-3 text-start hover:text-maroon"><span aria-hidden="true" className="w-4 h-4 rounded-sm shrink-0" style={{ background: groupOf(map, p).color }} /><span className="flex-1 font-medium">{t(p.name)}</span><span className="text-sm text-gray-600">{t(groupOf(map, p).label)}</span></button></li>)}
            </ul>
          ) : (
            <>
              <section aria-labelledby="by-kind">
                <h3 id="by-kind" className="text-xl font-bold text-ink">{t(["Choose by type of place", "اختر حسب نوع المكان"])}</h3>
                <p className="mt-1 text-gray-700">{t(["Each type brings its own colour. Tap one to fill the map, or tap single places on the map.", "لكل نوع لونه الخاص. اضغط على نوع لتلوين الخريطة، أو اضغط على الأماكن في الخريطة."])}</p>
                <div className="mt-3 grid grid-cols-2 xl:grid-cols-3 gap-2">
                  {Object.entries(kinds).map(([key, label]) => { const keys = places.filter((p) => p.kind === key).map((p) => p.key); return <Group key={key} label={label} keys={keys} on={kind === key} color={groupOf({ ...map, by: "kind" }, { kind: key }).color} onPick={() => { toggleAll(keys); setKind(key); }} />; })}
                </div>
              </section>
              <section aria-labelledby="by-area">
                <h3 id="by-area" className="text-xl font-bold text-ink">{t(["Or by area", "أو حسب المنطقة"])}</h3>
                <div className="mt-3 grid grid-cols-2 xl:grid-cols-3 gap-2">
                  {areas.map(([key, name]) => <Group key={key} label={name} keys={placesIn(key)} color={map.by === "town" ? shade(key) : "#5C5764"} onPick={() => toggleAll(placesIn(key))} />)}
                  <button type="button" onClick={() => toggleAll(placesIn())} className={`${primaryButton} min-h-[52px]`}>{t(["All of Qatar", "قطر كلها"])}</button>
                </div>
              </section>
              <section aria-labelledby="by-colour">
                <h3 id="by-colour" className="text-xl font-bold text-ink">{t(["What the colours show", "معنى الألوان"])}</h3>
                <div role="group" aria-labelledby="by-colour" className="mt-3 flex flex-wrap gap-2">{colouring.map(([key, label]) => <button key={key} type="button" aria-pressed={map.by === key} onClick={() => change({ by: key })} className={tab(map.by === key)}>{t(label)}</button>)}</div>
                {map.by === "plan" && (
                  <div role="group" aria-label={t(["Colour", "اللون"])} className="mt-3 grid grid-cols-2 gap-2">
                    {marks.map(({ key }) => { const k = markOf(map, key), on = brush === key; return <button key={key} type="button" aria-pressed={on} onClick={() => setBrush(key)} style={on ? { background: k.color, borderColor: k.color } : undefined} className={`min-h-[48px] px-3 flex items-center gap-2.5 rounded-md border-2 text-start font-semibold ${on ? "text-white" : "border-gray-300 text-ink hover:border-ink"}`}><span aria-hidden="true" className="w-5 h-5 shrink-0 rounded border-2 border-white" style={{ background: k.color }} /> {t(k.label)}</button>; })}
                  </div>
                )}
                {legend.length > 0 && (
                  <details className="mt-3">
                    <summary className="min-h-[44px] flex items-center cursor-pointer font-semibold text-maroon">{t(["Change the colours", "غيّر الألوان"])}</summary>
                    <ul className="mt-2 flex flex-wrap gap-3">{legend.map((g) => <li key={g.key}><label className="inline-flex items-center gap-2 text-sm font-medium text-gray-800"><input type="color" value={g.color} onChange={(e) => change((m) => ({ ...m, colors: { ...m.colors, [g.key]: e.target.value } }))} className="w-11 h-11 rounded cursor-pointer" /> {t(g.label)}</label></li>)}</ul>
                  </details>
                )}
              </section>
              <section aria-labelledby="one-place">
                <h3 id="one-place" className="text-xl font-bold text-ink">{t(["Or one place at a time", "أو مكاناً تلو الآخر"])}</h3>
                <div className="mt-3 grid sm:grid-cols-2 gap-3">
                  <TextField label={["Find a place", "ابحث عن مكان"]} value={find} onChange={setFind} placeholder={t(["Souq Waqif, Al Wakrah…", "سوق واقف، الوكرة…"])} />
                  <label className="block text-sm font-medium text-gray-700">{t(["Show", "عرض"])}
                    <select value={kind} onChange={(e) => setKind(e.target.value)} className="mt-1.5 w-full min-h-[44px] px-3 bg-white border border-gray-300 rounded-md text-ink text-base font-normal focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20"><option value="">{t([`All ${places.length} places`, `كل الأماكن (${places.length})`])}</option>{Object.entries(kinds).map(([k, label]) => <option key={k} value={k}>{t(label)}</option>)}</select>
                  </label>
                </div>
                <ul tabIndex={0} aria-label={t(["Places", "الأماكن"])} className="mt-3 max-h-72 overflow-y-auto divide-y divide-gray-200 border-y border-gray-200">
                  {list.map((p) => { const on = !!map.places[p.key], c = on ? colorOf(map, p.key) : groupOf({ ...map, by: map.by === "plan" ? "kind" : map.by }, { kind: p.kind, town: regions[p.key][0] }).color; return (
                    <li key={p.key}><button type="button" role="checkbox" aria-checked={on} onClick={() => { toggle(p.key); setChosen(p.key); }} className="w-full min-h-[48px] flex items-center gap-3 text-start hover:text-maroon">
                      <span aria-hidden="true" className="w-6 h-6 shrink-0 rounded border-2 grid place-items-center text-white" style={{ borderColor: c, background: on ? c : "transparent" }}>{on && <FaCheck size={11} />}</span>
                      <span className="flex-1 font-medium text-ink">{t(p.name)}</span><span className="text-sm text-gray-600">{t(kinds[p.kind])}</span>
                    </button></li>); })}
                  {!list.length && <li className="py-5 text-gray-600">{t(["Not in the list. Add it yourself below.", "غير موجود في القائمة. أضفه بنفسك في الأسفل."])}</li>}
                </ul>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button type="button" aria-pressed={adding} onClick={() => { setAdding(!adding); setChosen(null); }} className={adding ? tab(true) : plainButton}><FaPlus size={11} aria-hidden="true" className="inline me-1" /> {t(["Add my own place", "أضف مكانك"])}</button>
                  {(count > 0 || map.own.length > 0) && <button type="button" onClick={() => { if (window.confirm(t(["Clear the whole map?", "هل تريد مسح الخريطة كلها؟"]))) { change({ ...emptyMap(), by: map.by }); setChosen(null); } }} className="min-h-[44px] px-3 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-maroon"><FaRedo size={12} aria-hidden="true" /> {t(["Clear the map", "امسح الخريطة"])}</button>}
                </div>
                {adding && (
                  <div className="mt-3 p-4 rounded-md bg-limestone">
                    <p className="text-ink">{t(["Zoom in with the buttons above the map, then tap where your place is.", "قرّب بالأزرار فوق الخريطة ثم اضغط على موقع مكانك."])}</p>
                    <button type="button" onClick={here} className={`${plainButton} mt-3`}><FaLocationArrow size={13} aria-hidden="true" /> {t(["Use where I am now", "استخدم موقعي الآن"])}</button>
                    {note && <p role="status" className="mt-3 text-sm text-maroon font-medium">{note}</p>}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </div>

      <section className="mt-10 pt-8 border-t border-gray-200 grid lg:grid-cols-12 gap-6 lg:gap-10" aria-labelledby="share-map">
        <div className="lg:col-span-7 space-y-5">
          <h3 id="share-map" className="text-2xl font-bold text-ink">{t(["Share your map", "شارك خريطتك"])}</h3>
          {!guest && <div className="grid sm:grid-cols-2 gap-4"><TextField label={["Title on the picture", "العنوان على الصورة"]} value={map.title} maxLength={60} onChange={(title) => change({ title })} placeholder={t(["My map of Qatar", "خريطتي في قطر"])} /><TextField label={["Your name", "اسمك"]} value={map.name} maxLength={40} onChange={(name) => change({ name })} /></div>}
          <div role="group" aria-label={t(["Picture size", "مقاس الصورة"])} className="grid sm:grid-cols-2 gap-2">
            {Object.entries(sizes).map(([key, [label]]) => <button key={key} type="button" aria-pressed={size === key} onClick={() => setSize(key)} className={`min-h-[48px] px-3 py-2 rounded-md border text-start text-sm font-medium ${size === key ? "border-maroon bg-maroon text-white" : "border-gray-300 text-ink hover:border-maroon"}`}>{t(label)}</button>)}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={!picture} onClick={() => download(picture.blob, `my-qatar-map-${size}.png`)} className={primaryButton}><FaDownload size={14} aria-hidden="true" /> {t(["Save the picture", "احفظ الصورة"])}</button>
            {picture && <ShareButton blob={picture.blob} name="my-qatar-map.png" />}
          </div>
          <div>
            <p className="mb-2 font-semibold text-ink">{t(["Or send a link that opens your live map", "أو أرسل رابطاً يفتح خريطتك"])}</p>
            <ShareLinks url={link} text={words} />
            <p className="mt-3 text-sm text-gray-600">{t(["The link holds your places and name, so share it only with people who may see them. Nothing is stored on our side.", "يحتوي الرابط على أماكنك واسمك، فشاركه فقط مع من تريد. لا نحفظ شيئاً لدينا."])}</p>
          </div>
        </div>
        <div className="lg:col-span-5">{picture && <img src={picture.url} alt={t(["Your map as a picture", "خريطتك كصورة"])} className="max-h-[34rem] mx-auto rounded-md shadow-lg" />}</div>
      </section>
    </div>
  );
};

export default QatarMap;
