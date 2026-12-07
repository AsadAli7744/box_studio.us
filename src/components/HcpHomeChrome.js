'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import CatalogImage from './CatalogImage';
import Logo from './Logo';
import { useCatalog } from '../context/CatalogContext';
import { buildIndustryGroups } from '../data/industries';
import { site } from '../data/site';
import styles from './HcpHomeChrome.module.css';

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'Custom Boxes', href: '/custom-boxes' },
  { label: 'Christmas', href: '/christmas-boxes' },
  { label: 'About', href: '/about' },
  { label: 'Blog', href: '/updates' },
];

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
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
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [mobileCategoriesOpen, setMobileCategoriesOpen] = useState(false);
  const categoriesRef = useRef(null);
  const categoriesButtonRef = useRef(null);
  const categoriesId = useId();
  const mobileCategoriesId = useId();
  const { categories } = useCatalog();
  const industries = buildIndustryGroups(categories);

  useEffect(() => {
    if (!categoriesOpen) return undefined;

    function closeOnOutsideClick(event) {
      if (!categoriesRef.current?.contains(event.target)) setCategoriesOpen(false);
    }

    function closeOnEscape(event) {
      if (event.key === 'Escape') {
        setCategoriesOpen(false);
        categoriesButtonRef.current?.focus();
      }
    }

    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [categoriesOpen]);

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
            <Link href="/quote" className={styles.topBtn}>Get a Quote</Link>
            <Link href="/custom-boxes" className={styles.topBtn}>Custom Boxes</Link>
          </div>
        </div>
      </div>

      {/* Desktop Middle Bar (Logo + Search + Expert Call) */}
      <div className={styles.mainBar}>
        <div className={styles.mainBarInner}>
          <Link href="/" className={styles.logoLink} aria-label="Boxstudio.us, home">
            <Logo />
          </Link>

          <form className={styles.searchForm} action="/custom-boxes">
            <label className="sr-only" htmlFor="home-header-search">Search boxes</label>
            <input id="home-header-search" name="q" type="search" placeholder="Search custom packaging boxes..." />
            <button type="submit" aria-label="Search boxes">
              <SearchIcon />
            </button>
          </form>

          <div className={styles.expertCall}>
            <span className={styles.expertLabel}>Book a call with experts</span>
            <a href={`mailto:${site.email}`} className={styles.expertPhone}>{site.email}</a>
            <span className={styles.expertSub}>Speak to our experts in 1 min · Mon - Fri</span>
          </div>
        </div>
      </div>

      {/* Desktop Bottom Navigation Bar */}
      <div className={styles.navBar}>
        <div className={styles.navBarInner}>
          <nav className={styles.navLinks} aria-label="Primary navigation">
            <Link href="/">Home</Link>
            <div
              className={styles.categoryDropdown}
              ref={categoriesRef}
              data-open={categoriesOpen ? 'true' : undefined}
              onMouseLeave={() => {
                if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) setCategoriesOpen(false);
              }}
            >
              <button
                type="button"
                ref={categoriesButtonRef}
                className={styles.categoryTrigger}
                aria-expanded={categoriesOpen}
                aria-controls={categoriesId}
                onMouseEnter={() => {
                  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) setCategoriesOpen(true);
                }}
                onClick={() => setCategoriesOpen((current) => !current)}
              >
                Shop By Industry
                <span className={styles.caret} aria-hidden="true" />
              </button>
              <div
                id={categoriesId}
                className={styles.categoryPanel}
                hidden={!categoriesOpen}
              >
                <div className={styles.categoryPanelHead}>
                  <strong>Our Packaging · Your Brand</strong>
                  <Link href="/industries" onClick={() => setCategoriesOpen(false)}>
                    View all industries →
                  </Link>
                </div>
                <div className={styles.megaBody}>
                  <div className={styles.categoryGrid}>
                    {industries.map((industry) => (
                      <Link
                        key={industry.slug}
                        href={industry.href}
                        onClick={() => setCategoriesOpen(false)}
                      >
                        <CatalogImage
                          src={industry.image}
                          alt=""
                          width={96}
                          height={96}
                          sizes="40px"
                        />
                        <span>{industry.title}</span>
                      </Link>
                    ))}
                    {categories.slice(0, 5).map((cat) => (
                      <Link
                        key={cat.slug}
                        href={`/${cat.slug}`}
                        onClick={() => setCategoriesOpen(false)}
                      >
                        <CatalogImage
                          src={cat.image || '/images/cat-all.jpg'}
                          alt=""
                          width={96}
                          height={96}
                          sizes="40px"
                        />
                        <span>{cat.name}</span>
                      </Link>
                    ))}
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
                      <Link href="/quote" className={styles.megaPromoCta} onClick={() => setCategoriesOpen(false)}>
                        Get a Quote
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <Link href="/box-by-style">Shop By Style</Link>
            {navLinks.slice(1).map((item) => (
              <Link key={item.href} href={item.href}>{item.label}</Link>
            ))}
          </nav>

          <div className={styles.navCtas}>
            <Link href="/quote" className={styles.navCtaBtn}>Request a Quote</Link>
            <Link href="/industries" className={`${styles.navCtaBtn} ${styles.navCtaGhost}`}>
              Shop By Industry
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Header Bar */}
      <div className={styles.mobileBar}>
        <Link href="/" className={styles.mobileLogoLink} aria-label="Boxstudio.us, home">
          <Logo />
        </Link>

        <div className={styles.mobileActions}>
          <a
            href={`mailto:${site.email}`}
            className={styles.mobileEmailBtn}
            aria-label={`Email ${site.email}`}
          >
            {site.email}
          </a>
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

      <form className={styles.mobileBarSearch} action="/custom-boxes">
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
        <form className={styles.mobileDrawerSearch} action="/custom-boxes" onSubmit={() => setOpen(false)}>
          <label className="sr-only" htmlFor="mobile-header-search">Search boxes</label>
          <input id="mobile-header-search" name="q" type="search" placeholder="Search boxes..." />
          <button type="submit" aria-label="Submit search">
            <SearchIcon />
          </button>
        </form>

        <div className={styles.mobileNavLinks}>
          <Link href="/" onClick={() => setOpen(false)}>Home</Link>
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
            <Link href="/custom-boxes" onClick={() => setOpen(false)}>All Custom Boxes</Link>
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
          <Link href="/box-by-style" onClick={() => setOpen(false)}>
            Shop By Style
          </Link>
          {navLinks.slice(1).map((item) => (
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
  { label: 'Custom Boxes', href: '/custom-boxes' },
  { label: 'Cosmetic Boxes', href: '/cosmetic-boxes' },
  { label: 'Skincare Boxes', href: '/skincare-boxes' },
  { label: 'Makeup Boxes', href: '/makeup-boxes' },
  { label: 'Fragrance Boxes', href: '/fragrance-boxes' },
  { label: 'Healthcare Boxes', href: '/healthcare-boxes' },
  { label: 'Food Boxes', href: '/restaurant-food-boxes' },
  { label: 'Christmas Boxes', href: '/christmas-boxes' },
];

export function HcpHomeFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div className={styles.footerGrid}>
          <div className={styles.footerCol}>
            <h2 className={styles.footerHeading}>About Us</h2>
            <Link href="/" className={styles.footerLogo} aria-label={`${site.name} home`}>
              <Logo />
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
            <h2 className={styles.footerHeading}>Contact Us</h2>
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
