import { NavLink, Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  FaTimes, FaSearch, FaBars, FaChevronDown, FaPhoneAlt, FaEnvelope, FaClock,
  FaFacebookF, FaInstagram, FaPlus, FaWhatsapp, FaArrowRight, FaGlobe,
} from "react-icons/fa";
import { navGroups, companyLinks, allLinks } from "../../../data/navigation";
import { documentMenu, getToolPage, toolGroups } from "../../../data/tools";
import { pageShops, shops } from "../../../data/shop";
import { site } from "../../../data/site";
import { isArabic, pathIn, t } from "../../../i18n";
import Phone from "../../reusable/Phone";
import ThemeMenu from "../ThemeMenu";


/* ────────────────────────── Language ────────────────────────── */
// Opens the same page in the other language. Arabic pages live under /ar and
// read right to left. Plain links, because the whole page has to reload.
const guidePage = "/services-in-your-language-qatar";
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

/* ─────────────────────────── Search ─────────────────────────── */
// Searches every service and company page, not just the current one.
const SiteSearch = ({ onNavigate }) => {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const boxRef = useRef(null);
  const inputRef = useRef(null);
  useEffect(() => inputRef.current?.focus(), []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const words = q.split(/\s+/);
    return allLinks
      .filter((l) => words.every((w) => `${l.label} ${l.group} ${t(l.label)} ${t(l.group)}`.toLowerCase().includes(w)))
      .slice(0, 8);
  }, [query]);

  useEffect(() => {
    const close = (e) => boxRef.current && !boxRef.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const go = (link) => {
    if (!link) return;
    navigate(link.to);
    window.scrollTo(0, 0);
    setQuery("");
    setOpen(false);
    onNavigate?.();
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Enter") go(results[active]);
    else if (e.key === "Escape") setOpen(false);
  };

  return (
    <div ref={boxRef} className="relative">
      <label htmlFor="site-search" className="sr-only">{t(["Search services", "ابحث عن خدمة"])}</label>
      <input
        id="site-search"
        ref={inputRef}
        type="search"
        value={query}
        autoComplete="off"
        onChange={(e) => { setQuery(e.target.value); setActive(0); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder={t(["Search services...", "ابحث عن خدمة..."])}
        className="w-full ps-4 pe-11 py-3 text-base text-gray-800 bg-white border border-gray-300 rounded-md focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20 focus:bg-white transition-all"
      />
      <button
        type="button"
        aria-label={t(["Search", "بحث"])}
        onClick={() => go(results[active])}
        className="absolute end-1 top-1 bottom-1 w-11 bg-maroon hover:bg-maroon-dark rounded text-white flex items-center justify-center transition-colors"
      >
        <FaSearch size={13} />
      </button>

      {open && query.trim() && (
        <ul className="absolute left-0 right-0 top-full mt-2 bg-white rounded-md shadow-2xl border border-gray-200 overflow-hidden z-[70] max-h-80 overflow-y-auto">
          {results.length ? (
            results.map((r, i) => (
              <li key={r.to}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(r)}
                  className={`w-full text-start px-4 py-2.5 flex items-center justify-between gap-3 transition-colors ${i === active ? "bg-maroon/5" : ""}`}
                >
                  <span>
                    <span className="block text-base font-medium text-gray-900">{t(r.label)}</span>
                    <span className="block text-[13px] text-gray-600">{t(r.group)}</span>
                  </span>
                  <FaArrowRight size={10} className="text-maroon shrink-0 rtl:rotate-180" />
                </button>
              </li>
            ))
          ) : (
            <li className="px-4 py-3 text-sm text-gray-500">{t(["No matching services. Try another word.", "لا توجد خدمة مطابقة. جرّب كلمة أخرى."])}</li>
          )}
        </ul>
      )}
    </div>
  );
};

/* ─────────────────────── Menu data ─────────────────────── */
// Shop pages list their products; a product opens the page's order form with it chosen.
const productLinks = (to) =>
  (pageShops[to] || []).flatMap((key) => shops[key].flatMap((g) => g.items)).map((item) => ({ label: item.label, to: `${to}?item=${item.id}#order` }));

const menuGroups = navGroups.map((g) =>
  g.label !== "Shops"
    ? g
    : {
        ...g,
        sections: g.divisions.map((d) => ({ ...d, pages: d.items.map((page) => ({ ...page, products: productLinks(page.to) })) })),
      },
);

const toolsGroup = {
  label: "Tools",
  all: { label: ["All tools", "جميع الأدوات"], to: "/tools" },
  divisions: toolGroups.filter((g) => g.label[0] !== "Office documents").map((g) => ({ label: g.label, items: g.tools.map(getToolPage).map((p) => ({ label: p.label, to: p.to })) })),
};

const documentsGroup = { label: "Documents", divisions: documentMenu };

/* ─────────────────────── Desktop mega menu ─────────────────────── */
const SHOW = 7;

/** Shops: each shop with its products, under its division. */
const ShopMenu = ({ group, onNavigate }) => (
  <div className="max-w-[1400px] mx-auto px-6 py-7 space-y-7">
    {group.sections.map((d) => (
      <div key={d.to}>
        <Link to={d.to} onClick={onNavigate} className="inline-flex items-center gap-2 text-base font-bold text-gray-900 hover:text-maroon">
          {t(d.label)} <FaArrowRight size={9} className="rtl:rotate-180" />
        </Link>
        <div className="mt-3 grid grid-cols-4 gap-x-8 gap-y-6">
          {d.pages.map((page) => (
            <div key={page.to}>
              <Link to={page.to} onClick={onNavigate} className="block text-[15px] font-semibold text-maroon pb-2 mb-2 border-b border-gray-200 hover:border-maroon transition-colors">
                {t(page.label)}
              </Link>
              <ul className="space-y-0.5">
                {page.products.slice(0, SHOW).map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} onClick={onNavigate} className="block py-1 text-[14.5px] text-gray-600 hover:text-maroon transition-colors">{t(l.label)}</Link>
                  </li>
                ))}
                {page.products.length > SHOW && (
                  <li>
                    <Link to={`${page.to}#order`} onClick={onNavigate} className="inline-flex items-center gap-1.5 py-1 text-[14.5px] font-semibold text-maroon hover:underline">
                      {t([`All ${page.products.length} products`, `كل المنتجات (${page.products.length})`])} <FaArrowRight size={9} className="rtl:rotate-180" />
                    </Link>
                  </li>
                )}
              </ul>
            </div>
          ))}
        </div>
      </div>
    ))}
  </div>
);

