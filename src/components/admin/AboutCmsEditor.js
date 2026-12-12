'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { HiChevronDown } from 'react-icons/hi2';
import {
  DEFAULT_ABOUT_PAGE,
  TEXT_TAG_OPTIONS,
  normalizeFontSizePx,
  normalizeTextTag,
} from '../../data/catalogContent';
import { configuredContact, site } from '../../data/site';
import aboutStyles from '../../views/AboutPage.module.css';
import CmsNavbar from './CmsNavbar';
import styles from './AboutCmsEditor.module.css';

const STORAGE_KEY = 'boxstudio-admin-login';
const contact = configuredContact();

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
              <label htmlFor="about-cms-font-size">Font size</label>
              <div className={styles.sizeRow}>
                <input
                  id="about-cms-font-size"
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

function sameAbout(left, right) {
  return JSON.stringify(left) === JSON.stringify(right);
}

export default function AboutCmsEditor() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [locked, setLocked] = useState(true);
  const [about, setAbout] = useState(DEFAULT_ABOUT_PAGE);
  const [baseline, setBaseline] = useState(DEFAULT_ABOUT_PAGE);
  const [busy, setBusy] = useState(false);
  const [uploadingKey, setUploadingKey] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const dirty = useMemo(() => !sameAbout(about, baseline), [about, baseline]);

  const patchAbout = useCallback((updater) => {
    setAbout((current) => (typeof updater === 'function' ? updater(current) : updater));
    setStatus('');
    setError('');
  }, []);

  const loadAbout = useCallback(async (user, secret) => {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/cms/about', {
        headers: authHeaders(user, secret),
        cache: 'no-store',
      });
      const data = await response.json();
      if (response.status === 401) {
        setLocked(true);
        setError(data.error || 'That username or password does not match.');
        return;
      }
      if (!response.ok) throw new Error(data.error || 'Could not load about CMS.');
      const content = data.content || DEFAULT_ABOUT_PAGE;
      setLocked(false);
      setAbout(content);
      setBaseline(content);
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
        loadAbout(parsed.username, parsed.password);
      }
    } catch {
      // ignore
    }
  }, [loadAbout]);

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
      const response = await fetch('/api/cms/about', {
        method: 'PUT',
        headers: authHeaders(username, password, true),
        body: JSON.stringify({ content: about }),
      });
      const data = await response.json();
      if (response.status === 401) {
        setLocked(true);
        throw new Error(data.error || 'That username or password does not match.');
      }
      if (!response.ok) throw new Error(data.error || 'Could not save.');
      const content = data.content || about;
      setAbout(content);
      setBaseline(content);
      setStatus('Saved & published to the live About page.');
    } catch (saveError) {
      setError(saveError.message);
      setStatus('');
    } finally {
      setBusy(false);
    }
  }

  function discardChanges() {
    setAbout(baseline);
    setStatus('Changes discarded.');
    setError('');
  }

  const hero = about.hero || {};
  const stats = Array.isArray(about.stats) ? about.stats : [];
  const contactSection = about.contactSection || {};
  const features = Array.isArray(about.features) ? about.features : [];
  const seo = about.seo || {};

  if (locked) {
    return (
      <div className={styles.shell}>
        <form
          className={styles.login}
          onSubmit={(event) => {
            event.preventDefault();
            loadAbout(username, password);
          }}
        >
          <h1>About CMS</h1>
          <p>Sign in with the same admin username and password.</p>
          <Field label="Username">
            <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" />
          </Field>
          <Field label="Password">
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          </Field>
          {error ? <p className={styles.statusError}>{error}</p> : null}
          <button type="submit" className="btn btn-dark" disabled={busy}>
            {busy ? 'Opening…' : 'Open About CMS'}
          </button>
          <Link href="/admin">Back to catalog admin</Link>
        </form>
      </div>
    );
  }

  return (
    <div className={styles.shell}>
      <CmsNavbar active="/admin/about" liveHref="/about" />
      {(error || (status && !dirty)) ? (
        <p className={error ? styles.statusError : styles.status} style={{ margin: 0, padding: '0.55rem 1.15rem' }}>
          {error || status}
        </p>
      ) : null}

      <div className={styles.canvas}>
        <p className={styles.hint}>
          Click any heading or text to edit it in place. Hover an image and choose Change to replace it.
          Contact details (email, phone, location) stay linked to site settings. Save &amp; Publish when ready.
        </p>

        <div className={aboutStyles.page}>
          <section className={aboutStyles.hero} aria-label="About hero">
            <div className={aboutStyles.heroCopy}>
              <div className={aboutStyles.heroBackdrop} aria-hidden="true">
                <EditableImage
                  src={hero.backdropImage}
                  alt=""
                  busy={uploadingKey === 'backdrop'}
                  onReplace={async (file) => {
                    const src = await uploadImage(file, 'backdrop');
                    if (!src) return;
                    patchAbout((current) => ({
                      ...current,
                      hero: { ...current.hero, backdropImage: src },
                    }));
                  }}
                />
              </div>
              <div className={aboutStyles.heroCard}>
                <InlineText
                  tag={hero.headingTag || 'h1'}
                  onTagChange={(headingTag) => patchAbout((current) => ({
                    ...current,
                    hero: { ...current.hero, headingTag },
                  }))}
                  fontSize={hero.headingFontSize}
                  onFontSizeChange={(headingFontSize) => patchAbout((current) => ({
                    ...current,
                    hero: { ...current.hero, headingFontSize },
                  }))}
                  value={hero.heading}
                  onChange={(heading) => patchAbout((current) => ({
                    ...current,
                    hero: { ...current.hero, heading },
                  }))}
                />
                <InlineText
                  tag={hero.subheadingTag || 'h2'}
                  onTagChange={(subheadingTag) => patchAbout((current) => ({
                    ...current,
                    hero: { ...current.hero, subheadingTag },
                  }))}
                  fontSize={hero.subheadingFontSize}
                  onFontSizeChange={(subheadingFontSize) => patchAbout((current) => ({
                    ...current,
                    hero: { ...current.hero, subheadingFontSize },
                  }))}
                  value={hero.subheading}
                  onChange={(subheading) => patchAbout((current) => ({
                    ...current,
                    hero: { ...current.hero, subheading },
                  }))}
                  multiline
                />
                <InlineText
                  tag={hero.p1Tag || 'p'}
                  onTagChange={(p1Tag) => patchAbout((current) => ({
                    ...current,
                    hero: { ...current.hero, p1Tag },
                  }))}
                  fontSize={hero.p1FontSize}
                  onFontSizeChange={(p1FontSize) => patchAbout((current) => ({
                    ...current,
                    hero: { ...current.hero, p1FontSize },
                  }))}
                  value={hero.p1}
                  onChange={(p1) => patchAbout((current) => ({
                    ...current,
                    hero: { ...current.hero, p1 },
                  }))}
                  multiline
                />
                <InlineText
                  tag={hero.p2Tag || 'p'}
                  onTagChange={(p2Tag) => patchAbout((current) => ({
                    ...current,
                    hero: { ...current.hero, p2Tag },
                  }))}
                  fontSize={hero.p2FontSize}
                  onFontSizeChange={(p2FontSize) => patchAbout((current) => ({
                    ...current,
                    hero: { ...current.hero, p2FontSize },
                  }))}
                  value={hero.p2}
                  onChange={(p2) => patchAbout((current) => ({
                    ...current,
                    hero: { ...current.hero, p2 },
                  }))}
                  multiline
                />
              </div>
            </div>
            <div className={aboutStyles.heroMedia}>
              <EditableImage
                src={hero.image}
                alt={hero.imageAlt || ''}
                busy={uploadingKey === 'hero'}
                onReplace={async (file) => {
                  const src = await uploadImage(file, 'hero');
                  if (!src) return;
                  patchAbout((current) => ({
                    ...current,
                    hero: { ...current.hero, image: src },
                  }));
                }}
              />
            </div>
          </section>

          <section className={aboutStyles.stats} aria-label="Stats">
            {stats.map((item, index) => (
              <div key={`${item.label}-${index}`} className={aboutStyles.stat}>
                <InlineText
                  tag={item.valueTag || 'p'}
                  onTagChange={(valueTag) => patchAbout((current) => ({
                    ...current,
                    stats: current.stats.map((stat, i) => (i === index ? { ...stat, valueTag } : stat)),
                  }))}
                  fontSize={item.valueFontSize}
                  onFontSizeChange={(valueFontSize) => patchAbout((current) => ({
                    ...current,
                    stats: current.stats.map((stat, i) => (i === index ? { ...stat, valueFontSize } : stat)),
                  }))}
                  value={item.value}
                  onChange={(value) => patchAbout((current) => ({
                    ...current,
                    stats: current.stats.map((stat, i) => (i === index ? { ...stat, value } : stat)),
                  }))}
                />
                <InlineText
                  tag={item.labelTag || 'p'}
                  onTagChange={(labelTag) => patchAbout((current) => ({
                    ...current,
                    stats: current.stats.map((stat, i) => (i === index ? { ...stat, labelTag } : stat)),
                  }))}
                  fontSize={item.labelFontSize}
                  onFontSizeChange={(labelFontSize) => patchAbout((current) => ({
                    ...current,
                    stats: current.stats.map((stat, i) => (i === index ? { ...stat, labelFontSize } : stat)),
                  }))}
                  value={item.label}
                  onChange={(label) => patchAbout((current) => ({
                    ...current,
                    stats: current.stats.map((stat, i) => (i === index ? { ...stat, label } : stat)),
                  }))}
                />
              </div>
            ))}
          </section>

          <section className={aboutStyles.proof} aria-label="Company details">
            <div className={aboutStyles.proofInner}>
              <InlineText
                tag={contactSection.headingTag || 'h2'}
                onTagChange={(headingTag) => patchAbout((current) => ({
                  ...current,
                  contactSection: { ...current.contactSection, headingTag },
                }))}
                fontSize={contactSection.headingFontSize}
                onFontSizeChange={(headingFontSize) => patchAbout((current) => ({
                  ...current,
                  contactSection: { ...current.contactSection, headingFontSize },
                }))}
                value={contactSection.heading}
                onChange={(heading) => patchAbout((current) => ({
                  ...current,
                  contactSection: { ...current.contactSection, heading },
                }))}
              />
              <InlineText
                tag={contactSection.introTag || 'p'}
                onTagChange={(introTag) => patchAbout((current) => ({
                  ...current,
                  contactSection: { ...current.contactSection, introTag },
                }))}
                fontSize={contactSection.introFontSize}
                onFontSizeChange={(introFontSize) => patchAbout((current) => ({
                  ...current,
                  contactSection: { ...current.contactSection, introFontSize },
                }))}
                value={contactSection.intro}
                onChange={(intro) => patchAbout((current) => ({
                  ...current,
                  contactSection: { ...current.contactSection, intro },
                }))}
                multiline
              />
              <p className={styles.contactNote}>
                Live contact block still uses site settings: {site.productionLocation}
                {site.usPresence ? ` · ${site.usPresence}` : ''}
                {contact.email ? ` · ${contact.email}` : ''}
                {contact.phone ? ` · ${contact.phone}` : ''}
              </p>
              <InlineText
                tag={contactSection.followTextTag || 'p'}
                onTagChange={(followTextTag) => patchAbout((current) => ({
                  ...current,
                  contactSection: { ...current.contactSection, followTextTag },
                }))}
                fontSize={contactSection.followTextFontSize}
                onFontSizeChange={(followTextFontSize) => patchAbout((current) => ({
                  ...current,
                  contactSection: { ...current.contactSection, followTextFontSize },
                }))}
                value={contactSection.followText}
                onChange={(followText) => patchAbout((current) => ({
                  ...current,
                  contactSection: { ...current.contactSection, followText },
                }))}
              />
            </div>
          </section>

          <div className={aboutStyles.featuresWrap}>
            {features.map((feature, index) => (
              <section key={feature.id || index} className={aboutStyles.feature}>
                <div className={aboutStyles.featureCopy}>
                  <InlineText
                    tag={feature.headingTag || 'h2'}
                    onTagChange={(headingTag) => patchAbout((current) => ({
                      ...current,
                      features: current.features.map((item, i) => (
                        i === index ? { ...item, headingTag } : item
                      )),
                    }))}
                    fontSize={feature.headingFontSize}
                    onFontSizeChange={(headingFontSize) => patchAbout((current) => ({
                      ...current,
                      features: current.features.map((item, i) => (
                        i === index ? { ...item, headingFontSize } : item
                      )),
                    }))}
                    value={feature.heading}
                    onChange={(heading) => patchAbout((current) => ({
                      ...current,
                      features: current.features.map((item, i) => (
                        i === index ? { ...item, heading } : item
                      )),
                    }))}
                  />
                  <InlineText
                    tag={feature.copyTag || 'p'}
                    onTagChange={(copyTag) => patchAbout((current) => ({
                      ...current,
                      features: current.features.map((item, i) => (
                        i === index ? { ...item, copyTag } : item
                      )),
                    }))}
                    fontSize={feature.copyFontSize}
                    onFontSizeChange={(copyFontSize) => patchAbout((current) => ({
                      ...current,
                      features: current.features.map((item, i) => (
                        i === index ? { ...item, copyFontSize } : item
                      )),
                    }))}
                    value={feature.copy}
                    onChange={(copy) => patchAbout((current) => ({
                      ...current,
                      features: current.features.map((item, i) => (
                        i === index ? { ...item, copy } : item
                      )),
                    }))}
                    multiline
                  />
                  <InlineText
                    tag="p"
                    value={feature.linkText}
                    onChange={(linkText) => patchAbout((current) => ({
                      ...current,
                      features: current.features.map((item, i) => (
                        i === index ? { ...item, linkText } : item
                      )),
                    }))}
                  />
                  <div className={styles.linkField}>
                    <label htmlFor={`about-feature-link-${index}`}>Link path</label>
                    <input
                      id={`about-feature-link-${index}`}
                      value={feature.linkHref || ''}
                      onChange={(event) => patchAbout((current) => ({
                        ...current,
                        features: current.features.map((item, i) => (
                          i === index ? { ...item, linkHref: event.target.value } : item
                        )),
                      }))}
                      placeholder="/industries"
                    />
                  </div>
                </div>
                <div className={aboutStyles.featureMedia}>
                  <EditableImage
                    src={feature.image}
                    alt={feature.imageAlt || ''}
                    busy={uploadingKey === `feature-${index}`}
                    onReplace={async (file) => {
                      const src = await uploadImage(file, `feature-${index}`);
                      if (!src) return;
                      patchAbout((current) => ({
                        ...current,
                        features: current.features.map((item, i) => (
                          i === index ? { ...item, image: src } : item
                        )),
                      }));
                    }}
                  />
                </div>
              </section>
            ))}
          </div>
        </div>

        <div className={styles.seoBlock}>
          <h3>SEO</h3>
          <p>Meta title and description for the public About page.</p>
          <Field label="Meta title">
            <input
              value={seo.metaTitle || ''}
              onChange={(event) => patchAbout((current) => ({
                ...current,
                seo: { ...current.seo, metaTitle: event.target.value },
              }))}
            />
          </Field>
          <Field label="Meta description">
            <textarea
              value={seo.metaDescription || ''}
              onChange={(event) => patchAbout((current) => ({
                ...current,
                seo: { ...current.seo, metaDescription: event.target.value },
              }))}
            />
          </Field>
        </div>
      </div>

      {dirty ? (
        <div className={styles.saveBar}>
          <span>Unsaved About page changes</span>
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
