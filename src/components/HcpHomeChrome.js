'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import CatalogImage from './CatalogImage';
import Logo from './Logo';
import { useCatalog } from '../context/CatalogContext';
import { STYLE_MENU_ITEMS } from '../data/boxStyles';
import { MATERIAL_MENU_ITEMS } from '../data/shopByMaterial';
import { listedIndustries } from '../data/industries';
import { site } from '../data/site';
import styles from './HcpHomeChrome.module.css';

const navLinks = [
  { label: 'Others', href: '/others' },
  { label: 'About', href: '/about' },
  { label: 'Blog', href: '/updates' },
];

function styleMenuLabel(title) {
  return String(title || '').replace(/^Custom\s+/i, '');
}

function materialMenuLabel(title) {
  return String(title || '')
    .replace(/\s+Packaging$/i, '')
    .replace(/\s*\/\s*/g, ' / ');
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function FacebookGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M14 21v-8h3l.5-3H14V8.2c0-1 .3-1.7 1.8-1.7H18V3.8c-.4-.1-1.6-.2-2.7-.2-2.7 0-4.6 1.7-4.6 4.8V10H8v3h2.7v8" />
    </svg>
  );
}

function LinkedInGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.5 8.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3ZM5 10.5h3v8.5H5v-8.5Zm5.5 0h2.9v1.2h.1c.4-.8 1.4-1.5 2.9-1.5 3.1 0 3.6 2 3.6 4.7V19h-3v-3.6c0-.9 0-2-1.2-2s-1.4 1-1.4 1.9V19h-3v-8.5Z" />
    </svg>
  );
}

function InstagramGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7.5 3h9A4.5 4.5 0 0 1 21 7.5v9a4.5 4.5 0 0 1-4.5 4.5h-9A4.5 4.5 0 0 1 3 16.5v-9A4.5 4.5 0 0 1 7.5 3Zm0 2A2.5 2.5 0 0 0 5 7.5v9A2.5 2.5 0 0 0 7.5 19h9a2.5 2.5 0 0 0 2.5-2.5v-9A2.5 2.5 0 0 0 16.5 5h-9ZM12 8.2A3.8 3.8 0 1 1 8.2 12 3.8 3.8 0 0 1 12 8.2Zm0 2A1.8 1.8 0 1 0 13.8 12 1.8 1.8 0 0 0 12 10.2Zm4.7-3.4a.9.9 0 1 1-.9.9.9.9 0 0 1 .9-.9Z" />
    </svg>
  );
}

