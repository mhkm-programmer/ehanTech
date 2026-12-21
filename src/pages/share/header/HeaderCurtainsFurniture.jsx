import { NavLink, Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  FaTimes, FaSearch, FaBars, FaChevronDown, FaPhoneAlt, FaEnvelope, FaClock,
  FaFacebookF, FaFileInvoice, FaInstagram, FaWhatsapp, FaArrowRight,
} from "react-icons/fa";
import { navGroups, companyLinks, allLinks } from "../../../data/navigation";
import { getToolPage, toolGroups } from "../../../data/tools";
import { pageShops, shops } from "../../../data/shop";
import { site } from "../../../data/site";
import { isArabic, pathIn, t } from "../../../i18n";
import Phone from "../../reusable/Phone";
import ThemeMenu from "../ThemeMenu";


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
          className={`min-w-[2rem] h-9 px-1.5 sm:px-2 lg:px-3 flex items-center justify-center rounded transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-maroon ${
            l.active ? "bg-maroon text-white" : "text-gray-700 hover:text-maroon"
          }`}
        >
          <span className="lg:hidden">{l.short}</span>
          <span className="hidden lg:inline">{l.name}</span>
        </a>
      ))}
    </div>
  );
};

/* ─────────────────────────── Search ─────────────────────────── */
// Searches every service and company page, not just the current one.
const SiteSearch = ({ onNavigate, autoFocus = false, className = "" }) => {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const boxRef = useRef(null);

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
    <div ref={boxRef} className={`relative ${className}`}>
      <label htmlFor={autoFocus ? "search-mobile" : "search-desktop"} className="sr-only">{t(["Search services", "ابحث عن خدمة"])}</label>
      <input
        id={autoFocus ? "search-mobile" : "search-desktop"}
        type="search"
        value={query}
        autoComplete="off"
        onChange={(e) => { setQuery(e.target.value); setActive(0); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder={t(["Search services...", "ابحث عن خدمة..."])}
        className="w-full ps-4 pe-11 py-2.5 text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-full focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20 focus:bg-white transition-all"
      />
      <button
        type="button"
        aria-label={t(["Search", "بحث"])}
        onClick={() => go(results[active])}
        className="absolute end-1 top-1 bottom-1 w-9 bg-maroon hover:bg-maroon-dark rounded-full text-white flex items-center justify-center transition-colors"
      >
        <FaSearch size={13} />
      </button>

      {open && query.trim() && (
        <ul className="absolute left-0 right-0 top-full mt-2 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden z-[70] max-h-80 overflow-y-auto">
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
                    <span className="block text-sm font-semibold text-gray-800">{t(r.label)}</span>
                    <span className="block text-[11px] text-gray-400 uppercase tracking-wider">{t(r.group)}</span>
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
  g.label !== "Shops & Retail"
    ? g
    : {
        ...g,
        sections: g.divisions.map((d) => ({ ...d, pages: d.items.map((page) => ({ ...page, products: productLinks(page.to) })) })),
      },
);

const toolsGroup = {
  label: "Tools",
  all: { label: ["All tools", "جميع الأدوات"], to: "/tools" },
  divisions: toolGroups.map((g) => ({ label: g.label, items: g.tools.map(getToolPage).map((p) => ({ label: p.label, to: p.to })) })),
};

/* ─────────────────────── Desktop mega menu ─────────────────────── */
const SHOW = 7;

/** Shops: each shop with its products, under its division. */
const ShopMenu = ({ group, onNavigate }) => (
  <div className="max-w-[1400px] mx-auto px-6 py-7 space-y-7">
    {group.sections.map((d) => (
      <div key={d.to}>
        <Link to={d.to} onClick={onNavigate} className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-500 hover:text-maroon">
          {t(d.label)} <FaArrowRight size={9} className="rtl:rotate-180" />
        </Link>
        <div className="mt-3 grid grid-cols-4 gap-x-8 gap-y-6">
          {d.pages.map((page) => (
            <div key={page.to}>
              <Link to={page.to} onClick={onNavigate} className="block text-[14px] font-bold text-maroon pb-2 mb-2 border-b-2 border-maroon/15 hover:border-maroon transition-colors">
                {t(page.label)}
              </Link>
              <ul className="space-y-0.5">
                {page.products.slice(0, SHOW).map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} onClick={onNavigate} className="block py-1 text-[13px] text-gray-600 hover:text-maroon transition-colors">{t(l.label)}</Link>
                  </li>
                ))}
                {page.products.length > SHOW && (
                  <li>
                    <Link to={`${page.to}#order`} onClick={onNavigate} className="inline-flex items-center gap-1.5 py-1 text-[13px] font-semibold text-maroon hover:underline">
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
                className="group/title flex items-center gap-2 text-[13px] font-bold uppercase tracking-wider text-maroon pb-3 mb-3 border-b-2 border-maroon/15 hover:border-maroon transition-colors"
              >
                {t(d.label)}
                <FaArrowRight size={9} className="opacity-0 group-hover/title:opacity-100 rtl:rotate-180 transition-opacity" />
              </Link>
            ) : (
              <p className="text-[13px] font-bold uppercase tracking-wider text-maroon pb-3 mb-3 border-b-2 border-maroon/15">{t(d.label)}</p>
            )}
            <ul className="space-y-0.5">
              {d.items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      `block py-1.5 text-[13.5px] transition-colors ${isActive ? "text-maroon font-semibold" : "text-gray-600 hover:text-maroon"}`
                    }
                  >
                    {t(item.label)}
                  </NavLink>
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
const HeaderCurtainsFurniture = () => {
  const [openMenu, setOpenMenu] = useState(null); // desktop mega menu label
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState(null); // mobile accordion
  const [openDivision, setOpenDivision] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const closeTimer = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus whenever the page changes.
  useEffect(() => {
    setOpenMenu(null);
    setDrawerOpen(false);
  }, [pathname]);

  // Escape closes menus; lock page scroll while the drawer is open.
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && (setOpenMenu(null), setDrawerOpen(false));
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  const afterNavigate = () => {
    window.scrollTo(0, 0);
    setOpenMenu(null);
    setDrawerOpen(false);
  };

  const hoveredAt = useRef(0);
  const hoverOpen = (label) => {
    clearTimeout(closeTimer.current);
    if (openMenu !== label) hoveredAt.current = Date.now();
    setOpenMenu(label);
  };
  // A click right after the pointer opened the menu keeps it open instead of closing it.
  const toggle = (label) => setOpenMenu(openMenu === label && Date.now() - hoveredAt.current > 500 ? null : label);
  const hoverClose = () => { closeTimer.current = setTimeout(() => setOpenMenu(null), 150); };

  const groupIsActive = (g) => g.divisions.some((d) => d.to === pathname || d.items.some((i) => i.to === pathname));
  const big = [...menuGroups, toolsGroup];

  const topLink = ({ isActive }) =>
    `relative flex items-center gap-1.5 px-3 xl:px-5 py-4 text-[13px] xl:text-sm font-semibold tracking-wide whitespace-nowrap transition-colors ${
      isActive ? "text-[#fbe29f]" : "text-white hover:text-[#fbe29f]"
    }`;

  const menus = [...big, { label: "Company", links: companyLinks }];

  return (
    <header className="sticky top-0 z-50 bg-white text-gray-900 shadow-lg">
      {/* ── 1. Top contact bar (large screens) ── */}
      <div className="hidden lg:block bg-[#0b0c10] text-gray-400 text-[11px] font-semibold tracking-wider uppercase">
        <div className="max-w-[1400px] mx-auto px-6 py-2 flex justify-between items-center">
          <div className="flex gap-6">
            <a href={`tel:${site.phone}`} className="flex items-center gap-2 hover:text-[#fbe29f] transition-colors">
              <FaPhoneAlt className="text-maroon" /> <Phone />
            </a>
            <a href={`mailto:${site.email}`} className="flex items-center gap-2 normal-case hover:text-[#fbe29f] transition-colors">
              <FaEnvelope className="text-maroon" /> {site.email}
            </a>
            <span className="hidden xl:flex items-center gap-2">
              <FaClock className="text-maroon" /> {t(site.hours)}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-gray-600">{t(["Follow us", "تابعنا"])}</span>
            <a href={site.social.facebook} target="_blank" rel="noreferrer" aria-label="Facebook" className="hover:text-white transition-colors"><FaFacebookF size={13} /></a>
            <a href={site.social.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="hover:text-white transition-colors"><FaInstagram size={14} /></a>
          </div>
        </div>
      </div>

      {/* ── 2. Brand bar ── */}
      <div className="bg-white">
        <div className={`max-w-[1400px] mx-auto px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4 transition-all duration-300 ${isScrolled ? "py-2.5" : "py-3 md:py-4"}`}>
          <Link to="/" onClick={afterNavigate} className="flex items-center gap-2 sm:gap-3 min-w-0 sm:shrink-0 group" aria-label={t(["Ehan Tech home", "إيهان تيك - الرئيسية"])}>
            <img src={site.logo} alt="" width="56" height="56" className="shrink-0 w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14" />
            <div className="min-w-0">
              <span className="block text-base sm:text-xl md:text-2xl font-black text-gray-900 tracking-tight leading-none uppercase">
                {t(site.shortName)}
              </span>
              <span className="block text-maroon text-[9px] sm:text-[10px] font-bold uppercase tracking-normal sm:tracking-[0.15em] mt-0.5 leading-tight sm:whitespace-nowrap">
                {t(site.tagline)}
              </span>
            </div>
          </Link>

          <div className="flex items-center shrink-0 gap-2 sm:gap-3 lg:gap-4">
            <LanguageSwitch />
            <ThemeMenu />
            <SiteSearch className="hidden md:block w-44 lg:w-64 xl:w-72" />
            <Link
              to="/get-quotation-qatar"
              className="hidden md:flex items-center gap-2 whitespace-nowrap bg-gray-900 text-white px-4 lg:px-6 py-2.5 rounded-full font-bold uppercase text-[11px] lg:text-xs tracking-wider hover:bg-maroon transition-all shadow-md"
            >
              <FaFileInvoice className="text-sm" aria-hidden="true" /> {t(["Get Quote", "اطلب عرض سعر"])}
            </Link>
            <button
              type="button"
              aria-label={t(["Open menu", "فتح القائمة"])}
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden w-11 h-11 flex items-center justify-center rounded-lg bg-gray-50 text-maroon border border-gray-200 hover:bg-gray-100 transition-colors"
            >
              <FaBars size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* ── 3. Desktop navigation (large screens) ── */}
      <nav aria-label={t(["Main", "القائمة الرئيسية"])} className="hidden lg:block relative bg-maroon" onMouseLeave={hoverClose}>
        <ul className="max-w-[1400px] mx-auto px-6 flex justify-center">
          <li>
            <NavLink to="/" end onClick={afterNavigate} className={topLink}>{t("Home")}</NavLink>
          </li>
          {menus.map((m) => {
            const isOpen = openMenu === m.label;
            const isActive = m.links ? m.links.some((l) => l.to === pathname) : groupIsActive(m);
            return (
              <li key={m.label} className={m.links ? "relative" : ""} onMouseEnter={() => hoverOpen(m.label)}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-haspopup="true"
                  onClick={() => toggle(m.label)}
                  className={`${topLink({ isActive })} ${isOpen ? "bg-maroon-dark" : ""}`}
                >
                  {t(m.label)}
                  <FaChevronDown className={`text-[9px] opacity-80 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                  {isActive && <span className="absolute left-3 right-3 xl:left-5 xl:right-5 bottom-2 h-0.5 bg-[#fbe29f] rounded-full" />}
                </button>

                {/* Company: small dropdown */}
                {m.links && isOpen && (
                  <ul className="absolute end-0 top-full w-56 bg-white shadow-2xl border-t-[3px] border-maroon rounded-b-lg overflow-hidden py-1 z-50">
                    {m.links.map((l) => (
                      <li key={l.to}>
                        <NavLink
                          to={l.to}
                          onClick={afterNavigate}
                          className={({ isActive: a }) => `block px-5 py-2.5 text-sm transition-colors ${a ? "text-maroon font-semibold bg-gray-50" : "text-gray-700 hover:bg-gray-50 hover:text-maroon"}`}
                        >
                          {t(l.label)}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
          <li>
            <NavLink to="/contact" onClick={afterNavigate} className={topLink}>{t("Contact Us")}</NavLink>
          </li>
        </ul>

        {/* Service groups: full-width mega menu */}
        {big.map(
          (g) =>
            openMenu === g.label && (
              <div
                key={g.label}
                onMouseEnter={() => hoverOpen(g.label)}
                className="absolute left-0 right-0 top-full bg-white shadow-2xl border-t-[3px] border-maroon z-50 max-h-[75vh] overflow-y-auto animate-menuIn"
              >
                {g.sections ? <ShopMenu group={g} onNavigate={afterNavigate} /> : <MegaMenu group={g} onNavigate={afterNavigate} />}
              </div>
            )
        )}
      </nav>

      {/* ── 4. Mobile / tablet drawer (rendered on <body> so it sits above floating buttons) ── */}
      {createPortal(
      <div
        className={`lg:hidden fixed inset-0 z-[1000] transition-opacity duration-300 ${drawerOpen ? "opacity-100 visible" : "opacity-0 invisible"}`}
        aria-hidden={!drawerOpen}
      >
        <div className="absolute inset-0 bg-black/50" onClick={() => setDrawerOpen(false)} />
        <aside
          role="dialog"
          aria-label="Menu"
          className={`absolute end-0 top-0 h-full w-full max-w-sm bg-white shadow-2xl flex flex-col transition-transform duration-300 ${drawerOpen ? "translate-x-0" : "ltr:translate-x-full rtl:-translate-x-full"}`}
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <span className="font-black uppercase tracking-tight text-lg">{t(site.shortName)}</span>
            <button
              type="button"
              aria-label={t(["Close menu", "إغلاق القائمة"])}
              onClick={() => setDrawerOpen(false)}
              className="w-10 h-10 flex items-center justify-center rounded-lg bg-gray-50 text-gray-600 hover:text-maroon"
            >
              <FaTimes size={18} />
            </button>
          </div>

          <div className="px-5 py-4 border-b border-gray-100">
            <SiteSearch autoFocus onNavigate={afterNavigate} />
          </div>

          <nav aria-label="Mobile" className="flex-1 overflow-y-auto">
            <NavLink to="/" end onClick={afterNavigate} className={({ isActive }) => `block px-5 py-4 font-bold text-sm border-b border-gray-100 ${isActive ? "text-maroon" : "text-gray-800"}`}>
              {t("Home")}
            </NavLink>

            {big.map((g) => {
              const gOpen = openGroup === g.label;
              // Shops list each shop page with its products; other groups their divisions and pages.
              const rows = g.sections ? g.sections.flatMap((d) => d.pages.map((p) => ({ label: p.label, to: p.to, items: p.products }))) : g.divisions;
              return (
                <div key={g.label} className="border-b border-gray-100">
                  <button
                    type="button"
                    aria-expanded={gOpen}
                    onClick={() => { setOpenGroup(gOpen ? null : g.label); setOpenDivision(null); }}
                    className={`w-full flex items-center justify-between px-5 py-4 font-bold text-sm text-start ${gOpen ? "text-maroon" : "text-gray-800"}`}
                  >
                    {t(g.label)}
                    <FaChevronDown size={11} className={`transition-transform ${gOpen ? "rotate-180" : ""}`} />
                  </button>
                  {gOpen && (
                    <div className="bg-gray-50 pb-2">
                      {rows.map((d) => {
                        const key = d.to || t(d.label);
                        const dOpen = openDivision === key;
                        return (
                          <div key={key}>
                            <div className="flex items-center">
                              {d.to ? (
                                <NavLink
                                  to={d.to}
                                  onClick={afterNavigate}
                                  className={({ isActive }) => `flex-1 ps-8 pe-2 py-3 text-[13px] font-semibold ${isActive ? "text-maroon" : "text-gray-700"}`}
                                >
                                  {t(d.label)}
                                </NavLink>
                              ) : (
                                <button type="button" onClick={() => setOpenDivision(dOpen ? null : key)} className="flex-1 ps-8 pe-2 py-3 text-[13px] font-semibold text-gray-700 text-start">{t(d.label)}</button>
                              )}
                              <button
                                type="button"
                                aria-label={t([`Show ${t(d.label)}`, `عرض ${t(d.label)}`])}
                                aria-expanded={dOpen}
                                onClick={() => setOpenDivision(dOpen ? null : key)}
                                className="w-12 h-11 flex items-center justify-center text-gray-400 hover:text-maroon"
                              >
                                <FaChevronDown size={10} className={`transition-transform ${dOpen ? "rotate-180" : ""}`} />
                              </button>
                            </div>
                            {dOpen && (
                              <ul className="ms-8 me-5 mb-2 bg-white border-s-[3px] border-maroon rounded-e-md overflow-hidden">
                                {d.items.map((i) => (
                                  <li key={i.to}>
                                    <NavLink
                                      to={i.to}
                                      onClick={afterNavigate}
                                      className={({ isActive }) => `block px-4 py-2.5 text-sm border-b border-gray-50 last:border-0 ${isActive ? "text-maroon font-semibold" : "text-gray-600"}`}
                                    >
                                      {t(i.label)}
                                    </NavLink>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            {[["Company", [...companyLinks, { label: "Contact Us", to: "/contact" }]]].map(([heading, links]) => (
            <div key={heading}>
            <div className="px-5 pt-5 pb-2 text-[11px] font-bold uppercase tracking-widest text-gray-400">{t(heading)}</div>
            <div className="grid grid-cols-2 px-3 pb-4">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  onClick={afterNavigate}
                  className={({ isActive }) => `px-2 py-2.5 text-sm font-medium ${isActive ? "text-maroon" : "text-gray-700"}`}
                >
                  {t(l.label)}
                </NavLink>
              ))}
            </div>
            </div>
            ))}
          </nav>

          <div className="bg-[#0b0c10] px-5 py-5 grid grid-cols-3 gap-2 text-center text-[11px] font-semibold uppercase tracking-wider">
            <a href={`tel:${site.phone}`} className="flex flex-col items-center gap-1.5 text-gray-300 hover:text-white">
              <FaPhoneAlt className="text-[#fbe29f]" /> {t(["Call", "اتصل"])}
            </a>
            <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer" className="flex flex-col items-center gap-1.5 text-gray-300 hover:text-white">
              <FaWhatsapp className="text-[#25D366]" size={15} /> {t(["WhatsApp", "واتساب"])}
            </a>
            <a href={`mailto:${site.email}`} className="flex flex-col items-center gap-1.5 text-gray-300 hover:text-white">
              <FaEnvelope className="text-[#fbe29f]" /> {t(["Email", "البريد"])}
            </a>
          </div>
        </aside>
      </div>,
        document.body
      )}

      <style>{`
        @keyframes menuIn { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }
        .animate-menuIn { animation: menuIn .18s ease-out; }
      `}</style>
    </header>
  );
};

export default HeaderCurtainsFurniture;
