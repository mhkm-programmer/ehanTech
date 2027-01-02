/** True when the visitor wants no movement: set on their device, or in our accessibility menu. */
export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("still");
