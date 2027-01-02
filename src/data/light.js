// @baked
// What every page needs of the big lists: menus, tool names and pictures. Vite works this file out while
// building (see `baked` in vite.config.js) and ships only the result, so the shop, the guides and the other
// long texts are not downloaded before the page that shows them. Only plain data may be exported here.
import * as menu from "./navigation.js";
import * as tool from "./tools.js";
import { allPortfolio, portfolioPath } from "./portfolio.js";
import { furniturePages } from "./furniturePages.js";
import { businessPages } from "./businessList.js";
import { articles } from "./articles.js";

export const navGroups = menu.navGroups;
export const designLinks = menu.designLinks;
export const companyLinks = menu.companyLinks;
export const mainServices = menu.mainServices;
export const popular = menu.popular;

/** Every free tool: address, name and one line about it. */
export const toolMenu = tool.toolPages.map(({ to, label, description }) => ({ to, label, description }));
export const quickHelp = tool.quickHelp;
export const helpGroups = tool.helpGroups;
export const relatedTools = tool.relatedTools;
export const serviceTools = tool.serviceTools;

export const works = allPortfolio.map((p) => ({ to: portfolioPath(p), title: p.title }));
export const furniturePaths = furniturePages.map((f) => f.to);
export const businessPaths = businessPages.map((b) => b.to);

/** Pages that borrow the photo of another page, and pages with a picture of their own (see media.js). */
export const borrowed = Object.fromEntries([...articles.map((a) => [`/blog/${a.slug}`, a.photoOf]), ...tool.toolPages.map((p) => [p.to, p.photoOf]), ...allPortfolio.map((p) => [portfolioPath(p), p.photoOf])]);
export const ownPictures = Object.fromEntries([...furniturePages.map((f) => [f.to, [f.picture, f.label]]), ...businessPages.map((b) => [b.to, [b.picture, b.label, 1]])]);
