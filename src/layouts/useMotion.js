import { useEffect } from "react";
import { calm } from "../calm";

const SHOW = "section h2, section h2 + p, section li, section article, section figure, section details, section .grid > div, section .grid > a, footer .rises";
// Tools move under the visitor's hand, and moving rows by themselves.
const LEAVE = "[data-still], .band, nav, dialog, header";

/**
 * Lets the parts of every page rise into place as they come into view. Only what is still
 * below the screen is prepared, so nothing on the screen ever disappears or jumps, and
 * without JavaScript, or when the visitor wants less movement, everything is simply there.
 */
export const useMotion = (root, key) => {
  useEffect(() => {
    const host = root.current;
    if (!host || calm() || !("IntersectionObserver" in window)) return undefined;
    const ready = new Set();
    const watcher = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        watcher.unobserve(target);
        ready.delete(target);
        target.classList.add("risen");
        const done = () => { target.classList.remove("to-rise", "risen"); target.style.removeProperty("--late"); };
        target.addEventListener("animationend", done, { once: true });
        setTimeout(done, 1500);
      }
    }, { rootMargin: "0px 0px -6% 0px" });
    const prepare = () => {
      const edge = window.innerHeight;
      for (const el of host.querySelectorAll(SHOW)) {
        if (el.dataset.moved || el.closest(LEAVE) || el.parentElement.closest(".to-rise")) continue;
        el.dataset.moved = "1";
        if (el.getBoundingClientRect().top < edge) continue;
        el.style.setProperty("--late", `${Math.min([...el.parentElement.children].indexOf(el), 7) * 55}ms`);
        el.classList.add("to-rise");
        ready.add(el);
        watcher.observe(el);
      }
    };
    let job = 0;
    const later = () => { cancelAnimationFrame(job); job = requestAnimationFrame(prepare); };
    later();
    const changes = new MutationObserver(later);
    changes.observe(host, { childList: true, subtree: true });
    return () => { cancelAnimationFrame(job); changes.disconnect(); watcher.disconnect(); ready.forEach((el) => el.classList.remove("to-rise")); };
  }, [root, key]);
};
