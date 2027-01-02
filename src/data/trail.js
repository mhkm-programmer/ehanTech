import { companyLinks, navGroups, toolMenu, works } from "./light.js";

/**
 * Where a route sits in the menus, as breadcrumb steps after Home:
 * division pages give [division], item pages give [division, item].
 */
export function getTrail(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/") return [];
  for (const group of navGroups) {
    for (const div of group.divisions) {
      if (div.to === path) return [{ label: div.label, to: div.to }];
      const item = div.items.find((i) => i.to === path);
      if (item) return [{ label: div.label, to: div.to }, { label: item.label, to: item.to }];
    }
  }
  const work = works.find((p) => p.to === path);
  if (work) return [{ label: "Portfolio", to: "/portfolio" }, { label: work.title, to: path }];
  const company = [...toolMenu.map(({ to, label }) => ({ to, label: label[0] })), ...companyLinks, { label: "Contact Us", to: "/contact" }].find((l) => l.to === path);
  return company ? [{ label: company.label, to: company.to }] : [];
}

/** A free tool by its address: { to, label, description }, or null. */
export const toolAt = (path) => toolMenu.find((p) => p.to === path) || null;
