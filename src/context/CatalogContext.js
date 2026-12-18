'use client';

import { createContext, useContext, useMemo } from 'react';
import {
  DEFAULT_ABOUT_PAGE,
  DEFAULT_HERO_SLIDES,
  DEFAULT_HOME_PAGE,
  presentCatalog,
} from '../data/catalogContent';

const CatalogContext = createContext(null);

function emptyCatalog() {
  return {
    home: DEFAULT_HOME_PAGE,
    about: DEFAULT_ABOUT_PAGE,
    heroSlides: DEFAULT_HERO_SLIDES.map((slide) => ({ ...slide })),
    products: [],
    industries: [],
    getProduct() {
      return null;
    },
    getIndustry() {
      return null;
    },
  };
}

function safePresentCatalog(initialCatalog) {
  try {
    return presentCatalog(initialCatalog);
  } catch (error) {
    console.error('presentCatalog failed; using empty catalog fallback', error);
    try {
      return presentCatalog({
        home: initialCatalog?.home || DEFAULT_HOME_PAGE,
        about: initialCatalog?.about || DEFAULT_ABOUT_PAGE,
        heroSlides: initialCatalog?.heroSlides || DEFAULT_HERO_SLIDES,
        industries: Array.isArray(initialCatalog?.industries) ? initialCatalog.industries : [],
        products: Array.isArray(initialCatalog?.products) ? initialCatalog.products : [],
      });
    } catch (fallbackError) {
      console.error('presentCatalog fallback failed', fallbackError);
      return emptyCatalog();
    }
  }
}

export function CatalogProvider({ initialCatalog, children }) {
  const value = useMemo(() => safePresentCatalog(initialCatalog), [initialCatalog]);
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const value = useContext(CatalogContext);
  if (!value) throw new Error('Catalog is not available.');
  return value;
}
