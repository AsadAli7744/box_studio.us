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

const WHATSAPP_NUMBER = '12254835392';

const INFO_TABS = [
  { id: 'description', label: 'Description' },
  { id: 'specs', label: 'Product Specification' },
  { id: 'faqs', label: "FAQ's" },
];

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2Z" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
    </svg>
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
  const sources = useMemo(() => images.map((image) => image.src), [images]);

  useEffect(() => {
    setActive(0);
    setReady(false);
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
    if (!ready || sources.length < 2) return undefined;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % sources.length);
    }, interval);
    return () => window.clearInterval(timer);
  }, [sources.length, interval, ready]);

  return (
    <div className="product-fade-images">
      {images.map((image, index) => (
        <img
          key={image.src}
          src={image.src}
          alt={index === 0 ? alt : ''}
          aria-hidden={index === 0 ? undefined : true}
          className={index === active ? 'is-active' : ''}
          loading={index === 0 ? 'eager' : 'lazy'}
          fetchPriority={index === 0 ? 'high' : 'auto'}
          decoding="async"
          style={{ objectFit: 'cover', objectPosition: 'center center' }}
        />
      ))}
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
                  <dt>Category</dt>
                  <dd>{product.categoryLabel || product.category}</dd>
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
  const { getProduct, getCategory } = useCatalog();
  const product = getProduct(slug);
  const { withLoading } = useLoading();
  const { quote, updateQuote, addFiles, removeFile } = useRequest();
  const [errors, setErrors] = useState({});
  const [fileErrors, setFileErrors] = useState([]);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const category = product ? getCategory(product.category) : null;
  const related = product?.related
    ? product.related
        .map((link) => ({ ...link, product: getProduct(link.slug) }))
        .filter((link) => link.product)
    : [];
  const crumbs = product
    ? [
        { label: 'Home', to: '/' },
        { label: 'Custom Boxes', to: '/custom-boxes' },
        { label: product.categoryLabel, to: `/${product.category}` },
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
    path: product ? `/${product.slug}` : '/custom-boxes',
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
              category: category?.name,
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
    product.categoryLabel,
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
      product.categoryLabel ? `Category: ${product.categoryLabel}` : '',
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
        formData.append('productType', product.categoryLabel || product.category || '');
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
            <div className="product-hero-dock" aria-label="Quick contact">
              <a
                href="tel:+12254835392"
                className="product-hero-dock-btn is-phone"
                aria-label={`Call ${site.phone}`}
                title={`Call ${site.phone}`}
              >
                <PhoneIcon />
              </a>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noopener noreferrer"
                className="product-hero-dock-btn is-whatsapp"
                aria-label="Chat on WhatsApp"
                title="Chat on WhatsApp"
              >
                <WhatsAppIcon />
              </a>
            </div>
          </div>

          <div className="product-hero-panel">
            <h1 id="product-hero-heading">{product.name}</h1>
            <p className="product-hero-lead">{product.short || product.description}</p>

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
