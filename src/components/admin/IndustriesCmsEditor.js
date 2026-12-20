'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { HiChevronDown } from 'react-icons/hi2';
import HomeFaq from '../HomeFaq';
import {
  blankIndustry,
  DEFAULT_INDUSTRIES_PAGE,
  TEXT_TAG_OPTIONS,
  normalizeFontSizePx,
  normalizeTextTag,
  slugify,
} from '../../data/catalogContent';
import { industryPathSlug } from '../../data/industries';
import industriesPageStyles from '../../views/IndustriesPage.module.css';
import CmsNavbar from './CmsNavbar';
import styles from './IndustriesCmsEditor.module.css';

const STORAGE_KEY = 'boxstudio-admin-login';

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
    <label className={styles.field}>
      <span>{label}</span>
      {children}
    </label>
  );
}

function stopCardNav(event) {
  event.stopPropagation();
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
    <div
      className={`${styles.imageEdit} ${!hasImage ? styles.imageEditEmpty : ''} ${className}`.trim()}
      data-cms-image-edit="true"
      onClick={stopCardNav}
      onMouseDown={stopCardNav}
      onPointerDown={stopCardNav}
    >
      {hasImage ? <img src={src} alt={alt} /> : <span className={styles.imageEditPlaceholder}>{emptyLabel}</span>}
      <div className={styles.imageEditActions}>
        <button
          type="button"
          className={styles.imageEditBtn}
          disabled={busy}
          onClick={(event) => {
            stopCardNav(event);
            inputRef.current?.click();
          }}
        >
          {busy ? 'Uploading…' : hasImage ? 'Change' : 'Upload'}
        </button>
        {hasImage && typeof onRemove === 'function' ? (
          <button
            type="button"
            className={`${styles.imageEditBtn} ${styles.imageEditDanger}`}
            disabled={busy}
            onClick={(event) => {
              stopCardNav(event);
              onRemove();
            }}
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
        onClick={stopCardNav}
        onChange={async (event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file && typeof onReplace === 'function') await onReplace(file);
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
    if (ref.current.textContent !== next) ref.current.textContent = next;
  }, [value, Tag]);

  useEffect(() => {
    if (!sizeOpen) setSizeDraft(sizePx === '' ? '' : String(sizePx));
  }, [sizePx, sizeOpen]);

  useEffect(() => {
    if (!menuOpen && !sizeOpen) return undefined;
    function closeTools(event) {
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
    window.addEventListener('pointerdown', closeTools);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', closeTools);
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
    <div ref={wrapRef} className={`${styles.editable} ${menuOpen || sizeOpen ? styles.isOpen : ''}`.trim()}>
      {showTools ? (
        <div className={styles.tools}>
          {typeof onFontSizeChange === 'function' ? (
            <button
              type="button"
              className={styles.tagBtn}
              title="Font size (px)"
              aria-label="Change font size"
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
              <label htmlFor="industries-cms-font-size">Font size</label>
              <div className={styles.sizeRow}>
                <input
                  id="industries-cms-font-size"
                  type="number"
                  min={8}
                  max={200}
                  value={sizeDraft}
                  placeholder="auto"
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
        onInput={(event) => onChange(event.currentTarget.textContent || '')}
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

function Arrow() {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true">
      <path d="M3 15 15 3M7 3h8v8" />
    </svg>
  );
}

function sameContent(left, right) {
  return JSON.stringify(left) === JSON.stringify(right);
}

function autoIntro(name) {
  return name
    ? `Browse custom ${name.toLowerCase()} packaging from Box Studio. Review structures and finishes, then request a production quote. Minimum order quantity (MOQ) is 1,000 pcs.`
    : '';
}

export default function IndustriesCmsEditor() {
  const emptyContent = useMemo(() => ({
    page: DEFAULT_INDUSTRIES_PAGE,
    items: [blankIndustry()],
  }), []);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [locked, setLocked] = useState(true);
  const [content, setContent] = useState(emptyContent);
  const [baseline, setBaseline] = useState(emptyContent);
  const [selected, setSelected] = useState('landing');
  const [query, setQuery] = useState('');
  const [source, setSource] = useState('catalog');
  const [updatedAt, setUpdatedAt] = useState(null);
  const [busy, setBusy] = useState(false);
  const [uploadingKey, setUploadingKey] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const dirty = useMemo(() => !sameContent(content, baseline), [content, baseline]);
  const page = content.page || DEFAULT_INDUSTRIES_PAGE;
  const items = Array.isArray(content.items) ? content.items : [];
  const selectedIndex = selected === 'landing' ? -1 : Number(selected);
  const industry = selectedIndex >= 0 ? items[selectedIndex] : null;
  const filteredItems = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => !needle || [item.name, item.title, item.slug].join(' ').toLowerCase().includes(needle));
  }, [items, query]);

  const patchContent = useCallback((updater) => {
    setContent((current) => (typeof updater === 'function' ? updater(current) : updater));
    setStatus('');
    setError('');
  }, []);

  const patchPage = useCallback((patch) => {
    patchContent((current) => ({
      ...current,
      page: { ...(current.page || DEFAULT_INDUSTRIES_PAGE), ...patch },
    }));
  }, [patchContent]);

  const patchIndustry = useCallback((index, patch) => {
    patchContent((current) => {
      const next = [...(current.items || [])];
      next[index] = {
        ...next[index],
        ...(typeof patch === 'function' ? patch(next[index]) : patch),
      };
      return { ...current, items: next };
    });
  }, [patchContent]);

  const loadContent = useCallback(async (user, secret) => {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/cms/industries', {
        headers: authHeaders(user, secret),
        cache: 'no-store',
      });
      const data = await response.json();
      if (response.status === 401) {
        setLocked(true);
        setError(data.error || 'That username or password does not match.');
        return;
      }
      if (!response.ok) throw new Error(data.error || 'Could not load Industries CMS.');
      const next = data.content || emptyContent;
      setContent(next);
      setBaseline(next);
      setSource(data.source || (data.dbConfigured ? 'postgres' : 'catalog'));
      setUpdatedAt(data.updatedAt || null);
      setUsername(user);
      setPassword(secret);
      setLocked(false);
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ username: user, password: secret }));
      setStatus(data.dbConfigured ? 'Loaded from Postgres' : 'Loaded from catalog');
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setBusy(false);
    }
  }, [emptyContent]);

  useEffect(() => {
    try {
      const stored = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) || '{}');
      if (stored.username && stored.password) {
        setUsername(stored.username);
        setPassword(stored.password);
        loadContent(stored.username, stored.password);
      }
    } catch {
      // Ignore invalid session data.
    }
  }, [loadContent]);

  useEffect(() => {
    if (!dirty) return undefined;
    function warnBeforeLeave(event) {
      event.preventDefault();
      event.returnValue = '';
    }
    window.addEventListener('beforeunload', warnBeforeLeave);
    return () => window.removeEventListener('beforeunload', warnBeforeLeave);
  }, [dirty]);

  async function uploadImage(file, key) {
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
      const response = await fetch('/api/cms/industries', {
        method: 'PUT',
        headers: authHeaders(username, password, true),
        body: JSON.stringify({ content }),
      });
      const data = await response.json();
      if (response.status === 401) {
        setLocked(true);
        throw new Error(data.error || 'That username or password does not match.');
      }
      if (!response.ok) throw new Error(data.error || 'Could not save.');
      const next = data.content || content;
      setContent(next);
      setBaseline(next);
      setSource(data.source || source);
      setUpdatedAt(data.updatedAt || null);
      const remapped = Number(data.productsRemapped) || 0;
      setStatus(
        remapped > 0
          ? `Saved & published. Updated ${remapped} product${remapped === 1 ? '' : 's'} to the new industry link.`
          : 'Saved & published to the live industry pages.',
      );
    } catch (saveError) {
      setError(saveError.message);
      setStatus('');
    } finally {
      setBusy(false);
    }
  }

  function onNameChange(index, name) {
    patchIndustry(index, (current) => {
      const previousName = current.name || '';
      const previousAutoPath = industryPathSlug(previousName);
      const previousAutoTitle = previousName ? `${previousName} Packaging` : '';
      const previousAutoIntro = autoIntro(previousName);
      const previousAutoAlt = previousAutoTitle ? `${previousAutoTitle} from Box Studio` : '';
      const nextTitle = !current.title || current.title === previousAutoTitle
        ? (name ? `${name} Packaging` : '')
        : current.title;
      return {
        name,
        // Keep internal slug stable — products link by this field.
        pathSlug: !current.pathSlug || current.pathSlug === previousAutoPath
          ? industryPathSlug(name)
          : current.pathSlug,
        title: nextTitle,
        intro: !current.intro || current.intro === previousAutoIntro ? autoIntro(name) : current.intro,
        alt: !current.alt || current.alt === previousAutoAlt
          ? (nextTitle ? `${nextTitle} from Box Studio` : '')
          : current.alt,
      };
    });
  }

  function addIndustry() {
    const nextIndex = items.length;
    patchContent((current) => {
      const next = [...(current.items || []), blankIndustry()];
      return { ...current, items: next };
    });
    setSelected(nextIndex);
    setQuery('');
  }

  function moveSelected(direction) {
    if (selectedIndex < 0) return;
    const target = selectedIndex + direction;
    if (target < 0 || target >= items.length) return;
    patchContent((current) => {
      const next = [...current.items];
      const [moved] = next.splice(selectedIndex, 1);
      next.splice(target, 0, moved);
      return { ...current, items: next };
    });
    setSelected(target);
  }

  function removeSelected() {
    if (selectedIndex < 0) return;
    if (items.length <= 1) {
      setError('Keep at least one industry.');
      return;
    }
    const label = industry?.name || industry?.title || 'this industry';
    if (!window.confirm(`Remove ${label}?`)) return;
    patchContent((current) => ({
      ...current,
      items: current.items.filter((_, index) => index !== selectedIndex),
    }));
    setSelected('landing');
  }

  function patchFaq(scope, index, patch) {
    if (scope === 'landing') {
      const next = [...(page.faqs || [])];
      next[index] = { ...next[index], ...patch };
      patchPage({ faqs: next });
      return;
    }
    const next = [...(industry.faqs || [])];
    next[index] = { ...next[index], ...patch };
    patchIndustry(selectedIndex, { faqs: next });
  }

  function renderFaqEditor(scope, faqs) {
    const updateFaqs = scope === 'landing'
      ? (next) => patchPage({ faqs: next })
      : (next) => patchIndustry(selectedIndex, { faqs: next });
    return (
      <div className={styles.faqEditor}>
        <div className={styles.sectionLabel}>Frequently asked questions</div>
        <div className={styles.faqList}>
          {faqs.map((item, index) => (
            <div key={`${scope}-faq-${index}`} className={styles.faqItem}>
              <div className={styles.itemMeta}>
                <span>FAQ {index + 1}</span>
                <button type="button" className={styles.removeBtn} onClick={() => updateFaqs(faqs.filter((_, i) => i !== index))}>
                  Remove
                </button>
              </div>
              <InlineText
                tag={item.qTag || 'h3'}
                onTagChange={(qTag) => patchFaq(scope, index, { qTag })}
                fontSize={item.qFontSize}
                onFontSizeChange={(qFontSize) => patchFaq(scope, index, { qFontSize })}
                value={item.q || ''}
                placeholder="Question"
                onChange={(q) => patchFaq(scope, index, { q })}
              />
              <InlineText
                tag={item.aTag || 'p'}
                onTagChange={(aTag) => patchFaq(scope, index, { aTag })}
                fontSize={item.aFontSize}
                onFontSizeChange={(aFontSize) => patchFaq(scope, index, { aFontSize })}
                value={item.a || ''}
                placeholder="Answer"
                multiline
                onChange={(a) => patchFaq(scope, index, { a })}
              />
            </div>
          ))}
        </div>
        <button type="button" className={styles.addBtn} onClick={() => updateFaqs([...faqs, { q: '', a: '' }])}>
          + Add FAQ
        </button>
        <HomeFaq faqs={faqs.filter((item) => item.q && item.a)} />
      </div>
    );
  }

  if (locked) {
    return (
      <div className={styles.shell}>
        <form
          className={styles.login}
          onSubmit={(event) => {
            event.preventDefault();
            loadContent(username, password);
          }}
        >
          <h1>Industries CMS</h1>
          <p>Sign in with the same admin username and password.</p>
          <Field label="Username">
            <input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" />
          </Field>
          <Field label="Password">
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" />
          </Field>
          {error ? <p className={styles.statusError}>{error}</p> : null}
          <button type="submit" className="btn btn-dark" disabled={busy}>
            {busy ? 'Opening…' : 'Open Industries CMS'}
          </button>
          <Link href="/admin">Back to catalog admin</Link>
        </form>
      </div>
    );
  }

  return (
    <div className={styles.shell}>
      <CmsNavbar active="/admin/industries" liveHref="/industries">
        {(error || (status && !dirty)) ? (
          <span className={error ? styles.statusError : styles.status}>{error || status}</span>
        ) : null}
        <button
          type="button"
          className={`${styles.toolbarChip} ${selected === 'landing' ? styles.isSelected : ''}`.trim()}
          onClick={() => setSelected('landing')}
        >
          Landing page
        </button>
        <label className={styles.toolbarField}>
          <span>Industry</span>
          <select
            value={selected === 'landing' ? '' : String(selectedIndex)}
            onChange={(event) => {
              const value = event.target.value;
              if (value === '') {
                setSelected('landing');
                return;
              }
              setSelected(Number(value));
              setQuery('');
            }}
          >
            <option value="">Landing page</option>
            {items.map((item, index) => (
              <option key={`${item.slug || 'industry'}-${index}`} value={index}>
                {item.name || item.title || `Industry ${index + 1}`}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.toolbarField}>
          <span>Search</span>
          <input
            type="search"
            value={query}
            placeholder="Filter industries"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        {query.trim() ? (
          <label className={styles.toolbarField}>
            <span>Matches</span>
            <select
              value={selectedIndex >= 0 ? String(selectedIndex) : ''}
              onChange={(event) => {
                if (event.target.value === '') return;
                setSelected(Number(event.target.value));
              }}
            >
              <option value="" disabled>Select match</option>
              {filteredItems.map(({ item, index }) => (
                <option key={`match-${item.slug || index}`} value={index}>
                  {item.name || item.title || item.slug}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <div className={styles.toolbarActions}>
          <button type="button" className="btn btn-dark btn-sm" onClick={addIndustry}>+ Add industry</button>
          {selectedIndex >= 0 ? (
            <>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => moveSelected(-1)} disabled={selectedIndex === 0}>Move up</button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => moveSelected(1)} disabled={selectedIndex === items.length - 1}>Move down</button>
              <button type="button" className={`btn btn-ghost btn-sm ${styles.dangerBtn}`} onClick={removeSelected}>Remove</button>
            </>
          ) : null}
        </div>
      </CmsNavbar>

      <div className={styles.workspace}>
        <main className={styles.main}>
          <p className={styles.hint}>
            Click text to edit it in place. Hover an image and choose Change to replace it.
            Use Save &amp; Publish when your preview is ready.
          </p>

          <div className={styles.canvas}>
            {selected === 'landing' ? (
              <div className={industriesPageStyles.page}>
                <section className={industriesPageStyles.hero} aria-label="Industries landing hero preview">
                  <div className={industriesPageStyles.heroCopy}>
                    <InlineText
                      tag={page.kickerTag || 'p'}
                      onTagChange={(kickerTag) => patchPage({ kickerTag })}
                      fontSize={page.kickerFontSize}
                      onFontSizeChange={(kickerFontSize) => patchPage({ kickerFontSize })}
                      className={industriesPageStyles.heroKicker}
                      value={page.kicker || ''}
                      placeholder="Kicker"
                      onChange={(kicker) => patchPage({ kicker })}
                    />
                    <InlineText
                      tag={page.headingTag || 'h1'}
                      onTagChange={(headingTag) => patchPage({ headingTag })}
                      fontSize={page.headingFontSize}
                      onFontSizeChange={(headingFontSize) => patchPage({ headingFontSize })}
                      className={industriesPageStyles.heroHeading}
                      value={page.heading || ''}
                      placeholder="Page heading"
                      onChange={(heading) => patchPage({ heading })}
                    />
                    <InlineText
                      tag={page.copyTag || 'p'}
                      onTagChange={(copyTag) => patchPage({ copyTag })}
                      fontSize={page.copyFontSize}
                      onFontSizeChange={(copyFontSize) => patchPage({ copyFontSize })}
                      className={industriesPageStyles.heroLead}
                      value={page.copy || ''}
                      placeholder="Hero copy"
                      multiline
                      onChange={(copy) => patchPage({ copy })}
                    />
                    <div className={industriesPageStyles.textLink}>
                      <InlineText
                        tag={page.ctaLabelTag || 'p'}
                        onTagChange={(ctaLabelTag) => patchPage({ ctaLabelTag })}
                        fontSize={page.ctaLabelFontSize}
                        onFontSizeChange={(ctaLabelFontSize) => patchPage({ ctaLabelFontSize })}
                        value={page.ctaLabel || ''}
                        placeholder="CTA label"
                        onChange={(ctaLabel) => patchPage({ ctaLabel })}
                      />
                      <Arrow />
                    </div>
                  </div>
                  <EditableImage
                    className={`${industriesPageStyles.heroMedia} ${styles.landingHeroImage}`}
                    src={page.image || ''}
                    alt={page.imageAlt || ''}
                    busy={uploadingKey === 'landing-hero'}
                    onReplace={async (file) => {
                      try {
                        patchPage({ image: await uploadImage(file, 'landing-hero') });
                      } catch (uploadError) {
                        setError(uploadError.message);
                      }
                    }}
                    onRemove={() => patchPage({ image: '' })}
                  />
                </section>

                <section className={`${industriesPageStyles.section} ${industriesPageStyles.beige}`}>
                  <div className={`${industriesPageStyles.sectionInner} ${industriesPageStyles.intro}`}>
                    <h2>Choose your industry</h2>
                    <div><p>Select a card to open its full visual editor.</p></div>
                  </div>
                  <div className={industriesPageStyles.sectionInner}>
                    <div className={industriesPageStyles.grid}>
                      {items.map((item, index) => (
                        <article
                          key={`${item.slug || 'industry'}-${index}`}
                          className={`${industriesPageStyles.card} ${styles.previewCard}`}
                          role="button"
                          tabIndex={0}
                          onClick={(event) => {
                            const target = event.target instanceof Element
                              ? event.target
                              : event.target?.parentElement;
                            if (
                              target?.closest?.(
                                'button, input, textarea, [contenteditable="true"], [data-cms-image-edit="true"], [class*="editable"], [class*="tools"], [class*="tagMenu"], [class*="sizeMenu"]',
                              )
                            ) {
                              return;
                            }
                            setSelected(index);
                          }}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                              if (event.target !== event.currentTarget) return;
                              event.preventDefault();
                              setSelected(index);
                            }
                          }}
                        >
                          <div className={industriesPageStyles.cardLink}>
                            <EditableImage
                              className={industriesPageStyles.cardMedia}
                              src={item.image || ''}
                              alt={item.alt || ''}
                              busy={uploadingKey === `card-${index}`}
                              onReplace={async (file) => {
                                try {
                                  patchIndustry(index, { image: await uploadImage(file, `card-${index}`) });
                                } catch (uploadError) {
                                  setError(uploadError.message);
                                }
                              }}
                            />
                            <div className={industriesPageStyles.cardBody}>
                              <InlineText
                                tag={item.titleTag || 'h3'}
                                onTagChange={(titleTag) => patchIndustry(index, { titleTag })}
                                fontSize={item.titleFontSize}
                                onFontSizeChange={(titleFontSize) => patchIndustry(index, { titleFontSize })}
                                className={industriesPageStyles.cardTitle}
                                value={item.title || ''}
                                placeholder="Industry title"
                                onChange={(title) => patchIndustry(index, { title })}
                              />
                              <button
                                type="button"
                                className={styles.editDetailBtn}
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setSelected(index);
                                }}
                              >
                                Edit details →
                              </button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                </section>
                {renderFaqEditor('landing', page.faqs || [])}
              </div>
            ) : industry ? (
              <div className="catalog-page catalog-page-industry">
                <section
                  className="catalog-industry-hero"
                  aria-label="Industry hero preview"
                  style={{ backgroundColor: industry.heroBg || '#f2efed' }}
                >
                  <div className="catalog-industry-hero-copy">
                    <p className="catalog-industry-hero-kicker">Industry</p>
                    <InlineText
                      tag={industry.titleTag || 'h1'}
                      onTagChange={(titleTag) => patchIndustry(selectedIndex, { titleTag })}
                      fontSize={industry.titleFontSize}
                      onFontSizeChange={(titleFontSize) => patchIndustry(selectedIndex, { titleFontSize })}
                      value={industry.title || ''}
                      placeholder="Industry title"
                      onChange={(title) => patchIndustry(selectedIndex, { title })}
                    />
                    <InlineText
                      tag={industry.introTag || 'p'}
                      onTagChange={(introTag) => patchIndustry(selectedIndex, { introTag })}
                      fontSize={industry.introFontSize}
                      onFontSizeChange={(introFontSize) => patchIndustry(selectedIndex, { introFontSize })}
                      value={industry.intro || ''}
                      placeholder="Industry intro"
                      multiline
                      onChange={(intro) => patchIndustry(selectedIndex, { intro })}
                    />
                    <span className="catalog-industry-hero-link">Start a project <span>→</span></span>
                    <div className={styles.colorRow}>
                      <span>Hero background</span>
                      <input
                        type="color"
                        value={/^#([0-9a-fA-F]{6})$/.test(industry.heroBg || '') ? industry.heroBg : '#f2efed'}
                        onChange={(event) => patchIndustry(selectedIndex, { heroBg: event.target.value })}
                      />
                      <code>{industry.heroBg || '#f2efed'}</code>
                    </div>
                  </div>
                  <EditableImage
                    className={`catalog-industry-hero-media ${styles.detailHeroImage}`}
                    src={industry.heroImage || industry.image || ''}
                    alt={industry.alt || ''}
                    busy={uploadingKey === `detail-${selectedIndex}`}
                    onReplace={async (file) => {
                      try {
                        patchIndustry(selectedIndex, { heroImage: await uploadImage(file, `detail-${selectedIndex}`) });
                      } catch (uploadError) {
                        setError(uploadError.message);
                      }
                    }}
                    onRemove={() => patchIndustry(selectedIndex, { heroImage: '' })}
                  />
                </section>

                <section className={styles.itemMetaPanel}>
                  <Field label="Industry name">
                    <input value={industry.name || ''} onChange={(event) => onNameChange(selectedIndex, event.target.value)} />
                  </Field>
                  <Field label="Internal slug (links products)">
                    <input value={industry.slug || ''} onChange={(event) => patchIndustry(selectedIndex, { slug: slugify(event.target.value) })} />
                  </Field>
                  <Field label="Public path (URL)">
                    <div className={styles.pathInput}><span>/</span><input value={industry.pathSlug || ''} onChange={(event) => patchIndustry(selectedIndex, { pathSlug: slugify(event.target.value) })} /></div>
                  </Field>
                  <label className={styles.checkboxField}>
                    <input type="checkbox" checked={industry.listed !== false} onChange={(event) => patchIndustry(selectedIndex, { listed: event.target.checked })} />
                    Listed on landing page
                  </label>
                </section>

                <section className="catalog-industry-description">
                  <div className="catalog-industry-description-inner">
                    <InlineText
                      tag={industry.descriptionHeadingTag || 'h2'}
                      onTagChange={(descriptionHeadingTag) => patchIndustry(selectedIndex, { descriptionHeadingTag })}
                      fontSize={industry.descriptionHeadingFontSize}
                      onFontSizeChange={(descriptionHeadingFontSize) => patchIndustry(selectedIndex, { descriptionHeadingFontSize })}
                      value={industry.descriptionHeading || ''}
                      placeholder="Description heading"
                      onChange={(descriptionHeading) => patchIndustry(selectedIndex, { descriptionHeading })}
                    />
                    <div className="catalog-industry-description-copy">
                      {(industry.descriptionParagraphs || []).map((paragraph, index) => {
                        const text = typeof paragraph === 'string' ? paragraph : (paragraph?.text || '');
                        const tag = typeof paragraph === 'string' ? 'p' : (paragraph?.tag || 'p');
                        const fontSize = typeof paragraph === 'string' ? '' : (paragraph?.fontSize || '');
                        return (
                          <div key={`paragraph-${index}`} className={styles.paragraphItem}>
                            <InlineText
                              tag={tag}
                              onTagChange={(nextTag) => {
                                const descriptionParagraphs = [...(industry.descriptionParagraphs || [])];
                                descriptionParagraphs[index] = { text, tag: nextTag, fontSize };
                                patchIndustry(selectedIndex, { descriptionParagraphs });
                              }}
                              fontSize={fontSize}
                              onFontSizeChange={(nextSize) => {
                                const descriptionParagraphs = [...(industry.descriptionParagraphs || [])];
                                descriptionParagraphs[index] = { text, tag, fontSize: nextSize };
                                patchIndustry(selectedIndex, { descriptionParagraphs });
                              }}
                              value={text}
                              placeholder="Description paragraph"
                              multiline
                              onChange={(value) => {
                                const descriptionParagraphs = [...(industry.descriptionParagraphs || [])];
                                descriptionParagraphs[index] = { text: value, tag, fontSize };
                                patchIndustry(selectedIndex, { descriptionParagraphs });
                              }}
                            />
                            <button
                              type="button"
                              className={styles.removeBtn}
                              onClick={() => patchIndustry(selectedIndex, {
                                descriptionParagraphs: industry.descriptionParagraphs.filter((_, i) => i !== index),
                              })}
                            >
                              Remove
                            </button>
                          </div>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      className={styles.addBtn}
                      onClick={() => patchIndustry(selectedIndex, {
                        descriptionParagraphs: [
                          ...(industry.descriptionParagraphs || []),
                          { text: '', tag: 'p', fontSize: '' },
                        ],
                      })}
                    >
                      + Add paragraph
                    </button>
                  </div>
                </section>

                {renderFaqEditor('industry', industry.faqs || [])}

                <section className={styles.seoBlock}>
                  <div>
                    <span className={styles.sectionLabel}>Google SEO</span>
                    <p>Set the search title and description for this industry page.</p>
                  </div>
                  <div className={styles.seoFields}>
                    <InlineText
                      value={industry.metaTitle || ''}
                      placeholder="Meta title"
                      onChange={(metaTitle) => patchIndustry(selectedIndex, { metaTitle })}
                    />
                    <InlineText
                      value={industry.metaDescription || ''}
                      placeholder="Meta description"
                      multiline
                      onChange={(metaDescription) => patchIndustry(selectedIndex, { metaDescription })}
                    />
                  </div>
                </section>
              </div>
            ) : (
              <div className={styles.emptyState}>Select an industry from the navbar.</div>
            )}
          </div>
        </main>
      </div>

      {dirty ? (
        <div className={styles.saveBar} role="status">
          <span>You have unsaved changes</span>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={busy}
            onClick={() => {
              setContent(baseline);
              setSelected('landing');
              setError('');
              setStatus('Changes discarded.');
            }}
          >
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
