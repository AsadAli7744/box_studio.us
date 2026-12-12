'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { HiChevronDown } from 'react-icons/hi2';
import {
  blankProduct,
  normalizeFontSizePx,
  normalizeTextTag,
  slugify,
  TEXT_TAG_OPTIONS,
} from '../../data/catalogContent';
import { useCatalog } from '../../context/CatalogContext';
import { listedIndustries } from '../../data/industries';
import CmsNavbar from './CmsNavbar';
import styles from './ProductsCmsEditor.module.css';

const STORAGE_KEY = 'boxstudio-admin-login';

function industriesFromProducts(products = []) {
  const seen = new Map();
  for (const product of products) {
    const slug = String(product?.industry || '').trim();
    if (!slug || seen.has(slug)) continue;
    seen.set(slug, {
      slug,
      name: product.industryLabel || product.industryHeading || slug,
      title: product.industryHeading || product.industryLabel || slug,
    });
  }
  return [...seen.values()];
}

function authHeaders(username, password, json = false) {
  const headers = { 'x-admin-user': username, 'x-admin-key': password };
  if (json) headers['Content-Type'] = 'application/json';
  return headers;
}

function sameContent(left, right) {
  return JSON.stringify(left) === JSON.stringify(right);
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
        {hasImage && onRemove ? (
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
          if (file && onReplace) await onReplace(file);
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
    function closeOnEscape(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setSizeOpen(false);
      }
    }
    window.addEventListener('pointerdown', closeTools);
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      window.removeEventListener('pointerdown', closeTools);
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [menuOpen, sizeOpen]);

  function commitFontSize(raw) {
    if (!onFontSizeChange) return;
    const next = normalizeFontSizePx(raw);
    onFontSizeChange(next);
    setSizeDraft(next === '' ? '' : String(next));
  }

  return (
    <div ref={wrapRef} className={`${styles.editable} ${menuOpen || sizeOpen ? styles.isOpen : ''}`.trim()}>
      {onTagChange || onFontSizeChange ? (
        <div className={styles.tools}>
          {onFontSizeChange ? (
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
          {onTagChange ? (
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
              <label>Font size</label>
              <div className={styles.sizeRow}>
                <input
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

function OptionChecks({ title, options, selected = [], onChange }) {
  return (
    <fieldset className={styles.checkGroup}>
      <legend>{title}</legend>
      {options.map((option) => (
        <label key={option.id}>
          <input
            type="checkbox"
            checked={selected.includes(option.id)}
            onChange={(event) => onChange(
              event.target.checked
                ? [...selected, option.id]
                : selected.filter((id) => id !== option.id),
            )}
          />
          <span>{option.name || option.label || option.id}</span>
        </label>
      ))}
    </fieldset>
  );
}

function uniqueSlug(base, items) {
  const used = new Set(items.map((item) => item.slug));
  let next = base;
  let number = 2;
  while (used.has(next)) {
    next = `${base}-${number}`;
    number += 1;
  }
  return next;
}

export default function ProductsCmsEditor() {
  const { industries: catalogIndustries } = useCatalog();
  const emptyContent = useMemo(() => ({ items: [] }), []);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [locked, setLocked] = useState(true);
  const [content, setContent] = useState(emptyContent);
  const [baseline, setBaseline] = useState(emptyContent);
  const [industries, setIndustries] = useState([]);
  const [structures, setStructures] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [finishes, setFinishes] = useState([]);
  const [inserts, setInserts] = useState([]);
  const [selectedIndustry, setSelectedIndustry] = useState('');
  const [selectedSlug, setSelectedSlug] = useState('');
  const [query, setQuery] = useState('');
  const [source, setSource] = useState('catalog');
  const [updatedAt, setUpdatedAt] = useState(null);
  const [busy, setBusy] = useState(false);
  const [uploadingKey, setUploadingKey] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const addImageRef = useRef(null);

  const items = Array.isArray(content.items) ? content.items : [];
  const dirty = useMemo(() => !sameContent(content, baseline), [content, baseline]);
  const selectedIndex = items.findIndex((item) => item.slug === selectedSlug);
  const product = selectedIndex >= 0 ? items[selectedIndex] : null;

  const industryOptions = useMemo(() => {
    if (industries.length) return industries;
    const fromCatalog = listedIndustries(catalogIndustries || []);
    if (fromCatalog.length) return fromCatalog;
    return industriesFromProducts(items);
  }, [industries, catalogIndustries, items]);

  const industryProducts = useMemo(() => items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => !selectedIndustry || item.industry === selectedIndustry), [items, selectedIndustry]);
  const filteredProducts = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return industryProducts.filter(({ item }) => (
      !needle || [item.name, item.slug, item.short].join(' ').toLowerCase().includes(needle)
    ));
  }, [industryProducts, query]);
  const selectedIndustryPosition = industryProducts.findIndex(({ index }) => index === selectedIndex);

  useEffect(() => {
    if (selectedIndustry || !industryOptions.length) return;
    const firstIndustry = industryOptions[0]?.slug || '';
    if (!firstIndustry) return;
    setSelectedIndustry(firstIndustry);
    if (!selectedSlug) {
      const firstProduct = items.find((item) => item.industry === firstIndustry);
      setSelectedSlug(firstProduct?.slug || items[0]?.slug || '');
    }
  }, [industryOptions, selectedIndustry, selectedSlug, items]);

  const patchContent = useCallback((updater) => {
    setContent((current) => (typeof updater === 'function' ? updater(current) : updater));
    setStatus('');
    setError('');
  }, []);

  const patchProduct = useCallback((index, patch) => {
    if (index < 0) return;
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
      const response = await fetch('/api/cms/products', {
        headers: authHeaders(user, secret),
        cache: 'no-store',
      });
      const data = await response.json();
      if (response.status === 401) {
        setLocked(true);
        setError(data.error || 'That username or password does not match.');
        return;
      }
      if (!response.ok) throw new Error(data.error || 'Could not load Products CMS.');
      const next = data.content || emptyContent;
      const nextItems = Array.isArray(next.items) ? next.items : [];
      const nextIndustries = Array.isArray(data.industries) && data.industries.length
        ? data.industries
        : industriesFromProducts(nextItems);
      const firstIndustry = nextIndustries[0]?.slug || nextItems[0]?.industry || '';
      const firstProduct = nextItems.find((item) => item.industry === firstIndustry) || nextItems[0];
      setContent({ items: nextItems });
      setBaseline({ items: nextItems });
      setIndustries(nextIndustries);
      setStructures(Array.isArray(data.structures) ? data.structures : []);
      setMaterials(Array.isArray(data.materials) ? data.materials : []);
      setFinishes(Array.isArray(data.finishes) ? data.finishes : []);
      setInserts(Array.isArray(data.inserts) ? data.inserts : []);
      setSelectedIndustry(firstIndustry);
      setSelectedSlug(firstProduct?.slug || next.items?.[0]?.slug || '');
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
      const response = await fetch('/api/cms/products', {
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
      setStatus('Saved & published to the live product pages.');
    } catch (saveError) {
      setError(saveError.message);
      setStatus('');
    } finally {
      setBusy(false);
    }
  }

  function onNameChange(name) {
    const previousSlug = product.slug || '';
    patchProduct(selectedIndex, (current) => ({
      name,
      slug: !current.slug || current.slug === slugify(current.name) ? slugify(name) : current.slug,
    }));
    if (!previousSlug || previousSlug === slugify(product.name)) setSelectedSlug(slugify(name));
  }

  function addProduct() {
    if (!selectedIndustry) {
      setError('Select an industry before adding a product.');
      return;
    }
    const created = {
      ...blankProduct(selectedIndustry, structures[0]?.slug),
      name: 'New product',
      slug: uniqueSlug('new-product', items),
    };
    patchContent((current) => ({ ...current, items: [...(current.items || []), created] }));
    setSelectedSlug(created.slug);
    setQuery('');
  }

  function moveSelected(direction) {
    if (selectedIndex < 0 || selectedIndustryPosition < 0) return;
    const neighbor = industryProducts[selectedIndustryPosition + direction];
    if (!neighbor) return;
    patchContent((current) => {
      const next = [...current.items];
      [next[selectedIndex], next[neighbor.index]] = [next[neighbor.index], next[selectedIndex]];
      return { ...current, items: next };
    });
  }

  function removeSelected() {
    if (selectedIndex < 0) return;
    if (items.length <= 1) {
      setError('Keep at least one product.');
      return;
    }
    if (!window.confirm(`Remove ${product.name || 'this product'}?`)) return;
    const remaining = items.filter((_, index) => index !== selectedIndex);
    const nextInIndustry = remaining.find((item) => item.industry === selectedIndustry);
    patchContent((current) => ({
      ...current,
      items: current.items.filter((_, index) => index !== selectedIndex),
    }));
    setSelectedSlug(nextInIndustry?.slug || '');
  }

  function patchList(field, index, patch) {
    const next = [...(product[field] || [])];
    next[index] = { ...next[index], ...patch };
    patchProduct(selectedIndex, { [field]: next });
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
          <h1>Products CMS</h1>
          <p>Sign in with the same admin username and password.</p>
          <Field label="Username">
            <input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" />
          </Field>
          <Field label="Password">
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" />
          </Field>
          {error ? <p className={styles.statusError}>{error}</p> : null}
          <button type="submit" className="btn btn-dark" disabled={busy}>
            {busy ? 'Opening…' : 'Open Products CMS'}
          </button>
          <Link href="/admin">Back to catalog admin</Link>
        </form>
      </div>
    );
  }

  return (
    <div className={styles.shell}>
      <CmsNavbar active="/admin/products" liveHref={product?.slug ? `/${product.slug}` : '/industries'}>
        {(error || (status && !dirty)) ? (
          <span className={error ? styles.statusError : styles.status}>{error || status}</span>
        ) : null}
        <label className={styles.toolbarField}>
          <span>Industry</span>
          <select
            aria-label="Select industry"
            value={selectedIndustry}
            onChange={(event) => {
              const nextIndustry = event.target.value;
              setSelectedIndustry(nextIndustry);
              setSelectedSlug(items.find((item) => item.industry === nextIndustry)?.slug || '');
              setQuery('');
            }}
          >
            {!industryOptions.length ? <option value="">No industries loaded</option> : null}
            {industryOptions.map((industry) => {
              const count = items.filter((item) => item.industry === industry.slug).length;
              return (
                <option key={industry.slug} value={industry.slug}>
                  {industry.name || industry.title || industry.slug} ({count})
                </option>
              );
            })}
          </select>
        </label>
        <label className={styles.toolbarField}>
          <span>Product</span>
          <select
            aria-label="Select product"
            value={selectedSlug}
            onChange={(event) => setSelectedSlug(event.target.value)}
          >
            {!filteredProducts.length ? (
              <option value="">{selectedIndustry ? 'No products in this industry' : 'Select an industry'}</option>
            ) : null}
            {filteredProducts.map(({ item }) => (
              <option key={item.slug} value={item.slug}>
                {item.name || item.slug}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.toolbarField}>
          <span>Search</span>
          <input
            type="search"
            value={query}
            placeholder="Filter products"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <div className={styles.toolbarActions}>
          <button type="button" className="btn btn-dark btn-sm" onClick={addProduct} disabled={!selectedIndustry}>
            + Add product
          </button>
          {selectedIndex >= 0 ? (
            <>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => moveSelected(-1)} disabled={selectedIndustryPosition <= 0}>Move up</button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => moveSelected(1)} disabled={selectedIndustryPosition >= industryProducts.length - 1}>Move down</button>
              <button type="button" className={`btn btn-ghost btn-sm ${styles.dangerBtn}`} onClick={removeSelected}>Remove</button>
            </>
          ) : null}
        </div>
      </CmsNavbar>

      <div className={styles.workspace}>
        <main className={styles.main}>
          <p className={styles.hint}>
            Click product text to edit it in place. Hover an image to replace it, and use the text controls
            to choose its tag and font size. Save &amp; Publish when the preview is ready.
          </p>
          <div className={styles.canvas}>
            {product ? (
              <>
                <section className={styles.productHero}>
                  <div className={styles.gallery}>
                    {(product.images || []).map((image, index) => (
                      <article key={`${image.src}-${index}`} className={styles.galleryItem}>
                        <div className={styles.itemMeta}>
                          <span>Image {index + 1}</span>
                          <div>
                            <button type="button" disabled={index === 0} onClick={() => {
                              const images = [...product.images];
                              [images[index - 1], images[index]] = [images[index], images[index - 1]];
                              patchProduct(selectedIndex, { images });
                            }}>↑</button>
                            <button type="button" disabled={index === product.images.length - 1} onClick={() => {
                              const images = [...product.images];
                              [images[index + 1], images[index]] = [images[index], images[index + 1]];
                              patchProduct(selectedIndex, { images });
                            }}>↓</button>
                          </div>
                        </div>
                        <EditableImage
                          className={styles.productImage}
                          src={image.src}
                          alt={image.alt}
                          busy={uploadingKey === `image-${index}`}
                          onReplace={async (file) => {
                            try {
                              patchList('images', index, { src: await uploadImage(file, `image-${index}`) });
                            } catch (uploadError) {
                              setError(uploadError.message);
                            }
                          }}
                          onRemove={product.images.length > 1 ? () => patchProduct(selectedIndex, {
                            images: product.images.filter((_, imageIndex) => imageIndex !== index),
                          }) : undefined}
                        />
                        <div className={styles.altEditor}>
                          <InlineText
                            value={image.alt || ''}
                            placeholder={`Describe image ${index + 1}`}
                            onChange={(alt) => patchList('images', index, { alt })}
                          />
                        </div>
                      </article>
                    ))}
                    <button
                      type="button"
                      className={styles.addImage}
                      disabled={Boolean(uploadingKey) || (product.images || []).length >= 8}
                      onClick={() => addImageRef.current?.click()}
                    >
                      {uploadingKey === 'image-add' ? 'Uploading…' : '+ Add image'}
                    </button>
                    <input
                      ref={addImageRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      hidden
                      onChange={async (event) => {
                        const file = event.target.files?.[0];
                        event.target.value = '';
                        if (!file) return;
                        try {
                          const src = await uploadImage(file, 'image-add');
                          patchProduct(selectedIndex, { images: [...(product.images || []), { src, alt: product.name || 'Product image' }] });
                        } catch (uploadError) {
                          setError(uploadError.message);
                        }
                      }}
                    />
                  </div>
                  <div className={styles.heroCopy}>
                    <span className={styles.eyebrow}>Custom packaging</span>
                    <InlineText
                      tag={product.nameTag || 'h1'}
                      onTagChange={(nameTag) => patchProduct(selectedIndex, { nameTag })}
                      fontSize={product.nameFontSize}
                      onFontSizeChange={(nameFontSize) => patchProduct(selectedIndex, { nameFontSize })}
                      className={styles.productName}
                      value={product.name || ''}
                      placeholder="Product name"
                      onChange={onNameChange}
                    />
                    <InlineText
                      tag={product.shortTag || 'p'}
                      onTagChange={(shortTag) => patchProduct(selectedIndex, { shortTag })}
                      fontSize={product.shortFontSize}
                      onFontSizeChange={(shortFontSize) => patchProduct(selectedIndex, { shortFontSize })}
                      className={styles.productShort}
                      value={product.short || ''}
                      placeholder="Short product introduction"
                      multiline
                      onChange={(short) => patchProduct(selectedIndex, { short })}
                    />
                    <span className={styles.quoteButton}>Request a quote</span>
                    <InlineText
                      tag={product.descriptionTag || 'p'}
                      onTagChange={(descriptionTag) => patchProduct(selectedIndex, { descriptionTag })}
                      fontSize={product.descriptionFontSize}
                      onFontSizeChange={(descriptionFontSize) => patchProduct(selectedIndex, { descriptionFontSize })}
                      className={styles.description}
                      value={product.description || ''}
                      placeholder="Full product description"
                      multiline
                      onChange={(description) => patchProduct(selectedIndex, { description })}
                    />
                  </div>
                </section>

                <section className={styles.metaPanel}>
                  <Field label="Industry">
                    <select value={product.industry || ''} onChange={(event) => {
                      patchProduct(selectedIndex, { industry: event.target.value });
                      setSelectedIndustry(event.target.value);
                    }}>
                      {industryOptions.map((industry) => (
                        <option key={industry.slug} value={industry.slug}>{industry.name || industry.title}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Structure">
                    <select value={product.structure || ''} onChange={(event) => patchProduct(selectedIndex, { structure: event.target.value })}>
                      {structures.map((structure) => <option key={structure.slug} value={structure.slug}>{structure.name || structure.slug}</option>)}
                    </select>
                  </Field>
                  <Field label="Slug">
                    <input value={product.slug || ''} onChange={(event) => {
                      const slug = slugify(event.target.value);
                      patchProduct(selectedIndex, { slug });
                      setSelectedSlug(slug);
                    }} />
                  </Field>
                  <Field label="Minimum order">
                    <input value={product.moq || ''} placeholder="1,000 pieces" onChange={(event) => patchProduct(selectedIndex, { moq: event.target.value })} />
                  </Field>
                  <label className={styles.checkboxField}>
                    <input type="checkbox" checked={Boolean(product.showOnHome)} onChange={(event) => patchProduct(selectedIndex, { showOnHome: event.target.checked })} />
                    Show on homepage
                  </label>
                </section>

                <section className={styles.editorSection}>
                  <div className={styles.sectionHeading}>
                    <div><span className={styles.sectionLabel}>Story sections</span><p>Add the product details shown below the main introduction.</p></div>
                    <button type="button" className={styles.addBtn} onClick={() => patchProduct(selectedIndex, {
                      sections: [...(product.sections || []), { heading: '', body: '', headingTag: 'h3', bodyTag: 'p' }],
                    })}>+ Add section</button>
                  </div>
                  <div className={styles.contentList}>
                    {(product.sections || []).map((section, index) => (
                      <article key={`section-${index}`} className={styles.contentCard}>
                        <div className={styles.itemMeta}>
                          <span>Section {index + 1}</span>
                          <button type="button" className={styles.removeBtn} onClick={() => patchProduct(selectedIndex, {
                            sections: product.sections.filter((_, itemIndex) => itemIndex !== index),
                          })}>Remove</button>
                        </div>
                        <InlineText
                          tag={section.headingTag || 'h3'}
                          onTagChange={(headingTag) => patchList('sections', index, { headingTag })}
                          fontSize={section.headingFontSize}
                          onFontSizeChange={(headingFontSize) => patchList('sections', index, { headingFontSize })}
                          value={section.heading || ''}
                          placeholder="Section heading"
                          onChange={(heading) => patchList('sections', index, { heading })}
                        />
                        <InlineText
                          tag={section.bodyTag || 'p'}
                          onTagChange={(bodyTag) => patchList('sections', index, { bodyTag })}
                          fontSize={section.bodyFontSize}
                          onFontSizeChange={(bodyFontSize) => patchList('sections', index, { bodyFontSize })}
                          value={section.body || ''}
                          placeholder="Section copy"
                          multiline
                          onChange={(body) => patchList('sections', index, { body })}
                        />
                      </article>
                    ))}
                  </div>
                </section>

                <section className={styles.editorSection}>
                  <div className={styles.sectionHeading}>
                    <div><span className={styles.sectionLabel}>Uses</span><p>Short application labels for this product.</p></div>
                    <button type="button" className={styles.addBtn} onClick={() => patchProduct(selectedIndex, { uses: [...(product.uses || []), ''] })}>+ Add use</button>
                  </div>
                  <div className={styles.chipList}>
                    {(product.uses || []).map((use, index) => (
                      <label key={`use-${index}`} className={styles.chip}>
                        <input value={use} placeholder="e.g. Skincare sets" onChange={(event) => {
                          const uses = [...product.uses];
                          uses[index] = event.target.value;
                          patchProduct(selectedIndex, { uses });
                        }} />
                        <button type="button" aria-label="Remove use" onClick={() => patchProduct(selectedIndex, { uses: product.uses.filter((_, itemIndex) => itemIndex !== index) })}>×</button>
                      </label>
                    ))}
                  </div>
                </section>

                <section className={styles.editorSection}>
                  <div className={styles.sectionHeading}>
                    <div><span className={styles.sectionLabel}>Related products</span><p>Choose products from any industry and add an optional note.</p></div>
                  </div>
                  <div className={styles.relatedGrid}>
                    {items.filter((item) => item.slug !== product.slug).map((candidate) => {
                      const relatedIndex = (product.related || []).findIndex((link) => link.slug === candidate.slug);
                      const checked = relatedIndex >= 0;
                      return (
                        <article key={candidate.slug} className={`${styles.relatedCard} ${checked ? styles.relatedSelected : ''}`.trim()}>
                          <label>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(event) => patchProduct(selectedIndex, {
                                related: event.target.checked
                                  ? [...(product.related || []), { slug: candidate.slug, note: '' }]
                                  : (product.related || []).filter((link) => link.slug !== candidate.slug),
                              })}
                            />
                            <img src={candidate.images?.[0]?.src || '/images/cat-all.jpg'} alt="" />
                            <span><strong>{candidate.name}</strong><small>{industryOptions.find((industry) => industry.slug === candidate.industry)?.name || candidate.industry}</small></span>
                          </label>
                          {checked ? (
                            <input
                              className={styles.relatedNote}
                              value={product.related[relatedIndex].note || ''}
                              placeholder="Optional relationship note"
                              onChange={(event) => patchList('related', relatedIndex, { note: event.target.value })}
                            />
                          ) : null}
                        </article>
                      );
                    })}
                  </div>
                </section>

                <section className={styles.editorSection}>
                  <div className={styles.sectionHeading}>
                    <div><span className={styles.sectionLabel}>Frequently asked questions</span><p>Answer common product questions.</p></div>
                    <button type="button" className={styles.addBtn} onClick={() => patchProduct(selectedIndex, {
                      faqs: [...(product.faqs || []), { q: '', a: '', qTag: 'h3', aTag: 'p' }],
                    })}>+ Add FAQ</button>
                  </div>
                  <div className={styles.contentList}>
                    {(product.faqs || []).map((faq, index) => (
                      <article key={`faq-${index}`} className={styles.contentCard}>
                        <div className={styles.itemMeta}>
                          <span>FAQ {index + 1}</span>
                          <button type="button" className={styles.removeBtn} onClick={() => patchProduct(selectedIndex, {
                            faqs: product.faqs.filter((_, itemIndex) => itemIndex !== index),
                          })}>Remove</button>
                        </div>
                        <InlineText
                          tag={faq.qTag || 'h3'}
                          onTagChange={(qTag) => patchList('faqs', index, { qTag })}
                          fontSize={faq.qFontSize}
                          onFontSizeChange={(qFontSize) => patchList('faqs', index, { qFontSize })}
                          value={faq.q || ''}
                          placeholder="Question"
                          onChange={(q) => patchList('faqs', index, { q })}
                        />
                        <InlineText
                          tag={faq.aTag || 'p'}
                          onTagChange={(aTag) => patchList('faqs', index, { aTag })}
                          fontSize={faq.aFontSize}
                          onFontSizeChange={(aFontSize) => patchList('faqs', index, { aFontSize })}
                          value={faq.a || ''}
                          placeholder="Answer"
                          multiline
                          onChange={(a) => patchList('faqs', index, { a })}
                        />
                      </article>
                    ))}
                  </div>
                </section>

                <section className={`${styles.editorSection} ${styles.specsSection}`}>
                  <div className={styles.sectionHeading}>
                    <div><span className={styles.sectionLabel}>Product specifications</span><p>Define structure, sizing, materials, finishes, and inserts.</p></div>
                  </div>
                  <div className={styles.textareaGrid}>
                    <Field label="Structure & closure">
                      <textarea rows={5} value={product.structureText || ''} onChange={(event) => patchProduct(selectedIndex, { structureText: event.target.value })} />
                    </Field>
                    <Field label="How to measure">
                      <textarea rows={5} value={product.measurement || ''} onChange={(event) => patchProduct(selectedIndex, { measurement: event.target.value })} />
                    </Field>
                  </div>
                  <Field label="Structural options (one per line)">
                    <textarea
                      rows={4}
                      value={(product.structuralOptions || []).join('\n')}
                      onChange={(event) => patchProduct(selectedIndex, { structuralOptions: event.target.value.split('\n') })}
                    />
                  </Field>
                  <div className={styles.optionsGrid}>
                    <OptionChecks title="Materials" options={materials} selected={product.materialIds || []} onChange={(materialIds) => patchProduct(selectedIndex, { materialIds })} />
                    <OptionChecks title="Finishes" options={finishes} selected={product.finishIds || []} onChange={(finishIds) => patchProduct(selectedIndex, { finishIds })} />
                    <OptionChecks title="Inserts" options={inserts} selected={product.insertIds || []} onChange={(insertIds) => patchProduct(selectedIndex, { insertIds })} />
                  </div>
                </section>

                <section className={styles.seoBlock}>
                  <div><span className={styles.sectionLabel}>Google SEO</span><p>Set the search title and description for this product.</p></div>
                  <div className={styles.seoFields}>
                    <InlineText value={product.metaTitle || ''} placeholder="Meta title" onChange={(metaTitle) => patchProduct(selectedIndex, { metaTitle })} />
                    <InlineText value={product.meta || ''} placeholder="Meta description" multiline onChange={(meta) => patchProduct(selectedIndex, { meta })} />
                  </div>
                </section>
              </>
            ) : (
              <div className={styles.emptyState}>Select a product from the navbar or add one to this industry.</div>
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
              const fallback = baseline.items?.find((item) => item.industry === selectedIndustry) || baseline.items?.[0];
              setSelectedSlug(fallback?.slug || '');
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
