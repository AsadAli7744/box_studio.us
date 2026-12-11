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

const INFO_TABS = [
  { id: 'description', label: 'Description' },
  { id: 'specs', label: 'Product Specification' },
  { id: 'faqs', label: "FAQ's" },
];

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
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3.2 8.2 6.4 11.4 12.8 4.6" />
    </svg>
  );
}

function ProductFadeImages({ images, alt, interval = 2800 }) {
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const sources = useMemo(() => images.map((image) => image.src), [images]);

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
    if (!ready || paused || sources.length < 2) return undefined;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % sources.length);
    }, interval);
    return () => window.clearInterval(timer);
  }, [sources.length, interval, ready, paused]);

  function selectImage(index) {
    setActive(index);
    setPaused(true);
  }

  return (
    <div className="product-gallery">
      <div className="product-fade-images">
        {images.map((image, index) => (
          <img
            key={image.src}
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

      {images.length > 1 ? (
        <div className="product-gallery-thumbs" role="list" aria-label="Product images">
          {images.map((image, index) => (
            <button
              key={`${image.src}-thumb`}
              type="button"
              role="listitem"
              className={`product-gallery-thumb${index === active ? ' is-active' : ''}`}
              aria-label={`Show image ${index + 1}${image.alt ? `: ${image.alt}` : ''}`}
              aria-current={index === active ? 'true' : undefined}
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
          ))}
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

function ProductInfoPanel({ product, seoGuide }) {
  const [tab, setTab] = useState('description');
  const materialNames = labelList(product.materialIds, getMaterial);
  const finishNames = labelList(product.finishIds, getFinish);
  const insertNames = labelList(
    (product.insertIds || []).filter((id) => id && id !== 'none'),
    getInsert,
  );
  const uses = product.applications || [];
  const options = product.structuralOptions || [];
  const commerce = getProductCommerceNotes(product);
  const faqItems = seoGuide?.aeoFaqs?.length ? seoGuide.aeoFaqs : product.faqs || [];

  return (
    <section className="product-info-panel" aria-label={`${product.name} product information`}>
      <div className="product-info-tabs" role="tablist" aria-label="Product information tabs">
        {INFO_TABS.map((item) => {
          const selected = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`product-tab-${item.id}`}
              aria-selected={selected}
              aria-controls={`product-panel-${item.id}`}
              tabIndex={selected ? 0 : -1}
              className={selected ? 'is-active' : undefined}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="product-info-frame">
        <div
          className="product-info-scroll"
          role="tabpanel"
          id={`product-panel-${tab}`}
          aria-labelledby={`product-tab-${tab}`}
          tabIndex={0}
        >
          {tab === 'description' && seoGuide ? (
            <div className="product-info-copy">
              {seoGuide.descriptionSections.map((section) => (
                <div key={section.heading} className="product-info-section">
                  <h2>{section.heading}</h2>
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              ))}
            </div>
          ) : null}

          {tab === 'specs' ? (
            <div className="product-info-copy">
              <div className="product-info-section">
                <h2>Product Specification</h2>
                <p>
                  Clear details for {product.name.toLowerCase()} so you know what you are ordering and what to send
                  with your quote.
                </p>
              </div>

              <dl className="product-spec-list">
                <div>
                  <dt>Product</dt>
                  <dd>{product.name}</dd>
                </div>
                <div>
                  <dt>Industry</dt>
                  <dd>{product.industryLabel || product.industry}</dd>
                </div>
                {product.structureName ? (
                  <div>
                    <dt>Structure</dt>
                    <dd>{product.structureName}</dd>
                  </div>
                ) : null}
                {materialNames.length ? (
                  <div>
                    <dt>Materials</dt>
                    <dd>{materialNames.join(', ')}</dd>
                  </div>
                ) : null}
                {finishNames.length ? (
                  <div>
                    <dt>Finishes</dt>
                    <dd>{finishNames.join(', ')}</dd>
                  </div>
                ) : null}
                {insertNames.length ? (
                  <div>
                    <dt>Insert options</dt>
                    <dd>{insertNames.join(', ')}</dd>
                  </div>
                ) : null}
                {product.defaults ? (
                  <div>
                    <dt>Starter size</dt>
                    <dd>
                      {product.defaults.length} × {product.defaults.width} × {product.defaults.height}{' '}
                      {product.defaults.unit || 'mm'} (confirm against your closed product)
                    </dd>
                  </div>
                ) : null}
                {commerce?.leadTime ? (
                  <div>
                    <dt>Lead time</dt>
                    <dd>{commerce.leadTime}</dd>
                  </div>
                ) : null}
                {commerce?.sampling ? (
                  <div>
                    <dt>Samples &amp; proofs</dt>
                    <dd>{commerce.sampling}</dd>
                  </div>
                ) : null}
                <div>
                  <dt>Minimum order (MOQ)</dt>
                  <dd>{product.moq || '1,000 pcs'}</dd>
                </div>
              </dl>

              {product.structure ? (
                <div className="product-info-section">
                  <h3>How the structure works</h3>
                  <p>{product.structure}</p>
                </div>
              ) : null}

              {product.measurement ? (
                <div className="product-info-section">
                  <h3>How to measure</h3>
                  <p>{product.measurement}</p>
                </div>
              ) : null}

              {options.length ? (
                <div className="product-info-section">
                  <h3>Structural options</h3>
                  <ul>
                    {options.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {uses.length ? (
                <div className="product-info-section">
                  <h3>Best used for</h3>
                  <ul>
                    {uses.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : null}

          {tab === 'faqs' ? (
            <div className="product-info-copy">
              <div className="product-info-section">
                <h2>Frequently Asked Questions</h2>
                <p>Simple answers about {product.name.toLowerCase()}, ordering, and fit.</p>
              </div>
              <div className="product-info-faq">
                <Accordion items={faqItems} />
              </div>
            </div>
          ) : null}
        </div>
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
              <ProductFadeImages images={product.images} alt={image.alt} />
            </div>
          </div>

          <div className="product-hero-panel">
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

      {seoGuide ? <ProductInfoPanel key={product.slug} product={product} seoGuide={seoGuide} /> : null}

      <RelatedSlider items={related} />
    </article>
  );
}
