// Small helpers for addresses and titles. No other imports: every page needs this file first.
export const TITLE_SUFFIX = " | Ehan Tech Qatar";

export function normalizePath(pathname = "/") {
  return pathname.replace(/\.html$/, "").replace(/\/+$/, "") || "/";
}

// Full browser-tab title, with the brand suffix added only once.
export function fullTitle(title) {
  return /ehan tech/i.test(title) ? title : `${title}${TITLE_SUFFIX}`;
}

/** The picture of a shop product, by its id. */
export const itemPicture = (id) => `/photos/real/${id}.webp`;