export function HcpHomeHeader() {
  const [open, setOpen] = useState(false);
  const [openMega, setOpenMega] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileCategoriesOpen, setMobileCategoriesOpen] = useState(false);
  const [mobileStylesOpen, setMobileStylesOpen] = useState(false);
  const [mobileMaterialsOpen, setMobileMaterialsOpen] = useState(false);
  const industryRef = useRef(null);
  const stylesRef = useRef(null);
  const materialsRef = useRef(null);
  const industryButtonRef = useRef(null);
  const stylesButtonRef = useRef(null);
  const materialsButtonRef = useRef(null);
  const searchWrapRef = useRef(null);
  const searchInputRef = useRef(null);
  const megaCloseTimer = useRef(null);
  const industryId = useId();
  const stylesId = useId();
  const materialsId = useId();
  const mobileCategoriesId = useId();
  const mobileStylesId = useId();
  const mobileMaterialsId = useId();
  const { industries: industryDefs } = useCatalog();
  const industries = listedIndustries(Array.isArray(industryDefs) ? industryDefs : []);
  const styleMenuItems = Array.isArray(STYLE_MENU_ITEMS) ? STYLE_MENU_ITEMS : [];
  const materialMenuItems = Array.isArray(MATERIAL_MENU_ITEMS) ? MATERIAL_MENU_ITEMS : [];
  const industryOpen = openMega === 'industry';
  const stylesOpen = openMega === 'styles';
  const materialsOpen = openMega === 'materials';

  function clearMegaCloseTimer() {
    if (megaCloseTimer.current) {
      clearTimeout(megaCloseTimer.current);
      megaCloseTimer.current = null;
    }
  }

  function openMegaMenu(key) {
    clearMegaCloseTimer();
    setOpenMega(key);
  }

  function scheduleMegaClose() {
    clearMegaCloseTimer();
    megaCloseTimer.current = setTimeout(() => {
      setOpenMega(null);
      megaCloseTimer.current = null;
    }, 320);
  }

  useEffect(() => () => clearMegaCloseTimer(), []);

  useEffect(() => {
    if (!searchOpen) return undefined;
    const timer = window.setTimeout(() => searchInputRef.current?.focus(), 40);
    return () => window.clearTimeout(timer);
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return undefined;

    function closeOnOutsideClick(event) {
      if (!searchWrapRef.current?.contains(event.target)) {
        setSearchOpen(false);
      }
    }

    function closeOnEscape(event) {
      if (event.key === 'Escape') {
        setSearchOpen(false);
      }
    }

    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [searchOpen]);

  useEffect(() => {
    if (!openMega) return undefined;

    function closeOnOutsideClick(event) {
      const inIndustry = industryRef.current?.contains(event.target);
      const inStyles = stylesRef.current?.contains(event.target);
      const inMaterials = materialsRef.current?.contains(event.target);
      if (!inIndustry && !inStyles && !inMaterials) {
        clearMegaCloseTimer();
        setOpenMega(null);
      }
    }

    function closeOnEscape(event) {
      if (event.key === 'Escape') {
        clearMegaCloseTimer();
        const focusTarget =
          openMega === 'styles'
            ? stylesButtonRef.current
            : openMega === 'materials'
              ? materialsButtonRef.current
              : industryButtonRef.current;
        setOpenMega(null);
        focusTarget?.focus();
      }
    }

    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [openMega]);

  return (
    <header className={styles.headerWrap}>
      {/* Desktop Top Utility Bar */}
      <div className={styles.topbar}>
        <div className={styles.topbarInner}>
          <div className={styles.topbarSocials} aria-label="Social Media">
            <a href={site.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook">
              <FacebookGlyph />
            </a>
            <a href={site.social.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
              <LinkedInGlyph />
            </a>
            <a href={site.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <InstagramGlyph />
            </a>
          </div>
          <div className={styles.topbarActions}>
            <a href={`mailto:${site.email}`} className={styles.topbarEmail}>
              {site.email}
            </a>
            <Link href="/quote" className={styles.topBtn}>Get a Quote</Link>
          </div>
        </div>
      </div>

      {/* Desktop Middle Bar (Logo + Nav + Search) */}
      <div className={styles.mainBar}>
        <div
          className={styles.mainBarInner}
          onMouseLeave={() => {
            if (
              openMega
              && window.matchMedia('(hover: hover) and (pointer: fine)').matches
            ) {
              scheduleMegaClose();
            }
          }}
        >
          <Link href="/" className={styles.logoLink} aria-label="Boxstudio.us, home">
            <Logo />
          </Link>

          <nav
            className={styles.navLinks}
            aria-label="Primary navigation"
            data-search-open={searchOpen ? 'true' : undefined}
          >
            <div
              className={styles.categoryDropdown}
              ref={industryRef}
              data-open={industryOpen ? 'true' : undefined}
            >
              <button
                type="button"
                ref={industryButtonRef}
                className={styles.categoryTrigger}
                aria-expanded={industryOpen}
                aria-controls={industryId}
                onMouseEnter={() => {
                  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
                    openMegaMenu('industry');
                  }
                }}
                onFocus={() => openMegaMenu('industry')}
                onClick={() => {
                  clearMegaCloseTimer();
                  setOpenMega((current) => (current === 'industry' ? null : 'industry'));
                }}
              >
                Shop By Industry
                <span className={styles.caret} aria-hidden="true" />
              </button>
              {industryOpen ? (
                <div
                  className={styles.categoryBridge}
                  aria-hidden="true"
                  onMouseEnter={() => openMegaMenu('industry')}
                />
              ) : null}
              <div
                id={industryId}
                className={styles.categoryPanel}
                hidden={!industryOpen}
                onMouseEnter={() => openMegaMenu('industry')}
              >
                <div className={styles.megaBody}>
                  <div className={styles.categoryGrid}>
                    {industries.slice(0, -1).map((industry) => (
                      <Link
                        key={industry.slug}
                        href={industry.href}
                        onClick={() => setOpenMega(null)}
                      >
                        <CatalogImage
                          src={industry.image}
                          alt=""
                          width={96}
                          height={96}
                          sizes="40px"
                        />
                        <span>{industry.title || industry.name}</span>
                      </Link>
                    ))}
                    <Link
                      href="/industries"
                      className={styles.megaExploreCell}
                      onClick={() => setOpenMega(null)}
                    >
                      Explore all industries
                    </Link>
                  </div>
                  <div className={styles.megaPromo}>
                    <div className={styles.megaPromoMedia}>
                      <img src="/images/hcp-home/hero-fantasy-eyes.webp" alt="Custom Packaging Range" loading="lazy" />
                    </div>
                    <div className={styles.megaPromoBody}>
                      <h3>Discover Our Diverse Range</h3>
                      <p>
                        Explore custom printed cartons, cosmetic packaging, and finishes tailored to your product dimensions.
                      </p>
                      <Link href="/quote" className={styles.megaPromoCta} onClick={() => setOpenMega(null)}>
                        Get a Quote
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div
              className={styles.categoryDropdown}
              ref={stylesRef}
              data-open={stylesOpen ? 'true' : undefined}
            >
              <button
                type="button"
                ref={stylesButtonRef}
                className={styles.categoryTrigger}
                aria-expanded={stylesOpen}
                aria-controls={stylesId}
                onMouseEnter={() => {
                  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
                    openMegaMenu('styles');
                  }
                }}
                onFocus={() => openMegaMenu('styles')}
                onClick={() => {
                  clearMegaCloseTimer();
                  setOpenMega((current) => (current === 'styles' ? null : 'styles'));
                }}
              >
                Shop By Style
                <span className={styles.caret} aria-hidden="true" />
              </button>
              {stylesOpen ? (
                <div
                  className={styles.categoryBridge}
                  aria-hidden="true"
                  onMouseEnter={() => openMegaMenu('styles')}
                />
              ) : null}
              <div
                id={stylesId}
                className={styles.categoryPanel}
                hidden={!stylesOpen}
                onMouseEnter={() => openMegaMenu('styles')}
              >
                <div className={styles.megaBody}>
                  <div className={styles.categoryGrid}>
                    {styleMenuItems.map((style) => (
                      <Link
                        key={style.slug}
                        href={style.href || `/box-by-style#${style.slug}`}
                        onClick={() => setOpenMega(null)}
                      >
                        <CatalogImage
                          src={style.image}
                          alt=""
                          width={96}
                          height={96}
                          sizes="40px"
                        />
                        <span>{styleMenuLabel(style.title)}</span>
                      </Link>
                    ))}
                    <Link
                      href="/box-by-style"
                      className={styles.megaExploreCell}
                      onClick={() => setOpenMega(null)}
                    >
                      Explore all styles
                    </Link>
                  </div>
                  <div className={styles.megaPromo}>
                    <div className={styles.megaPromoMedia}>
                      <img src="/images/box-styles/pillow-box.png" alt="Custom box styles" loading="lazy" />
                    </div>
                    <div className={styles.megaPromoBody}>
                      <h3>Find the Right Structure</h3>
                      <p>
                        From tuck ends and trays to sleeves and gift formats — choose a style built for your product.
                      </p>
                      <Link href="/quote" className={styles.megaPromoCta} onClick={() => setOpenMega(null)}>
                        Get a Quote
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div
              className={styles.categoryDropdown}
              ref={materialsRef}
              data-open={materialsOpen ? 'true' : undefined}
            >
              <button
                type="button"
                ref={materialsButtonRef}
                className={styles.categoryTrigger}
                aria-expanded={materialsOpen}
                aria-controls={materialsId}
                onMouseEnter={() => {
                  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
                    openMegaMenu('materials');
                  }
                }}
                onFocus={() => openMegaMenu('materials')}
                onClick={() => {
                  clearMegaCloseTimer();
                  setOpenMega((current) => (current === 'materials' ? null : 'materials'));
                }}
              >
                Shop By Material
                <span className={styles.caret} aria-hidden="true" />
              </button>
              {materialsOpen ? (
                <div
                  className={styles.categoryBridge}
                  aria-hidden="true"
                  onMouseEnter={() => openMegaMenu('materials')}
                />
              ) : null}
              <div
                id={materialsId}
                className={styles.categoryPanel}
                hidden={!materialsOpen}
                onMouseEnter={() => openMegaMenu('materials')}
              >
                <div className={styles.megaBody}>
                  <div className={styles.categoryGrid}>
                    {materialMenuItems.map((material) => (
                      <Link
                        key={material.slug}
                        href={material.href || `/shop-by-material#${material.slug}`}
                        onClick={() => setOpenMega(null)}
                      >
                        <CatalogImage
                          src={material.image}
                          alt=""
                          width={96}
                          height={96}
                          sizes="40px"
                        />
                        <span>{materialMenuLabel(material.title)}</span>
                      </Link>
                    ))}
                    <Link
                      href="/shop-by-material"
                      className={styles.megaExploreCell}
                      onClick={() => setOpenMega(null)}
                    >
                      Explore all materials
                    </Link>
                  </div>
                  <div className={styles.megaPromo}>
                    <div className={styles.megaPromoMedia}>
                      <img
                        src="/images/box-styles/briefcase-gift-box.png"
                        alt="Custom packaging materials"
                        loading="lazy"
                      />
                    </div>
                    <div className={styles.megaPromoBody}>
                      <h3>Choose the Right Material</h3>
                      <p>
                        Rigid board, paperboard, corrugated, kraft, and specialty papers — match the stock to your product and print goals.
                      </p>
                      <Link href="/quote" className={styles.megaPromoCta} onClick={() => setOpenMega(null)}>
                        Get a Quote
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {navLinks.map((item) => {
              const isBlog = item.href === '/updates' || item.label === 'Blog';
              if (searchOpen && isBlog) return null;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={isBlog ? styles.navBlogLink : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div
            className={searchOpen ? `${styles.searchWrap} ${styles.searchOpen}` : styles.searchWrap}
            ref={searchWrapRef}
            data-open={searchOpen ? 'true' : undefined}
          >
            {searchOpen ? (
              <form className={styles.searchForm} action="/industries">
                <label className="sr-only" htmlFor="home-header-search">Search boxes</label>
                <input
                  id="home-header-search"
                  ref={searchInputRef}
                  name="q"
                  type="search"
                  placeholder="Search custom packaging boxes..."
                />
                <button type="submit" className={styles.searchSubmit} aria-label="Search boxes">
                  <SearchIcon />
                </button>
                <button
                  type="button"
                  className={styles.searchClose}
                  aria-label="Close search"
                  onClick={() => setSearchOpen(false)}
                >
                  <CloseIcon />
                </button>
              </form>
            ) : (
              <button
                type="button"
                className={styles.searchToggle}
                aria-expanded={false}
                aria-label="Open search"
                onClick={() => setSearchOpen(true)}
              >
                <SearchIcon />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Header Bar */}
      <div className={styles.mobileBar}>
        <Link href="/" className={styles.mobileLogoLink} aria-label="Boxstudio.us, home">
          <Logo />
        </Link>

        <div className={styles.mobileActions}>
          <button
            type="button"
            className={open ? `${styles.menuButton} ${styles.isOpen}` : styles.menuButton}
            aria-expanded={open}
            aria-controls="hcp-home-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((current) => !current)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      <form className={styles.mobileBarSearch} action="/industries">
        <label className="sr-only" htmlFor="mobile-bar-search">Search boxes</label>
        <input
          id="mobile-bar-search"
          name="q"
          type="search"
          placeholder="Search boxes, styles, industries..."
        />
        <button type="submit" aria-label="Search boxes">
          <SearchIcon />
        </button>
      </form>

      {/* Mobile Drawer */}
      <nav
        id="hcp-home-menu"
        className={open ? `${styles.mobileMenu} ${styles.isOpen}` : styles.mobileMenu}
        aria-label="Mobile navigation"
      >
        <div className={styles.mobileNavLinks}>
          <button
            type="button"
            className={styles.mobileCategoryTrigger}
            aria-expanded={mobileCategoriesOpen}
            aria-controls={mobileCategoriesId}
            onClick={() => setMobileCategoriesOpen((current) => !current)}
          >
            <span>Shop By Industry</span>
            <i className={styles.caret} aria-hidden="true" />
          </button>
          <div
            id={mobileCategoriesId}
            className={
              mobileCategoriesOpen
                ? `${styles.mobileCategoryList} ${styles.isOpen}`
                : styles.mobileCategoryList
            }
            aria-hidden={!mobileCategoriesOpen}
          >
            <Link href="/industries" onClick={() => setOpen(false)}>All Industries</Link>
            {industries.map((industry) => (
              <Link
                key={industry.slug}
                href={industry.href}
                onClick={() => setOpen(false)}
              >
                {industry.title}
              </Link>
            ))}
          </div>

          <button
            type="button"
            className={styles.mobileCategoryTrigger}
            aria-expanded={mobileStylesOpen}
            aria-controls={mobileStylesId}
            onClick={() => setMobileStylesOpen((current) => !current)}
          >
            <span>Shop By Style</span>
            <i className={styles.caret} aria-hidden="true" />
          </button>
          <div
            id={mobileStylesId}
            className={
              mobileStylesOpen
                ? `${styles.mobileCategoryList} ${styles.isOpen}`
                : styles.mobileCategoryList
            }
            aria-hidden={!mobileStylesOpen}
          >
            <Link href="/box-by-style" onClick={() => setOpen(false)}>All Styles</Link>
            {styleMenuItems.map((style) => (
              <Link
                key={style.slug}
                href={style.href || `/box-by-style#${style.slug}`}
                onClick={() => setOpen(false)}
              >
                {styleMenuLabel(style.title)}
              </Link>
            ))}
          </div>

          <button
            type="button"
            className={styles.mobileCategoryTrigger}
            aria-expanded={mobileMaterialsOpen}
            aria-controls={mobileMaterialsId}
            onClick={() => setMobileMaterialsOpen((current) => !current)}
          >
            <span>Shop By Material</span>
            <i className={styles.caret} aria-hidden="true" />
          </button>
          <div
            id={mobileMaterialsId}
            className={
              mobileMaterialsOpen
                ? `${styles.mobileCategoryList} ${styles.isOpen}`
                : styles.mobileCategoryList
            }
            aria-hidden={!mobileMaterialsOpen}
          >
            <Link href="/shop-by-material" onClick={() => setOpen(false)}>All Materials</Link>
            {materialMenuItems.map((material) => (
              <Link
                key={material.slug}
                href={material.href || `/shop-by-material#${material.slug}`}
                onClick={() => setOpen(false)}
              >
                {materialMenuLabel(material.title)}
              </Link>
            ))}
          </div>

          {navLinks.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>
              {item.label}
            </Link>
          ))}
        </div>

        <Link href="/quote" className={styles.mobileDrawerQuote} onClick={() => setOpen(false)}>
          Get Free Quote
        </Link>
      </nav>
    </header>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M7.5 10v7M7.5 7v.2M11 17v-7m0 3.1c.7-2.2 5-2.4 5 1V17" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r=".8" className={styles.socialDot} />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M14 21v-8h3l.5-3H14V8.2c0-1 .3-1.7 1.8-1.7H18V3.8c-.4-.1-1.6-.2-2.7-.2-2.7 0-4.6 1.7-4.6 4.8V10H8v3h2.7v8" />
    </svg>
  );
}

function PhoneGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.6 21 3 13.4 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.22 2.21Z" />
    </svg>
  );
}

function MailGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Zm0 2v.2l8 5 8-5V8H4Zm0 2.55V16h16V10.55l-7.47 4.67a1 1 0 0 1-1.06 0L4 10.55Z" />
    </svg>
  );
}

function PinGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 22s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12Zm0-9.5A2.5 2.5 0 1 1 14.5 10 2.5 2.5 0 0 1 12 12.5Z" />
    </svg>
  );
}

const FOOTER_INFO = [
  { label: 'About Us', href: '/about' },
  { label: 'Shop By Industry', href: '/industries' },
  { label: 'Request a Quote', href: '/quote' },
  { label: 'Blog', href: '/updates' },
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Refund & Shipping Policy', href: '/refund-shipping-policy' },
];

const FOOTER_PRODUCTS = [
  { label: 'Shop By Industry', href: '/industries' },
  { label: 'Cosmetics & Skincare', href: '/custom-cosmetics-and-skincare-packaging-boxes' },
  { label: 'Makeup & Color Cosmetics', href: '/custom-makeup-and-color-cosmetics-packaging-boxes' },
  { label: 'Perfume & Fragrance', href: '/custom-fragrance-and-essential-oils-packaging-boxes' },
  { label: 'Healthcare', href: '/custom-pharmaceutical-and-healthcare-packaging-boxes' },
  { label: 'Food & Bakery', href: '/custom-bakery-and-desserts-packaging-boxes' },
  { label: 'Jewelry', href: '/custom-jewelry-watches-and-accessories-packaging-boxes' },
  { label: 'Box Styles', href: '/box-by-style' },
  { label: 'Shop By Material', href: '/shop-by-material' },
  { label: 'Others', href: '/others' },
];

