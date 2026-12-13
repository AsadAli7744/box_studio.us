'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { HiChevronDown } from 'react-icons/hi2';
import HomeFaq from '../HomeFaq';
import {
  DEFAULT_HOME_PAGE,
  TEXT_TAG_OPTIONS,
  normalizeFontSizePx,
  normalizeTextTag,
} from '../../data/catalogContent';
import { listedIndustries } from '../../data/industries';
import { useCatalog } from '../../context/CatalogContext';
import { DEFAULT_PACK_COLUMNS } from '../SlidingPackColumns';
import HcpHomePageStyles from '../../views/HcpHomePage.module.css';
import homeFeaturesStyles from '../HomeFeatures.module.css';
import homeShowcaseStyles from '../HomeShowcase.module.css';
import howItWorksStyles from '../HowItWorksAdvanced.module.css';
import testimonialsStyles from '../Testimonials.module.css';
import CmsNavbar from './CmsNavbar';
import styles from './HomeCmsEditor.module.css';

const STORAGE_KEY = 'boxstudio-admin-login';

function defaultHeroSlides() {
  return DEFAULT_PACK_COLUMNS.flat().map((item) => ({
    src: item.src,
    alt: item.alt || '',
    href: item.href || '',
  }));
}

function resolveHeroSlides(slides) {
  return Array.isArray(slides) && slides.length ? slides : defaultHeroSlides();
}

function authHeaders(username, password, json = false) {
  const headers = {
    'x-admin-user': username,
    'x-admin-key': password,
  };
  if (json) headers['Content-Type'] = 'application/json';
  return headers;
}

function Field({ label, children }) {
  return (
    <div className={styles.field}>
      <label>{label}</label>
      {children}
    </div>
  );
}

function EditableImage({
  src,
  alt = '',
  onReplace,
  onRemove,
  className = '',
  emptyLabel = 'Add image',
  busy = false,
}) {
  const inputRef = useRef(null);
  const hasImage = Boolean(src);

  return (
    <div className={`${styles.imageEdit} ${!hasImage ? styles.imageEditEmpty : ''} ${className}`.trim()}>
      {hasImage ? (
        <img src={src} alt={alt} />
      ) : (
        <span className={styles.imageEditPlaceholder}>{emptyLabel}</span>
      )}
      <div className={styles.imageEditActions}>
        <button
          type="button"
          className={styles.imageEditBtn}
          disabled={busy}
          onClick={() => inputRef.current?.click()}
        >
          {busy ? 'Uploading…' : hasImage ? 'Change' : 'Upload'}
        </button>
        {hasImage && typeof onRemove === 'function' ? (
          <button
            type="button"
            className={`${styles.imageEditBtn} ${styles.imageEditDanger}`}
            disabled={busy}
            onClick={onRemove}
          >
            Remove
          </button>
        ) : null}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        hidden
        onChange={async (event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (!file || typeof onReplace !== 'function') return;
          await onReplace(file);
        }}
      />
    </div>
  );
}

function InlineText({
  tag = 'p',
  onTagChange,
  fontSize = '',
  onFontSizeChange,
  value,
  onChange,
  className = '',
  placeholder = 'Click to edit',
  multiline = false,
}) {
  const Tag = normalizeTextTag(tag, 'p');
  const sizePx = normalizeFontSizePx(fontSize);
  const ref = useRef(null);
  const wrapRef = useRef(null);
  const focused = useRef(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [sizeOpen, setSizeOpen] = useState(false);
  const [sizeDraft, setSizeDraft] = useState(sizePx === '' ? '' : String(sizePx));

  useEffect(() => {
    if (!ref.current || focused.current) return;
    const next = value || '';
    if (ref.current.textContent !== next) {
      ref.current.textContent = next;
    }
  }, [value, Tag]);

  useEffect(() => {
    if (!sizeOpen) setSizeDraft(sizePx === '' ? '' : String(sizePx));
  }, [sizePx, sizeOpen]);

  useEffect(() => {
    if (!menuOpen && !sizeOpen) return undefined;
    function onPointerDown(event) {
      if (!wrapRef.current?.contains(event.target)) {
        setMenuOpen(false);
        setSizeOpen(false);
      }
    }
    function onKey(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setSizeOpen(false);
      }
    }
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen, sizeOpen]);

  function commitFontSize(raw) {
    if (typeof onFontSizeChange !== 'function') return;
    const next = normalizeFontSizePx(raw);
    onFontSizeChange(next);
    setSizeDraft(next === '' ? '' : String(next));
  }

  const showTools = typeof onTagChange === 'function' || typeof onFontSizeChange === 'function';

  return (
    <div
      ref={wrapRef}
      className={`${styles.editable} ${menuOpen || sizeOpen ? styles.isOpen : ''}`.trim()}
    >
      {showTools ? (
        <div className={styles.tools}>
          {typeof onFontSizeChange === 'function' ? (
            <button
              type="button"
              className={styles.tagBtn}
              aria-label="Change font size"
              aria-haspopup="dialog"
              aria-expanded={sizeOpen}
              title="Font size (px)"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                setMenuOpen(false);
                setSizeOpen((open) => !open);
              }}
            >
              {sizePx !== '' ? sizePx : 'px'}
            </button>
          ) : null}
          {typeof onTagChange === 'function' ? (
            <button
              type="button"
              className={styles.tagBtn}
              aria-label="Change text type"
              aria-haspopup="listbox"
              aria-expanded={menuOpen}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                setSizeOpen(false);
                setMenuOpen((open) => !open);
              }}
            >
              <HiChevronDown size={14} />
            </button>
          ) : null}
          {menuOpen ? (
            <div className={styles.tagMenu} role="listbox" aria-label="Text type">
              {TEXT_TAG_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={Tag === option.value}
                  className={`${styles.tagOption} ${Tag === option.value ? styles.isActive : ''}`.trim()}
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    onTagChange(option.value);
                    setMenuOpen(false);
                  }}
                >
                  {option.label}
                </button>
              ))}
            </div>
          ) : null}
          {sizeOpen ? (
            <div className={styles.sizeMenu} role="dialog" aria-label="Font size in pixels">
              <label htmlFor="cms-font-size">Font size</label>
              <div className={styles.sizeRow}>
                <input
                  id="cms-font-size"
                  type="number"
                  min={8}
                  max={200}
                  step={1}
                  inputMode="numeric"
                  placeholder="auto"
                  value={sizeDraft}
                  onChange={(event) => setSizeDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      commitFontSize(sizeDraft);
                      setSizeOpen(false);
                    }
                  }}
                />
                <span>px</span>
              </div>
              <button
                type="button"
                className="btn btn-dark btn-sm"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  commitFontSize(sizeDraft);
                  setSizeOpen(false);
                }}
              >
                Apply
              </button>
              <button
                type="button"
                className={styles.sizeClear}
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  commitFontSize('');
                  setSizeOpen(false);
                }}
              >
                Reset to default
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
      <Tag
        ref={ref}
        className={`${styles.inline} ${!value ? styles.inlineEmpty : ''} ${className}`.trim()}
        style={sizePx !== '' ? { fontSize: `${sizePx}px` } : undefined}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline={multiline ? 'true' : 'false'}
        data-placeholder={placeholder}
        onFocus={() => {
          focused.current = true;
        }}
        onBlur={(event) => {
          focused.current = false;
          const next = event.currentTarget.textContent || '';
          if (next !== (value || '')) onChange(next);
        }}
        onInput={(event) => {
          onChange(event.currentTarget.textContent || '');
        }}
        onKeyDown={(event) => {
          if (!multiline && event.key === 'Enter') {
            event.preventDefault();
            event.currentTarget.blur();
          }
        }}
      />
    </div>
  );
}

