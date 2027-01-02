// @baked
// The products of each shop page, for the menu. Fetched when a menu is opened (see light.js for how it is made).
import { productLinks } from "./products.js";
import { pageShops } from "./shop.js";

export const shopMenu = Object.fromEntries(Object.keys(pageShops).map((page) => [page, productLinks(page).map(({ label, to }) => ({ label, to }))]));
