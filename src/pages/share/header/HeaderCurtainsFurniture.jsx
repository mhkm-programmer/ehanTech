import { NavLink, Link, useLocation } from "react-router-dom";
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  FaTimes, FaSearch, FaBars, FaChevronDown, FaPhoneAlt, FaEnvelope, FaClock,
  FaFacebookF, FaInstagram, FaWhatsapp, FaArrowRight, FaChevronLeft, FaChevronRight,
} from "react-icons/fa";
import { companyLinks, designLinks, navGroups, popular } from "../../../data/navigation";
import { documentMenu, getToolPage, toolGroups } from "../../../data/tools";
import { productLinks } from "../../../data/products";
import { site } from "../../../data/site";
import { isArabic, pathIn, t } from "../../../i18n";
import Phone from "../../reusable/Phone";
import LinkPicture from "../../reusable/LinkPicture";
import AccessMenu from "../AccessMenu";
import ThemeMenu from "../ThemeMenu";

// The search knows every product, so it is fetched when someone wants to search.
const SiteSearch = lazy(() => import("../SiteSearch"));

/* ────────────────────────── Language ────────────────────────── */
// Opens the same page in the other language. Arabic pages live under /ar and
// read right to left. Plain links, because the whole page has to reload.
const languages = [
  { code: "en", name: "English", short: "EN", active: !isArabic },
  { code: "ar", name: "العربية", short: "ع", active: isArabic },
];

const LanguageSwitch = () => {
  const { pathname } = useLocation();
  return (
    <div
      role="group"
      aria-label={t(["Language", "اللغة"])}
      dir="ltr"
      className="flex shrink-0 p-0.5 rounded-md border border-gray-300 text-sm font-semibold"
    >
      {languages.map((l) => (
        <a
          key={l.code}
          href={pathIn(l.code, pathname)}
          lang={l.code}
          hrefLang={l.code}
          aria-label={l.name}
          aria-current={l.active ? "true" : undefined}
          className={`min-w-[2rem] h-9 px-1.5 sm:px-2 flex items-center justify-center rounded transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-maroon ${
            l.active ? "bg-maroon text-white" : "text-gray-700 hover:text-maroon"
          }`}
        >
          {l.short}
        </a>
      ))}
    </div>
  );
};

/* ─────────────────────── Menu data ─────────────────────── */
// Five menus. Each has parts on the left and, for the part that is pointed at, everything in
// it on the right: { label, parts: [{ label, to, items, heading, more }] }.
const services = navGroups.filter((g) => g.label !== "Shops");
const shops = navGroups.find((g) => g.label === "Shops");
const toolLink = (to) => { const p = getToolPage(to); return { label: p.label, to: p.to, text: p.description }; };
const design = ["/home-design-3d-qatar", "/3d-model-maker-qatar", "/redesign-photo-qatar", "/design-your-product-qatar", "/floor-plan-drawing-qatar"];

const menus = [
  { label: ["Services", "الخدمات"], all: { label: ["All services", "كل الخدمات"], to: "/service" }, parts: services.flatMap((g) => g.divisions.map((d, i) => ({ ...d, heading: i ? null : g.label }))) },
  {
    label: ["Design in 3D", "صمّم بأبعاد ثلاثية"], all: { label: ["All 3D designs", "كل التصاميم ثلاثية الأبعاد"], to: "/designs" },
    parts: [
      { label: ["Design it yourself", "صمّم بنفسك"], to: "/tools", tiles: design.map(toolLink) },
      { label: ["Ready 3D designs", "تصاميم جاهزة"], to: "/designs", items: designLinks },
    ],
  },
  // A product opens the order form of its shop with it chosen.
  { label: ["Shops", "المحلات"], parts: shops.divisions.flatMap((d) => d.items.map((page, i) => ({ ...page, heading: i ? null : d.label, items: productLinks(page.to), order: `${page.to}#order` }))) },
  {
    label: ["Papers and tools", "المستندات والأدوات"], all: { label: ["All free tools", "كل الأدوات المجانية"], to: "/tools" },
    parts: [...documentMenu.map((g, i) => ({ ...g, heading: i ? null : "Documents" })), ...toolGroups.filter((g) => g.label[0] !== "Office documents").map((g) => ({ label: g.label, items: g.tools.filter((to) => !design.includes(to)).map(toolLink) })).filter((g) => g.items.length).map((g, i) => ({ ...g, heading: i ? null : "Tools" }))],
  },
  { label: "Company", links: [...companyLinks, { label: "Contact Us", to: "/contact" }] },
];

