'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import Accordion from '../components/Accordion';
import { breadcrumbJson } from '../components/Breadcrumbs';
import RelatedSlider from '../components/RelatedSlider';
import { trackEvent } from '../components/Analytics';
import { getFinish, getInsert, getMaterial } from '../data/catalog';
import { buildProductSeoGuide, getProductCommerceNotes } from '../data/productSeoGuide';
import { absoluteUrl, site } from '../data/site';
import { useCatalog } from '../context/CatalogContext';
import { useLoading } from '../context/LoadingContext';
import { useRequest } from '../context/RequestContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { submitQuoteRequest } from '../services/submissions';
import { FILE_ACCEPT } from '../utils/files';
import { selectionFromProduct, withPreservedContact } from '../utils/quoteDraft';
import { buildQuoteSummary } from '../utils/summary';
import NotFoundPage from './NotFoundPage';

function TextTag({ tag = 'p', children, className, id, fontSize }) {
  const allowed = tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4' || tag === 'p';
  const Tag = allowed ? tag : 'p';
  return (
    <Tag
      id={id}
      className={className}
      style={fontSize ? { fontSize: `${fontSize}px` } : undefined}
    >
      {children}
    </Tag>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 13l4 4L19 7" />
    </svg>
  );
}

const GALLERY_PLACEHOLDER_SLOTS = 4;

