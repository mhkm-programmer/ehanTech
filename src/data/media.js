// Banner photo for every route, keyed by pathname.
// All photos are free-licence Unsplash images (https://unsplash.com/license).
// Swap any entry for a real project photo when one is available.

import { getArticleByPath } from "./articles.js";
import { getPortfolioPage } from "./portfolio.js";
import { site } from "./site.js";
import { getFurniturePage } from "./furniturePages.js";
import { getBusinessPage } from "./businessList.js";
import { getToolPage } from "./tools.js";

const u = (id, w = 1920) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;

/** A card in public/og, made for each tool and the home page. A new tool needs one, 1200 by 630. */
const card = (path) => (path === "/" ? `${site.url}/og/home.jpg` : getToolPage(path) ? `${site.url}/og/${path.slice(1)}.jpg` : null);

/** The banner photo in several widths, so a phone does not download the desktop one. */
export const bannerSizes = "(min-width: 768px) 56vw, 100vw";
const srcSet = (id) => [640, 960, 1280, 1920].map((w) => `${u(id, w)} ${w}w`).join(", ");

const photos = {
  "/": ["photo-1604433203862-93bc73b0f1e9", "White high rise buildings during daytime"],
  "/about-us": ["photo-1774600166818-e554a4d4c376", "Two women in hard hats review blueprints indoors"],
  "/contact": ["photo-1758448093806-88b2089068ab", "Modern lobby with reception desk and seating area"],
  "/service": ["photo-1778074762022-c33cc42f79ae", "Two construction workers review plans on a tablet"],
  "/portfolio": ["photo-1775152495679-232c17c7dec2", "Modern architectural interior with glass dome ceiling"],
  "/gallery": ["photo-1774199496664-a9690967be5a", "Modern living room with fireplace and large windows"],
  "/updates": ["photo-1604433203862-93bc73b0f1e9", "White high rise buildings during daytime"],
  "/sitemap": ["photo-1782290547018-8bb89b8edf07", "Drafting table with transparent stool and wooden sawhorses"],
  "/blog": ["photo-1782290547018-8bb89b8edf07", "Drafting table with transparent stool and wooden sawhorses"],
  "/faq": ["photo-1766066014237-00645c74e9c6", "A smiling woman wearing a headset at a computer"],
  "/terms": ["photo-1681505531034-8d67054e07f6", "Two people shaking hands over a piece of paper"],
  "/privacy-policy": ["photo-1771758249853-415175dc29b9", "A close-up of a stack of papers"],
  "/cookie-policy": ["photo-1771758249853-415175dc29b9", "A close-up of a stack of papers"],
  "/refund-cancellation-policy": ["photo-1681505531034-8d67054e07f6", "Two people shaking hands over a piece of paper"],
  "/delivery-policy": ["photo-1778074762022-c33cc42f79ae", "Two construction workers review plans on a tablet"],
  "/disclaimer": ["photo-1771758249853-415175dc29b9", "A close-up of a stack of papers"],
  "/accessibility": ["photo-1766066014237-00645c74e9c6", "A smiling woman wearing a headset at a computer"],
  "/construction-maintenance-qatar": ["photo-1768926968986-a88590ce5025", "Construction workers in hard hats and safety vests on site"],
  "/construction-work-qatar": ["photo-1777919393704-727d2bf9dd78", "Construction worker assembling metal frame against sky"],
  "/building-maintenance-qatar": ["photo-1646640381839-02748ae8ddf0", "A man with a driller and a hat on"],
  "/villa-renovation-qatar": ["photo-1613977257363-707ba9348227", "A modern white villa with a swimming pool and outdoor lounge area"],
  "/office-renovation-qatar": ["photo-1758448500688-3ababa93fd67", "Modern lobby with marble reception desk and plants"],
  "/painting-services-qatar": ["photo-1562259949-e8e7689d7828", "A paint roller applying blue paint to a white wall"],
  "/plumbing-services-qatar": ["photo-1676210134188-4c05dd172f89", "A man working on a pipe in a wall"],
  "/electrical-services-qatar": ["photo-1758101755915-462eddc23f57", "Electrician testing electrical panel with multimeter"],
  "/handyman-services-qatar": ["photo-1426927308491-6380b6a9936f", "Assorted handheld tools in tool rack"],
  "/ac-maintenance-qatar": ["photo-1776860150250-757406c52438", "Three gray air conditioning units mounted on a white wall"],
  "/hvac-services-qatar": ["photo-1786840671711-bdabee8634cf", "Flexible grey ventilation ducts hanging from a ceiling in an industrial workspace"],
  "/waterproofing-qatar": ["photo-1674485169641-bcb2bf6f1df9", "A man in a white coverall spray painting a roof"],
  "/tile-marble-works-qatar": ["photo-1706629503586-2731f65587ae", "Three chairs sitting on a marble floor in a room"],
  "/aluminium-glass-metal-works-qatar": ["photo-1523477593243-78bbf626fd3b", "Architectural photography of glass building"],
  "/aluminium-doors-qatar": ["photo-1525570665650-76bb26af503d", "Sliding door beside wall"],
  "/aluminium-windows-qatar": ["photo-1522195491553-dbda973beac4", "A view of a city street with palm trees through a window"],
  "/glass-partitions-qatar": ["photo-1497366412874-3415097a27e7", "Room with glass divider and white curtain"],
  "/glass-doors-qatar": ["photo-1497366754035-f200968a6e72", "Hallway between glass-panel doors"],
  "/shower-glass-qatar": ["photo-1584622650111-993a426fbf0a", "Modern bathroom with shower and vanity"],
  "/mirror-installation-qatar": ["photo-1784601680693-dcee08d57fbe", "Backlit oval mirror on a peeling, textured wall"],
  "/steel-gates-qatar": ["photo-1580047750144-2c7790adf461", "Black metal gate near green trees during daytime"],
  "/sliding-gates-qatar": ["photo-1645005049035-c35644b627ba", "A gated driveway with a house in the background"],
  "/automatic-gates-qatar": ["photo-1644272697319-34bd840ee258", "A gated area with a gravel road and trees"],
  "/stair-railings-qatar": ["photo-1620517762957-3e4622447d9c", "Brown wooden staircase with black metal railings"],
  "/pergola-works-qatar": ["photo-1766603636766-1f4662469448", "Covered patio with seating, hammock, and pool view"],
  "/car-parking-shades-qatar": ["photo-1773270834655-d1bbd9393d7d", "Blue shade sails against a cloudy sky"],
  "/balustrades-qatar": ["photo-1506465243340-79d6321deb0e", "Low angle photography of black metal balcony rails"],
  "/tents-outdoor-works-qatar": ["photo-1762603933471-ad5a57b5facf", "A white tent stands in a vast desert landscape"],
  "/tent-making-installation-qatar": ["photo-1768179123386-a86a85f1c35c", "A large white tent set up in a grassy field"],
  "/majlis-tents-qatar": ["photo-1763544376867-7ad4e9e366cc", "Desert oasis seating area overlooking sandy dunes"],
  "/event-tents-qatar": ["photo-1775476793931-cb484f197760", "Elegant wedding reception tent with round tables and chairs"],
  "/warehouse-tents-qatar": ["photo-1790325101605-cfcb1ccdd78f", "A white shipping container and tensile fabric structures under a clear blue sky"],
  "/parking-shades-qatar": ["photo-1774579892773-8a21fb9200c9", "Triangular shade sails creating geometric patterns"],
  "/pergola-installation-qatar": ["photo-1720213345561-93798e64b24b", "A wooden bench sitting under a pergola covered in flowers"],
  "/outdoor-seating-qatar": ["photo-1756581983618-42a6379b3ea7", "Outdoor seating area with ocean view and palm trees"],
  "/flooring-interior-qatar": ["photo-1653972233229-1b8c042d6d8e", "A living room with a couch and a table"],
  "/spc-flooring-qatar": ["photo-1716315325541-776e39f9725f", "A wooden floor with a rug on it"],
  "/vinyl-flooring-qatar": ["photo-1586374574216-20c5d3a466ee", "Black round seat on brown wooden floor"],
  "/parquet-flooring-qatar": ["photo-1761053133165-0f3acdaf1770", "Close-up of a wooden parquet floor pattern"],
  "/carpet-installation-qatar": ["photo-1550581190-9c1c48d21d6c", "Light candle on round white coffee table and sectional sofa"],
  "/wallpaper-installation-qatar": ["photo-1506463108611-88834e9f6169", "Brown, white, and yellow floral pattern"],
  "/gypsum-ceiling-qatar": ["photo-1582203423341-64b918240e25", "White ceiling with light fixture"],
  "/gypsum-partition-qatar": ["photo-1718816281270-ed6ef8357859", "A large room with windows and a ladder"],
  "/false-ceiling-qatar": ["photo-1718221621618-e477ce33485a", "A bunch of lights hanging from a ceiling"],
  "/wall-panels-qatar": ["photo-1690926108799-6f50c55854fb", "A close up view of a wooden wall"],
  "/stairs-service-qatar": ["photo-1620517762957-3e4622447d9c", "Brown wooden staircase with black metal railings"],
  "/lighting-work-qatar": ["photo-1540932239986-30128078f3c5", "Brass pendant lamps hanging from a ceiling"],
  "/curtains-blinds-qatar": ["photo-1754611380518-61a923cc47ca", "Curtains frame a window in a bright room"],
  "/blackout-curtains-qatar": ["photo-1644057501622-dfa7dd26dbfb", "A bedroom with a large bed and a chair"],
  "/bedroom-curtains-qatar": ["photo-1598414381594-18d86505f5d5", "White window curtain during daytime"],
  "/living-room-curtains-qatar": ["photo-1754611362309-71297e9f42fd", "Modern living room with neutral color scheme and minimalist decor"],
  "/hotel-curtains-qatar": ["photo-1611892440504-42a792e24d32", "A hotel bedroom with a wooden bed, teal pillows, and a private garden view"],
  "/wave-curtains-qatar": ["photo-1599280611965-bef72efc48fb", "White and gray window curtain"],
  "/roller-blinds-qatar": ["photo-1684841566207-81a35d09fba6", "A close up of a window with white blinds"],
  "/vertical-blinds-qatar": ["photo-1778086572533-3949651f7ac9", "A person partially visible behind vertical blinds"],
  "/venetian-blinds-qatar": ["photo-1711006295130-406e8e9057f2", "A close up of a window with blinds on it"],
  "/office-curtains-qatar": ["photo-1603299938527-d035bc6fc2c8", "White window blinds on window"],
  "/furniture-qatar": ["photo-1586023492125-27b2c045efd7", "Brown wooden framed yellow padded chair"],
  "/home-furniture-qatar": ["photo-1554995207-c18c203602cb", "Living room"],
  "/office-furniture-qatar": ["photo-1718220216044-006f43e3a9b1", "An office with a lot of desks and chairs"],
  "/sofa-sets-qatar": ["photo-1698936061086-2bf99c7b9fc5", "A gray couch with four pillows on it"],
  "/custom-beds-qatar": ["photo-1560184897-502a475f7a0d", "Tufted white upholstered bed"],
  "/wardrobes-cabinets-qatar": ["photo-1646592491352-b1c02c48e72a", "A walk in closet with white cabinets and drawers"],
  "/office-tables-qatar": ["photo-1784012980517-005c26585344", "Minimalist interior featuring a wooden desk, plant, and window"],
  "/office-chairs-qatar": ["photo-1594235048794-fae8583a5af5", "Black office rolling chairs and table"],
  "/hospitality-cleaning-qatar": ["photo-1758273238415-01ec03d9ef27", "A woman mops a bright, modern living room floor"],
  "/housekeeping-services-qatar": ["photo-1790148574034-1d1756d1fcbf", "Two white towels folded into bow shapes on a bed with grey bedding"],
  "/office-cleaning-qatar": ["photo-1627905646269-7f034dcc5738", "Hands in blue gloves cleaning a dark desk with a spray bottle and cloth"],
  "/deep-cleaning-qatar": ["photo-1740657254989-42fe9c3b8cce", "A person in yellow gloves and blue gloves cleaning a floor"],
  "/villa-cleaning-qatar": ["photo-1758272422155-d898efd14f81", "Woman with headphones mopping a wooden floor"],
  "/group-work-qatar": ["photo-1593436878396-e943a3cac98f", "Group of men in orange suit standing near building during daytime"],
  "/general-work-team-qatar": ["photo-1616610269931-04d58b579ddf", "A man passing a brick to another man at a brickyard"],
  "/skilled-work-team-qatar": ["photo-1577199001468-44c049e7603f", "Men wearing reflective vest and hard helmets"],
  "/carpenters-qatar": ["photo-1779031242515-205111711b23", "Carpenter working on wood with tools in workshop"],
  "/electricians-qatar": ["photo-1621905251189-08b45d6a269e", "Electrician installing wiring with yellow hardhat"],
  "/painters-qatar": ["photo-1745665777586-09381ba528d6", "A painter is painting a white wall"],
  "/plumbers-qatar": ["photo-1749532125405-70950966b0e5", "A plumber repairs plumbing in a bathroom"],
  "/events-exhibitions-qatar": ["photo-1775314054195-85f31de0c944", "Busy exhibition hall with many booths and attendees"],
  "/exhibition-booth-design-qatar": ["photo-1761195689615-9469b65dac01", "People at a business exhibition interacting with a booth"],
  "/exhibition-stall-fabrication-qatar": ["photo-1794554250998-0545daad4da7", "A 3D render of a blank white trade show booth with a counter and backdrop"],
  "/kiosk-fabrication-qatar": ["photo-1775880307189-965f96fd2918", "A young man at a colorful kiosk in a mall"],
  "/wedding-decoration-qatar": ["photo-1769812344099-8e52466aea8e", "Elegant table setting with white flowers and candles"],
  "/stage-setup-qatar": ["photo-1576514129883-2f1d47a65da6", "Empty stage with lights"],
  "/mobile-computer-qatar": ["photo-1777073233428-ff338440ccad", "People browsing electronics in a modern store"],
  "/mobile-accessories-shop-qatar": ["photo-1573739022854-abceaeb585dc", "Black Android smartphone and chargers"],
  "/computer-accessories-shop-qatar": ["photo-1587831990711-23ca6441447b", "A computer monitor, keyboard, and game controllers on a white desk in a workspace"],
  "/mobile-computer-repair-qatar": ["photo-1782671987176-a9b521bcf296", "Disassembled smartphone revealing internal electronic components"],
  "/typing-printing-studio-qatar": ["photo-1503694978374-8a2fa686963a", "Printing machine"],
  "/typing-center-qatar": ["photo-1713947503486-0e3916611517", "A man sitting at a desk in front of a laptop"],
  "/printing-services-qatar": ["photo-1718670013921-2f144aba173a", "A pair of business cards sitting on top of a marble counter"],
  "/photo-studio-qatar": ["photo-1471341971476-ae15ff5dd4ea", "Camera studio set up"],
  "/lifestyle-accessories-qatar": ["photo-1541495532687-d41ee8904943", "Round silver watch, red rose and eyeglasses on wooden surface"],
  "/perfume-attar-qatar": ["photo-1718466044521-d38654f3ba0a", "A group of perfume bottles sitting on top of a table"],
  "/watches-qatar": ["photo-1772638904164-eed7c6b1e57e", "A close-up of a luxury wristwatch on a dark background"],
  "/wallets-leather-qatar": ["photo-1775379557015-938546264440", "Collection of assorted leather wallets arranged neatly"],
  "/sunglasses-qatar": ["photo-1610136649349-0f646f318053", "Black framed sunglasses on white table"],
};

