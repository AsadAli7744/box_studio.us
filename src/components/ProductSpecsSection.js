'use client';

import { useId, useState } from 'react';
import { getProductSpecTabs } from '../data/productSpecs';

function SpecIcon({ name }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.7',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };

  switch (name) {
    case 'specifications':
      return (
        <svg {...common}>
          <rect x="3.5" y="3.5" width="7" height="7" rx="1.2" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="1.2" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="1.2" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="1.2" />
        </svg>
      );
    case 'materials':
      return (
        <svg {...common}>
          <path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5v-7Z" />
          <path d="M12 12v8M12 12 4.5 8.2M12 12l7.5-3.8" />
        </svg>
      );
    case 'printing':
      return (
        <svg {...common}>
          <rect x="5" y="3.5" width="14" height="6" rx="1.2" />
          <path d="M7 9.5h10v8.5H7z" />
          <path d="M9 14.5h6" />
        </svg>
      );
    case 'inks':
      return (
        <svg {...common}>
          <path d="M8 10.5c0-2.4 1.8-5.5 4-7 2.2 1.5 4 4.6 4 7a4 4 0 1 1-8 0Z" />
          <path d="M10 18.5h4" />
        </svg>
      );
    case 'finishing':
      return (
        <svg {...common}>
          <path d="M4.5 16.5 12 4.5l7.5 12H4.5Z" />
          <path d="M9.2 12.8h5.6" />
        </svg>
      );
    case 'addons':
      return (
        <svg {...common}>
          <path d="M12 5v14M5 12h14" />
          <circle cx="12" cy="12" r="8.5" />
        </svg>
      );
    case 'dimensions':
      return (
        <svg {...common}>
          <path d="M4 8V4h4M20 8V4h-4M4 16v4h4M20 16v4h-4" />
          <rect x="7.5" y="7.5" width="9" height="9" rx="1" />
        </svg>
      );
    case 'printing-card':
      return (
        <svg {...common}>
          <rect x="4" y="5" width="16" height="14" rx="1.5" />
          <path d="M8 10h8M8 14h5" />
        </svg>
      );
    case 'paper':
      return (
        <svg {...common}>
          <path d="M7 4.5h7l4 4V19a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V6A1.5 1.5 0 0 1 7 4.5Z" />
          <path d="M14 4.5V9h4.5" />
        </svg>
      );
    case 'quantities':
      return (
        <svg {...common}>
          <path d="M8 7h8M8 12h8M8 17h5" />
          <rect x="4.5" y="4.5" width="15" height="15" rx="2" />
        </svg>
      );
    case 'coating':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="7.5" />
          <path d="M8 12c1.5 2 3 3 4 3s2.5-1 4-3" />
        </svg>
      );
    case 'process':
      return (
        <svg {...common}>
          <path d="M5 8h9l5 4-5 4H5V8Z" />
          <path d="M9 12h4" />
        </svg>
      );
    case 'options':
      return (
        <svg {...common}>
          <circle cx="8" cy="8" r="2" />
          <circle cx="16" cy="8" r="2" />
          <circle cx="8" cy="16" r="2" />
          <circle cx="16" cy="16" r="2" />
        </svg>
      );
    case 'proof':
      return (
        <svg {...common}>
          <path d="M8 5.5h8a2 2 0 0 1 2 2V18l-3-1.5L12 18l-3-1.5L6 18V7.5a2 2 0 0 1 2-2Z" />
          <path d="M9.5 10.5h5M9.5 13.5h3.5" />
        </svg>
      );
    case 'turnaround':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="7.5" />
          <path d="M12 8v4.5l3 1.5" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x="5" y="5" width="14" height="14" rx="2" />
        </svg>
      );
  }
}

const SPEC_CARD_ICONS = [
  'dimensions',
  'printing-card',
  'paper',
  'quantities',
  'coating',
  'process',
  'options',
  'proof',
  'turnaround',
];

function SpecsScroll({ children }) {
  return (
    <div className="product-specs-rail">
      <div className="product-specs-rail-viewport">{children}</div>
    </div>
  );
}

export default function ProductSpecsSection({ product }) {
  const tabs = getProductSpecTabs(product?.name);
  const [activeId, setActiveId] = useState(tabs[0]?.id || 'specifications');
  const baseId = useId();
  const active = tabs.find((tab) => tab.id === activeId) || tabs[0];

  if (!active) return null;

  return (
    <section className="product-specs" aria-labelledby={`${baseId}-heading`}>
      <div className="product-specs-inner">
        <div className="product-specs-tabs" role="tablist" aria-label="Packaging specifications">
          {tabs.map((tab) => {
            const selected = tab.id === active.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`${baseId}-tab-${tab.id}`}
                aria-selected={selected}
                aria-controls={`${baseId}-panel-${tab.id}`}
                className={`product-specs-tab${selected ? ' is-active' : ''}`}
                onClick={() => setActiveId(tab.id)}
              >
                <span className="product-specs-tab-icon">
                  <SpecIcon name={tab.id} />
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div
          className="product-specs-panel"
          role="tabpanel"
          id={`${baseId}-panel-${active.id}`}
          aria-labelledby={`${baseId}-tab-${active.id}`}
        >
          <div className="product-specs-intro">
            <h2 id={`${baseId}-heading`}>{active.heading}</h2>
            <p>{active.intro}</p>
          </div>

          {active.type === 'spec-grid' ? (
            <SpecsScroll>
              <ul className="product-specs-grid">
                {active.items.map((item, index) => (
                  <li key={item.title} className="product-specs-card">
                    <span className="product-specs-card-icon">
                      <SpecIcon name={SPEC_CARD_ICONS[index] || 'specifications'} />
                    </span>
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </SpecsScroll>
          ) : null}

          {active.type === 'media-grid' ? (
            <SpecsScroll>
              <ul className="product-specs-media-grid">
                {active.items.map((item) => (
                  <li key={item.title} className="product-specs-media-card">
                    <div className="product-specs-media-art">
                      {item.image ? (
                        <img src={item.image} alt="" loading="lazy" decoding="async" />
                      ) : null}
                    </div>
                    <h3>{item.title}</h3>
                  </li>
                ))}
              </ul>
            </SpecsScroll>
          ) : null}

          {active.type === 'feature-grid' ? (
            <SpecsScroll>
              <ul className="product-specs-feature-grid">
                {active.items.map((item) => (
                  <li key={item.title} className="product-specs-feature-card">
                    <div className="product-specs-feature-art">
                      {item.image ? (
                        <img src={item.image} alt="" loading="lazy" decoding="async" />
                      ) : null}
                    </div>
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </SpecsScroll>
          ) : null}
        </div>
      </div>
    </section>
  );
}