function ProductFadeImages({ images, alt, interval = 2800 }) {
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);

  const galleryImages = useMemo(() => {
    if (!images?.length) return [];
    if (images.length > 1) return images;
    const main = images[0];
    return Array.from({ length: GALLERY_PLACEHOLDER_SLOTS }, (_, index) => ({
      ...main,
      galleryKey: index,
    }));
  }, [images]);

  const sources = useMemo(() => {
    const unique = new Set(galleryImages.map((image) => image.src));
    return [...unique];
  }, [galleryImages]);

  const canAutoRotate = images.length > 1;

  useEffect(() => {
    setActive(0);
    setReady(false);
    setPaused(false);
    let cancelled = false;
    Promise.all(
      sources.map(
        (src) =>
          new Promise((resolve) => {
            const image = new Image();
            image.onload = async () => {
              try {
                await image.decode();
              } catch {
                // Keep the loaded image when decode is unavailable.
              }
              resolve();
            };
            image.onerror = resolve;
            image.src = src;
          }),
      ),
    ).then(() => {
      if (!cancelled) setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [sources]);

  useEffect(() => {
    if (!ready || paused || !canAutoRotate || galleryImages.length < 2) return undefined;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % galleryImages.length);
    }, interval);
    return () => window.clearInterval(timer);
  }, [galleryImages.length, interval, ready, paused, canAutoRotate]);

  function selectImage(index) {
    setActive(index);
    setPaused(true);
  }

  return (
    <div className="product-gallery">
      <div className="product-fade-images">
        {galleryImages.map((image, index) => (
          <img
            key={image.galleryKey != null ? `gallery-${image.galleryKey}` : image.src}
            src={image.src}
            alt={index === active ? (image.alt || alt) : ''}
            aria-hidden={index === active ? undefined : true}
            className={index === active ? 'is-active' : ''}
            loading={index === 0 ? 'eager' : 'lazy'}
            fetchPriority={index === 0 ? 'high' : 'auto'}
            decoding="async"
            style={{ objectFit: 'cover', objectPosition: 'center center' }}
          />
        ))}
      </div>

      {galleryImages.length > 1 ? (
        <div className="product-gallery-thumbs" role="list" aria-label="Product images">
          {galleryImages.map((image, index) => {
            const thumbKey = image.galleryKey != null ? `thumb-${image.galleryKey}` : `${image.src}-${index}`;
            const isActive = index === active;
            return (
              <button
                key={thumbKey}
                type="button"
                role="listitem"
                className={`product-gallery-thumb${isActive ? ' is-active' : ''}`}
                aria-label={`Show image ${index + 1}${image.alt ? `: ${image.alt}` : ''}`}
                aria-current={isActive ? 'true' : undefined}
                onClick={() => selectImage(index)}
              >
                <img
                  src={image.src}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function labelList(ids = [], lookup) {
  return ids
    .map((id) => lookup(id)?.name || lookup(id)?.label || id)
    .filter(Boolean);
}

function buildDetailBlocks(product, seoGuide) {
  const blocks = [];
  const sections = seoGuide?.descriptionSections || [];

  if (sections.length) {
    sections.forEach((section) => {
      if (section.heading) blocks.push({ type: 'h2', text: section.heading });
      (section.paragraphs || []).forEach((paragraph) => {
        if (paragraph) blocks.push({ type: 'p', text: paragraph });
      });
    });
  } else if (product.description) {
    blocks.push({ type: 'h2', text: 'Overview' });
    blocks.push({ type: 'p', text: product.description });
  }

  const materialNames = labelList(product.materialIds, getMaterial);
  const finishNames = labelList(product.finishIds, getFinish);
  const insertNames = labelList(
    (product.insertIds || []).filter((id) => id && id !== 'none'),
    getInsert,
  );
  const commerce = getProductCommerceNotes(product);
  const specItems = [
    product.structureName ? `Structure: ${product.structureName}` : null,
    materialNames.length ? `Materials: ${materialNames.join(', ')}` : null,
    finishNames.length ? `Finishes: ${finishNames.join(', ')}` : null,
    insertNames.length ? `Insert options: ${insertNames.join(', ')}` : null,
    product.defaults
      ? `Starter size: ${product.defaults.length} × ${product.defaults.width} × ${product.defaults.height} ${product.defaults.unit || 'mm'}`
      : null,
    `Minimum order (MOQ): ${product.moq || '1,000 pcs'}`,
    commerce?.leadTime ? `Lead time: ${commerce.leadTime}` : null,
    commerce?.sampling ? `Samples & proofs: ${commerce.sampling}` : null,
  ].filter(Boolean);

  if (specItems.length) {
    blocks.push({ type: 'h2', text: 'Specifications' });
    blocks.push({ type: 'ul', items: specItems });
  }

  if (product.structure) {
    blocks.push({ type: 'h2', text: 'Structure and use cases' });
    blocks.push({ type: 'p', text: product.structure });
  }

  if (product.measurement) {
    blocks.push({ type: 'h3', text: 'How to measure' });
    blocks.push({ type: 'p', text: product.measurement });
  }

  if (product.structuralOptions?.length) {
    blocks.push({ type: 'h3', text: 'Structural options' });
    blocks.push({ type: 'ul', items: product.structuralOptions });
  }

  if (product.applications?.length) {
    blocks.push({ type: 'h3', text: 'Best used for' });
    blocks.push({ type: 'ul', items: product.applications });
  }

  return blocks;
}

function ProductDetailScrollSection({ product, seoGuide }) {
  const blocks = useMemo(() => buildDetailBlocks(product, seoGuide), [product, seoGuide]);
  if (!blocks.length) return null;

  return (
    <section
      className="product-detail-scroll"
      aria-labelledby="product-detail-scroll-heading"
    >
      <div className="product-detail-scroll-head">
        <div className="product-detail-scroll-head-copy">
          <h2 id="product-detail-scroll-heading">Product details</h2>
          <p>
            Specifications, materials, finishing, and ordering notes for{' '}
            <span>{product.name}</span>. Scroll the panel below to read the full brief.
          </p>
        </div>
        <div className="product-detail-scroll-hint" aria-hidden="true">
          <span />
          Scroll for more
        </div>
      </div>

      <div className="product-detail-scroll-body">
        <div
          className="product-detail-scroll-panel"
          tabIndex={0}
          role="region"
          aria-label={`Extended product details for ${product.name}`}
        >
          {blocks.map((block, index) => {
            const key = `${block.type}-${index}`;
            if (block.type === 'h2') {
              return (
                <h3 key={key} className="product-detail-scroll-h2">
                  {block.text}
                </h3>
              );
            }
            if (block.type === 'h3') {
              return (
                <h4 key={key} className="product-detail-scroll-h3">
                  {block.text}
                </h4>
              );
            }
            if (block.type === 'ul') {
              return (
                <ul key={key} className="product-detail-scroll-list">
                  {block.items.map((item) => (
                    <li key={item}>
                      <span aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              );
            }
            return (
              <p key={key} className="product-detail-scroll-p">
                {block.text}
              </p>
            );
          })}
        </div>
        <div className="product-detail-scroll-fade" aria-hidden="true" />
      </div>

      <p className="product-detail-scroll-foot">
        Final materials, finishes, and timelines are confirmed on your order and artwork approval.
      </p>
    </section>
  );
}

function ProductFaqSection({ product, seoGuide }) {
  const faqItems = useMemo(() => {
    const list = [...(seoGuide?.aeoFaqs || []), ...(product.faqs || [])];
    const seen = new Set();
    return list.filter((item) => {
      const key = String(item.q || '').toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [product, seoGuide]);

  if (!faqItems.length) return null;

  return (
    <section className="product-faq-section" aria-labelledby="product-faq-heading">
      <div className="product-faq-intro">
        <h2 id="product-faq-heading">Frequently asked questions</h2>
        <p>About {product.name} — ordering, customisation, and timelines.</p>
      </div>
      <div className="product-faq-list">
        <Accordion items={faqItems} />
      </div>
    </section>
  );
}

function ProductQuoteCta({ product }) {
  const image = product.images?.[0];
  return (
    <section className="product-quote-cta" aria-labelledby="product-quote-cta-heading">
      <div className="product-quote-cta-card">
        {image ? (
          <div className="product-quote-cta-media">
            <img src={image.src} alt="" loading="lazy" decoding="async" />
          </div>
        ) : null}
        <div className="product-quote-cta-copy">
          <h2 id="product-quote-cta-heading">Ready to build packaging that grows your brand?</h2>
          <p>Share your quantity and artwork — we will confirm structure, board, and finish with your quote.</p>
        </div>
        <a className="product-quote-cta-btn" href="#product-hero-heading">
          Get a Quote
          <span aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  );
}

export default function ProductPage() {
  const { slug } = useParams();
  const { getProduct } = useCatalog();
  const product = getProduct(slug);
  const { withLoading } = useLoading();
  const { quote, updateQuote, addFiles, removeFile } = useRequest();
  const [errors, setErrors] = useState({});
  const [fileErrors, setFileErrors] = useState([]);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const related = product?.related
    ? product.related
        .map((link) => ({ ...link, product: getProduct(link.slug) }))
        .filter((link) => link.product)
    : [];
  const crumbs = product
    ? [
        { label: 'Home', to: '/' },
        { label: 'Shop By Industry', to: '/industries' },
        { label: product.industryLabel, to: product.industryHref || '/industries' },
        { label: product.name },
      ]
    : [];
  const seoGuide = product ? buildProductSeoGuide(product) : null;
  const faqEntities = product
    ? [...(seoGuide?.aeoFaqs || []), ...(product.faqs || [])]
        .filter((item, index, list) => list.findIndex((entry) => entry.q === item.q) === index)
        .map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        }))
    : [];

  usePageMeta({
    title: product ? (product.metaTitle || `${product.name} | Custom Packaging | Box Studio`) : 'Box not found | Box Studio',
    description: product ? product.meta || product.short : 'This box is not available.',
    path: product ? `/${product.slug}` : '/industries',
    image: product ? absoluteUrl(product.images[0].src) : undefined,
    jsonLd: product
      ? {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Product',
              name: product.name,
              description: product.meta || product.description,
              image: product.images.map((image) => absoluteUrl(image.src)),
              brand: { '@type': 'Brand', name: 'Box Studio' },
              category: product.industryLabel,
              keywords: seoGuide?.searchPhrases?.slice(0, 12).join(', '),
            },
            {
              '@type': 'FAQPage',
              mainEntity: faqEntities,
            },
            breadcrumbJson(crumbs),
          ],
        }
      : null,
  });

  useEffect(() => {
    if (!product) return;
    updateQuote((current) => {
      if (current.productSlug === product.slug) return current;
      return withPreservedContact(current, {
        ...selectionFromProduct(product),
        quantity: current.quantity || '1000',
        step: 'specs',
      });
    });
    setSubmitted(false);
    setErrors({});
    setSubmitError('');
  }, [product, updateQuote]);

  if (!product) return <NotFoundPage />;

  const image = product.images[0];
  const artwork = quote.files[0];
  const tags = [
    product.industryLabel,
    product.applications?.[0],
    site.name,
  ].filter(Boolean);

  function setField(key, value) {
    updateQuote({ [key]: value, prepared: false });
    setSubmitError('');
    setSubmitted(false);
  }

  function onArtwork(list) {
    const file = list?.[0];
    if (!file) return;
    quote.files.forEach((item) => removeFile(item.id));
    setFileErrors(addFiles([file]));
    setSubmitError('');
    setSubmitted(false);
  }

  async function onInquirySubmit(event) {
    event.preventDefault();
    const next = {};
    const email = quote.email.trim();
    const phone = quote.phone.trim();
    if (!quote.name || quote.name.trim().length < 2) next.name = 'Enter your name.';
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = 'Enter a valid email address.';
    if (phone && !/^[0-9+().\-\s]{6,}$/.test(phone)) next.phone = 'Enter a contact number using digits, or leave it blank.';
    if (!email && !phone) next.email = 'Enter an email or a contact number.';
    const quantityValue = String(quote.quantity || '').trim();
    const quantityNumber = Number(quantityValue);
    if (!quantityValue) next.quantity = 'Enter your quantity.';
    else if (!Number.isInteger(quantityNumber) || quantityNumber < 1000) {
      next.quantity = 'Minimum order quantity is 1,000 pcs.';
    }
    setErrors(next);
    setSubmitError('');
    if (Object.keys(next).length || fileErrors.length) return;

    const notesWithBrief = [
      quote.notes.trim(),
      `Product: ${product.name}`,
      product.industryLabel ? `Industry: ${product.industryLabel}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const draftForSummary = {
      ...quote,
      notes: notesWithBrief,
      finishIds: [],
      materialId: '',
      length: '',
      width: '',
      height: '',
      dimensionsUnsure: true,
    };
    const text = buildQuoteSummary(draftForSummary, product);

    await withLoading(async () => {
      try {
        const formData = new FormData();
        formData.append('name', quote.name.trim());
        formData.append('email', email);
        formData.append('phone', phone);
        formData.append('company', quote.company.trim());
        formData.append('quantity', quantityValue);
        formData.append('productType', product.industryLabel || product.industry || '');
        formData.append('length', '');
        formData.append('width', '');
        formData.append('height', '');
        formData.append('unit', quote.unit || 'mm');
        formData.append('dimensionsUnsure', '1');
        formData.append('materialId', '');
        formData.append('materialName', '');
        formData.append('finishIds', '');
        formData.append('finishNames', '');
        formData.append('sampleRequest', '0');
        formData.append('notes', notesWithBrief);
        formData.append('productSlug', product.slug);
        formData.append('productName', product.name);
        formData.append('summary', text);
        if (artwork?.file) formData.append('artwork', artwork.file, artwork.name);
        await submitQuoteRequest(formData);
        setSubmitted(true);
        updateQuote({ prepared: true });
        trackEvent('quote_submit', {
          product_slug: product.slug,
          has_artwork: Boolean(quote.files.length),
          quantity: quantityNumber,
          source: 'product_hero',
        });
      } catch (error) {
        setSubmitError(error.message || 'The quote request could not be submitted.');
      }
    });
  }

  return (
    <article className="product-page">
      <section className="product-hero" aria-labelledby="product-hero-heading">
        <div className="product-hero-layout">
          <div className="product-hero-visual">
            <div className="product-hero-media">
              <ProductFadeImages images={product.images} alt={image.alt || product.name} />
            </div>
          </div>

          <div className="product-hero-panel">
            <div className="product-hero-intro">
              <TextTag
                tag={product.nameTag || 'h1'}
                id="product-hero-heading"
                fontSize={product.nameFontSize}
              >
                {product.name}
              </TextTag>
              <TextTag
                tag={product.shortTag || 'p'}
                className="product-hero-lead"
                fontSize={product.shortFontSize}
              >
                {product.short || product.description}
              </TextTag>

              {tags.length ? (
                <ul className="product-hero-tags">
                  {tags.map((tag) => (
                    <li key={tag}>
                      <CheckIcon />
                      <span>{tag}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            {submitted ? (
              <div className="product-hero-success">
                <p>Your quote request was submitted. Our team will review it and follow up.</p>
              </div>
            ) : (
              <form className="product-hero-form" onSubmit={onInquirySubmit} noValidate>
                <div className="product-hero-form-grid">
                  <label>
                    Quantity *
                    <input
                      type="number"
                      name="quantity"
                      inputMode="numeric"
                      min={1000}
                      step={1}
                      placeholder="Minimum 1,000"
                      value={quote.quantity}
                      onChange={(event) => setField('quantity', event.target.value)}
                    />
                    {errors.quantity ? <small>{errors.quantity}</small> : null}
                  </label>
                  <label>
                    Your name *
                    <input
                      type="text"
                      name="name"
                      autoComplete="name"
                      value={quote.name}
                      onChange={(event) => setField('name', event.target.value)}
                    />
                    {errors.name ? <small>{errors.name}</small> : null}
                  </label>
                  <label>
                    Email *
                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      value={quote.email}
                      onChange={(event) => setField('email', event.target.value)}
                    />
                    {errors.email ? <small>{errors.email}</small> : null}
                  </label>
                  <label>
                    Phone
                    <input
                      type="tel"
                      name="phone"
                      autoComplete="tel"
                      value={quote.phone}
                      onChange={(event) => setField('phone', event.target.value)}
                    />
                    {errors.phone ? <small>{errors.phone}</small> : null}
                  </label>
                  <label>
                    Company
                    <input
                      type="text"
                      name="company"
                      autoComplete="organization"
                      value={quote.company}
                      onChange={(event) => setField('company', event.target.value)}
                    />
                  </label>
                  <div className="product-hero-upload">
                    <span>Upload artwork</span>
                    <label className="product-hero-file">
                      <input
                        type="file"
                        accept={FILE_ACCEPT}
                        onChange={(event) => {
                          onArtwork(event.target.files);
                          event.target.value = '';
                        }}
                      />
                      <span className="product-hero-file-btn">Choose file</span>
                      <span className="product-hero-file-name">
                        {artwork ? artwork.name : 'No file chosen'}
                      </span>
                    </label>
                    {fileErrors.length ? <small className="is-error">{fileErrors[0]}</small> : null}
                  </div>
                </div>

                <label className="product-hero-notes">
                  Additional information
                  <textarea
                    name="notes"
                    rows={3}
                    placeholder="Size notes, finish preferences, shipping destination..."
                    value={quote.notes}
                    onChange={(event) => setField('notes', event.target.value)}
                  />
                </label>

                {submitError ? <small className="is-error">{submitError}</small> : null}

                <button type="submit" className="product-hero-submit">
                  Submit Quote Request
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <div className="product-page-lower">
        <ProductDetailScrollSection key={product.slug} product={product} seoGuide={seoGuide} />
        <RelatedSlider items={related} />
        <ProductFaqSection product={product} seoGuide={seoGuide} />
        <ProductQuoteCta product={product} />
      </div>
    </article>
  );
}
