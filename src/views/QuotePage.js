'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { absoluteUrl } from '../data/site';
import { useCatalog } from '../context/CatalogContext';
import { useLoading } from '../context/LoadingContext';
import { useRequest } from '../context/RequestContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { trackEvent } from '../components/Analytics';
import { downloadTextFile, submitQuoteRequest } from '../services/submissions';
import { buildQuoteSummary } from '../utils/summary';
import { FILE_ACCEPT } from '../utils/files';
import { STANDARD_MOQ_ANSWER, STANDARD_MOQ_LABEL } from '../data/productSeoGuide';
import { finishes, getFinish, getMaterial, materials } from '../data/catalog';
import { selectionFromProduct, withPreservedContact } from '../utils/quoteDraft';

export default function QuotePage({ initialProductSlug = '' }) {
  const { quote, updateQuote, addFiles, removeFile } = useRequest();
  const { industries, getProduct } = useCatalog();
  const { withLoading } = useLoading();
  const [errors, setErrors] = useState({});
  const [fileErrors, setFileErrors] = useState([]);
  const [summary, setSummary] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [sampleRequest, setSampleRequest] = useState(false);
  const [productType, setProductType] = useState('');
  const product = quote.customDesign ? null : getProduct(quote.productSlug);
  const artwork = quote.files[0];
  const productSlug = String(initialProductSlug || '').trim();
  const materialOptions = (product?.materialIds || [])
    .map((id) => getMaterial(id))
    .filter(Boolean);
  const finishOptions = (product?.finishIds || [])
    .map((id) => getFinish(id))
    .filter(Boolean);
  const visibleMaterials = materialOptions.length ? materialOptions : materials;
  const visibleFinishes = finishOptions.length ? finishOptions : finishes;
  const selectedFinishIds = Array.isArray(quote.finishIds) ? quote.finishIds : [];

  usePageMeta({
    title: 'Request a Custom Packaging Quote | MOQ 1,000 pcs | Box Studio',
    description:
      'Request a custom packaging quote. Share product type, size, material, finish, quantity (MOQ 1,000 pcs), and artwork. Box Studio confirms structure, proof, and production timing.',
    path: '/quote',
    image: absoluteUrl('/images/hero-smooth.png'),
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Request a Custom Packaging Quote',
      url: absoluteUrl('/quote'),
      description:
        'Request a custom packaging quote. MOQ 1,000 pcs. Share product type, quantity, and artwork.',
    },
  });

  useEffect(() => {
    const next = productSlug ? getProduct(productSlug) : null;
    if (!next) return;
    updateQuote((current) => {
      if (current.productSlug === productSlug) return current;
      return withPreservedContact(current, selectionFromProduct(next));
    });
    setProductType(next.industry || next.industryLabel || '');
  }, [productSlug, updateQuote, getProduct]);

  function setField(key, value) {
    updateQuote({ [key]: value, prepared: false });
    setSummary('');
    setSubmitError('');
  }

  function onArtwork(list) {
    const file = list?.[0];
    if (!file) return;
    quote.files.forEach((item) => removeFile(item.id));
    setFileErrors(addFiles([file]));
    setSummary('');
    setSubmitError('');
  }

  async function onSubmit(event) {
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
    const typeValue = productType || product?.industry || '';
    if (!typeValue && !product?.name) next.productType = 'Select a product type.';
    const materialChoice = String(quote.materialId || '').trim();
    if (!materialChoice) next.material = 'Select a board or material.';
    if (!selectedFinishIds.length) next.finish = 'Select at least one finish.';
    setErrors(next);
    setSubmitError('');
    if (Object.keys(next).length || fileErrors.length) return;

    const typeLabel =
      industries.find((item) => item.slug === typeValue)?.name ||
      product?.industryLabel ||
      product?.name ||
      typeValue;
    const notesWithBrief = [
      quote.notes.trim(),
      sampleRequest ? 'Sample / prototype requested before full production.' : '',
      `Product type: ${typeLabel}`,
    ]
      .filter(Boolean)
      .join('\n');

    const material = getMaterial(materialChoice);
    const materialName = materialChoice === 'advice' ? 'I need advice' : material?.name || '';
    const finishNames = selectedFinishIds.includes('advice')
      ? 'I need advice'
      : selectedFinishIds.map((id) => getFinish(id)?.name).filter(Boolean).join(', ');
    const draftForSummary = {
      ...quote,
      notes: notesWithBrief,
      finishIds: selectedFinishIds.filter((id) => id !== 'advice'),
      materialId: materialChoice === 'advice' ? '' : materialChoice,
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
        formData.append('productType', typeLabel);
        formData.append('length', '');
        formData.append('width', '');
        formData.append('height', '');
        formData.append('unit', quote.unit || 'mm');
        formData.append('dimensionsUnsure', '1');
        formData.append('materialId', materialChoice === 'advice' ? '' : materialChoice);
        formData.append('materialName', materialName);
        formData.append('finishIds', selectedFinishIds.filter((id) => id !== 'advice').join(','));
        formData.append('finishNames', finishNames);
        formData.append('sampleRequest', sampleRequest ? '1' : '0');
        formData.append('notes', notesWithBrief);
        formData.append('productSlug', quote.productSlug || '');
        formData.append('productName', product?.name || typeLabel || '');
        formData.append('summary', text);
        if (artwork?.file) formData.append('artwork', artwork.file, artwork.name);
        await submitQuoteRequest(formData);
        setSummary(text);
        updateQuote({ prepared: true });
        trackEvent('quote_submit', {
          product_slug: quote.productSlug || 'custom',
          has_artwork: Boolean(quote.files.length),
          quantity: quantityNumber,
        });
      } catch (error) {
        setSubmitError(error.message || 'The quote request could not be submitted.');
      }
    });
  }

  return (
    <div className="quote-page quote-landing">
      <div className="quote-story">
        <p className="quote-eyebrow">Request a quote</p>
        <h1>Packaging that grows your brand</h1>
        <p>
          Share product type and quantity so we can quote custom printed packaging. Minimum order
          quantity is 1,000 pcs. Indicative pricing and timing are typically confirmed after
          artwork proof approval, with production often in an 8–12 business-day window once proofs
          are signed off.
        </p>
        <ul className="quote-guide-list">
          <li>MOQ: 1,000 pcs</li>
          <li>Samples / prototypes available on request</li>
          <li>Proof approval required before production</li>
        </ul>
        {product?.name ? (
          <p className="quote-selected-product">
            Selected product: <strong>{product.name}</strong>
          </p>
        ) : null}
      </div>

      <form className="quote-card" onSubmit={onSubmit} noValidate>
        <h2>Get a Quote</h2>
        <p className="quote-card-lead">
          Required: name, email or phone, product type, board or material, finish, and quantity.
        </p>
        <p className="quote-moq-note">
          {STANDARD_MOQ_LABEL}. {STANDARD_MOQ_ANSWER}
        </p>

        {summary ? (
          <div className="quote-ready">
            <p>Your quote request was submitted. Our team will review it and follow up.</p>
            <button type="button" className="quote-submit" onClick={() => downloadTextFile('box-studio-quote-request.txt', summary)}>
              Download a copy
            </button>
          </div>
        ) : (
          <>
            <label>
              Name *
              <input
                type="text"
                name="name"
                autoComplete="name"
                placeholder="Your name"
                value={quote.name}
                onChange={(event) => setField('name', event.target.value)}
              />
              {errors.name ? <small>{errors.name}</small> : null}
            </label>
            <div className="quote-inline">
              <label>
                Email *
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={quote.email}
                  onChange={(event) => setField('email', event.target.value)}
                />
                {errors.email ? <small>{errors.email}</small> : null}
              </label>
              <label>
                Contact number
                <input
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  placeholder="Your contact number"
                  value={quote.phone}
                  onChange={(event) => setField('phone', event.target.value)}
                />
                {errors.phone ? <small>{errors.phone}</small> : null}
              </label>
            </div>

            <label>
              Product type *
              <select
                name="productType"
                value={productType || product?.industry || ''}
                onChange={(event) => {
                  setProductType(event.target.value);
                  setSummary('');
                  setSubmitError('');
                }}
              >
                <option value="">Select product type</option>
                {industries.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.name}
                  </option>
                ))}
                <option value="other">Other / not sure</option>
              </select>
              {errors.productType ? <small>{errors.productType}</small> : null}
            </label>

            <label>
              Board or material *
              <select
                name="materialId"
                value={quote.materialId || ''}
                onChange={(event) => setField('materialId', event.target.value)}
              >
                <option value="">Select a board or material</option>
                {visibleMaterials.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
                <option value="advice">I need advice</option>
              </select>
              {errors.material ? <small>{errors.material}</small> : null}
            </label>

            <fieldset className="quote-fieldset">
              <legend>Finish *</legend>
              <div className="quote-finish-grid">
                {visibleFinishes.map((item) => (
                  <label key={item.id} className="quote-check">
                    <input
                      type="checkbox"
                      checked={selectedFinishIds.includes(item.id)}
                      onChange={() => {
                        const next = selectedFinishIds.includes(item.id)
                          ? selectedFinishIds.filter((id) => id !== item.id)
                          : [...selectedFinishIds.filter((id) => id !== 'advice'), item.id];
                        setField('finishIds', next);
                      }}
                    />
                    {item.name}
                  </label>
                ))}
                <label className="quote-check">
                  <input
                    type="checkbox"
                    checked={selectedFinishIds.includes('advice')}
                    onChange={() =>
                      setField('finishIds', selectedFinishIds.includes('advice') ? [] : ['advice'])
                    }
                  />
                  I need advice
                </label>
              </div>
              {errors.finish ? <small>{errors.finish}</small> : null}
            </fieldset>

            <label>
              Quantity (pcs) *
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

            <label className="quote-check">
              <input
                type="checkbox"
                checked={sampleRequest}
                onChange={(event) => setSampleRequest(event.target.checked)}
              />
              Request a sample / prototype before full production
            </label>

            <label>
              Additional information
              <textarea
                name="notes"
                rows={4}
                placeholder="Artwork notes, shipping destination, or anything else..."
                value={quote.notes}
                onChange={(event) => setField('notes', event.target.value)}
              />
            </label>
            <div className="quote-upload">
              <span>Upload artwork</span>
              <label className="quote-file">
                <input
                  type="file"
                  accept={FILE_ACCEPT}
                  onChange={(event) => {
                    onArtwork(event.target.files);
                    event.target.value = '';
                  }}
                />
                <span className="quote-file-btn">Choose file</span>
                <span className="quote-file-name">{artwork ? artwork.name : 'No file chosen'}</span>
              </label>
              <small>JPG, PNG, WEBP, PDF, or AI — max 8 MB</small>
              {fileErrors.length ? <small className="is-error">{fileErrors[0]}</small> : null}
            </div>
            {submitError ? <small className="is-error">{submitError}</small> : null}
            <small>
              Production is based in Karachi, Pakistan. We primarily serve U.S. companies and brands.
              Shipping is arranged and paid by the client. Once production begins after proof approval,
              orders are non-refundable — see our{' '}
              <Link href="/refund-shipping-policy">Refund &amp; Shipping Policy</Link>.
            </small>
            <button type="submit" className="quote-submit">Submit Quote Request</button>
          </>
        )}
      </form>
    </div>
  );
}