/* ─────────────────────── Desktop menu ─────────────────────── */
const askAbout = (name) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(t([`Hello Ehan Tech, I would like a quote for ${name}.`, `مرحباً إيهان تيك، أرغب في عرض سعر بخصوص: ${name}`]))}`;

const MegaMenu = ({ menu, onNavigate }) => {
  const [at, setAt] = useState(0);
  const timer = useRef(null);
  const part = menu.parts[at];
  // A moment's wait, so the way from the left side to the right one does not open what it crosses.
  const point = (i) => { clearTimeout(timer.current); timer.current = setTimeout(() => setAt(i), 90); };
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <div className="max-w-[1400px] mx-auto grid grid-cols-[290px_minmax(0,1fr)]">
      <ul className="py-4 ps-6 pe-3 bg-limestone max-h-[74vh] overflow-y-auto">
        {menu.parts.map((p, i) => (
          <li key={p.to || t(p.label)}>
            {p.heading && <p className="px-3 pt-3 pb-1 text-xs font-semibold text-gray-600">{t(p.heading)}</p>}
            <button type="button" aria-expanded={i === at} onPointerEnter={() => point(i)} onPointerLeave={() => clearTimeout(timer.current)} onFocus={() => setAt(i)} onClick={() => setAt(i)} className={`w-full min-h-[44px] px-3 py-1.5 flex items-center gap-3 rounded-md text-start text-[15px] font-medium transition-colors ${i === at ? "bg-white text-maroon shadow-sm" : "text-gray-800 hover:text-maroon"}`}>
              {p.to && <LinkPicture to={p.to} size={32} />}
              <span className="flex-1">{t(p.label)}</span>
              <FaChevronRight size={9} aria-hidden="true" className={`rtl:rotate-180 transition-opacity ${i === at ? "opacity-100" : "opacity-30"}`} />
            </button>
          </li>
        ))}
        {menu.all && <li className="mt-2 pt-2 border-t border-gray-300"><Link to={menu.all.to} onClick={onNavigate} className="px-3 min-h-[44px] flex items-center gap-2 text-[15px] font-semibold text-maroon hover:underline">{t(menu.all.label)} <FaArrowRight size={10} aria-hidden="true" className="rtl:rotate-180" /></Link></li>}
      </ul>
      <div key={at} className="menu-part py-6 ps-8 pe-6 max-h-[74vh] overflow-y-auto relative">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-4 border-b border-gray-200">
          {part.to ? (
            <Link to={part.to} onClick={onNavigate} className="group inline-flex items-center gap-2.5 text-xl font-bold text-ink hover:text-maroon">{t(part.label)} <FaArrowRight size={12} aria-hidden="true" className="text-maroon transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" /></Link>
          ) : <p className="text-xl font-bold text-ink">{t(part.label)}</p>}
          <a href={askAbout(t(part.label))} target="_blank" rel="noopener noreferrer" className="min-h-[44px] px-4 inline-flex items-center gap-2 rounded-md bg-[#157A3C] text-white text-sm font-semibold hover:bg-[#11642F]"><FaWhatsapp size={17} aria-hidden="true" /> {t(["Ask us about it", "اسألنا عنه"])}</a>
        </div>
        {part.tiles ? (
          <ul className="grid grid-cols-2 gap-4">
            {part.tiles.map((l) => (
              <li key={l.to}><Link to={l.to} onClick={onNavigate} className="h-full p-4 flex gap-4 rounded-md border border-gray-200 hover:border-maroon group"><LinkPicture to={l.to} size={64} /><span><span className="block text-base font-semibold text-ink group-hover:text-maroon">{t(l.label)}</span><span className="block mt-1 text-sm text-gray-600 leading-snug line-clamp-3">{t(l.text)}</span></span></Link></li>
            ))}
          </ul>
        ) : (
          <ul className="grid grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-1">
            {part.items.map((l) => (
              <li key={l.to}><Link to={l.to} onClick={onNavigate} className="group flex items-center gap-3 py-1.5 text-[15px] text-gray-800 hover:text-maroon"><LinkPicture to={l.to} size={44} className="rounded transition-transform duration-200 group-hover:scale-105" /> {t(l.label)}</Link></li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

/* ────────────────────────── Header ────────────────────────── */
const iconButton =
  "w-11 h-11 shrink-0 flex items-center justify-center rounded-md text-gray-700 hover:text-maroon hover:bg-gray-100 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon";

const Brand = ({ onClick }) => (
  <Link to="/" onClick={onClick} className="flex items-center gap-2.5 min-w-0 sm:shrink-0" aria-label={t(["Ehan Tech home", "إيهان تيك - الرئيسية"])}>
    <img src={site.logo} alt="" width="48" height="48" className="shrink-0 w-10 h-10 lg:w-12 lg:h-12" />
    <span className="min-w-0">
      <span className="block text-lg lg:text-xl font-bold text-gray-900 leading-tight whitespace-nowrap">{t(site.shortName)}</span>
      <span className="tagline block text-[10.5px] sm:text-xs text-gray-600 leading-tight">{t(site.tagline)}</span>
    </span>
  </Link>
);

const HeaderCurtainsFurniture = () => {
  const [openMenu, setOpenMenu] = useState(null); // desktop menu label
  const [searching, setSearching] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [phone, setPhone] = useState([]); // phone menu: the menu that is open, and the part of it
  const [slim, setSlim] = useState(false); // further down the page the bar gets a shadow
  const closeTimer = useRef(null);
  const drawerList = useRef(null);
  const closeButton = useRef(null);
  const menuButton = useRef(null);
  const { pathname } = useLocation();

  // Close menus whenever the page changes.
  useEffect(() => {
    setOpenMenu(null);
    setDrawerOpen(false);
    setSearching(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setSlim(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => { drawerList.current?.scrollTo(0, 0); }, [phone]);
  useEffect(() => { if (!drawerOpen) setPhone([]); }, [drawerOpen]);

  // Escape closes menus; lock page scroll while the phone menu is open.
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && (setOpenMenu(null), setDrawerOpen(false), setSearching(false));
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    // Everything behind the open menu is out of reach, for the keyboard and for screen readers.
    const page = document.getElementById("root");
    page.inert = drawerOpen;
    const opener = menuButton.current;
    if (drawerOpen) closeButton.current?.focus();
    return () => {
      page.inert = false;
      if (drawerOpen) opener?.focus({ preventScroll: true });
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  // Links to a part of a page (#…) do their own scrolling.
  const afterNavigate = (e) => {
    if (!e?.currentTarget?.getAttribute?.("href")?.includes("#")) window.scrollTo(0, 0);
    setOpenMenu(null);
    setDrawerOpen(false);
    setSearching(false);
  };

  const hoveredAt = useRef(0);
  const hoverOpen = (label) => {
    clearTimeout(closeTimer.current);
    if (openMenu !== label) hoveredAt.current = Date.now();
    setSearching(false);
    setOpenMenu(label);
  };
  // A click right after the pointer opened the menu keeps it open instead of closing it.
  const toggle = (label) => setOpenMenu(openMenu === label && Date.now() - hoveredAt.current > 500 ? null : label);
  const hoverClose = () => { closeTimer.current = setTimeout(() => setOpenMenu(null), 150); };

  const here = (to) => to?.split(/[?#]/)[0] === pathname;
  const isActive = (m) => (m.links ? m.links.some((l) => l.to !== "/designs" && here(l.to)) : m.parts.some((d) => here(d.to) || (d.items || d.tiles).some((i) => here(i.to))));
  const nameOf = (m) => (Array.isArray(m.label) ? m.label[0] : m.label);
  const [openPhone, part] = [menus[phone[0]], menus[phone[0]]?.parts?.[phone[1]]];

  return (
    <header className="sticky top-0 lg:-top-9 z-50 text-gray-900">
      <span aria-hidden="true" className="read-line" />
      {/* ── 1. Contact line: scrolls away, the main bar stays ── */}
      <div className="hidden lg:block relative z-10 h-9 bg-maroon-deep text-white/80 text-[13px]">
        <div className="h-full max-w-[1400px] mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-6">
            <a href={`tel:${site.phone}`} className="flex items-center gap-2 hover:text-white"><FaPhoneAlt size={11} aria-hidden="true" /> <Phone /></a>
            <a href={`mailto:${site.email}`} className="flex items-center gap-2 hover:text-white"><FaEnvelope size={12} aria-hidden="true" /> {site.email}</a>
            <span className="flex items-center gap-2"><FaClock size={12} aria-hidden="true" /> {t(site.hours)}</span>
            <span className="hidden min-[1360px]:flex items-center gap-2"><FaWhatsapp size={13} aria-hidden="true" /> {t(site.whatsappHours)}</span>
          </div>
          <div className="flex items-center gap-4">
            <div role="group" aria-label={t(["Language", "اللغة"])} dir="ltr" className="flex items-center gap-3 pe-4 border-e border-white/25">
              {languages.map((l) => (
                <a key={l.code} href={pathIn(l.code, pathname)} lang={l.code} hrefLang={l.code} aria-current={l.active ? "true" : undefined} className={l.active ? "font-semibold text-white" : "hover:text-white"}>{l.name}</a>
              ))}
            </div>
            <AccessMenu slim />
            <ThemeMenu slim />
            <a href={site.social.facebook} target="_blank" rel="noreferrer" aria-label="Facebook" className="p-1 hover:text-white"><FaFacebookF size={13} /></a>
            <a href={site.social.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="p-1 hover:text-white"><FaInstagram size={14} /></a>
          </div>
        </div>
      </div>

      {/* ── 2. Main bar: brand, menus and actions in one row ── */}
      <div className={`relative bg-white border-b border-gray-200 transition-shadow duration-300 ${slim ? "shadow-lg shadow-ink/10" : "shadow-sm"}`}>
        <div className="max-w-[1400px] h-16 lg:h-[72px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-2 xl:gap-4">
          <Brand onClick={afterNavigate} />

          <nav aria-label={t(["Main", "القائمة الرئيسية"])} className="hidden xl:block self-stretch" onMouseLeave={hoverClose}>
            <ul className="h-full flex">
              {menus.map((m) => {
                const isOpen = openMenu === nameOf(m);
                return (
                  <li key={nameOf(m)} className={`h-full ${m.links ? "relative" : ""}`} onMouseEnter={() => hoverOpen(nameOf(m))}>
                    <button
                      type="button"
                      aria-haspopup="true"
                      aria-expanded={isOpen}
                      onClick={() => toggle(nameOf(m))}
                      className={`h-full px-2.5 min-[1360px]:px-3.5 2xl:px-4 flex items-center gap-1.5 text-[15px] font-semibold whitespace-nowrap border-b-[3px] border-t-[3px] border-t-transparent transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-maroon ${
                        isOpen || isActive(m) ? "border-b-maroon text-maroon" : "border-b-transparent text-gray-800 hover:text-maroon"
                      }`}
                    >
                      {t(m.label)}
                      <FaChevronDown size={9} aria-hidden="true" className={`opacity-60 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                    </button>

                    {/* Company: small list */}
                    {m.links && isOpen && (
                      <ul className="absolute end-0 top-full w-64 bg-white border border-gray-200 shadow-xl rounded-b-md py-2 z-50 animate-menuIn">
                        {m.links.map((l) => (
                          <li key={l.to}>
                            <NavLink
                              to={l.to}
                              onClick={afterNavigate}
                              className={({ isActive: a }) => `flex items-center gap-3 px-4 py-2 text-[15px] ${a ? "text-maroon font-semibold" : "text-gray-700 hover:bg-gray-50 hover:text-maroon"}`}
                            >
                              <LinkPicture to={l.to} size={36} /> {t(l.label)}
                            </NavLink>
                          </li>
                        ))}
                      </ul>
                    )}
                    {/* The other menus use the full width */}
                    {!m.links && isOpen && (
                      <div className="absolute inset-x-0 top-full bg-white border-b border-gray-200 shadow-xl z-50 animate-menuIn"><MegaMenu menu={m} onNavigate={afterNavigate} /></div>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center shrink-0 gap-1 sm:gap-2">
            <button type="button" onClick={() => { setOpenMenu(null); setSearching(!searching); }} aria-expanded={searching} className="hidden xl:flex items-center gap-2.5 h-11 w-52 min-[1360px]:w-64 px-3.5 rounded-md border border-gray-300 bg-limestone text-[15px] text-gray-700 hover:border-maroon focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon">
              <FaSearch size={14} aria-hidden="true" className="text-maroon" /> {t(["What do you need?", "ماذا تحتاج؟"])}
            </button>
            <button type="button" aria-label={t(["Search", "بحث"])} aria-expanded={searching} onClick={() => { setOpenMenu(null); setSearching(!searching); }} className={`xl:!hidden ${iconButton}`}>
              {searching ? <FaTimes size={17} aria-hidden="true" /> : <FaSearch size={16} aria-hidden="true" />}
            </button>
            <div className="lg:hidden"><LanguageSwitch /></div>
            <Link
              to="/get-quotation-qatar"
              onClick={afterNavigate}
              className="hidden md:flex items-center min-h-[44px] whitespace-nowrap bg-maroon text-white px-5 rounded-md font-semibold text-[15px] hover:bg-maroon-dark transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon"
            >
              {t(["Get a quote", "اطلب عرض سعر"])}
            </Link>
            <button ref={menuButton} type="button" aria-label={t(["Open menu", "فتح القائمة"])} aria-expanded={drawerOpen} onClick={() => setDrawerOpen(true)} className={`xl:hidden ${iconButton}`}>
              <FaBars size={20} aria-hidden="true" />
            </button>
          </div>
        </div>

        {searching && (
          <div className="absolute inset-x-0 top-full bg-white border-b border-gray-200 shadow-xl z-50 animate-menuIn">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-5"><Suspense fallback={<div className="h-12" />}><SiteSearch focus onNavigate={afterNavigate} /></Suspense></div>
          </div>
        )}
      </div>

      {/* ── 3. Phone and tablet menu (rendered on <body> so it sits above floating buttons) ── */}
      {createPortal(
        <div className={`xl:hidden fixed inset-0 z-[1000] transition-opacity duration-300 ${drawerOpen ? "opacity-100 visible" : "opacity-0 invisible"}`} aria-hidden={!drawerOpen}>
          <div className="absolute inset-0 bg-black/50" onClick={() => setDrawerOpen(false)} />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label={t(["Menu", "القائمة"])}
            className={`absolute end-0 top-0 h-[100dvh] w-full max-w-md bg-white text-gray-900 shadow-2xl flex flex-col transition-transform duration-300 ${drawerOpen ? "translate-x-0" : "ltr:translate-x-full rtl:-translate-x-full"}`}
          >
            <div className="h-16 shrink-0 px-4 flex items-center justify-between gap-2 border-b border-gray-200">
              <Brand onClick={afterNavigate} />
              <div className="flex items-center gap-1">
                <AccessMenu onRead={() => setDrawerOpen(false)} />
                <ThemeMenu />
                <button ref={closeButton} type="button" aria-label={t(["Close menu", "إغلاق القائمة"])} onClick={() => setDrawerOpen(false)} className={iconButton}>
                  <FaTimes size={20} aria-hidden="true" />
                </button>
              </div>
            </div>

            <nav ref={drawerList} aria-label={t(["Menu", "القائمة"])} className="flex-1 overflow-y-auto overscroll-contain">
              {drawerOpen && !openPhone && (
                <div className="menu-part">
                  <div className="p-4 border-b border-gray-200">
                    <Suspense fallback={<div className="h-12" />}><SiteSearch onNavigate={afterNavigate} /></Suspense>
                    <ul aria-label={t(["Often looked for", "الأكثر طلباً"])} className="mt-4 grid grid-cols-4 gap-x-2 gap-y-3">
                      {popular.map((l) => (
                        <li key={l.to}>
                          <Link to={l.to} onClick={afterNavigate} className="block text-center text-xs leading-tight text-gray-800"><LinkPicture to={l.to} className="rounded-md mb-1.5" />{t(l.label)}</Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <NavLink to="/" end onClick={afterNavigate} className={({ isActive: a }) => `flex items-center px-5 min-h-[56px] text-[17px] font-semibold border-b border-gray-200 ${a ? "text-maroon" : ""}`}>{t("Home")}</NavLink>
                  {menus.map((m, i) => (
                    <button key={nameOf(m)} type="button" onClick={() => setPhone([i])} className={`w-full flex items-center justify-between px-5 min-h-[56px] text-[17px] font-semibold text-start border-b border-gray-200 ${isActive(m) ? "text-maroon" : ""}`}>
                      {t(m.label)} <FaChevronRight size={12} aria-hidden="true" className="opacity-50 rtl:rotate-180" />
                    </button>
                  ))}
                </div>
              )}
              {openPhone && (
                <div key={phone.join()} className="menu-part pb-4">
                  <button type="button" onClick={() => setPhone(part ? [phone[0]] : [])} className="sticky top-0 z-10 w-full px-4 min-h-[56px] flex items-center gap-3 bg-limestone border-b border-gray-200 text-[17px] font-bold text-start">
                    <FaChevronLeft size={13} aria-hidden="true" className="text-maroon rtl:rotate-180" /> {t(part ? part.label : openPhone.label)}
                    <span className="sr-only">{t(["Go back", "رجوع"])}</span>
                  </button>
                  {!part && openPhone.links?.map((l) => (
                    <Link key={l.to} to={l.to} onClick={afterNavigate} className={`flex items-center gap-3 px-5 min-h-[56px] text-base border-b border-gray-100 ${here(l.to) ? "text-maroon font-semibold" : "text-gray-800"}`}><LinkPicture to={l.to} size={40} /> {t(l.label)}</Link>
                  ))}
                  {!part && openPhone.parts?.map((p, i) => (
                    <div key={p.to || t(p.label)}>
                      {p.heading && <p className="px-5 pt-4 pb-1 text-sm font-semibold text-gray-600">{t(p.heading)}</p>}
                      <button type="button" onClick={() => setPhone([phone[0], i])} className="w-full flex items-center gap-3 px-5 min-h-[56px] text-base font-medium text-start border-b border-gray-100">
                        {p.to && <LinkPicture to={p.to} size={40} />}<span className="flex-1">{t(p.label)}</span><FaChevronRight size={11} aria-hidden="true" className="opacity-40 rtl:rotate-180" />
                      </button>
                    </div>
                  ))}
                  {!part && openPhone.all && <Link to={openPhone.all.to} onClick={afterNavigate} className="flex items-center px-5 min-h-[56px] font-semibold text-maroon">{t(openPhone.all.label)}</Link>}
                  {part && (
                    <>
                      {part.to && <Link to={part.to} onClick={afterNavigate} className="flex items-center px-5 min-h-[52px] font-semibold text-maroon border-b border-gray-100">{t(["See the whole page", "افتح الصفحة كاملة"])}</Link>}
                      {(part.items || part.tiles).map((l) => <Link key={l.to} to={l.to} onClick={afterNavigate} className={`flex items-center gap-3 px-5 min-h-[56px] text-base border-b border-gray-100 ${l.to === pathname ? "text-maroon font-semibold" : "text-gray-800"}`}><LinkPicture to={l.to} size={40} /> {t(l.label)}</Link>)}
                    </>
                  )}
                </div>
              )}
            </nav>

            <div className="shrink-0 p-4 border-t border-gray-200 grid grid-cols-2 gap-3 text-[15px] font-semibold">
              <Link to="/get-quotation-qatar" onClick={afterNavigate} className="col-span-2 min-h-[48px] flex items-center justify-center rounded-md bg-maroon text-white">{t(["Get a quote", "اطلب عرض سعر"])}</Link>
              <a href={`tel:${site.phone}`} className="min-h-[48px] flex items-center justify-center gap-2 rounded-md border border-gray-300"><FaPhoneAlt size={14} aria-hidden="true" /> {t(["Call", "اتصل"])}</a>
              <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer" className="min-h-[48px] flex items-center justify-center gap-2 rounded-md border border-gray-300"><FaWhatsapp size={18} className="text-[#1DA851]" aria-hidden="true" /> {t(["WhatsApp", "واتساب"])}</a>
            </div>
          </aside>
        </div>,
        document.body
      )}

      <style>{`
        @keyframes menuIn { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }
        @keyframes menuPart { from { opacity: 0; transform: translateX(10px); } to { opacity: 1; transform: none; } }
        .animate-menuIn { animation: menuIn .18s ease-out; }
        .menu-part { animation: menuPart .2s ease-out; }
        @media (prefers-reduced-motion: reduce) { .animate-menuIn, .menu-part { animation: none; } }
      `}</style>
    </header>
  );
};

export default HeaderCurtainsFurniture;