function sameHome(left, right) {
  return JSON.stringify(left) === JSON.stringify(right);
}

const DEFAULT_INDUSTRY_POINTS = [
  'Custom structures',
  'Print-ready finishes',
  'Quote-led production',
];

function industryCardPoints(industry, products) {
  const related = (Array.isArray(products) ? products : [])
    .filter((product) => product?.industry === industry.slug)
    .map((product) => String(product?.name || '').trim())
    .filter(Boolean)
    .slice(0, 3);
  if (related.length) return related;

  const fromIntro = String(industry?.intro || '')
    .split(/[.;]/)
    .map((part) => part.trim())
    .filter((part) => part.length > 18 && part.length < 56)
    .slice(0, 3);
  if (fromIntro.length >= 2) return fromIntro;

  return DEFAULT_INDUSTRY_POINTS;
}

export default function HomeCmsEditor() {
  const { industries: industryDefs, products } = useCatalog();
  const industries = useMemo(() => listedIndustries(industryDefs), [industryDefs]);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [locked, setLocked] = useState(true);
  const [home, setHome] = useState(DEFAULT_HOME_PAGE);
  const [baseline, setBaseline] = useState(DEFAULT_HOME_PAGE);
  const [dbConfigured, setDbConfigured] = useState(false);
  const [updatedAt, setUpdatedAt] = useState(null);
  const [busy, setBusy] = useState(false);
  const [uploadingKey, setUploadingKey] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [showcaseIndex, setShowcaseIndex] = useState(0);
  const slideInputRef = useRef(null);

  const dirty = useMemo(() => !sameHome(home, baseline), [home, baseline]);
  const heroSlides = useMemo(
    () => resolveHeroSlides(home?.hero?.slides),
    [home?.hero?.slides],
  );

  const patchHome = useCallback((updater) => {
    setHome((current) => {
      const next = typeof updater === 'function' ? updater(current) : updater;
      return next;
    });
    setStatus('');
    setError('');
  }, []);

  const patchHeroSlides = useCallback((updater) => {
    patchHome((current) => {
      const slides = resolveHeroSlides(current.hero?.slides).map((slide) => (
        typeof slide === 'string' ? { src: slide, alt: '', href: '' } : { ...slide }
      ));
      const nextSlides = typeof updater === 'function' ? updater(slides) : updater;
      return {
        ...current,
        hero: {
          ...current.hero,
          slides: nextSlides,
        },
      };
    });
  }, [patchHome]);

  const loadHome = useCallback(async (user, secret) => {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/cms/home', {
        headers: authHeaders(user, secret),
        cache: 'no-store',
      });
      const data = await response.json();
      if (response.status === 401) {
        setLocked(true);
        setError(data.error || 'That username or password does not match.');
        return;
      }
      if (!response.ok) throw new Error(data.error || 'Could not load home CMS.');
      const content = data.content || DEFAULT_HOME_PAGE;
      setLocked(false);
      setHome(content);
      setBaseline(content);
      setDbConfigured(Boolean(data.dbConfigured));
      setUpdatedAt(data.updatedAt || null);
      setUsername(user);
      setPassword(secret);
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ username: user, password: secret }));
      setStatus(data.dbConfigured ? 'Loaded from Postgres' : 'Loaded (set DATABASE_URL to enable saving)');
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed?.username && parsed?.password) {
        setUsername(parsed.username);
        setPassword(parsed.password);
        loadHome(parsed.username, parsed.password);
      }
    } catch {
      // ignore
    }
  }, [loadHome]);

  async function uploadImage(file, key = 'image') {
    setUploadingKey(key);
    setError('');
    try {
      const form = new FormData();
      form.append('file', file);
      const response = await fetch('/api/cms/upload', {
        method: 'POST',
        headers: authHeaders(username, password),
        body: form,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Upload failed.');
      return data.src || '';
    } finally {
      setUploadingKey('');
    }
  }

  async function saveAll() {
    setBusy(true);
    setError('');
    setStatus('Saving…');
    try {
      const response = await fetch('/api/cms/home', {
        method: 'PUT',
        headers: authHeaders(username, password, true),
        body: JSON.stringify({ content: home }),
      });
      const data = await response.json();
      if (response.status === 401) {
        setLocked(true);
        throw new Error(data.error || 'That username or password does not match.');
      }
      if (!response.ok) throw new Error(data.error || 'Could not save.');
      const content = data.content || home;
      setHome(content);
      setBaseline(content);
      setUpdatedAt(data.updatedAt || null);
      setStatus('Saved & published to the live homepage.');
    } catch (saveError) {
      setError(saveError.message);
      setStatus('');
    } finally {
      setBusy(false);
    }
  }

  function discardChanges() {
    setHome(baseline);
    setStatus('Changes discarded.');
    setError('');
  }

  const hero = home.hero || {};
  const industriesSection = home.industriesSection || {};
  const showcaseSection = home.showcaseSection || DEFAULT_HOME_PAGE.showcaseSection || { items: [] };
  const showcaseItems = Array.isArray(showcaseSection.items) ? showcaseSection.items : [];
  const featuresSection = home.featuresSection || {};
  const howItWorksSection = home.howItWorksSection || {};
  const testimonialsSection = home.testimonialsSection || {};
  const faqs = Array.isArray(home.faqs) ? home.faqs : [];
  const seo = home.seo || {};

  function patchShowcaseItem(index, patch) {
    patchHome((current) => {
      const section = current.showcaseSection || DEFAULT_HOME_PAGE.showcaseSection || { items: [] };
      const items = Array.isArray(section.items) ? [...section.items] : [];
      const nextPatch = typeof patch === 'function' ? patch(items[index] || {}) : patch;
      items[index] = { ...(items[index] || {}), ...nextPatch };
      return {
        ...current,
        showcaseSection: { ...section, items },
      };
    });
  }

  if (locked) {
    return (
      <div className={styles.shell}>
        <form
          className={styles.login}
          onSubmit={(event) => {
            event.preventDefault();
            loadHome(username, password);
          }}
        >
          <h1>Home CMS</h1>
          <p>Sign in with the same admin username and password.</p>
          <Field label="Username">
            <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" />
          </Field>
          <Field label="Password">
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          </Field>
          {error ? <p className={styles.statusError}>{error}</p> : null}
          <button type="submit" className="btn btn-dark" disabled={busy}>
            {busy ? 'Opening…' : 'Open Home CMS'}
          </button>
          <Link href="/admin">Back to catalog admin</Link>
        </form>
      </div>
    );
  }

  return (
    <div className={styles.shell}>
      <CmsNavbar active="/admin/home" liveHref="/" />
      {(error || (status && !dirty)) ? (
        <p className={error ? styles.statusError : styles.status} style={{ margin: 0, padding: '0.55rem 1.15rem' }}>
          {error || status}
        </p>
      ) : null}

      <div className={styles.canvas}>
        <p className={styles.hint}>
          Click any heading or text to edit it in place. Hover an image and choose Change to replace it.
          When you have changes, use Save &amp; Publish at the bottom.
        </p>

        {/* Hero */}
        <section
          className={HcpHomePageStyles.heroSection}
          style={{ background: hero.backgroundColor || '#eef4f2' }}
        >
          <div className={HcpHomePageStyles.heroInner}>
            <div className={HcpHomePageStyles.heroCopy}>
              <InlineText
                tag={hero.headingTag || 'h1'}
                onTagChange={(headingTag) => patchHome((current) => ({
                  ...current,
                  hero: { ...current.hero, headingTag },
                }))}
                fontSize={hero.headingFontSize}
                onFontSizeChange={(headingFontSize) => patchHome((current) => ({
                  ...current,
                  hero: { ...current.hero, headingFontSize },
                }))}
                value={hero.heading || ''}
                placeholder="Hero heading"
                onChange={(heading) => patchHome((current) => ({
                  ...current,
                  hero: { ...current.hero, heading },
                }))}
              />
              <InlineText
                tag={hero.copyTag || 'p'}
                onTagChange={(copyTag) => patchHome((current) => ({
                  ...current,
                  hero: { ...current.hero, copyTag },
                }))}
                fontSize={hero.copyFontSize}
                onFontSizeChange={(copyFontSize) => patchHome((current) => ({
                  ...current,
                  hero: { ...current.hero, copyFontSize },
                }))}
                className={HcpHomePageStyles.heroLead}
                value={hero.copy || ''}
                placeholder="Hero description"
                multiline
                onChange={(copy) => patchHome((current) => ({
                  ...current,
                  hero: { ...current.hero, copy, p1: copy },
                }))}
              />
              <div className={styles.colorRow}>
                <span>Background</span>
                <input
                  type="color"
                  value={/^#([0-9a-fA-F]{6})$/.test(hero.backgroundColor || '') ? hero.backgroundColor : '#eef4f2'}
                  onChange={(e) => patchHome((current) => ({
                    ...current,
                    hero: { ...current.hero, backgroundColor: e.target.value },
                  }))}
                />
              </div>
            </div>

            <div className={HcpHomePageStyles.heroVisual}>
              <div className={styles.slideGrid}>
                {heroSlides.map((slide, index) => {
                  const src = typeof slide === 'string' ? slide : slide.src;
                  const alt = typeof slide === 'string' ? '' : (slide.alt || '');
                  const uploadKey = `hero-${index}`;
                  return (
                    <EditableImage
                      key={`${src}-${index}`}
                      className={styles.slideCell}
                      src={src}
                      alt={alt}
                      busy={uploadingKey === uploadKey}
                      onReplace={async (file) => {
                        try {
                          const nextSrc = await uploadImage(file, uploadKey);
                          patchHeroSlides((slides) => {
                            const next = [...slides];
                            next[index] = {
                              ...(typeof next[index] === 'string'
                                ? { src: next[index], alt: '', href: '' }
                                : next[index]),
                              src: nextSrc,
                            };
                            return next;
                          });
                        } catch (uploadError) {
                          setError(uploadError.message);
                        }
                      }}
                      onRemove={() => patchHeroSlides((slides) => slides.filter((_, i) => i !== index))}
                    />
                  );
                })}
                <button
                  type="button"
                  className={styles.addSlide}
                  disabled={Boolean(uploadingKey)}
                  onClick={() => slideInputRef.current?.click()}
                >
                  {uploadingKey === 'hero-add' ? 'Uploading…' : '+ Add image'}
                </button>
                <input
                  ref={slideInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  hidden
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (!file) return;
                    try {
                      const src = await uploadImage(file, 'hero-add');
                      patchHeroSlides((slides) => [...slides, { src, alt: '', href: '' }]);
                    } catch (uploadError) {
                      setError(uploadError.message);
                    }
                  }}
                />
              </div>
            </div>

            <div className={HcpHomePageStyles.heroActions}>
              <span className={HcpHomePageStyles.heroPrimaryCta}>
                <InlineText
                  tag={hero.primaryLabelTag || 'p'}
                  onTagChange={(primaryLabelTag) => patchHome((current) => ({
                    ...current,
                    hero: { ...current.hero, primaryLabelTag },
                  }))}
                  fontSize={hero.primaryLabelFontSize}
                  onFontSizeChange={(primaryLabelFontSize) => patchHome((current) => ({
                    ...current,
                    hero: { ...current.hero, primaryLabelFontSize },
                  }))}
                  value={hero.primaryLabel || ''}
                  placeholder="Get a Quote"
                  onChange={(primaryLabel) => patchHome((current) => ({
                    ...current,
                    hero: { ...current.hero, primaryLabel, ctaText: primaryLabel },
                  }))}
                />
              </span>
              <span className={HcpHomePageStyles.heroSecondaryCta}>Email us</span>
            </div>
          </div>
        </section>

        {/* Shop by industry */}
        <section className={HcpHomePageStyles.industryPairsSection}>
          <div className={HcpHomePageStyles.industryPairsInner}>
            <header className={HcpHomePageStyles.industryPairsHeader}>
              <InlineText
                tag={industriesSection.eyebrowTag || 'p'}
                onTagChange={(eyebrowTag) => patchHome((current) => ({
                  ...current,
                  industriesSection: { ...current.industriesSection, eyebrowTag },
                }))}
                fontSize={industriesSection.eyebrowFontSize}
                onFontSizeChange={(eyebrowFontSize) => patchHome((current) => ({
                  ...current,
                  industriesSection: { ...current.industriesSection, eyebrowFontSize },
                }))}
                className={HcpHomePageStyles.industryPairsEyebrow}
                value={industriesSection.eyebrow || ''}
                placeholder="Shop by industry"
                onChange={(eyebrow) => patchHome((current) => ({
                  ...current,
                  industriesSection: { ...current.industriesSection, eyebrow },
                }))}
              />
              <InlineText
                tag={industriesSection.headingTag || 'h2'}
                onTagChange={(headingTag) => patchHome((current) => ({
                  ...current,
                  industriesSection: { ...current.industriesSection, headingTag },
                }))}
                fontSize={industriesSection.headingFontSize}
                onFontSizeChange={(headingFontSize) => patchHome((current) => ({
                  ...current,
                  industriesSection: { ...current.industriesSection, headingFontSize },
                }))}
                value={industriesSection.heading || ''}
                placeholder="Browse packaging by industry"
                onChange={(heading) => patchHome((current) => ({
                  ...current,
                  industriesSection: { ...current.industriesSection, heading },
                }))}
              />
              <InlineText
                tag={industriesSection.leadTag || 'p'}
                onTagChange={(leadTag) => patchHome((current) => ({
                  ...current,
                  industriesSection: { ...current.industriesSection, leadTag },
                }))}
                fontSize={industriesSection.leadFontSize}
                onFontSizeChange={(leadFontSize) => patchHome((current) => ({
                  ...current,
                  industriesSection: { ...current.industriesSection, leadFontSize },
                }))}
                className={HcpHomePageStyles.industryPairsLead}
                value={industriesSection.lead || ''}
                placeholder="Supporting copy"
                multiline
                onChange={(lead) => patchHome((current) => ({
                  ...current,
                  industriesSection: { ...current.industriesSection, lead, intro: lead },
                }))}
              />
            </header>
            <ul className={HcpHomePageStyles.industryPairs}>
              {industries.slice(0, 9).map((item) => {
                const points = industryCardPoints(item, products);
                return (
                  <li key={item.slug} className={HcpHomePageStyles.industryPairCard}>
                    <div className={HcpHomePageStyles.industryPairLink}>
                      <div className={HcpHomePageStyles.industryPairMedia}>
                        <img src={item.image} alt="" loading="lazy" />
                      </div>
                      <div className={HcpHomePageStyles.industryPairBody}>
                        <h3>{item.name || item.title}</h3>
                        <ul className={HcpHomePageStyles.industryPairPoints}>
                          {points.map((point) => (
                            <li key={point}>{point}</li>
                          ))}
                        </ul>
                        <span className={HcpHomePageStyles.industryPairAction}>
                          Explore
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            {industries.length > 9 ? (
              <div className={HcpHomePageStyles.industryPairsMore}>
                <span className={HcpHomePageStyles.industryPairsMoreBtn}>
                  See all industries
                </span>
              </div>
            ) : null}
          </div>
        </section>

        {/* Featured packaging slides */}
        <section className={homeShowcaseStyles.section} aria-label="Featured packaging">
          <div className={homeShowcaseStyles.inner}>
            {(() => {
              const index = Math.min(showcaseIndex, Math.max(showcaseItems.length - 1, 0));
              const item = showcaseItems[index] || {};
              const imageLeft = index % 2 === 0;
              return (
                <>
                  <article
                    className={`${homeShowcaseStyles.slide} ${imageLeft ? homeShowcaseStyles.imageLeft : homeShowcaseStyles.imageRight}`.trim()}
                  >
                    <div className={homeShowcaseStyles.media}>
                      <EditableImage
                        src={item.image}
                        alt={item.imageAlt || ''}
                        busy={uploadingKey === `showcase-${index}`}
                        onReplace={async (file) => {
                          const src = await uploadImage(file, `showcase-${index}`);
                          if (!src) return;
                          patchShowcaseItem(index, { image: src });
                        }}
                      />
                    </div>
                    <div className={homeShowcaseStyles.copy}>
                      <InlineText
                        tag={item.labelTag || 'p'}
                        onTagChange={(labelTag) => patchShowcaseItem(index, { labelTag })}
                        fontSize={item.labelFontSize}
                        onFontSizeChange={(labelFontSize) => patchShowcaseItem(index, { labelFontSize })}
                        className={homeShowcaseStyles.label}
                        value={item.label || ''}
                        placeholder="Label"
                        onChange={(label) => patchShowcaseItem(index, { label })}
                      />
                      <h2 className={homeShowcaseStyles.heading}>
                        <InlineText
                          tag={item.headingTag || 'span'}
                          onTagChange={(headingTag) => patchShowcaseItem(index, { headingTag })}
                          fontSize={item.headingFontSize}
                          onFontSizeChange={(headingFontSize) => patchShowcaseItem(index, { headingFontSize })}
                          className={homeShowcaseStyles.headingMain}
                          value={item.heading || ''}
                          placeholder="Heading"
                          onChange={(heading) => patchShowcaseItem(index, { heading })}
                        />
                        {' '}
                        <InlineText
                          tag={item.headingAccentTag || 'span'}
                          onTagChange={(headingAccentTag) => patchShowcaseItem(index, { headingAccentTag })}
                          fontSize={item.headingAccentFontSize}
                          onFontSizeChange={(headingAccentFontSize) => patchShowcaseItem(index, { headingAccentFontSize })}
                          className={homeShowcaseStyles.headingAccent}
                          value={item.headingAccent || ''}
                          placeholder="Accent"
                          onChange={(headingAccent) => patchShowcaseItem(index, { headingAccent })}
                        />
                      </h2>
                      <InlineText
                        tag={item.copyTag || 'p'}
                        onTagChange={(copyTag) => patchShowcaseItem(index, { copyTag })}
                        fontSize={item.copyFontSize}
                        onFontSizeChange={(copyFontSize) => patchShowcaseItem(index, { copyFontSize })}
                        className={homeShowcaseStyles.body}
                        value={item.copy || ''}
                        placeholder="Supporting copy"
                        multiline
                        onChange={(copy) => patchShowcaseItem(index, { copy })}
                      />
                      <Field label="CTA label">
                        <input
                          value={item.ctaLabel || ''}
                          onChange={(event) => patchShowcaseItem(index, { ctaLabel: event.target.value })}
                        />
                      </Field>
                      <Field label="CTA path">
                        <input
                          value={item.ctaHref || ''}
                          onChange={(event) => patchShowcaseItem(index, { ctaHref: event.target.value })}
                          placeholder="/quote"
                        />
                      </Field>
                      <span className={homeShowcaseStyles.cta}>{item.ctaLabel || 'Get a quote'}</span>
                    </div>
                  </article>
                  {showcaseItems.length > 1 ? (
                    <div className={homeShowcaseStyles.controls}>
                      <button
                        type="button"
                        className={homeShowcaseStyles.navBtn}
                        aria-label="Previous slide"
                        onClick={() => setShowcaseIndex((current) => (
                          (current - 1 + showcaseItems.length) % showcaseItems.length
                        ))}
                      >
                        ‹
                      </button>
                      <div className={homeShowcaseStyles.dots}>
                        {showcaseItems.slice(0, 4).map((slide, dotIndex) => (
                          <button
                            key={slide.id || dotIndex}
                            type="button"
                            aria-label={`Edit slide ${dotIndex + 1}`}
                            className={`${homeShowcaseStyles.dot} ${dotIndex === index ? homeShowcaseStyles.isActive : ''}`.trim()}
                            onClick={() => setShowcaseIndex(dotIndex)}
                          />
                        ))}
                      </div>
                      <button
                        type="button"
                        className={homeShowcaseStyles.navBtn}
                        aria-label="Next slide"
                        onClick={() => setShowcaseIndex((current) => (
                          (current + 1) % showcaseItems.length
                        ))}
                      >
                        ›
                      </button>
                    </div>
                  ) : null}
                </>
              );
            })()}
          </div>
        </section>

        {/* Why Choose Us */}
        <section className={homeFeaturesStyles.section}>
          <div className={homeFeaturesStyles.inner}>
            <div className={homeFeaturesStyles.bento}>
              <header className={homeFeaturesStyles.intro}>
                <InlineText
                  tag={featuresSection.eyebrowTag || 'p'}
                  onTagChange={(eyebrowTag) => patchHome((current) => ({
                    ...current,
                    featuresSection: { ...current.featuresSection, eyebrowTag },
                  }))}
                  fontSize={featuresSection.eyebrowFontSize}
                  onFontSizeChange={(eyebrowFontSize) => patchHome((current) => ({
                    ...current,
                    featuresSection: { ...current.featuresSection, eyebrowFontSize },
                  }))}
                  className={homeFeaturesStyles.eyebrow}
                  value={featuresSection.eyebrow || ''}
                  placeholder="Why BoxStudio"
                  onChange={(eyebrow) => patchHome((current) => ({
                    ...current,
                    featuresSection: { ...current.featuresSection, eyebrow },
                  }))}
                />
                <InlineText
                  tag={featuresSection.headingTag || 'h2'}
                  onTagChange={(headingTag) => patchHome((current) => ({
                    ...current,
                    featuresSection: { ...current.featuresSection, headingTag },
                  }))}
                  fontSize={featuresSection.headingFontSize}
                  onFontSizeChange={(headingFontSize) => patchHome((current) => ({
                    ...current,
                    featuresSection: { ...current.featuresSection, headingFontSize },
                  }))}
                  className={homeFeaturesStyles.heading}
                  value={featuresSection.heading || ''}
                  placeholder="Why Choose BoxStudio?"
                  multiline
                  onChange={(heading) => patchHome((current) => ({
                    ...current,
                    featuresSection: { ...current.featuresSection, heading },
                  }))}
                />
                <InlineText
                  tag={featuresSection.leadTag || 'p'}
                  onTagChange={(leadTag) => patchHome((current) => ({
                    ...current,
                    featuresSection: { ...current.featuresSection, leadTag },
                  }))}
                  fontSize={featuresSection.leadFontSize}
                  onFontSizeChange={(leadFontSize) => patchHome((current) => ({
                    ...current,
                    featuresSection: { ...current.featuresSection, leadFontSize },
                  }))}
                  className={homeFeaturesStyles.lead}
                  value={featuresSection.lead || ''}
                  placeholder="Intro copy"
                  multiline
                  onChange={(lead) => patchHome((current) => ({
                    ...current,
                    featuresSection: { ...current.featuresSection, lead },
                  }))}
                />
              </header>

              {(featuresSection.items || []).slice(0, 4).map((item, index) => {
                const cardClass = [
                  homeFeaturesStyles.cardTopMid,
                  homeFeaturesStyles.cardTopRight,
                  homeFeaturesStyles.cardWide,
                  homeFeaturesStyles.cardBottomRight,
                ][index];
                const fallback = (DEFAULT_HOME_PAGE.featuresSection.items || [])[index] || {};
                const image = item.image || fallback.image || '';
                const icon = item.icon || fallback.icon || '';
                const hasImage = Boolean(image);
                return (
                  <article
                    key={`feature-${index}`}
                    className={`${homeFeaturesStyles.card} ${hasImage ? homeFeaturesStyles.hasImage : ''} ${cardClass}`.trim()}
                  >
                    <div className={homeFeaturesStyles.cardMediaEdit}>
                      <EditableImage
                        src={image}
                        alt={item.imageAlt || fallback.imageAlt || ''}
                        busy={uploadingKey === `feature-bg-${index}`}
                        emptyLabel="Add background"
                        onReplace={async (file) => {
                          const src = await uploadImage(file, `feature-bg-${index}`);
                          if (!src) return;
                          patchHome((current) => {
                            const items = [...(current.featuresSection.items || [])];
                            items[index] = { ...items[index], image: src };
                            return { ...current, featuresSection: { ...current.featuresSection, items } };
                          });
                        }}
                        onRemove={() => patchHome((current) => {
                          const items = [...(current.featuresSection.items || [])];
                          items[index] = { ...items[index], image: '' };
                          return { ...current, featuresSection: { ...current.featuresSection, items } };
                        })}
                      />
                    </div>
                    <div className={homeFeaturesStyles.cardShade} aria-hidden="true" />
                    {icon ? (
                      <span className={homeFeaturesStyles.iconWrap} aria-hidden="true">
                        {icon === 'pen' ? (
                          <svg className={homeFeaturesStyles.icon} viewBox="0 0 24 24">
                            <path d="M14.5 4.5l5 5M4 20l1.2-4.4L15.8 5l3.2 3.2L8.4 18.8 4 20z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        ) : null}
                        {icon === 'layers' ? (
                          <svg className={homeFeaturesStyles.icon} viewBox="0 0 24 24">
                            <path d="M12 4l8 4-8 4-8-4 8-4zm-8 8l8 4 8-4M4 16l8 4 8-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        ) : null}
                        {icon === 'globe' ? (
                          <svg className={homeFeaturesStyles.icon} viewBox="0 0 24 24">
                            <circle cx="12" cy="12" r="8.25" fill="none" stroke="currentColor" strokeWidth="1.6" />
                            <path d="M3.75 12h16.5M12 3.75c2.4 2.6 2.4 13.9 0 16.5M12 3.75c-2.4 2.6-2.4 13.9 0 16.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                          </svg>
                        ) : null}
                      </span>
                    ) : null}
                    <InlineText
                      tag={item.titleTag || 'h3'}
                      onTagChange={(titleTag) => patchHome((current) => {
                        const items = [...(current.featuresSection.items || [])];
                        items[index] = { ...items[index], titleTag };
                        return { ...current, featuresSection: { ...current.featuresSection, items } };
                      })}
                      fontSize={item.titleFontSize}
                      onFontSizeChange={(titleFontSize) => patchHome((current) => {
                        const items = [...(current.featuresSection.items || [])];
                        items[index] = { ...items[index], titleFontSize };
                        return { ...current, featuresSection: { ...current.featuresSection, items } };
                      })}
                      className={homeFeaturesStyles.cardTitle}
                      value={item.title || ''}
                      placeholder="Card heading"
                      onChange={(title) => patchHome((current) => {
                        const items = [...(current.featuresSection.items || [])];
                        items[index] = { ...items[index], title };
                        return { ...current, featuresSection: { ...current.featuresSection, items } };
                      })}
                    />
                    <InlineText
                      tag={item.textTag || 'p'}
                      onTagChange={(textTag) => patchHome((current) => {
                        const items = [...(current.featuresSection.items || [])];
                        items[index] = { ...items[index], textTag };
                        return { ...current, featuresSection: { ...current.featuresSection, items } };
                      })}
                      fontSize={item.textFontSize}
                      onFontSizeChange={(textFontSize) => patchHome((current) => {
                        const items = [...(current.featuresSection.items || [])];
                        items[index] = { ...items[index], textFontSize };
                        return { ...current, featuresSection: { ...current.featuresSection, items } };
                      })}
                      className={homeFeaturesStyles.cardText}
                      value={item.text || ''}
                      placeholder="Card text"
                      multiline
                      onChange={(text) => patchHome((current) => {
                        const items = [...(current.featuresSection.items || [])];
                        items[index] = { ...items[index], text };
                        return { ...current, featuresSection: { ...current.featuresSection, items } };
                      })}
                    />
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className={howItWorksStyles.section}>
          <div className={howItWorksStyles.inner}>
            <header className={howItWorksStyles.header}>
              <InlineText
                tag={howItWorksSection.eyebrowTag || 'p'}
                onTagChange={(eyebrowTag) => patchHome((current) => ({
                  ...current,
                  howItWorksSection: { ...current.howItWorksSection, eyebrowTag },
                }))}
                fontSize={howItWorksSection.eyebrowFontSize}
                onFontSizeChange={(eyebrowFontSize) => patchHome((current) => ({
                  ...current,
                  howItWorksSection: { ...current.howItWorksSection, eyebrowFontSize },
                }))}
                className={howItWorksStyles.eyebrow}
                value={howItWorksSection.eyebrow || ''}
                placeholder="How it works"
                onChange={(eyebrow) => patchHome((current) => ({
                  ...current,
                  howItWorksSection: { ...current.howItWorksSection, eyebrow },
                }))}
              />
              <InlineText
                tag={howItWorksSection.headingTag || 'h2'}
                onTagChange={(headingTag) => patchHome((current) => ({
                  ...current,
                  howItWorksSection: { ...current.howItWorksSection, headingTag },
                }))}
                fontSize={howItWorksSection.headingFontSize}
                onFontSizeChange={(headingFontSize) => patchHome((current) => ({
                  ...current,
                  howItWorksSection: { ...current.howItWorksSection, headingFontSize },
                }))}
                value={howItWorksSection.heading || ''}
                placeholder="Section heading"
                onChange={(heading) => patchHome((current) => ({
                  ...current,
                  howItWorksSection: { ...current.howItWorksSection, heading },
                }))}
              />
              <InlineText
                tag={howItWorksSection.leadTag || 'p'}
                onTagChange={(leadTag) => patchHome((current) => ({
                  ...current,
                  howItWorksSection: { ...current.howItWorksSection, leadTag },
                }))}
                fontSize={howItWorksSection.leadFontSize}
                onFontSizeChange={(leadFontSize) => patchHome((current) => ({
                  ...current,
                  howItWorksSection: { ...current.howItWorksSection, leadFontSize },
                }))}
                className={howItWorksStyles.lead}
                value={howItWorksSection.lead || ''}
                placeholder="Lead copy"
                multiline
                onChange={(lead) => patchHome((current) => ({
                  ...current,
                  howItWorksSection: { ...current.howItWorksSection, lead },
                }))}
              />
            </header>
            <div className={styles.stepList}>
              {(howItWorksSection.steps || []).map((item, index) => (
                <div key={`step-${index}`} className={styles.stepItem}>
                  <div className={styles.itemMeta}>
                    <span>Step {index + 1}</span>
                    <button
                      type="button"
                      className={styles.removeBtn}
                      onClick={() => patchHome((current) => ({
                        ...current,
                        howItWorksSection: {
                          ...current.howItWorksSection,
                          steps: (current.howItWorksSection.steps || []).filter((_, i) => i !== index),
                        },
                      }))}
                    >
                      Remove
                    </button>
                  </div>
                  <InlineText
                    tag={item.titleTag || 'h3'}
                    onTagChange={(titleTag) => patchHome((current) => {
                      const steps = [...(current.howItWorksSection.steps || [])];
                      steps[index] = { ...steps[index], titleTag };
                      return { ...current, howItWorksSection: { ...current.howItWorksSection, steps } };
                    })}
                    fontSize={item.titleFontSize}
                    onFontSizeChange={(titleFontSize) => patchHome((current) => {
                      const steps = [...(current.howItWorksSection.steps || [])];
                      steps[index] = { ...steps[index], titleFontSize };
                      return { ...current, howItWorksSection: { ...current.howItWorksSection, steps } };
                    })}
                    value={item.title || ''}
                    placeholder="Step title"
                    onChange={(title) => patchHome((current) => {
                      const steps = [...(current.howItWorksSection.steps || [])];
                      steps[index] = { ...steps[index], title };
                      return { ...current, howItWorksSection: { ...current.howItWorksSection, steps } };
                    })}
                  />
                  <InlineText
                    tag={item.textTag || 'p'}
                    onTagChange={(textTag) => patchHome((current) => {
                      const steps = [...(current.howItWorksSection.steps || [])];
                      steps[index] = { ...steps[index], textTag };
                      return { ...current, howItWorksSection: { ...current.howItWorksSection, steps } };
                    })}
                    fontSize={item.textFontSize}
                    onFontSizeChange={(textFontSize) => patchHome((current) => {
                      const steps = [...(current.howItWorksSection.steps || [])];
                      steps[index] = { ...steps[index], textFontSize };
                      return { ...current, howItWorksSection: { ...current.howItWorksSection, steps } };
                    })}
                    value={item.text || ''}
                    placeholder="Step text"
                    multiline
                    onChange={(text) => patchHome((current) => {
                      const steps = [...(current.howItWorksSection.steps || [])];
                      steps[index] = { ...steps[index], text };
                      return { ...current, howItWorksSection: { ...current.howItWorksSection, steps } };
                    })}
                  />
                </div>
              ))}
            </div>
            <button
              type="button"
              className={styles.addBtn}
              onClick={() => patchHome((current) => ({
                ...current,
                howItWorksSection: {
                  ...current.howItWorksSection,
                  steps: [...(current.howItWorksSection.steps || []), { title: '', text: '' }],
                },
              }))}
            >
              + Add step
            </button>
            <div style={{ padding: '0 1.25rem 1.25rem', margin: 0 }}>
              <InlineText
                tag={howItWorksSection.ctaLabelTag || 'p'}
                onTagChange={(ctaLabelTag) => patchHome((current) => ({
                  ...current,
                  howItWorksSection: { ...current.howItWorksSection, ctaLabelTag },
                }))}
                fontSize={howItWorksSection.ctaLabelFontSize}
                onFontSizeChange={(ctaLabelFontSize) => patchHome((current) => ({
                  ...current,
                  howItWorksSection: { ...current.howItWorksSection, ctaLabelFontSize },
                }))}
                value={howItWorksSection.ctaLabel || ''}
                placeholder="Start with a quote"
                onChange={(ctaLabel) => patchHome((current) => ({
                  ...current,
                  howItWorksSection: { ...current.howItWorksSection, ctaLabel },
                }))}
              />
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className={testimonialsStyles.section}>
          <InlineText
            tag={testimonialsSection.headingTag || 'h2'}
            onTagChange={(headingTag) => patchHome((current) => ({
              ...current,
              testimonialsSection: { ...current.testimonialsSection, headingTag },
            }))}
            fontSize={testimonialsSection.headingFontSize}
            onFontSizeChange={(headingFontSize) => patchHome((current) => ({
              ...current,
              testimonialsSection: { ...current.testimonialsSection, headingFontSize },
            }))}
            className={testimonialsStyles.heading}
            value={testimonialsSection.heading || ''}
            placeholder="What our customers say"
            onChange={(heading) => patchHome((current) => ({
              ...current,
              testimonialsSection: { ...current.testimonialsSection, heading },
            }))}
          />
          <div className={styles.testimonialList}>
            {(testimonialsSection.items || []).map((item, index) => (
              <div key={item.id || `t-${index}`} className={styles.testimonialItem}>
                <div className={styles.itemMeta}>
                  <span>Story {index + 1}</span>
                  <button
                    type="button"
                    className={styles.removeBtn}
                    onClick={() => patchHome((current) => ({
                      ...current,
                      testimonialsSection: {
                        ...current.testimonialsSection,
                        items: (current.testimonialsSection.items || []).filter((_, i) => i !== index),
                      },
                    }))}
                  >
                    Remove
                  </button>
                </div>
                <EditableImage
                  className={styles.avatarEdit}
                  src={item.avatar || ''}
                  alt={item.name ? `${item.name} photo` : 'Customer photo'}
                  emptyLabel="Add photo"
                  busy={uploadingKey === `avatar-${index}`}
                  onReplace={async (file) => {
                    try {
                      const avatar = await uploadImage(file, `avatar-${index}`);
                      patchHome((current) => {
                        const items = [...(current.testimonialsSection.items || [])];
                        items[index] = { ...items[index], avatar };
                        return {
                          ...current,
                          testimonialsSection: { ...current.testimonialsSection, items },
                        };
                      });
                    } catch (uploadError) {
                      setError(uploadError.message);
                    }
                  }}
                  onRemove={() => patchHome((current) => {
                    const items = [...(current.testimonialsSection.items || [])];
                    items[index] = { ...items[index], avatar: '' };
                    return {
                      ...current,
                      testimonialsSection: { ...current.testimonialsSection, items },
                    };
                  })}
                />
                <InlineText
                  tag={item.nameTag || 'h3'}
                  onTagChange={(nameTag) => patchHome((current) => {
                    const items = [...(current.testimonialsSection.items || [])];
                    items[index] = { ...items[index], nameTag };
                    return { ...current, testimonialsSection: { ...current.testimonialsSection, items } };
                  })}
                  fontSize={item.nameFontSize}
                  onFontSizeChange={(nameFontSize) => patchHome((current) => {
                    const items = [...(current.testimonialsSection.items || [])];
                    items[index] = { ...items[index], nameFontSize };
                    return { ...current, testimonialsSection: { ...current.testimonialsSection, items } };
                  })}
                  value={item.name || ''}
                  placeholder="Customer name"
                  onChange={(name) => patchHome((current) => {
                    const items = [...(current.testimonialsSection.items || [])];
                    items[index] = { ...items[index], name };
                    return { ...current, testimonialsSection: { ...current.testimonialsSection, items } };
                  })}
                />
                <InlineText
                  tag={item.companyTag || 'p'}
                  onTagChange={(companyTag) => patchHome((current) => {
                    const items = [...(current.testimonialsSection.items || [])];
                    items[index] = { ...items[index], companyTag };
                    return { ...current, testimonialsSection: { ...current.testimonialsSection, items } };
                  })}
                  fontSize={item.companyFontSize}
                  onFontSizeChange={(companyFontSize) => patchHome((current) => {
                    const items = [...(current.testimonialsSection.items || [])];
                    items[index] = { ...items[index], companyFontSize };
                    return { ...current, testimonialsSection: { ...current.testimonialsSection, items } };
                  })}
                  value={item.company || ''}
                  placeholder="Company"
                  onChange={(company) => patchHome((current) => {
                    const items = [...(current.testimonialsSection.items || [])];
                    items[index] = { ...items[index], company };
                    return { ...current, testimonialsSection: { ...current.testimonialsSection, items } };
                  })}
                />
                <InlineText
                  tag={item.quoteTag || 'p'}
                  onTagChange={(quoteTag) => patchHome((current) => {
                    const items = [...(current.testimonialsSection.items || [])];
                    items[index] = { ...items[index], quoteTag };
                    return { ...current, testimonialsSection: { ...current.testimonialsSection, items } };
                  })}
                  fontSize={item.quoteFontSize}
                  onFontSizeChange={(quoteFontSize) => patchHome((current) => {
                    const items = [...(current.testimonialsSection.items || [])];
                    items[index] = { ...items[index], quoteFontSize };
                    return { ...current, testimonialsSection: { ...current.testimonialsSection, items } };
                  })}
                  value={item.quote || ''}
                  placeholder="Quote"
                  multiline
                  onChange={(quote) => patchHome((current) => {
                    const items = [...(current.testimonialsSection.items || [])];
                    items[index] = { ...items[index], quote };
                    return { ...current, testimonialsSection: { ...current.testimonialsSection, items } };
                  })}
                />
              </div>
            ))}
          </div>
          <button
            type="button"
            className={styles.addBtn}
            onClick={() => patchHome((current) => ({
              ...current,
              testimonialsSection: {
                ...current.testimonialsSection,
                items: [
                  ...(current.testimonialsSection.items || []),
                  { id: `t-${Date.now()}`, name: '', company: '', quote: '', avatar: '' },
                ],
              },
            }))}
          >
            + Add testimonial
          </button>
        </section>

        {/* FAQs */}
        <div>
          <div className={styles.faqList}>
            {faqs.map((item, index) => (
              <div key={`faq-${index}`} className={styles.faqItem}>
                <div className={styles.itemMeta}>
                  <span>FAQ {index + 1}</span>
                  <button
                    type="button"
                    className={styles.removeBtn}
                    onClick={() => patchHome((current) => ({
                      ...current,
                      faqs: (current.faqs || []).filter((_, i) => i !== index),
                    }))}
                  >
                    Remove
                  </button>
                </div>
                <InlineText
                  tag={item.qTag || 'h3'}
                  onTagChange={(qTag) => patchHome((current) => {
                    const next = [...(current.faqs || [])];
                    next[index] = { ...next[index], qTag };
                    return { ...current, faqs: next };
                  })}
                  fontSize={item.qFontSize}
                  onFontSizeChange={(qFontSize) => patchHome((current) => {
                    const next = [...(current.faqs || [])];
                    next[index] = { ...next[index], qFontSize };
                    return { ...current, faqs: next };
                  })}
                  value={item.q || ''}
                  placeholder="Question"
                  onChange={(q) => patchHome((current) => {
                    const next = [...(current.faqs || [])];
                    next[index] = { ...next[index], q };
                    return { ...current, faqs: next };
                  })}
                />
                <InlineText
                  tag={item.aTag || 'p'}
                  onTagChange={(aTag) => patchHome((current) => {
                    const next = [...(current.faqs || [])];
                    next[index] = { ...next[index], aTag };
                    return { ...current, faqs: next };
                  })}
                  fontSize={item.aFontSize}
                  onFontSizeChange={(aFontSize) => patchHome((current) => {
                    const next = [...(current.faqs || [])];
                    next[index] = { ...next[index], aFontSize };
                    return { ...current, faqs: next };
                  })}
                  value={item.a || ''}
                  placeholder="Answer"
                  multiline
                  onChange={(a) => patchHome((current) => {
                    const next = [...(current.faqs || [])];
                    next[index] = { ...next[index], a };
                    return { ...current, faqs: next };
                  })}
                />
              </div>
            ))}
          </div>
          <button
            type="button"
            className={styles.addBtn}
            onClick={() => patchHome((current) => ({
              ...current,
              faqs: [...(current.faqs || []), { q: '', a: '' }],
            }))}
          >
            + Add FAQ
          </button>
          <HomeFaq faqs={faqs.filter((item) => item.q && item.a)} />
        </div>

        {/* SEO — still inline fields, no drawer */}
        <div className={styles.seoBlock}>
          <h3>Google SEO</h3>
          <div className={styles.seoFields}>
            <InlineText
              tag="p"
              value={seo.metaTitle || ''}
              placeholder="Meta title"
              onChange={(metaTitle) => patchHome((current) => ({
                ...current,
                seo: { ...current.seo, metaTitle },
              }))}
            />
            <InlineText
              tag="p"
              value={seo.metaDescription || ''}
              placeholder="Meta description"
              multiline
              onChange={(metaDescription) => patchHome((current) => ({
                ...current,
                seo: { ...current.seo, metaDescription },
              }))}
            />
          </div>
        </div>
      </div>

      {dirty ? (
        <div className={styles.saveBar} role="status">
          <span>You have unsaved changes</span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={discardChanges} disabled={busy}>
            Discard
          </button>
          <button type="button" className="btn btn-dark btn-sm" onClick={saveAll} disabled={busy}>
            {busy ? 'Saving…' : 'Save & Publish'}
          </button>
        </div>
      ) : null}
    </div>
  );
}
