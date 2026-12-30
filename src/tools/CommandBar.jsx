import { useRef, useState } from "react";
import { FaChevronDown, FaTerminal } from "react-icons/fa";
import { commands } from "./homeCommands";
import { small } from "./modelWords";
import { t } from "../i18n";

/** A line to type commands in, with the last answer and a list of all of them. */
const CommandBar = ({ onRun }) => {
  const [text, setText] = useState("");
  const [answer, setAnswer] = useState(null);
  const [open, setOpen] = useState(false);
  const past = useRef([]);
  const at = useRef(0);
  const input = useRef(null);
  const send = (e) => {
    e.preventDefault();
    const line = text.trim() || past.current.at(-1);
    if (!line) return;
    const got = onRun(line);
    setAnswer({ ...got, line });
    if (past.current.at(-1) !== line) past.current.push(line);
    at.current = past.current.length;
    if (!got.bad) setText("");
  };
  const back = (e) => {
    if (e.key === "Escape") { setText(""); return; }
    if (!["ArrowUp", "ArrowDown"].includes(e.key) || !past.current.length) return;
    e.preventDefault();
    at.current = Math.min(Math.max(at.current + (e.key === "ArrowUp" ? -1 : 1), 0), past.current.length);
    setText(past.current[at.current] || "");
  };
  return (
    <div className="mt-2 rounded-md border border-gray-300 bg-white">
      <form onSubmit={send} className="flex items-center gap-2 p-1.5">
        <FaTerminal size={13} aria-hidden="true" className="ms-2 shrink-0 text-maroon" />
        <input ref={input} dir="ltr" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={back} aria-label={t(["Type a command", "اكتب أمراً"])} placeholder="ROOM 500,400 kitchen" autoComplete="off" autoCapitalize="off" spellCheck="false" className="flex-1 min-w-0 min-h-[40px] px-1 bg-transparent font-mono text-ink placeholder:text-gray-500 focus:outline-none" />
        <button type="submit" className={small}>Enter</button>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={small}>{t(["Commands", "الأوامر"])} <FaChevronDown size={10} aria-hidden="true" className={open ? "rotate-180" : ""} /></button>
      </form>
      {answer && <p role="status" className={`px-3 pb-2 text-sm ${answer.bad ? "text-red-700" : "text-gray-700"}`}><bdi dir="ltr" className="font-mono text-gray-500">{answer.line}</bdi> {t(answer.words)}</p>}
      {open && (
        <ul className="max-h-64 overflow-y-auto relative border-t border-gray-200 divide-y divide-gray-100">
          {commands.map(([name, short, sample, words]) => (
            <li key={name}><button type="button" onClick={() => { setText(sample); input.current.focus(); }} className="w-full px-3 py-2 text-start text-sm hover:bg-limestone grid sm:grid-cols-[15rem_1fr] gap-x-4"><bdi dir="ltr" className="font-mono font-semibold text-ink">{sample}{short[0] && <span className="ms-2 font-normal text-gray-500">({short[0]})</span>}</bdi><span className="text-gray-700">{t(words)}</span></button></li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default CommandBar;