/** Banners made from our own 3D designs, in public/photos/pages: 1600 by 900 and a small one, 800 by 600. */
const ours = (f) => { const at = `/photos/pages/${f.picture}`; return { image: `${at}.webp`, srcSet: `${at}-s.webp 800w, ${at}.webp 1600w`, thumb: `${at}-s.webp`, share: `${site.url}${at}.jpg`, alt: `${f.label[0]} by Ehan Tech Qatar, 3D design`, altAr: `${f.label[1]} من إيهان تيك قطر، تصميم ثلاثي الأبعاد` }; };

export function getPageMedia(pathname) {
  const key = pathname.replace(/\/+$/, "") || "/";
  const own = getFurniturePage(key);
  if (own) return ours(own);
  const business = getBusinessPage(key);
  if (business) return { ...ours(business), alt: `${business.label[0]}, Ehan Tech Qatar`, altAr: `${business.label[1]}، إيهان تيك قطر` };
  const entry = photos[key] || photos[(getArticleByPath(key) || getToolPage(key) || getPortfolioPage(key))?.photoOf] || photos["/"];
  return {
    image: u(entry[0]),
    srcSet: srcSet(entry[0]),
    thumb: `${u(entry[0], 800)}&h=600`,
    // What WhatsApp, Facebook and the others show: our own card for the tools and the home page.
    share: card(key) || `${u(entry[0], 1200)}&h=630`,
    alt: entry[1],
  };
}