const MegaMenu = ({ group, onNavigate }) => {
  const cols = group.divisions.length;
  const grid = cols >= 6 ? "grid-cols-3 xl:grid-cols-6" : cols === 5 ? "grid-cols-5" : cols === 4 ? "grid-cols-4" : "grid-cols-3";
  return (
    <div className="max-w-[1400px] mx-auto px-6 py-8">
      <div className={`grid ${grid} gap-x-8 gap-y-8`}>
        {group.divisions.map((d) => (
          <div key={d.to || t(d.label)}>
            {d.to ? (
              <Link
                to={d.to}
                onClick={onNavigate}
                className="group/title flex items-center gap-2 text-[15px] font-semibold text-maroon pb-2.5 mb-2.5 border-b border-gray-200 hover:border-maroon transition-colors"
              >
                {t(d.label)}
                <FaArrowRight size={9} className="opacity-0 group-hover/title:opacity-100 rtl:rotate-180 transition-opacity" />
              </Link>
            ) : (
              <p className="text-[15px] font-semibold text-maroon pb-2.5 mb-2.5 border-b border-gray-200">{t(d.label)}</p>
            )}
            <ul className="space-y-0.5">
              {d.items.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} onClick={onNavigate} className="block py-1.5 text-[14.5px] text-gray-700 hover:text-maroon">{t(item.label)}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {group.all && (
        <Link to={group.all.to} onClick={onNavigate} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-maroon hover:underline">
          {t(group.all.label)} <FaArrowRight size={10} className="rtl:rotate-180" />
        </Link>
      )}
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
      <span className="block text-lg lg:text-xl font-bold text-gray-900 leading-tight">{t(site.shortName)}</span>
      <span className="block text-[10.5px] sm:text-xs text-gray-600 leading-tight">{t(site.tagline)}</span>
    </span>
  </Link>
);

const HeaderCurtainsFurniture = () => {
  const [openMenu, setOpenMenu] = useState(null); // desktop menu label
  const [searching, setSearching] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState(null); // phone menu: open group and division
  const [openDivision, setOpenDivision] = useState(null);
  const closeTimer = useRef(null);
  const closeButton = useRef(null);
  const { pathname } = useLocation();

  // Close menus whenever the page changes.
  useEffect(() => {
    setOpenMenu(null);
    setDrawerOpen(false);
    setSearching(false);
  }, [pathname]);

  // Escape closes menus; lock page scroll while the phone menu is open.
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && (setOpenMenu(null), setDrawerOpen(false), setSearching(false));
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    if (drawerOpen) closeButton.current?.focus();
    return () => {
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
  const isActive = (m) => (m.links ? m.links.some((l) => here(l.to)) : m.divisions.some((d) => here(d.to) || d.items.some((i) => here(i.to))));
  const big = [...menuGroups, documentsGroup, toolsGroup];
  const menus = [...big, { label: "Company", links: [...companyLinks, { label: "Contact Us", to: "/contact" }] }];

  return (
    <header className="sticky top-0 lg:-top-9 z-50 text-gray-900">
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
              <Link to={guidePage} onClick={afterNavigate} className="flex items-center gap-1.5 hover:text-white"><FaGlobe size={12} aria-hidden="true" /> {t(["More languages", "لغات أخرى"])}</Link>
            </div>
            <ThemeMenu slim />
            <a href={site.social.facebook} target="_blank" rel="noreferrer" aria-label="Facebook" className="p-1 hover:text-white"><FaFacebookF size={13} /></a>
            <a href={site.social.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="p-1 hover:text-white"><FaInstagram size={14} /></a>
          </div>
        </div>
      </div>

      {/* ── 2. Main bar: brand, menus and actions in one row ── */}
      <div className="relative bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-[1400px] h-16 lg:h-[72px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-2 xl:gap-4">
          <Brand onClick={afterNavigate} />

          <nav aria-label={t(["Main", "القائمة الرئيسية"])} className="hidden xl:block self-stretch" onMouseLeave={hoverClose}>
            <ul className="h-full flex">
              {menus.map((m) => {
                const isOpen = openMenu === m.label;
                return (
                  <li key={m.label} className={`h-full ${m.links ? "relative" : ""}`} onMouseEnter={() => hoverOpen(m.label)}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggle(m.label)}
                      className={`h-full px-2 min-[1360px]:px-3 2xl:px-4 flex items-center gap-1.5 text-[14.5px] font-medium whitespace-nowrap border-b-[3px] border-t-[3px] border-t-transparent transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-maroon ${
                        isOpen || isActive(m) ? "border-b-maroon text-maroon" : "border-b-transparent text-gray-800 hover:text-maroon"
                      }`}
                    >
                      {t(m.label)}
                      <FaChevronDown size={9} aria-hidden="true" className={`opacity-60 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                    </button>

                    {/* Company: small list */}
                    {m.links && isOpen && (
                      <ul className="absolute end-0 top-full w-56 bg-white border border-gray-200 shadow-xl rounded-b-md py-2 z-50 animate-menuIn">
                        {m.links.map((l) => (
                          <li key={l.to}>
                            <NavLink
                              to={l.to}
                              onClick={afterNavigate}
                              className={({ isActive: a }) => `block px-5 py-2.5 text-[15px] ${a ? "text-maroon font-semibold" : "text-gray-700 hover:bg-gray-50 hover:text-maroon"}`}
                            >
                              {t(l.label)}
                            </NavLink>
                          </li>
                        ))}
                      </ul>
                    )}
                    {/* The other menus use the full width */}
                    {!m.links && isOpen && (
                      <div className="absolute inset-x-0 top-full bg-white border-b border-gray-200 shadow-xl z-50 max-h-[78vh] overflow-y-auto animate-menuIn">
                        {m.sections ? <ShopMenu group={m} onNavigate={afterNavigate} /> : <MegaMenu group={m} onNavigate={afterNavigate} />}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center shrink-0 gap-1 sm:gap-2">
            <button type="button" aria-label={t(["Search", "بحث"])} aria-expanded={searching} onClick={() => { setOpenMenu(null); setSearching(!searching); }} className={iconButton}>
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
            <button type="button" aria-label={t(["Open menu", "فتح القائمة"])} aria-expanded={drawerOpen} onClick={() => setDrawerOpen(true)} className={`xl:hidden ${iconButton}`}>
              <FaBars size={20} aria-hidden="true" />
            </button>
          </div>
        </div>

        {searching && (
          <div className="absolute inset-x-0 top-full bg-white border-b border-gray-200 shadow-xl z-50 animate-menuIn">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-5"><SiteSearch onNavigate={afterNavigate} /></div>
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
                <ThemeMenu />
                <button ref={closeButton} type="button" aria-label={t(["Close menu", "إغلاق القائمة"])} onClick={() => setDrawerOpen(false)} className={iconButton}>
                  <FaTimes size={20} aria-hidden="true" />
                </button>
              </div>
            </div>

            <nav aria-label={t(["Menu", "القائمة"])} className="flex-1 overflow-y-auto overscroll-contain">
              <NavLink to="/" end onClick={afterNavigate} className={({ isActive: a }) => `flex items-center px-5 min-h-[56px] text-[17px] font-medium border-b border-gray-200 ${a ? "text-maroon" : ""}`}>
                {t("Home")}
              </NavLink>
              {menus.map((m) => {
                const gOpen = openGroup === m.label;
                // Shops list each shop page with its products; other groups their divisions and pages.
                const rows = m.links ? [] : m.sections ? m.sections.flatMap((d) => d.pages.map((p) => ({ label: p.label, to: p.to, items: p.products }))) : m.divisions;
                return (
                  <div key={m.label} className="border-b border-gray-200">
                    <button
                      type="button"
                      aria-expanded={gOpen}
                      onClick={() => { setOpenGroup(gOpen ? null : m.label); setOpenDivision(null); }}
                      className={`w-full flex items-center justify-between px-5 min-h-[56px] text-[17px] font-medium text-start ${gOpen || isActive(m) ? "text-maroon" : ""}`}
                    >
                      {t(m.label)}
                      <FaChevronDown size={12} aria-hidden="true" className={`opacity-60 transition-transform ${gOpen ? "rotate-180" : ""}`} />
                    </button>
                    {gOpen && (
                      <div className="pb-3 bg-gray-50">
                        {m.links?.map((l) => (
                          <Link key={l.to} to={l.to} onClick={afterNavigate} className={`flex items-center ps-8 pe-5 min-h-[48px] text-base ${here(l.to) ? "text-maroon font-semibold" : "text-gray-700"}`}>{t(l.label)}</Link>
                        ))}
                        {rows.map((d) => {
                          const key = d.to || t(d.label);
                          const dOpen = openDivision === key;
                          return (
                            <div key={key}>
                              <button
                                type="button"
                                aria-expanded={dOpen}
                                onClick={() => setOpenDivision(dOpen ? null : key)}
                                className={`w-full flex items-center justify-between ps-8 pe-5 min-h-[48px] text-base text-start ${dOpen ? "font-semibold text-gray-900" : "text-gray-700"}`}
                              >
                                {t(d.label)}
                                <FaPlus size={11} aria-hidden="true" className={`opacity-50 shrink-0 transition-transform ${dOpen ? "rotate-45" : ""}`} />
                              </button>
                              {dOpen && (
                                <ul className="ms-8 me-5 mb-3 border-s-2 border-maroon">
                                  {d.to && (
                                    <li><Link to={d.to} onClick={afterNavigate} className="flex items-center ps-4 min-h-[44px] font-semibold text-maroon">{t(["Overview", "نظرة عامة"])}</Link></li>
                                  )}
                                  {d.items.map((i) => (
                                    <li key={i.to}>
                                      <Link to={i.to} onClick={afterNavigate} className={`flex items-center ps-4 min-h-[44px] ${i.to === pathname ? "text-maroon font-semibold" : "text-gray-600"}`}>{t(i.label)}</Link>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          );
                        })}
                        {m.all && <Link to={m.all.to} onClick={afterNavigate} className="flex items-center ps-8 min-h-[48px] font-semibold text-maroon">{t(m.all.label)}</Link>}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            <Link to={guidePage} onClick={afterNavigate} className="shrink-0 flex items-center gap-2.5 px-5 min-h-[48px] border-t border-gray-200 text-[15px] font-semibold text-maroon"><FaGlobe size={15} aria-hidden="true" /> <bdi>हिन्दी, தமிழ், Filipino, ไทย, বাংলা, اردو</bdi></Link>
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
        .animate-menuIn { animation: menuIn .18s ease-out; }
        @media (prefers-reduced-motion: reduce) { .animate-menuIn { animation: none; } }
      `}</style>
    </header>
  );
};

export default HeaderCurtainsFurniture;