export function HcpHomeFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div className={styles.footerGrid}>
          <div className={styles.footerCol}>
            <h2 className={styles.footerHeading}>About Us</h2>
            <Link href="/" className={styles.footerLogo} aria-label={`${site.name} home`}>
              <Logo light />
            </Link>
            <p className={styles.footerAbout}>
              Box Studio designs and manufactures custom printed packaging for brand
              products—folding cartons, rigid boxes, kraft formats, sleeves, trays, and
              gift packaging.
            </p>
            <p className={styles.followLabel}>Follow Us:</p>
            <div className={styles.socials} aria-label="Social media">
              <a
                href={site.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Box Studio on Facebook"
              >
                <FacebookIcon />
              </a>
              <a
                href={site.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Box Studio on LinkedIn"
              >
                <LinkedInIcon />
              </a>
              <a
                href={site.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Box Studio on Instagram"
              >
                <InstagramIcon />
              </a>
            </div>
          </div>

          <div className={styles.footerCol}>
            <h2 className={styles.footerHeading}>Information</h2>
            <ul className={styles.footerList}>
              {FOOTER_INFO.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.footerCol}>
            <h2 className={styles.footerHeading}>Packaging Products</h2>
            <ul className={styles.footerList}>
              {FOOTER_PRODUCTS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.footerCol}>
            <h2 className={styles.footerHeading}>Customer Service</h2>
            <ul className={styles.footerContact}>
              <li>
                <PhoneGlyph />
                <a href="tel:+12254835392">{site.phone}</a>
              </li>
              <li>
                <MailGlyph />
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </li>
              <li>
                <PinGlyph />
                <span>{site.address}</span>
              </li>
            </ul>
            <Link href="/quote" className={styles.signup}>
              Start a project
            </Link>
          </div>
        </div>

        <p className={styles.copyright}>
          © 2026 Box Studio. Custom packaging specifications are confirmed when a quote is reviewed.
        </p>
      </div>
    </footer>
  );
}
