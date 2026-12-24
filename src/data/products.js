// Every product and service the shops sell, as links to the order form with it chosen.
import { pageShops, shops } from "./shop.js";
import { allLinks, navGroups } from "./navigation.js";

/** The products of a shop page: [{ label, to }]. */
export const productLinks = (page) =>
  (pageShops[page] || []).flatMap((key) => shops[key].flatMap((g) => g.items)).map((item) => ({ label: item.label, to: `${page}?item=${item.id}#order` }));

// Each product once, under the page that sells only that kind.
const seen = new Set();
const products = navGroups.flatMap((g) => g.divisions).flatMap((d) => d.items.flatMap((page) => productLinks(page.to).map((l) => ({ ...l, group: page.label }))))
  .filter((l) => {
    const id = l.to.split("item=")[1];
    return !seen.has(id) && seen.add(id);
  });

/** Everything the site search looks through. */
export const searchLinks = [...allLinks, ...products];

/** Shown before anything is typed, and on the "page not found" page. */
export const popular = [
  "/curtains-blinds-qatar", "/wardrobes-cabinets-qatar", "/sofa-sets-qatar", "/majlis-tents-qatar",
  "/mobile-computer-repair-qatar", "/printing-services-qatar", "/ac-maintenance-qatar", "/design-your-product-qatar",
].map((to) => allLinks.find((l) => l.to === to));