export const mediaPaths = Object.keys(photos);

// Muted, looping background clips for the main section pages.
// Free-licence Pexels videos (https://www.pexels.com/license/), 720p/1080p.
const pv = (path) => `https://videos.pexels.com/video-files/${path}`;

const videos = {
  "/": pv("33742760/14326074_1280_720_30fps.mp4"),
  "/service": pv("11355903/11355903-hd_1280_720_25fps.mp4"),
  "/about-us": pv("30539909/13081790_1280_720_30fps.mp4"),
  "/construction-maintenance-qatar": pv("5674342/5674342-hd_1920_1080_30fps.mp4"),
  "/aluminium-glass-metal-works-qatar": pv("7316615/7316615-hd_1280_720_25fps.mp4"),
  "/tents-outdoor-works-qatar": pv("4102754/4102754-hd_1920_1080_25fps.mp4"),
  "/flooring-interior-qatar": pv("40807458/17436298_1280_720_30fps.mp4"),
  "/furniture-qatar": pv("7533207/7533207-hd_1280_720_60fps.mp4"),
  "/hospitality-cleaning-qatar": pv("6197574/6197574-hd_1280_720_25fps.mp4"),
  "/group-work-qatar": pv("5434220/5434220-hd_1280_720_24fps.mp4"),
  "/events-exhibitions-qatar": pv("4317194/4317194-hd_1280_720_25fps.mp4"),
  "/mobile-computer-qatar": pv("6186015/6186015-hd_1280_720_24fps.mp4"),
  "/typing-printing-studio-qatar": pv("38826399/16503942_1280_720_60fps.mp4"),
};

export function getPageVideo(pathname) {
  const key = pathname.replace(/\/+$/, "") || "/";
  return videos[key] || null;
}
