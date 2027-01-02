// Every product and service the shops sell, as links to the order form with it chosen.
import { pageShops, shops } from "./shop.js";
import { getMakePage } from "./makePages.js";
import { allLinks, navGroups } from "./navigation.js";

/** The products of a shop page: [{ label, to }]. */
export const productLinks = (page) =>
  (pageShops[page] || []).flatMap((key) => shops[key].flatMap((g) => g.items)).map((item) => ({ label: item.label, words: item.fields.flatMap((q) => (!q.ideas ? [] : Array.isArray(q.ideas) ? q.ideas.flat() : Object.entries(q.ideas).flat(2))).join(" "), to: getMakePage(item.id)?.to || `${page}?item=${item.id}#order` }));

// Each product once, under the page that sells only that kind.
const seen = new Set();
const products = navGroups.flatMap((g) => g.divisions).flatMap((d) => d.items.flatMap((page) => productLinks(page.to).map((l) => ({ ...l, group: page.label }))))
  .filter((l) => {
    const id = l.to;
    return !seen.has(id) && seen.add(id);
  });

/** Everything the site search looks through. */
export const searchLinks = [...allLinks, ...products];
