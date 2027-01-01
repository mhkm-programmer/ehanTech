import { useEffect, useRef, useState } from "react";
import { keepShelf, openShelf } from "./designStore";

const MOST = 20, DAYS = 30;
const newKey = () => `d${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/**
 * Every design the customer makes in a tool, side by side. Going to another one never loses
 * the one before: it waits in the list, also on the next visit.
 *   shelf            the name it is kept under
 *   value, changed   the design on the screen, and whether the customer did something to it
 *   show()           { title, picture } of it: an [english, arabic] name and a small image address
 *   onOpen(value)    puts a kept design on the screen
 *   read(value)      checks a kept one; gives null when it cannot be used
 *   again               changes when show() can give a better picture than before
 *   start, before   the key the design on the screen had last time, and one that had none yet
 *   resume(list, last)  which of the kept ones is opened at once, when nothing was made yet
 */
export const useDesigns = ({ shelf, value, changed, show, onOpen, read = (v) => v, resume, start, before, again }) => {
  const [active, setActive] = useState(() => start || newKey());
  const [list, setList] = useState([]); // { id, value, title, picture, time }
  const now = useRef({});
  now.current = { active, list, value, changed, show, onOpen, read, resume };
  const loaded = useRef(false);

  const put = (next) => { now.current.list = next; setList(next); if (loaded.current) keepShelf(shelf, { last: now.current.active, designs: next }); };
  /** The list with the design on the screen as it is now. */
  const withNow = () => {
    const q = now.current, at = q.list.findIndex((d) => d.id === q.active);
    if (at < 0 && !q.changed) return q.list;
    if (at >= 0 && q.list[at].value === q.value && q.list[at].picture) return q.list;
    const entry = { id: q.active, value: q.value, time: Date.now(), ...q.show() };
    return at < 0 ? [...q.list, entry].slice(-MOST) : q.list.map((d, i) => (i === at ? entry : d));
  };
  const keep = () => { const next = withNow(); if (next !== now.current.list) put(next); return next; };
  const keepNow = useRef(keep);
  keepNow.current = keep;

  useEffect(() => {
    let live = true;
    openShelf(shelf).then((kept) => {
      if (!live) return;
      loaded.current = true;
      const q = now.current;
      const old = (Array.isArray(kept?.designs) ? kept.designs : []).flatMap((d) => {
        try { const good = Date.now() - d.time < DAYS * 864e5 && q.read(d.value); return good ? [{ ...d, value: good }] : []; } catch { return []; }
      });
      if (before) old.push({ id: newKey(), value: before, time: Date.now(), title: ["Earlier design", "تصميم سابق"], picture: "" });
      if (!old.length) { if (q.list.length) put(q.list); return; }
      const last = !q.changed && q.resume?.(old, kept.last);
      if (last) { now.current.active = last.id; setActive(last.id); q.onOpen(last.value); }
      const mine = new Set(now.current.list.map((d) => d.id));
      put([...old.filter((d) => !mine.has(d.id)), ...now.current.list.map((d) => (d.picture ? d : { ...d, picture: old.find((o) => o.id === d.id)?.picture || "" }))]);
    });
    const leave = () => keepNow.current();
    window.addEventListener("pagehide", leave);
    return () => { live = false; window.removeEventListener("pagehide", leave); leave(); };
  }, [shelf]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const wait = setTimeout(() => keepNow.current(), 500); return () => clearTimeout(wait); }, [value, again]);

  return {
    active, list,
    /** The one on the screen waits in the list, and a new one begins. */
    begin: () => { keep(); const id = newKey(); now.current.active = id; setActive(id); },
    open: (id) => {
      if (id === now.current.active) return;
      const found = keep().find((d) => d.id === id);
      if (!found) return;
      now.current.active = id;
      setActive(id);
      onOpen(found.value);
      keepShelf(shelf, { last: id, designs: now.current.list });
    },
    /** Takes one away. When it is the one on the screen, `onGone` shows something else, always when `clean`. */
    remove: (id, onGone, clean) => {
      const next = now.current.list.filter((d) => d.id !== id);
      if (id === now.current.active) {
        const other = clean ? null : next.at(-1);
        now.current.active = other?.id || newKey();
        setActive(now.current.active);
        if (other) onOpen(other.value); else onGone();
      }
      put(next);
    },
    clear: () => { now.current.active = newKey(); setActive(now.current.active); put([]); },
    /** All of them as they are now, to send together. */
    all: withNow,
  };
};
