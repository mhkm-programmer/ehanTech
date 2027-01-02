// @baked
// Title and description of every page except the guides, worked out while building (see light.js).
import { seoPages } from "./seo.js";

export const pageTexts = Object.fromEntries(Object.entries(seoPages).filter(([path]) => !path.startsWith("/blog/")).map(([path, { title, description }]) => [path, [title, description]]));
