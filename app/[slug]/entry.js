'use client';

import { useParams } from 'next/navigation';
import { useCatalog } from '../../src/context/CatalogContext';
import { getIndustryGroup } from '../../src/data/industries';
import BoxesPage from '../../src/views/BoxesPage';
import NotFoundPage from '../../src/views/NotFoundPage';
import ProductPage from '../../src/views/ProductPage';

export default function EntryPage() {
  const { slug } = useParams();
  const { industries, getProduct } = useCatalog();
  if (getProduct(slug)) return <ProductPage />;
  const industry = getIndustryGroup(slug, industries);
  if (industry) return <BoxesPage initialIndustry={industry.slug} />;
  return <NotFoundPage />;
}
