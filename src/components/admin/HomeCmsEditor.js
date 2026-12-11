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
import howItWorksStyles from '../HowItWorksAdvanced.module.css';
import testimonialsStyles from '../Testimonials.module.css';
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

export default function HomeCmsEditor() {
  const { industries: industryDefs } = useCatalog();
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
  const featuresSection = home.featuresSection || {};
  const howItWorksSection = home.howItWorksSection || {};
  const testimonialsSection = home.testimonialsSection || {};
  const faqs = Array.isArray(home.faqs) ? home.faqs : [];
  const seo = home.seo || {};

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
      <header className={styles.topbar}>
        <div className={styles.topbarLeft}>
          <strong>Home page CMS</strong>
          <span>
            {dbConfigured ? 'Postgres' : 'Catalog fallback'}
            {updatedAt ? ` · Updated ${new Date(updatedAt).toLocaleString()}` : ''}
          </span>
        </div>
        <div className={styles.topbarActions}>
          {error ? <span className={styles.statusError}>{error}</span> : null}
          {status && !dirty ? <span className={styles.status}>{status}</span> : null}
          <Link href="/" className="btn btn-ghost btn-sm" target="_blank">
            View live
          </Link>
          <Link href="/admin/industries" className="btn btn-ghost btn-sm">
            Industries CMS
          </Link>
          <Link href="/admin/products" className="btn btn-ghost btn-sm">
            Products CMS
          </Link>
          <Link href="/admin" className="btn btn-ghost btn-sm">
            Catalog admin
          </Link>
        </div>
      </header>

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
              {industries.slice(0, 8).map((item) => (
                <li key={item.slug} className={HcpHomePageStyles.industryPairCard}>
                  <div
                    className={HcpHomePageStyles.industryPairMedia}
                    style={item.heroBg ? { backgroundColor: item.heroBg } : undefined}
                  >
                    <img src={item.image} alt="" loading="lazy" />
                  </div>
                  <div className={HcpHomePageStyles.industryPairBody}>
                    <h3>{item.name || item.title}</h3>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Why Box Studio */}
        <section className={homeFeaturesStyles.section}>
          <div className={homeFeaturesStyles.inner}>
            <header className={homeFeaturesStyles.header}>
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
                placeholder="Why Box Studio"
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
                value={featuresSection.heading || ''}
                placeholder="Section heading"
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
                placeholder="Lead copy"
                multiline
                onChange={(lead) => patchHome((current) => ({
                  ...current,
                  featuresSection: { ...current.featuresSection, lead },
                }))}
              />
            </header>
            <div className={styles.featureGrid}>
              {(featuresSection.items || []).map((item, index) => (
                <div key={`feature-${index}`} className={styles.featureCard}>
                  <div className={styles.itemMeta}>
                    <span>Card {index + 1}</span>
                    <button
                      type="button"
                      className={styles.removeBtn}
                      onClick={() => patchHome((current) => ({
                        ...current,
                        featuresSection: {
                          ...current.featuresSection,
                          items: (current.featuresSection.items || []).filter((_, i) => i !== index),
                        },
                      }))}
                    >
                      Remove
                    </button>
                  </div>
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
                    value={item.title || ''}
                    placeholder="Feature title"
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
                    value={item.text || ''}
                    placeholder="Feature text"
                    multiline
                    onChange={(text) => patchHome((current) => {
                      const items = [...(current.featuresSection.items || [])];
                      items[index] = { ...items[index], text };
                      return { ...current, featuresSection: { ...current.featuresSection, items } };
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
                featuresSection: {
                  ...current.featuresSection,
                  items: [...(current.featuresSection.items || []), { title: '', text: '' }],
                },
              }))}
            >
              + Add feature card
            </button>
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
